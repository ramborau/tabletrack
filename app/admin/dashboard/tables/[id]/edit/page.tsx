"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { getTableById, updateTable, type TableFormData } from "@/lib/actions/tables";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TableStatus } from "@prisma/client";

const FEATURE_OPTIONS = [
  "window",
  "stage",
  "quiet",
  "outdoor",
  "booth",
  "bar",
  "dance floor",
];

export default function EditTablePage() {
  const router = useRouter();
  const params = useParams();
  const tableId = params.id as string;

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState<{
    number: string;
    capacity: string;
    section: string;
    isCombinable: boolean;
    isAccessible: boolean;
    status: TableStatus;
  }>({
    number: "",
    capacity: "",
    section: "",
    isCombinable: false,
    isAccessible: false,
    status: TableStatus.AVAILABLE,
  });

  const [selectedFeatures, setSelectedFeatures] = useState<string[]>([]);

  useEffect(() => {
    loadTable();
  }, [tableId]);

  async function loadTable() {
    setIsLoading(true);
    const result = await getTableById(tableId);

    if (result.success && result.table) {
      const table = result.table;

      // Parse features
      const features = JSON.parse(table.features);
      setSelectedFeatures(features);

      // Set form data
      setFormData({
        number: table.number,
        capacity: table.capacity.toString(),
        section: table.section || "",
        isCombinable: table.isCombinable,
        isAccessible: table.isAccessible,
        status: table.status,
      });
    } else {
      setError(result.error || "Table not found");
    }

    setIsLoading(false);
  }

  function toggleFeature(feature: string) {
    if (selectedFeatures.includes(feature)) {
      setSelectedFeatures(selectedFeatures.filter((f) => f !== feature));
    } else {
      setSelectedFeatures([...selectedFeatures, feature]);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const tableData: TableFormData = {
        number: formData.number,
        capacity: parseInt(formData.capacity),
        section: formData.section || undefined,
        isCombinable: formData.isCombinable,
        isAccessible: formData.isAccessible,
        features: selectedFeatures,
        status: formData.status,
      };

      const result = await updateTable(tableId, tableData);

      if (result.success) {
        router.push("/admin/dashboard/tables");
      } else {
        setError(result.error || "Failed to update table");
        setIsSubmitting(false);
      }
    } catch (err) {
      setError("An error occurred. Please check your inputs.");
      setIsSubmitting(false);
    }
  }

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-golden">Loading table...</div>
      </div>
    );
  }

  if (error && !formData.number) {
    return (
      <div className="rounded-lg border border-red-500/50 bg-red-500/10 p-4 text-red-400">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link
          href="/admin/dashboard/tables"
          className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-golden/10 hover:text-golden"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-foreground">Edit Table</h1>
          <p className="mt-1 text-muted-foreground">
            Update table information
          </p>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <div className="rounded-xl border border-golden/30 bg-dark-surface p-6">
          <h2 className="mb-4 text-xl font-bold text-foreground">
            Basic Information
          </h2>
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <Label htmlFor="number">Table Number *</Label>
              <Input
                id="number"
                type="text"
                value={formData.number}
                onChange={(e) =>
                  setFormData({ ...formData, number: e.target.value })
                }
                className="mt-2 bg-dark-bg border-golden"
                placeholder="e.g., M1, V5, P3"
                required
              />
              <p className="mt-1 text-xs text-muted-foreground">
                Unique identifier for the table
              </p>
            </div>

            <div>
              <Label htmlFor="capacity">Capacity *</Label>
              <Input
                id="capacity"
                type="number"
                min="1"
                value={formData.capacity}
                onChange={(e) =>
                  setFormData({ ...formData, capacity: e.target.value })
                }
                className="mt-2 bg-dark-bg border-golden"
                required
              />
              <p className="mt-1 text-xs text-muted-foreground">
                Maximum number of guests
              </p>
            </div>

            <div>
              <Label htmlFor="section">Section</Label>
              <Input
                id="section"
                type="text"
                value={formData.section}
                onChange={(e) =>
                  setFormData({ ...formData, section: e.target.value })
                }
                className="mt-2 bg-dark-bg border-golden"
                placeholder="e.g., Main, VIP, Patio"
              />
              <p className="mt-1 text-xs text-muted-foreground">
                Area of the restaurant
              </p>
            </div>

            <div>
              <Label htmlFor="status">Status *</Label>
              <select
                id="status"
                value={formData.status}
                onChange={(e) =>
                  setFormData({ ...formData, status: e.target.value as TableStatus })
                }
                className="mt-2 w-full rounded-lg border border-golden bg-dark-bg p-2.5 text-foreground focus:border-golden focus:outline-none focus:ring-2 focus:ring-golden/50"
                required
              >
                {Object.values(TableStatus).map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Features */}
        <div className="rounded-xl border border-golden/30 bg-dark-surface p-6">
          <h2 className="mb-4 text-xl font-bold text-foreground">Features</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {FEATURE_OPTIONS.map((feature) => (
              <button
                key={feature}
                type="button"
                onClick={() => toggleFeature(feature)}
                className={`rounded-lg border px-4 py-2 text-sm font-medium transition-colors ${
                  selectedFeatures.includes(feature)
                    ? "border-golden bg-golden/10 text-golden"
                    : "border-golden/30 bg-dark-bg text-muted-foreground hover:border-golden/50 hover:text-golden"
                }`}
              >
                {feature}
              </button>
            ))}
          </div>
        </div>

        {/* Properties */}
        <div className="rounded-xl border border-golden/30 bg-dark-surface p-6">
          <h2 className="mb-4 text-xl font-bold text-foreground">Properties</h2>
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <input
                id="isCombinable"
                type="checkbox"
                checked={formData.isCombinable}
                onChange={(e) =>
                  setFormData({ ...formData, isCombinable: e.target.checked })
                }
                className="h-4 w-4 rounded border-golden bg-dark-bg text-golden focus:ring-2 focus:ring-golden/50"
              />
              <div>
                <Label htmlFor="isCombinable" className="cursor-pointer">
                  Combinable
                </Label>
                <p className="text-xs text-muted-foreground">
                  Can be combined with adjacent tables
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <input
                id="isAccessible"
                type="checkbox"
                checked={formData.isAccessible}
                onChange={(e) =>
                  setFormData({ ...formData, isAccessible: e.target.checked })
                }
                className="h-4 w-4 rounded border-golden bg-dark-bg text-golden focus:ring-2 focus:ring-golden/50"
              />
              <div>
                <Label htmlFor="isAccessible" className="cursor-pointer">
                  Wheelchair Accessible
                </Label>
                <p className="text-xs text-muted-foreground">
                  Suitable for guests with mobility needs
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="rounded-lg border border-red-500/50 bg-red-500/10 p-4 text-red-400">
            {error}
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center gap-4">
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex items-center gap-2 rounded-full bg-golden px-8 py-3 font-bold text-dark-bg transition-all hover:bg-golden-dark active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? "Updating..." : "Update Table"}
          </button>
          <Link
            href="/admin/dashboard/tables"
            className="rounded-full border border-golden/30 px-8 py-3 font-bold text-golden transition-all hover:bg-golden/10"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
