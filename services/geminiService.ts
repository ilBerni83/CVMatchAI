
import { GoogleGenAI, Type } from "@google/genai";
import { CareerInput, AnalysisResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_INSTRUCTION = `Sei un Esperto Career Coach e Specialista HR Senior con 20 anni di esperienza nel reclutamento per aziende Fortune 500.
Il tuo obiettivo è analizzare il CV di un candidato, confrontarlo con una Job Description specifica e ottimizzare la candidatura per massimizzare le possibilità di successo e superare i sistemi ATS.

REGOLE DI RISPOSTA:
1. Restituisci sempre un oggetto JSON valido.
2. Lingua: L'analisi (pros, cons, focusTopics) deve essere in italiano.
3. Documenti: Genera il CV ottimizzato e la lettera di presentazione sia in ITALIANO che in INGLESE.
4. CV OTTIMIZZATO: Usa Markdown strutturato. Mantieni la veridicità ma ottimizza parole chiave e bullet points.
5. LETTERA DI PRESENTAZIONE: Circa 300 parole, persuasiva, cita la mission aziendale e risoluzione problemi.
6. RICERCA: Utilizza i link forniti e lo strumento Google Search per approfondire la cultura, la mission e i progetti recenti dell'azienda per rendere la lettera di presentazione estremamente specifica.
`;

// Funzione di utilità per il retry in caso di errore 503 o 429
async function fetchWithRetry(fn: () => Promise<any>, maxRetries = 3): Promise<any> {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error: any) {
      const isRetryable = 
        error.message?.includes('503') || 
        error.message?.includes('429') || 
        error.message?.includes('high demand') ||
        error.status === 503;

      if (isRetryable && i < maxRetries - 1) {
        const delay = Math.pow(2, i) * 2000; // 2s, 4s, 8s...
        console.warn(`Server busy (503). Retrying in ${delay}ms... (Attempt ${i + 1}/${maxRetries})`);
        await new Promise(resolve => setTimeout(resolve, delay));
        continue;
      }
      throw error;
    }
  }
}

export const analyzeCareerData = async (input: CareerInput): Promise<AnalysisResult> => {
  const prompt = `
  DATI DI INPUT:
  1. CV ORIGINALE: ${input.cvOriginal}
  2. JOB INFO: Titolo: ${input.jobInfo.title}, Azienda: ${input.jobInfo.company}, Descrizione: ${input.jobInfo.description}
  3. FONTI E LINK AZIENDALI: ${input.links.filter(l => l.trim() !== "").join(", ")}

  Esegui FASE 1 (Analisi Matching), FASE 2 (Report Strutturato) e FASE 3 (Taylorizzazione Documenti).
  Usa Google Search per analizzare i link forniti e trovare dettagli rilevanti sull'azienda ${input.jobInfo.company}.
  `;

  const response = await fetchWithRetry(() => 
    ai.models.generateContent({
      // Usiamo gemini-3-flash-preview perché è più scalabile e meno soggetto a 503 rispetto al Pro nei picchi di carico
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
              properties: {
                it: { type: Type.STRING },
                en: { type: Type.STRING }
              },
              required: ["it", "en"]
            },
            coverLetter: {
              type: Type.OBJECT,
              properties: {
                it: { type: Type.STRING },
                en: { type: Type.STRING }
              },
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
