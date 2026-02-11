import { db } from "./db";
import { eq, desc } from "drizzle-orm";
import {
  restaurants, menuItems, orders, orderItems,
  type Restaurant, type InsertRestaurant,
  type MenuItem, type InsertMenuItem,
  type Order, type InsertOrder,
  type OrderItem, type InsertOrderItem,
  type OrderStatus,
  type CreateOrderRequest,
} from "@shared/schema";
import { authStorage, type IAuthStorage } from "./replit_integrations/auth/storage";

// Interface for app storage
export interface IStorage extends IAuthStorage {
  // Restaurants
  getRestaurants(): Promise<Restaurant[]>;
  getRestaurant(id: number): Promise<Restaurant | undefined>;
  createRestaurant(restaurant: InsertRestaurant): Promise<Restaurant>;

  // Menu Items
  getMenuItems(restaurantId: number): Promise<MenuItem[]>;
  getMenuItem(id: number): Promise<MenuItem | undefined>;
  createMenuItem(menuItem: InsertMenuItem): Promise<MenuItem>;

  // Orders
  getOrders(userId: string): Promise<(Order & { restaurant: Restaurant, items: (OrderItem & { menuItem: MenuItem })[] })[]>;
  getOrder(id: number): Promise<(Order & { restaurant: Restaurant, items: (OrderItem & { menuItem: MenuItem })[] }) | undefined>;
  createOrder(userId: string, orderData: CreateOrderRequest): Promise<Order>;
  updateOrderStatus(id: number, status: OrderStatus): Promise<Order | undefined>;
}

// Combine AuthStorage with DatabaseStorage
export class DatabaseStorage implements IStorage {
  // --- Auth Storage Methods (Delegated) ---
  async getUser(id: string) {
    return authStorage.getUser(id);
  }
  async upsertUser(user: any) {
    return authStorage.upsertUser(user);
  }

  // --- Restaurant Methods ---
  async getRestaurants(): Promise<Restaurant[]> {
    return await db.select().from(restaurants).orderBy(desc(restaurants.id));
  }

  async getRestaurant(id: number): Promise<Restaurant | undefined> {
    const [restaurant] = await db.select().from(restaurants).where(eq(restaurants.id, id));
    return restaurant;
  }

  async createRestaurant(restaurant: InsertRestaurant): Promise<Restaurant> {
    const [newRestaurant] = await db.insert(restaurants).values(restaurant).returning();
    return newRestaurant;
  }

  // --- Menu Item Methods ---
  async getMenuItems(restaurantId: number): Promise<MenuItem[]> {
    return await db.select().from(menuItems).where(eq(menuItems.restaurantId, restaurantId));
  }

  async getMenuItem(id: number): Promise<MenuItem | undefined> {
    const [item] = await db.select().from(menuItems).where(eq(menuItems.id, id));
    return item;
  }

  async createMenuItem(menuItem: InsertMenuItem): Promise<MenuItem> {
    const [newItem] = await db.insert(menuItems).values(menuItem).returning();
    return newItem;
  }

  // --- Order Methods ---
  async getOrders(userId: string): Promise<(Order & { restaurant: Restaurant, items: (OrderItem & { menuItem: MenuItem })[] })[]> {
    // This is a complex join, simplifying for MVP by fetching orders then restaurants/items
    // Ideally use query builder's 'with' or manual joins for performance
    const userOrders = await db.select().from(orders).where(eq(orders.userId, userId)).orderBy(desc(orders.createdAt));

    const results = [];
    for (const order of userOrders) {
      const [restaurant] = await db.select().from(restaurants).where(eq(restaurants.id, order.restaurantId));
      const items = await db.select().from(orderItems).where(eq(orderItems.orderId, order.id));

      const itemsWithMenu = [];
      for (const item of items) {
        const [menuItem] = await db.select().from(menuItems).where(eq(menuItems.id, item.menuItemId));
        itemsWithMenu.push({ ...item, menuItem });
      }

      results.push({ ...order, restaurant, items: itemsWithMenu });
    }
    return results;
  }

  async getOrder(id: number): Promise<(Order & { restaurant: Restaurant, items: (OrderItem & { menuItem: MenuItem })[] }) | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    if (!order) return undefined;

    const [restaurant] = await db.select().from(restaurants).where(eq(restaurants.id, order.restaurantId));
    const items = await db.select().from(orderItems).where(eq(orderItems.orderId, order.id));

    const itemsWithMenu = [];
    for (const item of items) {
      const [menuItem] = await db.select().from(menuItems).where(eq(menuItems.id, item.menuItemId));
      itemsWithMenu.push({ ...item, menuItem });
    }

    return { ...order, restaurant, items: itemsWithMenu };
  }

  async createOrder(userId: string, orderData: CreateOrderRequest): Promise<Order> {
    // 1. Calculate total amount
    let totalAmount = 0;
    const orderItemsData = [];

    for (const item of orderData.items) {
      const [menuItem] = await db.select().from(menuItems).where(eq(menuItems.id, item.menuItemId));
      if (!menuItem) throw new Error(`Menu item ${item.menuItemId} not found`);

      totalAmount += menuItem.price * item.quantity;
      orderItemsData.push({
        menuItemId: item.menuItemId,
        quantity: item.quantity,
        priceAtTime: menuItem.price
      });
    }

    // 2. Create Order
    const [newOrder] = await db.insert(orders).values({
      userId,
      restaurantId: orderData.restaurantId,
      status: "pending",
      totalAmount,
      deliveryAddress: orderData.deliveryAddress
    }).returning();

    // 3. Create Order Items
    for (const itemData of orderItemsData) {
      await db.insert(orderItems).values({
        orderId: newOrder.id,
        ...itemData
      });
    }

    return newOrder;
  }

  async updateOrderStatus(id: number, status: OrderStatus): Promise<Order | undefined> {
    const [updatedOrder] = await db.update(orders)
      .set({ status })
      .where(eq(orders.id, id))
      .returning();
    return updatedOrder;
  }
}

export const storage = new DatabaseStorage();
