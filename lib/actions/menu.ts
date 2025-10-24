"use server";

import { db } from "@/lib/db";

export type MenuItemFormData = {
  name: string;
  description?: string;
  price: number;
  category: string;
  type: "FOOD" | "DRINKS" | "SHISHA";
  isAvailable: boolean;
  imageUrl?: string;
};

export async function getAllMenuItems(filters?: {
  type?: "FOOD" | "DRINKS" | "SHISHA";
  category?: string;
  isAvailable?: boolean;
  search?: string;
}) {
  try {
    const where: any = {};

    if (filters?.type) {
      where.type = filters.type;
    }

    if (filters?.category) {
      where.category = filters.category;
    }

    if (filters?.isAvailable !== undefined) {
      where.isAvailable = filters.isAvailable;
    }

    if (filters?.search) {
      where.OR = [
        { name: { contains: filters.search, mode: 'insensitive' } },
        { description: { contains: filters.search, mode: 'insensitive' } },
        { category: { contains: filters.search, mode: 'insensitive' } },
      ];
    }

    const menuItems = await db.menuItem.findMany({
      where,
      orderBy: [
        { type: "asc" },
        { category: "asc" },
        { name: "asc" },
      ],
    });

    // Serialize dates to strings for Next.js server actions
    const serializedItems = menuItems.map(item => ({
      ...item,
      createdAt: item.createdAt.toISOString(),
      updatedAt: item.updatedAt.toISOString(),
    }));

    return { success: true, menuItems: serializedItems };
  } catch (error) {
    console.error("Error fetching menu items:", error);
    return { success: false, error: "Failed to fetch menu items" };
  }
}

export async function getMenuItemById(id: string) {
  try {
    const menuItem = await db.menuItem.findUnique({
      where: { id },
    });

    if (!menuItem) {
      return { success: false, error: "Menu item not found" };
    }

    // Serialize dates to strings
    const serializedItem = {
      ...menuItem,
      createdAt: menuItem.createdAt.toISOString(),
      updatedAt: menuItem.updatedAt.toISOString(),
    };

    return { success: true, menuItem: serializedItem };
  } catch (error) {
    console.error("Error fetching menu item:", error);
    return { success: false, error: "Failed to fetch menu item" };
  }
}

export async function createMenuItem(data: MenuItemFormData) {
  try {
    const menuItem = await db.menuItem.create({
      data: {
        name: data.name,
        description: data.description || null,
        price: data.price,
        category: data.category,
        type: data.type,
        isAvailable: data.isAvailable,
        imageUrl: data.imageUrl || null,
      },
    });

    // Serialize dates to strings
    const serializedItem = {
      ...menuItem,
      createdAt: menuItem.createdAt.toISOString(),
      updatedAt: menuItem.updatedAt.toISOString(),
    };

    return { success: true, menuItem: serializedItem };
  } catch (error) {
    console.error("Error creating menu item:", error);
    return { success: false, error: "Failed to create menu item" };
  }
}

export async function updateMenuItem(id: string, data: MenuItemFormData) {
  try {
    const menuItem = await db.menuItem.update({
      where: { id },
      data: {
        name: data.name,
        description: data.description || null,
        price: data.price,
        category: data.category,
        type: data.type,
        isAvailable: data.isAvailable,
        imageUrl: data.imageUrl || null,
      },
    });

    // Serialize dates to strings
    const serializedItem = {
      ...menuItem,
      createdAt: menuItem.createdAt.toISOString(),
      updatedAt: menuItem.updatedAt.toISOString(),
    };

    return { success: true, menuItem: serializedItem };
  } catch (error) {
    console.error("Error updating menu item:", error);
    return { success: false, error: "Failed to update menu item" };
  }
}

export async function deleteMenuItem(id: string) {
  try {
    await db.menuItem.delete({
      where: { id },
    });

    return { success: true };
  } catch (error) {
    console.error("Error deleting menu item:", error);
    return { success: false, error: "Failed to delete menu item" };
  }
}

export async function toggleMenuItemAvailability(id: string) {
  try {
    const menuItem = await db.menuItem.findUnique({
      where: { id },
      select: { isAvailable: true },
    });

    if (!menuItem) {
      return { success: false, error: "Menu item not found" };
    }

    const updated = await db.menuItem.update({
      where: { id },
      data: {
        isAvailable: !menuItem.isAvailable,
      },
    });

    // Serialize dates to strings
    const serializedItem = {
      ...updated,
      createdAt: updated.createdAt.toISOString(),
      updatedAt: updated.updatedAt.toISOString(),
    };

    return { success: true, menuItem: serializedItem };
  } catch (error) {
    console.error("Error toggling menu item availability:", error);
    return { success: false, error: "Failed to toggle availability" };
  }
}

export async function getMenuCategories() {
  try {
    const categories = await db.menuItem.findMany({
      distinct: ['category'],
      select: {
        category: true,
        type: true,
      },
      orderBy: {
        category: 'asc',
      },
    });

    return { success: true, categories };
  } catch (error) {
    console.error("Error fetching categories:", error);
    return { success: false, error: "Failed to fetch categories" };
  }
}
