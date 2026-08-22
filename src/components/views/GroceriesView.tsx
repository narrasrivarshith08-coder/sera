import React, { useState } from 'react';
import { ShoppingCart, Plus, Check, Trash2, Truck, Sparkles, CheckCircle2 } from 'lucide-react';
import { GroceryItem, ThemeConfig } from '../../types';

interface GroceriesViewProps {
  groceries: GroceryItem[];
  themeConfig: ThemeConfig;
  onToggleGrocery: (id: string) => void;
  onDeleteGrocery: (id: string) => void;
  onAddGrocery: (name: string, quantity?: string, category?: GroceryItem['category']) => void;
  onClearAll: () => void;
  onSimulateOrder: () => void;
}

export const GroceriesView: React.FC<GroceriesViewProps> = ({
  groceries,
  themeConfig,
  onToggleGrocery,
  onDeleteGrocery,
  onAddGrocery,
  onClearAll,
  onSimulateOrder,
}) => {
  const isLight = themeConfig.colorMode === 'light';
  const isHighContrast = themeConfig.colorMode === 'high-contrast';

  const [newItemName, setNewItemName] = useState('');
  const [newQuantity, setNewQuantity] = useState('');
  const [isOrdered, setIsOrdered] = useState(false);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName.trim()) return;
    onAddGrocery(newItemName.trim(), newQuantity.trim() || '1 item');
    setNewItemName('');
    setNewQuantity('');
  };

  const handleCheckout = () => {
    setIsOrdered(true);
    onSimulateOrder();
    setTimeout(() => setIsOrdered(false), 5000);
  };

  const pendingItems = groceries.filter((g) => !g.checked);
  const checkedItems = groceries.filter((g) => g.checked);

  return (
    <div className="w-full flex flex-col gap-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Groceries & Pantry Cart</h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Say "Order milk and bananas" or manage your essentials below.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          {groceries.length > 0 && (
            <button
              onClick={onClearAll}
              className="text-xs font-bold text-slate-400 hover:text-rose-400 transition-colors"
            >
              Clear Cart
            </button>
          )}

          {groceries.length > 0 && (
            <button
              onClick={handleCheckout}
              className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs shadow-lg active:scale-95 transition-all"
            >
              <Truck className="w-4 h-4" />
              <span>Simulate Delivery Order</span>
            </button>
          )}
        </div>
      </div>

      {/* Order Confirmation Banner */}
      {isOrdered && (
        <div className="p-4 rounded-3xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 flex items-center gap-3 animate-in fade-in slide-in-from-top-2">
          <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0" />
          <div className="flex flex-col">
            <span className="font-extrabold text-sm text-white">
              Order Dispatched Successfully!
            </span>
            <span className="text-xs">
              Delivery is simulated for your home address. Estimated arrival: 2 hours.
            </span>
          </div>
        </div>
      )}

      {/* Quick Add Bar */}
      <form
        onSubmit={handleAdd}
        className={`p-4 rounded-3xl border flex flex-col sm:flex-row gap-3 shadow-md ${
          isHighContrast
            ? 'bg-black border-yellow-400'
            : isLight
            ? 'bg-white border-slate-200 shadow-slate-200/50'
            : 'bg-slate-900 border-slate-800'
        }`}
      >
        <div className="flex-1 flex items-center gap-2 px-3 py-2 rounded-2xl bg-slate-500/10 border border-slate-500/20">
          <ShoppingCart className="w-4 h-4 text-emerald-400 shrink-0" />
          <input
            type="text"
            required
            value={newItemName}
            onChange={(e) => setNewItemName(e.target.value)}
            placeholder="e.g. Almond Milk, Apples, Eggs..."
            className="w-full bg-transparent text-sm focus:outline-none"
          />
        </div>

        <div className="w-full sm:w-44 flex items-center gap-2 px-3 py-2 rounded-2xl bg-slate-500/10 border border-slate-500/20">
          <input
            type="text"
            value={newQuantity}
            onChange={(e) => setNewQuantity(e.target.value)}
            placeholder="Qty (e.g. 2 cartons)"
            className="w-full bg-transparent text-sm focus:outline-none"
          />
        </div>

        <button
          type="submit"
          className="px-6 py-2.5 rounded-2xl text-white font-bold text-xs sm:text-sm shadow-md transition-all active:scale-95 flex items-center justify-center gap-2"
          style={{ backgroundColor: themeConfig.accentColor }}
        >
          <Plus className="w-4 h-4" />
          <span>Add to Cart</span>
        </button>
      </form>

      {/* Groceries List */}
      <div className="space-y-3">
        {groceries.map((item) => (
          <div
            key={item.id}
            onClick={() => onToggleGrocery(item.id)}
            className={`p-4 sm:p-5 rounded-3xl border flex items-center justify-between gap-4 cursor-pointer transition-all hover:scale-[1.005] group ${
              item.checked
                ? isLight
                  ? 'bg-slate-100/70 border-slate-200 opacity-60'
                  : 'bg-slate-900/40 border-slate-800/60 opacity-50'
                : isHighContrast
                ? 'bg-black border-yellow-400'
                : isLight
                ? 'bg-white border-slate-200 shadow-sm hover:border-emerald-300'
                : 'bg-slate-900/90 border-slate-800 shadow-lg hover:border-slate-700'
            }`}
          >
            <div className="flex items-center gap-4 flex-1">
              <div
                className={`w-7 h-7 rounded-full border-2 flex items-center justify-center transition-all ${
                  item.checked
                    ? 'bg-emerald-500 border-emerald-500 text-white'
                    : 'border-slate-500 group-hover:border-emerald-400'
                }`}
              >
                {item.checked && <Check className="w-4 h-4" />}
              </div>

              <div className="flex flex-col">
                <span
                  className={`font-extrabold text-sm sm:text-base ${
                    item.checked ? 'line-through text-slate-500' : ''
                  }`}
                >
                  {item.name}
                </span>
                {item.quantity && (
                  <span className="text-xs font-semibold text-emerald-400 mt-0.5">
                    Quantity: {item.quantity}
                  </span>
                )}
              </div>
            </div>

            <button
              onClick={(e) => {
                e.stopPropagation();
                onDeleteGrocery(item.id);
              }}
              className="opacity-0 group-hover:opacity-100 p-2 text-slate-500 hover:text-rose-400 transition-opacity"
              title="Delete Grocery Item"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}

        {groceries.length === 0 && (
          <div className="py-12 text-center text-slate-400 text-sm">
            Your grocery cart is empty. Try saying "Order bread and bananas" to populate items!
          </div>
        )}
      </div>
    </div>
  );
};
