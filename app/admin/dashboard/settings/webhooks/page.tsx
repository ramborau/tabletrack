"use client";

import { useEffect, useState } from "react";
import { getWebhookConfig, saveWebhookConfig } from "@/lib/actions/webhooks";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Webhook, Save, TestTube, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";

type WebhookEvent = {
  key: string;
  label: string;
  description: string;
  enabled: boolean;
};

const WEBHOOK_EVENTS: WebhookEvent[] = [
  {
    key: "booking_created",
    label: "Booking Created",
    description: "Triggered when a new booking is confirmed and payment is completed",
    enabled: false,
  },
  {
    key: "ticket_scanned",
    label: "Ticket Scanned",
    description: "Triggered when gatekeeper scans QR code and checks in a guest",
    enabled: false,
  },
  {
    key: "low_balance",
    label: "Low Balance (80% consumed)",
    description: "Triggered when guest's cover balance drops below 20% (80% consumed)",
    enabled: false,
  },
  {
    key: "checkout_completed",
    label: "Guest Checked Out",
    description: "Triggered when waiter closes the bill and guest checks out",
    enabled: false,
  },
];

export default function WebhookSettingsPage() {
  const [webhookUrl, setWebhookUrl] = useState("");
  const [events, setEvents] = useState<WebhookEvent[]>(WEBHOOK_EVENTS);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isTesting, setIsTesting] = useState(false);

  useEffect(() => {
    loadWebhookConfig();
  }, []);

  async function loadWebhookConfig() {
    setIsLoading(true);
    const result = await getWebhookConfig();

    if (result.success && result.config) {
      setWebhookUrl(result.config.url || "");

      // Update events with saved configuration
      const savedEvents = result.config.events || {};
      setEvents(prev =>
        prev.map(event => ({
          ...event,
          enabled: savedEvents[event.key] || false,
        }))
      );
    }

    setIsLoading(false);
  }

  async function handleSave() {
    if (!webhookUrl.trim()) {
      toast.error("Please enter a webhook URL");
      return;
    }

    // Validate URL format
    try {
      new URL(webhookUrl);
    } catch {
      toast.error("Please enter a valid URL");
      return;
    }

    setIsSaving(true);

    const eventsConfig = events.reduce((acc, event) => {
      acc[event.key] = event.enabled;
      return acc;
    }, {} as Record<string, boolean>);

    const result = await saveWebhookConfig(webhookUrl, eventsConfig);

    if (result.success) {
      toast.success("Webhook configuration saved successfully");
    } else {
      toast.error(result.error || "Failed to save configuration");
    }

    setIsSaving(false);
  }

  async function handleTest() {
    if (!webhookUrl.trim()) {
      toast.error("Please enter a webhook URL");
      return;
    }

    setIsTesting(true);

    try {
      const response = await fetch(webhookUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          event: "test",
          timestamp: new Date().toISOString(),
          data: {
            message: "This is a test webhook from Noel Club",
            test: true,
          },
        }),
      });

      if (response.ok) {
        toast.success("Test webhook sent successfully!");
      } else {
        toast.error(`Webhook failed with status: ${response.status}`);
      }
    } catch (error) {
      toast.error("Failed to send test webhook. Check the URL and try again.");
    }

    setIsTesting(false);
  }

  function toggleEvent(key: string) {
    setEvents(prev =>
      prev.map(event =>
        event.key === key ? { ...event, enabled: !event.enabled } : event
      )
    );
  }

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-golden">Loading webhook settings...</div>
      </div>
    );
  }

  const enabledCount = events.filter(e => e.enabled).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Webhook Configuration</h1>
        <p className="mt-1 text-muted-foreground">
          Configure BotPe webhook URL and event triggers
        </p>
      </div>

      {/* Webhook URL Configuration */}
      <div className="rounded-xl border border-golden/30 bg-dark-surface p-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-golden/10">
            <Webhook className="h-6 w-6 text-golden" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-foreground">Webhook URL</h2>
            <p className="text-sm text-muted-foreground">
              BotPe webhook endpoint for receiving event notifications
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <Label htmlFor="webhookUrl" className="text-foreground">
              Webhook URL
            </Label>
            <Input
              id="webhookUrl"
              type="url"
              placeholder="https://api.botpe.com/webhooks/..."
              value={webhookUrl}
              onChange={(e) => setWebhookUrl(e.target.value)}
              className="mt-2 h-12 border-golden/30 bg-dark-bg"
            />
            <p className="mt-2 text-xs text-muted-foreground">
              This URL will receive POST requests for all enabled events
            </p>
          </div>

          <div className="flex gap-3">
            <Button
              onClick={handleSave}
              disabled={isSaving || !webhookUrl.trim()}
              className="bg-golden hover:bg-golden/90 text-dark-bg font-bold"
            >
              {isSaving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Save Configuration
                </>
              )}
            </Button>

            <Button
              onClick={handleTest}
              disabled={isTesting || !webhookUrl.trim()}
              variant="outline"
              className="border-golden/30 text-golden hover:bg-golden/10"
            >
              {isTesting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Testing...
                </>
              ) : (
                <>
                  <TestTube className="mr-2 h-4 w-4" />
                  Test Webhook
                </>
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Event Triggers */}
      <div className="rounded-xl border border-golden/30 bg-dark-surface p-6">
        <div className="mb-6">
          <h2 className="text-xl font-bold text-foreground">Event Triggers</h2>
          <p className="text-sm text-muted-foreground">
            Select which events should trigger the webhook ({enabledCount} of {events.length} enabled)
          </p>
        </div>

        <div className="space-y-4">
          {events.map((event) => (
            <div
              key={event.key}
              className="flex items-start justify-between rounded-lg border border-golden/20 bg-dark-bg p-4"
            >
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-foreground">{event.label}</h3>
                  {event.enabled && (
                    <CheckCircle2 className="h-4 w-4 text-green-400" />
                  )}
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  {event.description}
                </p>

                {/* Sample Payload Preview */}
                {event.enabled && (
                  <details className="mt-3">
                    <summary className="cursor-pointer text-xs text-golden hover:underline">
                      View sample payload
                    </summary>
                    <pre className="mt-2 rounded bg-dark-surface p-3 text-xs text-foreground overflow-x-auto">
{JSON.stringify(getSamplePayload(event.key), null, 2)}
                    </pre>
                  </details>
                )}
              </div>

              <Switch
                checked={event.enabled}
                onCheckedChange={() => toggleEvent(event.key)}
                className="ml-4"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Info Box */}
      <div className="rounded-lg border border-blue-500/50 bg-blue-500/10 p-4">
        <div className="flex gap-3">
          <AlertCircle className="h-5 w-5 flex-shrink-0 text-blue-400" />
          <div className="text-sm text-blue-300">
            <p className="font-semibold">Webhook Security</p>
            <p className="mt-1">
              All webhook requests include a signature header for verification. Make sure your
              BotPe endpoint validates the signature before processing events.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function getSamplePayload(eventType: string) {
  const basePayload = {
    event: eventType,
    timestamp: new Date().toISOString(),
    venue: "Noel Club",
  };

  switch (eventType) {
    case "booking_created":
      return {
        ...basePayload,
        data: {
          bookingNumber: "NOEL-1234567890-ABC123",
          guestName: "John Doe",
          guestPhone: "+973 1234 5678",
          guestEmail: "john@example.com",
          eventName: "Live Brazilian Band Night",
          eventDate: "2024-12-01",
          eventTime: "20:00",
          ticketType: "GOLD",
          ticketQuantity: 2,
          partySize: 4,
          totalCover: 170.0,
          magicLinkUrl: "https://noelclub.com/track/abc123...",
        },
      };

    case "ticket_scanned":
      return {
        ...basePayload,
        data: {
          bookingNumber: "NOEL-1234567890-ABC123",
          guestName: "John Doe",
          tableNumber: "M5",
          checkInTime: new Date().toISOString(),
          assignedWaiter: "David Martinez",
        },
      };

    case "low_balance":
      return {
        ...basePayload,
        data: {
          bookingNumber: "NOEL-1234567890-ABC123",
          guestName: "John Doe",
          guestPhone: "+973 1234 5678",
          tableNumber: "M5",
          coverBalance: 30.0,
          totalCover: 170.0,
          percentageRemaining: 17.6,
          magicLinkUrl: "https://noelclub.com/track/abc123...",
        },
      };

    case "checkout_completed":
      return {
        ...basePayload,
        data: {
          bookingNumber: "NOEL-1234567890-ABC123",
          guestName: "John Doe",
          tableNumber: "M5",
          totalCover: 170.0,
          totalSpent: 165.5,
          additionalFunds: 50.0,
          finalBalance: 4.5,
          checkoutTime: new Date().toISOString(),
        },
      };

    default:
      return basePayload;
  }
}
