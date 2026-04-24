import { useState, useEffect } from 'react';
import { SchoolData, Student, Teacher, Course, Grade, FeePayment, StaffPayment, GeneralExpense, DisciplineRecord, AppUser } from '../types';

const STORAGE_KEY = 'ecomanage_data_v1';

const initialData: SchoolData = {
  schoolName: 'INSTITUT DE LA LIGUE MONDIALE ISLAMIQUE (ILMI)',
  schoolAddress: 'BP : 11936 NIAMEY - NIGER',
  schoolPhone: '20. 31. 53. 42',
  classList: ['6ème', '5ème', '4ème', '3ème', '2nde', '1ère', 'Tle A1', 'Tle D'],
  classSettings: [
    { className: '6ème', tuitionFee: 56000, registrationFee: 5000, cycle: 'Premier Cycle' },
    { className: '5ème', tuitionFee: 56000, registrationFee: 5000, cycle: 'Premier Cycle' },
    { className: '4ème', tuitionFee: 56000, registrationFee: 5000, cycle: 'Premier Cycle' },
    { className: '3ème', tuitionFee: 64000, registrationFee: 5000, cycle: 'Premier Cycle' },
    { className: '2nde', tuitionFee: 80000, registrationFee: 5000, cycle: 'Second Cycle' },
    { className: '1ère', tuitionFee: 80000, registrationFee: 5000, cycle: 'Second Cycle' },
    { className: 'Tle A1', tuitionFee: 96000, registrationFee: 5000, cycle: 'Second Cycle' },
    { className: 'Tle D', tuitionFee: 96000, registrationFee: 5000, cycle: 'Second Cycle' },
  ],
  terms: ['1e SEMESTRE', '2e SEMESTRE'],
  students: [
    { id: 'S1', matricule: '3109', firstName: 'Abass', lastName: 'Kassoum', birthDate: '2008-01-01', birthPlace: 'Niamey', gender: 'M', grade: 'Tle A1', parentContact: '96.00.00.01', photoUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=150&h=150' },
    { id: 'S2', matricule: '3110', firstName: 'Mariama', lastName: 'Sani', birthDate: '2009-05-12', birthPlace: 'Dosso', gender: 'F', grade: '5ème', parentContact: '90.11.22.33', photoUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=150&h=150' },
  ],
  teachers: [
    { id: 'T1', firstName: 'Albert', lastName: 'Einstein', specialty: 'Physique', email: 'albert@ecole.com', photoUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=150&h=150' },
    { id: 'T2', firstName: 'Ada', lastName: 'Lovelace', specialty: 'Informatique', email: 'ada@ecole.com', photoUrl: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=150&h=150' },
  ],
  courses: [
    { id: 'C1', name: 'Français', nameArabic: 'الفرنسية', teacherId: 'T1', coefficient: 4, grade: 'Tle A1' },
    { id: 'C2', name: 'Anglais', nameArabic: 'الإنجليزية', teacherId: 'T2', coefficient: 3, grade: '5ème' },
    { id: 'C3', name: 'Arabe', nameArabic: 'اللغة العربية', teacherId: 'T1', coefficient: 4, grade: 'Tle A1' },
    { id: 'C4', name: 'E.I', nameArabic: 'التربية الإسلامية', teacherId: 'T2', coefficient: 2, grade: '5ème' },
    { id: 'C5', name: 'H.G', nameArabic: 'التاريخ والجغرافيا', teacherId: 'T1', coefficient: 3, grade: 'Tle A1' },
    { id: 'C6', name: 'Philosophie', nameArabic: 'الفلسفة', teacherId: 'T2', coefficient: 4, grade: 'Tle A1' },
    { id: 'C7', name: 'Maths', nameArabic: 'الرياضيات', teacherId: 'T1', coefficient: 2, grade: '5ème' },
    { id: 'C8', name: 'E.F', nameArabic: 'الاقتصاد الأسري', teacherId: 'T2', coefficient: 1, grade: '5ème' },
    { id: 'C9', name: 'E.P.S', nameArabic: 'الرياضة البدنية', teacherId: 'T1', coefficient: 1, grade: 'Tle A1' },
    { id: 'C10', name: 'Conduite', nameArabic: 'السلوك', teacherId: 'T2', coefficient: 1, grade: '5ème' },
  ],
  grades: [
    { id: 'G1', studentId: 'S1', courseId: 'C1', classAverage: 15, compositionValue: 8, term: '1e SEMESTRE' },
    { id: 'G2', studentId: 'S1', courseId: 'C2', classAverage: 11, compositionValue: 4, term: '1e SEMESTRE' },
    { id: 'G3', studentId: 'S1', courseId: 'C3', classAverage: 14, compositionValue: 16, term: '1e SEMESTRE' },
    { id: 'G4', studentId: 'S1', courseId: 'C4', classAverage: 17, compositionValue: 17, term: '1e SEMESTRE' },
    { id: 'G5', studentId: 'S1', courseId: 'C5', classAverage: 13, compositionValue: 14, term: '1e SEMESTRE' },
    { id: 'G6', studentId: 'S1', courseId: 'C6', classAverage: 13, compositionValue: 13, term: '1e SEMESTRE' },
    { id: 'G7', studentId: 'S1', courseId: 'C7', classAverage: 1.5, compositionValue: 3, term: '1e SEMESTRE' },
    { id: 'G8', studentId: 'S1', courseId: 'C8', classAverage: 15, compositionValue: 13, term: '1e SEMESTRE' },
    { id: 'G9', studentId: 'S1', courseId: 'C9', classAverage: 10, compositionValue: 10, term: '1e SEMESTRE' },
    { id: 'G10', studentId: 'S1', courseId: 'C10', classAverage: 18, compositionValue: 18, term: '1e SEMESTRE' },
  ],
  feePayments: [],
  staffPayments: [],
  expenses: [],
  disciplineRecords: [],
  users: [
    { id: 'U1', username: 'dg', password: 'password123', fullName: 'Directeur Général', role: 'admin', email: 'dg@faycal.edu', status: 'active' },
    { id: 'U2', username: 'proviseur', password: 'password123', fullName: 'Proviseur du Lycée', role: 'proviseur', email: 'proviseur@faycal.edu', status: 'active' },
    { id: 'U3', username: 'censeur', password: 'password123', fullName: 'Censeur des Études', role: 'censeur', email: 'censeur@faycal.edu', status: 'active' },
    { id: 'U4', username: 'surveillant', password: 'password123', fullName: 'Surveillant Général', role: 'surveillant', email: 'surveillant@faycal.edu', status: 'active' },
    { id: 'U5', username: 'comptable', password: 'password123', fullName: 'Comptable Principal', role: 'accountant', email: 'fin@faycal.edu', status: 'active' },
  ],
};

export function useSchoolStore() {
  const [currentUser, setCurrentUser] = useState<AppUser | null>(() => {
    const saved = localStorage.getItem('ecomanage_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [data, setData] = useState<SchoolData>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    
    const deduplicate = <T extends { id: string }>(arr: T[]): T[] => {
      const seen = new Set();
      return arr.filter(item => {
        const id = item.id;
        if (!id || seen.has(id)) return false;
        seen.add(id);
        return true;
      });
    };

    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return {
          ...initialData,
          ...parsed,
          classList: parsed.classList || initialData.classList,
          classSettings: parsed.classSettings || initialData.classSettings,
          terms: parsed.terms || initialData.terms,
          students: deduplicate(parsed.students || []),
          teachers: deduplicate(parsed.teachers || []),
          courses: deduplicate(parsed.courses || []),
          grades: deduplicate(parsed.grades || []),
          feePayments: deduplicate(parsed.feePayments || []),
          staffPayments: deduplicate(parsed.staffPayments || []),
          expenses: deduplicate(parsed.expenses || []),
          disciplineRecords: deduplicate(parsed.disciplineRecords || []),
          users: parsed.users !== undefined ? deduplicate(parsed.users) : initialData.users,
        };
      } catch (e) {
        console.error("Failed to parse school data", e);
        return initialData;
      }
    }
    return initialData;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('ecomanage_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('ecomanage_user');
    }
  }, [currentUser]);

  const login = (username: string, password: string): boolean => {
    const user = data.users.find(u => u.username === username && u.password === password);
    if (user && user.status === 'active') {
      setCurrentUser(user);
      return true;
    }
    return false;
  };

  const logout = () => {
    setCurrentUser(null);
  };

  const addStudent = (student: Omit<Student, 'id' | 'matricule'>) => {
    const lastMatricule = data.students.reduce((max, s) => {
      const num = parseInt(s.matricule);
      return isNaN(num) ? max : Math.max(max, num);
    }, 3100); // Base starting matricule if none exist or below this
    
    const nextMatricule = (lastMatricule + 1).toString();
    const newStudent: Student = { 
      ...student, 
      id: crypto.randomUUID(),
      matricule: nextMatricule 
    };
    setData(prev => ({ ...prev, students: [...prev.students, newStudent] }));
  };

  const updateStudent = (id: string, updates: Partial<Student>) => {
    setData(prev => ({
      ...prev,
      students: prev.students.map(s => s.id === id ? { ...s, ...updates } : s)
    }));
  };

  const deleteStudent = (id: string) => {
    setData(prev => ({
      ...prev,
      students: prev.students.filter(s => s.id !== id),
      grades: prev.grades.filter(g => g.studentId !== id),
      feePayments: prev.feePayments.filter(p => p.studentId !== id)
    }));
  };

  const deleteAllStudents = () => {
    setData(prev => ({
      ...prev,
      students: [],
      grades: [],
      feePayments: []
    }));
  };

  const addTeacher = (teacher: Omit<Teacher, 'id'>) => {
    const newTeacher = { ...teacher, id: crypto.randomUUID() };
    setData(prev => ({ ...prev, teachers: [...prev.teachers, newTeacher] }));
  };

  const updateTeacher = (id: string, updates: Partial<Teacher>) => {
    setData(prev => ({
      ...prev,
      teachers: prev.teachers.map(t => t.id === id ? { ...t, ...updates } : t)
    }));
  };

  const deleteTeacher = (id: string) => {
    setData(prev => ({
      ...prev,
      teachers: prev.teachers.filter(t => t.id !== id),
      courses: prev.courses.map(c => c.teacherId === id ? { ...c, teacherId: '' } : c)
    }));
  };

  const deleteAllTeachers = () => {
    setData(prev => ({
      ...prev,
      teachers: [],
      courses: prev.courses.map(c => ({ ...c, teacherId: '' }))
    }));
  };

  const addCourse = (course: Omit<Course, 'id'>) => {
    const newCourse = { ...course, id: crypto.randomUUID() };
    setData(prev => ({ ...prev, courses: [...prev.courses, newCourse] }));
  };

  const deleteCourse = (id: string) => {
    setData(prev => ({
      ...prev,
      courses: prev.courses.filter(c => c.id !== id),
      grades: prev.grades.filter(g => g.courseId !== id)
    }));
  };

  const deleteAllCourses = () => {
    setData(prev => ({
      ...prev,
      courses: [],
      grades: [] // Also clear grades as they depend on courses
    }));
  };

  const addGrade = (grade: Omit<Grade, 'id'>) => {
    const newGrade = { ...grade, id: crypto.randomUUID() };
    setData(prev => ({ ...prev, grades: [...prev.grades, newGrade] }));
  };

  const deleteGrade = (id: string) => {
    setData(prev => ({
      ...prev,
      grades: prev.grades.filter(g => g.id !== id)
    }));
  };

  const addFeePayment = (payment: Omit<FeePayment, 'id'>) => {
    const newPayment = { ...payment, id: crypto.randomUUID() };
    setData(prev => ({ ...prev, feePayments: [...prev.feePayments, newPayment] }));
  };

  const deleteFeePayment = (id: string) => {
    setData(prev => ({
      ...prev,
      feePayments: prev.feePayments.filter(p => p.id !== id)
    }));
  };

  const addStaffPayment = (salary: Omit<StaffPayment, 'id'>) => {
    const newSalary = { ...salary, id: crypto.randomUUID() };
    setData(prev => ({ ...prev, staffPayments: [...prev.staffPayments, newSalary] }));
  };

  const deleteStaffPayment = (id: string) => {
    setData(prev => ({
      ...prev,
      staffPayments: prev.staffPayments.filter(p => p.id !== id)
    }));
  };

  const addExpense = (expense: Omit<GeneralExpense, 'id'>) => {
    const newExpense = { ...expense, id: crypto.randomUUID() };
    setData(prev => ({ ...prev, expenses: [...prev.expenses, newExpense] }));
  };

  const deleteExpense = (id: string) => {
    setData(prev => ({
      ...prev,
      expenses: prev.expenses.filter(e => e.id !== id)
    }));
  };

  const addDisciplineRecord = (record: Omit<DisciplineRecord, 'id'>) => {
    const newRecord = { ...record, id: crypto.randomUUID() };
    setData(prev => ({ ...prev, disciplineRecords: [...prev.disciplineRecords, newRecord] }));

    // Apply penalty if it's a student record that affects conduct
    if (record.targetType === 'student' && ['absence', 'late', 'sanction'].includes(record.type)) {
      let penalty = 0;
      if (record.type === 'absence') penalty = 1.0;
      else if (record.type === 'late') penalty = 0.5;
      else if (record.type === 'sanction') penalty = 2.0;

      applyConductPenalty(record.targetId, record.term, penalty);
    }
  };

  const updateDisciplineRecord = (id: string, updates: Partial<DisciplineRecord>) => {
    setData(prev => ({
      ...prev,
      disciplineRecords: prev.disciplineRecords.map(r => r.id === id ? { ...r, ...updates } : r)
    }));
  };

  const deleteDisciplineRecord = (id: string) => {
    const record = data.disciplineRecords.find(r => r.id === id);
    
    setData(prev => ({
      ...prev,
      disciplineRecords: prev.disciplineRecords.filter(r => r.id !== id)
    }));

    // Reverse penalty if it's a student record
    if (record && record.targetType === 'student' && ['absence', 'late', 'sanction'].includes(record.type)) {
      let penalty = 0;
      if (record.type === 'absence') penalty = 1.0;
      else if (record.type === 'late') penalty = 0.5;
      else if (record.type === 'sanction') penalty = 2.0;

      applyConductPenalty(record.targetId, record.term, -penalty); // Negative penalty = bonus
    }
  };

  const applyConductPenalty = (studentId: string, term: string, points: number) => {
    setData(prev => {
      const student = prev.students.find(s => s.id === studentId);
      if (!student) return prev;

      const conductCourse = prev.courses.find(c => 
        c.grade === student.grade && 
        (c.name.toLowerCase().includes('conduite') || c.name.toLowerCase().includes('comportement') || c.name.toLowerCase().includes('سلوك'))
      );

      if (!conductCourse) return prev;

      const existingGrade = prev.grades.find(g => g.studentId === studentId && g.courseId === conductCourse.id && g.term === term);

      if (existingGrade) {
        return {
          ...prev,
          grades: prev.grades.map(g => g.id === existingGrade.id 
            ? { ...g, compositionValue: Math.max(0, Math.min(20, g.compositionValue - points)) } 
            : g
          )
        };
      } else {
        // Create a new conduct grade starting from 20
        const newGrade: Grade = {
          id: crypto.randomUUID(),
          studentId,
          courseId: conductCourse.id,
          term,
          compositionValue: Math.max(0, 20 - points),
          classAverage: 20
        };
        return {
          ...prev,
          grades: [...prev.grades, newGrade]
        };
      }
    });
  };

  const addUser = (user: Omit<AppUser, 'id'>) => {
    const newUser = { ...user, id: crypto.randomUUID() };
    setData(prev => ({ ...prev, users: [...prev.users, newUser] }));
  };

  const updateUser = (id: string, updates: Partial<AppUser>) => {
    setData(prev => ({
      ...prev,
      users: prev.users.map(u => u.id === id ? { ...u, ...updates } : u)
    }));
  };

  const deleteUser = (id: string) => {
    setData(prev => {
      const newUsers = prev.users.filter(u => u.id !== id);
      return { ...prev, users: newUsers };
    });
    
    // Check if we just deleted ourselves
    if (currentUser?.id === id) {
      logout();
    }
    
    alert("L'utilisateur a été supprimé avec succès.");
  };

  const resetUsers = () => {
    setData(prev => {
      const filtered = prev.users.filter(u => u.role === 'admin' || u.role === 'proviseur');
      const unique = Array.from(new Map(filtered.map(u => [u.id, u])).values());
      return { ...prev, users: unique };
    });
    alert("Tous les comptes ont été supprimés, sauf le Directeur Général et le Proviseur.");
  };

  const clearAllData = () => {
    localStorage.removeItem(STORAGE_KEY);
    window.location.reload();
  };

  const activateAllUsers = () => {
    setData(prev => ({
      ...prev,
      users: prev.users.map(u => ({ ...u, status: 'active' }))
    }));
  };

  const updateSchoolInfo = (info: Partial<Pick<SchoolData, 'schoolName' | 'schoolAddress' | 'schoolPhone' | 'classList' | 'terms' | 'classSettings'>>) => {
    setData(prev => ({ ...prev, ...info }));
  };

  const updateClassSetting = (className: string, updates: Partial<{ tuitionFee: number, registrationFee: number }>) => {
    setData(prev => ({
      ...prev,
      classSettings: prev.classSettings.map(s => s.className === className ? { ...s, ...updates } : s)
    }));
  };

  const deleteClass = (className: string) => {
    setData(prev => ({
      ...prev,
      classList: prev.classList.filter(c => c !== className),
      classSettings: prev.classSettings.filter(s => s.className !== className),
      courses: prev.courses.filter(c => c.grade !== className),
      // Grades are mostly linked to students, and we check for students before delete.
      // But clearing grades for that class's courses is extra safety.
      grades: prev.grades.filter(g => {
        const course = prev.courses.find(c => c.id === g.courseId);
        return course ? course.grade !== className : true;
      })
    }));
  };

  return {
    data,
    addStudent,
    updateStudent,
    deleteStudent,
    deleteAllStudents,
    addTeacher,
    updateTeacher,
    deleteTeacher,
    deleteAllTeachers,
    addCourse,
    deleteCourse,
    deleteAllCourses,
    addGrade,
    deleteGrade,
    addFeePayment,
    deleteFeePayment,
    addStaffPayment,
    deleteStaffPayment,
    addExpense,
    deleteExpense,
    addDisciplineRecord,
    updateDisciplineRecord,
    deleteDisciplineRecord,
    addUser,
    updateUser,
    deleteUser,
    resetUsers,
    clearAllData,
    activateAllUsers,
    updateSchoolInfo,
    updateClassSetting,
    deleteClass,
    currentUser,
    login,
    logout,
  };
}
