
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

export const analyzeCareerData = async (input: CareerInput): Promise<AnalysisResult> => {
  const prompt = `
  DATI DI INPUT:
  1. CV ORIGINALE: ${input.cvOriginal}
  2. JOB INFO: Titolo: ${input.jobInfo.title}, Azienda: ${input.jobInfo.company}, Descrizione: ${input.jobInfo.description}
  3. FONTI E LINK AZIENDALI: ${input.links.join(", ")}

  Esegui FASE 1 (Analisi Matching), FASE 2 (Report Strutturato) e FASE 3 (Taylorizzazione Documenti).
  Usa Google Search per analizzare i link forniti e trovare dettagli rilevanti sull'azienda ${input.jobInfo.company}.
  `;

  const response = await ai.models.generateContent({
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
  });

  // Extract grounding metadata chunks if available to display URLs in the app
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
