import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { UserPlus, Users, Trash2, Search, Loader } from 'lucide-react';
import { apiClient } from '@/api/apiClient'; // eslint-disable-line @typescript-eslint/no-unused-vars

const searchSchema = z.object({
  studentName: z.string().min(1, '학생 이름을 입력해주세요.'),
});

type SearchFormInputs = z.infer<typeof searchSchema>;

// This type might need adjustment based on the actual API response
type Student = {
  id: string; // member_id or student_id
  name: string;
  school?: string; // This might not be available in member search
};

export default function ClassSettingsPage() {
  const [myStudents, setMyStudents] = useState<Student[]>([]);
  const [searchResults, setSearchResults] = useState<Student[]>([]);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSearching, setIsSearching] = useState(false);

  // TODO: Get actual classroomId dynamically, perhaps from route params or context
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const classroomId = "1"; // Placeholder for now

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SearchFormInputs>({
    resolver: zodResolver(searchSchema),
  });

  // Fetch current students in the class on mount
  useEffect(() => {
    const fetchMyStudents = async () => {
      setIsLoading(true);
      try {
        // API CALL: GET /api/v1/classrooms/{classroomId}/students
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        // const response = await apiClient.get(`/api/v1/classrooms/${classroomId}/students`);
        // setMyStudents(response.data);
        
        // Placeholder until API is ready
        setMyStudents([]); 

      } catch (error) {
        console.error("Failed to fetch students:", error);
        setSearchError("내 반 학생 목록을 불러오는 데 실패했습니다.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchMyStudents();
  }, []);

  const handleSearch = async (data: SearchFormInputs) => {
    setSearchError(null);
    setIsSearching(true);
    try {
        // API CALL: GET /api/v1/members (assuming this can be filtered by name and role=student)
        // const response = await apiClient.get(`/api/v1/members?name=${data.studentName}&role=student`); // Example with filtering
        // const results = response.data.map((member: any) => ({ id: member.id, name: member.username, school: member.school })); // Adjust mapping

        // Placeholder until API is ready
        const results: Student[] = []; 

        if (results.length === 0) {
            setSearchError('검색 결과가 없습니다.');
        }
        setSearchResults(results);

    } catch (error) {
        console.error("Failed to search students:", error);
        setSearchError('학생 검색에 실패했습니다.');
        setSearchResults([]);
    } finally {
        setIsSearching(false);
    }
  };

  const addStudent = async (student: Student) => {
    if (myStudents.find((s) => s.id === student.id)) return;

    try {
        // API CALL: POST /api/v1/classrooms/{classroomId}/students
        // await apiClient.post(`/api/v1/classrooms/${classroomId}/students`, { studentId: student.id });
        
        setMyStudents([...myStudents, student]);
        setSearchResults([]);
        reset(); // Reset search form
    } catch (error) {
        console.error("Failed to add student:", error);
        alert("학생 추가에 실패했습니다.");
    }
  };

  const removeStudent = async (studentId: string) => {
    try {
        // API CALL: DELETE /api/v1/teacher/{classroomId}/students/{studentId}
        // await apiClient.delete(`/api/v1/teacher/${classroomId}/students/${studentId}`);
        
        setMyStudents(myStudents.filter((s) => s.id !== studentId));
    } catch (error) {
        console.error("Failed to remove student:", error);
        alert("학생 삭제에 실패했습니다.");
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-left space-y-2 mb-8">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <UserPlus size={32} className="text-primary-500" />
          학생 관리
        </h1>
        <p className="text-gray-500">반에 학생을 등록하고 관리합니다.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Student Search Section */}
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
          <h2 className="text-lg font-bold text-gray-800 border-b border-gray-100 pb-4 mb-6 flex items-center gap-2">
            <Search size={20} /> 학생 검색
          </h2>
          <form onSubmit={handleSubmit(handleSearch)} className="flex items-start gap-2">
            <Input
              label="학생 이름"
              type="text"
              placeholder="이름으로 검색..."
              error={errors.studentName?.message}
              {...register('studentName')}
              className="flex-grow"
            />
            <Button type="submit" className="h-11 mt-7" disabled={isSearching}>
                {isSearching ? <Loader size={20} className="animate-spin" /> : '검색'}
            </Button>
          </form>

          <div className="mt-6 space-y-3 h-48 overflow-y-auto">
            {searchError && <p className="text-sm text-red-500 text-center">{searchError}</p>}
            {isSearching && !searchError && (
                <div className="flex justify-center items-center h-full">
                    <Loader size={24} className="animate-spin text-primary-500" />
                </div>
            )}
            {!isSearching && searchResults.map((student) => (
              <div key={student.id} className="flex justify-between items-center bg-gray-50 p-3 rounded-lg">
                <div>
                  <p className="font-semibold">{student.name}</p>
                  {student.school && <p className="text-sm text-gray-500">{student.school}</p>}
                </div>
                <Button 
                  size="sm" 
                  variant="outline"
                  onClick={() => addStudent(student)}
                  disabled={!!myStudents.find(s => s.id === student.id)}
                >
                  {myStudents.find(s => s.id === student.id) ? '추가됨' : '추가'}
                </Button>
              </div>
            ))}
          </div>
        </div>

        {/* My Class Section */}
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
          <h2 className="text-lg font-bold text-gray-800 border-b border-gray-100 pb-4 mb-6 flex items-center gap-2">
            <Users size={20} /> 내 반 학생 목록 ({myStudents.length}명)
          </h2>
          <div className="space-y-3 h-64 overflow-y-auto">
            {isLoading ? (
                <div className="flex justify-center items-center h-full">
                    <Loader size={28} className="animate-spin text-primary-500" />
                </div>
            ) : myStudents.length > 0 ? (
              myStudents.map((student) => (
                <div key={student.id} className="flex justify-between items-center bg-blue-50 p-3 rounded-lg border border-blue-100">
                  <div>
                    <p className="font-semibold text-blue-800">{student.name}</p>
                    {student.school && <p className="text-sm text-blue-600">{student.school}</p>}
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => removeStudent(student.id)}>
                    <Trash2 size={18} className="text-gray-500 hover:text-red-500" />
                  </Button>
                </div>
              ))
            ) : (
              <p className="text-center text-gray-500 pt-8">아직 등록된 학생이 없습니다.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}