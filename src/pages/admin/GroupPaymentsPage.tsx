import { FormEvent, useState } from 'react';
import { useParams } from 'react-router-dom';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import { useGroupPayments } from '../../hooks/usePayments';
import { useGroupStudents } from '../../hooks/useGroupStudents';
import { PaymentStatusBadge } from '../../components/common/PaymentStatusBadge';
import { Loader } from '../../components/common/Loader';

export default function GroupPaymentsPage() {
  const { groupId } = useParams<{ groupId: string }>();
  const { user } = useAuth();
  const { payments, loading, addPayment } = useGroupPayments(groupId);
  const { students } = useGroupStudents(groupId);

  const [studentId, setStudentId] = useState('');
  const [month, setMonth] = useState('');
  const [amount, setAmount] = useState<number>(0);
  const [method, setMethod] = useState<'cash' | 'card'>('cash');
  const [status, setStatus] = useState<'paid' | 'unpaid' | 'partial'>('paid');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!groupId || !studentId || !user) return;
    setSaving(true);

    try {
      await addPayment({
        studentId,
        groupId,
        month,
        amount,
        method,
        status,
        updatedBy: user.uid,
      });
      setMonth('');
      setAmount(0);
      setMethod('cash');
      setStatus('paid');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout title="Guruh to'lovlari">
      <div className="grid gap-6 md:grid-cols-[2fr,1fr] text-sm">
        <div>
          <div className="mb-2 font-medium">To'lovlar ro'yxati</div>
          {loading ? (
            <Loader />
          ) : (
            <div className="space-y-2">
              {payments.map((p) => {
                const student = students.find((s) => s.id === p.studentId);
                return (
                  <div
                    key={p.id}
                    className="flex items-center justify-between rounded-lg border bg-white p-3"
                  >
                    <div>
                      <div className="font-semibold">
                        {student?.fullName || 'O\'quvchi'}
                      </div>
                      <div className="text-xs text-slate-500">
                        {p.month} · {p.amount.toLocaleString()} so'm · {p.method === 'cash' ? 'Naqd' : 'Karta'}
                      </div>
                    </div>
                    <PaymentStatusBadge status={p.status} />
                  </div>
                );
              })}
              {payments.length === 0 && (
                <div className="text-xs text-slate-500">Hozircha to'lov ma'lumoti yo'q.</div>
              )}
            </div>
          )}
        </div>

        <div className="rounded-lg border bg-white p-4">
          <div className="mb-3 text-sm font-medium">Yangi to'lov qo'shish</div>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-gray-700">O'quvchi</label>
              <select
                className="mt-1 w-full rounded-md border px-3 py-2 text-sm outline-none focus:border-blue-500"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                required
              >
                <option value="">Tanlang</option>
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.fullName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700">Oy</label>
              <input
                type="month"
                className="mt-1 w-full rounded-md border px-3 py-2 text-sm outline-none focus:border-blue-500"
                value={month}
                onChange={(e) => setMonth(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700">Summa</label>
              <input
                type="number"
                min={0}
                className="mt-1 w-full rounded-md border px-3 py-2 text-sm outline-none focus:border-blue-500"
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                required
              />
            </div>

            <div className="flex gap-3">
              <div className="flex-1">
                <label className="block text-xs font-medium text-gray-700">Usul</label>
                <select
                  className="mt-1 w-full rounded-md border px-3 py-2 text-sm outline-none focus:border-blue-500"
                  value={method}
                  onChange={(e) => setMethod(e.target.value as 'cash' | 'card')}
                >
                  <option value="cash">Naqd</option>
                  <option value="card">Karta</option>
                </select>
              </div>
              <div className="flex-1">
                <label className="block text-xs font-medium text-gray-700">Holat</label>
                <select
                  className="mt-1 w-full rounded-md border px-3 py-2 text-sm outline-none focus:border-blue-500"
                  value={status}
                  onChange={(e) =>
                    setStatus(e.target.value as 'paid' | 'unpaid' | 'partial')
                  }
                >
                  <option value="paid">To'langan</option>
                  <option value="partial">Qisman</option>
                  <option value="unpaid">To'lanmagan</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-md bg-blue-600 py-2 text-sm font-semibold text-white disabled:bg-gray-300"
            >
              {saving ? "Saqlanmoqda..." : "Qo'shish"}
            </button>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
}
