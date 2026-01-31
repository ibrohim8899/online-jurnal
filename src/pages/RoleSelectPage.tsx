import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { RoleSelect } from '../components/auth/RoleSelect';
import { LoginForm } from '../components/auth/LoginForm';
import { UserRole } from '../types/roles';
import { useAuth } from '../context/AuthContext';
import { Loader } from '../components/common/Loader';

export default function RoleSelectPage() {
  const [role, setRole] = useState<UserRole | null>(null);
  const { login, loading } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (email: string, password: string, selectedRole: UserRole) => {
    const user = await login(email, password, selectedRole);
    if (user.role === 'super_admin') {
      navigate('/super-admin');
    } else if (user.role === 'admin') {
      navigate('/admin');
    } else if (user.role === 'teacher') {
      navigate('/teacher');
    }
  };

  if (loading) {
    return <Loader fullScreen />;
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50">
      <div className="w-full max-w-xl rounded-xl bg-white p-8 shadow-lg">
        <h1 className="text-center text-xl font-semibold">Kim bo'lib kirmoqchisiz?</h1>

        <div className="mt-6">
          <RoleSelect selectedRole={role} onSelect={setRole} />
        </div>

        <LoginForm role={role} onSubmit={handleLogin} />
      </div>
    </div>
  );
}
