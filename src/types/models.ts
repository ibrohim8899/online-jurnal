import { UserRole } from './roles';

export interface AppUser {
  uid: string;
  email: string | null;
  fullName?: string;
  role: UserRole | null;
}

export interface Group {
  id: string;
  name: string;
  teacherId: string;
  daysOfWeek: number[];
  startTime: string;
  endTime?: string;
  durationMinutes: number;
  pricePerMonth: number;
  isActive: boolean;
  createdAt: Date;
}

export interface Student {
  id: string;
  fullName: string;
  phone: string;
  groupId: string;
  status: 'active' | 'inactive';
  joinedAt: Date;
}

export interface Lesson {
  id: string;
  groupId: string;
  date: Date;
  topic?: string;
  createdBy: string;
  createdAt: Date;
}

export interface Attendance {
  id: string;
  lessonId?: string;
  groupId: string;
  studentId: string;
  dateKey?: string;
  status: 'present' | 'absent';
  createdBy: string;
  createdAt: Date;
}

export interface Payment {
  id: string;
  studentId: string;
  groupId: string;
  month: string;
  amount: number;
  method: 'cash' | 'card';
  status: 'paid' | 'unpaid' | 'partial';
  updatedBy: string;
  updatedAt: Date;
}
