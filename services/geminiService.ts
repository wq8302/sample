
import { GoogleGenAI, Type } from "@google/genai";

const getAIClient = () => {
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const generateDishDescription = async (dishName: string): Promise<string> => {
  const ai = getAIClient();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Generate a short, appetizing, one-sentence description for a restaurant dish named "${dishName}". Make it sound premium.`,
    });
    return response.text?.trim() || "Deliciously prepared by our master chefs.";
  } catch (error) {
    console.error("AI Description Error:", error);
    return "A chef-curated specialty.";
  }
};

export const getSmartRecommendations = async (cartItems: string[]): Promise<string[]> => {
  const ai = getAIClient();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Based on these items in the customer's cart: [${cartItems.join(', ')}], suggest 3 complementary dish categories or flavors (e.g., 'Something Spicy', 'Refreshing Drink').`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: { type: Type.STRING }
        }
      }
    });
    return JSON.parse(response.text || "[]");
  } catch (error) {
    return ["Chef's Specials", "Desserts", "Signature Drinks"];
  }
};
