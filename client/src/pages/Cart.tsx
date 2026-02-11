import { useCart } from "@/hooks/use-cart";
import { useCreateOrder } from "@/hooks/use-orders";
import { useAuth } from "@/hooks/use-auth";
import { Minus, Plus, Trash2, ArrowLeft, Utensils } from "lucide-react";
import { Link, useLocation } from "wouter";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

export default function Cart() {
  const { items, updateQuantity, removeItem, clearCart, totalPrice } = useCart();
  const { user } = useAuth();
  const { mutate: createOrder, isPending } = useCreateOrder();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [address, setAddress] = useState("123 Main St, San Francisco, CA");

  const total = totalPrice();
  const deliveryFee = 500; // $5.00
  const grandTotal = total + deliveryFee;

  const handleCheckout = () => {
    if (!user) {
      window.location.href = "/api/login";
      return;
    }

    if (items.length === 0) return;

    createOrder({
      restaurantId: items[0].restaurantId,
      deliveryAddress: address,
      items: items.map(i => ({ menuItemId: i.menuItemId, quantity: i.quantity })),
    }, {
      onSuccess: () => {
        clearCart();
        toast({ title: "Order Placed!", description: "Your food is being prepared." });
        setLocation("/orders");
      },
      onError: (err) => {
        toast({ title: "Error", description: err.message, variant: "destructive" });
      }
    });
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4 text-center">
        <div className="bg-secondary/50 p-6 rounded-full mb-6">
          <Utensils size={48} className="text-secondary-foreground" />
        </div>
        <h2 className="text-2xl font-display font-bold mb-2">Your cart is empty</h2>
        <p className="text-muted-foreground mb-8">Looks like you haven't added anything yet.</p>
        <Link href="/" className="btn-primary px-8 py-3 rounded-xl font-bold">
          Browse Restaurants
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30 pb-24 md:pb-12">
      <div className="bg-background border-b border-border sticky top-0 z-10">
        <div className="container mx-auto px-4 h-16 flex items-center gap-4">
          <Link href="/" className="p-2 hover:bg-muted rounded-full transition-colors">
            <ArrowLeft size={20} />
          </Link>
          <h1 className="text-xl font-display font-bold">Checkout</h1>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Order Items */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-card rounded-3xl p-6 shadow-sm border border-border">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold">{items[0].restaurantName}</h2>
              <button onClick={() => clearCart()} className="text-sm text-destructive font-medium hover:underline">
                Clear Cart
              </button>
            </div>
            
            <div className="space-y-6">
              {items.map((item) => (
                <div key={item.menuItemId} className="flex gap-4">
                  <div className="flex-1">
                    <div className="flex justify-between mb-1">
                      <h3 className="font-medium">{item.name}</h3>
                      <span className="font-medium">${(item.price * item.quantity / 100).toFixed(2)}</span>
                    </div>
                    <div className="flex items-center gap-3 mt-2">
                      <div className="flex items-center gap-3 bg-muted rounded-lg p-1">
                        <button 
                          onClick={() => item.quantity > 1 ? updateQuantity(item.menuItemId, -1) : removeItem(item.menuItemId)}
                          className="w-7 h-7 flex items-center justify-center bg-white rounded shadow-sm text-foreground hover:scale-105 transition-transform"
                        >
                          {item.quantity === 1 ? <Trash2 size={14} className="text-destructive" /> : <Minus size={14} />}
                        </button>
                        <span className="text-sm font-bold w-4 text-center">{item.quantity}</span>
                        <button 
                          onClick={() => updateQuantity(item.menuItemId, 1)}
                          className="w-7 h-7 flex items-center justify-center bg-white rounded shadow-sm text-foreground hover:scale-105 transition-transform"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-card rounded-3xl p-6 shadow-sm border border-border">
            <h2 className="text-lg font-bold mb-4">Delivery Details</h2>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground block mb-1.5">Delivery Address</label>
                <input 
                  type="text" 
                  value={address} 
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full p-3 rounded-xl bg-muted border-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Summary */}
        <div className="lg:col-span-1">
          <div className="bg-card rounded-3xl p-6 shadow-sm border border-border sticky top-24">
            <h2 className="text-lg font-bold mb-4">Order Summary</h2>
            
            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span>${(total / 100).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Delivery Fee</span>
                <span>${(deliveryFee / 100).toFixed(2)}</span>
              </div>
              <div className="h-px bg-border my-2" />
              <div className="flex justify-between text-lg font-bold text-foreground">
                <span>Total</span>
                <span>${(grandTotal / 100).toFixed(2)}</span>
              </div>
            </div>

            <button 
              onClick={handleCheckout}
              disabled={isPending}
              className="w-full btn-primary py-4 rounded-xl font-bold text-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isPending ? "Placing Order..." : "Place Order"}
            </button>
            <p className="text-center text-xs text-muted-foreground mt-4">
              By placing an order, you agree to our Terms of Service.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
