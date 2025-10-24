"use client";

import { ButtonHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

interface MetalButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  className?: string;
}

const MetalButton = forwardRef<HTMLButtonElement, MetalButtonProps>(
  ({ children, className, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "relative overflow-hidden rounded-full bg-golden px-8 py-4 font-bold text-dark-bg shadow-lg transition-all duration-200 hover:shadow-xl active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed",
          "before:absolute before:inset-0 before:bg-gradient-to-r before:from-transparent before:via-white/40 before:to-transparent before:translate-x-[-200%] before:animate-metal-flash",
          className
        )}
        {...props}
      >
        {children}
      </button>
    );
  }
);

MetalButton.displayName = "MetalButton";

export { MetalButton };
