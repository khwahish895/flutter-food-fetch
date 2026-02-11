import { useOrders, useOrder } from "@/hooks/use-orders";
import { useAuth } from "@/hooks/use-auth";
import { Loader2, Package, Clock, CheckCircle2, XCircle } from "lucide-react";
import { Link } from "wouter";
import { cn } from "@/lib/utils";
import { format } from "date-fns";

const statusConfig = {
  pending: { label: "Pending", color: "text-orange-500", bg: "bg-orange-500/10", icon: Clock },
  preparing: { label: "Preparing", color: "text-blue-500", bg: "bg-blue-500/10", icon: Package },
  out_for_delivery: { label: "Out for Delivery", color: "text-purple-500", bg: "bg-purple-500/10", icon: Package },
  delivered: { label: "Delivered", color: "text-green-500", bg: "bg-green-500/10", icon: CheckCircle2 },
  cancelled: { label: "Cancelled", color: "text-red-500", bg: "bg-red-500/10", icon: XCircle },
};

export default function Orders() {
  const { user, isLoading: isAuthLoading } = useAuth();
  const { data: orders, isLoading: isOrdersLoading } = useOrders();

  if (isAuthLoading || isOrdersLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="animate-spin text-primary" size={32} />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4 text-center">
        <h2 className="text-2xl font-bold mb-4">Please login to view orders</h2>
        <a href="/api/login" className="btn-primary px-8 py-3 rounded-xl font-bold">Login</a>
      </div>
    );
  }

  if (!orders || orders.length === 0) {
    return (
      <div className="min-h-screen p-4 flex flex-col items-center justify-center text-center">
        <Package className="w-16 h-16 text-muted-foreground mb-4 opacity-50" />
        <h2 className="text-xl font-bold mb-2">No past orders</h2>
        <p className="text-muted-foreground mb-6">You haven't ordered anything yet.</p>
        <Link href="/" className="btn-primary px-6 py-2 rounded-xl">Start Ordering</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-24 md:pb-12 bg-background">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-2xl font-display font-bold mb-8">Your Orders</h1>
        
        <div className="space-y-6 max-w-2xl mx-auto">
          {orders.map((order) => {
            const status = statusConfig[order.status as keyof typeof statusConfig];
            const StatusIcon = status.icon;

            return (
              <div key={order.id} className="bg-card border border-border rounded-3xl p-6 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-bold text-lg">{order.restaurant.name}</h3>
                    <p className="text-sm text-muted-foreground">
                      {format(new Date(order.createdAt!), "MMM d, yyyy • h:mm a")}
                    </p>
                  </div>
                  <div className={cn("px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5", status.bg, status.color)}>
                    <StatusIcon size={12} />
                    {status.label}
                  </div>
                </div>

                <div className="space-y-2 mb-4">
                  {order.items.map((item) => (
                    <div key={item.id} className="flex justify-between text-sm">
                      <div className="flex gap-2">
                        <span className="font-bold text-muted-foreground">{item.quantity}x</span>
                        <span>{item.menuItem.name}</span>
                      </div>
                      <span className="text-muted-foreground">${(item.priceAtTime * item.quantity / 100).toFixed(2)}</span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-border pt-4 flex justify-between items-center">
                  <span className="font-bold">Total</span>
                  <span className="font-bold text-lg">${(order.totalAmount / 100).toFixed(2)}</span>
                </div>
                
                {order.status !== 'delivered' && order.status !== 'cancelled' && (
                  <div className="mt-4 pt-4 border-t border-border/50">
                    <div className="w-full bg-muted rounded-full h-2 mb-2">
                      <div 
                        className="bg-primary h-2 rounded-full transition-all duration-1000"
                        style={{ 
                          width: order.status === 'pending' ? '25%' 
                            : order.status === 'preparing' ? '50%' 
                            : order.status === 'out_for_delivery' ? '75%' 
                            : '100%' 
                        }}
                      />
                    </div>
                    <p className="text-xs text-center text-muted-foreground">
                      Order is being processed...
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
