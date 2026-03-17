"use client"

/**
 * Scan Result Component
 *
 * Displays the product analysis after scanning a barcode.
 */

import Image from "next/image"
import { Product } from "@/types"
import { AlertTriangle, CheckCircle, Leaf, ShoppingBag, X } from "lucide-react"
import { getHealthGrade, formatCurrency } from "@/lib/utils"

interface ScanResultProps {
  product: Product
  onSave?: () => void
  onClose?: () => void
  onViewAlternatives?: () => void
}

export function ScanResult({
  product,
  onSave,
  onClose,
  onViewAlternatives,
}: ScanResultProps) {
  const healthGrade = getHealthGrade(product.health_score)
  const severeFlags = product.flags.filter(f => f.severity === "severe" || f.severity === "high")
  const moderateFlags = product.flags.filter(f => f.severity === "moderate")
  const mildFlags = product.flags.filter(f => f.severity === "mild")

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-sm">
      <div className="min-h-screen flex items-start justify-center p-4">
        <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="relative">
            {/* Product Image */}
            {product.image_url ? (
              <Image
                src={product.image_url}
                alt={product.name}
                width={512}
                height={192}
                className="w-full h-48 object-cover"
              />
            ) : (
              <div className="w-full h-48 bg-gradient-to-br from-green-100 to-emerald-200 flex items-center justify-center">
                <ShoppingBag className="w-16 h-16 text-green-600" />
              </div>
            )}

            {/* Health Score Badge */}
            <div className="absolute top-4 right-4">
              <div
                className={`w-16 h-16 rounded-full flex items-center justify-center shadow-lg ${healthGrade.color.replace(
                  "text-",
                  "bg-"
                )} bg-opacity-90 backdrop-blur-sm`}
              >
                <span className={`text-2xl font-bold ${healthGrade.color}`}>
                  {healthGrade.grade}
                </span>
              </div>
            </div>

            {/* Close Button */}
            {onClose && (
              <button
                onClick={onClose}
                className="absolute top-4 left-4 p-2 bg-white/90 backdrop-blur-sm rounded-full shadow-lg hover:bg-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>

          {/* Content */}
          <div className="p-6 space-y-6">
            {/* Product Info */}
            <div>
              <p className="text-sm text-gray-500">{product.brand}</p>
              <h2 className="text-2xl font-bold text-gray-900">{product.name}</h2>
            </div>

            {/* Health Score Bar */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-gray-700">Health Score</span>
                <span className="text-lg font-bold text-gray-900">
                  {product.health_score}/100
                </span>
              </div>
              <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-500 ${
                    product.health_score >= 75
                      ? "bg-green-500"
                      : product.health_score >= 50
                        ? "bg-yellow-500"
                        : "bg-red-500"
                  }`}
                  style={{ width: `${product.health_score}%` }}
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">{healthGrade.label}</p>
            </div>

            {/* Flags Section */}
            {product.flags.length > 0 && (
              <div className="space-y-3">
                <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-orange-500" />
                  Ingredients to Note
                  <span className="text-sm font-normal text-gray-500">
                    ({product.flags.length})
                  </span>
                </h3>

                <div className="space-y-2">
                  {/* Severe/High */}
                  {severeFlags.length > 0 && (
                    <div className="p-3 bg-red-50 border border-red-200 rounded-xl">
                      {severeFlags.map((flag, i) => (
                        <div key={i} className="text-sm">
                          <span className="font-semibold text-red-900">
                            {flag.ingredient}
                          </span>
                          <span className="text-red-700 ml-2">• {flag.type}</span>
                          <p className="text-red-600 text-xs mt-1">{flag.description}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Moderate */}
                  {moderateFlags.length > 0 && (
                    <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-xl">
                      {moderateFlags.map((flag, i) => (
                        <div key={i} className="text-sm">
                          <span className="font-semibold text-yellow-900">
                            {flag.ingredient}
                          </span>
                          <span className="text-yellow-700 ml-2">• {flag.type}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Mild */}
                  {mildFlags.length > 0 && (
                    <div className="p-3 bg-orange-50 border border-orange-200 rounded-xl">
                      {mildFlags.map((flag, i) => (
                        <div key={i} className="text-sm">
                          <span className="font-semibold text-orange-900">
                            {flag.ingredient}
                          </span>
                          <span className="text-orange-700 ml-2">• {flag.type}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Clean Product Message */}
            {product.flags.length === 0 && product.health_score >= 90 && (
              <div className="p-4 bg-green-50 border border-green-200 rounded-xl flex items-center gap-3">
                <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-green-900">Great Choice!</p>
                  <p className="text-sm text-green-700">
                    This product has clean ingredients with no concerning additives.
                  </p>
                </div>
              </div>
            )}

            {/* Ingredients List */}
            {product.ingredients.length > 0 && (
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Ingredients</h3>
                <p className="text-sm text-gray-600 line-clamp-3">
                  {product.ingredients.join(", ")}
                </p>
              </div>
            )}

            {/* Store Pricing */}
            {product.stores.length > 0 && (
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Available At</h3>
                <div className="grid grid-cols-2 gap-2">
                  {product.stores.slice(0, 4).map(store => (
                    <div
                      key={store.store_id}
                      className="p-3 bg-gray-50 rounded-xl flex justify-between items-center"
                    >
                      <span className="text-sm font-medium">{store.store_name}</span>
                      <span className="text-sm font-bold">
                        {formatCurrency(store.price)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-3">
              {onSave && (
                <button
                  onClick={onSave}
                  className="flex-1 py-3 bg-gray-100 text-gray-900 rounded-xl font-semibold hover:bg-gray-200 transition-colors"
                >
                  Save
                </button>
              )}
              {onViewAlternatives && (
                <button
                  onClick={onViewAlternatives}
                  className="flex-1 py-3 bg-green-500 text-white rounded-xl font-semibold hover:bg-green-600 transition-colors flex items-center justify-center gap-2"
                >
                  <Leaf className="w-5 h-5" />
                  View Alternatives
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
