import { useEffect, useState } from 'react';
import { addDoc, collection, onSnapshot, orderBy, query, Timestamp, where } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Payment } from '../types/models';

interface UseGroupPaymentsResult {
  payments: Payment[];
  loading: boolean;
  error: string | null;
  addPayment: (input: {
    studentId: string;
    groupId: string;
    month: string;
    amount: number;
    method: 'cash' | 'card';
    status: 'paid' | 'unpaid' | 'partial';
    updatedBy: string;
  }) => Promise<void>;
}

function mapPayment(docSnapshot: any): Payment {
  const data = docSnapshot.data() as any;
  return {
    id: docSnapshot.id,
    studentId: data.studentId ?? '',
    groupId: data.groupId ?? '',
    month: data.month ?? '',
    amount: data.amount ?? 0,
    method: data.method ?? 'cash',
    status: data.status ?? 'unpaid',
    updatedBy: data.updatedBy ?? '',
    updatedAt: data.updatedAt?.toDate?.() ?? new Date(),
  };
}

export function useGroupPayments(groupId?: string): UseGroupPaymentsResult {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!groupId) {
      setPayments([]);
      setLoading(false);
      return;
    }

    const ref = collection(db, 'payments');
    const q = query(ref, where('groupId', '==', groupId), orderBy('month', 'desc'));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        setPayments(snapshot.docs.map(mapPayment));
        setLoading(false);
      },
      (err) => {
        setError(err.message);
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, [groupId]);

  const addPayment: UseGroupPaymentsResult['addPayment'] = async ({
    studentId,
    groupId: gid,
    month,
    amount,
    method,
    status,
    updatedBy,
  }) => {
    const now = new Date();
    await addDoc(collection(db, 'payments'), {
      studentId,
      groupId: gid,
      month,
      amount,
      method,
      status,
      updatedBy,
      updatedAt: Timestamp.fromDate(now),
    });
  };

  return { payments, loading, error, addPayment };
}
