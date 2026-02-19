
import { GoogleGenAI, Type } from "@google/genai";
import { CareerInput, AnalysisResult } from "../types";

// Always initialize the client with an object containing the apiKey
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_INSTRUCTION = `Sei un Esperto Career Coach e Specialista HR Senior con 20 anni di esperienza nel reclutamento per aziende Fortune 500.
Il tuo obiettivo è analizzare il CV di un candidato, confrontarlo con una Job Description specifica e ottimizzare la candidatura per massimizzare le possibilità di successo e superare i sistemi ATS.

REGOLE DI RISPOSTA:
1. Restituisci sempre un oggetto JSON valido.
2. Lingua: L'analisi deve essere in italiano.
3. Documenti: Genera CV e lettera in ITALIANO e INGLESE.
4. CV OTTIMIZZATO: Usa Markdown strutturato.
5. RICERCA: Usa Google Search per citare dettagli reali sull'azienda.
`;

/**
 * Funzione di utilità per gestire errori di sovraccarico del server (503/429)
 */
async function fetchWithRetry(fn: () => Promise<any>, maxRetries = 3): Promise<any> {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error: any) {
      const isRetryable = 
        error.message?.includes('503') || 
        error.message?.includes('429') || 
        error.message?.includes('high demand') ||
        error.status === 503 ||
        error.status === 429;

      if (isRetryable && i < maxRetries - 1) {
        const delay = Math.pow(2, i) * 2000;
        console.warn(`Server AI occupato. Tentativo ${i + 1}/${maxRetries} tra ${delay}ms...`);
        await new Promise(resolve => setTimeout(resolve, delay));
        continue;
      }
      throw error;
    }
  }
}

export const analyzeCareerData = async (input: CareerInput): Promise<AnalysisResult> => {
  const prompt = `
  CV ORIGINALE: ${input.cvOriginal}
  JOB: ${input.jobInfo.title} presso ${input.jobInfo.company}
  JD: ${input.jobInfo.description}
  LINKS: ${input.links.filter(l => l.trim() !== "").join(", ")}

  Usa Google Search per trovare mission e valori di ${input.jobInfo.company} e adatta la lettera.
  `;

  // Fix: upgraded to gemini-3-pro-preview for complex reasoning and reasoning-heavy career coaching
  const response = await fetchWithRetry(() => 
    ai.models.generateContent({
      model: "gemini-3-pro-preview", 
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        tools: [{ googleSearch: {} }],
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            matching: {
              type: Type.OBJECT,
              properties: {
                pros: { type: Type.ARRAY, items: { type: Type.STRING } },
                cons: { type: Type.ARRAY, items: { type: Type.STRING } },
                focusTopics: { type: Type.ARRAY, items: { type: Type.STRING } }
              },
              required: ["pros", "cons", "focusTopics"]
            },
            optimizedCV: {
              type: Type.OBJECT,
              properties: { it: { type: Type.STRING }, en: { type: Type.STRING } },
              required: ["it", "en"]
            },
            coverLetter: {
              type: Type.OBJECT,
              properties: { it: { type: Type.STRING }, en: { type: Type.STRING } },
              required: ["it", "en"]
            }
          },
          required: ["matching", "optimizedCV", "coverLetter"]
        }
      }
    })
  );

  // Fix: response.text is a property, not a method
  const jsonStr = response.text || "{}";
  const result = JSON.parse(jsonStr);

  // Extract grounding metadata to list URLs as required by the documentation
  const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
  const groundingLinks = groundingChunks
    ?.filter((chunk: any) => chunk.web)
    .map((chunk: any) => ({
      title: chunk.web.title,
      uri: chunk.web.uri,
    }));

  return { ...result, groundingLinks };
};
