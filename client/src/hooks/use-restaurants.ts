import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { type InsertRestaurant, type InsertMenuItem } from "@shared/schema";

// GET /api/restaurants
export function useRestaurants() {
  return useQuery({
    queryKey: [api.restaurants.list.path],
    queryFn: async () => {
      const res = await fetch(api.restaurants.list.path);
      if (!res.ok) throw new Error("Failed to fetch restaurants");
      return api.restaurants.list.responses[200].parse(await res.json());
    },
  });
}

// GET /api/restaurants/:id
export function useRestaurant(id: number) {
  return useQuery({
    queryKey: [api.restaurants.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.restaurants.get.path, { id });
      const res = await fetch(url);
      if (!res.ok) throw new Error("Restaurant not found");
      return api.restaurants.get.responses[200].parse(await res.json());
    },
    enabled: !!id,
  });
}

// GET /api/restaurants/:id/menu
export function useRestaurantMenu(id: number) {
  return useQuery({
    queryKey: [api.restaurants.getMenu.path, id],
    queryFn: async () => {
      const url = buildUrl(api.restaurants.getMenu.path, { id });
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch menu");
      return api.restaurants.getMenu.responses[200].parse(await res.json());
    },
    enabled: !!id,
  });
}

// POST /api/restaurants
export function useCreateRestaurant() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertRestaurant) => {
      const res = await fetch(api.restaurants.create.path, {
        method: api.restaurants.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create restaurant");
      return api.restaurants.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.restaurants.list.path] });
    },
  });
}

// POST /api/restaurants/:id/menu
export function useAddMenuItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ restaurantId, ...item }: InsertMenuItem & { restaurantId: number }) => {
      const url = buildUrl(api.restaurants.addMenuItem.path, { id: restaurantId });
      const res = await fetch(url, {
        method: api.restaurants.addMenuItem.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(item),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to add menu item");
      return api.restaurants.addMenuItem.responses[201].parse(await res.json());
    },
    onSuccess: (_, variables) => {
      const url = buildUrl(api.restaurants.getMenu.path, { id: variables.restaurantId });
      queryClient.invalidateQueries({ queryKey: [url] });
    },
  });
}
