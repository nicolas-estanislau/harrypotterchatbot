import { GoogleGenerativeAI } from '@google/generative-ai';

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  throw new Error('GEMINI_API_KEY is not set in environment variables');
}

const genAI = new GoogleGenerativeAI(apiKey);

export interface ChatMessage {
  role: 'user' | 'model';
  parts: { text: string }[];
}

export async function getHarryPotterResponse(
  userMessage: string,
  history: ChatMessage[],
  systemInstruction: string
): Promise<string> {
  try {
    const model = genAI.getGenerativeModel({
      model: 'gemini-2.5-flash',
      systemInstruction: systemInstruction,
    });

    const chat = model.startChat({
      history: history,
      generationConfig: {
        maxOutputTokens: 1000,
        temperature: 0.8,
      },
    });

    const result = await chat.sendMessage(userMessage);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error('Erro ao chamar Gemini API:', error);
    return '✨ *Um feitiço deu errado...* ✨ Parece que a minha bola de cristal está embaçada hoje. Tente novamente mais tarde, jovem bruxo!';
  }
}