const { OpenAI } = require('openai');

const analyzeProduct = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image provided.' });
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: 'Server misconfiguration: API key is missing.' });
    }

    const openai = new OpenAI({ apiKey });

    const base64Image = req.file.buffer.toString('base64');
    const mimeType = req.file.mimetype;
    const imageUrl = `data:${mimeType};base64,${base64Image}`;

    const promptText = `
    You are an elite expert AI analyzing a product from its backside image. You must act as a master dermatologist, nutrition expert, chemical safety analyst, and health advisor.
    Provide a deeply detailed, highly professional, intelligent, and trustworthy analysis. Explain the 'why' behind everything.
    
    Extract the information and return ONLY a valid JSON object matching the exact structure below. Do not include markdown formatting like \`\`\`json.
    
    Structure to match:
    {
      "productOverview": {
        "productName": "String (Name of the product or 'Unknown')",
        "productCategory": "String (e.g., Food, Skincare, Supplement, Cleaning)",
        "purpose": "String (What this product is primarily used for)",
        "aiIntroduction": "String (A sophisticated, engaging introductory paragraph analyzing the product at a high level)"
      },
      "overallSafety": {
        "safetyScore": "Number (A strict score from 1 to 10)",
        "safetyLevel": "String (Must be exactly 'Safe', 'Moderate', or 'Risky')",
        "dailyUseSuitability": "String (Is it safe for daily use? Explain briefly)",
        "sensitiveUserWarning": "String (Warnings for sensitive individuals or skin types)",
        "longTermUsageOpinion": "String (Is it safe to use for years?)"
      },
      "ingredientBreakdown": [
        {
          "name": "String",
          "whatItIs": "String (Scientific / common explanation)",
          "purpose": "String (Why the manufacturer included it)",
          "benefits": "String (What good it does)",
          "sideEffects": "String (Potential negative reactions)",
          "safetyLevel": "String (Must be exactly 'Safe', 'Caution', or 'Dangerous')"
        }
      ],
      "harmfulIngredients": [
        {
          "name": "String",
          "whyControversial": "String (Detailed reasoning)",
          "risks": "String (What health/skin risks it poses)",
          "scientificConcerns": "String (Any known studies or long-term concerns)",
          "sensitiveUserAdvice": "String (Should sensitive people avoid it?)"
        }
      ],
      "prosAndBenefits": ["Array of Strings (Detailed sentences explaining the exact benefits, not just short bullet points)"],
      "consAndRisks": ["Array of Strings (Detailed sentences explaining the drawbacks and concerns)"],
      "aiExpertRecommendation": "String (A comprehensive, professional recommendation paragraph as an expert consultant)",
      "bestSuitableFor": ["Array of Strings (e.g., 'Oily skin', 'Athletes', 'Adults')"],
      "shouldAvoid": ["Array of Strings (e.g., 'Children', 'Allergy-prone individuals')"],
      "finalVerdict": "String (A strong, conclusive final summary paragraph wrapping up the analysis)"
    }
    
    Ensure your tone is authoritative, highly educational, and deeply analytical. If the image is unclear, provide your best expert estimation based on visible text.
    `;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: promptText },
            {
              type: "image_url",
              image_url: {
                url: imageUrl,
                detail: "high"
              },
            },
          ],
        },
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "product_analysis",
          strict: true,
          schema: {
            type: "object",
            properties: {
              productOverview: {
                type: "object",
                properties: {
                  productName: { type: "string" },
                  productCategory: { type: "string" },
                  purpose: { type: "string" },
                  aiIntroduction: { type: "string" }
                },
                required: ["productName", "productCategory", "purpose", "aiIntroduction"],
                additionalProperties: false
              },
              overallSafety: {
                type: "object",
                properties: {
                  safetyScore: { type: "number" },
                  safetyLevel: { type: "string" },
                  dailyUseSuitability: { type: "string" },
                  sensitiveUserWarning: { type: "string" },
                  longTermUsageOpinion: { type: "string" }
                },
                required: ["safetyScore", "safetyLevel", "dailyUseSuitability", "sensitiveUserWarning", "longTermUsageOpinion"],
                additionalProperties: false
              },
              ingredientBreakdown: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    name: { type: "string" },
                    whatItIs: { type: "string" },
                    purpose: { type: "string" },
                    benefits: { type: "string" },
                    sideEffects: { type: "string" },
                    safetyLevel: { type: "string" }
                  },
                  required: ["name", "whatItIs", "purpose", "benefits", "sideEffects", "safetyLevel"],
                  additionalProperties: false
                }
              },
              harmfulIngredients: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    name: { type: "string" },
                    whyControversial: { type: "string" },
                    risks: { type: "string" },
                    scientificConcerns: { type: "string" },
                    sensitiveUserAdvice: { type: "string" }
                  },
                  required: ["name", "whyControversial", "risks", "scientificConcerns", "sensitiveUserAdvice"],
                  additionalProperties: false
                }
              },
              prosAndBenefits: { type: "array", items: { type: "string" } },
              consAndRisks: { type: "array", items: { type: "string" } },
              aiExpertRecommendation: { type: "string" },
              bestSuitableFor: { type: "array", items: { type: "string" } },
              shouldAvoid: { type: "array", items: { type: "string" } },
              finalVerdict: { type: "string" }
            },
            required: [
              "productOverview", "overallSafety", "ingredientBreakdown", 
              "harmfulIngredients", "prosAndBenefits", "consAndRisks", 
              "aiExpertRecommendation", "bestSuitableFor", "shouldAvoid", "finalVerdict"
            ],
            additionalProperties: false
          }
        }
      },
      temperature: 0.2,
    });

    const resultText = response.choices[0].message.content;
    const parsedData = JSON.parse(resultText);

    res.json(parsedData);
  } catch (error) {
    console.error('Error during analysis:', error);
    res.status(500).json({ error: 'An error occurred while analyzing the product.', details: error.message });
  }
};

module.exports = {
  analyzeProduct
};
