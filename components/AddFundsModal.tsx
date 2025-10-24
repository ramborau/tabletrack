"use client";

import { useState } from "react";
import { addFundsToBooking } from "@/lib/actions/wallet";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, CreditCard, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface AddFundsModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentBalance: number;
  magicLinkToken: string;
  onSuccess: () => void;
}

const QUICK_AMOUNTS = [25, 50, 100, 200];

export function AddFundsModal({
  isOpen,
  onClose,
  currentBalance,
  magicLinkToken,
  onSuccess,
}: AddFundsModalProps) {
  const [customAmount, setCustomAmount] = useState("");
  const [selectedAmount, setSelectedAmount] = useState<number | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const amount = selectedAmount || parseFloat(customAmount) || 0;
  const newBalance = currentBalance + amount;

  async function handleAddFunds() {
    if (amount <= 0) {
      setError("Please enter a valid amount");
      return;
    }

    setIsProcessing(true);
    setError("");

    const result = await addFundsToBooking(magicLinkToken, amount);

    if (result.success) {
      setSuccess(true);
      setTimeout(() => {
        onSuccess();
        handleClose();
      }, 2000);
    } else {
      setError(result.error || "Failed to add funds");
    }

    setIsProcessing(false);
  }

  function handleClose() {
    if (!isProcessing) {
      setCustomAmount("");
      setSelectedAmount(null);
      setSuccess(false);
      setError("");
      onClose();
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="bg-dark-surface border-golden/30 sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-golden">
            {success ? "Funds Added!" : "Add Funds to Your Cover"}
          </DialogTitle>
        </DialogHeader>

        {success ? (
          <div className="py-8 text-center">
            <CheckCircle2 className="mx-auto h-16 w-16 text-green-400" />
            <h3 className="mt-4 text-xl font-bold text-green-400">
              Success!
            </h3>
            <p className="mt-2 text-muted-foreground">
              {amount.toFixed(2)} BD has been added to your cover charge
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Quick Amount Buttons */}
            <div>
              <label className="text-sm font-medium text-foreground">
                Quick Amounts
              </label>
              <div className="mt-2 grid grid-cols-4 gap-2">
                {QUICK_AMOUNTS.map((quickAmount) => (
                  <button
                    key={quickAmount}
                    onClick={() => {
                      setSelectedAmount(quickAmount);
                      setCustomAmount("");
                    }}
                    className={cn(
                      "rounded-lg border p-3 text-center font-semibold transition-all active:scale-95",
                      selectedAmount === quickAmount
                        ? "border-golden bg-golden text-dark-bg"
                        : "border-golden/30 bg-dark-bg text-foreground hover:border-golden/50"
                    )}
                  >
                    {quickAmount} BD
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Amount */}
            <div>
              <label className="text-sm font-medium text-foreground">
                Or Enter Custom Amount
              </label>
              <div className="relative mt-2">
                <Input
                  type="number"
                  placeholder="0.00"
                  value={customAmount}
                  onChange={(e) => {
                    setCustomAmount(e.target.value);
                    setSelectedAmount(null);
                  }}
                  className="h-12 border-golden/30 bg-dark-bg pr-12 text-lg"
                  min="1"
                  step="0.01"
                />
                <div className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-medium text-golden">
                  BD
                </div>
              </div>
            </div>

            {/* Balance Summary */}
            {amount > 0 && (
              <div className="rounded-lg border border-golden/20 bg-dark-bg p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Current Balance</span>
                  <span className="font-semibold text-foreground">
                    {currentBalance.toFixed(2)} BD
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Adding</span>
                  <span className="font-semibold text-green-400">
                    +{amount.toFixed(2)} BD
                  </span>
                </div>
                <div className="border-t border-golden/20 pt-2"></div>
                <div className="flex justify-between">
                  <span className="font-semibold text-foreground">New Balance</span>
                  <span className="text-lg font-bold text-golden">
                    {newBalance.toFixed(2)} BD
                  </span>
                </div>
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="rounded-lg border border-red-500/50 bg-red-500/10 p-3">
                <div className="flex items-start gap-2">
                  <AlertCircle className="h-5 w-5 flex-shrink-0 text-red-400" />
                  <p className="text-sm text-red-300">{error}</p>
                </div>
              </div>
            )}

            {/* Demo Payment Notice */}
            <div className="rounded-lg border border-blue-500/50 bg-blue-500/10 p-3">
              <p className="text-xs text-blue-300 text-center">
                ⚠️ Demo payment only - No real charges will be made
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={handleClose}
                className="flex-1"
                disabled={isProcessing}
              >
                Cancel
              </Button>
              <Button
                onClick={handleAddFunds}
                disabled={amount <= 0 || isProcessing}
                className="flex-1 bg-golden hover:bg-golden/90 text-dark-bg font-bold"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <CreditCard className="mr-2 h-4 w-4" />
                    Pay {amount.toFixed(2)} BD
                  </>
                )}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
