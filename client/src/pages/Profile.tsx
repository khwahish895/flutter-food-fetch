import { useAuth } from "@/hooks/use-auth";
import { LogOut, User as UserIcon, Settings, Heart, CreditCard, Bell } from "lucide-react";

export default function Profile() {
  const { user, logout } = useAuth();

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4">
        <h1 className="text-2xl font-bold mb-4">Profile</h1>
        <p className="mb-6 text-muted-foreground">Please log in to view your profile</p>
        <a href="/api/login" className="btn-primary px-8 py-3 rounded-xl font-bold">Log In</a>
      </div>
    );
  }

  const menuItems = [
    { icon: Heart, label: "Favorites" },
    { icon: CreditCard, label: "Payment Methods" },
    { icon: Bell, label: "Notifications" },
    { icon: Settings, label: "Settings" },
  ];

  return (
    <div className="min-h-screen bg-muted/30 pb-24 md:pb-12">
      <div className="bg-background border-b border-border">
        <div className="container mx-auto px-4 py-8 flex flex-col items-center">
          <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-background shadow-lg mb-4">
            <img 
              src={user.profileImageUrl || `https://ui-avatars.com/api/?name=${user.firstName}+${user.lastName}&background=random`} 
              alt={user.firstName || "User"} 
              className="w-full h-full object-cover"
            />
          </div>
          <h1 className="text-2xl font-display font-bold">{user.firstName} {user.lastName}</h1>
          <p className="text-muted-foreground">{user.email}</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 max-w-lg space-y-4">
        <div className="bg-card border border-border rounded-3xl overflow-hidden shadow-sm">
          {menuItems.map((item, i) => (
            <button key={i} className="w-full flex items-center gap-4 p-4 hover:bg-muted/50 transition-colors border-b border-border last:border-0 text-left">
              <div className="bg-secondary p-2 rounded-lg text-secondary-foreground">
                <item.icon size={20} />
              </div>
              <span className="font-medium flex-1">{item.label}</span>
            </button>
          ))}
        </div>

        <button 
          onClick={() => logout()}
          className="w-full flex items-center justify-center gap-2 p-4 bg-white border border-border rounded-3xl text-destructive font-bold hover:bg-destructive/5 transition-colors shadow-sm"
        >
          <LogOut size={20} />
          Log Out
        </button>
      </div>
    </div>
  );
}
