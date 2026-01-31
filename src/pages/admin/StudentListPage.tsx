import { useEffect, useState } from 'react';
import { collection, onSnapshot, orderBy, query } from 'firebase/firestore';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { db } from '../../lib/firebase';
import { Student } from '../../types/models';
import { Loader } from '../../components/common/Loader';

interface GroupMap {
  [id: string]: string;
}

export default function StudentListPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [groupMap, setGroupMap] = useState<GroupMap>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const ref = collection(db, 'students');
    const q = query(ref, orderBy('joinedAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list: Student[] = snapshot.docs.map((d: any) => {
        const data = d.data() as any;
        return {
          id: d.id,
          fullName: data.fullName ?? '',
          phone: data.phone ?? '',
          groupId: data.groupId ?? '',
          status: data.status ?? 'active',
          joinedAt: data.joinedAt?.toDate?.() ?? new Date(),
        };
      });
      setStudents(list);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const ref = collection(db, 'groups');
    const unsubscribe = onSnapshot(ref, (snapshot) => {
      const map: GroupMap = {};
      snapshot.forEach((doc) => {
        const data = doc.data() as any;
        map[doc.id] = data.name ?? '';
      });
      setGroupMap(map);
    });

    return () => unsubscribe();
  }, []);

  return (
    <DashboardLayout title="O'quvchilar">
      {loading ? (
        <Loader />
      ) : (
        <div className="rounded-lg border bg-white text-sm">
          <table className="min-w-full text-left">
            <thead className="bg-slate-50 text-xs text-slate-500">
              <tr>
                <th className="px-3 py-2">F.I.Sh</th>
                <th className="px-3 py-2">Telefon</th>
                <th className="px-3 py-2">Guruh nomi</th>
              </tr>
            </thead>
            <tbody>
              {students.map((s) => (
                <tr key={s.id} className="border-t">
                  <td className="px-3 py-2">{s.fullName}</td>
                  <td className="px-3 py-2">{s.phone}</td>
                  <td className="px-3 py-2 text-xs text-slate-500">
                    {groupMap[s.groupId] || '-'}
                  </td>
                </tr>
              ))}
              {students.length === 0 && (
                <tr>
                  <td
                    colSpan={3}
                    className="px-3 py-3 text-center text-xs text-slate-500"
                  >
                    Hozircha o'quvchi yo'q.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </DashboardLayout>
  );
}
