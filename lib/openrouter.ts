/**
 * OpenRouter AI Client
 *
 * Handles ingredient analysis and product recommendations using OpenRouter API.
 */

import OpenAI from "openai"

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY!
const OPENROUTER_BASE_URL = "https://openrouter.ai/api/v1"

/**
 * Create OpenRouter client
 */
export function createOpenRouterClient() {
  return new OpenAI({
    apiKey: OPENROUTER_API_KEY,
    baseURL: OPENROUTER_BASE_URL,
    defaultHeaders: {
      "HTTP-Referer": process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
      "X-Title": "ScanClean - Healthy Grocery Scanner",
    },
  })
}

/**
 * Known additives and ingredients to flag
 */
export const KNOWN_ADDITIVES = {
  artificial_dyes: [
    "Red 40", "Red 3", "Yellow 5", "Yellow 6", "Blue 1", "Blue 2",
    "Green 3", "Citrus Red 2", "Allura Red", "Tartrazine",
    "Sunset Yellow", "Brilliant Blue", "Indigo Carmine",
    "E102", "E110", "E122", "E123", "E124", "E127", "E128", "E129", "E131", "E133", "E142", "E143"
  ],
  added_sugars: [
    "High Fructose Corn Syrup", "Corn Syrup", "Dextrose", "Maltodextrin",
    "Sucrose", "Glucose", "Fructose", "Maltose", "Invert Sugar",
    "Brown Rice Syrup", "Agave Nectar", "Cane Sugar", "Evaporated Cane Juice",
    "Fruit Juice Concentrate", "Honey", "Maple Syrup", "Molasses",
    "Barley Malt", "Beet Sugar", "Coconut Sugar", "Date Sugar"
  ],
  preservatives: [
    "BHA", "BHT", "TBHQ", "Sodium Benzoate", "Potassium Sorbate",
    "Calcium Propionate", "Sodium Nitrite", "Sodium Nitrate",
    "Sulfites", "Sulfur Dioxide", "Propyl Gallate",
    "E200", "E201", "E202", "E203", "E210", "E211", "E212", "E213",
    "E220", "E221", "E222", "E223", "E224", "E225", "E226", "E227", "E228",
    "E310", "E311", "E312", "E320", "E321", "E385"
  ],
  ultra_processed_indicators: [
    "Hydrogenated Oil", "Partially Hydrogenated Oil", "Mono and Diglycerides",
    "Polysorbate 80", "Polysorbate 60", "Carrageenan", "Xanthan Gum",
    "Guar Gum", "Cellulose Gum", "Maltodextrin", "High Fructose Corn Syrup",
    "Artificial Flavor", "Natural Flavor", "Yeast Extract", "Protein Isolate",
    "Textured Vegetable Protein", "Soy Protein Isolate", "Whey Protein Isolate"
  ]
}

/**
 * Analyze ingredients using AI
 */
export async function analyzeIngredients(
  ingredients: string[],
  productName: string
): Promise<{
  score: number
  flags: Array<{
    ingredient: string
    type: string
    severity: "mild" | "moderate" | "high" | "severe"
    description: string
  }>
  summary: string
  recommendations: string[]
}> {
  // Check if OpenRouter API key is available
  if (!OPENROUTER_API_KEY || OPENROUTER_API_KEY === "your_openrouter_api_key") {
    console.log("No OpenRouter API key, using rule-based analysis")
    return ruleBasedAnalysis(ingredients)
  }

  const client = createOpenRouterClient()

  const prompt = `You are a nutrition expert analyzing food ingredients for health-conscious consumers.

Product: ${productName}
Ingredients: ${ingredients.join(", ")}

Analyze these ingredients and provide:
1. A health score (0-100, where 100 is completely clean/additive-free)
2. Any concerning ingredients with severity levels (mild/moderate/high/severe)
3. A brief summary (1-2 sentences)
4. 2-3 specific recommendations

Focus on:
- Artificial dyes and colors
- Added sugars (including hidden forms)
- Preservatives
- Ultra-processed food indicators
- Common allergens

Respond in JSON format only:
{
  "score": number,
  "flags": [
    {
      "ingredient": string,
      "type": string,
      "severity": "mild" | "moderate" | "high" | "severe",
      "description": string
    }
  ],
  "summary": string,
  "recommendations": string[]
}`

  try {
    const response = await client.chat.completions.create({
      model: "openai/gpt-4o-mini", // Fast and cost-effective
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
      temperature: 0.3,
    })

    const content = response.choices[0]?.message?.content
    if (!content) {
      throw new Error("No response from AI")
    }

    return JSON.parse(content)
  } catch (error) {
    console.error("AI analysis failed:", error)

    // Fallback to rule-based analysis
    return ruleBasedAnalysis(ingredients)
  }
}

/**
 * Rule-based ingredient analysis (fallback)
 */
