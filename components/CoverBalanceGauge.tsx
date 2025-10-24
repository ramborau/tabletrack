import { cn } from "@/lib/utils";

interface CoverBalanceGaugeProps {
  current: number;
  total: number;
  spent: number;
}

export function CoverBalanceGauge({ current, total, spent }: CoverBalanceGaugeProps) {
  const percentage = (current / total) * 100;
  const spentPercentage = (spent / total) * 100;

  // Determine color based on percentage
  const getColor = () => {
    if (percentage >= 50) return "text-green-400 border-green-400 bg-green-400";
    if (percentage >= 20) return "text-orange-400 border-orange-400 bg-orange-400";
    return "text-red-400 border-red-400 bg-red-400";
  };

  const getBackgroundColor = () => {
    if (percentage >= 50) return "bg-green-500/20";
    if (percentage >= 20) return "bg-orange-500/20";
    return "bg-red-500/20";
  };

  const colorClass = getColor();
  const bgClass = getBackgroundColor();

  return (
    <div className="space-y-4">
      {/* Large Balance Display */}
      <div className="text-center">
        <div className={cn("text-5xl font-bold", colorClass.split(" ")[0])}>
          {current.toFixed(2)} <span className="text-2xl">BD</span>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          of {total.toFixed(2)} BD remaining
        </p>
      </div>

      {/* Progress Bar */}
      <div className="space-y-2">
        <div className="relative h-8 overflow-hidden rounded-full bg-dark-bg border border-golden/20">
          {/* Background fill */}
          <div
            className={cn("h-full transition-all duration-500", bgClass)}
            style={{ width: `${percentage}%` }}
          />

          {/* Percentage text overlay */}
          <div className="absolute inset-0 flex items-center justify-center">
            <span className={cn("text-sm font-bold", colorClass.split(" ")[0])}>
              {percentage.toFixed(0)}%
            </span>
          </div>

          {/* Pulsing effect for low balance */}
          {percentage < 20 && (
            <div
              className="absolute inset-0 animate-pulse bg-red-500/10"
              style={{ width: `${percentage}%` }}
            />
          )}
        </div>

        {/* Stats Row */}
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>Used: {spentPercentage.toFixed(0)}%</span>
          <span>Remaining: {percentage.toFixed(0)}%</span>
        </div>
      </div>

      {/* Breakdown */}
      <div className="grid grid-cols-2 gap-3 pt-2">
        <div className="rounded-lg border border-golden/20 bg-dark-bg p-3">
          <p className="text-xs text-muted-foreground">Total Cover</p>
          <p className="mt-1 text-lg font-bold text-golden">{total.toFixed(2)} BD</p>
        </div>

        <div className="rounded-lg border border-golden/20 bg-dark-bg p-3">
          <p className="text-xs text-muted-foreground">Spent</p>
          <p className="mt-1 text-lg font-bold text-red-400">{spent.toFixed(2)} BD</p>
        </div>
      </div>
    </div>
  );
}
