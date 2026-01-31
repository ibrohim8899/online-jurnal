import { useEffect, useState } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { useAllGroups } from '../../hooks/useGroups';
import { db } from '../../lib/firebase';
import { Loader } from '../../components/common/Loader';

interface TeacherMap {
  [id: string]: string;
}

export default function SuperAdminGroupListPage() {
  const { groups, loading } = useAllGroups();
  const [teacherMap, setTeacherMap] = useState<TeacherMap>({});

  useEffect(() => {
    const ref = collection(db, 'users');
    const unsubscribe = onSnapshot(ref, (snapshot) => {
      const map: TeacherMap = {};
      snapshot.forEach((doc) => {
        const data = doc.data() as any;
        if (data.role === 'teacher') {
          const fullName =
            data.fullName ||
            [data.firstName, data.lastName].filter(Boolean).join(' ') ||
            data.email ||
            '';
          map[doc.id] = fullName;
        }
      });
      setTeacherMap(map);
    });

    return () => unsubscribe();
  }, []);

  return (
    <DashboardLayout title="Barcha guruhlar">
      {loading ? (
        <Loader />
      ) : (
        <div className="space-y-2 text-sm">
          {groups.map((g) => (
            <div
              key={g.id}
              className="flex items-center justify-between rounded-lg border bg-white p-3"
            >
              <div>
                <div className="font-semibold">{g.name}</div>
                <div className="text-xs text-slate-500">
                  O'qituvchi: {teacherMap[g.teacherId] || '-'}
                </div>
              </div>
            </div>
          ))}
          {groups.length === 0 && (
            <div className="text-xs text-slate-500">Hozircha guruh yo'q.</div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
