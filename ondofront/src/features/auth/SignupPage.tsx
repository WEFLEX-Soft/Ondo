import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate, Link } from 'react-router-dom';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

// 유효성 검사 규칙
const signupSchema = z
  .object({
    name: z.string().min(2, '이름은 2글자 이상이어야 합니다.'),
    email: z.string().email('올바른 이메일 형식을 입력해주세요.'),
    phone: z
      .string()
      .regex(/^010-\d{4}-\d{4}$/, '010-0000-0000 형식으로 입력해주세요.'),
    password: z
      .string()
      .min(8, '8자 이상이어야 합니다.')
      .regex(/[a-zA-Z]/, '영문자가 포함되어야 합니다.')
      .regex(/[0-9]/, '숫자가 포함되어야 합니다.')
      .regex(/[^a-zA-Z0-9]/, '특수문자가 포함되어야 합니다.'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: '비밀번호가 일치하지 않습니다.',
    path: ['confirmPassword'],
  });

type SignupFormInputs = z.infer<typeof signupSchema>;

export default function SignupPage() {
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting, touchedFields },
  } = useForm<SignupFormInputs>({
    resolver: zodResolver(signupSchema),
    mode: 'onChange',
  });

  // 실시간 입력값 가져오기
  const watchAll = watch();

  const onSubmit = async (data: SignupFormInputs) => {
    console.log('회원가입 요청:', data);
    await new Promise((resolve) => setTimeout(resolve, 1500));
    alert('회원가입 완료! 로그인 페이지로 이동합니다.');
    navigate('/login');
  };

  // 성공 메시지 판별 함수
  const getSuccessMessage = (field: keyof SignupFormInputs) => {
    // 1. 사용자가 건드리지 않았거나 값이 비어있으면 표시 안 함
    if (!touchedFields[field] || !watchAll[field]) return undefined;

    // 2. 에러가 있다면 표시 안 함 (Input 컴포넌트가 에러를 우선 표시함)
    if (errors[field]) return undefined;

    // 3. 각 필드별 성공 메시지
    switch (field) {
      case 'name':
        return '사용 가능한 이름입니다.';
      case 'email':
        return '올바른 이메일 형식입니다.';
      case 'phone':
        return '올바른 휴대폰 번호입니다.';
      case 'password':
        return '안전한 비밀번호입니다.';
      case 'confirmPassword':
        // 비밀번호 확인은 값이 있고, 비밀번호와 일치할 때만
        return watchAll.password === watchAll.confirmPassword
          ? '비밀번호가 일치합니다.'
          : undefined;
      default:
        return undefined;
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-50 via-white to-orange-100 py-12 px-4">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">
            회원가입
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            온도(Ondo)와 함께 따뜻한 기록을 시작해보세요.
          </p>
        </div>

        <div className="bg-white/80 backdrop-blur-xl py-8 px-8 shadow-xl border border-white/50 rounded-3xl">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-1">
            {' '}
            <Input
              label="이름"
              placeholder="홍길동"
              error={errors.name?.message}
              success={getSuccessMessage('name')}
              {...register('name')}
              className="bg-gray-50/50"
            />
            <Input
              label="이메일 (아이디)"
              type="email"
              placeholder="teacher@school.edu"
              error={errors.email?.message}
              success={getSuccessMessage('email')}
              {...register('email')}
              className="bg-gray-50/50"
            />
            <Input
              label="휴대폰 번호"
              placeholder="010-1234-5678"
              error={errors.phone?.message}
              success={getSuccessMessage('phone')}
              {...register('phone')}
              className="bg-gray-50/50"
            />
            <Input
              label="비밀번호"
              type="password"
              placeholder="영문, 숫자, 특수문자 포함 8자 이상"
              error={errors.password?.message}
              success={getSuccessMessage('password')}
              {...register('password')}
              className="bg-gray-50/50"
            />
            <Input
              label="비밀번호 확인"
              type="password"
              placeholder="비밀번호 재입력"
              error={errors.confirmPassword?.message}
              success={getSuccessMessage('confirmPassword')}
              {...register('confirmPassword')}
              className="bg-gray-50/50"
            />
            <Button
              type="submit"
              className="w-full h-12 text-lg font-bold mt-6 shadow-lg shadow-primary-500/20"
              disabled={isSubmitting}
            >
              {isSubmitting ? '가입 처리 중...' : '가입하기'}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-500">
              이미 계정이 있으신가요?{' '}
              <Link
                to="/login"
                className="font-medium text-primary-600 hover:text-primary-500 hover:underline"
              >
                로그인하러 가기
              </Link>
            </p>
          </div>
        </div>
        {/* 하단 저작권 표시 */}
        <p className="text-center text-xs text-gray-400 font-medium">
          © 2026 On-Do Platform. All rights reserved.
        </p>
      </div>
    </div>
  );
}
