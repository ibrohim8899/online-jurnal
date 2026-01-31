import { Link } from 'react-router-dom';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import { useTeacherGroups } from '../../hooks/useGroups';
import { Loader } from '../../components/common/Loader';

function formatSchedule(daysOfWeek: number[], startTime: string, endTime?: string): string {
  if (!daysOfWeek || daysOfWeek.length === 0) {
    const timeText = endTime ? `${startTime} - ${endTime}` : startTime;
    return timeText || '-';
  }
  const dayNames = ['Du', 'Se', 'Chor', 'Pay', 'Ju', 'Sha', 'Yak'];
  const names = daysOfWeek
    .map((d) => dayNames[d - 1] ?? '')
    .filter(Boolean)
    .join(', ');
  const timeText = endTime ? `${startTime} - ${endTime}` : startTime;
  return `${names} · ${timeText || '-'}`;
}

export default function TeacherDashboardPage() {
  const { user } = useAuth();
  const { groups, loading } = useTeacherGroups(user?.uid);

  return (
    <DashboardLayout title="O'qituvchi kabineti">
      <div className="mb-4 text-sm font-medium text-slate-600">Mening guruhlarim</div>
      {loading ? (
        <Loader />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {groups.map((g) => (
            <Link
              key={g.id}
              to={`/teacher/groups/${g.id}/journal`}
              className="flex items-center justify-between rounded-lg border bg-white p-4 text-sm hover:border-blue-400"
            >
              <div>
                <div className="font-semibold">{g.name}</div>
                <div className="text-xs text-slate-500">
                  {formatSchedule(g.daysOfWeek, g.startTime, g.endTime)}
                </div>
              </div>
              <div className="text-xs text-blue-600">Jurnalga o'tish</div>
            </Link>
          ))}
          {groups.length === 0 && (
            <div className="text-xs text-slate-500">Hozircha sizga biriktirilgan guruh yo'q.</div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
