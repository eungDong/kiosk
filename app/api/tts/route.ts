import { NextRequest, NextResponse } from "next/server";
import { textToSpeech } from "@/lib/openai";

export async function POST(req: NextRequest) {
  try {
    const { text } = await req.json();

    if (!text) {
      return NextResponse.json(
        { error: "텍스트가 없습니다." },
        { status: 400 }
      );
    }

    const audioBuffer = await textToSpeech(text);

    return new NextResponse(audioBuffer, {
      headers: {
        "Content-Type": "audio/mpeg",
      },
    });
  } catch (error) {
    console.error("TTS API Error:", error);
    return NextResponse.json(
      { error: "음성 생성에 실패했습니다." },
      { status: 500 }
    );
  }
}
