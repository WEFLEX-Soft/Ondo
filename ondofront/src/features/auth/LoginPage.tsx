import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate, Link } from 'react-router-dom';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { useAuthStore } from '@/stores/authStore'; // 1. authStore 가져오기

// 로그인 유효성 검사 (loginId로 변경)
const loginSchema = z.object({
  loginId: z.string().min(1, '아이디를 입력해주세요.'), // 이메일 대신 loginId 사용
  password: z.string().min(1, '비밀번호를 입력해주세요.'),
});

type LoginFormInputs = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuthStore(); // 2. store에서 login 액션 가져오기
  const [loginError, setLoginError] = useState<string | null>(null); // 3. 로그인 에러 상태 추가
  
  const [isFindIdOpen, setIsFindIdOpen] = useState(false);
  const [isFindPwOpen, setIsFindPwOpen] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormInputs>({
    resolver: zodResolver(loginSchema),
  });

  // 4. onSubmit 함수를 실제 로그인 로직으로 교체
  const onSubmit = async (data: LoginFormInputs) => {
    setLoginError(null); // 에러 메시지 초기화
    try {
      // authStore의 login 액션 호출
      await login({
        username: data.loginId,
        password: data.password
      });
      
      // 로그인 성공 후, 스토어에서 사용자 역할 확인
      const userRole = useAuthStore.getState().user?.role;
      
      // 역할에 따라 다른 페이지로 이동
      if (userRole === 'teacher') {
        // navigate('/teacher/dashboard'); // 선생님 대시보드
        navigate('/main'); // 임시로 main으로 이동
      } else if (userRole === 'parent') {
        // navigate('/parent/dashboard'); // 학부모 대시보드
        navigate('/main'); // 임시로 main으로 이동
      } else {
        navigate('/main'); // 역할이 없거나 예외상황일 경우
      }

    } catch (error) {
      // 로그인 실패 시 에러 처리
      console.error(error);
      setLoginError('아이디 또는 비밀번호가 올바르지 않습니다.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-50 via-white to-orange-100 px-4">
      <div className="w-full max-w-[420px] space-y-8">
        {/* 로고 영역 */}
        <div className="text-center space-y-2 animate-in slide-in-from-bottom-4 duration-500">
          <div className="inline-flex justify-center items-center w-16 h-16 bg-primary-100 rounded-2xl mb-4 shadow-inner">
            {/* 임시 로고 아이콘 */}
            <span className="text-3xl">🌡️</span>
          </div>
          <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">
            온도 (On-Do)<span className="text-primary-500">.</span>
          </h1>
          <p className="text-gray-500 text-sm font-medium">
            서비스 한 줄 설명 여기에 작성할 예정.
          </p>
        </div>

        <div className="bg-white/80 backdrop-blur-xl p-8 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white/50 animate-in zoom-in-95 duration-500 delay-75">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* 5. 로그인 실패 에러 메시지 표시 */}
            {loginError && (
              <div className="bg-red-100 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-center text-sm">
                {loginError}
              </div>
            )}
            <div className="space-y-4">
              <Input
                label="아이디"
                type="text"
                placeholder="아이디를 입력하세요"
                error={errors.loginId?.message}
                {...register('loginId')}
                className="bg-gray-50/50 border-gray-200 focus:bg-white transition-all"
              />
              <Input
                label="비밀번호"
                type="password"
                placeholder="비밀번호를 입력하세요"
                error={errors.password?.message}
                {...register('password')}
                className="bg-gray-50/50 border-gray-200 focus:bg-white transition-all"
              />
            </div>

            <Button
              type="submit"
              className="w-full h-12 text-lg font-bold shadow-lg shadow-primary-500/30 hover:shadow-primary-500/40 transition-all transform hover:-translate-y-0.5"
              disabled={isSubmitting}
            >
              {isSubmitting ? '로그인 중...' : '시작하기'}
            </Button>
          </form>

          <div className="mt-8 pt-6 border-t border-gray-100 flex items-center justify-center gap-5 text-sm font-medium text-gray-500">
            <button
              onClick={() => setIsFindIdOpen(true)}
              className="hover:text-primary-600 transition-colors"
            >
              아이디 찾기
            </button>
            <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
            <button
              onClick={() => setIsFindPwOpen(true)}
              className="hover:text-primary-600 transition-colors"
            >
              비밀번호 찾기
            </button>
            <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
            <Link
              to="/signup"
              className="text-primary-600 hover:text-primary-700 font-bold hover:underline"
            >
              회원가입
            </Link>
          </div>
        </div>

        {/* 하단 저작권 표시 */}
        <p className="text-center text-xs text-gray-400 font-medium">
          © 2026 On-Do Platform. All rights reserved.
        </p>
      </div>
      {/* 아이디 찾기 */}
      <Modal
        isOpen={isFindIdOpen}
        onClose={() => setIsFindIdOpen(false)}
        title="아이디 찾기"
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-600 mb-4">
            가입 시 등록한 정보(전화번호 또는 보조 이메일)를 입력해주세요.
          </p>
          <Input placeholder="전화번호 입력 (예 : 010-0000-0000)" />
          <Input placeholder="보조이메일 입력 (예 : example@ondo.com)" />
          <Button
            className="w-full mt-2"
            onClick={() => alert('구현 예정입니다!')}
          >
            아이디 찾기
          </Button>
        </div>
      </Modal>
      {/* 비밀번호 찾기 */}
      <Modal
        isOpen={isFindPwOpen}
        onClose={() => setIsFindPwOpen(false)}
        title="비밀번호 재설정"
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-600 mb-4">
            가입하신 이메일 주소를 입력하시면
            <br />
            <strong>임시 비밀번호</strong>를 전송해 드립니다.
          </p>
          <Input placeholder="가입한 이메일 입력" />
          <Button
            className="w-full mt-2"
            onClick={() => alert('임시 비밀번호가 전송되었습니다.')}
          >
            임시 비밀번호 전송
          </Button>
        </div>
      </Modal>
    </div>
  );
}
