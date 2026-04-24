
export type Student = {
  id: string;
  matricule: string;
  firstName: string;
  lastName: string;
  birthDate: string;
  birthPlace: string;
  gender: 'M' | 'F';
  grade: string;
  parentContact?: string;
  photoUrl?: string;
};

export type Teacher = {
  id: string;
  firstName: string;
  lastName: string;
  specialty: string;
  email: string;
  photoUrl?: string;
};

export type Course = {
  id: string;
  name: string;
  nameArabic?: string;
  teacherId: string;
  coefficient: number;
  grade: string; // The class associated with this course instance
};

export type Grade = {
  id: string;
  studentId: string;
  courseId: string;
  classAverage?: number; // Moyenne de classe
  compositionValue: number; // Compo
  term: string; // e.g., '1e SEMESTRE'
};

export type FeePayment = {
  id: string;
  studentId: string;
  amount: number;
  date: string;
  type: 'Inscription' | 'Scolarité' | 'Autre';
  description?: string;
};

export type StaffPayment = {
  id: string;
  teacherId: string;
  amount: number;
  date: string;
  month: string;
  description?: string;
};

export type GeneralExpense = {
  id: string;
  category: string;
  amount: number;
  date: string;
  description: string;
};

export type AppUser = {
  id: string;
  username: string;
  password?: string; // Optional for safety in some contexts, but needed for login
  fullName: string;
  role: 'admin' | 'secretary' | 'accountant' | 'proviseur' | 'censeur' | 'surveillant';
  email: string;
  status: 'active' | 'inactive';
};

export type DisciplineRecord = {
  id: string;
  targetId: string; // studentId or teacherId
  targetType: 'student' | 'teacher';
  type: 'absence' | 'late' | 'exit' | 'leave' | 'sanction';
  date: string;
  term: string; // To match with grades
  duration?: string; 
  reason: string;
  status: 'pending' | 'approved' | 'rejected' | 'recorded';
};

export type ClassSetting = {
  className: string;
  tuitionFee: number;
  registrationFee: number;
  cycle?: 'Premier Cycle' | 'Second Cycle' | 'Primaire' | 'Autre';
};

export type SchoolData = {
  schoolName: string;
  schoolAddress: string;
  schoolPhone: string;
  classList: string[]; // Grouping classes/grades
  classSettings: ClassSetting[]; // New: settings per class
  terms: string[]; // e.g. ['1e SEMESTRE', '2e SEMESTRE']
  students: Student[];
  teachers: Teacher[];
  courses: Course[];
  grades: Grade[];
  feePayments: FeePayment[];
  staffPayments: StaffPayment[];
  expenses: GeneralExpense[];
  disciplineRecords: DisciplineRecord[];
  users: AppUser[];
};
