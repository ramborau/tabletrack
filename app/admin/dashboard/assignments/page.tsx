"use client";

import { useEffect, useState } from "react";
import { getAllAssignments, getAllWaiters, assignWaiterToTables, removeTableAssignment } from "@/lib/actions/assignments";
import { getAllTables } from "@/lib/actions/tables";
import { UserCog, Utensils, Plus, Trash2, Users, Tag, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

type Waiter = {
  id: string;
  name: string;
  email: string;
};

type Table = {
  id: string;
  number: string;
  capacity: number;
  section: string | null;
  status: string;
};

type Assignment = {
  id: string;
  tableId: string;
  waiterId: string;
  waiterName: string;
  assignedAt: Date;
  table: Table;
};

export default function AssignmentsPage() {
  const [waiters, setWaiters] = useState<Waiter[]>([]);
  const [tables, setTables] = useState<Table[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedWaiter, setSelectedWaiter] = useState<string>("");
  const [selectedTables, setSelectedTables] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setIsLoading(true);

    const [waitersResult, tablesResult, assignmentsResult] = await Promise.all([
      getAllWaiters(),
      getAllTables(),
      getAllAssignments(),
    ]);

    if (waitersResult.success) {
      setWaiters(waitersResult.waiters as Waiter[]);
    }

    if (tablesResult.success) {
      setTables(tablesResult.tables as Table[]);
    }

    if (assignmentsResult.success) {
      setAssignments(assignmentsResult.assignments as Assignment[]);
    }

    setIsLoading(false);
  }

  function openAssignModal(waiterId?: string) {
    setSelectedWaiter(waiterId || "");

    // Pre-select tables if editing existing assignment
    if (waiterId) {
      const waiterTables = assignments
        .filter((a) => a.waiterId === waiterId)
        .map((a) => a.tableId);
      setSelectedTables(waiterTables);
    } else {
      setSelectedTables([]);
    }

    setIsModalOpen(true);
  }

  function closeModal() {
    setSelectedWaiter("");
    setSelectedTables([]);
    setIsModalOpen(false);
  }

  function toggleTableSelection(tableId: string) {
    setSelectedTables((prev) =>
      prev.includes(tableId)
        ? prev.filter((id) => id !== tableId)
        : [...prev, tableId]
    );
  }

  async function handleSaveAssignment() {
    if (!selectedWaiter || selectedTables.length === 0) {
      toast.error("Please select a waiter and at least one table");
      return;
    }

    setIsSaving(true);

    const waiter = waiters.find((w) => w.id === selectedWaiter);
    if (!waiter) {
      toast.error("Waiter not found");
      setIsSaving(false);
      return;
    }

    const result = await assignWaiterToTables(
      selectedWaiter,
      waiter.name,
      selectedTables
    );

    if (result.success) {
      toast.success(
        `Assigned ${selectedTables.length} table(s) to ${waiter.name}`
      );
      await loadData();
      closeModal();
    } else {
      toast.error(result.error || "Failed to save assignment");
    }

    setIsSaving(false);
  }

  async function handleRemoveAssignment(tableId: string, tableNumber: string) {
    if (!confirm(`Remove waiter assignment from table ${tableNumber}?`)) {
      return;
    }

    const result = await removeTableAssignment(tableId);

    if (result.success) {
      toast.success("Assignment removed");
      await loadData();
    } else {
      toast.error(result.error || "Failed to remove assignment");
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

  // Get assignment for a table
  const getTableAssignment = (tableId: string) =>
    assignments.find((a) => a.tableId === tableId);

  // Group assignments by waiter
  const assignmentsByWaiter = assignments.reduce((acc, assignment) => {
    if (!acc[assignment.waiterId]) {
      acc[assignment.waiterId] = {
        waiterName: assignment.waiterName,
        tables: [],
      };
    }
    acc[assignment.waiterId].tables.push(assignment.table);
    return acc;
  }, {} as Record<string, { waiterName: string; tables: Table[] }>);

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-golden">Loading assignments...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            Table-Waiter Assignments
          </h1>
          <p className="mt-1 text-muted-foreground">
            Permanently assign waiters to tables
          </p>
        </div>
        <Button
          onClick={() => openAssignModal()}
          className="bg-golden hover:bg-golden/90 text-dark-bg font-bold"
        >
          <Plus className="mr-2 h-5 w-5" />
          New Assignment
        </Button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-golden/30 bg-dark-surface p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-purple-500/10">
              <UserCog className="h-6 w-6 text-purple-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{waiters.length}</p>
              <p className="text-sm text-muted-foreground">Waiters</p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-golden/30 bg-dark-surface p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-500/10">
              <Utensils className="h-6 w-6 text-blue-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{tables.length}</p>
              <p className="text-sm text-muted-foreground">Tables</p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-golden/30 bg-dark-surface p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-green-500/10">
              <CheckCircle2 className="h-6 w-6 text-green-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">
                {assignments.length}
              </p>
              <p className="text-sm text-muted-foreground">Assigned Tables</p>
            </div>
          </div>
        </div>
      </div>

      {/* Assignments by Waiter */}
      {Object.keys(assignmentsByWaiter).length > 0 && (
        <div className="rounded-xl border border-golden/30 bg-dark-surface p-6">
          <h2 className="mb-4 text-xl font-bold text-foreground">
            Current Assignments
          </h2>

          <div className="space-y-4">
            {Object.entries(assignmentsByWaiter).map(([waiterId, data]) => (
              <div
                key={waiterId}
                className="rounded-lg border border-golden/20 bg-dark-bg p-4"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-purple-500/10">
                      <UserCog className="h-5 w-5 text-purple-400" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground">
                        {data.waiterName}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {data.tables.length} table(s)
                      </p>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => openAssignModal(waiterId)}
                    className="border-golden/30 text-golden hover:bg-golden/10"
                  >
                    Edit
                  </Button>
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  {data.tables.map((table) => (
                    <span
                      key={table.id}
                      className="rounded-lg border border-golden/30 bg-golden/10 px-3 py-1 text-sm font-medium text-golden"
                    >
                      {table.number}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* All Tables by Section */}
      <div className="rounded-xl border border-golden/30 bg-dark-surface p-6">
        <h2 className="mb-4 text-xl font-bold text-foreground">All Tables</h2>

        {Object.entries(tablesBySection).map(([section, sectionTables]) => (
          <div key={section} className="mb-6 last:mb-0">
            <h3 className="mb-3 flex items-center gap-2 text-lg font-semibold text-foreground">
              <Tag className="h-4 w-4 text-golden" />
              {section}
              <span className="text-sm font-normal text-muted-foreground">
                ({sectionTables.length} tables)
              </span>
            </h3>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {sectionTables.map((table) => {
                const assignment = getTableAssignment(table.id);
                return (
                  <div
                    key={table.id}
                    className={cn(
                      "rounded-lg border p-4 transition-all",
                      assignment
                        ? "border-green-500/50 bg-green-500/5"
                        : "border-golden/20 bg-dark-bg"
                    )}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="text-lg font-bold text-golden">
                          {table.number}
                        </h4>
                        <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                          <Users className="h-3 w-3" />
                          <span>{table.capacity} capacity</span>
                        </div>
                      </div>

                      {assignment && (
                        <button
                          onClick={() => handleRemoveAssignment(table.id, table.number)}
                          className="rounded p-1 text-red-400 hover:bg-red-500/10"
                          title="Remove assignment"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>

                    {assignment ? (
                      <div className="mt-3 rounded border border-green-500/30 bg-green-500/10 px-2 py-1">
                        <div className="flex items-center gap-1.5 text-xs text-green-400">
                          <UserCog className="h-3 w-3" />
                          <span className="font-medium">
                            {assignment.waiterName}
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="mt-3 text-xs text-muted-foreground">
                        Not assigned
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Assignment Modal */}
      <Dialog open={isModalOpen} onOpenChange={closeModal}>
        <DialogContent className="bg-dark-surface border-golden/30 sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-golden">
              {selectedWaiter ? "Edit Assignment" : "New Assignment"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-6">
            {/* Select Waiter */}
            <div>
              <Label className="text-foreground">Select Waiter</Label>
              <select
                value={selectedWaiter}
                onChange={(e) => setSelectedWaiter(e.target.value)}
                className="mt-2 w-full rounded-lg border border-golden/30 bg-dark-bg px-4 py-3 text-foreground"
              >
                <option value="">Choose a waiter...</option>
                {waiters.map((waiter) => (
                  <option key={waiter.id} value={waiter.id}>
                    {waiter.name} ({waiter.email})
                  </option>
                ))}
              </select>
            </div>

            {/* Select Tables */}
            {selectedWaiter && (
              <div>
                <Label className="text-foreground">
                  Select Tables ({selectedTables.length} selected)
                </Label>

                <div className="mt-3 max-h-96 space-y-4 overflow-y-auto rounded-lg border border-golden/20 bg-dark-bg p-4">
                  {Object.entries(tablesBySection).map(([section, sectionTables]) => (
                    <div key={section}>
                      <h4 className="mb-2 text-sm font-semibold text-muted-foreground">
                        {section}
                      </h4>
                      <div className="grid grid-cols-3 gap-2">
                        {sectionTables.map((table) => (
                          <button
                            key={table.id}
                            onClick={() => toggleTableSelection(table.id)}
                            className={cn(
                              "rounded-lg border p-3 text-center transition-all",
                              selectedTables.includes(table.id)
                                ? "border-golden bg-golden text-dark-bg"
                                : "border-golden/30 bg-dark-surface text-foreground hover:border-golden/50"
                            )}
                          >
                            <div className="font-bold">{table.number}</div>
                            <div className="text-xs opacity-75">
                              {table.capacity}p
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={closeModal}
                className="flex-1"
                disabled={isSaving}
              >
                Cancel
              </Button>
              <Button
                onClick={handleSaveAssignment}
                disabled={!selectedWaiter || selectedTables.length === 0 || isSaving}
                className="flex-1 bg-golden hover:bg-golden/90 text-dark-bg font-bold"
              >
                {isSaving ? "Saving..." : "Save Assignment"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
