import { NextRequest, NextResponse } from 'next/server';
import { getHarryPotterResponse } from '@/lib/gemini';

export async function POST(request: NextRequest) {
  try {
    const { message, history, systemInstruction } = await request.json();

    if (!message || typeof message !== 'string') {
      return NextResponse.json(
        { error: 'Mensagem inválida' },
        { status: 400 }
      );
    }

    const formattedHistory = Array.isArray(history) ? history : [];
    const instruction = typeof systemInstruction === 'string' ? systemInstruction : 'Você é um bruxo de Hogwarts.';

    const response = await getHarryPotterResponse(message, formattedHistory, instruction);

    return NextResponse.json({ response });
  } catch (error) {
    console.error('Erro na API de chat:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}