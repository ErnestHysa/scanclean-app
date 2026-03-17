/**
 * Open Food Facts API Client
 *
 * Fetches product data from the Open Food Facts database.
 * https://world.openfoodfacts.org/
 */

const OFF_API_URL = "https://world.openfoodfacts.org"
const OFF_API_V2_URL = "https://world.openfoodfacts.net/api/v2"

export interface OFFProduct {
  code: string
  product: {
    product_name: string
    product_name_en?: string
    brands: string
    image_url: string
    image_front_url?: string
    ingredients_text: string
    ingredients_text_en?: string
    ingredients_tags: string[]
    nutriments: {
      "energy-kcal_100g": number
      proteins_100g: number
      carbohydrates_100g: number
      fat_100g: number
      fiber_100g?: number
      sugars_100g: number
      sodium_100g: number
      "saturated-fat_100g": number
      salt_100g?: number
    }
    categories_tags: string[]
    categories: string
    nutrisense_score?: number
    nutrisense_grade?: string
    nova_group?: number
    ecoscore_score?: number
    quantity?: string
    serving_size?: string
  }
  status: number
  status_verbose: string
}

/**
 * Fetch product by barcode
 */
export async function getProductByBarcode(
  barcode: string
): Promise<OFFProduct | null> {
  try {
    // Try V2 API first
    const response = await fetch(
      `${OFF_API_V2_URL}/product/${barcode}?fields=code,product_name,product_name_en,brands,image_url,image_front_url,ingredients_text,ingredients_text_en,ingredients_tags,nutriments,categories_tags,categories,nutrisense_score,nutrisense_grade,nova_group,ecoscore_score,quantity,serving_size`,
      {
        headers: {
          "User-Agent": "ScanClean - GitHub - https://github.com/scanclean",
        },
        // Cache for 1 hour
        next: { revalidate: 3600 },
      }
    )

    if (!response.ok) {
      return null
    }

    const data = await response.json()

    if (data.status === 0) {
      return null
    }

    return data
  } catch (error) {
    console.error("OFF API error:", error)
    return null
  }
}

/**
 * Search products by name
 */
export async function searchProductsByName(
  query: string,
  page = 1,
  pageSize = 24
): Promise<{ products: OFFProduct[]; page: number; pages: number }> {
  try {
    const searchParams = new URLSearchParams({
      search_terms: query,
      search_simple: "1",
      action: "process",
      page: page.toString(),
      page_size: pageSize.toString(),
      json: "1",
      fields: [
        "code",
        "product_name",
        "brands",
        "image_url",
        "ingredients_text",
        "nutriments",
        "categories_tags",
        "nutrisense_score",
      ].join(","),
    })

    const response = await fetch(
      `${OFF_API_URL}/cgi/search.pl?${searchParams}`,
      {
        headers: {
          "User-Agent": "ScanClean - GitHub",
        },
      }
    )

    if (!response.ok) {
      return { products: [], page: 1, pages: 1 }
    }

    const data = await response.json()

    return {
      products: data.products || [],
      page: data.page || 1,
      pages: data.pages || 1,
    }
  } catch (error) {
    console.error("OFF search error:", error)
    return { products: [], page: 1, pages: 1 }
  }
}

/**
 * Get similar products (same category)
 */
export async function getSimilarProducts(
  barcode: string,
  limit = 5
): Promise<OFFProduct[]> {
  try {
    const response = await fetch(
      `${OFF_API_V2_URL}/product/${barcode}/similar`,
      {
        headers: {
          "User-Agent": "ScanClean - GitHub",
        },
        next: { revalidate: 3600 },
      }
    )

    if (!response.ok) {
      return []
    }

    const data = await response.json()
    return (data.products || []).slice(0, limit)
  } catch (error) {
    console.error("OFF similar products error:", error)
    return []
  }
}

/**
 * Parse ingredients from OFF format
 */
export function parseIngredients(
  ingredientsText: string
): string[] {
  if (!ingredientsText) return []

  // Split by common separators
  const separators = [",", ";", "\\.", "\\(", "\\)", "\\[", "\\]"]
  const regex = new RegExp(separators.join("|"), "g")

  const ingredients = ingredientsText
    .split(regex)
    .map(i => i.trim().toLowerCase())
    .filter(i => i.length > 2)

  return [...new Set(ingredients)] // Remove duplicates
}

/**
 * Extract category from OFF tags
 */
export function extractCategory(categoriesTags: string[]): string {
  if (!categoriesTags || categoriesTags.length === 0) {
    return "unknown"
  }

  // Remove the "en:" or "fr:" prefixes
  const cleanedTags = categoriesTags.map(tag =>
    tag.replace(/^(en|fr|es|de):/, "")
  )

  // Prefer specific categories
  const preferredCategories = [
    "beverages",
    "dairies",
    "cheeses",
    "meats",
    "fishes",
    "fruits",
    "vegetables",
    "cereals",
    "breads",
    "snacks",
    "sweeteners",
    "condiments",
    "dishes",
  ]

  for (const preferred of preferredCategories) {
    const found = cleanedTags.find(tag =>
      tag.toLowerCase().includes(preferred)
    )
    if (found) return found
  }

  return cleanedTags[0] || "unknown"
}
