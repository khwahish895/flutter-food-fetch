import { Link, useLocation } from "wouter";
import { Home, ShoppingBag, User, Utensils, LogOut } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useCart } from "@/hooks/use-cart";
import { cn } from "@/lib/utils";

export function Navigation() {
  const [location] = useLocation();
  const { user, logout } = useAuth();
  const { totalItems } = useCart();
  const cartCount = totalItems();

  const isActive = (path: string) => location === path;

  // Mobile Bottom Navigation
  const MobileNav = () => (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-background border-t border-border z-50 pb-[env(safe-area-inset-bottom)]">
      <div className="flex justify-around items-center h-16">
        <Link href="/" className={cn("flex flex-col items-center gap-1 p-2 text-xs font-medium transition-colors", isActive("/") ? "text-primary" : "text-muted-foreground hover:text-foreground")}>
          <Home size={24} strokeWidth={isActive("/") ? 2.5 : 2} />
          <span>Home</span>
        </Link>
        <Link href="/orders" className={cn("flex flex-col items-center gap-1 p-2 text-xs font-medium transition-colors", isActive("/orders") ? "text-primary" : "text-muted-foreground hover:text-foreground")}>
          <Utensils size={24} strokeWidth={isActive("/orders") ? 2.5 : 2} />
          <span>Orders</span>
        </Link>
        <Link href="/cart" className={cn("flex flex-col items-center gap-1 p-2 text-xs font-medium transition-colors relative", isActive("/cart") ? "text-primary" : "text-muted-foreground hover:text-foreground")}>
          <div className="relative">
            <ShoppingBag size={24} strokeWidth={isActive("/cart") ? 2.5 : 2} />
            {cartCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-primary text-primary-foreground text-[10px] font-bold h-4 w-4 rounded-full flex items-center justify-center shadow-sm">
                {cartCount}
              </span>
            )}
          </div>
          <span>Cart</span>
        </Link>
        <Link href="/profile" className={cn("flex flex-col items-center gap-1 p-2 text-xs font-medium transition-colors", isActive("/profile") ? "text-primary" : "text-muted-foreground hover:text-foreground")}>
          <User size={24} strokeWidth={isActive("/profile") ? 2.5 : 2} />
          <span>Profile</span>
        </Link>
      </div>
    </nav>
  );

  // Desktop Top Navigation
  const DesktopNav = () => (
    <nav className="hidden md:block sticky top-0 z-50 w-full bg-background/80 backdrop-blur-md border-b border-border">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="bg-primary p-2 rounded-xl text-primary-foreground">
            <Utensils size={24} />
          </div>
          <span className="text-xl font-display font-bold text-foreground tracking-tight">CraveDash</span>
        </Link>

        <div className="flex items-center gap-8">
          <Link href="/" className={cn("text-sm font-medium transition-colors hover:text-primary", isActive("/") ? "text-primary" : "text-muted-foreground")}>
            Restaurants
          </Link>
          <Link href="/orders" className={cn("text-sm font-medium transition-colors hover:text-primary", isActive("/orders") ? "text-primary" : "text-muted-foreground")}>
            My Orders
          </Link>
        </div>

        <div className="flex items-center gap-4">
          <Link href="/cart" className="relative p-2 text-muted-foreground hover:text-primary transition-colors">
            <ShoppingBag size={24} />
            {cartCount > 0 && (
              <span className="absolute top-0 right-0 bg-primary text-primary-foreground text-xs font-bold h-5 w-5 rounded-full flex items-center justify-center shadow-sm animate-in zoom-in duration-200">
                {cartCount}
              </span>
            )}
          </Link>

          {user ? (
            <div className="flex items-center gap-4">
              <Link href="/profile" className="flex items-center gap-2 text-sm font-medium hover:bg-muted p-2 rounded-lg transition-colors">
                <img 
                  src={user.profileImageUrl || `https://ui-avatars.com/api/?name=${user.firstName}+${user.lastName}&background=random`} 
                  alt={user.firstName || "User"} 
                  className="w-8 h-8 rounded-full border border-border"
                />
                <span className="hidden lg:inline">{user.firstName}</span>
              </Link>
              <button onClick={() => logout()} className="text-muted-foreground hover:text-destructive transition-colors">
                <LogOut size={20} />
              </button>
            </div>
          ) : (
            <a href="/api/login" className="px-5 py-2.5 rounded-full bg-primary text-primary-foreground font-semibold text-sm shadow-lg shadow-primary/25 hover:shadow-xl hover:-translate-y-0.5 transition-all">
              Login
            </a>
          )}
        </div>
      </div>
    </nav>
  );

  return (
    <>
      <DesktopNav />
      <MobileNav />
      {/* Bottom spacer for mobile nav */}
      <div className="h-16 md:hidden" />
    </>
  );
}
