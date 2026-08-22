import React, { useState } from 'react';
import { ShoppingCart, Plus, Trash2, CheckCircle2, Circle, Check, ArrowRight } from 'lucide-react';
import { GroceryItem, ThemeConfig } from '../types';

interface GroceriesSectionProps {
  groceries: GroceryItem[];
  themeConfig: ThemeConfig;
  onToggleGrocery: (id: string) => void;
  onDeleteGrocery: (id: string) => void;
  onAddGrocery: (name: string, quantity?: string) => void;
  onClearAll: () => void;
  onSimulateOrder: () => void;
}

export const GroceriesSection: React.FC<GroceriesSectionProps> = ({
  groceries,
  themeConfig,
  onToggleGrocery,
  onDeleteGrocery,
  onAddGrocery,
  onClearAll,
  onSimulateOrder,
}) => {
  const [newItem, setNewItem] = useState('');
  const [newQty, setNewQty] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItem.trim()) return;
    onAddGrocery(newItem.trim(), newQty.trim() || undefined);
    setNewItem('');
    setNewQty('');
    setIsAdding(false);
  };

  const handleOrder = () => {
    setOrderPlaced(true);
    onSimulateOrder();
    setTimeout(() => setOrderPlaced(false), 4000);
  };

  if (groceries.length === 0 && !isAdding) {
    return null;
  }

  const activeItems = groceries.filter((g) => !g.checked);

  return (
    <div
      id="groceriesContainer"
      className="w-full max-w-2xl mx-auto mt-3 rounded-2xl bg-slate-900/70 border border-slate-800 p-4 sm:p-5 shadow-lg backdrop-blur-md text-left"
    >
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <ShoppingCart className="w-4 h-4 text-emerald-400" />
          <h3 className="text-sm sm:text-base font-bold text-slate-200">
            Grocery Cart ({activeItems.length} items)
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={onClearAll}
            className="text-xs text-slate-400 hover:text-slate-200 transition-colors"
          >
            Clear All
          </button>
          <button
            onClick={() => setIsAdding(!isAdding)}
            className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-emerald-300 font-semibold border border-slate-700 transition-all"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{isAdding ? 'Cancel' : 'Add Item'}</span>
          </button>
        </div>
      </div>

      {orderPlaced && (
        <div className="mb-3 p-3 rounded-xl bg-emerald-950/80 border border-emerald-600 text-emerald-200 text-xs sm:text-sm font-semibold flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-400" />
          <span>Order placed successfully! Delivery scheduled to your registered home address.</span>
        </div>
      )}

      {isAdding && (
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2 mb-3 p-3 bg-slate-800/80 rounded-xl border border-slate-700">
          <input
            type="text"
            placeholder="e.g. Low-fat milk, Oatmeal, Apples"
            value={newItem}
            onChange={(e) => setNewItem(e.target.value)}
            className="flex-1 px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-slate-100 text-sm focus:outline-none focus:border-emerald-400"
            autoFocus
          />
          <input
            type="text"
            placeholder="Qty (e.g. 2 packs)"
            value={newQty}
            onChange={(e) => setNewQty(e.target.value)}
            className="w-full sm:w-32 px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-slate-100 text-sm focus:outline-none focus:border-emerald-400"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold transition-all shadow"
          >
            Add
          </button>
        </form>
      )}

      <div className="flex flex-col gap-2 max-h-52 overflow-y-auto pr-1">
        {groceries.map((item) => (
          <div
            key={item.id}
            className={`flex items-center justify-between gap-3 p-2.5 rounded-xl border transition-all ${
              item.checked
                ? 'bg-slate-900/40 border-slate-800/60 opacity-60'
                : 'bg-slate-800/60 border-slate-700/60 hover:border-slate-600'
            }`}
          >
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <button
                onClick={() => onToggleGrocery(item.id)}
                className="text-slate-400 hover:text-emerald-400 transition-colors shrink-0"
              >
                {item.checked ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                ) : (
                  <Circle className="w-5 h-5 text-slate-400" />
                )}
              </button>
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className={`text-sm font-medium capitalize break-words ${
                    item.checked ? 'line-through text-slate-400' : 'text-slate-100'
                  }`}
                >
                  {item.name}
                </span>
                {item.quantity && (
                  <span className="text-xs px-2 py-0.5 rounded bg-slate-700/60 text-slate-300">
                    {item.quantity}
                  </span>
                )}
              </div>
            </div>

            <button
              onClick={() => onDeleteGrocery(item.id)}
              className="text-slate-500 hover:text-rose-400 p-1.5 rounded-lg hover:bg-slate-700/50 transition-colors shrink-0"
              title="Delete item"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      {groceries.length > 0 && (
        <div className="mt-3 pt-3 border-t border-slate-800 flex items-center justify-between">
          <span className="text-xs text-slate-400">
            Say &ldquo;Order milk and eggs&rdquo; to add more anytime
          </span>
          <button
            onClick={handleOrder}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow"
          >
            <span>Place Order Now</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
};
