"use client";

import { useEffect, useRef, useState } from "react";
import { Download, CheckCircle2, Sparkles, Calendar, Users, Ticket } from "lucide-react";
import { format } from "date-fns";
import QRCode from "qrcode";
import html2canvas from "html2canvas";

interface TicketDisplayProps {
  bookingData: {
    bookingNumber: string;
    eventName: string;
    eventDate: Date;
    eventStartTime: Date;
    eventImage?: string;
    guestName: string;
    totalPax: number;
    totalAmount: number;
    qrCode: string;
  };
  onDownloadComplete?: () => void;
}

export function TicketDisplay({ bookingData, onDownloadComplete }: TicketDisplayProps) {
  const [qrCodeUrl, setQrCodeUrl] = useState<string>("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [hasAutoDownloaded, setHasAutoDownloaded] = useState(false);
  const ticketRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Generate QR code
    const generateQR = async () => {
      try {
        const url = await QRCode.toDataURL(bookingData.qrCode, {
          width: 400,
          margin: 2,
          color: {
            dark: "#DAA520", // golden
            light: "#1A1A1D", // dark surface
          },
        });
        setQrCodeUrl(url);
      } catch (error) {
        console.error("Error generating QR code:", error);
      }
    };

    generateQR();
  }, [bookingData.qrCode]);

  // Auto-download ticket image when component mounts and QR code is ready
  useEffect(() => {
    if (qrCodeUrl && !hasAutoDownloaded && ticketRef.current) {
      console.log("Auto-download triggered - QR code ready");
      const autoDownload = async () => {
        try {
          // Wait for component to fully render
          console.log("Waiting for render...");
          await new Promise((resolve) => setTimeout(resolve, 1500));
          console.log("Starting ticket image generation...");
          await handleDownloadTicket();
          console.log("Ticket download complete");
          setHasAutoDownloaded(true);
        } catch (error) {
          console.error("Error during auto-download:", error);
        }
      };
      autoDownload();
    } else {
      console.log("Auto-download conditions not met:", {
        qrCodeUrl: !!qrCodeUrl,
        hasAutoDownloaded,
        ticketRef: !!ticketRef.current,
      });
    }
  }, [qrCodeUrl, hasAutoDownloaded]);

  const handleDownloadTicket = async () => {
    if (!ticketRef.current) {
      console.error("Ticket ref not available");
      return;
    }

    console.log("Starting ticket image generation...");
    setIsGenerating(true);

    try {
      // Ensure all images are loaded
      console.log("Waiting for images to load...");
      const images = ticketRef.current.querySelectorAll("img");
      await Promise.all(
        Array.from(images).map((img) => {
          if (img.complete) return Promise.resolve();
          return new Promise<void>((resolve) => {
            img.onload = () => resolve();
            img.onerror = () => {
              console.warn("Image failed to load:", img.src);
              resolve(); // Continue even if image fails
            };
            // Timeout after 5 seconds
            setTimeout(() => resolve(), 5000);
          });
        })
      );

      // Wait for component to fully render and animations to settle
      console.log("Waiting for render...");
      await new Promise((resolve) => setTimeout(resolve, 500));

      console.log("Converting HTML to canvas...");
      // Convert the ticket HTML to canvas
      const canvas = await html2canvas(ticketRef.current, {
        scale: 2,
        backgroundColor: "#1A1A1D",
        logging: false,
        useCORS: true,
        allowTaint: true,
      });

      console.log("Canvas created successfully, dimensions:", canvas.width, "x", canvas.height);

      if (canvas.width === 0 || canvas.height === 0) {
        throw new Error("Canvas has invalid dimensions");
      }

      console.log("Downloading image...");
      // Convert canvas to blob and download
      canvas.toBlob((blob) => {
        if (!blob) {
          throw new Error("Failed to create image blob");
        }

        // Create download link
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `noel-club-ticket-${bookingData.bookingNumber}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);

        console.log("Image download initiated successfully");

        // Notify parent component
        if (onDownloadComplete) {
          setTimeout(() => {
            console.log("Calling onDownloadComplete callback");
            onDownloadComplete();
          }, 1000);
        }
      }, "image/png");
    } catch (error) {
      console.error("Error generating ticket image:", error);
      console.error("Error stack:", error instanceof Error ? error.stack : "No stack trace");

      // Show more specific error message
      const errorMessage = error instanceof Error
        ? `Image generation failed: ${error.message}`
        : "Failed to generate ticket image. Please try the download button again.";

      alert(errorMessage);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Success Message */}
      <div className="text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-500/20">
          <CheckCircle2 className="h-10 w-10 text-green-400" />
        </div>
        <h2 className="text-3xl font-bold text-foreground">Booking Confirmed!</h2>
        <p className="mt-2 text-muted-foreground">
          Your tickets have been reserved
        </p>
        <div className="mt-3 inline-block rounded-full bg-golden/10 px-6 py-2">
          <p className="text-sm font-medium text-golden">
            Booking #{bookingData.bookingNumber}
          </p>
        </div>
      </div>

      {/* Premium Ticket Card */}
      <div
        ref={ticketRef}
        className="relative overflow-hidden rounded-2xl border-2 border-golden/30 bg-gradient-to-br from-dark-surface via-dark-bg to-dark-surface p-6"
      >
        {/* Decorative Elements */}
        <div className="absolute -right-20 -top-20 h-40 w-40 rounded-full bg-golden/5 blur-3xl" />
        <div className="absolute -bottom-20 -left-20 h-40 w-40 rounded-full bg-golden/5 blur-3xl" />

        {/* Content */}
        <div className="relative space-y-6">
          {/* Header */}
          <div className="text-center">
            <div className="mb-3 flex items-center justify-center gap-2">
              <Sparkles className="h-5 w-5 text-golden" />
              <span className="text-sm font-semibold uppercase tracking-wide text-golden">
                Premium Event Ticket
              </span>
              <Sparkles className="h-5 w-5 text-golden" />
            </div>
            <h3 className="text-2xl font-bold text-foreground">
              {bookingData.eventName}
            </h3>
          </div>

          {/* QR Code with Scan Animation */}
          {qrCodeUrl && (
            <div className="relative mx-auto w-fit">
              <div className="rounded-2xl bg-dark-surface p-6">
                <img
                  src={qrCodeUrl}
                  alt="Booking QR Code"
                  className="mx-auto"
                  width={300}
                  height={300}
                />
              </div>

              {/* Animated Scan Line */}
              <div className="absolute inset-0 overflow-hidden rounded-2xl">
                <div className="scan-line h-1 w-full bg-gradient-to-r from-transparent via-golden to-transparent opacity-50" />
              </div>
            </div>
          )}

          {/* Ticket Details Grid */}
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-xl bg-dark-bg/50 p-4">
              <div className="flex items-center gap-2 text-golden">
                <Calendar className="h-4 w-4" />
                <span className="text-xs font-medium uppercase">Date & Time</span>
              </div>
              <p className="mt-2 font-semibold text-foreground">
                {format(bookingData.eventDate, "MMM d, yyyy")}
              </p>
              <p className="text-sm text-muted-foreground">
                {format(bookingData.eventStartTime, "h:mm a")}
              </p>
            </div>

            <div className="rounded-xl bg-dark-bg/50 p-4">
              <div className="flex items-center gap-2 text-golden">
                <Users className="h-4 w-4" />
                <span className="text-xs font-medium uppercase">Party Size</span>
              </div>
              <p className="mt-2 text-3xl font-bold text-foreground">
                {bookingData.totalPax}
              </p>
              <p className="text-sm text-muted-foreground">guests</p>
            </div>

            <div className="col-span-2 rounded-xl bg-dark-bg/50 p-4">
              <div className="flex items-center gap-2 text-golden">
                <Ticket className="h-4 w-4" />
                <span className="text-xs font-medium uppercase">Guest Name</span>
              </div>
              <p className="mt-2 font-semibold text-foreground">
                {bookingData.guestName}
              </p>
            </div>
          </div>

          {/* Footer */}
          <div className="border-t border-golden/20 pt-4 text-center">
            <p className="text-xs text-muted-foreground">
              Show this QR code at the entrance for check-in
            </p>
            <p className="mt-1 text-xs font-semibold text-golden">
              Noel Club - Premium Experience
            </p>
          </div>
        </div>
      </div>

      {/* Download Button - Sticky */}
      <div className="sticky bottom-0 bg-dark-surface pb-6 pt-4">
        <button
          onClick={handleDownloadTicket}
          disabled={isGenerating}
          className="w-full rounded-full bg-golden py-4 font-bold text-dark-bg transition-all hover:bg-golden-dark active:scale-95 disabled:opacity-50 shadow-lg"
        >
          {isGenerating ? (
            <div className="flex items-center justify-center gap-2">
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-dark-bg border-t-transparent" />
              Generating...
            </div>
          ) : (
            <div className="flex items-center justify-center gap-2">
              <Download className="h-5 w-5" />
              Download Button
            </div>
          )}
        </button>
      </div>

      {/* Info Text */}
      <p className="text-center text-sm text-muted-foreground">
        Your confirmation has been sent to your email. Download your ticket and show the QR code at the entrance.
      </p>
    </div>
  );
}
