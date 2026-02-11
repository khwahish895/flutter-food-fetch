import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CartItem {
  menuItemId: number;
  name: string;
  price: number; // in cents
  quantity: number;
  restaurantId: number;
  restaurantName: string;
}

interface CartStore {
  items: CartItem[];
  addItem: (item: Omit<CartItem, 'quantity'>) => void;
  removeItem: (menuItemId: number) => void;
  updateQuantity: (menuItemId: number, delta: number) => void;
  clearCart: () => void;
  totalItems: () => number;
  totalPrice: () => number;
}

export const useCart = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (newItem) => {
        set((state) => {
          // If adding item from different restaurant, confirm clear?
          // For MVP simplicity: if restaurant ID differs, clear cart first
          const currentRestaurantId = state.items[0]?.restaurantId;
          let items = [...state.items];

          if (currentRestaurantId && currentRestaurantId !== newItem.restaurantId) {
            if (!window.confirm("Start a new basket? Adding items from a different restaurant will clear your current cart.")) {
              return state;
            }
            items = [];
          }

          const existingItemIndex = items.findIndex(i => i.menuItemId === newItem.menuItemId);
          
          if (existingItemIndex > -1) {
            items[existingItemIndex].quantity += 1;
          } else {
            items.push({ ...newItem, quantity: 1 });
          }

          return { items };
        });
      },
      removeItem: (menuItemId) => {
        set((state) => ({
          items: state.items.filter((i) => i.menuItemId !== menuItemId),
        }));
      },
      updateQuantity: (menuItemId, delta) => {
        set((state) => {
          const items = state.items.map((item) => {
            if (item.menuItemId === menuItemId) {
              return { ...item, quantity: Math.max(0, item.quantity + delta) };
            }
            return item;
          }).filter(item => item.quantity > 0);
          return { items };
        });
      },
      clearCart: () => set({ items: [] }),
      totalItems: () => get().items.reduce((acc, item) => acc + item.quantity, 0),
      totalPrice: () => get().items.reduce((acc, item) => acc + (item.price * item.quantity), 0),
    }),
    {
      name: 'food-delivery-cart',
    }
  )
);
