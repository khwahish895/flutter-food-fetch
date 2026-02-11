import { Link } from "wouter";
import { Star, Clock } from "lucide-react";
import { type Restaurant } from "@shared/schema";
import { cn } from "@/lib/utils";

interface RestaurantCardProps {
  restaurant: Restaurant;
  className?: string;
}

export function RestaurantCard({ restaurant, className }: RestaurantCardProps) {
  return (
    <Link href={`/restaurant/${restaurant.id}`} className={cn("group block", className)}>
      <div className="bg-card rounded-3xl overflow-hidden border border-border shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 group-hover:shadow-primary/5">
        <div className="relative aspect-[4/3] overflow-hidden">
          <img 
            src={restaurant.imageUrl} 
            alt={restaurant.name} 
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
          <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-foreground shadow-sm flex items-center gap-1">
            <Clock size={12} className="text-primary" />
            25-35 min
          </div>
        </div>
        
        <div className="p-4 space-y-2">
          <div className="flex justify-between items-start">
            <h3 className="font-display font-bold text-lg text-foreground group-hover:text-primary transition-colors">
              {restaurant.name}
            </h3>
            <div className="flex items-center gap-1 bg-secondary px-2 py-0.5 rounded-lg">
              <Star size={12} className="text-accent fill-accent" />
              <span className="text-xs font-bold text-secondary-foreground">4.5</span>
            </div>
          </div>
          
          <p className="text-sm text-muted-foreground line-clamp-1">
            {restaurant.description}
          </p>
          
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>$$</span>
            <span>•</span>
            <span className="truncate">{restaurant.address}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
