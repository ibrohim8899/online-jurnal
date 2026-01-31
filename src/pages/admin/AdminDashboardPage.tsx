import { DashboardLayout } from '../../components/layout/DashboardLayout';

export default function AdminDashboardPage() {
  return (
    <DashboardLayout title="Admin bosh paneli">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-lg border bg-white p-4">
          <div className="text-xs font-medium text-slate-500">Bugungi darslar</div>
          <div className="mt-2 text-2xl font-semibold">-</div>
        </div>
        <div className="rounded-lg border bg-white p-4">
          <div className="text-xs font-medium text-slate-500">Qarzdorlar</div>
          <div className="mt-2 text-2xl font-semibold">-</div>
        </div>
      </div>
    </DashboardLayout>
  );
}
