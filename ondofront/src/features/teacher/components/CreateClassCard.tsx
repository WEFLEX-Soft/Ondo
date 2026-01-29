import { PlusCircle } from 'lucide-react';

const CreateClassCard = () => {
  const handleClick = () => {
    // TODO: 새 반 생성 페이지 또는 모달로 이동하는 로직 구현
    alert('새 반 생성 기능 구현 예정');
  };

  return (
    <button
      onClick={handleClick}
      className="w-full max-w-sm p-6 bg-white border-2 border-dashed border-gray-300 rounded-2xl flex flex-col items-center justify-center text-center hover:border-primary-500 hover:bg-primary-50 transition-all group"
    >
      <div className="p-3 mb-4 bg-gray-100 rounded-full group-hover:bg-primary-100 transition-colors">
        <PlusCircle className="w-8 h-8 text-gray-500 group-hover:text-primary-600 transition-colors" />
      </div>
      <h3 className="text-xl font-bold text-gray-600 group-hover:text-primary-700 transition-colors">
        새 반 생성하기
      </h3>
      <p className="text-sm text-gray-400 mt-1">새로운 학급을 만들어 학생들을 초대하세요.</p>
    </button>
  );
};

export default CreateClassCard;