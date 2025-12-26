
import React, { useState, useEffect } from 'react';
import { Dish, CartItem } from '../types';
import DishCard from './DishCard';
import { Heart, Search, ShoppingBag, Sparkles, X } from 'lucide-react';
import { getSmartRecommendations } from '../services/geminiService';

interface Props {
  menu: Dish[];
  cart: CartItem[];
  addToCart: (dish: Dish) => void;
  toggleFavorite: (id: string) => void;
  removeFromCart: (id: string) => void;
  updateCartQuantity: (id: string, delta: number) => void;
  submitOrder: () => void;
}

const CustomerOrderView: React.FC<Props> = ({ 
  menu, cart, addToCart, toggleFavorite, removeFromCart, updateCartQuantity, submitOrder 
}) => {
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [recommendations, setRecommendations] = useState<string[]>([]);

  const categories = ['All', ...Array.from(new Set(menu.map(d => d.category)))];

  const filteredMenu = menu.filter(dish => {
    const matchesCategory = filter === 'All' || dish.category === filter;
    const matchesSearch = dish.name.toLowerCase().includes(search.toLowerCase());
    const matchesFav = !showFavoritesOnly || dish.isFavorite;
    return matchesCategory && matchesSearch && matchesFav;
  });

  const cartTotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const cartItemCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  useEffect(() => {
    if (cart.length > 0) {
      const fetchRecs = async () => {
        const recs = await getSmartRecommendations(cart.map(i => i.name));
        setRecommendations(recs);
      };
      fetchRecs();
    } else {
      setRecommendations([]);
    }
  }, [cart.length]);

  return (
    <div className="px-6 py-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Welcome to ZenDine</h2>
          <p className="text-slate-500">Scan items to add to your order</p>
        </div>
        
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Search dishes..."
              className="pl-10 pr-4 py-2 bg-slate-100 rounded-full focus:ring-2 ring-indigo-500 border-none w-full md:w-64"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button 
            onClick={() => setShowFavoritesOnly(!showFavoritesOnly)}
            className={`p-2 rounded-full transition-all ${showFavoritesOnly ? 'bg-pink-100 text-pink-600' : 'bg-slate-100 text-slate-400'}`}
          >
            <Heart size={20} fill={showFavoritesOnly ? "currentColor" : "none"} />
          </button>
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-4 no-scrollbar">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={`px-4 py-1.5 rounded-full whitespace-nowrap transition-all text-sm font-medium ${
              filter === cat 
                ? 'bg-indigo-600 text-white shadow-md' 
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
        {filteredMenu.map(dish => (
          <DishCard 
            key={dish.id} 
            dish={dish} 
            onAdd={() => addToCart(dish)} 
            onToggleFavorite={() => toggleFavorite(dish.id)} 
          />
        ))}
      </div>

      {/* Floating Action Bar (Cart Trigger) */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[calc(100%-3rem)] max-w-md z-40">
        <button 
          onClick={() => setIsCartOpen(true)}
          className="w-full bg-slate-900 text-white px-6 py-4 rounded-2xl flex items-center justify-between shadow-2xl hover:bg-slate-800 transition-all active:scale-95 group"
        >
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2 rounded-lg group-hover:scale-110 transition-transform">
              <ShoppingBag size={20} />
            </div>
            <span className="font-semibold">{cartItemCount} Items</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-slate-400">|</span>
            <span className="font-bold text-lg">${cartTotal.toFixed(2)}</span>
          </div>
        </button>
      </div>

      {/* Cart Drawer */}
      {isCartOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex justify-end transition-opacity">
          <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
            <div className="p-6 border-b flex items-center justify-between">
              <h3 className="text-xl font-bold flex items-center gap-2">
                Your Order <ShoppingBag className="text-indigo-600" />
              </h3>
              <button onClick={() => setIsCartOpen(false)} className="p-2 hover:bg-slate-100 rounded-full">
                <X size={24} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {cart.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-slate-300 mb-4 flex justify-center"><ShoppingBag size={64} /></div>
                  <p className="text-slate-500">Your cart is empty.</p>
                </div>
              ) : (
                <>
                  {cart.map(item => (
                    <div key={item.id} className="flex items-center gap-4 bg-slate-50 p-3 rounded-xl">
                      <img src={item.image} alt={item.name} className="w-16 h-16 rounded-lg object-cover" />
                      <div className="flex-1">
                        <h4 className="font-semibold text-slate-800">{item.name}</h4>
                        <p className="text-sm text-slate-500">${item.price.toFixed(2)}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <button onClick={() => updateCartQuantity(item.id, -1)} className="w-8 h-8 rounded-full border border-slate-300 flex items-center justify-center hover:bg-white">-</button>
                        <span className="font-medium">{item.quantity}</span>
                        <button onClick={() => updateCartQuantity(item.id, 1)} className="w-8 h-8 rounded-full border border-slate-300 flex items-center justify-center hover:bg-white">+</button>
                      </div>
                    </div>
                  ))}

                  {recommendations.length > 0 && (
                    <div className="mt-8 bg-indigo-50 p-4 rounded-xl border border-indigo-100">
                      <div className="flex items-center gap-2 text-indigo-700 font-semibold mb-3">
                        <Sparkles size={18} />
                        <span>AI Suggestions</span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {recommendations.map((rec, idx) => (
                          <span key={idx} className="bg-white px-3 py-1 rounded-full text-sm text-indigo-600 shadow-sm">
                            {rec}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>

            <div className="p-6 border-t bg-slate-50">
              <div className="flex justify-between items-center mb-4">
                <span className="text-slate-600 font-medium text-lg">Subtotal</span>
                <span className="text-slate-900 font-bold text-2xl">${cartTotal.toFixed(2)}</span>
              </div>
              <button 
                onClick={submitOrder}
                disabled={cart.length === 0}
                className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-indigo-700 disabled:bg-slate-300 shadow-lg shadow-indigo-100 transition-all active:scale-95"
              >
                Place Order (8 Item Limit)
              </button>
              <p className="text-center text-xs text-slate-400 mt-4">
                Limit: 8 items per 5 minutes for guaranteed freshness.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerOrderView;
