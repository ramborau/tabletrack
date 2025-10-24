"use client";

import { useEffect, useState } from "react";
import { getAllMenuItems, deleteMenuItem, toggleMenuItemAvailability } from "@/lib/actions/menu";
import { UtensilsCrossed, Plus, Edit, Trash2, Search, Power, PowerOff } from "lucide-react";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

type MenuItem = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  category: string;
  type: "FOOD" | "DRINKS" | "SHISHA";
  isAvailable: boolean;
  imageUrl: string | null;
  createdAt: Date;
  updatedAt: Date;
};

export default function MenuPage() {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [filteredItems, setFilteredItems] = useState<MenuItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState<"ALL" | "FOOD" | "DRINKS" | "SHISHA">("ALL");
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [availabilityFilter, setAvailabilityFilter] = useState<"ALL" | "AVAILABLE" | "UNAVAILABLE">("ALL");

  useEffect(() => {
    loadMenuItems();
  }, []);

  useEffect(() => {
    filterItems();
  }, [menuItems, searchQuery, selectedType, selectedCategory, availabilityFilter]);

  async function loadMenuItems() {
    setIsLoading(true);
    const result = await getAllMenuItems();
    if (result.success) {
      setMenuItems(result.menuItems as MenuItem[]);
    } else {
      setError(result.error || "Failed to load menu items");
    }
    setIsLoading(false);
  }

  function filterItems() {
    let filtered = [...menuItems];

    // Filter by type
    if (selectedType !== "ALL") {
      filtered = filtered.filter((item) => item.type === selectedType);
    }

    // Filter by category
    if (selectedCategory !== "ALL") {
      filtered = filtered.filter((item) => item.category === selectedCategory);
    }

    // Filter by availability
    if (availabilityFilter === "AVAILABLE") {
      filtered = filtered.filter((item) => item.isAvailable);
    } else if (availabilityFilter === "UNAVAILABLE") {
      filtered = filtered.filter((item) => !item.isAvailable);
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (item) =>
          item.name.toLowerCase().includes(query) ||
          item.description?.toLowerCase().includes(query) ||
          item.category.toLowerCase().includes(query)
      );
    }

    setFilteredItems(filtered);
  }

  async function handleDelete(id: string, name: string) {
    if (!confirm(`Are you sure you want to delete "${name}"?`)) {
      return;
    }

    const result = await deleteMenuItem(id);
    if (result.success) {
      await loadMenuItems();
    } else {
      alert(result.error);
    }
  }

  async function handleToggleAvailability(id: string) {
    const result = await toggleMenuItemAvailability(id);
    if (result.success) {
      await loadMenuItems();
    } else {
      alert(result.error);
    }
  }

  // Get unique categories for current type filter
  const getCategories = () => {
    const items = selectedType === "ALL" ? menuItems : menuItems.filter((item) => item.type === selectedType);
    const categories = Array.from(new Set(items.map((item) => item.category)));
    return categories.sort();
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-golden">Loading menu items...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg border border-red-500/50 bg-red-500/10 p-4 text-red-400">
        {error}
      </div>
    );
  }

  const foodItems = filteredItems.filter((item) => item.type === "FOOD");
  const drinkItems = filteredItems.filter((item) => item.type === "DRINKS");
  const shishaItems = filteredItems.filter((item) => item.type === "SHISHA");

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Menu Management</h1>
          <p className="mt-1 text-muted-foreground">
            Manage your restaurant menu items ({menuItems.length} total)
          </p>
        </div>
        <div className="flex gap-3">
          <Link
            href="/admin/dashboard/menu/qr"
            className="flex items-center gap-2 rounded-full border border-golden bg-transparent px-6 py-3 font-bold text-golden transition-all hover:bg-golden/10 active:scale-95"
          >
            <Search className="h-5 w-5" />
            QR Code
          </Link>
          <Link
            href="/admin/dashboard/menu/new"
            className="flex items-center gap-2 rounded-full bg-golden px-6 py-3 font-bold text-dark-bg transition-all hover:bg-golden-dark active:scale-95"
          >
            <Plus className="h-5 w-5" />
            Add Menu Item
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="grid gap-4 md:grid-cols-4">
        {/* Search */}
        <div className="md:col-span-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search menu items..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Category Filter */}
        <Select value={selectedCategory} onValueChange={setSelectedCategory}>
          <SelectTrigger>
            <SelectValue placeholder="All Categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Categories</SelectItem>
            {getCategories().map((category) => (
              <SelectItem key={category} value={category}>
                {category}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Availability Filter */}
        <Select value={availabilityFilter} onValueChange={(value: any) => setAvailabilityFilter(value)}>
          <SelectTrigger>
            <SelectValue placeholder="Availability" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Items</SelectItem>
            <SelectItem value="AVAILABLE">Available Only</SelectItem>
            <SelectItem value="UNAVAILABLE">Unavailable Only</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="ALL" value={selectedType} onValueChange={(value: any) => setSelectedType(value)}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="ALL">All ({filteredItems.length})</TabsTrigger>
          <TabsTrigger value="FOOD">Food ({foodItems.length})</TabsTrigger>
          <TabsTrigger value="DRINKS">Drinks ({drinkItems.length})</TabsTrigger>
          <TabsTrigger value="SHISHA">Shisha ({shishaItems.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="ALL" className="mt-6">
          <MenuItemsList items={filteredItems} onDelete={handleDelete} onToggleAvailability={handleToggleAvailability} />
        </TabsContent>

        <TabsContent value="FOOD" className="mt-6">
          <MenuItemsList items={foodItems} onDelete={handleDelete} onToggleAvailability={handleToggleAvailability} />
        </TabsContent>

        <TabsContent value="DRINKS" className="mt-6">
          <MenuItemsList items={drinkItems} onDelete={handleDelete} onToggleAvailability={handleToggleAvailability} />
        </TabsContent>

        <TabsContent value="SHISHA" className="mt-6">
          <MenuItemsList items={shishaItems} onDelete={handleDelete} onToggleAvailability={handleToggleAvailability} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function MenuItemsList({
  items,
  onDelete,
  onToggleAvailability,
}: {
  items: MenuItem[];
  onDelete: (id: string, name: string) => void;
  onToggleAvailability: (id: string) => void;
}) {
  if (items.length === 0) {
    return (
      <div className="rounded-lg border border-border bg-dark-surface p-12 text-center">
        <UtensilsCrossed className="mx-auto h-12 w-12 text-muted-foreground" />
        <h3 className="mt-4 text-lg font-semibold text-foreground">No menu items found</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          Try adjusting your filters or add a new menu item.
        </p>
      </div>
    );
  }

  // Group items by category
  const groupedItems = items.reduce((acc, item) => {
    if (!acc[item.category]) {
      acc[item.category] = [];
    }
    acc[item.category].push(item);
    return acc;
  }, {} as Record<string, MenuItem[]>);

  const categories = Object.keys(groupedItems).sort();

  return (
    <div className="space-y-8">
      {categories.map((category) => (
        <div key={category} className="space-y-4">
          <h2 className="text-xl font-bold text-golden">{category}</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {groupedItems[category].map((item) => (
              <div
                key={item.id}
                className={cn(
                  "group rounded-xl border bg-dark-surface p-4 transition-all hover:border-golden/50",
                  item.isAvailable ? "border-golden/30" : "border-border opacity-60"
                )}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-foreground">{item.name}</h3>
                      {!item.isAvailable && (
                        <span className="rounded-full bg-red-500/20 px-2 py-0.5 text-xs text-red-400">
                          Unavailable
                        </span>
                      )}
                    </div>
                    {item.description && (
                      <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                        {item.description}
                      </p>
                    )}
                    <p className="mt-2 text-lg font-bold text-golden">${item.price.toFixed(2)}</p>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onToggleAvailability(item.id)}
                    className={cn(
                      "flex-1",
                      item.isAvailable
                        ? "border-green-500/50 text-green-400 hover:bg-green-500/10"
                        : "border-red-500/50 text-red-400 hover:bg-red-500/10"
                    )}
                  >
                    {item.isAvailable ? (
                      <>
                        <Power className="mr-2 h-4 w-4" />
                        On
                      </>
                    ) : (
                      <>
                        <PowerOff className="mr-2 h-4 w-4" />
                        Off
                      </>
                    )}
                  </Button>

                  <Link href={`/admin/dashboard/menu/${item.id}`}>
                    <Button variant="outline" size="sm">
                      <Edit className="h-4 w-4" />
                    </Button>
                  </Link>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onDelete(item.id, item.name)}
                    className="border-red-500/50 text-red-400 hover:bg-red-500/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
