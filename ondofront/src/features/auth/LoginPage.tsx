import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate, Link } from 'react-router-dom';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { useAuthStore } from '@/stores/authStore';

// 로그인 유효성 검사 스키마
const loginSchema = z.object({
  email: z.string().min(1, '아이디(이메일)를 입력해주세요.'),
  password: z.string().min(1, '비밀번호를 입력해주세요.'),
});

type LoginFormInputs = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const navigate = useNavigate();
  const { login, isAuthenticated, user } = useAuthStore();
  const [loginError, setLoginError] = useState<string | null>(null);

  const [isFindIdOpen, setIsFindIdOpen] = useState(false);
  const [isFindPwOpen, setIsFindPwOpen] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormInputs>({
    resolver: zodResolver(loginSchema),
  });

  // 로그인 제출 핸들러
  const onSubmit = async (data: LoginFormInputs) => {
    setLoginError(null);
    try {
      await login(data);
      // 네비게이션 로직은 useEffect로 이동
    } catch (error) {
      console.error(error);
      setLoginError('아이디 또는 비밀번호가 올바르지 않습니다.');
    }
  };

  // 인증 상태에 따른 리디렉션 처리
  useEffect(() => {
    // 1. 로그인이 되었고(isAuthenticated), 유저 정보가 로드되었는지(user) 확인
    if (isAuthenticated && user) {
      console.log(`User Logged In: ${user.name} (${user.role})`);

      switch (user.role) {
        case 'teacher':
          navigate('/teacher', { replace: true });
          break;
        case 'parent':
          navigate('/parent', { replace: true });
          break;
        case 'student':
          // App.tsx 라우트 설정이 '/students'로 되어있으므로 주의
          navigate('/students', { replace: true });
          break;
        default:
          // 역할이 없거나 불명확할 경우 메인 혹은 에러 페이지로
          console.warn('Unknown role:', user.role);
          navigate('/main', { replace: true });
          break;
      }
    }
  }, [isAuthenticated, user, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-50 via-white to-orange-100 px-4">
      <div className="w-full max-w-[420px] space-y-8">
        {/* 로고 영역 */}
        <div className="text-center space-y-2 animate-in slide-in-from-bottom-4 duration-500">
          <div className="inline-flex justify-center items-center w-16 h-16 bg-primary-100 rounded-2xl mb-4 shadow-inner">
            <img 
              src="/ondoLogo.png" 
              alt="Logo" 
              className="w-10 h-10 object-contain" 
            />
          </div>
          <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">
            온도<span className="text-primary-500">.</span>
          </h1>
          <p className="text-gray-500 text-sm font-medium">
            교사와 학생, 학부모의 따뜻한 소통 공간
          </p>
        </div>

        <div className="bg-white/80 backdrop-blur-xl p-8 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white/50 animate-in zoom-in-95 duration-500 delay-75">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {loginError && (
              <div className="bg-red-100 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-center text-sm">
                {loginError}
              </div>
            )}
            <div className="space-y-4">
              <Input
                label="아이디"
                type="text"
                placeholder="이메일 형식의 아이디를 입력하세요"
                error={errors.email?.message}
                {...register('email')}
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

        <p className="text-center text-xs text-gray-400 font-medium">
          © 2026 On-Do Platform. All rights reserved.
        </p>
      </div>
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
