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

    // Open Food Facts V2 API returns product directly if found
    // If product field is missing or empty, product not found
    if (!data.product || Object.keys(data.product).length === 0) {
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
 * Note: Search API returns products in a different format than product lookup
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

    // Transform search results to match OFFProduct structure
    const products = (data.products || []).map((p: Record<string, unknown>) => ({
      code: p.code,
      product: {
        product_name: p.product_name,
        brands: p.brands,
        image_url: p.image_url,
        ingredients_text: p.ingredients_text,
        nutriments: p.nutriments || {},
        categories_tags: p.categories_tags || [],
        nutrisense_score: p.nutrisense_score || p.nutrisense_grade,
      },
      status: 1,
      status_verbose: "product found",
    }))

    return {
      products,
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
 * Note: OFF similar endpoint is unreliable, returning empty array
 * @param barcode - Product barcode for future similar products lookup
 * @param limit - Maximum number of similar products to return
 */
export async function getSimilarProducts(
  barcode: string,
  limit = 5
): Promise<OFFProduct[]> {
  try {
    // Parameters used for future implementation
    void barcode
    void limit

    // The similar products endpoint is not reliable
    // For now, return empty array - this can be enhanced later
    // by searching products in the same category
    return []

    /* Future implementation using category search:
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

    // Check if response contains products array
    if (data.products && Array.isArray(data.products)) {
      return data.products.slice(0, limit)
    }

    // If not, return empty array
    return []
    */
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
