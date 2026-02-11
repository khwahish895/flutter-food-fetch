import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api, errorSchemas } from "@shared/routes";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";
import { z } from "zod";

// Seed data function
async function seedDatabase() {
  const existingRestaurants = await storage.getRestaurants();
  if (existingRestaurants.length === 0) {
    console.log("Seeding database...");
    const restaurant1 = await storage.createRestaurant({
      name: "Burger King",
      description: "Home of the Whopper",
      address: "123 Burger Lane",
      imageUrl: "https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=800&q=80",
      ownerId: "system", // In a real app, this would be a real user ID
    });
    await storage.createMenuItem({
      restaurantId: restaurant1.id,
      name: "Whopper Meal",
      description: "Flame-grilled beef patty, topped with tomatoes, fresh cut lettuce, mayo, pickles, a swirl of ketchup, and sliced white onions on a soft sesame seed bun.",
      price: 1299, // $12.99
      imageUrl: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&q=80",
    });
    await storage.createMenuItem({
      restaurantId: restaurant1.id,
      name: "Chicken Fries",
      description: "Breaded, crispy white meat chicken perfect for dipping in any of our delicious dipping sauces.",
      price: 549, // $5.49
      imageUrl: "https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=800&q=80",
    });

    const restaurant2 = await storage.createRestaurant({
      name: "Pizza Hut",
      description: "No One OutPizzas the Hut",
      address: "456 Pizza Place",
      imageUrl: "https://images.unsplash.com/photo-1590947132387-155cc02f3212?w=800&q=80",
      ownerId: "system",
    });
    await storage.createMenuItem({
      restaurantId: restaurant2.id,
      name: "Pepperoni Lover's Pizza",
      description: "Loaded with pepperoni and mozzarella cheese.",
      price: 1899, // $18.99
      imageUrl: "https://images.unsplash.com/photo-1628840042765-356cda07504e?w=800&q=80",
    });
    
    console.log("Database seeded!");
  }
}

export async function registerRoutes(httpServer: Server, app: Express): Promise<Server> {
  // Auth Setup (Replit Auth)
  await setupAuth(app);
  registerAuthRoutes(app);

  // --- Restaurants ---
  app.get(api.restaurants.list.path, async (_req, res) => {
    const restaurants = await storage.getRestaurants();
    res.json(restaurants);
  });

  app.get(api.restaurants.get.path, async (req, res) => {
    const restaurant = await storage.getRestaurant(Number(req.params.id));
    if (!restaurant) return res.status(404).json({ message: "Restaurant not found" });
    res.json(restaurant);
  });

  app.post(api.restaurants.create.path, isAuthenticated, async (req: any, res) => {
    try {
      // In a real app, user.id would be ownerId
      const input = api.restaurants.create.input.parse(req.body);
      const restaurant = await storage.createRestaurant({ ...input, ownerId: req.user?.claims?.sub || "unknown" });
      res.status(201).json(restaurant);
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json(err.errors);
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  // --- Menu Items ---
  app.get(api.restaurants.getMenu.path, async (req, res) => {
    const items = await storage.getMenuItems(Number(req.params.id));
    res.json(items);
  });

  app.post(api.restaurants.addMenuItem.path, isAuthenticated, async (req, res) => {
    try {
      const restaurantId = Number(req.params.id);
      const restaurant = await storage.getRestaurant(restaurantId);
      if (!restaurant) return res.status(404).json({ message: "Restaurant not found" });
      
      // Ideally check ownership here: if (restaurant.ownerId !== req.user.sub) return 403

      const input = api.restaurants.addMenuItem.input.parse(req.body);
      const item = await storage.createMenuItem({ ...input, restaurantId });
      res.status(201).json(item);
    } catch (err) {
       if (err instanceof z.ZodError) return res.status(400).json(err.errors);
       res.status(500).json({ message: "Internal Server Error" });
    }
  });

  // --- Orders ---
  app.get(api.orders.list.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user?.claims?.sub;
    const orders = await storage.getOrders(userId);
    res.json(orders);
  });

  app.get(api.orders.get.path, isAuthenticated, async (req: any, res) => {
    const order = await storage.getOrder(Number(req.params.id));
    if (!order) return res.status(404).json({ message: "Order not found" });
    
    // Check if order belongs to user
    if (order.userId !== req.user?.claims?.sub) {
        return res.status(401).json({ message: "Unauthorized" });
    }
    
    res.json(order);
  });

  app.post(api.orders.create.path, isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub;
      const input = api.orders.create.input.parse(req.body);
      const order = await storage.createOrder(userId, input);
      res.status(201).json(order);
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json(err.errors);
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.patch(api.orders.updateStatus.path, isAuthenticated, async (req, res) => {
    // In real app, check if user is restaurant owner
    try {
      const input = api.orders.updateStatus.input.parse(req.body);
      const order = await storage.updateOrderStatus(Number(req.params.id), input.status);
      if (!order) return res.status(404).json({ message: "Order not found" });
      res.json(order);
    } catch (err) {
       if (err instanceof z.ZodError) return res.status(400).json(err.errors);
       res.status(500).json({ message: "Internal Server Error" });
    }
  });

  // Initial Seed
  seedDatabase().catch(console.error);

  return httpServer;
}
