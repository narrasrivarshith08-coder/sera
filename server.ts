import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';

const app = express();
const PORT = 3000;
const FASTAPI_URL = process.env.FASTAPI_URL || 'http://127.0.0.1:8000';

app.use(express.json());

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

app.post('/api/request', async (req, res) => {
  try {
    if (!req.body?.message || typeof req.body.message !== 'string') {
      res.status(400).json({ error: 'Message is required' });
      return;
    }

    const backendResponse = await fetch(`${FASTAPI_URL}/api/request`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: req.body.message.trim() }),
    });
    const responseText = await backendResponse.text();
    res.status(backendResponse.status).type('application/json').send(responseText);
  } catch (error: any) {
    console.error('FastAPI proxy error:', error?.message || error);
    res.status(502).json({ error: 'FastAPI backend is unavailable' });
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
