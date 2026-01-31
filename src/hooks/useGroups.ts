import { useEffect, useState } from 'react';
import { collection, onSnapshot, query, where, orderBy } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Group } from '../types/models';

interface UseGroupsResult {
  groups: Group[];
  loading: boolean;
  error: string | null;
}

function mapGroup(doc: any): Group {
  const data = doc.data() as any;
  return {
    id: doc.id,
    name: data.name ?? '',
    teacherId: data.teacherId ?? '',
    daysOfWeek: data.daysOfWeek ?? [],
    startTime: data.startTime ?? '',
    endTime: data.endTime ?? '',
    durationMinutes: data.durationMinutes ?? 0,
    pricePerMonth: data.pricePerMonth ?? 0,
    isActive: data.isActive ?? true,
    createdAt: data.createdAt?.toDate?.() ?? new Date(),
  };
}

export function useAllGroups(): UseGroupsResult {
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const ref = collection(db, 'groups');
    const q = query(ref, orderBy('createdAt', 'desc'));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        setGroups(snapshot.docs.map(mapGroup));
        setLoading(false);
      },
      (err) => {
        setError(err.message);
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, []);

  return { groups, loading, error };
}

export function useTeacherGroups(teacherId: string | undefined): UseGroupsResult {
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!teacherId) {
      setGroups([]);
      setLoading(false);
      return;
    }

    const ref = collection(db, 'groups');
    const q = query(ref, where('teacherId', '==', teacherId));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        setGroups(snapshot.docs.map(mapGroup));
        setLoading(false);
      },
      (err) => {
        setError(err.message);
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, [teacherId]);

  return { groups, loading, error };
}
