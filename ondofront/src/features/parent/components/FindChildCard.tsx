import { useState } from 'react';
import { UserPlus, Loader, AlertTriangle, CheckCircle } from 'lucide-react';
import { connectFamilyRelation } from '@/api/parentApi';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

const FindChildCard = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [childAccountId, setChildAccountId] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!childAccountId.trim()) {
      setError('자녀의 계정 ID를 입력해주세요.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setSuccess(null);

    try {
      await connectFamilyRelation(childAccountId);
      setSuccess('자녀와 성공적으로 연결되었습니다! 2초 후 페이지를 새로고침합니다...');
      setTimeout(() => {
        window.location.reload();
      }, 2000);
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || '자녀 연결에 실패했습니다. ID를 다시 확인해주세요.';
      setError(errorMsg);
      setIsLoading(false);
    }
  };

  const handleModalClose = () => {
    if (isLoading) return; // 로딩 중에는 닫기 방지
    setIsModalOpen(false);
    setError(null);
    setSuccess(null);
    setChildAccountId('');
  };

  return (
    <>
      {/* 카드 형태의 버튼 */}
      <div className="flex items-center justify-center">
        <button
          onClick={() => setIsModalOpen(true)}
          className="w-full max-w-sm h-full p-6 bg-white border-2 border-dashed border-gray-300 rounded-2xl flex flex-col items-center justify-center text-center hover:border-green-500 hover:bg-green-50 transition-all group"
        >
          <div className="p-3 mb-4 bg-gray-100 rounded-full group-hover:bg-green-100 transition-colors">
            <UserPlus className="w-8 h-8 text-gray-500 group-hover:text-green-600 transition-colors" />
          </div>
          <h3 className="text-xl font-bold text-gray-600 group-hover:text-green-700 transition-colors">
            자녀 추가하기
          </h3>
          <p className="text-sm text-gray-400 mt-1">새로운 자녀를 연결하여 소식을 받으세요.</p>
        </button>
      </div>

      {/* 자녀 추가 모달 */}
      <Modal isOpen={isModalOpen} onClose={handleModalClose} title="자녀 추가하기">
        <form onSubmit={handleSubmit} className="space-y-4">
          <p className="text-sm text-gray-600">
            선생님께 전달받은 자녀의 계정 ID를 입력해주세요.
          </p>
          <Input
            label="자녀 계정 ID"
            id="childAccountId"
            value={childAccountId}
            onChange={(e) => setChildAccountId(e.target.value)}
            placeholder="예: ondo_student_1"
            disabled={isLoading}
            autoFocus
          />
          {error && (
            <div className="flex items-center gap-2 text-sm text-red-600 p-2 bg-red-50 rounded-md">
              <AlertTriangle size={16} /> {error}
            </div>
          )}
          {success && (
            <div className="flex items-center gap-2 text-sm text-green-600 p-2 bg-green-50 rounded-md">
              <CheckCircle size={16} /> {success}
            </div>
          )}
          <div className="pt-4 flex justify-end gap-2">
            <Button variant="ghost" type="button" onClick={handleModalClose} disabled={isLoading}>
              취소
            </Button>
            <Button type="submit" disabled={isLoading} className="min-w-[100px]">
              {isLoading ? (
                <Loader className="animate-spin" size={16} />
              ) : (
                '연결하기'
              )}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
};

export default FindChildCard;