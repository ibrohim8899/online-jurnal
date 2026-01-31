import { useEffect, useMemo, useState } from 'react';
import {
  addDoc,
  collection,
  doc,
  getDocs,
  limit,
  onSnapshot,
  query,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Attendance, Lesson, Student } from '../types/models';

interface UseGroupJournalOptions {
  groupId?: string;
  currentUserId?: string;
}

interface UseGroupJournalResult {
  students: Student[];
  attendanceMap: Record<string, Attendance | undefined>;
  loading: boolean;
  toggling: boolean;
  addStudent: (fullName: string, phone: string) => Promise<void>;
  toggleAttendance: (studentId: string) => Promise<void>;
}

function formatDateKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function useGroupJournal({ groupId, currentUserId }: UseGroupJournalOptions): UseGroupJournalResult {
  const [students, setStudents] = useState<Student[]>([]);
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState(false);

  // Load students of this group
  useEffect(() => {
    if (!groupId) {
      setStudents([]);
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
    });

    return () => unsubscribe();
  }, [groupId]);

  // Ensure or load today's lesson
  useEffect(() => {
    if (!groupId) return;

    let cancelled = false;

    const run = async () => {
      setLoading(true);
      try {
        const today = new Date();
        const dateKey = formatDateKey(today);

        const lessonsRef = collection(db, 'lessons');
        const q = query(
          lessonsRef,
          where('groupId', '==', groupId),
          where('dateKey', '==', dateKey),
          limit(1),
        );
        const snap = await getDocs(q);

        let lessonValue: Lesson;
        if (snap.empty) {
          const now = new Date();
          const docRef = await addDoc(lessonsRef, {
            groupId,
            date: now,
            dateKey,
            topic: '',
            createdBy: currentUserId ?? '',
            createdAt: now,
          });
          lessonValue = {
            id: docRef.id,
            groupId,
            date: now,
            topic: '',
            createdBy: currentUserId ?? '',
            createdAt: now,
          };
        } else {
          const d = snap.docs[0];
          const data = d.data() as any;
          lessonValue = {
            id: d.id,
            groupId: data.groupId ?? groupId,
            date: data.date?.toDate?.() ?? new Date(),
            topic: data.topic ?? '',
            createdBy: data.createdBy ?? '',
            createdAt: data.createdAt?.toDate?.() ?? new Date(),
          };
        }

        if (!cancelled) {
          setLesson(lessonValue);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void run();

    return () => {
      cancelled = true;
    };
  }, [groupId, currentUserId]);

  // Subscribe to attendance of this lesson
  useEffect(() => {
    if (!lesson) {
      setAttendance([]);
      return;
    }

    const ref = collection(db, 'attendance');
    const q = query(ref, where('lessonId', '==', lesson.id));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list: Attendance[] = snapshot.docs.map((d) => {
        const data = d.data() as any;
        return {
          id: d.id,
          lessonId: data.lessonId ?? lesson.id,
          groupId: data.groupId ?? lesson.groupId,
          studentId: data.studentId ?? '',
          status: data.status ?? 'absent',
          createdBy: data.createdBy ?? '',
          createdAt: data.createdAt?.toDate?.() ?? new Date(),
        };
      });
      setAttendance(list);
    });

    return () => unsubscribe();
  }, [lesson]);

  const attendanceMap = useMemo(() => {
    const map: Record<string, Attendance | undefined> = {};
    for (const a of attendance) {
      map[a.studentId] = a;
    }
    return map;
  }, [attendance]);

  const addStudent = async (fullName: string, phone: string): Promise<void> => {
    if (!groupId) return;
    const now = new Date();
    await addDoc(collection(db, 'students'), {
      fullName,
      phone,
      groupId,
      status: 'active',
      joinedAt: now,
    });
  };

  const toggleAttendance = async (studentId: string): Promise<void> => {
    if (!groupId || !lesson) return;
    const current = attendanceMap[studentId];

    setToggling(true);
    try {
      if (!current) {
        const now = new Date();
        const ref = await addDoc(collection(db, 'attendance'), {
          lessonId: lesson.id,
          groupId,
          studentId,
          status: 'present',
          createdBy: currentUserId ?? '',
          createdAt: now,
        });
        setAttendance((prev) => [
          ...prev,
          {
            id: ref.id,
            lessonId: lesson.id,
            groupId,
            studentId,
            status: 'present',
            createdBy: currentUserId ?? '',
            createdAt: now,
          },
        ]);
      } else {
        const newStatus = current.status === 'present' ? 'absent' : 'present';
        await updateDoc(doc(db, 'attendance', current.id), {
          status: newStatus,
        });
        setAttendance((prev) =>
          prev.map((a) => (a.id === current.id ? { ...a, status: newStatus } : a)),
        );
      }
    } finally {
      setToggling(false);
    }
  };

  return {
    students,
    attendanceMap,
    loading,
    toggling,
    addStudent,
    toggleAttendance,
  };
}
