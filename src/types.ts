export type CourseLevel = 'Básico' | 'Intermédio' | 'Avançado';

export interface UserProfile {
  uid: string;
  email: string;
  displayName?: string;
  photoURL?: string;
  role: 'student' | 'admin';
  createdAt: string;
}

export interface Enrollment {
  id?: string;
  userId: string;
  level: CourseLevel;
  status: 'pending' | 'active';
  enrolledAt: string;
}

export interface Lesson {
  id: string;
  title: string;
  description?: string;
  videoUrl: string;
  level: CourseLevel;
  order: number;
}
