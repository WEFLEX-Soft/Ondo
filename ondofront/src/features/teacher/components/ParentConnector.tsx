import { useState } from 'react';
import {
  searchParentCandidates,
  createFamilyRelation,
  type ParentCandidate,
} from '@/api/teacherApi';
import { Loader, Search, UserPlus, CheckCircle, AlertTriangle } from 'lucide-react';

interface ParentConnectorProps {
  classroomId: number | null;
  student: any; // 학생 객체, 최소한 memberId와 name을 포함해야 함
}

export default function ParentConnector({ classroomId, student }: ParentConnectorProps) {
  const [parentCandidate, setParentCandidate] = useState<ParentCandidate | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [searched, setSearched] = useState(false);

  const handleSearch = async () => {
    if (!classroomId || !student?.name) {
      setError('학생 정보 또는 반 정보가 올바르지 않습니다.');
      return;
    }
    
    setIsLoading(true);
    setError(null);
    setSuccessMessage(null);
    setParentCandidate(null);
    setSearched(true);

    try {
      const candidates = await searchParentCandidates(classroomId, student.name);
      if (candidates && candidates.length > 0) {
        setParentCandidate(candidates[0]); // 첫 번째 후보자를 사용
      }
    } catch (e: any) {
      const errorMsg = e.response?.data?.message || '부모님 계정을 찾는 중 오류가 발생했습니다.';
      setError(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleConnect = async () => {
    if (!classroomId || !student?.memberId || !parentCandidate?.memberId) {
      setError('부모님을 연결하기 위한 정보가 부족합니다.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setSuccessMessage(null);

    try {
      await createFamilyRelation(classroomId, student.memberId, parentCandidate.memberId);
      setSuccessMessage(`${student.name} 학생과 ${parentCandidate.name}님이 성공적으로 연결되었습니다.`);
      setParentCandidate(null); // 연결 후 후보자 정보 초기화
    } catch (e: any) {
      const errorMsg = e.response?.data?.message || '연결 중 오류가 발생했습니다.';
      setError(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  // TODO: 이미 연결된 부모 정보를 props로 받아와서 표시하는 로직 추가
  // if (student.parent) {
  //   return (
  //     <div className="p-6 bg-green-50 rounded-2xl border border-green-200">
  //       <h3 className="text-lg font-bold text-gray-800 mb-2">연결된 부모님 정보</h3>
  //       <div className="flex items-center gap-4">
  //          <p className="text-gray-700"><span className="font-semibold">{student.parent.name}</span> ({student.parent.email})</p>
  //          <button className="text-sm text-red-500 hover:underline">연결 해제</button>
  //       </div>
  //     </div>
  //   )
  // }

  return (
    <div className="p-6 bg-white rounded-2xl border border-gray-100 shadow-sm">
      <h3 className="text-lg font-bold text-gray-800 mb-4">학부모 연결</h3>
      
      <div className="flex items-center gap-3 mb-4">
        <p className="text-sm text-gray-600">
          학생 이름(<span className="font-bold text-primary-600">{student?.name}</span>)으로 생성된 부모님 계정을 찾습니다.
        </p>
        <button
          onClick={handleSearch}
          disabled={isLoading}
          className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700 disabled:bg-gray-400 transition-colors"
        >
          {isLoading && !searched ? <Loader size={16} className="animate-spin" /> : <Search size={16} />}
          부모님 찾기
        </button>
      </div>

      {isLoading && searched && (
        <div className="flex items-center justify-center p-8 text-gray-500">
          <Loader size={20} className="animate-spin mr-2" />
          부모님 계정을 찾고 있습니다...
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 p-3 text-red-700 bg-red-50 rounded-lg">
          <AlertTriangle size={16} />
          <p className="text-sm font-semibold">{error}</p>
        </div>
      )}

      {successMessage && (
        <div className="flex items-center gap-2 p-3 text-green-700 bg-green-50 rounded-lg">
          <CheckCircle size={16} />
          <p className="text-sm font-semibold">{successMessage}</p>
        </div>
      )}

      {!isLoading && searched && !parentCandidate && !error && (
        <div className="text-center p-8 text-gray-500">
          '<span className="font-bold">{student?.name}_부모님</span>'으로 등록된 계정을 찾을 수 없습니다.
        </div>
      )}

      {parentCandidate && (
        <div className="p-4 bg-gray-50 rounded-lg border border-gray-200 animate-in fade-in">
          <p className="text-sm text-gray-600 mb-2 font-semibold">검색된 부모님 계정:</p>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-bold text-gray-800">{parentCandidate.name}</p>
              <p className="text-xs text-gray-500">{parentCandidate.email}</p>
            </div>
            <button
              onClick={handleConnect}
              disabled={isLoading}
              className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 disabled:bg-gray-400 transition-colors"
            >
              <UserPlus size={16} />
              연결하기
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
