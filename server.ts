import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini Client lazily or safely
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// Voice Assistant Processing endpoint
app.post('/api/assistant/process', async (req, res) => {
  try {
    const {
      transcript,
      contacts = [],
      existingReminders = [],
      existingGroceries = [],
      userProfile = null,
    } = req.body;

    if (!transcript || typeof transcript !== 'string') {
      res.status(400).json({ error: 'Transcript is required' });
      return;
    }

    const trimmed = transcript.trim();
    const ai = getGeminiClient();

    const userName = userProfile?.name || 'friend';
    const userCity = userProfile?.city || 'your area';
    const emergencyInfo = userProfile?.emergencyContactName
      ? `Primary emergency contact: ${userProfile.emergencyContactName} (${userProfile.emergencyContactPhone || 'phone saved'})`
      : '';
    const medicalNotes = userProfile?.medicalNotes ? `User health notes: ${userProfile.medicalNotes}` : '';

    if (ai) {
      const systemInstruction = `You are SERA, a warm, clear, compassionate, and highly accessible voice assistant designed especially for seniors, elderly individuals, and people who appreciate calm, supportive technology.

User profile info:
- Name: ${userName}
- City: ${userCity}
- ${emergencyInfo}
- ${medicalNotes}

Current known contacts: ${JSON.stringify(contacts)}
Current known reminders: ${JSON.stringify(existingReminders)}
Current groceries in cart: ${JSON.stringify(existingGroceries)}

Classify the user's intent into one of the following action types:
1. "CALL": The user wants to call or dial someone (e.g., "call daughter", "call doctor", "dial 911", "call 1234567890").
   - Extract "targetName" (string) and "phoneNumber" (string). If target name matches a contact, use their phone number. If a number was directly spoken, use that.
2. "REMINDER": The user wants to remember something, set a reminder, or alarm (e.g., "remind me to take blood pressure pill at 8pm", "remind me tomorrow to buy flowers", "set alarm for 7am").
   - Extract "task" (string), "time" (string if specified or "Today"), "dueInMinutes" (number if relative like "in 10 minutes", or null).
3. "GROCERY": The user wants to add items to grocery / shopping cart, buy essentials, or order (e.g., "order milk and bread", "buy apples and eggs", "add bananas to list").
   - Extract "items" (array of strings, e.g. ["milk", "bread"]).
4. "TRAVEL": The user asks to book or search trains, buses, flights, cabs, or travel directions (e.g., "book train ticket to Mumbai", "find bus to Boston", "directions to nearest pharmacy").
   - Extract "destination" (string), "mode" ("train" | "bus" | "flight" | "cab" | "general").
5. "EMERGENCY": The user is feeling unwell, needs help, says SOS, fell, or is in danger (e.g. "I fell down", "call emergency", "I need urgent help").
   - Extract "emergencyType" (string) and recommend calling caregiver/doctor/emergency line.
6. "ANSWER": General questions, weather query, time, date, joke, health tips, or conversational companionship.
   - Provide a helpful, clear, senior-friendly explanation in spokenText. Address ${userName} kindly when fitting.

Rules:
- "spokenText": MUST be warm, conversational, clear, concise (1-2 sentences), suitable for text-to-speech without complicated markdown or emojis.
- "actionType": Must be one of ["CALL", "REMINDER", "GROCERY", "TRAVEL", "EMERGENCY", "ANSWER"].
- Keep spoken text reassuring, clear, and easy to hear.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.7-flash',
        contents: `Spoken command: "${trimmed}"`,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              actionType: {
                type: Type.STRING,
                description: 'One of CALL, REMINDER, GROCERY, TRAVEL, EMERGENCY, ANSWER',
              },
              spokenText: {
                type: Type.STRING,
                description: 'The spoken response to be read aloud by SERA',
              },
              targetName: { type: Type.STRING },
              phoneNumber: { type: Type.STRING },
              task: { type: Type.STRING },
              time: { type: Type.STRING },
              items: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              destination: { type: Type.STRING },
              mode: { type: Type.STRING },
              emergency: { type: Type.BOOLEAN },
            },
            required: ['actionType', 'spokenText'],
          },
        },
      });

      const parsed = JSON.parse(response.text || '{}');
      res.json({
        success: true,
        source: 'gemini',
        ...parsed,
      });
      return;
    }

    // Fallback rule-based processing if Gemini is not configured
    const lower = trimmed.toLowerCase();
    let actionType = 'ANSWER';
    let spokenText = 'I heard you. How else can SERA assist you today?';
    let targetName: string | undefined;
    let phoneNumber: string | undefined;
    let task: string | undefined;
    let items: string[] | undefined;
    let destination: string | undefined;
    let mode: string | undefined;

    if (lower.includes('call') || lower.includes('dial')) {
      actionType = 'CALL';
      const contactMatch = contacts.find((c: any) =>
        lower.includes(c.name.toLowerCase()) || lower.includes(c.relation?.toLowerCase() || '')
      );
      if (contactMatch) {
        targetName = contactMatch.name;
        phoneNumber = contactMatch.phone;
        spokenText = `Calling ${targetName} now.`;
      } else {
        const spoken = lower.replace(/call|dial|please/g, '').trim();
        targetName = spoken || 'contact';
        phoneNumber = '0000000000';
        spokenText = `Calling ${targetName} now.`;
      }
    } else if (lower.includes('remind') || lower.includes('reminder') || lower.includes('alarm')) {
      actionType = 'REMINDER';
      task = lower
        .replace(/remind me to|remind me|set reminder for|set a reminder to|set alarm for|reminder/gi, '')
        .trim();
      if (!task) task = 'your scheduled task';
      spokenText = `Set a reminder for: ${task}.`;
    } else if (lower.includes('grocery') || lower.includes('order') || lower.includes('buy') || lower.includes('milk') || lower.includes('bread') || lower.includes('cart')) {
      actionType = 'GROCERY';
      const raw = lower.replace(/order|buy|groceries|grocery|add to cart|add/gi, '').trim();
      items = raw ? raw.split(/and|,/).map(s => s.trim()).filter(Boolean) : ['daily essentials'];
      spokenText = `Added ${items.join(' and ')} to your grocery cart.`;
    } else if (lower.includes('train') || lower.includes('bus') || lower.includes('ticket') || lower.includes('flight') || lower.includes('book') || lower.includes('travel')) {
      actionType = 'TRAVEL';
      mode = lower.includes('bus') ? 'bus' : lower.includes('flight') ? 'flight' : 'train';
      const destMatch = lower.match(/(?:to|for)\s+([a-zA-Z\s]+)/);
      destination = destMatch ? destMatch[1].trim() : 'your destination';
      spokenText = `Opening ${mode} booking service for ${destination}.`;
    } else if (lower.includes('emergency') || lower.includes('help me') || lower.includes('fell') || lower.includes('hurt') || lower.includes('pain')) {
      actionType = 'EMERGENCY';
      spokenText = 'I am alerting your caregiver and emergency contacts immediately. Please stay calm.';
    }

    res.json({
      success: true,
      source: 'rule-engine',
      actionType,
      spokenText,
      targetName,
      phoneNumber,
      task,
      items,
      destination,
      mode,
    });
  } catch (error: any) {
    console.error('Error processing assistant request:', error);
    res.status(500).json({
      error: 'Failed to process voice command',
      details: error?.message || 'Unknown error',
    });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SERA Voice Assistant server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
