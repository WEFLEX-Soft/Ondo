import { type ComponentProps, forwardRef, useState } from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { Check, AlertCircle, Eye, EyeOff } from 'lucide-react';

interface InputProps extends ComponentProps<'input'> {
  label?: string;
  error?: string;
  success?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, success, className, type, ...props }, ref) => {
    // 비밀번호 보이기/숨기기 상태 관리
    const [showPassword, setShowPassword] = useState(false);

    // 현재 입력 타입이 'password'인지 확인
    const isPasswordType = type === 'password';

    // 실제 input에 적용할 type (비밀번호 보기 상태면 'text', 아니면 원래 type)
    const currentType = isPasswordType && showPassword ? 'text' : type;

    return (
      <div className="flex flex-col gap-1.5 w-full">
        {label && (
          <label className="text-sm font-semibold text-gray-700">{label}</label>
        )}

        <div className="relative">
          <input
            ref={ref}
            type={currentType}
            className={twMerge(
              clsx(
                'flex h-12 w-full rounded-xl border bg-white px-3 py-2 text-sm placeholder:text-gray-400 outline-none transition-all duration-200',
                'border-gray-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-100',

                isPasswordType && (error || success)
                  ? 'pr-20'
                  :
                    isPasswordType || error || success
                    ? 'pr-10'
                    : '',

                // 에러 상태
                error &&
                  'border-red-500 focus:border-red-500 focus:ring-red-100 bg-red-50/30',
                // 성공 상태
                !error &&
                  success &&
                  'border-green-500 focus:border-green-500 focus:ring-green-100 bg-green-50/30',
                className,
              ),
            )}
            {...props}
          />

          {/* 우측 아이콘 영역*/}
          <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
            {isPasswordType && (
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-gray-400 hover:text-gray-600 focus:outline-none transition-colors p-1"
                tabIndex={-1}
              >
                {showPassword ? (
                  <EyeOff className="w-5 h-5" />
                ) : (
                  <Eye className="w-5 h-5" />
                )}
              </button>
            )}

            {(error || success) && (
              <div className="pointer-events-none select-none">
                {error && <AlertCircle className="text-red-500 w-5 h-5" />}
                {!error && success && (
                  <Check className="text-green-500 w-5 h-5" />
                )}
              </div>
            )}
          </div>
        </div>

        <div className="min-h-[1.25rem] px-1">
          {error ? (
            <p className="text-xs text-red-500 font-medium animate-in fade-in slide-in-from-top-1 duration-200">
              {error}
            </p>
          ) : success ? (
            <p className="text-xs text-green-600 font-medium animate-in fade-in slide-in-from-top-1 duration-200">
              {success}
            </p>
          ) : null}
        </div>
      </div>
    );
  },
);
Input.displayName = 'Input';
