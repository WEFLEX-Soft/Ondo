import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate, Link } from 'react-router-dom';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { authApi } from '@/api/authApi';
import { GraduationCap, Baby, House } from 'lucide-react';

// 유효성 검사 규칙
const signupSchema = z
  .object({
    name: z.string().min(2, '이름은 2글자 이상이어야 합니다.'),
    email: z.string().email('올바른 이메일 형식을 입력해주세요.'),
    authCode: z.string().optional(),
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
    role: z.enum(['ROLE_TEACHER', 'ROLE_STUDENT', 'ROLE_PARENT'] as const, {
      message: '회원 유형을 선택해주세요.',
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: '비밀번호가 일치하지 않습니다.',
    path: ['confirmPassword'],
  });

type SignupFormInputs = z.infer<typeof signupSchema>;

export default function SignupPage() {
  const navigate = useNavigate();

  // 상태 관리
  const [isEmailSent, setIsEmailSent] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [verificationToken, setVerificationToken] = useState('');

  const {
    register,
    handleSubmit,
    watch,
    trigger,
    getValues,
    setError,
    formState: { errors, isSubmitting, touchedFields },
  } = useForm<SignupFormInputs>({
    resolver: zodResolver(signupSchema),
    mode: 'onChange',
  });

  const watchAll = watch();

  // 이메일 인증번호 전송
  const handleSendEmail = async () => {
    const isEmailValid = await trigger('email');
    if (!isEmailValid) return;

    const email = getValues('email');
    try {
      await authApi.sendVerificationEmail(email);
      setIsEmailSent(true);
      alert('인증번호가 발송되었습니다. 이메일을 확인해주세요.');
    } catch (error: any) {
      alert(error.response?.data?.message || '인증번호 발송 실패');
    }
  };

  // 인증번호 확인
  const handleVerifyCode = async () => {
    const email = getValues('email');
    const code = getValues('authCode');

    if (!code) {
      setError('authCode', { message: '인증번호를 입력해주세요.' });
      return;
    }

    try {
      const response = await authApi.confirmVerificationCode({ email, code });

      if (response && response.token) {
        setVerificationToken(response.token);
        setIsVerified(true);
        alert('이메일 인증이 완료되었습니다!');
      } else {
        console.error('토큰이 없습니다:', response);
        alert('인증은 성공했으나 토큰을 받지 못했습니다.');
      }
    } catch (error: any) {
      setError('authCode', { message: '인증번호가 올바르지 않습니다.' });
    }
  };

  // 회원가입 요청
  const onSubmit = async (data: SignupFormInputs) => {
    if (!isVerified || !verificationToken) {
      alert('이메일 인증을 먼저 완료해주세요.');
      return;
    }

    try {
      await authApi.signup({
        email: data.email,
        username: data.name,
        password: data.password,
        confirmPassword: data.confirmPassword,
        token: verificationToken,
        role: data.role,
        // name, phone은 백엔드 RegisterRequest에 없으면 생략될 수 있습니다.
        // 현재 RegisterRequest에는 email, password, confirmPassword, token만 보임
      });

      alert('회원가입 완료! 로그인 페이지로 이동합니다.');
      navigate('/login');
    } catch (error: any) {
      console.error(error);
      alert(
        error.response?.data?.message || '회원가입 중 오류가 발생했습니다.',
      );
    }
  };

  const getSuccessMessage = (field: keyof SignupFormInputs) => {
    if (!touchedFields[field] || !watchAll[field]) return undefined;
    if (errors[field]) return undefined;

    switch (field) {
      case 'name':
        return '사용 가능한 이름입니다.';
      case 'email':
        return isVerified
          ? '인증이 완료되었습니다.'
          : '올바른 이메일 형식입니다.';
      case 'phone':
        return '올바른 휴대폰 번호입니다.';
      case 'password':
        return '안전한 비밀번호입니다.';
      case 'confirmPassword':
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
            온도와 함께 따뜻한 기록을 시작해보세요.
          </p>
        </div>

        <div className="bg-white/80 backdrop-blur-xl py-8 px-8 shadow-xl border border-white/50 rounded-3xl">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700">
                회원 유형
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  {
                    value: 'ROLE_TEACHER',
                    label: '교사',
                    icon: <GraduationCap />,
                  },
                  { value: 'ROLE_STUDENT', label: '학생', icon: <Baby /> },
                  { value: 'ROLE_PARENT', label: '학부모', icon: <House /> },
                ].map((role) => (
                  <label
                    key={role.value}
                    className={`cursor-pointer border rounded-xl p-3 flex flex-col items-center justify-center gap-1 transition-all ${
                      watchAll.role === role.value
                        ? 'bg-primary-50 border-primary-500 text-primary-700 ring-2 ring-primary-100'
                        : 'bg-white border-gray-200 text-gray-500 hover:bg-gray-50'
                    }`}
                  >
                    <input
                      type="radio"
                      value={role.value}
                      {...register('role')}
                      className="hidden"
                    />
                    <span className="text-2xl">{role.icon}</span>
                    <span className="text-sm font-bold">{role.label}</span>
                  </label>
                ))}
              </div>
              {errors.role && (
                <p className="text-xs text-red-500 font-medium px-1">
                  {errors.role.message}
                </p>
              )}
            </div>

            {/* 이름 입력 */}
            <Input
              label="이름"
              placeholder="홍길동"
              error={errors.name?.message}
              success={getSuccessMessage('name')}
              {...register('name')}
              className="bg-gray-50/50"
            />

            {/* 이메일 & 인증 버튼 */}
            <div className="flex flex-col gap-1.5">
              {/* 1. 라벨을 Input 컴포넌트 밖으로 뺍니다. */}
              <label className="text-sm font-semibold text-gray-700">
                이메일 (아이디)
              </label>

              {/* 2. items-end 대신 items-start를 사용하여 상단 정렬을 맞춥니다. */}
              <div className="flex items-start gap-2">
                <div className="flex-1">
                  <Input
                    // label 속성을 제거합니다 (위에서 직접 렌더링하므로)
                    type="email"
                    placeholder="teacher@school.edu"
                    error={errors.email?.message}
                    success={getSuccessMessage('email')}
                    disabled={isVerified}
                    {...register('email')}
                    className="bg-gray-50/50"
                  />
                </div>
                <Button
                  type="button"
                  onClick={handleSendEmail}
                  disabled={isVerified}
                  // 3. 버튼 높이를 Input과 동일한 h-12로 맞추고, 불필요한 마진(mb-1)을 제거합니다.
                  className="h-12 w-24 shrink-0"
                >
                  {isEmailSent ? '재전송' : '인증'}
                </Button>
              </div>
            </div>

            {/* 인증번호 입력 (발송 시 표시) */}
            {isEmailSent && !isVerified && (
              <div className="flex items-start gap-2 animate-in fade-in slide-in-from-top-2">
                <div className="flex-1">
                  <Input
                    placeholder="인증번호 6자리"
                    error={errors.authCode?.message}
                    {...register('authCode')}
                    className="bg-gray-50/50"
                  />
                </div>
                <Button
                  type="button"
                  onClick={handleVerifyCode}
                  className="h-12 w-24 shrink-0"
                >
                  확인
                </Button>
              </div>
            )}

            {/* 전화번호 입력 */}
            <Input
              label="휴대폰 번호"
              placeholder="010-1234-5678"
              error={errors.phone?.message}
              success={getSuccessMessage('phone')}
              {...register('phone')}
              className="bg-gray-50/50"
            />

            {/* 비밀번호 입력 */}
            <Input
              label="비밀번호"
              type="password"
              placeholder="영문, 숫자, 특수문자 포함 8자 이상"
              error={errors.password?.message}
              success={getSuccessMessage('password')}
              {...register('password')}
              className="bg-gray-50/50"
            />

            {/* 비밀번호 확인 */}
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
              {isSubmitting ? '처리 중...' : '가입하기'}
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
        <p className="text-center text-xs text-gray-400 font-medium">
          © 2026 On-Do Platform. All rights reserved.
        </p>
      </div>
    </div>
  );
}
