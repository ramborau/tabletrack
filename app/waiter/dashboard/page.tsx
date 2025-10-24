"use client";

import { useEffect, useState } from "react";
import { getAllTables, updateTableStatus } from "@/lib/actions/tables";
import { Utensils, Users, Tag, RefreshCw } from "lucide-react";
import { TableStatus } from "@prisma/client";

type Table = {
  id: string;
  number: string;
  capacity: number;
  section: string | null;
  features: string;
  status: TableStatus;
  isAccessible: boolean;
  bookings: any[];
};

const statusColors = {
  AVAILABLE: "bg-green-500/10 text-green-400 border-green-500/50",
  RESERVED: "bg-blue-500/10 text-blue-400 border-blue-500/50",
  OCCUPIED: "bg-purple-500/10 text-purple-400 border-purple-500/50",
  CLEANING: "bg-orange-500/10 text-orange-400 border-orange-500/50",
};

export default function WaiterDashboardPage() {
  const [tables, setTables] = useState<Table[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadTables();
    // Auto-refresh every 30 seconds
    const interval = setInterval(loadTables, 30000);
    return () => clearInterval(interval);
  }, []);

  async function loadTables() {
    const result = await getAllTables();
    if (result.success && result.tables) {
      setTables(result.tables as any);
    } else {
      setError("error" in result ? String(result.error) : "Failed to load tables");
    }
    setIsLoading(false);
  }

  async function handleStatusChange(tableId: string, status: TableStatus) {
    const result = await updateTableStatus(tableId, status);
    if (result.success) {
      await loadTables();
    } else {
      alert(result.error);
    }
  }

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-golden">Loading tables...</div>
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

  // Group tables by section
  const tablesBySection = tables.reduce((acc, table) => {
    const section = table.section || "Unassigned";
    if (!acc[section]) {
      acc[section] = [];
    }
    acc[section].push(table);
    return acc;
  }, {} as Record<string, Table[]>);

  // Calculate stats
  const totalTables = tables.length;
  const availableTables = tables.filter((t) => t.status === TableStatus.AVAILABLE).length;
  const occupiedTables = tables.filter((t) => t.status === TableStatus.OCCUPIED).length;
  const cleaningTables = tables.filter((t) => t.status === TableStatus.CLEANING).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">My Tables</h1>
          <p className="mt-1 text-muted-foreground">
            Manage table statuses and service
          </p>
        </div>
        <button
          onClick={() => loadTables()}
          className="flex items-center gap-2 rounded-lg border border-golden/30 bg-golden/10 px-4 py-2 text-sm font-medium text-golden transition-colors hover:bg-golden/20"
        >
          <RefreshCw className="h-4 w-4" />
          Refresh
        </button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-golden/30 bg-dark-surface p-4">
          <p className="text-sm text-muted-foreground">Total Tables</p>
          <p className="mt-1 text-3xl font-bold text-foreground">{totalTables}</p>
        </div>

        <div className="rounded-xl border border-green-500/30 bg-green-500/5 p-4">
          <p className="text-sm text-green-400/80">Available</p>
          <p className="mt-1 text-3xl font-bold text-green-400">{availableTables}</p>
        </div>

        <div className="rounded-xl border border-purple-500/30 bg-purple-500/5 p-4">
          <p className="text-sm text-purple-400/80">Occupied</p>
          <p className="mt-1 text-3xl font-bold text-purple-400">{occupiedTables}</p>
        </div>

        <div className="rounded-xl border border-orange-500/30 bg-orange-500/5 p-4">
          <p className="text-sm text-orange-400/80">Cleaning</p>
          <p className="mt-1 text-3xl font-bold text-orange-400">{cleaningTables}</p>
        </div>
      </div>

      {/* Tables by Section */}
      {tables.length === 0 ? (
        <div className="rounded-xl border border-golden/30 bg-dark-surface p-12 text-center">
          <Utensils className="mx-auto h-16 w-16 text-muted-foreground" />
          <h3 className="mt-4 text-xl font-semibold text-foreground">
            No tables assigned
          </h3>
          <p className="mt-2 text-muted-foreground">
            Contact your manager to get tables assigned
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {Object.entries(tablesBySection).map(([section, sectionTables]) => (
            <div key={section}>
              <h2 className="mb-4 flex items-center gap-2 text-xl font-bold text-foreground">
                <Tag className="h-5 w-5 text-golden" />
                {section}
                <span className="text-sm font-normal text-muted-foreground">
                  ({sectionTables.length} tables)
                </span>
              </h2>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {sectionTables.map((table) => {
                  const features = JSON.parse(table.features);
                  return (
                    <div
                      key={table.id}
                      className={`rounded-xl border p-6 transition-all ${
                        table.status === TableStatus.OCCUPIED
                          ? "border-purple-500/50 bg-purple-500/5"
                          : table.status === TableStatus.CLEANING
                          ? "border-orange-500/50 bg-orange-500/5"
                          : table.status === TableStatus.RESERVED
                          ? "border-blue-500/50 bg-blue-500/5"
                          : "border-golden/30 bg-dark-surface"
                      }`}
                    >
                      {/* Table Header */}
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="text-3xl font-bold text-golden">
                            {table.number}
                          </h3>
                          <div className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
                            <Users className="h-4 w-4" />
                            <span>{table.capacity} capacity</span>
                          </div>
                        </div>
                      </div>

                      {/* Features */}
                      {features.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-1">
                          {features.map((feature: string, idx: number) => (
                            <span
                              key={idx}
                              className="rounded-full bg-golden/10 px-2 py-0.5 text-xs text-golden"
                            >
                              {feature}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Status Selector */}
                      <div className="mt-4 border-t border-golden/20 pt-4">
                        <label className="mb-2 block text-xs font-medium text-muted-foreground">
                          Status
                        </label>
                        <select
                          value={table.status}
                          onChange={(e) =>
                            handleStatusChange(table.id, e.target.value as TableStatus)
                          }
                          className={`w-full rounded-lg border px-3 py-2 text-sm font-semibold ${
                            statusColors[table.status]
                          }`}
                        >
                          {Object.values(TableStatus).map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Quick Actions */}
                      <div className="mt-3 grid grid-cols-2 gap-2">
                        {table.status === TableStatus.AVAILABLE && (
                          <button
                            onClick={() =>
                              handleStatusChange(table.id, TableStatus.OCCUPIED)
                            }
                            className="rounded-lg bg-purple-500/10 px-3 py-2 text-xs font-medium text-purple-400 transition-colors hover:bg-purple-500/20"
                          >
                            Seat Guests
                          </button>
                        )}

                        {table.status === TableStatus.OCCUPIED && (
                          <button
                            onClick={() =>
                              handleStatusChange(table.id, TableStatus.CLEANING)
                            }
                            className="rounded-lg bg-orange-500/10 px-3 py-2 text-xs font-medium text-orange-400 transition-colors hover:bg-orange-500/20"
                          >
                            Start Cleaning
                          </button>
                        )}

                        {table.status === TableStatus.CLEANING && (
                          <button
                            onClick={() =>
                              handleStatusChange(table.id, TableStatus.AVAILABLE)
                            }
                            className="rounded-lg bg-green-500/10 px-3 py-2 text-xs font-medium text-green-400 transition-colors hover:bg-green-500/20"
                          >
                            Mark Available
                          </button>
                        )}

                        {table.status === TableStatus.RESERVED && (
                          <button
                            onClick={() =>
                              handleStatusChange(table.id, TableStatus.OCCUPIED)
                            }
                            className="rounded-lg bg-purple-500/10 px-3 py-2 text-xs font-medium text-purple-400 transition-colors hover:bg-purple-500/20"
                          >
                            Check In
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
