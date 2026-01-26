import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { apiClient } from '@/api/apiClient';
import { useNavigate } from 'react-router-dom';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useState } from 'react';
import { School } from 'lucide-react';

// 반 생성 폼 유효성 검사 스키마
const classSchema = z.object({
  name: z.string().min(1, '반 이름을 입력해주세요.'),
  year: z.number(),
  grade: z.number().min(1, '학년을 입력해주세요.'),
  description: z.string().optional(),
});

type ClassFormInputs = z.infer<typeof classSchema>;

export default function ClassSettingsPage() {
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ClassFormInputs>({
    resolver: zodResolver(classSchema),
    defaultValues: {
      year: new Date().getFullYear(),
    },
  });

  const onSubmit = async (data: ClassFormInputs) => {
    setError(null);
    try {
      // API 요청: POST /api/v1/classrooms
      await apiClient.post('/api/v1/classrooms', data);

      alert('🎉 새로운 반이 성공적으로 생성되었습니다!');
      
      // 성공 후 대시보드로 이동하거나, 목록을 새로고침하는 등의 로직 추가
      // 여기서는 대시보드로 이동하도록 설정
      navigate('/teacher');
      // window.location.reload(); // 또는 페이지를 새로고침하여 새 데이터를 반영

    } catch (err: any) {
      console.error('반 생성 실패:', err);
      if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else {
        setError('반 생성에 실패했습니다. 다시 시도해주세요.');
      }
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-left space-y-2 mb-8">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <School size={32} className="text-primary-500" />
            반 생성 및 설정
        </h1>
        <p className="text-gray-500">새로운 반을 생성하고 관리합니다. 가장 먼저 시작해야 할 작업이에요!</p>
      </div>

      <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <h2 className="text-lg font-bold text-gray-800 border-b border-gray-100 pb-4">✏️ 새 반 정보 입력</h2>
          
          {error && (
            <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm border border-red-100">
              {error}
            </div>
          )}

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
                <Input
                    label="연도"
                    type="number"
                    placeholder="예: 2024"
                    error={errors.year?.message}
                    {...register('year', { valueAsNumber: true })}
                />
                <Input
                    label="학년"
                    type="number"
                    placeholder="예: 1"
                    error={errors.grade?.message}
                    {...register('grade', { valueAsNumber: true })}
                />
            </div>
            <Input
              label="반 이름"
              type="text"
              placeholder="예: 햇님반"
              error={errors.name?.message}
              {...register('name')}
            />
            <Input
              label="반 설명 (선택 사항)"
              type="text"
              placeholder="예: 1학년 햇님반입니다."
              error={errors.description?.message}
              {...register('description')}
            />
          </div>
          
          <div className="pt-6 border-t border-gray-100 flex justify-end">
            <Button
              type="submit"
              className="h-11 text-base font-bold min-w-[120px]"
              disabled={isSubmitting}
            >
              {isSubmitting ? '생성 중...' : '반 생성하기'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
