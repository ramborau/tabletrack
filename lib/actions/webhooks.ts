"use server";

import { db } from "@/lib/db";
import { createHmac } from "crypto";

export async function getWebhookConfig() {
  try {
    const config = await db.config.findUnique({
      where: { key: "webhook_settings" },
    });

    if (!config) {
      return {
        success: true,
        config: {
          url: "",
          events: {},
        },
      };
    }

    const settings = JSON.parse(config.value);

    return {
      success: true,
      config: settings,
    };
  } catch (error) {
    console.error("Error fetching webhook config:", error);
    return { success: false, error: "Failed to load configuration" };
  }
}

export async function saveWebhookConfig(
  url: string,
  events: Record<string, boolean>
) {
  try {
    const settings = {
      url,
      events,
      updatedAt: new Date().toISOString(),
    };

    await db.config.upsert({
      where: { key: "webhook_settings" },
      update: {
        value: JSON.stringify(settings),
        updatedAt: new Date(),
      },
      create: {
        key: "webhook_settings",
        value: JSON.stringify(settings),
        description: "BotPe webhook configuration and event triggers",
      },
    });

    return { success: true };
  } catch (error) {
    console.error("Error saving webhook config:", error);
    return { success: false, error: "Failed to save configuration" };
  }
}

// Trigger webhook for specific event
export async function triggerWebhook(
  eventType: string,
  data: any
) {
  try {
    // Get webhook configuration
    const configResult = await getWebhookConfig();
    if (!configResult.success || !configResult.config) {
      return { success: false, error: "No webhook configured" };
    }

    const { url, events } = configResult.config;

    // Check if this event is enabled
    if (!events[eventType]) {
      return { success: true, skipped: true };
    }

    if (!url) {
      return { success: false, error: "Webhook URL not configured" };
    }

    // Create webhook payload
    const payload = {
      event: eventType,
      timestamp: new Date().toISOString(),
      venue: "Noel Club",
      data,
    };

    // Generate signature for security
    const signature = createHmac("sha256", process.env.BETTER_AUTH_SECRET || "webhook-secret")
      .update(JSON.stringify(payload))
      .digest("hex");

    // Send webhook
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Webhook-Signature": signature,
        "X-Webhook-Event": eventType,
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      console.error(`Webhook failed: ${response.status} ${response.statusText}`);
      return {
        success: false,
        error: `Webhook returned ${response.status}`,
      };
    }

    return { success: true };
  } catch (error) {
    console.error("Error triggering webhook:", error);
    return { success: false, error: "Failed to send webhook" };
  }
}
