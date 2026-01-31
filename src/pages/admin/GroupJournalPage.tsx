import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { addDoc, collection } from 'firebase/firestore';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../lib/firebase';
import { useMonthlyGroupJournal } from '../../hooks/useMonthlyGroupJournal';
import { MonthlyJournalTable } from '../../components/journal/MonthlyJournalTable';
import { StudentFormModal } from '../../components/journal/StudentFormModal';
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

export default function GroupJournalPage() {
  const { groupId } = useParams<{ groupId: string }>();
  const { user } = useAuth();
  const [addOpen, setAddOpen] = useState(false);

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

  const handleCreateStudent = async (fullName: string, phone: string) => {
    if (!groupId) return;
    const now = new Date();
    await addDoc(collection(db, 'students'), {
      fullName,
      phone,
      groupId,
      status: 'active',
      joinedAt: now,
    });
  };

  return (
    <DashboardLayout title="Guruh jurnali">
      <div className="mb-2 text-sm font-medium">Oylik jurnal</div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
        <div>Kunlar: {formatDaysOfWeek(daysOfWeek) || '-'}</div>
        <div>Dars vaqti: {formatTimeRange(startTime, endTime)}</div>
        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="rounded bg-blue-600 px-3 py-1 text-[11px] font-semibold text-white"
        >
          Yangi o'quvchi
        </button>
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

      <StudentFormModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onCreate={handleCreateStudent}
      />
    </DashboardLayout>
  );
}
