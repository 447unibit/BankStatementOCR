
import { GoogleGenAI, Type } from "@google/genai";
import { Transaction } from "../types";

// Convert file to base64
const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      const base64String = result.split(',')[1];
      resolve(base64String);
    };
    reader.onerror = (error) => reject(error);
  });
};

export const extractTransactions = async (files: File[]): Promise<Transaction[]> => {
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing. Please ensure it is configured.");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  // Prepare all files as multimodal parts for Gemini
  // Gemini 3 Flash Preview can handle multiple images and PDFs in one turn.
  const fileParts = await Promise.all(
    files.map(async (file) => ({
      inlineData: {
        data: await fileToBase64(file),
        mimeType: file.type,
      },
    }))
  );

  const prompt = `
    Analyze the provided documents which comprise a single continuous bank statement batch.
    Extract EVERY transaction across ALL pages and ALL files provided.
    
    Processing Rules:
    1. Output MUST be a flat list of transactions merged from all provided documents.
    2. Date format: YYYY-MM-DD.
    3. Amounts: Negative for withdrawals/expenses/fees, Positive for deposits/credits/refunds.
    4. Categorize each item into: [Groceries, Dining, Transport, Salary, Bills, Rent, Entertainment, Shopping, Health, Insurance, Subscription, Transfer, Others].
    5. Cleanup: Remove cryptic codes from descriptions, keep merchant names clean.
    6. Completeness: Ensure no single line item in any transaction table is missed.
    7. Consistency: If a transaction spans across page breaks, merge it into a single entry.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: { 
        parts: [
          ...fileParts,
          { text: prompt }
        ] 
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            transactions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  date: { type: Type.STRING, description: "Date in YYYY-MM-DD format" },
                  description: { type: Type.STRING },
                  amount: { type: Type.NUMBER, description: "Negative for expenses, positive for income" },
                  category: { type: Type.STRING },
                  notes: { type: Type.STRING }
                },
                required: ["date", "description", "amount", "category"]
              }
            }
          },
          required: ["transactions"]
        }
      }
    });

    const resultText = response.text;
    if (!resultText) throw new Error("No data received from Gemini. Documents might be unreadable or empty.");
    
    const parsedData = JSON.parse(resultText);
    return (parsedData.transactions || []).sort((a: Transaction, b: Transaction) => 
      new Date(b.date).getTime() - new Date(a.date).getTime()
    );
  } catch (error: any) {
    console.error("Gemini Batch Extraction Error:", error);
    if (error.message?.includes("429")) {
      throw new Error("Rate limit exceeded. Please wait a moment before trying again.");
    }
    throw error;
  }
};
