import React from 'react';
import { Star, Clock, ArrowRight, ShieldCheck } from 'lucide-react';

export default function RestaurantCard({ 
  name, 
  cuisine, 
  image, 
  rating, 
  reviews, 
  deliveryTime, 
  deliveryFee,
  featured,
  onViewMenu 
}) {
  return (
    <div className="group flex flex-col bg-white rounded-3xl border border-brand-orange/5 overflow-hidden shadow-lg hover:shadow-2xl hover:shadow-brand-orange/5 hover:-translate-y-1.5 transition-glow duration-300">
      
      {/* Image Container with Badges */}
      <div className="relative aspect-[16/10] overflow-hidden bg-gray-100">
        <img 
          src={image} 
          alt={name} 
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
        />
        
        {/* Featured Tag */}
        {featured && (
          <div className="absolute top-3 left-3">
            <span className="bg-brand-orange text-white text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full shadow-md flex items-center gap-1">
              <ShieldCheck className="h-3 w-3" />
              <span>Partnered</span>
            </span>
          </div>
        )}

        {/* Delivery Fee Badge */}
        <div className="absolute bottom-3 right-3 bg-white/95 px-2.5 py-1 rounded-lg text-xs font-black shadow-md text-brand-dark">
          {deliveryFee === 0 ? 'Free Delivery' : `$${deliveryFee.toFixed(2)} Delivery`}
        </div>
      </div>

      {/* Card Info Content */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        
        <div className="space-y-1.5">
          {/* Cuisine / Category */}
          <span className="text-[10px] text-brand-orange font-black uppercase tracking-wider block">
            {cuisine}
          </span>
          
          {/* Restaurant Name */}
          <h3 className="text-lg font-black text-brand-dark leading-tight group-hover:text-brand-orange transition-colors">
            {name}
          </h3>
        </div>

        {/* Stats Row (Rating & Delivery Time) */}
        <div className="flex items-center justify-between text-xs font-bold text-brand-dark border-t border-b border-brand-orange/5 py-2.5">
          {/* Star Rating */}
          <div className="flex items-center gap-1 text-brand-dark">
            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
            <span>{rating}</span>
            <span className="text-brand-slateLight font-medium">({reviews} reviews)</span>
          </div>

          {/* Clock icon / Delivery Time */}
          <div className="flex items-center gap-1.5 text-brand-slateLight">
            <Clock className="h-4 w-4 text-brand-orange" />
            <span>{deliveryTime}</span>
          </div>
        </div>

        {/* View Menu Button */}
        <button 
          onClick={onViewMenu}
          className="w-full bg-brand-cream hover:bg-brand-orange text-brand-dark hover:text-white font-bold py-3 px-4 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 group/btn"
        >
          <span>View Menu</span>
          <ArrowRight className="h-4 w-4 transform group-hover/btn:translate-x-1 transition-transform duration-200" />
        </button>

      </div>

    </div>
  );
}
