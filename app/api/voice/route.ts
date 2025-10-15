import { NextRequest, NextResponse } from "next/server";
import { transcribeAudio } from "@/lib/openai";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const audioFile = formData.get("audio") as Blob;

    if (!audioFile) {
      return NextResponse.json(
        { error: "오디오 파일이 없습니다." },
        { status: 400 }
      );
    }

    const transcription = await transcribeAudio(audioFile);

    return NextResponse.json({ text: transcription });
  } catch (error) {
    console.error("Voice API Error:", error);
    return NextResponse.json(
      { error: "음성 인식에 실패했습니다." },
      { status: 500 }
    );
  }
}
