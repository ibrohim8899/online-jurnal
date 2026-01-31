import { FormEvent, useState } from 'react';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { createUserWithRoleClient } from '../../lib/userManagement';

export default function TeacherCreatePage() {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(false);

    try {
      await createUserWithRoleClient(email, password, 'teacher', firstName, lastName);
      setSuccess(true);
      setFirstName('');
      setLastName('');
      setEmail('');
      setPassword('');
    } catch (err) {
      const message = err instanceof Error ? err.message : "Saqlashda xatolik yuz berdi";
      setError(message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout title="Yangi o'qituvchi yaratish">
      <form onSubmit={handleSubmit} className="max-w-md space-y-4 text-sm">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-gray-700">Ism (First name)</label>
            <input
              type="text"
              className="mt-1 w-full rounded-md border px-3 py-2 text-sm outline-none focus:border-blue-500"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700">Familiya (Last name)</label>
            <input
              type="text"
              className="mt-1 w-full rounded-md border px-3 py-2 text-sm outline-none focus:border-blue-500"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              required
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700">Email</label>
          <input
            type="email"
            className="mt-1 w-full rounded-md border px-3 py-2 text-sm outline-none focus:border-blue-500"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700">Parol</label>
          <input
            type="password"
            className="mt-1 w-full rounded-md border px-3 py-2 text-sm outline-none focus:border-blue-500"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        {error && <p className="text-xs text-red-600">{error}</p>}
        {success && (
          <p className="text-xs text-green-600">
            O'qituvchi yaratildi. Iltimos, shu email va parolni o'qituvchiga bering.
          </p>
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
