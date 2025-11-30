import { GoogleGenAI } from "@google/genai";
import { UploadedImage } from "../types";

// Using Nano Banana model alias as requested
const MODEL_NAME = "gemini-2.5-flash-image";

const fileToPart = async (file: File) => {
  return new Promise<{ inlineData: { data: string; mimeType: string } }>((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = (reader.result as string).split(',')[1];
      resolve({
        inlineData: {
          data: base64String,
          mimeType: file.type,
        },
      });
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

export const generateCinematicScene = async (
  prompt: string,
  images: UploadedImage[],
  count: number = 1
): Promise<string[]> => {
  if (!process.env.API_KEY) {
    throw new Error("API_KEY is missing in environment variables.");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const generatedImages: string[] = [];

  // Prepare image parts
  // We process images in order: Characters, then Location, then Style
  // This helps the model understand context if we implicitly order them,
  // but explicitly we just pass them all as multimodal inputs.
  const imageParts = await Promise.all(images.map(img => fileToPart(img.file)));

  // Gemini 2.5 Flash Image generates one output per request primarily.
  // We will loop to generate 'count' number of images.
  // To avoid hitting rate limits instantly, we run them sequentially or in small batches.
  // For better UX, we'll try parallel but handle errors if they occur.
  
  const requests = Array.from({ length: count }).map(async () => {
    try {
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: {
          parts: [
            ...imageParts,
            { text: prompt }
          ]
        },
      });

      // The response structure for images in Gemini 2.5 Flash Image (Nano Banana)
      // usually comes as inlineData in the parts of the candidates.
      const candidates = response.candidates;
      if (!candidates || candidates.length === 0) return null;

      const parts = candidates[0].content.parts;
      const imagePart = parts.find(p => p.inlineData);

      if (imagePart && imagePart.inlineData) {
        return `data:${imagePart.inlineData.mimeType};base64,${imagePart.inlineData.data}`;
      }
      return null;
    } catch (error) {
      console.error("Generation error:", error);
      return null;
    }
  });

  const results = await Promise.all(requests);
  
  // Filter out failed requests
  results.forEach(res => {
    if (res) generatedImages.push(res);
  });

  if (generatedImages.length === 0) {
     throw new Error("Failed to generate images. Please try again.");
  }

  return generatedImages;
};
