/**
 * ScanClean Type Definitions
 */

// =====================================================
// User & Authentication
// =====================================================

export interface User {
  id: string
  email: string
  full_name?: string
  avatar_url?: string
  dietary_preferences: DietaryPreferences
  created_at: string
  updated_at: string
}

export interface DietaryPreferences {
  avoid_additives: boolean
  avoid_added_sugars: boolean
  avoid_artificial_dyes: boolean
  avoid_ultra_processed: boolean
  allergens: string[]
  diet_types: DietType[]
}

export type DietType =
  | "omnivore"
  | "vegetarian"
  | "vegan"
  | "pescatarian"
  | "keto"
  | "paleo"
  | "gluten-free"
  | "dairy-free"

// =====================================================
// Products & Scanning
// =====================================================

export interface Product {
  id: string
  barcode: string
  name: string
  brand: string
  image_url?: string
  ingredients: string[]
  nutrition_info: NutritionInfo
  health_score: number
  flags: IngredientFlag[]
  categories: string[]
  stores: ProductStore[]
  created_at: string
  updated_at: string
}

export interface NutritionInfo {
  serving_size: string
  calories: number
  protein: number
  carbs: number
  fat: number
  fiber: number
  sugar: number
  sodium: number
  saturated_fat: number
}

export interface IngredientFlag {
  type: FlagType
  ingredient: string
  severity: Severity
  description: string
  position: number
}

export type FlagType =
  | "artificial_dye"
  | "added_sugar"
  | "preservative"
  | "ultra_processed"
  | "allergen"
  | "concern"
  | "unknown"

export type Severity = "mild" | "moderate" | "high" | "severe"

export interface ProductStore {
  store_id: string
  store_name: string
  price: number
  available: boolean
  aisle?: string
  updated_at: string
}

// =====================================================
// Scans
// =====================================================

export interface Scan {
  id: string
  user_id: string
  product_id: string
  barcode: string
  scanned_at: string
  saved: boolean
  notes?: string
}

export interface ScanResult {
  product: Product | null
  alternatives: Product[]
  error?: string
}

// =====================================================
// Subscriptions
// =====================================================

export interface Subscription {
  id: string
  user_id: string
  plan: SubscriptionPlan
  status: SubscriptionStatus
  current_period_start: string
  current_period_end: string
  cancel_at_period_end: boolean
  lemon_squeezy_id?: string
}

export type SubscriptionPlan = "monthly" | "yearly"
export type SubscriptionStatus =
  | "active"
  | "past_due"
  | "canceled"
  | "unpaid"
  | "trialing"

export interface SubscriptionPricing {
  monthly: {
    price: number
    interval: "month"
  }
  yearly: {
    price: number
    interval: "year"
    savings: number
  }
}

// =====================================================
// API Responses
// =====================================================

export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: {
    code: string
    message: string
  }
  metadata?: {
    timestamp: string
    request_id: string
  }
}

// =====================================================
// Open Food Facts API
// =====================================================

export interface OFFProduct {
  code: string
  product: {
    product_name: string
    brands: string
    image_url: string
    ingredients_text: string
    ingredients_tags: string[]
    nutriments: {
      "energy-kcal_100g": number
      proteins_100g: number
      carbohydrates_100g: number
      fat_100g: number
      fiber_100g: number
      sugars_100g: number
      sodium_100g: number
      "saturated-fat_100g": number
    }
    categories_tags: string[]
    nutrisense_score?: number
    nova_group?: number
  }
}

// =====================================================
// AI Analysis
// =====================================================

export interface IngredientAnalysis {
  overall_score: number
  flags: IngredientFlag[]
  summary: string
  recommendations: string[]
  ultra_processed_indicators: string[]
  hidden_sugars: string[]
}

// =====================================================
// Shopping List
// =====================================================

export interface ShoppingList {
  id: string
  user_id: string
  name: string
  items: ShoppingListItem[]
  created_at: string
  updated_at: string
}

export interface ShoppingListItem {
  id: string
  product_id?: string
  name: string
  quantity: number
  completed: boolean
  notes?: string
  product?: Product
}

// =====================================================
// Store Data
// =====================================================

export interface Store {
  id: string
  name: string
  chain: string
  address?: string
  latitude?: number
  longitude?: number
  has_barcode_lookup: boolean
}
