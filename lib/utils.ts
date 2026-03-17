import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"
import type { IngredientFlag } from "@/types"

/**
 * Merge Tailwind CSS classes with proper precedence
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Format a date to a readable string
 */
export function formatDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(d)
}

/**
 * Format a number as currency (USD)
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount)
}

/**
 * Calculate health score (0-100) based on ingredient analysis
 */
export function calculateHealthScore(flags: IngredientFlag[]): number {
  if (flags.length === 0) return 100

  let score = 100

  for (const flag of flags) {
    switch (flag.severity) {
      case "severe":
        score -= 25
        break
      case "high":
        score -= 15
        break
      case "moderate":
        score -= 8
        break
      case "mild":
        score -= 3
        break
    }
  }

  return Math.max(0, score)
}

/**
 * Get health grade from score
 */
export function getHealthGrade(score: number): {
  grade: string
  color: string
  label: string
} {
  if (score >= 90) {
    return { grade: "A", color: "text-green-500", label: "Excellent" }
  }
  if (score >= 75) {
    return { grade: "B", color: "text-green-400", label: "Good" }
  }
  if (score >= 60) {
    return { grade: "C", color: "text-yellow-500", label: "Moderate" }
  }
  if (score >= 40) {
    return { grade: "D", color: "text-orange-500", label: "Poor" }
  }
  return { grade: "F", color: "text-red-500", label: "Avoid" }
}

/**
 * Truncate text with ellipsis
 */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text
  return text.slice(0, maxLength) + "..."
}
