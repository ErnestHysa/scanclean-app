"use client"

/**
 * Barcode Scanner Component
 *
 * Uses ZXing library to scan UPC/EAN barcodes via device camera.
 * Includes fallback for browsers with limited camera support.
 */

import { useEffect, useRef, useState } from "react"
import { BarcodeFormat, DecodeHintType, NotFoundException, BrowserMultiFormatReader } from "@zxing/library"
import { Camera, CameraOff, Scan, X, Keyboard } from "lucide-react"

interface BarcodeScannerProps {
  onScan: (barcode: string) => void
  onClose: () => void
  isLoading?: boolean
}

export function BarcodeScanner({
  onScan,
  onClose,
  isLoading = false,
}: BarcodeScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const readerRef = useRef<BrowserMultiFormatReader | null>(null)
  const isScanningRef = useRef(false)
  const onScanRef = useRef(onScan)
  const animationFrameIdRef = useRef<number | undefined>(undefined)
  const streamRef = useRef<MediaStream | null>(null)

  const [error, setError] = useState<string | null>(null)
  const [hasPermission, setHasPermission] = useState<boolean | null>(null)
  const [showManualEntry, setShowManualEntry] = useState(false)
  const [manualBarcode, setManualBarcode] = useState("")

  // Update ref when callback changes
  useEffect(() => {
    onScanRef.current = onScan
  }, [onScan])

  // Handle manual barcode submission
  const handleManualSubmit = () => {
    const barcode = manualBarcode.trim()
    if (barcode && /^\d{8,13}$/.test(barcode)) {
      onScan(barcode)
      setShowManualEntry(false)
      setManualBarcode("")
    } else {
      setError("Please enter a valid 8-13 digit barcode")
      setTimeout(() => setError(null), 3000)
    }
  }

  // Define scan loop function - recursive animation frame pattern
  // Using useRef to avoid dependency issues
  const scanLoopRef = useRef<(() => void) | null>(null)
  scanLoopRef.current = () => {
    if (!isScanningRef.current || !videoRef.current || !readerRef.current) return

    readerRef.current!
      .decodeFromVideoElement(videoRef.current)
      .then((result) => {
        if (result) {
          const barcode = result.getText()
          if (barcode && /^\d{8,13}$/.test(barcode)) {
            isScanningRef.current = false
            onScanRef.current(barcode)
            return
          }
        }
        // Continue scanning
        animationFrameIdRef.current = requestAnimationFrame(scanLoopRef.current!)
      })
      .catch((err) => {
        // NotFoundException is normal - no barcode in view
        if (!(err instanceof NotFoundException)) {
          console.error("Scan error:", err)
        }
        // Continue scanning
        animationFrameIdRef.current = requestAnimationFrame(scanLoopRef.current!)
      })
  }

  // Start scanning - initialize ZXing and begin scan loop
  const startScanning = () => {
    if (!videoRef.current) return

    // Initialize ZXing reader
    const hints = new Map()
    hints.set(DecodeHintType.POSSIBLE_FORMATS, [
      BarcodeFormat.EAN_13,
      BarcodeFormat.EAN_8,
      BarcodeFormat.UPC_A,
      BarcodeFormat.UPC_E,
      BarcodeFormat.CODE_128,
      BarcodeFormat.CODE_39,
    ])
    hints.set(DecodeHintType.TRY_HARDER, true)

    try {
      readerRef.current = new BrowserMultiFormatReader(hints)
    } catch (err) {
      console.error("ZXing initialization error:", err)
      setError("Scanner initialization failed. Please use manual entry.")
      setShowManualEntry(true)
      return
    }

    // Start scan loop
    scanLoopRef.current?.()
  }

  // Setup scanner - request camera access and initialize
  const setupScanner = async () => {
    // Check if getUserMedia is supported
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setError("Camera not supported in this browser. Please use manual entry.")
      setShowManualEntry(true)
      setHasPermission(false)
      return
    }

    try {
      // Request camera access
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" }, // Prefer back camera
      })

      streamRef.current = stream
      setHasPermission(true)

      if (videoRef.current) {
        videoRef.current.srcObject = stream

        // Wait for video to be ready
        videoRef.current.onloadedmetadata = () => {
          if (videoRef.current) {
            videoRef.current.play()
            isScanningRef.current = true
            startScanning()
          }
        }
      }
    } catch (err) {
      console.error("Camera access error:", err)
      setError(
        "Unable to access camera. Please allow camera permissions or use manual entry."
      )
      setShowManualEntry(true)
      setHasPermission(false)
    }
  }

  // Initial setup
  useEffect(() => {
    setupScanner()

    return () => {
      isScanningRef.current = false
      if (animationFrameIdRef.current) {
        cancelAnimationFrame(animationFrameIdRef.current)
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop())
      }
      if (readerRef.current) {
        readerRef.current.reset()
      }
    }
    // Only run once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="fixed inset-0 z-50 bg-black">
      {/* Header */}
      <div className="absolute top-0 left-0 right-0 z-10 flex items-center justify-between p-4 bg-gradient-to-b from-black/80 to-transparent safe-top-p">
        <div className="flex items-center gap-2 text-white">
          {hasPermission ? (
            <Camera className="w-5 h-5 text-green-400" />
          ) : (
            <CameraOff className="w-5 h-5 text-red-400" />
          )}
          <span className="font-medium">
            {hasPermission === null
              ? "Requesting camera..."
              : hasPermission
                ? "Scanning..."
                : "Manual Entry"}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {!showManualEntry && (
            <button
              onClick={() => setShowManualEntry(true)}
              className="p-2 bg-white/10 hover:bg-white/20 rounded-full transition-colors"
              aria-label="Manual entry"
            >
              <Keyboard className="w-5 h-5 text-white" />
            </button>
          )}
          <button
            onClick={onClose}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
            aria-label="Close scanner"
          >
            <X className="w-6 h-6 text-white" />
          </button>
        </div>
      </div>

      {/* Manual Entry Mode */}
      {showManualEntry ? (
        <div className="absolute inset-0 flex items-center justify-center p-6 bg-black">
          <div className="w-full max-w-md bg-white rounded-2xl p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Enter Barcode</h3>
            <p className="text-sm text-gray-600 mb-4">
              Enter the 8-13 digit barcode number from the product packaging.
            </p>
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]{8,13}"
              placeholder="e.g., 041631000564"
              value={manualBarcode}
              onChange={(e) => setManualBarcode(e.target.value.replace(/\D/g, ""))}
              onKeyDown={(e) => e.key === "Enter" && handleManualSubmit()}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl text-lg text-center tracking-wider focus:outline-none focus:ring-2 focus:ring-green-500"
              autoFocus
              maxLength={13}
            />
            {error && (
              <p className="mt-3 text-sm text-red-600 text-center">{error}</p>
            )}
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => {
                  setShowManualEntry(false)
                  setError(null)
                }}
                className="flex-1 py-3 bg-gray-100 text-gray-900 rounded-xl font-semibold hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleManualSubmit}
                disabled={!manualBarcode || manualBarcode.length < 8}
                className="flex-1 py-3 bg-green-500 text-white rounded-xl font-semibold hover:bg-green-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Look Up
              </button>
            </div>
            <button
              onClick={() => {
                setShowManualEntry(false)
                setupScanner()
              }}
              className="w-full mt-3 py-2 text-green-600 font-medium hover:bg-green-50 rounded-xl transition-colors"
            >
              Try Camera Instead
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Error State */}
          {error && !showManualEntry && (
            <div className="absolute top-20 left-4 right-4 z-20">
              <div className="p-4 bg-red-500/90 backdrop-blur-sm text-white rounded-xl text-center">
                {error}
              </div>
            </div>
          )}

          {/* Video Feed */}
          {hasPermission && (
            <div className="relative w-full h-full">
              <video
                ref={videoRef}
                className="w-full h-full object-cover"
                playsInline
                muted
              />

              {/* Scanning Overlay */}
              {!isLoading && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="relative w-64 h-64">
                    {/* Corner Brackets */}
                    <div className="absolute top-0 left-0 w-12 h-12 border-t-4 border-l-4 border-green-400 rounded-tl-lg" />
                    <div className="absolute top-0 right-0 w-12 h-12 border-t-4 border-r-4 border-green-400 rounded-tr-lg" />
                    <div className="absolute bottom-0 left-0 w-12 h-12 border-b-4 border-l-4 border-green-400 rounded-bl-lg" />
                    <div className="absolute bottom-0 right-0 w-12 h-12 border-b-4 border-r-4 border-green-400 rounded-br-lg" />

                    {/* Scan Line */}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-full h-0.5 bg-green-400/70 animate-pulse" />
                    </div>
                  </div>
                </div>
              )}

              {/* Loading Indicator */}
              {isLoading && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                  <div className="flex flex-col items-center gap-3 text-white">
                    <div className="w-12 h-12 border-4 border-green-400 border-t-transparent rounded-full animate-spin" />
                    <p className="font-medium">Looking up product...</p>
                  </div>
                </div>
              )}

              {/* Instructions */}
              <div className="absolute bottom-8 left-0 right-0 text-center">
                <p className="px-6 py-3 text-white/80 bg-black/50 backdrop-blur-sm rounded-full mx-auto max-w-xs">
                  Align barcode within frame
                </p>
              </div>

              {/* Manual Entry Button */}
              <button
                onClick={() => setShowManualEntry(true)}
                className="absolute bottom-24 left-1/2 -translate-x-1/2 px-4 py-2 bg-white/20 backdrop-blur-sm text-white rounded-full text-sm font-medium hover:bg-white/30 transition-colors"
              >
                Type barcode instead
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}

/**
 * Small trigger button for opening the scanner
 */
export function ScannerTrigger({
  onClick,
  disabled = false,
}: {
  onClick: () => void
  disabled?: boolean
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="flex items-center gap-2 px-6 py-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-2xl font-semibold shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
    >
      <Scan className="w-6 h-6" />
      Scan Barcode
    </button>
  )
}
