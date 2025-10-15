import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { imageBase64 } = await req.json();

    if (!imageBase64) {
      return NextResponse.json(
        { error: 'Image data is required' },
        { status: 400 }
      );
    }

    // Face++ API 키 확인
    const FACE_API_KEY = process.env.FACE_API_KEY;
    const FACE_API_SECRET = process.env.FACE_API_SECRET;

    if (!FACE_API_KEY || !FACE_API_SECRET) {
      return NextResponse.json(
        { error: 'Face++ API credentials not configured' },
        { status: 500 }
      );
    }

    // Face++ API URL
    const apiUrl = 'https://api-us.faceplusplus.com/facepp/v3/detect';

    // Base64 이미지 데이터 정리 (data:image/jpeg;base64, 부분 제거)
    const imageData = imageBase64.includes(',')
      ? imageBase64.split(',')[1]
      : imageBase64;

    // FormData 생성
    const formData = new URLSearchParams();
    formData.append('api_key', FACE_API_KEY);
    formData.append('api_secret', FACE_API_SECRET);
    formData.append('image_base64', imageData);
    formData.append('return_attributes', 'age');

    // Face++ API 호출
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: formData.toString(),
    });

    if (!response.ok) {
      const errorData = await response.json();
      return NextResponse.json(
        { error: 'Face++ API request failed', details: errorData },
        { status: response.status }
      );
    }

    const data = await response.json();

    // Face++ 응답 처리
    if (data.error_message) {
      return NextResponse.json(
        { error: data.error_message },
        { status: 400 }
      );
    }

    if (data.faces && data.faces.length > 0) {
      // 여러 얼굴이 감지된 경우, 얼굴 크기(face_rectangle 면적)가 가장 큰 얼굴 선택
      let largestFace = data.faces[0];
      let maxFaceArea = 0;

      for (const face of data.faces) {
        if (face.face_rectangle) {
          const area = face.face_rectangle.width * face.face_rectangle.height;
          if (area > maxFaceArea) {
            maxFaceArea = area;
            largestFace = face;
          }
        }
      }

      const attributes = largestFace.attributes || {};
      const age = attributes.age?.value;
      const faceRectangle = largestFace.face_rectangle;

      if (age !== undefined && age !== null) {
        return NextResponse.json({
          success: true,
          age: age,
          faceCount: data.faces.length,
          faceArea: maxFaceArea,
          faceRectangle: faceRectangle,
        });
      } else {
        return NextResponse.json(
          { error: 'Age attribute not found in response' },
          { status: 400 }
        );
      }
    } else {
      return NextResponse.json(
        { error: 'No faces detected in image' },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error('Face detection error:', error);
    return NextResponse.json(
      { error: 'Internal server error', details: String(error) },
      { status: 500 }
    );
  }
}
