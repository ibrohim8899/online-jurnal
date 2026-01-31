import { DashboardLayout } from '../../components/layout/DashboardLayout';

export default function SuperAdminDashboardPage() {
  return (
    <DashboardLayout title="Super admin bosh paneli">
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-lg border bg-white p-4">
          <div className="text-xs font-medium text-slate-500">O'qituvchilar</div>
          <div className="mt-2 text-2xl font-semibold">-</div>
        </div>
        <div className="rounded-lg border bg-white p-4">
          <div className="text-xs font-medium text-slate-500">Guruhlar</div>
          <div className="mt-2 text-2xl font-semibold">-</div>
        </div>
        <div className="rounded-lg border bg-white p-4">
          <div className="text-xs font-medium text-slate-500">Bugungi darslar</div>
          <div className="mt-2 text-2xl font-semibold">-</div>
        </div>
      </div>
    </DashboardLayout>
  );
}
