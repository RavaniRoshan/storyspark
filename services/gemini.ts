import { GoogleGenAI, Type, Modality } from "@google/genai";
import { Story } from "../types";

const API_KEY = process.env.API_KEY || '';

// Initialize with safe fallback to avoid crashes if key is missing, though app logic handles this
const ai = new GoogleGenAI({ apiKey: API_KEY });

export const generateStoryFromPrompt = async (prompt: string): Promise<Story> => {
  const model = 'gemini-3-pro-preview';
  
  const systemInstruction = `
    You are a creative children's book author. 
    Create a short, engaging story suitable for kids aged 5-10 based on the user's prompt.
    The story should be 3 to 5 pages long.
    For each page, provide the story text and a detailed image generation prompt that describes the scene for an illustrator.
    The image prompt should be descriptive, colorful, and suitable for a children's book style (e.g., "A watercolor illustration of...").
  `;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          pages: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                text: { type: Type.STRING },
                imagePrompt: { type: Type.STRING },
              },
              required: ["text", "imagePrompt"]
            }
          }
        },
        required: ["title", "pages"]
      }
    }
  });

  if (!response.text) throw new Error("No text returned from Gemini");
  
  const data = JSON.parse(response.text);
  return {
    id: crypto.randomUUID(),
    title: data.title,
    pages: data.pages,
    createdAt: Date.now(),
  };
};

export const generateIllustration = async (prompt: string): Promise<string> => {
  const response = await ai.models.generateImages({
    model: 'imagen-4.0-generate-001',
    prompt: prompt,
    config: {
      numberOfImages: 1,
      outputMimeType: 'image/jpeg',
      aspectRatio: '1:1',
    },
  });

  const base64ImageBytes = response.generatedImages?.[0]?.image?.imageBytes;
  if (!base64ImageBytes) throw new Error("Failed to generate image");
  
  return `data:image/jpeg;base64,${base64ImageBytes}`;
};

export const generateSpeech = async (text: string): Promise<string> => {
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: 'Kore' }, // Friendly voice
        },
      },
    },
  });

  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (!base64Audio) throw new Error("Failed to generate speech");
  return base64Audio;
};

export const chatWithGemini = async (message: string, history: {role: string, parts: {text: string}[]}[]): Promise<string> => {
    const chat = ai.chats.create({
        model: 'gemini-3-pro-preview',
        history: history as any,
        config: {
            systemInstruction: "You are a helpful AI assistant for a children's storytelling app. Keep answers brief, encouraging, and safe for kids."
        }
    });

    const result = await chat.sendMessage({ message });
    return result.text || "I didn't catch that, can you say it again?";
}