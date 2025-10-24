"use client";

import { useState } from "react";
import { ChevronDown, Plus, Minus, Check } from "lucide-react";
import * as LucideIcons from "lucide-react";
import { TicketType } from "@/lib/mock-data/events";
import { cn } from "@/lib/utils";

interface TicketSelectorProps {
  tickets: TicketType[];
  selectedTickets: Record<string, number>;
  selectedTicketType?: string;
  onAdd: (ticket: TicketType) => void;
  onRemove: (ticketName: string) => void;
}

export function TicketSelector({
  tickets,
  selectedTickets,
  selectedTicketType,
  onAdd,
  onRemove,
}: TicketSelectorProps) {
  const [expandedTicket, setExpandedTicket] = useState<string | null>(null);

  const getIcon = (iconName: string) => {
    const Icon = (LucideIcons as any)[iconName];
    return Icon || LucideIcons.Ticket;
  };

  return (
    <div className="space-y-2">
      {tickets.map((ticket) => {
        const Icon = getIcon(ticket.icon);
        const quantity = selectedTickets[ticket.name] || 0;
        const isExpanded = expandedTicket === ticket.name;
        const isDisabled = Boolean(selectedTicketType && selectedTicketType !== ticket.name);

        return (
          <div
            key={ticket.name}
            className={cn(
              "overflow-hidden rounded-xl border bg-dark-bg transition-all",
              isDisabled ? "border-border/50 opacity-50" : "border-border"
            )}
          >
            {/* Main Ticket Row */}
            <div className="p-3">
              <div className="flex items-center justify-between gap-3">
                {/* Left: Icon + Info */}
                <div className="flex flex-1 items-center gap-3">
                  {/* Icon */}
                  <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-golden/20">
                    <Icon className="h-5 w-5 text-golden" />
                  </div>

                  {/* Ticket Info */}
                  <div className="flex-1">
                    <h4 className="text-sm font-bold text-foreground">{ticket.name}</h4>
                    <div className="mt-0.5 flex items-center gap-2 text-xs">
                      <span className="font-semibold text-golden">{ticket.price} BHD</span>
                      <span className="text-muted-foreground">•</span>
                      <span className="text-muted-foreground">Up to {ticket.paxLimit} guests</span>
                    </div>
                    {/* Expand Button */}
                    <button
                      onClick={() =>
                        setExpandedTicket(isExpanded ? null : ticket.name)
                      }
                      disabled={isDisabled}
                      className="mt-1 flex items-center gap-1 text-xs font-medium text-golden hover:text-golden-light disabled:opacity-50"
                    >
                      {isExpanded ? "Hide" : "Show"} details
                      <ChevronDown
                        className={cn(
                          "h-3 w-3 transition-transform",
                          isExpanded && "rotate-180"
                        )}
                      />
                    </button>
                  </div>
                </div>

                {/* Right: Add/Quantity Controls */}
                <div className="flex-shrink-0">
                  {quantity > 0 ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => onRemove(ticket.name)}
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-border text-foreground transition-colors hover:bg-red-500/20 hover:text-red-400"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="min-w-[1.5rem] text-center font-bold text-foreground">
                        {quantity}
                      </span>
                      <button
                        onClick={() => onAdd(ticket)}
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-golden text-dark-bg transition-all hover:bg-golden-dark active:scale-95"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => onAdd(ticket)}
                      disabled={isDisabled}
                      className="rounded-full bg-golden px-4 py-2 text-xs font-bold text-dark-bg transition-all hover:bg-golden-dark active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Add
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Expandable Details */}
            {isExpanded && (
              <div className="border-t border-border bg-dark-surface/50 px-3 py-3">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-golden">
                  What's Included
                </p>
                <ul className="space-y-1.5">
                  {ticket.features.map((feature, index) => (
                    <li
                      key={index}
                      className="flex items-start gap-2 text-xs text-muted-foreground"
                    >
                      <Check className="mt-0.5 h-3 w-3 flex-shrink-0 text-golden" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-3 flex items-center justify-between rounded-lg bg-dark-bg px-3 py-2">
                  <span className="text-xs text-muted-foreground">Cover charge:</span>
                  <span className="text-sm font-semibold text-foreground">
                    {ticket.cover} BHD
                  </span>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
