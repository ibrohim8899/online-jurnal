import { FormEvent, useState } from 'react';
import { UserRole } from '../../types/roles';

interface Props {
  role: UserRole | null;
  onSubmit: (email: string, password: string, role: UserRole) => Promise<void>;
}

export function LoginForm({ role, onSubmit }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!role || submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      await onSubmit(email, password, role);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Kirishda xatolik yuz berdi';
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-4">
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

      <button
        type="submit"
        disabled={!role || submitting}
        className="w-full rounded-md bg-blue-600 py-2 text-sm font-semibold text-white disabled:bg-gray-300"
      >
        {submitting ? 'Kirilmoqda...' : role ? 'Kirish' : 'Avval rolingizni tanlang'}
      </button>
    </form>
  );
}
