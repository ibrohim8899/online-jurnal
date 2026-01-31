import { useEffect, useMemo, useState } from 'react';
import { addDoc, collection, doc, getDoc, onSnapshot, query, updateDoc, where } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Attendance, Student } from '../types/models';

interface UseMonthlyGroupJournalOptions {
  groupId?: string;
  currentUserId?: string;
  monthKey?: string; // YYYY-MM
}

interface DayInfo {
  day: number;
  dateKey: string;
  isLessonDay: boolean;
}

interface UseMonthlyGroupJournalResult {
  students: Student[];
  days: DayInfo[];
  attendanceByStudent: Record<string, Record<string, 'present' | 'absent'>>;
  loading: boolean;
  toggling: boolean;
  toggleAttendance: (studentId: string, dateKey: string) => Promise<void>;
  daysOfWeek: number[];
  startTime?: string;
  endTime?: string;
  monthKey: string;
}

function parseMonthKey(monthKey: string): { year: number; monthIndex: number } {
  const [y, m] = monthKey.split('-').map((v) => parseInt(v, 10));
  const year = Number.isNaN(y) ? new Date().getFullYear() : y;
  const monthIndex = Number.isNaN(m) ? new Date().getMonth() : m - 1;
  return { year, monthIndex };
}

export function useMonthlyGroupJournal({
  groupId,
  currentUserId,
  monthKey,
}: UseMonthlyGroupJournalOptions): UseMonthlyGroupJournalResult {
  const now = new Date();
  const defaultMonthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const effectiveMonthKey = monthKey ?? defaultMonthKey;

  const [students, setStudents] = useState<Student[]>([]);
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [days, setDays] = useState<DayInfo[]>([]);
  const [daysOfWeek, setDaysOfWeek] = useState<number[]>([]);
  const [startTime, setStartTime] = useState<string | undefined>();
  const [endTime, setEndTime] = useState<string | undefined>();
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState(false);

  // Load students of this group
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

  // Load group schedule (daysOfWeek, start/end time)
  useEffect(() => {
    if (!groupId) {
      setDaysOfWeek([]);
      setStartTime(undefined);
      setEndTime(undefined);
      return;
    }

    const run = async () => {
      try {
        const ref = doc(db, 'groups', groupId);
        const snap = await getDoc(ref);
        const data = snap.data() as any | undefined;
        if (!data) return;
        setDaysOfWeek(data.daysOfWeek ?? []);
        setStartTime(data.startTime ?? undefined);
        setEndTime(data.endTime ?? undefined);
      } catch {
        // ignore
      }
    };

    void run();
  }, [groupId]);

  // Build days of current month and mark which are lesson days
  useEffect(() => {
    if (!groupId) {
      setDays([]);
      return;
    }

    const { year, monthIndex } = parseMonthKey(effectiveMonthKey);
    const lastDay = new Date(year, monthIndex + 1, 0).getDate();
    const result: DayInfo[] = [];

    for (let day = 1; day <= lastDay; day += 1) {
      const date = new Date(year, monthIndex, day);
      const dateKey = date.toISOString().slice(0, 10);
      const weekday = date.getDay(); // 0 = Yakshanba ... 6 = Shanba
      const weekdayNum = ((weekday + 6) % 7) + 1; // 1 = Du ... 7 = Yak
      const isLessonDay = daysOfWeek.includes(weekdayNum);
      result.push({ day, dateKey, isLessonDay });
    }

    setDays(result);
  }, [groupId, effectiveMonthKey, daysOfWeek]);

  // Subscribe to attendance of this group
  useEffect(() => {
    if (!groupId) {
      setAttendance([]);
      setLoading(false);
      return;
    }

    const ref = collection(db, 'attendance');
    const q = query(ref, where('groupId', '==', groupId));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list: Attendance[] = snapshot.docs.map((d) => {
          const data = d.data() as any;
          const createdAt: Date = data.createdAt?.toDate?.() ?? new Date();
          const dateKey: string | undefined = data.dateKey ?? createdAt.toISOString().slice(0, 10);
          return {
            id: d.id,
            lessonId: data.lessonId,
            groupId: data.groupId ?? groupId,
            studentId: data.studentId ?? '',
            dateKey,
            status: data.status ?? 'absent',
            createdBy: data.createdBy ?? '',
            createdAt,
          };
        });
        setAttendance(list);
        setLoading(false);
      },
      () => {
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, [groupId]);

  const attendanceByStudent = useMemo(() => {
    const result: Record<string, Record<string, 'present' | 'absent'>> = {};
    const monthPrefix = effectiveMonthKey; // YYYY-MM

    for (const a of attendance) {
      if (!a.studentId || !a.dateKey) continue;
      if (!a.dateKey.startsWith(monthPrefix)) continue;
      if (!result[a.studentId]) {
        result[a.studentId] = {};
      }
      result[a.studentId][a.dateKey] = a.status;
    }

    return result;
  }, [attendance, effectiveMonthKey]);

  const toggleAttendance = async (studentId: string, dateKey: string): Promise<void> => {
    if (!groupId) return;

    const existing = attendance.find(
      (a) => a.studentId === studentId && a.groupId === groupId && a.dateKey === dateKey,
    );

    setToggling(true);
    try {
      if (!existing) {
        const nowDate = new Date();
        await addDoc(collection(db, 'attendance'), {
          groupId,
          studentId,
          dateKey,
          status: 'present',
          createdBy: currentUserId ?? '',
          createdAt: nowDate,
        });
      } else {
        const newStatus = existing.status === 'present' ? 'absent' : 'present';
        await updateDoc(doc(db, 'attendance', existing.id), {
          status: newStatus,
        });
      }
    } finally {
      setToggling(false);
    }
  };

  return {
    students,
    days,
    attendanceByStudent,
    loading,
    toggling,
    toggleAttendance,
    daysOfWeek,
    startTime,
    endTime,
    monthKey: effectiveMonthKey,
  };
}
