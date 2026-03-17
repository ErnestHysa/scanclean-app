/**
 * Scan API Route
 *
 * Handles barcode scanning requests:
 * 1. Fetches product from Open Food Facts
 * 2. Analyzes ingredients with AI
 * 3. Returns complete product data with health score
 */

import { NextRequest, NextResponse } from "next/server"
import { getProductByBarcode, getSimilarProducts, parseIngredients } from "@/lib/openfoodfacts"
import { analyzeIngredients } from "@/lib/openrouter"
import { Product, IngredientFlag, FlagType } from "@/types"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const barcode = searchParams.get("barcode")

    if (!barcode) {
      return NextResponse.json(
        { success: false, error: { code: "MISSING_BARCODE", message: "Barcode is required" } },
        { status: 400 }
      )
    }

    // Validate barcode format (UPC-A, UPC-E, EAN-8, EAN-13)
    if (!/^\d{8,13}$/.test(barcode)) {
      return NextResponse.json(
        { success: false, error: { code: "INVALID_BARCODE", message: "Invalid barcode format" } },
        { status: 400 }
      )
    }

    // Step 1: Fetch from Open Food Facts
    const offProduct = await getProductByBarcode(barcode)

    if (!offProduct) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "PRODUCT_NOT_FOUND",
            message: "Product not found in database. Try again or enter manually.",
          },
        },
        { status: 404 }
      )
    }

    // Step 2: Parse ingredients
    const ingredientsText =
      offProduct.product.ingredients_text_en || offProduct.product.ingredients_text || ""
    const ingredients = parseIngredients(ingredientsText)

    // Step 3: Analyze with AI (if ingredients exist)
    let analysis: {
      score: number
      flags: Array<{
        ingredient: string
        type: string
        severity: "mild" | "moderate" | "high" | "severe"
        description: string
      }>
      summary: string
      recommendations: string[]
    }

    if (ingredients.length > 0) {
      try {
        analysis = await analyzeIngredients(
          ingredients,
          offProduct.product.product_name || "Unknown Product"
        )
      } catch (analysisError) {
        console.error("Analysis error:", analysisError)
        // Use fallback analysis
        analysis = {
          score: 50,
          flags: [],
          summary: "Unable to analyze ingredients.",
          recommendations: [],
        }
      }
    } else {
      analysis = {
        score: 50,
        flags: [],
        summary: "No ingredient information available.",
        recommendations: [],
      }
    }

    // Step 4: Get similar products for recommendations
    const similarProducts = await getSimilarProducts(barcode, 5)

    // Step 5: Build product object
    const product: Product = {
      id: barcode,
      barcode,
      name: offProduct.product.product_name || "Unknown Product",
      brand: offProduct.product.brands || "Unknown Brand",
      image_url: offProduct.product.image_url || offProduct.product.image_front_url,
      ingredients,
      nutrition_info: {
        serving_size: offProduct.product.serving_size || "100g",
        calories: offProduct.product.nutriments?.["energy-kcal_100g"] || 0,
        protein: offProduct.product.nutriments?.proteins_100g || 0,
        carbs: offProduct.product.nutriments?.carbohydrates_100g || 0,
        fat: offProduct.product.nutriments?.fat_100g || 0,
        fiber: offProduct.product.nutriments?.fiber_100g || 0,
        sugar: offProduct.product.nutriments?.sugars_100g || 0,
        sodium: offProduct.product.nutriments?.sodium_100g || 0,
        saturated_fat: offProduct.product.nutriments?.["saturated-fat_100g"] || 0,
      },
      health_score: analysis.score,
      flags: analysis.flags.map<IngredientFlag>((flag, index) => ({
        type: flag.type as FlagType,
        ingredient: flag.ingredient,
        severity: flag.severity,
        description: flag.description,
        position: index,
      })),
      categories: offProduct.product.categories_tags || [],
      stores: [], // TODO: Integrate store APIs
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }

    // Step 6: Build alternatives from similar products
    const alternatives = similarProducts
      .filter(p => p.product?.product_name)
      .map<Product>(p => ({
        id: p.code,
        barcode: p.code,
        name: p.product.product_name,
        brand: p.product.brands || "Unknown",
        image_url: p.product.image_url,
        ingredients: parseIngredients(
          p.product.ingredients_text_en || p.product.ingredients_text || ""
        ),
        nutrition_info: {
          serving_size: "100g",
          calories: p.product.nutriments?.["energy-kcal_100g"] || 0,
          protein: p.product.nutriments?.proteins_100g || 0,
          carbs: p.product.nutriments?.carbohydrates_100g || 0,
          fat: p.product.nutriments?.fat_100g || 0,
          fiber: 0,
          sugar: p.product.nutriments?.sugars_100g || 0,
          sodium: p.product.nutriments?.sodium_100g || 0,
          saturated_fat: p.product.nutriments?.["saturated-fat_100g"] || 0,
        },
        health_score: p.product.nutrisense_score || 50,
        flags: [],
        categories: p.product.categories_tags || [],
        stores: [],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }))
      .filter(a => a.health_score > product.health_score)
      .slice(0, 3)

    return NextResponse.json({
      success: true,
      data: {
        product,
        alternatives,
        analysis: {
          summary: analysis.summary,
          recommendations: analysis.recommendations,
        },
      },
    })
  } catch (error) {
    console.error("Scan API error:", error)
    // Log more details for debugging
    if (error instanceof Error) {
      console.error("Error message:", error.message)
      console.error("Error stack:", error.stack)
    }
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "INTERNAL_ERROR",
          message: "An error occurred while scanning the product.",
        },
      },
      { status: 500 }
    )
  }
}
