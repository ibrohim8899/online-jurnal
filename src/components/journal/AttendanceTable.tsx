import { Attendance, Student } from '../../types/models';

interface Props {
  students: Student[];
  attendanceMap: Record<string, Attendance | undefined>;
  onToggleStatus: (studentId: string) => void;
  toggling?: boolean;
}

export function AttendanceTable({ students, attendanceMap, onToggleStatus, toggling }: Props) {
  return (
    <table className="min-w-full border text-sm">
      <thead>
        <tr className="bg-gray-100">
          <th className="px-3 py-2 text-left">F.I.Sh</th>
          <th className="px-3 py-2 text-left">Telefon</th>
          <th className="px-3 py-2 text-center">Keldi / Kelmadi</th>
        </tr>
      </thead>
      <tbody>
        {students.map((s) => {
          const att = attendanceMap[s.id];
          const isPresent = att?.status === 'present';

          return (
            <tr key={s.id} className="border-t">
              <td className="px-3 py-2">{s.fullName}</td>
              <td className="px-3 py-2">{s.phone}</td>
              <td className="px-3 py-2 text-center">
                <button
                  onClick={() => onToggleStatus(s.id)}
                  disabled={toggling}
                  className={`px-3 py-1 rounded text-white text-xs ${
                    isPresent ? 'bg-green-500' : 'bg-red-500'
                  }`}
                >
                  {isPresent ? 'Keldi' : 'Kelmadi'}
                </button>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
