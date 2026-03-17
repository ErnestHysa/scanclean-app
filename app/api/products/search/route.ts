/**
 * Product Search API Route
 *
 * Search for products by name in the Open Food Facts database.
 */

import { NextRequest, NextResponse } from "next/server"
import { searchProductsByName, parseIngredients } from "@/lib/openfoodfacts"
import { analyzeIngredients } from "@/lib/openrouter"
import { Product } from "@/types"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const query = searchParams.get("q")
    const page = parseInt(searchParams.get("page") || "1")

    if (!query || query.length < 3) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "INVALID_QUERY",
            message: "Search query must be at least 3 characters",
          },
        },
        { status: 400 }
      )
    }

    const results = await searchProductsByName(query, page, 12)

    // Process products with ingredient analysis
    const products: Product[] = await Promise.all(
      results.products
        .filter(p => p.product?.product_name)
        .map(async (p) => {
          // Parse ingredients
          const ingredientsText =
            p.product.ingredients_text_en || p.product.ingredients_text || ""
          const ingredients = parseIngredients(ingredientsText)

          // Analyze ingredients for health score and flags
          let analysis = {
            score: p.product.nutrisense_score || 50,
            flags: [] as Array<{
              ingredient: string
              type: string
              severity: "mild" | "moderate" | "high" | "severe"
              description: string
            }>,
            summary: "",
            recommendations: [] as string[],
          }

          if (ingredients.length > 0) {
            try {
              analysis = await analyzeIngredients(
                ingredients,
                p.product.product_name || "Unknown Product"
              )
            } catch {
              // Fallback to default analysis
              analysis = {
                score: p.product.nutrisense_score || 50,
                flags: [],
                summary: "Unable to analyze ingredients.",
                recommendations: [],
              }
            }
          }

          return {
            id: p.code,
            barcode: p.code,
            name: p.product.product_name,
            brand: p.product.brands || "Unknown",
            image_url: p.product.image_url,
            ingredients,
            nutrition_info: {
              serving_size: p.product.serving_size || "100g",
              calories: p.product.nutriments?.["energy-kcal_100g"] || 0,
              protein: p.product.nutriments?.proteins_100g || 0,
              carbs: p.product.nutriments?.carbohydrates_100g || 0,
              fat: p.product.nutriments?.fat_100g || 0,
              fiber: p.product.nutriments?.fiber_100g || 0,
              sugar: p.product.nutriments?.sugars_100g || 0,
              sodium: p.product.nutriments?.sodium_100g || 0,
              saturated_fat: p.product.nutriments?.["saturated-fat_100g"] || 0,
            },
            health_score: analysis.score,
            flags: analysis.flags.map((flag, index) => ({
              type: flag.type as "artificial_dye" | "added_sugar" | "preservative" | "ultra_processed" | "allergen" | "concern" | "unknown",
              ingredient: flag.ingredient,
              severity: flag.severity,
              description: flag.description,
              position: index,
            })),
            categories: p.product.categories_tags || [],
            stores: [],
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            // Include analysis data for display
            _analysis: {
              summary: analysis.summary,
              recommendations: analysis.recommendations,
            },
          } as Product & { _analysis?: { summary: string; recommendations: string[] } }
        })
    )

    return NextResponse.json({
      success: true,
      data: {
        products,
        page: results.page,
        pages: results.pages,
        query,
      },
    })
  } catch (error) {
    console.error("Search API error:", error)
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "INTERNAL_ERROR",
          message: "An error occurred while searching.",
        },
      },
      { status: 500 }
    )
  }
}
