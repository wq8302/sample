
import React, { useState } from 'react';
import { Dish, PrinterStation } from '../types';
import { Plus, Trash2, Edit2, Check, X, Sparkles, Upload, Printer } from 'lucide-react';
import { generateDishDescription } from '../services/geminiService';

interface Props {
  menu: Dish[];
  setMenu: React.Dispatch<React.SetStateAction<Dish[]>>;
}

const AdminPanel: React.FC<Props> = ({ menu, setMenu }) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newDish, setNewDish] = useState<Partial<Dish>>({
    name: '',
    price: 0,
    category: 'Appetizers',
    description: '',
    image: 'https://picsum.photos/seed/dish/400/300',
    station: PrinterStation.KITCHEN
  });
  const [isAiLoading, setIsAiLoading] = useState(false);

  const handleAdd = () => {
    if (!newDish.name || !newDish.price) return;
    const dishToAdd: Dish = {
      id: Date.now().toString(),
      name: newDish.name || 'New Dish',
      price: Number(newDish.price),
      category: newDish.category || 'General',
      description: newDish.description || 'No description provided.',
      image: newDish.image || 'https://picsum.photos/seed/default/400/300',
      station: newDish.station || PrinterStation.KITCHEN,
      isFavorite: false,
    };
    setMenu(prev => [dishToAdd, ...prev]);
    setNewDish({ name: '', price: 0, category: 'Appetizers', description: '', station: PrinterStation.KITCHEN, image: 'https://picsum.photos/seed/dish/400/300' });
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this dish?')) {
      setMenu(prev => prev.filter(d => d.id !== id));
    }
  };

  const handleAiDescribe = async () => {
    if (!newDish.name) return;
    setIsAiLoading(true);
    const desc = await generateDishDescription(newDish.name);
    setNewDish(prev => ({ ...prev, description: desc }));
    setIsAiLoading(false);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewDish(prev => ({ ...prev, image: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="px-6 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Menu Management</h2>
          <p className="text-slate-500">Configure your restaurant's digital menu</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Add New Dish Form */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm sticky top-28">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Plus size={20} className="text-indigo-600" /> Add New Dish
            </h3>
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 block">Dish Name</label>
                <input 
                  type="text" 
                  value={newDish.name}
                  onChange={(e) => setNewDish({...newDish, name: e.target.value})}
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 ring-indigo-500"
                  placeholder="e.g. Spicy Miso Ramen"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 block">Price ($)</label>
                  <input 
                    type="number" 
                    value={newDish.price}
                    onChange={(e) => setNewDish({...newDish, price: Number(e.target.value)})}
                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 block">Category</label>
                  <select 
                    value={newDish.category}
                    onChange={(e) => setNewDish({...newDish, category: e.target.value})}
                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 ring-indigo-500"
                  >
                    <option>Appetizers</option>
                    <option>Main</option>
                    <option>Sushi</option>
                    <option>Grill</option>
                    <option>Dessert</option>
                    <option>Drinks</option>
                  </select>
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                   <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Description</label>
                   <button 
                    onClick={handleAiDescribe}
                    disabled={isAiLoading || !newDish.name}
                    className="text-xs font-bold text-indigo-600 flex items-center gap-1 hover:text-indigo-800 disabled:text-slate-300"
                   >
                     <Sparkles size={12} /> {isAiLoading ? 'Thinking...' : 'AI Generate'}
                   </button>
                </div>
                <textarea 
                  value={newDish.description}
                  onChange={(e) => setNewDish({...newDish, description: e.target.value})}
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 ring-indigo-500 h-24 text-sm"
                  placeholder="Tell customers about this dish..."
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 block">Routing Station</label>
                <select 
                  value={newDish.station}
                  onChange={(e) => setNewDish({...newDish, station: e.target.value as PrinterStation})}
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 ring-indigo-500 flex items-center gap-2"
                >
                  {Object.values(PrinterStation).map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 block">Dish Photo</label>
                <div className="flex items-center gap-4">
                   <img src={newDish.image} className="w-16 h-16 rounded-lg object-cover border" alt="Preview" />
                   <label className="flex-1 cursor-pointer flex flex-col items-center justify-center border-2 border-dashed border-slate-200 rounded-lg py-4 hover:border-indigo-400 transition-colors">
                      <Upload size={20} className="text-slate-400 mb-1" />
                      <span className="text-xs text-slate-500">Upload JPG/PNG</span>
                      <input type="file" className="hidden" accept="image/*" onChange={handleFileUpload} />
                   </label>
                </div>
              </div>

              <button 
                onClick={handleAdd}
                className="w-full bg-slate-900 text-white py-3 rounded-xl font-bold hover:bg-indigo-600 transition-all flex items-center justify-center gap-2"
              >
                Add to Menu
              </button>
            </div>
          </div>
        </div>

        {/* Menu List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
            <div className="px-6 py-4 border-b bg-slate-50/50 flex justify-between items-center">
              <h3 className="font-bold text-slate-700">All Menu Items ({menu.length})</h3>
            </div>
            <div className="divide-y">
              {menu.map(dish => (
                <div key={dish.id} className="p-4 flex items-center gap-4 hover:bg-slate-50 transition-colors">
                  <img src={dish.image} className="w-16 h-16 rounded-lg object-cover" alt={dish.name} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-slate-800 truncate">{dish.name}</h4>
                      <span className="text-xs font-bold bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded uppercase">{dish.category}</span>
                    </div>
                    <p className="text-sm text-slate-500 truncate">{dish.description}</p>
                    <div className="flex items-center gap-3 mt-1 text-xs text-slate-400">
                      <span className="flex items-center gap-1"><Printer size={12} /> {dish.station}</span>
                      <span className="font-bold text-slate-600">${dish.price.toFixed(2)}</span>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button 
                      onClick={() => handleDelete(dish.id)}
                      className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;
