import { FormEvent, useState } from 'react';

interface Props {
  open: boolean;
  onClose: () => void;
  onCreate: (fullName: string, phone: string) => Promise<void>;
}

export function StudentFormModal({ open, onClose, onCreate }: Props) {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await onCreate(fullName, phone);
      setFullName('');
      setPhone('');
      onClose();
    } catch (err) {
      const message = err instanceof Error ? err.message : "O'quvchini qo'shishda xatolik yuz berdi";
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40">
      <div className="w-full max-w-sm rounded-lg bg-white p-5 text-sm shadow-lg">
        <div className="mb-3 flex items-center justify-between">
          <div className="text-sm font-semibold">Yangi o'quvchi qo'shish</div>
          <button
            type="button"
            onClick={onClose}
            className="text-xs text-slate-500 hover:text-slate-700"
          >
            Yopish
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-gray-700">F.I.Sh</label>
            <input
              type="text"
              className="mt-1 w-full rounded-md border px-3 py-2 text-sm outline-none focus:border-blue-500"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700">Telefon</label>
            <input
              type="text"
              className="mt-1 w-full rounded-md border px-3 py-2 text-sm outline-none focus:border-blue-500"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />
          </div>

          {error && <p className="text-xs text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-md bg-blue-600 py-2 text-sm font-semibold text-white disabled:bg-gray-300"
          >
            {submitting ? "Saqlanmoqda..." : "Qo'shish"}
          </button>
        </form>
      </div>
    </div>
  );
}
