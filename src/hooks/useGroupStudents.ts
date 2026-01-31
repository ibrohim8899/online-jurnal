import { useEffect, useState } from 'react';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Student } from '../types/models';

interface UseGroupStudentsResult {
  students: Student[];
  loading: boolean;
}

export function useGroupStudents(groupId?: string): UseGroupStudentsResult {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!groupId) {
      setStudents([]);
      setLoading(false);
      return;
    }

    const ref = collection(db, 'students');
    const q = query(ref, where('groupId', '==', groupId), where('status', '==', 'active'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list: Student[] = snapshot.docs.map((d) => {
        const data = d.data() as any;
        return {
          id: d.id,
          fullName: data.fullName ?? '',
          phone: data.phone ?? '',
          groupId: data.groupId ?? groupId,
          status: data.status ?? 'active',
          joinedAt: data.joinedAt?.toDate?.() ?? new Date(),
        };
      });
      setStudents(list);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [groupId]);

  return { students, loading };
}
