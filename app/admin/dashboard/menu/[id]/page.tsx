"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import {
  getMenuItemById,
  updateMenuItem,
  type MenuItemFormData,
} from "@/lib/actions/menu";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const CATEGORIES = {
  FOOD: ["Starters", "Cheese & Fruit", "Salads", "Pizza", "Pasta", "Main", "Sides", "Dessert"],
  DRINKS: [
    "Vodka",
    "Gin",
    "Rum",
    "Tequila",
    "Scotch Whisky",
    "American Whiskey",
    "Irish Whiskey",
    "Cognac And Brandy",
    "Aperitifs",
    "Liqueurs",
    "Shots",
    "Classic Cocktails",
    "Signature Cocktails",
    "Bottled Beer",
    "White Wine",
    "Red Wine",
    "Rose Wine",
    "Champagne",
    "Prosecco",
    "Sparkling Wine",
    "Mocktails",
    "Soft Drinks",
  ],
  SHISHA: ["Shisha Flavors"],
};

export default function EditMenuItemPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    category: "",
    type: "FOOD" as "FOOD" | "DRINKS" | "SHISHA",
    isAvailable: true,
    imageUrl: "",
  });

  useEffect(() => {
    loadMenuItem();
  }, [id]);

  async function loadMenuItem() {
    setIsLoading(true);
    const result = await getMenuItemById(id);

    if (result.success && result.menuItem) {
      const item = result.menuItem;
      setFormData({
        name: item.name,
        description: item.description || "",
        price: item.price.toString(),
        category: item.category,
        type: item.type,
        isAvailable: item.isAvailable,
        imageUrl: item.imageUrl || "",
      });
    } else {
      setError(result.error || "Failed to load menu item");
    }
    setIsLoading(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      if (!formData.name.trim()) {
        setError("Name is required");
        setIsSubmitting(false);
        return;
      }

      if (!formData.price || parseFloat(formData.price) <= 0) {
        setError("Valid price is required");
        setIsSubmitting(false);
        return;
      }

      if (!formData.category) {
        setError("Category is required");
        setIsSubmitting(false);
        return;
      }

      const menuItemData: MenuItemFormData = {
        name: formData.name,
        description: formData.description || undefined,
        price: parseFloat(formData.price),
        category: formData.category,
        type: formData.type,
        isAvailable: formData.isAvailable,
        imageUrl: formData.imageUrl || undefined,
      };

      const result = await updateMenuItem(id, menuItemData);

      if (result.success) {
        router.push("/admin/dashboard/menu");
      } else {
        setError(result.error || "Failed to update menu item");
        setIsSubmitting(false);
      }
    } catch (err) {
      setError("An error occurred. Please try again.");
      setIsSubmitting(false);
    }
  }

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-golden">Loading menu item...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <Link
          href="/admin/dashboard/menu"
          className="inline-flex items-center gap-2 text-golden hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Menu
        </Link>
        <h1 className="mt-4 text-3xl font-bold text-foreground">
          Edit Menu Item
        </h1>
        <p className="mt-1 text-muted-foreground">
          Update menu item details
        </p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="rounded-xl border border-golden/30 bg-dark-surface p-6">
          <div className="space-y-6">
            {/* Type Selection */}
            <div>
              <Label htmlFor="type">Type *</Label>
              <Select
                value={formData.type}
                onValueChange={(value: "FOOD" | "DRINKS" | "SHISHA") => {
                  setFormData({ ...formData, type: value, category: "" });
                }}
              >
                <SelectTrigger className="mt-2">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="FOOD">Food</SelectItem>
                  <SelectItem value="DRINKS">Drinks</SelectItem>
                  <SelectItem value="SHISHA">Shisha</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Category Selection */}
            <div>
              <Label htmlFor="category">Category *</Label>
              <Select
                value={formData.category}
                onValueChange={(value) =>
                  setFormData({ ...formData, category: value })
                }
              >
                <SelectTrigger className="mt-2">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES[formData.type].map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Name */}
            <div>
              <Label htmlFor="name">Name *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                placeholder="e.g., Classic Edamame"
                required
                className="mt-2"
              />
            </div>

            {/* Description */}
            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                placeholder="Describe the menu item..."
                rows={3}
                className="mt-2"
              />
            </div>

            {/* Price */}
            <div>
              <Label htmlFor="price">Price ($) *</Label>
              <Input
                id="price"
                type="number"
                step="0.01"
                min="0"
                value={formData.price}
                onChange={(e) =>
                  setFormData({ ...formData, price: e.target.value })
                }
                placeholder="0.00"
                required
                className="mt-2"
              />
            </div>

            {/* Image URL */}
            <div>
              <Label htmlFor="imageUrl">Image URL (Optional)</Label>
              <Input
                id="imageUrl"
                type="url"
                value={formData.imageUrl}
                onChange={(e) =>
                  setFormData({ ...formData, imageUrl: e.target.value })
                }
                placeholder="https://example.com/image.jpg"
                className="mt-2"
              />
            </div>

            {/* Available Toggle */}
            <div className="flex items-center justify-between rounded-lg border border-golden/30 bg-dark-bg p-4">
              <div>
                <Label htmlFor="isAvailable" className="text-base">
                  Available
                </Label>
                <p className="text-sm text-muted-foreground">
                  Set if this item is currently available to customers
                </p>
              </div>
              <Switch
                id="isAvailable"
                checked={formData.isAvailable}
                onCheckedChange={(checked) =>
                  setFormData({ ...formData, isAvailable: checked })
                }
              />
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="rounded-lg border border-red-500/50 bg-red-500/10 p-4 text-red-400">
            {error}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-4">
          <Button
            type="submit"
            disabled={isSubmitting}
            className="bg-golden text-dark-bg hover:bg-golden-dark"
          >
            {isSubmitting ? "Updating..." : "Update Menu Item"}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => router.back()}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}
