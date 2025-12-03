import { GoogleGenAI, Type } from "@google/genai";
import { CharacterData } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const modelName = "gemini-2.5-flash";

export const fetchCharacterData = async (char: string): Promise<CharacterData> => {
  const prompt = `Provide detailed linguistic information for the specific Chinese character: "${char}". 
  Ensure the etymology is concise but educational. 
  Provide 3 common examples using this character.`;

  const response = await ai.models.generateContent({
    model: modelName,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          char: { type: Type.STRING },
          pinyin: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING } 
          },
          definition: { type: Type.STRING },
          radical: { type: Type.STRING },
          strokeCount: { type: Type.NUMBER },
          etymology: { type: Type.STRING },
          difficulty: { 
            type: Type.STRING, 
            enum: ['Elementary', 'Intermediate', 'Advanced'] 
          },
          examples: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                word: { type: Type.STRING },
                pinyin: { type: Type.STRING },
                meaning: { type: Type.STRING }
              }
            }
          }
        },
        required: ["char", "pinyin", "definition", "radical", "strokeCount", "etymology", "examples", "difficulty"]
      }
    }
  });

  const text = response.text;
  if (!text) {
    throw new Error("No data returned from Gemini");
  }

  return JSON.parse(text) as CharacterData;
};