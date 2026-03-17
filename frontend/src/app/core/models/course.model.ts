export interface Schedule {
  day: string;
  startTime: string;
  endTime: string;
}

export interface Course {
  _id: string;
  title: string;
  titleAr?: string;
  description?: string;
  descriptionAr?: string;
  teacherId: any;
  schedule: Schedule[];
  level: 'beginner' | 'intermediate' | 'advanced';
  maxStudents: number;
  students: any[];
  isActive: boolean;
  createdAt?: string;
}
