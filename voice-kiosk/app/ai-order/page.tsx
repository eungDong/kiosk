'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '@/hooks/useCart';
import { useVoiceRecognition } from '@/hooks/useVoiceRecognition';
import { useVoiceRecognitionSimple } from '@/hooks/useVoiceRecognitionSimple';
import { useTextToSpeech } from '@/hooks/useTextToSpeech';
import { AIConversationState, AIContext, MenuItem, PaymentMethod } from '@/types';
import { parseUserInput, generateResponse, generateMenuDescription, extractMultipleMenus } from '@/lib/voiceLogic';
import { findMenuByName, getMenuBySubCategory } from '@/lib/menuData';
import { getMenuRecommendation, extractPaymentMethod, extractConfirmation, extractSubCategory, extractMenuOrders, extractMenuRemoval, extractMenuDetailRequest } from '@/lib/openai';

export default function AIOrderPage() {
  const router = useRouter();
  const { items, addItem, decreaseItem, getTotalAmount, setPaymentMethod, clearCart } = useCart();

  // 간단한 Web Speech API 사용 (브라우저 내장)
  const { isListening, transcript, error: voiceError, startListening, stopListening, resetTranscript } = useVoiceRecognitionSimple();

  const { isSpeaking, speak } = useTextToSpeech();

  const [context, setContext] = useState<AIContext>({
    state: 'welcome',
    retryCount: 0,
  });

  const [displayText, setDisplayText] = useState('');
  const [orderNumber, setOrderNumber] = useState('');
  const [timeoutId, setTimeoutId] = useState<NodeJS.Timeout | null>(null);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<PaymentMethod | null>(null);
  const [currentMenuItems, setCurrentMenuItems] = useState<MenuItem[]>([]);

  // 초기 환영 메시지
  useEffect(() => {
    const welcomeMessage = generateResponse('welcome', context);
    setDisplayText(welcomeMessage);

    // 초기 음성 재생 - TTS 중에는 음성 인식 중지
    speak(
      welcomeMessage,
      undefined,
      () => {
        // TTS 시작 시 음성 인식 중지
        console.log('🔊 TTS 시작 - 음성 인식 일시 중지');
        stopListening();
      },
      () => {
        // TTS 종료 시 음성 인식 재시작
        console.log('✅ TTS 종료 - 음성 인식 재시작');
        startListening();
      }
    );

    // 재안내 메시지 제거 (사용자가 직접 말할 때까지 대기)
    return () => {
      stopListening();
    };
  }, []);

  // 음성 입력 처리
  useEffect(() => {
    if (transcript) {
      console.log('📥 음성 입력 받음:', transcript);
      // 즉시 피드백 제공 - 사용자가 입력한 내용을 빠르게 표시
      setDisplayText(`"${transcript}" 확인했습니다...`);
      handleUserInput(transcript);
      resetTranscript();
    }
  }, [transcript]);

  // TTS와 음성 인식을 함께 제어하는 헬퍼 함수
  const speakWithListening = useCallback(
    (text: string) => {
      speak(
        text,
        undefined,
        () => {
          // TTS 시작 - 음성 인식 중지
          stopListening();
        },
        () => {
          // TTS 종료 - 음성 인식 재시작
          startListening();
        }
      );
    },
    [speak, stopListening, startListening]
  );

  const handleUserInput = useCallback(
    (input: string) => {
      console.log('🎯 handleUserInput 호출됨, 입력:', input);

      if (timeoutId) {
        clearTimeout(timeoutId);
        setTimeoutId(null);
      }

      const parsed = parseUserInput(input, context);
      console.log('🔍 파싱 결과:', parsed);

      switch (parsed.intent) {
        case 'show_menu':
          // 메뉴보기
          // confirm-order 상태에서 메뉴보기를 하면 간단하게 안내
          if (context.state === 'confirm-order') {
            const newContext: AIContext = {
              ...context,
              state: 'category-selection',
            };
            setContext(newContext);
            const shortMessage = '어떤 카테고리의 메뉴를 보시겠습니까? 한식, 양식, 중식, 일식, 패스트푸드, 사이드 메뉴, 디저트 중에서 선택해주세요.';
            setDisplayText(shortMessage);
            speakWithListening(shortMessage);
          } else {
            const newContext: AIContext = {
              ...context,
              state: 'category-selection',
            };
            setContext(newContext);
            const categoryMessage = generateResponse('category-selection', newContext);
            setDisplayText(categoryMessage);
            speakWithListening(categoryMessage);
          }
          break;

        case 'select_category':
          // 카테고리 선택
          if (parsed.category) {
            const subCategoryContext: AIContext = {
              ...context,
              state: 'subcategory-selection',
              currentCategory: parsed.category,
            };
            setContext(subCategoryContext);
            const subCategoryMessage = generateResponse('subcategory-selection', subCategoryContext);
            setDisplayText(subCategoryMessage);
            speakWithListening(subCategoryMessage);
          }
          break;

        case 'select_subcategory':
          // 서브카테고리 선택
          if (parsed.subCategory) {
            // 카테고리가 함께 제공된 경우 (직접 서브카테고리를 말한 경우)
            const targetCategory = parsed.category || context.currentCategory;

            if (targetCategory) {
              const menuListContext: AIContext = {
                ...context,
                state: 'menu-list',
                currentCategory: targetCategory,
                currentSubCategory: parsed.subCategory,
              };
              setContext(menuListContext);

              // 메뉴 리스트 읽기
              const menuItems = getMenuBySubCategory(targetCategory, parsed.subCategory);
              setCurrentMenuItems(menuItems); // 메뉴 아이템 저장
              const menuNames = menuItems.map((item) => item.name).join(', ');
              const menuListMessage = `${parsed.subCategory} 메뉴입니다. ${menuNames}이(가) 있습니다. 세부 정보를 알고 싶은 메뉴가 있으시다면, 메뉴 이름과 함께 "자세히 설명해줘"라고 말씀하시거나, 주문을 하시려면 "짬뽕 3개줘"처럼 메뉴명 및 수량 함께 주문하기를 이야기 해주세요. 다른 메뉴를 보시려면 "뒤로가기"라고 이야기 해주세요.`;
              setDisplayText(menuListMessage);
              speakWithListening(menuListMessage);
            }
          }
          break;

        case 'show_detail':
          // 메뉴 상세 설명
          if (parsed.menuName) {
            const menuItem = findMenuByName(parsed.menuName);
            if (menuItem) {
              const detailContext: AIContext = {
                ...context,
                state: 'menu-detail',
                currentMenuItem: menuItem,
              };
              setContext(detailContext);
              const detailMessage = generateMenuDescription(menuItem);
              setDisplayText(detailMessage);

              // 메뉴 상세 설명 후 메뉴 리스트로 자동 복귀
              speak(
                detailMessage,
                undefined,
                () => {
                  // TTS 시작 - 음성 인식 중지
                  stopListening();
                },
                () => {
                  // TTS 종료 후 메뉴 리스트로 복귀
                  console.log('✅ 메뉴 상세 설명 TTS 종료 - 메뉴 리스트로 복귀');

                  // 짧은 딜레이 후 다음 안내 시작 (speak의 finally 블록이 완료될 시간 확보)
                  setTimeout(() => {
                    const backContext: AIContext = {
                      ...context,
                      state: 'menu-list',
                      currentMenuItem: undefined,
                    };
                    setContext(backContext);

                    // 메뉴 리스트 안내 메시지 (처음 메뉴 박스에 들어왔을 때와 동일한 메시지)
                    const menuItems = getMenuBySubCategory(context.currentCategory!, context.currentSubCategory!);
                    const menuNames = menuItems.map((item) => item.name).join(', ');
                    const menuListMessage = `${context.currentSubCategory} 메뉴입니다. ${menuNames}이(가) 있습니다. 세부 정보를 알고 싶은 메뉴가 있으시다면, 메뉴 이름과 함께 "자세히 설명해줘"라고 말씀하시거나, 주문을 하시려면 "짬뽕 3개 줘"처럼 메뉴명 및 수량 함께 주문하기를 이야기 해주세요. 다른 메뉴를 보시려면 "뒤로가기"라고 이야기 해주세요.`;
                    setDisplayText(menuListMessage);
                    console.log('🔊 메뉴 리스트 안내 시작');
                    speakWithListening(menuListMessage);
                  }, 100); // 100ms 딜레이로 speak의 정리 작업 완료 대기
                }
              );
            }
          }
          break;

        case 'order_menu':
        case 'order_multiple_menus':
          // 메뉴 주문 (OpenAI를 사용하여 더 정확하게 처리)
          if (parsed.userRequest || parsed.menuName) {
            const userInput = parsed.userRequest || input;
            setDisplayText('주문을 확인하고 있습니다...');

            extractMenuOrders(userInput)
              .then((orders) => {
                if (orders && orders.length > 0) {
                  let successCount = 0;
                  const addedMenuNames: string[] = [];

                  for (const { menu, quantity } of orders) {
                    const menuItem = findMenuByName(menu);
                    if (menuItem) {
                      addItem(menuItem, quantity);
                      addedMenuNames.push(`${menuItem.name} ${quantity}개`);
                      successCount++;
                    }
                  }

                  if (successCount > 0) {
                    const confirmContext: AIContext = {
                      ...context,
                      state: 'confirm-order',
                    };
                    setContext(confirmContext);

                    const confirmMessage = `${addedMenuNames.join(', ')}를 장바구니에 담았습니다. ${generateResponse('confirm-order', confirmContext)}`;
                    setDisplayText(confirmMessage);
                    speakWithListening(confirmMessage);
                  } else {
                    const errorMessage = '죄송합니다. 메뉴를 찾을 수 없습니다. 다시 말씀해주세요.';
                    setDisplayText(errorMessage);
                    speakWithListening(errorMessage);
                  }
                } else {
                  const errorMessage = '죄송합니다. 메뉴를 찾을 수 없습니다. 다시 말씀해주세요.';
                  setDisplayText(errorMessage);
                  speakWithListening(errorMessage);
                }
              })
              .catch((error) => {
                console.error('Menu order extraction error:', error);
                const errorMessage = '주문 확인에 실패했습니다. 다시 말씀해주세요.';
                setDisplayText(errorMessage);
                speakWithListening(errorMessage);
              });
          }
          break;

        case 'add_more':
          // 추가 주문
          const addMoreContext: AIContext = {
            ...context,
            state: 'add-more-items',
          };
          setContext(addMoreContext);
          const addMoreMessage = generateResponse('add-more-items', addMoreContext);
          setDisplayText(addMoreMessage);
          speakWithListening(addMoreMessage);
          break;

        case 'payment':
        case 'no_more':
          // 결제하기
          const paymentContext: AIContext = {
            ...context,
            state: 'payment-selection',
          };
          setContext(paymentContext);
          const paymentMessage = generateResponse('payment-selection', paymentContext);
          setDisplayText(paymentMessage);
          speakWithListening(paymentMessage);
          break;

        case 'payment_method':
          // 결제 방식 선택
          if (parsed.category === 'card' || parsed.category === 'cash' || parsed.category === 'coupon') {
            setSelectedPaymentMethod(parsed.category as PaymentMethod);
            const paymentConfirmContext: AIContext = {
              ...context,
              state: 'payment-confirm',
              lastUserInput: parsed.category === 'card' ? '카드' : parsed.category === 'cash' ? '현금' : '쿠폰',
            };
            setContext(paymentConfirmContext);
            const paymentConfirmMessage = generateResponse('payment-confirm', paymentConfirmContext);
            setDisplayText(paymentConfirmMessage);
            speakWithListening(paymentConfirmMessage);
          }
          break;

        case 'repeat':
          // 다시 말해줘 - 현재 상태의 안내를 반복
          const repeatMessage = generateResponse(context.state, context);
          setDisplayText(repeatMessage);
          speakWithListening(repeatMessage);
          break;

        case 'go_back':
          // 뒤로가기
          if (context.state === 'menu-list') {
            setCurrentMenuItems([]); // 메뉴 리스트 초기화
            const backContext: AIContext = {
              ...context,
              state: 'subcategory-selection',
              currentSubCategory: undefined,
            };
            setContext(backContext);
            const backMessage = generateResponse('subcategory-selection', backContext);
            setDisplayText(backMessage);
            speakWithListening(backMessage);
          } else if (context.state === 'subcategory-selection') {
            const backContext: AIContext = {
              ...context,
              state: 'category-selection',
              currentCategory: undefined,
              shortVersion: true,  // 짧은 버전 사용
            };
            setContext(backContext);
            const backMessage = generateResponse('category-selection', backContext);
            setDisplayText(backMessage);
            speakWithListening(backMessage);
          } else if (context.state === 'menu-detail') {
            // 메뉴 상세에서 뒤로가기 - 음성 안내 없이 바로 리스닝 시작
            const backContext: AIContext = {
              ...context,
              state: 'menu-list',
              currentMenuItem: undefined,
            };
            setContext(backContext);
            const backMessage = generateResponse('menu-list', backContext);
            setDisplayText(backMessage);
            // 음성 안내 없이 바로 리스닝만 시작
            if (!isListening) {
              startListening();
            }
          } else if (context.state === 'payment-selection') {
            // 결제 방식 선택에서 뒤로가기 - 주문 확인 상태로
            const backContext: AIContext = {
              ...context,
              state: 'confirm-order',
            };
            setContext(backContext);
            const backMessage = generateResponse('confirm-order', backContext);
            setDisplayText(backMessage);
            speakWithListening(backMessage);
          } else if (context.state === 'payment-confirm') {
            // 결제 방식 확인에서 뒤로가기 - 결제 방식 선택 상태로
            setSelectedPaymentMethod(null);
            const backContext: AIContext = {
              ...context,
              state: 'payment-selection',
            };
            setContext(backContext);
            const backMessage = generateResponse('payment-selection', backContext);
            setDisplayText(backMessage);
            speakWithListening(backMessage);
          }
          break;

        case 'menu_recommendation':
          // 메뉴 추천 요청
          if (parsed.userRequest) {
            setDisplayText('메뉴를 추천해 드리고 있습니다. 잠시만 기다려주세요...');

            getMenuRecommendation(parsed.userRequest)
              .then((recommendation) => {
                setDisplayText(recommendation);
                speakWithListening(recommendation);
              })
              .catch((error) => {
                console.error('Menu recommendation error:', error);
                const errorMessage = '죄송합니다. 메뉴 추천에 실패했습니다. 다시 말씀해주세요.';
                setDisplayText(errorMessage);
                speakWithListening(errorMessage);
              });
          }
          break;

        case 'remove_menu':
          // 메뉴 빼기 요청
          if (parsed.userRequest) {
            console.log('🗑️ 메뉴 빼기 요청:', parsed.userRequest);
            setDisplayText('메뉴를 확인하고 있습니다...');

            extractMenuRemoval(parsed.userRequest)
              .then((removal) => {
                console.log('🗑️ 빼기 결과:', removal);
                if (removal) {
                  decreaseItem(removal.menu, removal.quantity);
                  const removalMessage = `${removal.menu} ${removal.quantity}개를 장바구니에서 빼드렸습니다. 현재 장바구니에 있는 메뉴만 주문하시려면 "결제하기", 메뉴를 더 빼시려면 메뉴 이름과 수량을 말씀해주시고, 메뉴를 추가로 주문하시려면 "메뉴보기" 또는 직접 메뉴 이름과 수량을 말씀해주세요.`;
                  setDisplayText(removalMessage);
                  speakWithListening(removalMessage);
                } else {
                  const errorMessage = '죄송합니다. 빼려는 메뉴를 찾을 수 없습니다. 다시 말씀해주세요.';
                  setDisplayText(errorMessage);
                  speakWithListening(errorMessage);
                }
              })
              .catch((error) => {
                console.error('Menu removal error:', error);
                const errorMessage = '메뉴 빼기에 실패했습니다. 다시 말씀해주세요.';
                setDisplayText(errorMessage);
                speakWithListening(errorMessage);
              });
          }
          break;

        default:
          // 상태별 처리
          // category-selection 상태에서 카테고리를 인식하지 못했을 때
          if (context.state === 'category-selection') {
            const errorMessage = '잘 알아듣지 못했습니다. 다시 말씀해 주시거나, 메뉴를 다시 보시려면 "메뉴 다시 보여줘"라고 말씀해주세요.';
            setDisplayText(errorMessage);
            speakWithListening(errorMessage);
          } else if (context.state === 'confirm-order' || context.state === 'add-more-items') {
            // 메뉴 주문인지 확인
            setDisplayText('주문을 확인하고 있습니다...');

            extractMenuOrders(input)
              .then((orders) => {
                console.log('📦 Confirm-order 상태 - OpenAI 추출 결과:', orders);
                if (orders && orders.length > 0) {
                  // 메뉴 주문 처리
                  let successCount = 0;
                  const addedMenuNames: string[] = [];

                  for (const { menu, quantity } of orders) {
                    const menuItem = findMenuByName(menu);
                    if (menuItem) {
                      addItem(menuItem, quantity);
                      addedMenuNames.push(`${menuItem.name} ${quantity}개`);
                      successCount++;
                      console.log(`✅ 추가됨: ${menuItem.name} x ${quantity}`);
                    } else {
                      console.log(`❌ 메뉴를 찾을 수 없음: ${menu}`);
                    }
                  }

                  if (successCount > 0) {
                    const confirmContext: AIContext = {
                      ...context,
                      state: 'confirm-order',
                    };
                    setContext(confirmContext);

                    const confirmMessage = `${addedMenuNames.join(', ')}를 장바구니에 담았습니다. ${generateResponse('confirm-order', confirmContext)}`;
                    setDisplayText(confirmMessage);
                    speakWithListening(confirmMessage);
                  } else {
                    const errorMessage = '죄송합니다. 메뉴를 찾을 수 없습니다. 다시 말씀해주세요.';
                    setDisplayText(errorMessage);
                    speakWithListening(errorMessage);
                  }
                } else {
                  const errorMessage = '잘 알아듣지 못했습니다. 추가 주문은 메뉴 이름과 수량을, 결제는 "결제하기"라고 말씀해주세요.';
                  setDisplayText(errorMessage);
                  speakWithListening(errorMessage);
                }
              })
              .catch((error) => {
                console.error('Menu order extraction error:', error);
                const errorMessage = '입력 확인에 실패했습니다. 다시 말씀해주세요.';
                setDisplayText(errorMessage);
                speakWithListening(errorMessage);
              });
          } else if (context.state === 'welcome') {
            setDisplayText('주문을 확인하고 있습니다...');

            extractMenuOrders(input)
              .then((orders) => {
                console.log('📦 Welcome 상태 - OpenAI 추출 결과:', orders);
                if (orders && orders.length > 0) {
                  // 메뉴 주문 처리
                  let successCount = 0;
                  const addedMenuNames: string[] = [];

                  for (const { menu, quantity } of orders) {
                    const menuItem = findMenuByName(menu);
                    if (menuItem) {
                      addItem(menuItem, quantity);
                      addedMenuNames.push(`${menuItem.name} ${quantity}개`);
                      successCount++;
                      console.log(`✅ 추가됨: ${menuItem.name} x ${quantity}`);
                    } else {
                      console.log(`❌ 메뉴를 찾을 수 없음: ${menu}`);
                    }
                  }

                  if (successCount > 0) {
                    const confirmContext: AIContext = {
                      ...context,
                      state: 'confirm-order',
                    };
                    setContext(confirmContext);

                    const confirmMessage = `${addedMenuNames.join(', ')}를 장바구니에 담았습니다. ${generateResponse('confirm-order', confirmContext)}`;
                    setDisplayText(confirmMessage);
                    speakWithListening(confirmMessage);
                  } else {
                    const errorMessage = '죄송합니다. 메뉴를 찾을 수 없습니다. 다시 말씀해주세요.';
                    setDisplayText(errorMessage);
                    speakWithListening(errorMessage);
                  }
                } else {
                  const errorMessage = '잘 알아듣지 못했습니다. 메뉴 이름과 수량을 말씀하시거나 "메뉴보기"를 말씀해주세요.';
                  setDisplayText(errorMessage);
                  speakWithListening(errorMessage);
                }
              })
              .catch((error) => {
                console.error('Menu order extraction error:', error);
                const errorMessage = '입력 확인에 실패했습니다. 다시 말씀해주세요.';
                setDisplayText(errorMessage);
                speakWithListening(errorMessage);
              });
          } else if (context.state === 'subcategory-selection') {
            setDisplayText('입력을 확인하고 있습니다...');

            extractSubCategory(input)
              .then((subCategory) => {
                if (subCategory && context.currentCategory) {
                  const menuListContext: AIContext = {
                    ...context,
                    state: 'menu-list',
                    currentSubCategory: subCategory,
                  };
                  setContext(menuListContext);

                  const menuItems = getMenuBySubCategory(context.currentCategory, subCategory);
                  setCurrentMenuItems(menuItems);
                  const menuNames = menuItems.map((item) => item.name).join(', ');
                  const menuListMessage = `${subCategory} 메뉴입니다. ${menuNames}이(가) 있습니다. 세부 정보를 알고 싶은 메뉴가 있으시다면, 메뉴 이름과 함께 "자세히 설명해줘"라고 말씀하시거나, 주문을 하시려면 "짬뽕 3개 줘"처럼 메뉴명 및 수량 함께 주문하기를 이야기 해주세요. 다른 메뉴를 보시려면 "뒤로가기"라고 이야기 해주세요.`;
                  setDisplayText(menuListMessage);
                  speakWithListening(menuListMessage);
                } else {
                  const errorMessage = '죄송합니다. 세부 메뉴를 찾지 못했습니다. 다시 말씀해주세요.';
                  setDisplayText(errorMessage);
                  speakWithListening(errorMessage);
                }
              })
              .catch((error) => {
                console.error('SubCategory extraction error:', error);
                const errorMessage = '입력 확인에 실패했습니다. 다시 말씀해주세요.';
                setDisplayText(errorMessage);
                speakWithListening(errorMessage);
              });
          } else if (context.state === 'menu-list') {
            // menu-list 상태에서 먼저 메뉴 상세 설명 요청 확인
            setDisplayText('입력을 확인하고 있습니다...');

            extractMenuDetailRequest(input)
              .then((menuName) => {
                if (menuName) {
                  // 메뉴 상세 설명 요청
                  const menuItem = findMenuByName(menuName);
                  if (menuItem) {
                    const detailContext: AIContext = {
                      ...context,
                      state: 'menu-detail',
                      currentMenuItem: menuItem,
                    };
                    setContext(detailContext);
                    const detailMessage = generateMenuDescription(menuItem);
                    setDisplayText(detailMessage);

                    // 메뉴 상세 설명 후 메뉴 리스트로 자동 복귀
                    speak(
                      detailMessage,
                      undefined,
                      () => {
                        // TTS 시작 - 음성 인식 중지
                        stopListening();
                      },
                      () => {
                        // TTS 종료 후 메뉴 리스트로 복귀
                        console.log('✅ 메뉴 상세 설명 TTS 종료 (default) - 메뉴 리스트로 복귀');

                        // 짧은 딜레이 후 다음 안내 시작 (speak의 finally 블록이 완료될 시간 확보)
                        setTimeout(() => {
                          const backContext: AIContext = {
                            ...context,
                            state: 'menu-list',
                            currentMenuItem: undefined,
                          };
                          setContext(backContext);

                          // 메뉴 리스트 안내 메시지 (처음 메뉴 박스에 들어왔을 때와 동일한 메시지)
                          const menuItems = getMenuBySubCategory(context.currentCategory!, context.currentSubCategory!);
                          const menuNames = menuItems.map((item) => item.name).join(', ');
                          const menuListMessage = `${context.currentSubCategory} 메뉴입니다. ${menuNames}이(가) 있습니다. 세부 정보를 알고 싶은 메뉴가 있으시다면, 메뉴 이름과 함께 "자세히 설명해줘"라고 말씀하시거나, 주문을 하시려면 "짬뽕 3개 줘"처럼 메뉴명 및 수량 함께 주문하기를 이야기 해주세요. 다른 메뉴를 보시려면 "뒤로가기"라고 이야기 해주세요.`;
                          setDisplayText(menuListMessage);
                          console.log('🔊 메뉴 리스트 안내 시작 (default)');
                          speakWithListening(menuListMessage);
                        }, 100); // 100ms 딜레이로 speak의 정리 작업 완료 대기
                      }
                    );
                  } else {
                    const errorMessage = '죄송합니다. 메뉴를 찾을 수 없습니다. 다시 말씀해주세요.';
                    setDisplayText(errorMessage);
                    speakWithListening(errorMessage);
                  }
                } else {
                  // 메뉴 상세 설명 요청이 아니면 메뉴 주문으로 처리
                  setDisplayText('주문을 확인하고 있습니다...');

                  extractMenuOrders(input)
                    .then((orders) => {
                      console.log('📦 Menu-list 상태 - OpenAI 추출 결과:', orders);
                      if (orders && orders.length > 0) {
                        // 메뉴 주문 처리
                        let successCount = 0;
                        const addedMenuNames: string[] = [];

                        for (const { menu, quantity } of orders) {
                          const menuItem = findMenuByName(menu);
                          if (menuItem) {
                            addItem(menuItem, quantity);
                            addedMenuNames.push(`${menuItem.name} ${quantity}개`);
                            successCount++;
                            console.log(`✅ 추가됨: ${menuItem.name} x ${quantity}`);
                          } else {
                            console.log(`❌ 메뉴를 찾을 수 없음: ${menu}`);
                          }
                        }

                        if (successCount > 0) {
                          const confirmContext: AIContext = {
                            ...context,
                            state: 'confirm-order',
                          };
                          setContext(confirmContext);

                          const confirmMessage = `${addedMenuNames.join(', ')}를 장바구니에 담았습니다. ${generateResponse('confirm-order', confirmContext)}`;
                          setDisplayText(confirmMessage);
                          speakWithListening(confirmMessage);
                        } else {
                          const errorMessage = '죄송합니다. 메뉴를 찾을 수 없습니다. 다시 말씀해주세요. 메뉴판을 다시 보시려면 "메뉴보여줘" 라고 말씀해주세요.';
                          setDisplayText(errorMessage);
                          speakWithListening(errorMessage);
                        }
                      } else {
                        const errorMessage = '잘 알아듣지 못했습니다. 다시 말씀해주세요.';
                        setDisplayText(errorMessage);
                        speakWithListening(errorMessage);
                      }
                    })
                    .catch((error) => {
                      console.error('Menu order extraction error:', error);
                      const errorMessage = '입력 확인에 실패했습니다. 다시 말씀해주세요.';
                      setDisplayText(errorMessage);
                      speakWithListening(errorMessage);
                    });
                }
              })
              .catch((error) => {
                console.error('Menu detail request extraction error:', error);
                const errorMessage = '입력 확인에 실패했습니다. 다시 말씀해주세요.';
                setDisplayText(errorMessage);
                speakWithListening(errorMessage);
              });
          } else if (context.state === 'payment-selection') {
            setDisplayText('결제 방식을 확인하고 있습니다...');

            extractPaymentMethod(input)
              .then((paymentMethod) => {
                if (paymentMethod) {
                  setSelectedPaymentMethod(paymentMethod);
                  const paymentConfirmContext: AIContext = {
                    ...context,
                    state: 'payment-confirm',
                    lastUserInput: paymentMethod === 'card' ? '카드' : paymentMethod === 'cash' ? '현금' : '쿠폰',
                  };
                  setContext(paymentConfirmContext);
                  const paymentConfirmMessage = generateResponse('payment-confirm', paymentConfirmContext);
                  setDisplayText(paymentConfirmMessage);
                  speakWithListening(paymentConfirmMessage);
                } else {
                  const errorMessage = '결제 방식을 인식하지 못했습니다. 카드, 현금, 쿠폰 중에서 선택해주세요.';
                  setDisplayText(errorMessage);
                  speakWithListening(errorMessage);
                }
              })
              .catch((error) => {
                console.error('Payment method extraction error:', error);
                const errorMessage = '결제 방식 확인에 실패했습니다. 다시 말씀해주세요.';
                setDisplayText(errorMessage);
                speakWithListening(errorMessage);
              });
          } else if (context.state === 'payment-confirm') {
            // 결제 확인 상태에서 OpenAI로 긍정/부정 판단
            setDisplayText('확인하고 있습니다...');

            extractConfirmation(input)
              .then((confirmation) => {
                if (confirmation === 'yes') {
                  // 결제 진행
                  if (selectedPaymentMethod) {
                    setPaymentMethod(selectedPaymentMethod);
                    const orderNum = Math.floor(Math.random() * 9000 + 1000).toString();
                    setOrderNumber(orderNum);

                    const completeContext: AIContext = {
                      ...context,
                      state: 'complete',
                    };
                    setContext(completeContext);

                    const completeMessage = `결제가 완료되었습니다. 주문 번호는 ${orderNum}번입니다. 감사합니다.`;
                    setDisplayText(completeMessage);

                    // 결제 완료 후에는 음성 인식을 중지
                    stopListening();
                    speak(completeMessage);

                    // 5초 후 랜딩 페이지로 이동
                    setTimeout(() => {
                      clearCart();
                      router.push('/');
                    }, 5000);
                  }
                } else if (confirmation === 'no') {
                  // 결제 방식 재선택
                  const paymentContext: AIContext = {
                    ...context,
                    state: 'payment-selection',
                  };
                  setContext(paymentContext);
                  const paymentMessage = generateResponse('payment-selection', paymentContext);
                  setDisplayText(paymentMessage);
                  speakWithListening(paymentMessage);
                } else {
                  const errorMessage = '잘 알아듣지 못했습니다. 맞으시면 "예", 아니시면 "아니오"라고 말씀해주세요.';
                  setDisplayText(errorMessage);
                  speakWithListening(errorMessage);
                }
              })
              .catch((error) => {
                console.error('Confirmation extraction error:', error);
                const errorMessage = '확인에 실패했습니다. 다시 말씀해주세요.';
                setDisplayText(errorMessage);
                speakWithListening(errorMessage);
              });
          } else {
            // 알 수 없는 입력
            const unknownMessage = '잘 알아듣지 못했습니다. 다시 말씀해주세요.';
            setDisplayText(unknownMessage);
            speakWithListening(unknownMessage);
          }
          break;
      }
    },
    [context, addItem, decreaseItem, speakWithListening, timeoutId, selectedPaymentMethod]
  );

  // 마이크 버튼은 이제 디버깅/수동 제어용으로만 사용
  const handleMicrophoneClick = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  if (context.state === 'complete') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100 p-8">
        <div className="bg-white rounded-3xl shadow-2xl border-2 border-slate-300 p-12 max-w-2xl mx-auto text-center">
          <div className="text-8xl mb-6 animate-bounce">✅</div>
          <h2 className="text-5xl font-bold mb-4 text-slate-900">주문 완료!</h2>
          <p className="text-slate-800 text-xl font-semibold mb-8">주문이 성공적으로 접수되었습니다</p>
          <div className="bg-blue-50 border-2 border-blue-300 rounded-2xl p-8 mb-8">
            <p className="text-base text-slate-700 font-bold mb-3">주문번호</p>
            <div className="text-6xl font-bold text-blue-600">{orderNumber}</div>
          </div>
          <p className="text-xl text-slate-900 font-semibold">{displayText}</p>
          <p className="text-base text-slate-700 font-medium mt-6">잠시 후 처음 화면으로 돌아갑니다</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* 헤더 */}
        <div className="mb-6">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">AI 음성 주문</h1>
          <p className="text-slate-700 text-lg font-medium">음성으로 편리하게 주문하세요</p>
        </div>

        {/* 메인 텍스트 영역 */}
        <div className="w-full mb-6">
          <div className="bg-white rounded-2xl shadow-lg border-2 border-slate-300 p-8 min-h-[180px] flex items-center justify-center">
            <p className="text-2xl leading-relaxed text-center text-slate-900 font-semibold">{displayText}</p>
          </div>
        </div>

        {/* 메뉴 카드 표시 (menu-list 상태일 때) */}
        {context.state === 'menu-list' && currentMenuItems.length > 0 && (
          <div className="mb-8">
            <div className="bg-white rounded-xl shadow-md border-2 border-slate-300 p-6 mb-6">
              <h2 className="text-3xl font-bold text-slate-900 mb-2">
                {context.currentCategory} - {context.currentSubCategory}
              </h2>
              <p className="text-slate-800 text-base font-medium">메뉴를 선택하거나 음성으로 주문하세요</p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {currentMenuItems.map((item) => (
                <div
                  key={item.name}
                  className="bg-white hover:bg-blue-50 rounded-xl shadow-md border-2 border-slate-300 p-5 transition-all duration-200 hover:shadow-lg hover:border-blue-400 cursor-pointer group"
                  onClick={() => {
                    // 클릭 시 음성으로 주문하도록 안내
                    const message = `${item.name}을(를) 주문하시려면 "${item.name} 1개 줘"라고 말씀해주세요.`;
                    speakWithListening(message);
                  }}
                >
                  <div className="aspect-square bg-slate-100 rounded-xl mb-3 flex items-center justify-center text-5xl group-hover:bg-blue-100 transition-colors">
                    🍽️
                  </div>
                  <h4 className="font-bold text-xl mb-2 text-center text-slate-900">{item.name}</h4>
                  <div className="flex justify-between items-center text-base mb-2 px-2">
                    <span className="text-slate-700 font-medium">{item.calories} kcal</span>
                  </div>
                  <p className="text-2xl font-bold text-blue-600 text-center">
                    {item.price?.toLocaleString()}원
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 상태 표시 */}
        <div className="flex flex-col items-center mb-8">
          <div className="relative">
            <div
              className={`w-28 h-28 rounded-full shadow-lg transition-all duration-300 flex items-center justify-center ${
                isSpeaking
                  ? 'bg-gradient-to-br from-amber-400 to-orange-500'
                  : isListening
                  ? 'bg-gradient-to-br from-emerald-400 to-green-500 animate-pulse'
                  : 'bg-gradient-to-br from-slate-300 to-slate-400'
              }`}
            >
              <span className="text-6xl">
                {isSpeaking ? '🔊' : isListening ? '🎤' : '💤'}
              </span>
            </div>
            {isListening && (
              <div className="absolute -inset-2 rounded-full border-4 border-green-400 animate-ping opacity-75"></div>
            )}
          </div>

          <div className="mt-5 text-center">
            <p className="text-xl font-bold text-slate-900 mb-1">
              {isSpeaking
                ? 'AI 안내 중'
                : isListening
                ? '음성 인식 중'
                : '대기 중'}
            </p>
            <p className="text-base text-slate-700 font-medium">
              {isSpeaking
                ? '잠시만 기다려주세요'
                : isListening
                ? '지금 말씀해주세요'
                : '음성 안내를 들어주세요'}
            </p>
          </div>
        </div>

        {voiceError && (
          <div className="mb-8 bg-red-50 border border-red-200 rounded-xl p-4">
            <p className="text-center text-red-600 font-medium">{voiceError}</p>
          </div>
        )}

        {/* 장바구니 요약 */}
        {items.length > 0 && (
          <div className="mt-8 bg-white rounded-2xl shadow-lg border-2 border-slate-300 p-6 max-w-md mx-auto">
            <h3 className="text-3xl font-bold mb-4 text-slate-900 flex items-center gap-2">
              <span>🛒</span>
              <span>장바구니</span>
            </h3>
            <div className="space-y-3">
              {items.map((item) => (
                <div key={item.menuItem.name} className="flex justify-between items-center py-3 border-b-2 border-slate-200 last:border-0">
                  <div className="flex-1">
                    <span className="text-slate-900 font-bold text-lg">{item.menuItem.name}</span>
                    <span className="text-slate-700 ml-2 font-semibold text-base">x{item.quantity}</span>
                  </div>
                  <span className="font-bold text-slate-900 text-lg">{((item.menuItem.price || 0) * item.quantity).toLocaleString()}원</span>
                </div>
              ))}
            </div>
            <div className="border-t-2 border-slate-400 mt-4 pt-4 flex justify-between items-center">
              <span className="text-2xl font-bold text-slate-900">총액</span>
              <span className="text-3xl font-bold text-blue-600">{getTotalAmount().toLocaleString()}원</span>
            </div>
          </div>
        )}

        {/* 뒤로가기 버튼 */}
        <div className="flex justify-center mt-8">
          <button
            onClick={() => router.push('/')}
            className="px-10 py-4 bg-blue-600 hover:bg-blue-700 rounded-xl font-bold text-xl text-white transition-all shadow-lg hover:shadow-xl border-2 border-blue-800 hover:scale-105"
          >
            ← 처음으로
          </button>
        </div>
      </div>
    </div>
  );
}
