import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { db } from '../../lib/firebase';
import { Loader } from '../../components/common/Loader';

interface TeacherItem {
  id: string;
  fullName: string;
  email: string;
}

export default function TeacherListPage() {
  const [teachers, setTeachers] = useState<TeacherItem[]>([]);
  const [loading, setLoading] = useState(true);
  const location = useLocation();

  useEffect(() => {
    const ref = collection(db, 'users');
    const q = query(ref, where('role', '==', 'teacher'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list: TeacherItem[] = snapshot.docs.map((d) => {
        const data = d.data() as any;
        return {
          id: d.id,
          fullName:
            data.fullName ||
            [data.firstName, data.lastName].filter(Boolean).join(' ') ||
            '',
          email: data.email ?? '',
        };
      });
      setTeachers(list);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return (
    <DashboardLayout title="O'qituvchilar">
      {/** Agar path /super-admin bilan boshlansa super admin, /admin bo'lsa admin deb olamiz */}
      {/** Create link pathini shunga qarab tanlaymiz */}
      {(() => {
        return null;
      })()}
      <div className="mb-3 flex items-center justify-between text-sm">
        <div className="font-medium">O'qituvchilar ro'yxati</div>
        <Link
          to={location.pathname.startsWith('/admin') ? '/admin/teachers/new' : '/super-admin/teachers/new'}
          className="rounded bg-blue-600 px-3 py-1 text-xs font-semibold text-white"
        >
          Yangi o'qituvchi
        </Link>
      </div>

      {loading ? (
        <Loader />
      ) : (
        <div className="space-y-2 text-sm">
          {teachers.map((t) => (
            <div
              key={t.id}
              className="flex items-center justify-between rounded-lg border bg-white p-3"
            >
              <div>
                <div className="font-semibold">{t.fullName || t.email}</div>
                <div className="text-xs text-slate-500">{t.email}</div>
              </div>
            </div>
          ))}
          {teachers.length === 0 && (
            <div className="text-xs text-slate-500">Hozircha o'qituvchi yo'q.</div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
