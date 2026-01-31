import {
  ReactNode,
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { UserRole } from '../types/roles';
import { AppUser } from '../types/models';

interface AuthContextValue {
  user: AppUser | null;
  loading: boolean;
  login: (email: string, password: string, expectedRole: UserRole) => Promise<AppUser>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function mapFirebaseUser(user: User, role: UserRole | null, fullName?: string): AppUser {
  return {
    uid: user.uid,
    email: user.email,
    fullName,
    role,
  };
}

interface Props {
  children: ReactNode;
}

export function AuthProvider({ children }: Props) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        setUser(null);
        setLoading(false);
        return;
      }

      try {
        const userDocRef = doc(db, 'users', firebaseUser.uid);
        const snap = await getDoc(userDocRef);
        const data = snap.data() as { role?: UserRole; fullName?: string } | undefined;
        const role: UserRole | null = data?.role ?? null;
        const fullName = data?.fullName;
        setUser(mapFirebaseUser(firebaseUser, role, fullName));
      } catch {
        setUser(mapFirebaseUser(firebaseUser, null));
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const login = async (
    email: string,
    password: string,
    expectedRole: UserRole,
  ): Promise<AppUser> => {
    const credential = await signInWithEmailAndPassword(auth, email, password);
    const firebaseUser = credential.user;

    const userDocRef = doc(db, 'users', firebaseUser.uid);
    const snap = await getDoc(userDocRef);
    const data = snap.data() as { role?: UserRole; fullName?: string } | undefined;
    const role = data?.role ?? null;
    const fullName = data?.fullName;

    if (!role || role !== expectedRole) {
      await signOut(auth);
      throw new Error('Bu rol uchun ruxsat yo\'q. Iltimos, to\'g\'ri rolni tanlang.');
    }

    const appUser = mapFirebaseUser(firebaseUser, role, fullName);
    setUser(appUser);
    return appUser;
  };

  const logout = async () => {
    await signOut(auth);
    setUser(null);
  };

  const value: AuthContextValue = {
    user,
    loading,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth faqat AuthProvider ichida ishlatilishi mumkin');
  }
  return ctx;
}
