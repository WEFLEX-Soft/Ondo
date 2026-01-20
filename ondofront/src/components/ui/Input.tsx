import { type ComponentProps, forwardRef } from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { Check, AlertCircle } from 'lucide-react';

interface InputProps extends ComponentProps<'input'> {
  label?: string;
  error?: string;
  success?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, success, className, ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1.5 w-full">
        {label && (
          <label className="text-sm font-semibold text-gray-700">{label}</label>
        )}

        <div className="relative">
          <input
            ref={ref}
            className={twMerge(
              clsx(
                'flex h-12 w-full rounded-xl border bg-white px-3 py-2 text-sm placeholder:text-gray-400 outline-none transition-all duration-200',
                // 기본 상태
                'border-gray-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-100',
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

          {/* 우측 아이콘 표시 (성공/실패) */}
          <div className="absolute right-3 top-1/2 -translate-y-1/2 text-sm pointer-events-none">
            {error && <AlertCircle className="text-red-500 w-5 h-5" />}
            {!error && success && <Check className="text-green-500 w-5 h-5" />}
          </div>
        </div>

        {/* 높이 고정 (Layout Shift 방지) 
           메시지가 있든 없든 항상 20px(min-h-[1.25rem])의 공간을 차지하게
        */}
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