function ruleBasedAnalysis(ingredients: string[]) {
  const flags: Array<{
    ingredient: string
    type: string
    severity: "mild" | "moderate" | "high" | "severe"
    description: string
  }> = []

  let score = 100

  for (const ingredient of ingredients) {
    const upperIngredient = ingredient.toUpperCase()
    const originalIngredient = ingredient // Keep original for display

    // Direct sugar check (common form)
    if (upperIngredient === "SUGAR" || upperIngredient.includes("SUGAR")) {
      flags.push({
        ingredient: originalIngredient,
        type: "Added Sugar",
        severity: "moderate",
        description: `Added sugar contributes to blood sugar spikes and empty calories.`,
      })
      score -= 5
      continue
    }

    // Check for artificial dyes (including E-codes)
    for (const dye of KNOWN_ADDITIVES.artificial_dyes) {
      if (upperIngredient.includes(dye.toUpperCase()) ||
          upperIngredient.includes(dye.toUpperCase().replace("E", "E")) ||
          (dye.startsWith("E") && upperIngredient.includes(dye.toUpperCase()))) {
        flags.push({
          ingredient: originalIngredient,
          type: "Artificial Dye",
          severity: "high",
          description: `${dye} is an artificial food dye linked to hyperactivity in children and other health concerns.`,
        })
        score -= 15
        break
      }
    }

    // Check for added sugars
    for (const sugar of KNOWN_ADDITIVES.added_sugars) {
      if (upperIngredient.includes(sugar.toUpperCase())) {
        flags.push({
          ingredient: originalIngredient,
          type: "Added Sugar",
          severity: "moderate",
          description: `${sugar} is an added sugar that contributes to blood sugar spikes.`,
        })
        score -= 5
        break
      }
    }

    // Check for preservatives
    for (const preservative of KNOWN_ADDITIVES.preservatives) {
      if (upperIngredient.includes(preservative.toUpperCase())) {
        flags.push({
          ingredient: originalIngredient,
          type: "Preservative",
          severity: "moderate",
          description: `${preservative} is a preservative with potential health concerns at high levels.`,
        })
        score -= 8
        break
      }
    }

    // Check for ultra-processed indicators
    for (const upf of KNOWN_ADDITIVES.ultra_processed_indicators) {
      if (upperIngredient.includes(upf.toUpperCase())) {
        flags.push({
          ingredient: originalIngredient,
          type: "Ultra-Processed Indicator",
          severity: "mild",
          description: `${upf} is often found in ultra-processed foods.`,
        })
        score -= 3
        break
      }
    }

    // Check for phosphoric acid specifically
    if (upperIngredient.includes("PHOSPHORIC ACID")) {
      flags.push({
        ingredient: originalIngredient,
        type: "Acidulant",
        severity: "mild",
        description: "Phosphoric acid can affect bone health when consumed in excess.",
      })
      score -= 3
    }

    // Check for caffeine
    if (upperIngredient.includes("CAFFEINE")) {
      flags.push({
        ingredient: originalIngredient,
        type: "Stimulant",
        severity: "mild",
        description: "Caffeine is a stimulant that can affect sleep and anxiety levels.",
      })
      score -= 2
    }
  }

  return {
    score: Math.max(0, score),
    flags,
    summary: flags.length > 0
      ? `This product contains ${flags.length} ingredient(s) that may be concerning.`
      : "This product appears to have clean ingredients.",
    recommendations: flags.length > 0
      ? ["Consider alternatives with fewer additives.", "Check if similar products are available without artificial ingredients."]
      : ["This is a good choice! Continue buying this product."],
  }
}

/**
 * Generate product recommendations based on health score
 */
export async function getRecommendations(
  currentProduct: {
    name: string
    category: string
    health_score: number
  },
  alternatives: Array<{
    id: string
    name: string
    health_score: number
  }>
): Promise<{
  recommended: string[]
  reasons: Record<string, string>
}> {
  const client = createOpenRouterClient()

  const betterAlternatives = alternatives
    .filter(a => a.health_score > currentProduct.health_score)
    .sort((a, b) => b.health_score - a.health_score)
    .slice(0, 3)

  if (betterAlternatives.length === 0) {
    return {
      recommended: [],
      reasons: {},
    }
  }

  const prompt = `Current product: ${currentProduct.name} (Health Score: ${currentProduct.health_score}/100)

Better alternatives found:
${betterAlternatives.map(a => `- ${a.name} (${a.health_score}/100)`).join("\n")}

Provide brief reasons for each recommendation. Respond in JSON:
{
  "recommended": string[],
  "reasons": { "productName": "reason it's better" }
}`

  try {
    const response = await client.chat.completions.create({
      model: "openai/gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
    })

    const content = response.choices[0]?.message?.content
    return content ? JSON.parse(content) : {
      recommended: betterAlternatives.map(a => a.name),
      reasons: betterAlternatives.reduce((acc, a) => ({
        ...acc,
        [a.name]: `Higher health score (${a.health_score} vs ${currentProduct.health_score})`
      }), {})
    }
  } catch {
    return {
      recommended: betterAlternatives.map(a => a.name),
      reasons: betterAlternatives.reduce((acc, a) => ({
        ...acc,
        [a.name]: `Higher health score (${a.health_score} vs ${currentProduct.health_score})`
      }), {})
    }
  }
}
