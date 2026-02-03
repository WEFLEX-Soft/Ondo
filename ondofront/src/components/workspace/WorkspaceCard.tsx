import { useNavigate } from 'react-router-dom';
import { Building, ChevronRight } from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';

// 이 컴포넌트가 받을 데이터의 모양 정의
interface Workspace {
  id: number;
  name: string;
  year: number;
  teacher: {
    username: string;
  };
  myRole: string; // "TEACHER", "PARENT", "STUDENT"
  role: 'teacher' | 'parent' | 'student'; // 로그인한 사용자의 실제 역할
}

interface WorkspaceCardProps {
  workspace: Workspace;
}

// 역할에 따른 부가 정보와 스타일
const roleDetails: { [key: string]: { color: string; prefix: string } } = {
  TEACHER: { color: 'bg-primary-500 text-white', prefix: '담임교사' },
  PARENT: { color: 'bg-green-500 text-white', prefix: '학부모' },
  STUDENT: { color: 'bg-blue-500 text-white', prefix: '' },
};


const WorkspaceCard = ({ workspace }: WorkspaceCardProps) => {
  const navigate = useNavigate();
  const { setCurrentClassId } = useAuthStore();

  const handleCardClick = () => {
    // 반 ID를 스토어에 저장
    setCurrentClassId(workspace.id);
    // 로그인한 사람의 전체 역할(workspace.role)에 따라 대시보드로 이동
    if (workspace.role === 'teacher') {
      navigate('/teacher');
    } else if (workspace.role === 'student') {
      navigate('/students'); // '/student' -> '/students'로 수정
    } else if (workspace.role === 'parent') {
      navigate('/parent');
    }
  };
  
  const detailInfo = roleDetails[workspace.myRole] || {};

  return (
    <button
      onClick={handleCardClick}
      className="w-full max-w-sm p-6 bg-white border border-gray-200 rounded-2xl flex items-center gap-5 text-left hover:shadow-lg hover:border-primary-300 transition-all transform hover:-translate-y-1"
    >
      <div className="p-3 bg-gray-100 rounded-lg">
        <Building className="w-6 h-6 text-gray-600" />
      </div>
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-1">
          <h3 className="text-xl font-bold text-gray-800">
            {`${workspace.name}`}
          </h3>
          <span className={`px-2 py-0.5 text-xs font-bold rounded-full ${detailInfo.color}`}>
            {workspace.year}
          </span>
        </div>
        <p className="text-sm font-semibold text-gray-500">
          {detailInfo.prefix && `${detailInfo.prefix} | `}{workspace.teacher.username} 선생님
        </p>
      </div>
      <ChevronRight className="w-6 h-6 text-gray-400" />
    </button>
  );
};

export default WorkspaceCard;
