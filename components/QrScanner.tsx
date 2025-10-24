"use client";

import { useEffect, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";
import { Camera, CameraOff, Loader2 } from "lucide-react";
import { Button } from "./ui/button";

interface QrScannerProps {
  onScan: (decodedText: string) => void;
  onError?: (error: string) => void;
}

export function QrScanner({ onScan, onError }: QrScannerProps) {
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState("");
  const [cameras, setCameras] = useState<string[]>([]);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const qrCodeRegionId = "qr-reader";

  useEffect(() => {
    // Get available cameras on mount
    Html5Qrcode.getCameras()
      .then((devices) => {
        if (devices && devices.length > 0) {
          setCameras(devices.map((d) => d.id));
        } else {
          setError("No cameras found on this device");
        }
      })
      .catch((err) => {
        setError("Unable to access camera. Please grant camera permissions.");
        console.error("Camera access error:", err);
      });

    return () => {
      // Cleanup on unmount
      if (scannerRef.current?.isScanning) {
        scannerRef.current.stop().catch(console.error);
      }
    };
  }, []);

  async function startScanning() {
    if (cameras.length === 0) {
      setError("No cameras available");
      return;
    }

    try {
      setError("");
      const html5QrCode = new Html5Qrcode(qrCodeRegionId);
      scannerRef.current = html5QrCode;

      // Use rear camera if available, otherwise use first camera
      const rearCamera = cameras.find((id) => id.includes("back")) || cameras[0];

      await html5QrCode.start(
        rearCamera,
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
        },
        (decodedText) => {
          // QR code successfully scanned
          onScan(decodedText);
          // Optionally stop scanning after successful scan
          stopScanning();
        },
        (errorMessage) => {
          // Handle scan failure silently (this fires continuously while scanning)
          // Only log if it's an actual error
          if (!errorMessage.includes("NotFoundException")) {
            console.debug("QR scan error:", errorMessage);
          }
        }
      );

      setIsScanning(true);
    } catch (err: any) {
      const errorMsg = err.message || "Failed to start camera";
      setError(errorMsg);
      if (onError) {
        onError(errorMsg);
      }
      console.error("Start scanning error:", err);
    }
  }

  async function stopScanning() {
    if (scannerRef.current?.isScanning) {
      try {
        await scannerRef.current.stop();
        setIsScanning(false);
      } catch (err) {
        console.error("Stop scanning error:", err);
      }
    }
  }

  function toggleScanning() {
    if (isScanning) {
      stopScanning();
    } else {
      startScanning();
    }
  }

  return (
    <div className="space-y-4">
      {/* Scanner Container */}
      <div className="relative overflow-hidden rounded-xl border border-golden/30 bg-dark-bg">
        <div
          id={qrCodeRegionId}
          className={`mx-auto ${isScanning ? "" : "flex h-64 items-center justify-center"}`}
        >
          {!isScanning && (
            <div className="text-center">
              <Camera className="mx-auto h-16 w-16 text-muted-foreground" />
              <p className="mt-4 text-sm text-muted-foreground">
                Click &quot;Start Camera&quot; to scan QR code
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="rounded-lg border border-red-500/50 bg-red-500/10 p-3 text-sm text-red-400">
          {error}
        </div>
      )}

      {/* Control Button */}
      <Button
        onClick={toggleScanning}
        disabled={cameras.length === 0 && !isScanning}
        className={`w-full ${
          isScanning
            ? "bg-red-500 hover:bg-red-600"
            : "bg-golden hover:bg-golden/90 text-dark-bg"
        } font-bold`}
      >
        {isScanning ? (
          <>
            <CameraOff className="mr-2 h-5 w-5" />
            Stop Camera
          </>
        ) : cameras.length === 0 ? (
          <>
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            Loading Cameras...
          </>
        ) : (
          <>
            <Camera className="mr-2 h-5 w-5" />
            Start Camera
          </>
        )}
      </Button>

      {/* Info */}
      <p className="text-center text-xs text-muted-foreground">
        {isScanning
          ? "Position the QR code within the frame to scan"
          : "Make sure to allow camera access when prompted"}
      </p>
    </div>
  );
}
