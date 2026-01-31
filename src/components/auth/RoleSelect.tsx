import { UserRole } from '../../types/roles';

interface Props {
  selectedRole: UserRole | null;
  onSelect: (role: UserRole) => void;
}

const roles: { id: UserRole; label: string; description: string }[] = [
  { id: 'super_admin', label: 'Super admin', description: 'Markaz boshqaruvi' },
  { id: 'admin', label: 'Admin', description: 'Jurnallar va to\'lovlar' },
  { id: 'teacher', label: 'O\'qituvchi', description: 'Darslar va davomat' },
];

export function RoleSelect({ selectedRole, onSelect }: Props) {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {roles.map((role) => (
        <button
          key={role.id}
          type="button"
          onClick={() => onSelect(role.id)}
          className={`rounded-lg border p-4 text-left shadow-sm transition ${
            selectedRole === role.id
              ? 'border-blue-500 bg-blue-50'
              : 'border-gray-200 hover:border-blue-300'
          }`}
        >
          <div className="text-sm font-semibold">{role.label}</div>
          <div className="mt-1 text-xs text-gray-500">{role.description}</div>
        </button>
      ))}
    </div>
  );
}
