import { useParams } from 'react-router-dom';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import { useMonthlyGroupJournal } from '../../hooks/useMonthlyGroupJournal';
import { MonthlyJournalTable } from '../../components/journal/MonthlyJournalTable';
import { Loader } from '../../components/common/Loader';

function formatDaysOfWeek(daysOfWeek: number[]): string {
  const names = ['Du', 'Se', 'Chor', 'Pay', 'Ju', 'Sha', 'Yak'];
  return daysOfWeek
    .map((d) => names[d - 1] ?? '')
    .filter(Boolean)
    .join(' / ');
}

function formatTimeRange(startTime?: string, endTime?: string): string {
  if (!startTime && !endTime) return '-';
  if (startTime && endTime) return `${startTime} - ${endTime}`;
  return startTime || endTime || '-';
}

export default function TeacherGroupJournalPage() {
  const { groupId } = useParams<{ groupId: string }>();
  const { user } = useAuth();

  const {
    students,
    days,
    attendanceByStudent,
    loading,
    toggling,
    toggleAttendance,
    daysOfWeek,
    startTime,
    endTime,
  } = useMonthlyGroupJournal({ groupId, currentUserId: user?.uid });

  return (
    <DashboardLayout title="Jurnal">
      <div className="mb-1 text-sm font-medium">Oylik jurnal</div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
        <div>Kunlar: {formatDaysOfWeek(daysOfWeek) || '-'}</div>
        <div>Dars vaqti: {formatTimeRange(startTime, endTime)}</div>
      </div>

      {loading ? (
        <Loader />
      ) : (
        <div className="rounded-lg border bg-white p-3">
          <MonthlyJournalTable
            students={students}
            days={days}
            attendanceByStudent={attendanceByStudent}
            onToggle={toggleAttendance}
            toggling={toggling}
          />
        </div>
      )}

      <p className="mt-3 text-xs text-slate-500">
        O'quvchilar ro'yxati va to'lovlarni faqat admin boshqaradi.
      </p>
    </DashboardLayout>
  );
}
