
import React from 'react';
import { Dish } from '../types';
import { Heart, Plus, MapPin } from 'lucide-react';

interface Props {
  dish: Dish;
  onAdd: () => void;
  onToggleFavorite: () => void;
}

const DishCard: React.FC<Props> = ({ dish, onAdd, onToggleFavorite }) => {
  return (
    <div className="bg-white rounded-2xl overflow-hidden border border-slate-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group">
      <div className="relative aspect-[4/3]">
        <img 
          src={dish.image} 
          alt={dish.name} 
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
        />
        <button 
          onClick={onToggleFavorite}
          className="absolute top-3 right-3 p-2 bg-white/90 backdrop-blur rounded-full shadow-lg text-slate-400 hover:text-pink-500 transition-colors"
        >
          <Heart size={18} fill={dish.isFavorite ? "currentColor" : "none"} className={dish.isFavorite ? "text-pink-500" : ""} />
        </button>
        <div className="absolute bottom-3 left-3 flex gap-2">
           <span className="bg-black/60 backdrop-blur text-white text-[10px] uppercase tracking-wider px-2 py-1 rounded font-bold">
            {dish.category}
           </span>
        </div>
      </div>
      
      <div className="p-5">
        <div className="flex justify-between items-start mb-2">
          <h4 className="font-bold text-lg text-slate-800 leading-tight">{dish.name}</h4>
          <span className="font-bold text-indigo-600">${dish.price.toFixed(2)}</span>
        </div>
        <p className="text-sm text-slate-500 mb-4 line-clamp-2">{dish.description}</p>
        
        <div className="flex items-center justify-between pt-2 border-t border-slate-50">
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
            <MapPin size={14} />
            <span>{dish.station}</span>
          </div>
          <button 
            onClick={onAdd}
            className="flex items-center gap-2 bg-slate-900 text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-indigo-600 transition-colors"
          >
            <Plus size={16} />
            Add
          </button>
        </div>
      </div>
    </div>
  );
};

export default DishCard;
