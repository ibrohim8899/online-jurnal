import { FormEvent, useState } from 'react';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { createUserWithRoleClient } from '../../lib/userManagement';

export default function AdminCreatePage() {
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
      await createUserWithRoleClient(email, password, 'admin');
      setSuccess(true);
      setEmail('');
      setPassword('');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Saqlashda xatolik yuz berdi';
      setError(message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout title="Yangi admin yaratish">
      <form onSubmit={handleSubmit} className="max-w-md space-y-4 text-sm">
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
            Admin yaratildi. Shu email va parolni admin foydalanuvchiga bering.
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
