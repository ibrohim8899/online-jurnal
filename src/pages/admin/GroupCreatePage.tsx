import { FormEvent, useEffect, useState } from 'react';
import { addDoc, collection, onSnapshot, query, where } from 'firebase/firestore';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { db } from '../../lib/firebase';

interface TeacherOption {
  id: string;
  name: string;
  email: string;
}

function calcDurationMinutes(startTime: string, endTime: string): number {
  if (!startTime || !endTime) return 0;
  const [sh, sm] = startTime.split(':').map(Number);
  const [eh, em] = endTime.split(':').map(Number);
  return Math.max(0, eh * 60 + em - (sh * 60 + sm));
}

export default function GroupCreatePage() {
  const [teachers, setTeachers] = useState<TeacherOption[]>([]);
  const [loadingTeachers, setLoadingTeachers] = useState(true);

  const [name, setName] = useState('');
  const [teacherId, setTeacherId] = useState('');
  const [daysPattern, setDaysPattern] = useState<'du-chor-ju' | 'se-pay-sha'>('du-chor-ju');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const ref = collection(db, 'users');
    const q = query(ref, where('role', '==', 'teacher'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list: TeacherOption[] = snapshot.docs.map((d) => {
        const data = d.data() as any;
        const fullName =
          data.fullName ||
          [data.firstName, data.lastName].filter(Boolean).join(' ') ||
          '';
        return {
          id: d.id,
          name: fullName || data.email || '',
          email: data.email || '',
        };
      });
      setTeachers(list);
      setLoadingTeachers(false);
    });

    return () => unsubscribe();
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!teacherId) {
      setError("Iltimos, o'qituvchini tanlang");
      return;
    }

    setSaving(true);
    setError(null);
    setSuccess(false);

    try {
      const daysOfWeek = daysPattern === 'du-chor-ju' ? [1, 3, 5] : [2, 4, 6];
      const durationMinutes = calcDurationMinutes(startTime, endTime);

      await addDoc(collection(db, 'groups'), {
        name,
        teacherId,
        daysOfWeek,
        startTime,
        endTime,
        durationMinutes,
        isActive: true,
        createdAt: new Date(),
      });

      setSuccess(true);
      setName('');
      setTeacherId('');
      setStartTime('');
      setEndTime('');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Saqlashda xatolik yuz berdi';
      setError(message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout title="Yangi guruh yaratish">
      <form onSubmit={handleSubmit} className="max-w-lg space-y-4 text-sm">
        <div>
          <label className="block text-xs font-medium text-gray-700">Guruh nomi</label>
          <input
            type="text"
            className="mt-1 w-full rounded-md border px-3 py-2 text-sm outline-none focus:border-blue-500"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-700">O'qituvchi</label>
          <select
            className="mt-1 w-full rounded-md border px-3 py-2 text-sm outline-none focus:border-blue-500"
            value={teacherId}
            onChange={(e) => setTeacherId(e.target.value)}
            required
          >
            <option value="">Tanlang</option>
            {teachers.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
          {loadingTeachers && (
            <p className="mt-1 text-xs text-slate-500">O'qituvchilar yuklanmoqda...</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-700">Hafta kunlari</label>
          <div className="mt-2 grid gap-2 text-xs md:grid-cols-2">
            <label
              className={`flex cursor-pointer items-center gap-2 rounded border px-3 py-2 ${
                daysPattern === 'du-chor-ju' ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-slate-200'
              }`}
            >
              <input
                type="radio"
                className="h-3 w-3"
                checked={daysPattern === 'du-chor-ju'}
                onChange={() => setDaysPattern('du-chor-ju')}
              />
              <span>Du / Chor / Ju</span>
            </label>
            <label
              className={`flex cursor-pointer items-center gap-2 rounded border px-3 py-2 ${
                daysPattern === 'se-pay-sha' ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-slate-200'
              }`}
            >
              <input
                type="radio"
                className="h-3 w-3"
                checked={daysPattern === 'se-pay-sha'}
                onChange={() => setDaysPattern('se-pay-sha')}
              />
              <span>Se / Pay / Sha</span>
            </label>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-gray-700">Boshlanish vaqti</label>
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-2][0-9]:[0-5][0-9]"
              placeholder="19:00"
              className="mt-1 w-full rounded-md border px-3 py-2 text-sm outline-none focus:border-blue-500"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              required
            />
            <p className="mt-1 text-[11px] text-slate-500">24 soat formatida kiriting, masalan 19:00</p>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700">Tugash vaqti</label>
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-2][0-9]:[0-5][0-9]"
              placeholder="20:30"
              className="mt-1 w-full rounded-md border px-3 py-2 text-sm outline-none focus:border-blue-500"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              required
            />
            <p className="mt-1 text-[11px] text-slate-500">Masalan 20:30</p>
          </div>
        </div>

        {error && <p className="text-xs text-red-600">{error}</p>}
        {success && (
          <p className="text-xs text-green-600">Guruh yaratildi.</p>
        )}

        <button
          type="submit"
          disabled={saving}
          className="rounded bg-blue-600 px-4 py-2 text-sm font-semibold text-white disabled:bg-gray-300"
        >
          {saving ? 'Saqlanmoqda...' : 'Saqlash'}
        </button>
      </form>
    </DashboardLayout>
  );
}
