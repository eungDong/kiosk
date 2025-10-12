// 숫자를 한국어로 변환하는 함수
export function numberToKorean(num: number): string {
  if (num === 0) return '영';

  const units = ['', '만', '억', '조'];
  const smallUnits = ['', '십', '백', '천'];

  let result = '';
  let unitIndex = 0;

  while (num > 0) {
    const part = num % 10000;
    if (part > 0) {
      let partStr = '';
      const digits = [
        Math.floor(part / 1000),
        Math.floor((part % 1000) / 100),
        Math.floor((part % 100) / 10),
        part % 10
      ];

      for (let i = 0; i < 4; i++) {
        if (digits[i] > 0) {
          // 1천, 1백, 1십은 "일"을 생략
          if (digits[i] === 1 && i < 3) {
            partStr += smallUnits[3 - i];
          } else {
            partStr += digitToKorean(digits[i]) + smallUnits[3 - i];
          }
        }
      }

      result = partStr + units[unitIndex] + result;
    }
    num = Math.floor(num / 10000);
    unitIndex++;
  }

  return result;
}

function digitToKorean(digit: number): string {
  const koreanDigits = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'];
  return koreanDigits[digit];
}

// 가격을 한국어로 읽기 (예: 16000 -> "만육천원")
export function priceToKorean(price: number): string {
  if (price === 0) return '영원';
  return numberToKorean(price) + '원';
}
