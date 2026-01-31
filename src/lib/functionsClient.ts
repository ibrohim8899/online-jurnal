import { httpsCallable } from 'firebase/functions';
import { functions } from './firebase';
import { UserRole } from '../types/roles';

interface CreateUserWithRolePayload {
  email: string;
  password: string;
  role: UserRole;
}

interface CreateUserWithRoleResponse {
  success: boolean;
  uid?: string;
  message?: string;
}

export async function createUserWithRole(
  email: string,
  password: string,
  role: UserRole,
): Promise<string> {
  const callable = httpsCallable<CreateUserWithRolePayload, CreateUserWithRoleResponse>(
    functions,
    'createUserWithRole',
  );

  const result = await callable({ email, password, role });
  const data = result.data;

  if (!data || !data.success) {
    throw new Error(data?.message || 'Foydalanuvchi yaratishda xatolik yuz berdi.');
  }

  return data.uid || '';
}
