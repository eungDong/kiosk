import { NextRequest, NextResponse } from "next/server";
import { getAIResponse } from "@/lib/openai";

export async function POST(req: NextRequest) {
  try {
    const { message, history, cartItems } = await req.json();

    if (!message) {
      return NextResponse.json(
        { error: "메시지가 없습니다." },
        { status: 400 }
      );
    }

    const aiResponse = await getAIResponse(message, history || [], cartItems || []);

    return NextResponse.json(aiResponse);
  } catch (error) {
    console.error("Chat API Error:", error);
    return NextResponse.json(
      { error: "AI 응답 생성에 실패했습니다." },
      { status: 500 }
    );
  }
}
