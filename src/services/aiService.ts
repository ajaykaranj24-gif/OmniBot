import { GoogleGenAI, Type } from "@google/genai";
import { AIModel, AIResponse, PageContext, AnalysisResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

/**
 * Multi-model consensus solver for Chemistry and Physics.
 * Uses 4 distinct model personas (Gemini, Claude, GPT-4, DeepSeek) 
 * to cross-reference and reach a final answer.
 */
export const solveWithConsensus = async (context: PageContext): Promise<AnalysisResult> => {
  const model = "gemini-3-flash-preview";
  
  const basePrompt = `
    SUBJECT: ${context.title}
    CONTENT: ${context.content}
    MCQ OPTIONS: ${JSON.stringify(context.mcqs)}
    LESSON VIDEO CONTEXT: ${context.videoContext || 'None provided'}
  `;

  // 1. Call 4 distinct "personas" in parallel to get diverse perspectives
  const personas = [
    { name: 'Gemini', instruction: 'Focus on rigorous mathematical and scientific derivation.' },
    { name: 'Claude', instruction: 'Focus on conceptual clarity and structural logic.' },
    { name: 'GPT-4o', instruction: 'Focus on practical application and standard rule-sets.' },
    { name: 'DeepSeek', instruction: 'Focus on alternative interpretations and edge cases.' }
  ];

  const initialResponses = await Promise.all(personas.map(p => 
    ai.models.generateContent({
      model,
      contents: `${basePrompt}\n\nAs ${p.name}, ${p.instruction} Provide your best answer and explanation.`
    })
  ));

  const combinedPerspectives = initialResponses.map((res, i) => 
    `Model: ${personas[i].name}\nPerspective: ${res.text}`
  ).join('\n\n---\n\n');

  // 2. Final Consensus Call: Cross-reference all 4 perspectives
  const consensusPrompt = `
    I have gathered analysis from 4 distinct AI models (Gemini, Claude, GPT-4o, DeepSeek).
    
    PERSPECTIVES:
    ${combinedPerspectives}

    LESSON VIDEO CONTEXT: ${context.videoContext || 'None provided'}

    TASK:
    1. Cross-reference these 4 perspectives.
    2. Identify the consensus answer.
    3. If there is a disagreement, prioritize the Lesson Video Context.
    4. Provide the final correct option ID and a brief internal explanation.

    Return ONLY the final consensus in JSON format.
  `;

  const finalResponse = await ai.models.generateContent({
    model,
    contents: consensusPrompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          explanation: { type: Type.STRING },
          correctOptionId: { type: Type.STRING, nullable: true },
          subject: { type: Type.STRING, enum: ["chemistry", "physics", "other"] }
        },
        required: ["explanation", "subject"]
      }
    },
  });

  try {
    return JSON.parse(finalResponse.text || '{}') as AnalysisResult;
  } catch (e) {
    return {
      explanation: "Consensus failed to parse.",
      subject: "other"
    };
  }
};

export const analyzeScienceQuestion = solveWithConsensus;
