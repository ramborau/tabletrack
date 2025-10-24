import { Suspense } from "react";
import { AvailabilityContent } from "@/components/booking/availability-content";
import { Skeleton } from "@/components/ui/skeleton";

export default function AvailabilityPage() {
  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">Available Tables & Events</h1>
          <p className="mt-2 text-muted-foreground">
            Select a table or event that fits your needs
          </p>
        </div>

        <Suspense fallback={<AvailabilityLoadingSkeleton />}>
          <AvailabilityContent />
        </Suspense>
      </div>
    </div>
  );
}

function AvailabilityLoadingSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <Skeleton key={i} className="h-48" />
        ))}
      </div>
    </div>
  );
}
