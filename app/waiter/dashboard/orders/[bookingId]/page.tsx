"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { getBookingForOrdering, getMenuForOrdering, createOrder, completeCheckout } from "@/lib/actions/orders";
import { ArrowLeft, Plus, Minus, ShoppingCart, CheckCircle2, AlertCircle, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { format } from "date-fns";

type MenuItem = {
  id: string;
  name: string;
  price: number;
  category: string;
  type: string;
  isAvailable: boolean;
};

type Order = {
  id: string;
  itemName: string;
  quantity: number;
  totalPrice: number;
  createdAt: Date;
  status: string;
};

type Booking = {
  id: string;
  bookingNumber: string;
  guestName: string;
  partySize: number;
  coverBalance: number;
  totalCover: number;
  totalSpent: number;
  table: {
    number: string;
    section: string | null;
  };
  orders: Order[];
};

export default function OrderingPage() {
  const params = useParams();
  const router = useRouter();
  const bookingId = params.bookingId as string;

  const [booking, setBooking] = useState<Booking | null>(null);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [selectedType, setSelectedType] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [cart, setCart] = useState<Record<string, number>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadData();
  }, [bookingId]);

  async function loadData() {
    const [bookingResult, menuResult] = await Promise.all([
      getBookingForOrdering(bookingId),
      getMenuForOrdering(),
    ]);

    if (bookingResult.success && bookingResult.booking) {
      setBooking(bookingResult.booking as Booking);
    } else {
      toast.error("Booking not found");
      router.push("/waiter/dashboard/orders");
    }

    if (menuResult.success) {
      setMenuItems(menuResult.items as MenuItem[]);
    }

    setIsLoading(false);
  }

  async function handleAddToCart(itemId: string, change: number) {
    setCart((prev) => {
      const newQty = (prev[itemId] || 0) + change;
      if (newQty <= 0) {
        const { [itemId]: _, ...rest } = prev;
        return rest;
      }
      return { ...prev, [itemId]: newQty };
    });
  }

  async function handleSubmitOrders() {
    if (Object.keys(cart).length === 0) {
      toast.error("Cart is empty");
      return;
    }

    setIsSubmitting(true);

    // Submit each item in cart
    let successCount = 0;
    for (const [itemId, quantity] of Object.entries(cart)) {
      const result = await createOrder(
        bookingId,
        itemId,
        quantity,
        "David Martinez" // TODO: Get from auth session
      );

      if (result.success) {
        successCount++;
      } else {
        toast.error(result.error || `Failed to add item`);
        break;
      }
    }

    if (successCount > 0) {
      toast.success(`${successCount} item(s) added to order`);
      setCart({});
      await loadData(); // Reload to get updated balance
    }

    setIsSubmitting(false);
  }

  async function handleCompleteCheckout() {
    if (
      !confirm(
        `Complete checkout for ${booking?.guestName}? Table will be marked for cleaning.`
      )
    ) {
      return;
    }

    const result = await completeCheckout(
      bookingId,
      "David Martinez" // TODO: Get from auth session
    );

    if (result.success) {
      toast.success("Checkout completed successfully");
      router.push("/waiter/dashboard/orders");
    } else {
      toast.error(result.error || "Failed to complete checkout");
    }
  }

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-golden">Loading...</div>
      </div>
    );
  }

  if (!booking) {
    return null;
  }

  // Filter menu items
  const types = ["ALL", "FOOD", "DRINKS", "SHISHA"];
  const filteredItems = menuItems.filter((item) => {
    const matchesType = selectedType === "ALL" || item.type === selectedType;
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesType && matchesSearch;
  });

  // Group by category
  const itemsByCategory = filteredItems.reduce((acc, item) => {
    if (!acc[item.category]) {
      acc[item.category] = [];
    }
    acc[item.category].push(item);
    return acc;
  }, {} as Record<string, MenuItem[]>);

  // Calculate cart totals
  const cartTotal = Object.entries(cart).reduce((sum, [itemId, qty]) => {
    const item = menuItems.find((i) => i.id === itemId);
    return sum + (item ? item.price * qty : 0);
  }, 0);

  const cartItemCount = Object.values(cart).reduce((sum, qty) => sum + qty, 0);

  const balancePercentage = (booking.coverBalance / booking.totalCover) * 100;
  const isLowBalance = balancePercentage < 20;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link
          href="/waiter/dashboard/orders"
          className="rounded-lg border border-golden/30 bg-golden/10 p-2 text-golden transition-colors hover:bg-golden/20"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>

        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold text-golden">
              Table {booking.table.number}
            </h1>
            {booking.table.section && (
              <span className="rounded-full bg-golden/10 px-3 py-1 text-sm text-golden">
                {booking.table.section}
              </span>
            )}
          </div>
          <p className="mt-1 text-muted-foreground">
            {booking.guestName} • {booking.partySize} guests
          </p>
        </div>

        <Button
          onClick={handleCompleteCheckout}
          variant="outline"
          className="border-green-500/50 text-green-400 hover:bg-green-500/10"
        >
          <CheckCircle2 className="mr-2 h-4 w-4" />
          Complete Checkout
        </Button>
      </div>

      {/* Balance Card */}
      <div
        className={cn(
          "rounded-xl border p-6",
          isLowBalance
            ? "border-red-500/50 bg-red-500/5"
            : "border-golden/30 bg-dark-surface"
        )}
      >
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h3 className="text-sm font-medium text-muted-foreground">
              Cover Balance
            </h3>
            <div className="mt-2 flex items-baseline gap-3">
              <span
                className={cn(
                  "text-4xl font-bold",
                  isLowBalance ? "text-red-400" : "text-golden"
                )}
              >
                {booking.coverBalance.toFixed(2)} BD
              </span>
              <span className="text-sm text-muted-foreground">
                of {booking.totalCover.toFixed(2)} BD
              </span>
            </div>
          </div>

          <div className="text-right">
            <p className="text-sm text-muted-foreground">Total Spent</p>
            <p className="mt-1 text-2xl font-bold text-foreground">
              {booking.totalSpent.toFixed(2)} BD
            </p>
          </div>
        </div>

        <div className="mt-4">
          <div className="h-3 overflow-hidden rounded-full bg-golden/10">
            <div
              className={cn(
                "h-full transition-all",
                isLowBalance
                  ? "bg-red-500"
                  : balancePercentage < 50
                  ? "bg-orange-400"
                  : "bg-green-500"
              )}
              style={{ width: `${balancePercentage}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            {balancePercentage.toFixed(1)}% remaining
          </p>
        </div>

        {isLowBalance && (
          <div className="mt-4 flex items-start gap-2 rounded-lg border border-red-500/50 bg-red-500/10 p-3">
            <AlertCircle className="h-5 w-5 flex-shrink-0 text-red-400" />
            <div className="text-sm text-red-300">
              <p className="font-semibold">Low Balance Warning</p>
              <p className="mt-1">Please notify the guest to add more funds</p>
            </div>
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Menu Section */}
        <div className="lg:col-span-2 space-y-4">
          {/* Search & Filters */}
          <div className="space-y-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search menu..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-12 border-golden/30 bg-dark-surface pl-10"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="flex gap-2">
              {types.map((type) => (
                <button
                  key={type}
                  onClick={() => setSelectedType(type)}
                  className={cn(
                    "rounded-lg px-4 py-2 text-sm font-medium transition-colors",
                    selectedType === type
                      ? "bg-golden text-dark-bg"
                      : "border border-golden/30 text-foreground hover:bg-golden/10"
                  )}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* Menu Items */}
          <div className="space-y-6">
            {Object.entries(itemsByCategory).map(([category, items]) => (
              <div key={category}>
                <h3 className="mb-3 text-lg font-bold text-golden">
                  {category}
                </h3>

                <div className="space-y-2">
                  {items.map((item) => {
                    const qtyInCart = cart[item.id] || 0;

                    return (
                      <div
                        key={item.id}
                        className="flex items-center justify-between rounded-lg border border-golden/20 bg-dark-surface p-4"
                      >
                        <div className="flex-1">
                          <h4 className="font-semibold text-foreground">
                            {item.name}
                          </h4>
                          <p className="mt-1 text-lg font-bold text-golden">
                            {item.price.toFixed(2)} BD
                          </p>
                        </div>

                        {qtyInCart > 0 ? (
                          <div className="flex items-center gap-3">
                            <button
                              onClick={() => handleAddToCart(item.id, -1)}
                              className="flex h-8 w-8 items-center justify-center rounded-lg border border-golden/30 bg-golden/10 text-golden transition-colors hover:bg-golden/20"
                            >
                              <Minus className="h-4 w-4" />
                            </button>

                            <span className="w-8 text-center font-bold text-golden">
                              {qtyInCart}
                            </span>

                            <button
                              onClick={() => handleAddToCart(item.id, 1)}
                              className="flex h-8 w-8 items-center justify-center rounded-lg bg-golden text-dark-bg transition-all hover:bg-golden/90"
                            >
                              <Plus className="h-4 w-4" />
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => handleAddToCart(item.id, 1)}
                            className="flex items-center gap-2 rounded-lg bg-golden px-4 py-2 font-medium text-dark-bg transition-all hover:bg-golden/90 active:scale-95"
                          >
                            <Plus className="h-4 w-4" />
                            Add
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}

            {filteredItems.length === 0 && (
              <div className="rounded-xl border border-golden/30 bg-dark-surface p-12 text-center">
                <p className="text-muted-foreground">No items found</p>
              </div>
            )}
          </div>
        </div>

        {/* Cart & Order History */}
        <div className="space-y-6">
          {/* Cart */}
          <div className="rounded-xl border border-golden/30 bg-dark-surface p-6">
            <div className="flex items-center gap-2 text-lg font-bold text-golden">
              <ShoppingCart className="h-5 w-5" />
              Cart ({cartItemCount})
            </div>

            {cartItemCount === 0 ? (
              <p className="mt-4 text-sm text-muted-foreground">
                Cart is empty
              </p>
            ) : (
              <>
                <div className="mt-4 space-y-2">
                  {Object.entries(cart).map(([itemId, qty]) => {
                    const item = menuItems.find((i) => i.id === itemId);
                    if (!item) return null;

                    return (
                      <div
                        key={itemId}
                        className="flex items-start justify-between text-sm"
                      >
                        <div className="flex-1">
                          <p className="font-medium text-foreground">
                            {qty}x {item.name}
                          </p>
                        </div>
                        <p className="font-bold text-golden">
                          {(item.price * qty).toFixed(2)} BD
                        </p>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-4 border-t border-golden/20 pt-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span className="font-bold text-golden">
                      {cartTotal.toFixed(2)} BD
                    </span>
                  </div>

                  {booking.coverBalance < cartTotal && (
                    <p className="mt-2 text-xs text-red-400">
                      ⚠️ Insufficient balance
                    </p>
                  )}
                </div>

                <Button
                  onClick={handleSubmitOrders}
                  disabled={isSubmitting || booking.coverBalance < cartTotal}
                  className="mt-4 w-full bg-golden hover:bg-golden/90 text-dark-bg font-bold"
                >
                  {isSubmitting ? "Submitting..." : "Submit Order"}
                </Button>

                <button
                  onClick={() => setCart({})}
                  className="mt-2 w-full text-sm text-red-400 hover:underline"
                >
                  Clear Cart
                </button>
              </>
            )}
          </div>

          {/* Order History */}
          <div className="rounded-xl border border-golden/30 bg-dark-surface p-6">
            <h3 className="text-lg font-bold text-golden">Order History</h3>

            {booking.orders.length === 0 ? (
              <p className="mt-4 text-sm text-muted-foreground">
                No orders yet
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {booking.orders.slice(0, 10).map((order) => (
                  <div
                    key={order.id}
                    className="border-b border-golden/10 pb-3 last:border-0"
                  >
                    <div className="flex justify-between">
                      <p className="text-sm font-medium text-foreground">
                        {order.quantity}x {order.itemName}
                      </p>
                      <p className="text-sm font-bold text-golden">
                        {order.totalPrice.toFixed(2)} BD
                      </p>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {format(new Date(order.createdAt), "h:mm a")}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
