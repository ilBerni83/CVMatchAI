
import { GoogleGenAI, Type } from "@google/genai";
import { CareerInput, AnalysisResult } from "../types";

const SYSTEM_INSTRUCTION = `Sei un Esperto Career Coach e Specialista HR Senior con 20 anni di esperienza nel reclutamento Fortune 500.
Il tuo obiettivo è analizzare il CV, confrontarlo con la Job Description e ottimizzare la candidatura per superare i sistemi ATS.

REGOLE DI RISPOSTA:
1. Restituisci esclusivamente un oggetto JSON valido.
2. Analisi (pros, cons, focusTopics) in italiano.
3. Documenti (optimizedCV, coverLetter) generati sia in 'it' che in 'en'.
4. Usa Markdown per il CV ottimizzato.
5. Ricerca: usa Google Search per citare dettagli specifici dell'azienda.`;

async function fetchWithRetry(fn: () => Promise<any>, maxRetries = 3): Promise<any> {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error: any) {
      const isRetryable = error.message?.includes('503') || error.message?.includes('429');
      if (isRetryable && i < maxRetries - 1) {
        const delay = Math.pow(2, i) * 1500;
        await new Promise(r => setTimeout(r, delay));
        continue;
      }
      throw error;
    }
  }
}

export const analyzeCareerData = async (input: CareerInput): Promise<AnalysisResult> => {
  // Inizializzazione istantanea per usare l'API_KEY più aggiornata
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `
  INPUT CANDIDATO:
  CV: ${input.cvOriginal}
  AZIENDA: ${input.jobInfo.company}
  RUOLO: ${input.jobInfo.title}
  DESCRIZIONE: ${input.jobInfo.description}
  LINKS: ${input.links.join(", ")}
  `;

  const response = await fetchWithRetry(() => 
    ai.models.generateContent({
      model: "gemini-3-flash-preview",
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

  const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
  const groundingLinks = groundingChunks
    ?.filter((chunk: any) => chunk.web)
    .map((chunk: any) => ({
      title: chunk.web.title,
      uri: chunk.web.uri,
    }));

  const result = JSON.parse(response.text || "{}");
  return { ...result, groundingLinks };
};
