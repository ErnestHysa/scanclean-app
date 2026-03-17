"use client"

/**
 * ScanClean Main Page
 *
 * Landing page with barcode scanner and product search.
 */

import { useState, useCallback, useEffect } from "react"
import Image from "next/image"
import { BarcodeScanner, ScannerTrigger } from "@/components/scanner/barcode-scanner"
import { ScanResult } from "@/components/scanner/scan-result"
import { Product } from "@/types"
import { CheckCircle, Leaf, Menu, Search, Sparkles, Shield, Zap, X, Loader2 } from "lucide-react"

export default function HomePage() {
  const [showScanner, setShowScanner] = useState(false)
  const [scannedProduct, setScannedProduct] = useState<Product | null>(null)
  const [alternatives, setAlternatives] = useState<Product[]>([])
  const [analysisData, setAnalysisData] = useState<{
    summary: string
    recommendations: string[]
  } | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Search state
  const [searchQuery, setSearchQuery] = useState("")
  const [searchResults, setSearchResults] = useState<Product[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [showSearchResults, setShowSearchResults] = useState(false)

  const handleScan = useCallback(async (barcode: string) => {
    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch(`/api/scan?barcode=${barcode}`)
      const data = await response.json()

      if (data.success && data.data.product) {
        setScannedProduct(data.data.product)
        setAlternatives(data.data.alternatives || [])
        setAnalysisData(data.data.analysis || null)
      } else {
        setError(data.error?.message || "Product not found")
        setTimeout(() => setError(null), 5000)
      }
    } catch {
      setError("Failed to scan product. Please try again.")
      setTimeout(() => setError(null), 5000)
    } finally {
      setIsLoading(false)
    }
  }, [])

  // Saved items state
  const [savedItems, setSavedItems] = useState<string[]>([])
  const [showSavedToast, setShowSavedToast] = useState(false)

  // Load saved items from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem("scanclean-saved-items")
      if (saved) {
        setSavedItems(JSON.parse(saved))
      }
    } catch {
      // Ignore localStorage errors
    }
  }, [])

  const handleSaveProduct = () => {
    if (!scannedProduct) return

    // Check if already saved
    if (savedItems.includes(scannedProduct.id)) {
      // Remove from saved
      const updated = savedItems.filter(id => id !== scannedProduct.id)
      setSavedItems(updated)
      localStorage.setItem("scanclean-saved-items", JSON.stringify(updated))
    } else {
      // Add to saved
      const updated = [...savedItems, scannedProduct.id]
      setSavedItems(updated)
      localStorage.setItem("scanclean-saved-items", JSON.stringify(updated))

      // Show toast notification
      setShowSavedToast(true)
      setTimeout(() => setShowSavedToast(false), 2000)
    }
  }

  const handleCloseResult = () => {
    setScannedProduct(null)
    setAlternatives([])
    setAnalysisData(null)
  }

  // Debounced search
  useEffect(() => {
    // Immediately clear results when query changes (fixes stale results bug)
    if (searchQuery.trim() === "") {
      setSearchResults([])
      setShowSearchResults(false)
      return
    }

    // If query is too short, clear results immediately
    if (searchQuery.trim().length < 3) {
      setSearchResults([])
      setShowSearchResults(false)
      return
    }

    const timeoutId = setTimeout(async () => {
      setIsSearching(true)
      try {
        const response = await fetch(`/api/products/search?q=${encodeURIComponent(searchQuery.trim())}`)
        const data = await response.json()

        if (data.success && data.data.products) {
          setSearchResults(data.data.products)
          setShowSearchResults(true)
        } else {
          setSearchResults([])
          setShowSearchResults(false)
        }
      } catch {
        // On error, keep showing loading state but show empty results
        setSearchResults([])
        setShowSearchResults(true)
      } finally {
        setIsSearching(false)
      }
    }, 300)

    return () => clearTimeout(timeoutId)
  }, [searchQuery])

  const handleProductClick = (product: Product & { _analysis?: { summary: string; recommendations: string[] } }) => {
    setScannedProduct(product)
    setAlternatives([]) // Search results don't have alternatives
    setAnalysisData(product._analysis || null)
    setShowSearchResults(false)
    setSearchQuery("")
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
      {/* Scanner Overlay */}
      {showScanner && (
        <BarcodeScanner
          onScan={handleScan}
          onClose={() => setShowScanner(false)}
          isLoading={isLoading}
        />
      )}

      {/* Scan Result Modal */}
      {scannedProduct && (
        <ScanResult
          product={scannedProduct ? { ...scannedProduct, _analysis: analysisData || undefined } : scannedProduct}
          alternatives={alternatives}
          onSave={handleSaveProduct}
          onClose={handleCloseResult}
          isSaved={scannedProduct ? savedItems.includes(scannedProduct.id) : false}
        />
      )}

      {/* Saved Items Toast */}
      {showSavedToast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-6 py-3 bg-green-600 text-white rounded-2xl shadow-lg flex items-center gap-2 animate-fade-in">
          <CheckCircle className="w-5 h-5" />
          <span className="font-semibold">Product saved!</span>
        </div>
      )}

      {/* Header */}
      <header className="safe-top-p">
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center">
                <Leaf className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold text-gray-900">ScanClean</span>
            </div>
            <button className="p-2 hover:bg-white/50 rounded-full transition-colors">
              <Menu className="w-6 h-6 text-gray-700" />
            </button>
          </div>
        </nav>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4">
            Scan Clean.{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-emerald-600">
              Eat Healthy.
            </span>
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Instantly identify additives, hidden sugars, and ultra-processed ingredients
            in your groceries. Make healthier choices in seconds.
          </p>
        </div>

        {/* Scanner Trigger */}
        <div className="flex flex-col items-center mb-12">
          <ScannerTrigger onClick={() => setShowScanner(true)} />

          {error && (
            <div className="mt-4 p-3 bg-red-100 text-red-700 rounded-xl text-sm animate-fade-in">
              {error}
            </div>
          )}
        </div>

        {/* Quick Search */}
        <div className="bg-white rounded-2xl shadow-lg p-4 mb-12 relative z-20">
          <div className="flex items-center gap-3">
            <Search className="w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search for a product..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 outline-none text-gray-900 placeholder:text-gray-400"
              autoFocus={false}
            />
            {searchQuery && (
              <button
                onClick={() => {
                  setSearchQuery("")
                  setSearchResults([])
                  setShowSearchResults(false)
                }}
                className="p-1 hover:bg-gray-100 rounded-full transition-colors"
              >
                <X className="w-4 h-4 text-gray-400" />
              </button>
            )}
            {/* Loading indicator - more visible */}
            {isSearching && (
              <div className="flex items-center gap-2 text-sm text-green-600">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span className="hidden sm:inline">Searching...</span>
              </div>
            )}
          </div>

          {/* Search Results Dropdown */}
          {showSearchResults && searchResults.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-xl border border-gray-100 max-h-96 overflow-y-auto">
              {searchResults.map((product) => (
                <button
                  key={product.id}
                  onClick={() => handleProductClick(product)}
                  className="w-full p-4 flex items-center gap-4 hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-0"
                >
                  {product.image_url ? (
                    <Image
                      src={product.image_url}
                      alt={product.name}
                      width={48}
                      height={48}
                      className="w-12 h-12 rounded-lg object-cover"
                    />
                  ) : (
                    <div className="w-12 h-12 bg-gradient-to-br from-green-100 to-emerald-200 rounded-lg flex items-center justify-center">
                      <Leaf className="w-6 h-6 text-green-600" />
                    </div>
                  )}
                  <div className="flex-1 text-left">
                    <p className="font-medium text-gray-900">{product.name}</p>
                    <p className="text-sm text-gray-500">{product.brand}</p>
                  </div>
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold ${
                    product.health_score >= 75 ? "bg-green-500" :
                    product.health_score >= 50 ? "bg-yellow-500" :
                    "bg-red-500"
                  }`}>
                    {Math.round(product.health_score)}
                  </div>
                </button>
              ))}
              <div className="p-3 text-center text-sm text-gray-500 border-t border-gray-100">
                Tap a product to see full analysis
              </div>
            </div>
          )}

          {showSearchResults && searchResults.length === 0 && searchQuery.length >= 3 && !isSearching && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-xl border border-gray-100 p-6 text-center">
              <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <Search className="w-6 h-6 text-gray-400" />
              </div>
              <p className="text-gray-600 font-medium">No products found for &quot;{searchQuery}&quot;</p>
              <p className="text-sm text-gray-500 mt-1">Try checking the barcode or a different search term</p>
            </div>
          )}

          {/* Loading Skeleton */}
          {isSearching && searchQuery.length >= 3 && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-xl border border-gray-100 p-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center gap-3 p-3 border-b border-gray-100 last:border-0">
                  <div className="w-12 h-12 bg-gray-100 rounded-lg animate-pulse" />
                  <div className="flex-1">
                    <div className="h-4 bg-gray-100 rounded w-3/4 mb-2 animate-pulse" />
                    <div className="h-3 bg-gray-100 rounded w-1/2 animate-pulse" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Features Grid */}
        <div className="grid sm:grid-cols-3 gap-6 mb-12">
          <div className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center mb-4">
              <Zap className="w-6 h-6 text-green-600" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">Instant Scan</h3>
            <p className="text-sm text-gray-600">
              Point your camera at any barcode to get instant health analysis
            </p>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center mb-4">
              <Shield className="w-6 h-6 text-amber-600" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">Additive Detection</h3>
            <p className="text-sm text-gray-600">
              AI-powered analysis flags artificial dyes, hidden sugars, and preservatives
            </p>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mb-4">
              <Sparkles className="w-6 h-6 text-purple-600" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">Better Alternatives</h3>
            <p className="text-sm text-gray-600">
              Get personalized recommendations for healthier product alternatives
            </p>
          </div>
        </div>

        {/* How It Works */}
        <div className="bg-white rounded-3xl shadow-lg p-8 mb-12">
          <h2 className="text-2xl font-bold text-gray-900 text-center mb-8">
            How It Works
          </h2>
          <div className="grid sm:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-10 h-10 bg-green-500 text-white rounded-full flex items-center justify-center mx-auto mb-4 font-bold">
                1
              </div>
              <h3 className="font-semibold mb-2">Scan</h3>
              <p className="text-sm text-gray-600">
                Point your camera at any product barcode
              </p>
            </div>
            <div className="text-center">
              <div className="w-10 h-10 bg-green-500 text-white rounded-full flex items-center justify-center mx-auto mb-4 font-bold">
                2
              </div>
              <h3 className="font-semibold mb-2">Analyze</h3>
              <p className="text-sm text-gray-600">
                Our AI analyzes ingredients for hidden additives
              </p>
            </div>
            <div className="text-center">
              <div className="w-10 h-10 bg-green-500 text-white rounded-full flex items-center justify-center mx-auto mb-4 font-bold">
                3
              </div>
              <h3 className="font-semibold mb-2">Choose</h3>
              <p className="text-sm text-gray-600">
                Get healthier alternatives and make informed choices
              </p>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Start Making Healthier Choices Today
          </h2>
          <p className="text-gray-600 mb-6">
            Join thousands of health-conscious shoppers who trust ScanClean
          </p>
          <ScannerTrigger onClick={() => setShowScanner(true)} />
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <p className="text-center text-sm text-gray-500">
            © 2026 ScanClean. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  )
}
