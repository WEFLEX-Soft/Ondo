import { useState, useEffect } from 'react';
import { Save, Pencil, Star, Heart, MessageCircle, Smile } from 'lucide-react';
import { Button } from '@/components/ui/Button'; // 기존 버튼 컴포넌트 사용
import { apiClient } from '@/api/apiClient';
import { useAuthStore } from '@/stores/authStore';

interface StudentIntroData {
  nickname: string;
  dream: string;
  favoriteFood: string;
  favoriteSubject: string;
  hobby: string;
  strength: string;
  teacherMessage: string;
}

export default function StudentIntro() {
  const { currentClassId } = useAuthStore();
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 초기 데이터 상태
  const [formData, setFormData] = useState<StudentIntroData>({
    nickname: '',
    dream: '',
    favoriteFood: '',
    favoriteSubject: '',
    hobby: '',
    strength: '',
    teacherMessage: '',
  });

  // 데이터 불러오기 (기존에 작성한게 있다면)
  useEffect(() => {
    const fetchIntro = async () => {
      if (!currentClassId) return;

      try {
        // API 엔드포인트는 백엔드 상황에 맞춰 수정해주세요.
        // 예: GET /students/{classId}/me/intro
        const response = await apiClient.get(
          `/students/${currentClassId}/me/intro`,
        );
        if (response.data && response.data.success && response.data.data) {
          setFormData(response.data.data);
        }
      } catch (error) {
        // 아직 작성한 적이 없으면 에러가 날 수 있으니 조용히 넘어가거나 로그만 찍음
        console.log('작성된 자기소개서가 없습니다.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchIntro();
  }, [currentClassId]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async () => {
    if (!currentClassId) return;
    setIsSubmitting(true);

    try {
      // API 엔드포인트 수정 필요 (POST 또는 PUT)
      // 예: POST /students/{classId}/me/intro
      await apiClient.post(`/students/${currentClassId}/me/intro`, formData);
      alert('자기소개서가 멋지게 저장되었어요! 👏');
    } catch (error) {
      console.error('저장 실패:', error);
      alert('저장에 실패했어요. 선생님께 말씀드려주세요.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="p-10 text-center text-gray-500">
        정보를 불러오는 중... 냥냥 🐱
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* 1. 헤더 섹션 */}
      <div className="text-center space-y-2 mb-8">
        <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 flex items-center justify-center gap-3">
          {/* <span className="bg-yellow-100 p-2 rounded-2xl">🐥</span> */}
          나를 소개해요!
        </h1>
        <p className="text-lg text-gray-500">
          선생님과 친구들에게 나에 대해 알려주세요.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* 2. 기본 정보 카드 */}
        <div className="bg-white p-6 rounded-3xl shadow-lg border border-gray-100 space-y-6">
          <div className="flex items-center gap-2 border-b pb-4">
            <Smile className="text-orange-500" />
            <h2 className="text-xl font-bold text-gray-800">기본 정보</h2>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">
                내 별명은?
              </label>
              <input
                type="text"
                name="nickname"
                value={formData.nickname}
                onChange={handleChange}
                placeholder="예) 척척박사, 스마일맨"
                className="w-full px-4 py-3 rounded-xl bg-gray-50 border-transparent focus:bg-white focus:ring-2 focus:ring-primary-200 transition-all outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">
                나의 장래희망은?
              </label>
              <input
                type="text"
                name="dream"
                value={formData.dream}
                onChange={handleChange}
                placeholder="예) 요리사, 유튜버, 선생님"
                className="w-full px-4 py-3 rounded-xl bg-gray-50 border-transparent focus:bg-white focus:ring-2 focus:ring-primary-200 transition-all outline-none"
              />
            </div>
          </div>
        </div>

        {/* 3. 좋아하는 것 카드 */}
        <div className="bg-white p-6 rounded-3xl shadow-lg border border-gray-100 space-y-6">
          <div className="flex items-center gap-2 border-b pb-4">
            <Heart className="text-pink-500" />
            <h2 className="text-xl font-bold text-gray-800">
              내가 좋아하는 것
            </h2>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">
                가장 좋아하는 음식
              </label>
              <input
                type="text"
                name="favoriteFood"
                value={formData.favoriteFood}
                onChange={handleChange}
                placeholder="급식 메뉴 중에도 있어?"
                className="w-full px-4 py-3 rounded-xl bg-gray-50 border-transparent focus:bg-white focus:ring-2 focus:ring-pink-200 transition-all outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">
                가장 재밌는 과목
              </label>
              <input
                type="text"
                name="favoriteSubject"
                value={formData.favoriteSubject}
                onChange={handleChange}
                placeholder="체육? 미술? 수학?"
                className="w-full px-4 py-3 rounded-xl bg-gray-50 border-transparent focus:bg-white focus:ring-2 focus:ring-pink-200 transition-all outline-none"
              />
            </div>
          </div>
        </div>

        {/* 4. 나의 장점 및 취미 (넓은 카드) */}
        <div className="md:col-span-2 bg-white p-6 rounded-3xl shadow-lg border border-gray-100 space-y-6">
          <div className="flex items-center gap-2 border-b pb-4">
            <Star className="text-yellow-500" />
            <h2 className="text-xl font-bold text-gray-800">나를 뽐내봐요</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">
                나의 취미는? (집에서 주로 뭐해?)
              </label>
              <input
                type="text"
                name="hobby"
                value={formData.hobby}
                onChange={handleChange}
                placeholder="게임, 그림그리기, 레고 조립..."
                className="w-full px-4 py-3 rounded-xl bg-gray-50 border-transparent focus:bg-white focus:ring-2 focus:ring-yellow-200 transition-all outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">
                나의 장점은? (이건 내가 최고!)
              </label>
              <input
                type="text"
                name="strength"
                value={formData.strength}
                onChange={handleChange}
                placeholder="친구 말을 잘 들어줘요, 달리기를 잘해요"
                className="w-full px-4 py-3 rounded-xl bg-gray-50 border-transparent focus:bg-white focus:ring-2 focus:ring-yellow-200 transition-all outline-none"
              />
            </div>
          </div>
        </div>

        {/* 5. 선생님께 보내는 비밀 편지 */}
        <div className="md:col-span-2 bg-gradient-to-br from-primary-50 to-orange-50 p-6 rounded-3xl shadow-inner border border-primary-100 space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <MessageCircle className="text-primary-600" />
            <h2 className="text-xl font-bold text-primary-800">
              선생님께 하고 싶은 말
            </h2>
          </div>
          <p className="text-sm text-primary-600 mb-4">
            비밀 이야기나 바라는 점이 있다면 선생님께만 살짝 알려주세요.
          </p>
          <textarea
            name="teacherMessage"
            value={formData.teacherMessage}
            onChange={handleChange}
            placeholder="선생님, 사실 저는요..."
            className="w-full h-32 px-4 py-4 rounded-xl bg-white/80 border-transparent focus:bg-white focus:ring-2 focus:ring-primary-300 transition-all outline-none resize-none text-gray-800 placeholder:text-gray-400"
          />
        </div>
      </div>

      {/* 저장 버튼 */}
      <div className="flex justify-center pt-6 pb-12">
        <Button
          onClick={handleSubmit}
          disabled={isSubmitting}
          className="px-12 py-6 text-lg rounded-2xl shadow-xl hover:scale-105 transition-transform"
        >
          {isSubmitting ? (
            '저장 중...'
          ) : (
            <>
              <Pencil className="mr-2" /> 다 썼어요! 저장하기
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
