"use client";

import { useEffect, useState } from "react";
import { getAllTables, deleteTable, updateTableStatus } from "@/lib/actions/tables";
import { Utensils, Plus, Edit, Trash2, Users, Tag } from "lucide-react";
import Link from "next/link";
import { TableStatus } from "@prisma/client";

type Table = {
  id: string;
  number: string;
  capacity: number;
  section: string | null;
  isCombinable: boolean;
  isAccessible: boolean;
  features: string;
  status: TableStatus;
  _count?: {
    bookings: number;
  };
};

const statusColors = {
  AVAILABLE: "bg-green-500/10 text-green-400 border-green-500/30",
  RESERVED: "bg-blue-500/10 text-blue-400 border-blue-500/30",
  OCCUPIED: "bg-purple-500/10 text-purple-400 border-purple-500/30",
  CLEANING: "bg-orange-500/10 text-orange-400 border-orange-500/30",
};

export default function TablesPage() {
  const [tables, setTables] = useState<Table[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadTables();
  }, []);

  async function loadTables() {
    setIsLoading(true);
    const result = await getAllTables();
    if (result.success) {
      setTables(result.tables as Table[]);
    } else {
      setError(result.error || "Failed to load tables");
    }
    setIsLoading(false);
  }

  async function handleDelete(id: string, number: string) {
    if (!confirm(`Are you sure you want to delete table "${number}"?`)) {
      return;
    }

    const result = await deleteTable(id);
    if (result.success) {
      await loadTables();
    } else {
      alert(result.error);
    }
  }

  async function handleStatusChange(id: string, status: TableStatus) {
    const result = await updateTableStatus(id, status);
    if (result.success) {
      await loadTables();
    } else {
      alert(result.error);
    }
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Tables</h1>
          <p className="mt-1 text-muted-foreground">
            Manage restaurant seating and table assignments
          </p>
        </div>
        <Link
          href="/admin/dashboard/tables/new"
          className="flex items-center gap-2 rounded-full bg-golden px-6 py-3 font-bold text-dark-bg transition-all hover:bg-golden-dark active:scale-95"
        >
          <Plus className="h-5 w-5" />
          Add Table
        </Link>
      </div>

      {/* Tables by Section */}
      {tables.length === 0 ? (
        <div className="rounded-xl border border-golden/30 bg-dark-surface p-12 text-center">
          <Utensils className="mx-auto h-16 w-16 text-muted-foreground" />
          <h3 className="mt-4 text-xl font-semibold text-foreground">
            No tables yet
          </h3>
          <p className="mt-2 text-muted-foreground">
            Add your first table to get started
          </p>
          <Link
            href="/admin/dashboard/tables/new"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-golden px-6 py-3 font-bold text-dark-bg transition-all hover:bg-golden-dark"
          >
            <Plus className="h-5 w-5" />
            Add Table
          </Link>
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
                      className="rounded-xl border border-golden/30 bg-dark-surface p-4 transition-all hover:border-golden/50"
                    >
                      {/* Table Header */}
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="text-2xl font-bold text-golden">
                            {table.number}
                          </h3>
                          <div className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
                            <Users className="h-4 w-4" />
                            <span>{table.capacity} capacity</span>
                          </div>
                        </div>

                        {/* Status Badge */}
                        <select
                          value={table.status}
                          onChange={(e) =>
                            handleStatusChange(table.id, e.target.value as TableStatus)
                          }
                          className={`rounded-lg border px-2 py-1 text-xs font-semibold ${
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

                      {/* Properties */}
                      <div className="mt-3 flex gap-2 text-xs text-muted-foreground">
                        {table.isCombinable && (
                          <span className="rounded bg-blue-500/10 px-2 py-1 text-blue-400">
                            Combinable
                          </span>
                        )}
                        {table.isAccessible && (
                          <span className="rounded bg-green-500/10 px-2 py-1 text-green-400">
                            Accessible
                          </span>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="mt-4 flex items-center gap-2 border-t border-golden/20 pt-3">
                        <Link
                          href={`/admin/dashboard/tables/${table.id}/edit`}
                          className="flex flex-1 items-center justify-center gap-1 rounded-lg border border-golden/30 bg-golden/10 px-3 py-1.5 text-xs font-medium text-golden transition-colors hover:bg-golden/20"
                        >
                          <Edit className="h-3 w-3" />
                          Edit
                        </Link>
                        <button
                          onClick={() => handleDelete(table.id, table.number)}
                          className="flex flex-1 items-center justify-center gap-1 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs font-medium text-red-400 transition-colors hover:bg-red-500/20"
                        >
                          <Trash2 className="h-3 w-3" />
                          Delete
                        </button>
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
