import { getDashboardStats } from "@/lib/actions/admin";
import {
  Calendar,
  DollarSign,
  Ticket,
  Users,
  Utensils,
  CheckCircle2,
} from "lucide-react";
import { format } from "date-fns";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const result = await getDashboardStats();

  if (!result.success || !result.stats || !result.upcomingEvents || !result.recentBookings) {
    return (
      <div className="rounded-lg border border-red-500/50 bg-red-500/10 p-4 text-red-400">
        {result.error || "Failed to load dashboard data"}
      </div>
    );
  }

  const { stats, upcomingEvents, recentBookings } = result;

  const statCards = [
    {
      name: "Total Bookings",
      value: stats.totalBookings,
      icon: Ticket,
      color: "text-blue-400",
      bgColor: "bg-blue-400/10",
    },
    {
      name: "Today's Bookings",
      value: stats.todayBookings,
      icon: Calendar,
      color: "text-purple-400",
      bgColor: "bg-purple-400/10",
    },
    {
      name: "Checked In",
      value: stats.checkedIn,
      icon: CheckCircle2,
      color: "text-green-400",
      bgColor: "bg-green-400/10",
    },
    {
      name: "Total Revenue",
      value: `BHD ${stats.totalRevenue.toFixed(2)}`,
      icon: DollarSign,
      color: "text-golden",
      bgColor: "bg-golden/10",
    },
    {
      name: "Available Tables",
      value: `${stats.availableTables}/${stats.totalTables}`,
      icon: Utensils,
      color: "text-emerald-400",
      bgColor: "bg-emerald-400/10",
    },
    {
      name: "Staff Members",
      value: stats.staffCount,
      icon: Users,
      color: "text-orange-400",
      bgColor: "bg-orange-400/10",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
        <p className="mt-1 text-muted-foreground">
          Welcome back! Here's what's happening today.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {statCards.map((stat) => (
          <div
            key={stat.name}
            className="rounded-xl border border-golden/30 bg-dark-surface p-6"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  {stat.name}
                </p>
                <p className="mt-2 text-3xl font-bold text-foreground">
                  {stat.value}
                </p>
              </div>
              <div className={`rounded-full p-3 ${stat.bgColor}`}>
                <stat.icon className={`h-6 w-6 ${stat.color}`} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Two Column Layout */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Upcoming Events */}
        <div className="rounded-xl border border-golden/30 bg-dark-surface p-6">
          <h2 className="mb-4 text-xl font-bold text-foreground">
            Upcoming Events
          </h2>
          {upcomingEvents.length === 0 ? (
            <p className="text-muted-foreground">No upcoming events</p>
          ) : (
            <div className="space-y-4">
              {upcomingEvents.map((event) => (
                <div
                  key={event.id}
                  className="flex items-start gap-4 rounded-lg border border-golden/20 bg-dark-bg p-4"
                >
                  <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg bg-golden/10">
                    <Calendar className="h-6 w-6 text-golden" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-foreground">
                      {event.name}
                    </h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {format(new Date(event.date), "MMM dd, yyyy")} •{" "}
                      {format(new Date(event.startTime), "h:mm a")}
                    </p>
                    <div className="mt-2 flex items-center gap-4 text-xs text-muted-foreground">
                      <span>
                        {event.ticketsSold}/{event.capacity} tickets sold
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Bookings */}
        <div className="rounded-xl border border-golden/30 bg-dark-surface p-6">
          <h2 className="mb-4 text-xl font-bold text-foreground">
            Recent Bookings
          </h2>
          {recentBookings.length === 0 ? (
            <p className="text-muted-foreground">No recent bookings</p>
          ) : (
            <div className="space-y-3">
              {recentBookings.slice(0, 5).map((booking) => (
                <div
                  key={booking.id}
                  className="flex items-center justify-between rounded-lg border border-golden/20 bg-dark-bg p-3"
                >
                  <div className="flex-1">
                    <p className="font-medium text-foreground">
                      {booking.guestName}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {booking.event.name}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-foreground">
                      {booking.partySize} guests
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {format(new Date(booking.bookingDate), "MMM dd")}
                    </p>
                  </div>
                  <div className="ml-4">
                    <span
                      className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${
                        booking.status === "CONFIRMED"
                          ? "bg-green-500/10 text-green-400"
                          : booking.status === "CHECKED_IN"
                          ? "bg-blue-500/10 text-blue-400"
                          : booking.status === "SEATED"
                          ? "bg-purple-500/10 text-purple-400"
                          : "bg-gray-500/10 text-gray-400"
                      }`}
                    >
                      {booking.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
