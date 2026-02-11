import { useRoute, Link } from "wouter";
import { ArrowLeft, Star, Plus, Minus, ShoppingBag } from "lucide-react";
import { useRestaurant, useRestaurantMenu } from "@/hooks/use-restaurants";
import { useCart } from "@/hooks/use-cart";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/hooks/use-toast";

export default function RestaurantDetail() {
  const [, params] = useRoute("/restaurant/:id");
  const id = Number(params?.id);
  
  const { data: restaurant, isLoading: isLoadingRest } = useRestaurant(id);
  const { data: menu, isLoading: isLoadingMenu } = useRestaurantMenu(id);
  const { addItem, items: cartItems, totalItems, totalPrice } = useCart();
  const { toast } = useToast();

  if (isLoadingRest || isLoadingMenu) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  if (!restaurant || !menu) {
    return <div className="p-8 text-center">Restaurant not found</div>;
  }

  const handleAddToCart = (item: typeof menu[0]) => {
    addItem({
      menuItemId: item.id,
      name: item.name,
      price: item.price,
      restaurantId: restaurant.id,
      restaurantName: restaurant.name,
    });
    toast({
      title: "Added to cart",
      description: `${item.name} has been added to your order.`,
      duration: 2000,
    });
  };

  const getQuantity = (itemId: number) => {
    return cartItems.find(i => i.menuItemId === itemId)?.quantity || 0;
  };

  return (
    <div className="min-h-screen pb-24 md:pb-12 bg-background">
      {/* Hero Image */}
      <div className="relative h-64 md:h-80 w-full">
        <img 
          src={restaurant.imageUrl} 
          alt={restaurant.name} 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
        
        <Link href="/" className="absolute top-4 left-4 p-2 bg-background/20 backdrop-blur-md text-white rounded-full hover:bg-background/40 transition-colors">
          <ArrowLeft size={24} />
        </Link>
        
        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8 text-white">
          <div className="container mx-auto">
            <h1 className="text-3xl md:text-5xl font-display font-bold mb-2">{restaurant.name}</h1>
            <div className="flex items-center gap-4 text-sm md:text-base text-white/90">
              <span className="flex items-center gap-1 bg-white/20 backdrop-blur px-2 py-0.5 rounded">
                <Star size={14} className="fill-accent text-accent" /> 4.5
              </span>
              <span>•</span>
              <span>{restaurant.description}</span>
              <span>•</span>
              <span>{restaurant.address}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Menu Content */}
      <div className="container mx-auto px-4 py-8">
        <h2 className="text-2xl font-display font-bold mb-6">Menu</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {menu.map((item) => (
            <motion.div 
              key={item.id}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="group flex gap-4 p-4 rounded-2xl bg-card border border-border/50 hover:border-primary/20 hover:shadow-lg transition-all"
            >
              <div className="flex-1 space-y-2">
                <div className="flex justify-between items-start">
                  <h3 className="font-bold text-foreground group-hover:text-primary transition-colors">{item.name}</h3>
                  <span className="font-medium text-foreground">${(item.price / 100).toFixed(2)}</span>
                </div>
                <p className="text-sm text-muted-foreground line-clamp-2">{item.description}</p>
                
                <div className="pt-2">
                  <button 
                    onClick={() => handleAddToCart(item)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary text-secondary-foreground text-sm font-bold hover:bg-secondary/80 transition-colors"
                  >
                    <Plus size={16} />
                    Add to Order
                    {getQuantity(item.id) > 0 && (
                      <span className="ml-1 bg-white/20 px-1.5 rounded text-xs">
                        {getQuantity(item.id)}
                      </span>
                    )}
                  </button>
                </div>
              </div>
              <div className="w-24 h-24 md:w-32 md:h-32 flex-shrink-0 rounded-xl overflow-hidden bg-muted">
                <img 
                  src={item.imageUrl} 
                  alt={item.name} 
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  loading="lazy"
                />
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Floating Cart Button (Mobile Only, or always visible CTA) */}
      <AnimatePresence>
        {totalItems() > 0 && (
          <motion.div 
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            className="fixed bottom-20 md:bottom-8 left-0 right-0 px-4 z-40 pointer-events-none"
          >
            <Link href="/cart">
              <div className="container mx-auto pointer-events-auto">
                <button className="w-full md:w-auto md:min-w-[400px] md:mx-auto bg-primary text-primary-foreground p-4 rounded-2xl shadow-xl shadow-primary/30 flex items-center justify-between font-bold hover:scale-[1.02] active:scale-[0.98] transition-all">
                  <div className="flex items-center gap-3">
                    <div className="bg-white/20 w-8 h-8 rounded-full flex items-center justify-center">
                      {totalItems()}
                    </div>
                    <span>View Order</span>
                  </div>
                  <span>${(totalPrice() / 100).toFixed(2)}</span>
                </button>
              </div>
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
