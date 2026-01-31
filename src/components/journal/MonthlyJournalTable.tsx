import { Student } from '../../types/models';

interface DayInfo {
  day: number;
  dateKey: string;
  isLessonDay: boolean;
}

interface Props {
  students: Student[];
  days: DayInfo[];
  attendanceByStudent: Record<string, Record<string, 'present' | 'absent'>>;
  onToggle: (studentId: string, dateKey: string) => void;
  toggling?: boolean;
}

export function MonthlyJournalTable({
  students,
  days,
  attendanceByStudent,
  onToggle,
  toggling,
}: Props) {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full border text-xs">
        <thead>
          <tr className="bg-gray-100">
            <th className="border-r px-2 py-1 text-center">#</th>
            <th className="border-r px-2 py-1 text-left">F.I.Sh</th>
            <th className="border-r px-2 py-1 text-left">Telefon</th>
            {days.map((d) => (
              <th key={d.dateKey} className="border-r px-1 py-1 text-center">
                {d.day}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {students.map((s, index) => (
            <tr key={s.id} className="border-t">
              <td className="border-r px-2 py-1 text-center text-[11px]">{index + 1}</td>
              <td className="border-r px-2 py-1 text-[11px] font-medium">{s.fullName}</td>
              <td className="border-r px-2 py-1 text-[11px] text-slate-600">{s.phone}</td>
              {days.map((d) => {
                const status = attendanceByStudent[s.id]?.[d.dateKey];
                const isPresent = status === 'present';
                const isLessonDay = d.isLessonDay;

                if (!isLessonDay) {
                  return (
                    <td
                      key={d.dateKey}
                      className="border-r bg-slate-50 px-1 py-1 text-center text-[10px] text-slate-300"
                    >
                      -
                    </td>
                  );
                }

                return (
                  <td key={d.dateKey} className="border-r px-1 py-1 text-center">
                    <button
                      type="button"
                      disabled={toggling}
                      onClick={() => onToggle(s.id, d.dateKey)}
                      className={`h-6 w-6 rounded text-[11px] font-semibold leading-5 ${
                        isPresent
                          ? 'bg-green-500 text-white'
                          : 'bg-white text-slate-500 border border-slate-300'
                      }`}
                    >
                      {isPresent ? '+' : ''}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
          {students.length === 0 && (
            <tr>
              <td
                colSpan={3 + days.length}
                className="px-3 py-3 text-center text-[12px] text-slate-500"
              >
                Hozircha bu guruhga o'quvchilar qo'shilmagan.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
