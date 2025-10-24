"use client";

import { useState, useRef } from "react";
import QRCodeSVG from "react-qr-code";
import { ArrowLeft, Download, Copy, Check } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function MenuQRCodePage() {
  const [menuUrl, setMenuUrl] = useState("");
  const [copied, setCopied] = useState(false);
  const qrRef = useRef<HTMLDivElement>(null);

  // Get the full menu URL
  useState(() => {
    if (typeof window !== "undefined") {
      const url = `${window.location.origin}/menu`;
      setMenuUrl(url);
    }
  });

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(menuUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  const handleDownloadQR = () => {
    const svg = qrRef.current?.querySelector("svg");
    if (!svg) return;

    // Create a canvas element
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Set canvas size (larger for better quality)
    const size = 1024;
    canvas.width = size;
    canvas.height = size;

    // Fill white background
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, size, size);

    // Convert SVG to image
    const svgData = new XMLSerializer().serializeToString(svg);
    const img = new Image();
    const svgBlob = new Blob([svgData], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(svgBlob);

    img.onload = () => {
      // Draw the QR code with padding
      const padding = 40;
      const qrSize = size - padding * 2;
      ctx.drawImage(img, padding, padding, qrSize, qrSize);

      // Convert to PNG and download
      canvas.toBlob((blob) => {
        if (!blob) return;
        const downloadUrl = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = downloadUrl;
        link.download = "noel-club-menu-qr.png";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(downloadUrl);
      });

      URL.revokeObjectURL(url);
    };

    img.src = url;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <Link
          href="/admin/dashboard/menu"
          className="inline-flex items-center gap-2 text-golden hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Menu
        </Link>
        <h1 className="mt-4 text-3xl font-bold text-foreground">Menu QR Code</h1>
        <p className="mt-1 text-muted-foreground">
          Generate and download a QR code for your menu
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* QR Code Display */}
        <div className="rounded-xl border border-golden/30 bg-dark-surface p-8">
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-semibold text-golden">QR Code Preview</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Customers can scan this code to view your menu
              </p>
            </div>

            {/* QR Code */}
            <div
              ref={qrRef}
              className="flex items-center justify-center rounded-lg bg-white p-8"
            >
              {menuUrl && (
                <QRCodeSVG
                  value={menuUrl}
                  size={256}
                  level="H"
                  fgColor="#000000"
                  bgColor="#FFFFFF"
                />
              )}
            </div>

            {/* Download Button */}
            <Button
              onClick={handleDownloadQR}
              className="w-full bg-golden text-dark-bg hover:bg-golden-dark"
              size="lg"
            >
              <Download className="mr-2 h-5 w-5" />
              Download QR Code
            </Button>
          </div>
        </div>

        {/* Info & Settings */}
        <div className="space-y-6">
          {/* Menu URL */}
          <div className="rounded-xl border border-golden/30 bg-dark-surface p-6">
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold text-foreground">Menu URL</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  This is the URL that the QR code links to
                </p>
              </div>

              <div className="flex gap-2">
                <Input value={menuUrl} readOnly className="flex-1" />
                <Button
                  variant="outline"
                  size="icon"
                  onClick={handleCopyUrl}
                  className="shrink-0"
                >
                  {copied ? (
                    <Check className="h-4 w-4 text-green-500" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </div>

              {copied && (
                <p className="text-sm text-green-500">URL copied to clipboard!</p>
              )}
            </div>
          </div>

          {/* Usage Instructions */}
          <div className="rounded-xl border border-golden/30 bg-dark-surface p-6">
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-foreground">How to Use</h3>

              <ol className="space-y-3 text-sm text-muted-foreground">
                <li className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-golden/10 text-golden">
                    1
                  </span>
                  <span>Download the QR code using the button above</span>
                </li>
                <li className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-golden/10 text-golden">
                    2
                  </span>
                  <span>Print the QR code on table tents, menus, or posters</span>
                </li>
                <li className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-golden/10 text-golden">
                    3
                  </span>
                  <span>Customers scan the code with their phones to view the menu</span>
                </li>
              </ol>
            </div>
          </div>

          {/* Tips */}
          <div className="rounded-xl border border-blue-500/30 bg-blue-500/10 p-6">
            <div className="space-y-2">
              <h3 className="text-lg font-semibold text-blue-400">Tips</h3>
              <ul className="space-y-2 text-sm text-blue-300">
                <li className="flex gap-2">
                  <span>•</span>
                  <span>The QR code is high quality (1024x1024px) suitable for printing</span>
                </li>
                <li className="flex gap-2">
                  <span>•</span>
                  <span>Menu updates automatically - no need to regenerate the QR code</span>
                </li>
                <li className="flex gap-2">
                  <span>•</span>
                  <span>The menu page is mobile-optimized for the best customer experience</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Preview Link */}
          <div className="rounded-xl border border-golden/30 bg-dark-surface p-6">
            <Link
              href="/menu"
              target="_blank"
              className="flex items-center justify-between text-golden hover:underline"
            >
              <span>Preview Menu Page</span>
              <ArrowLeft className="h-4 w-4 rotate-180" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
