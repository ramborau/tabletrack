"use client";

import { useState } from "react";
import { CreditCard, Lock, Calendar, Shield } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface PaymentFormProps {
  onSubmit: (paymentData: PaymentData) => void;
  isProcessing?: boolean;
}

export interface PaymentData {
  cardNumber: string;
  cardExpiry: string;
  cardCvv: string;
  cardName: string;
  cardBrand: string;
}

export function PaymentForm({ onSubmit, isProcessing = false }: PaymentFormProps) {
  const [formData, setFormData] = useState({
    cardNumber: "",
    cardExpiry: "",
    cardCvv: "",
    cardName: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Detect card brand from card number
  const detectCardBrand = (number: string): string => {
    const cleaned = number.replace(/\s/g, "");

    if (/^4/.test(cleaned)) return "visa";
    if (/^5[1-5]/.test(cleaned)) return "mastercard";
    if (/^3[47]/.test(cleaned)) return "amex";
    if (/^6(?:011|5)/.test(cleaned)) return "discover";

    return "unknown";
  };

  const cardBrand = detectCardBrand(formData.cardNumber);

  // Format card number: 1234 5678 9012 3456
  const formatCardNumber = (value: string) => {
    const cleaned = value.replace(/\s/g, "");
    const chunks = cleaned.match(/.{1,4}/g);
    return chunks ? chunks.join(" ") : cleaned;
  };

  // Format expiry: MM/YY
  const formatExpiry = (value: string) => {
    const cleaned = value.replace(/\D/g, "");
    if (cleaned.length >= 2) {
      return `${cleaned.slice(0, 2)}/${cleaned.slice(2, 4)}`;
    }
    return cleaned;
  };

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const cleaned = e.target.value.replace(/\D/g, "");
    if (cleaned.length <= 16) {
      setFormData((prev) => ({
        ...prev,
        cardNumber: formatCardNumber(cleaned),
      }));
      setErrors((prev) => ({ ...prev, cardNumber: "" }));
    }
  };

  const handleCardNumberBlur = () => {
    const cleaned = formData.cardNumber.replace(/\s/g, "");
    if (cleaned && cleaned.length !== 16) {
      setErrors((prev) => ({ ...prev, cardNumber: "Please enter a valid 16-digit card number" }));
    }
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const cleaned = e.target.value.replace(/\D/g, "");
    if (cleaned.length <= 4) {
      setFormData((prev) => ({
        ...prev,
        cardExpiry: formatExpiry(cleaned),
      }));
      setErrors((prev) => ({ ...prev, cardExpiry: "" }));
    }
  };

  const handleExpiryBlur = () => {
    if (formData.cardExpiry && formData.cardExpiry.length !== 5) {
      setErrors((prev) => ({ ...prev, cardExpiry: "Please enter a valid expiry date (MM/YY)" }));
    }
  };

  const handleCvvChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const cleaned = e.target.value.replace(/\D/g, "");
    if (cleaned.length <= 3) {
      setFormData((prev) => ({ ...prev, cardCvv: cleaned }));
      setErrors((prev) => ({ ...prev, cardCvv: "" }));
    }
  };

  const handleCvvBlur = () => {
    if (formData.cardCvv && formData.cardCvv.length !== 3) {
      setErrors((prev) => ({ ...prev, cardCvv: "Please enter a valid 3-digit CVV" }));
    }
  };

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, cardName: e.target.value }));
    setErrors((prev) => ({ ...prev, cardName: "" }));
  };

  const handleNameBlur = () => {
    if (!formData.cardName.trim()) {
      setErrors((prev) => ({ ...prev, cardName: "Please enter the cardholder name" }));
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.cardNumber || formData.cardNumber.replace(/\s/g, "").length !== 16) {
      newErrors.cardNumber = "Please enter a valid 16-digit card number";
    }

    if (!formData.cardExpiry || formData.cardExpiry.length !== 5) {
      newErrors.cardExpiry = "Please enter a valid expiry date (MM/YY)";
    }

    if (!formData.cardCvv || formData.cardCvv.length !== 3) {
      newErrors.cardCvv = "Please enter a valid 3-digit CVV";
    }

    if (!formData.cardName.trim()) {
      newErrors.cardName = "Please enter the cardholder name";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    onSubmit({
      ...formData,
      cardBrand,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Security Notice */}
      <div className="flex items-start gap-3 rounded-xl border border-golden/30 bg-golden/5 p-4">
        <Lock className="h-5 w-5 flex-shrink-0 text-golden" />
        <div>
          <p className="font-semibold text-golden">Secure Payment</p>
          <p className="mt-1 text-sm text-muted-foreground">
            This is a demo payment form. No actual charges will be made.
          </p>
        </div>
      </div>

      {/* Card Number */}
      <div>
        <Label htmlFor="cardNumber" className="text-foreground">
          Card Number <span className="text-red-500">*</span>
        </Label>
        <div className="relative mt-2">
          <Input
            id="cardNumber"
            type="text"
            value={formData.cardNumber}
            onChange={handleCardNumberChange}
            onBlur={handleCardNumberBlur}
            className={cn(
              "h-12 bg-dark-bg pl-12 pr-16 border-golden focus:border-golden focus:outline-none focus-visible:ring-2 focus-visible:ring-golden/50",
              errors.cardNumber && "border-red-500 focus-visible:ring-red-500/50"
            )}
            placeholder="1234 5678 9012 3456"
            disabled={isProcessing}
          />
          <CreditCard className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-golden" />
          {cardBrand !== "unknown" && (
            <div className="absolute right-4 top-1/2 -translate-y-1/2">
              <span className="text-xs font-semibold uppercase text-golden">
                {cardBrand}
              </span>
            </div>
          )}
        </div>
        {errors.cardNumber && (
          <p className="mt-1 text-sm text-red-500">{errors.cardNumber}</p>
        )}
      </div>

      {/* Cardholder Name */}
      <div>
        <Label htmlFor="cardName" className="text-foreground">
          Cardholder Name <span className="text-red-500">*</span>
        </Label>
        <Input
          id="cardName"
          type="text"
          value={formData.cardName}
          onChange={handleNameChange}
          onBlur={handleNameBlur}
          className={cn(
            "mt-2 h-12 bg-dark-bg border-golden focus:border-golden focus:outline-none focus-visible:ring-2 focus-visible:ring-golden/50",
            errors.cardName && "border-red-500 focus-visible:ring-red-500/50"
          )}
          placeholder="John Doe"
          disabled={isProcessing}
        />
        {errors.cardName && (
          <p className="mt-1 text-sm text-red-500">{errors.cardName}</p>
        )}
      </div>

      {/* Expiry & CVV */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="cardExpiry" className="text-foreground">
            Expiry Date <span className="text-red-500">*</span>
          </Label>
          <div className="relative mt-2">
            <Input
              id="cardExpiry"
              type="text"
              value={formData.cardExpiry}
              onChange={handleExpiryChange}
              onBlur={handleExpiryBlur}
              className={cn(
                "h-12 bg-dark-bg pl-12 border-golden focus:border-golden focus:outline-none focus-visible:ring-2 focus-visible:ring-golden/50",
                errors.cardExpiry && "border-red-500 focus-visible:ring-red-500/50"
              )}
              placeholder="MM/YY"
              disabled={isProcessing}
            />
            <Calendar className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-golden" />
          </div>
          {errors.cardExpiry && (
            <p className="mt-1 text-sm text-red-500">{errors.cardExpiry}</p>
          )}
        </div>

        <div>
          <Label htmlFor="cardCvv" className="text-foreground">
            CVV <span className="text-red-500">*</span>
          </Label>
          <div className="relative mt-2">
            <Input
              id="cardCvv"
              type="password"
              value={formData.cardCvv}
              onChange={handleCvvChange}
              onBlur={handleCvvBlur}
              className={cn(
                "h-12 bg-dark-bg pl-12 border-golden focus:border-golden focus:outline-none focus-visible:ring-2 focus-visible:ring-golden/50",
                errors.cardCvv && "border-red-500 focus-visible:ring-red-500/50"
              )}
              placeholder="123"
              disabled={isProcessing}
            />
            <Shield className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-golden" />
          </div>
          {errors.cardCvv && (
            <p className="mt-1 text-sm text-red-500">{errors.cardCvv}</p>
          )}
        </div>
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={isProcessing}
        className={cn(
          "w-full rounded-full py-4 font-bold transition-all",
          isProcessing
            ? "cursor-not-allowed bg-border text-muted-foreground"
            : "bg-golden text-dark-bg hover:bg-golden-dark active:scale-95"
        )}
      >
        {isProcessing ? (
          <div className="flex items-center justify-center gap-2">
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-dark-bg border-t-transparent" />
            Processing Payment...
          </div>
        ) : (
          "Pay Now"
        )}
      </button>
    </form>
  );
}
