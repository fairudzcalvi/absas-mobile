    import AsyncStorage from '@react-native-async-storage/async-storage';
import { EventEmitter } from 'eventemitter3'; // Import from eventemitter3

    // Create an event emitter for data changes
    export const dataEmitter = new EventEmitter();

// Storage Keys
export const STORAGE_KEYS = {
  CURRENT_USER: 'absas_current_user',
  STUDENTS: 'absas_students',
  TEACHERS: 'absas_teachers',
  ATTENDANCE: 'absas_attendance',
  GRADES: 'absas_grades',
};

// Event names
export const DATA_EVENTS = {
  STUDENTS_UPDATED: 'students_updated',
  ATTENDANCE_UPDATED: 'attendance_updated',
  GRADES_UPDATED: 'grades_updated',
  USER_UPDATED: 'user_updated',
};

// ============================================================
// USER MANAGEMENT
// ============================================================

export const saveCurrentUser = async (user: any) => {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
    dataEmitter.emit(DATA_EVENTS.USER_UPDATED, user);
    return true;
  } catch (error) {
    console.error('Error saving current user:', error);
    return false;
  }
};

export const getCurrentUser = async () => {
  try {
    const user = await AsyncStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    return user ? JSON.parse(user) : null;
  } catch (error) {
    console.error('Error getting current user:', error);
    return null;
  }
};

export const clearCurrentUser = async () => {
  try {
    await AsyncStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    return true;
  } catch (error) {
    console.error('Error clearing current user:', error);
    return false;
  }
};

// ============================================================
// STUDENTS MANAGEMENT
// ============================================================

export const getStudents = async () => {
  try {
    const students = await AsyncStorage.getItem(STORAGE_KEYS.STUDENTS);
    return students ? JSON.parse(students) : [];
  } catch (error) {
    console.error('Error getting students:', error);
    return [];
  }
};

export const saveStudents = async (students: any[]) => {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(students));
    dataEmitter.emit(DATA_EVENTS.STUDENTS_UPDATED, students);
    return true;
  } catch (error) {
    console.error('Error saving students:', error);
    return false;
  }
};

export const addStudent = async (student: any) => {
  try {
    const students = await getStudents();
    const newStudent = {
      ...student,
      id: `S${Date.now()}`,
      status: 'Active',
      enrollDate: new Date().toISOString().split('T')[0],
    };
    students.push(newStudent);
    await saveStudents(students);
    return newStudent;
  } catch (error) {
    console.error('Error adding student:', error);
    return null;
  }
};

export const updateStudent = async (studentId: string, updatedData: any) => {
  try {
    const students = await getStudents();
    const index = students.findIndex((s: any) => s.id === studentId);
    if (index !== -1) {
      students[index] = { ...students[index], ...updatedData };
      await saveStudents(students);
      return students[index];
    }
    return null;
  } catch (error) {
    console.error('Error updating student:', error);
    return null;
  }
};

export const deleteStudent = async (studentId: string) => {
  try {
    const students = await getStudents();
    const filtered = students.filter((s: any) => s.id !== studentId);
    await saveStudents(filtered);
    return true;
  } catch (error) {
    console.error('Error deleting student:', error);
    return false;
  }
};

// ============================================================
// TEACHERS MANAGEMENT
// ============================================================

export const getTeachers = async () => {
  try {
    const teachers = await AsyncStorage.getItem(STORAGE_KEYS.TEACHERS);
    return teachers ? JSON.parse(teachers) : [];
  } catch (error) {
    console.error('Error getting teachers:', error);
    return [];
  }
};

export const saveTeachers = async (teachers: any[]) => {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.TEACHERS, JSON.stringify(teachers));
    return true;
  } catch (error) {
    console.error('Error saving teachers:', error);
    return false;
  }
};

// ============================================================
// ATTENDANCE MANAGEMENT
// ============================================================

export const getAttendance = async () => {
  try {
    const attendance = await AsyncStorage.getItem(STORAGE_KEYS.ATTENDANCE);
    return attendance ? JSON.parse(attendance) : {};
  } catch (error) {
    console.error('Error getting attendance:', error);
    return {};
  }
};

export const saveAttendance = async (attendance: any) => {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.ATTENDANCE, JSON.stringify(attendance));
    dataEmitter.emit(DATA_EVENTS.ATTENDANCE_UPDATED, attendance);
    return true;
  } catch (error) {
    console.error('Error saving attendance:', error);
    return false;
  }
};

export const setStudentAttendance = async (date: string, studentId: string, status: 'Present' | 'Absent' | 'Late') => {
  try {
    const attendance = await getAttendance();
    const key = `${date}_${studentId}`;
    attendance[key] = { status, date, studentId };
    await saveAttendance(attendance);
    // Emit event after saving attendance
    dataEmitter.emit(DATA_EVENTS.ATTENDANCE_UPDATED, { date, studentId, status });
    return true;
  } catch (error) {
    console.error('Error setting attendance:', error);
    return false;
  }
};

export const getStudentAttendanceForDate = async (date: string, studentId: string) => {
  try {
    const attendance = await getAttendance();
    const key = `${date}_${studentId}`;
    return attendance[key] || null;
  } catch (error) {
    console.error('Error getting student attendance:', error);
    return null;
  }
};

// ============================================================
// GRADES MANAGEMENT
// ============================================================

export const getGrades = async () => {
  try {
    const grades = await AsyncStorage.getItem(STORAGE_KEYS.GRADES);
    return grades ? JSON.parse(grades) : {};
  } catch (error) {
    console.error('Error getting grades:', error);
    return {};
  }
};

export const saveGrades = async (grades: any) => {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.GRADES, JSON.stringify(grades));
    dataEmitter.emit(DATA_EVENTS.GRADES_UPDATED, grades);
    return true;
  } catch (error) {
    console.error('Error saving grades:', error);
    return false;
  }
};

export const setStudentGrade = async (
  grade: string,
  subject: string,
  studentId: string,
  quarter: 'q1' | 'q2' | 'q3' | 'q4',
  value: number
) => {
  try {
    const grades = await getGrades();
    const key = `${grade}_${subject}`;
    
    if (!grades[key]) {
      grades[key] = {};
    }
    
    if (!grades[key][studentId]) {
      grades[key][studentId] = { q1: '', q2: '', q3: '', q4: '' };
    }
    
    grades[key][studentId][quarter] = value;
    await saveGrades(grades);
    return true;
  } catch (error) {
    console.error('Error setting student grade:', error);
    return false;
  }
};

export const getStudentGrades = async (grade: string, subject: string, studentId: string) => {
  try {
    const grades = await getGrades();
    
    if (subject === 'all') {
      // Return all subjects for this student in the grade
      const studentGrades: any = {};
      Object.keys(grades).forEach((key) => {
        if (key.startsWith(`${grade}_`)) {
          const subjectName = key.split('_').slice(1).join('_');
          if (grades[key][studentId]) {
            studentGrades[subjectName] = grades[key][studentId];
          }
        }
      });
      return studentGrades;
    } else {
      // Return specific subject grades
      const gradeKey = `${grade}_${subject}`;
      if (grades[gradeKey] && grades[gradeKey][studentId]) {
        return grades[gradeKey][studentId];
      }
      return null;
    }
  } catch (error) {
    console.error('Error getting student grades:', error);
    return null;
  }
};

// ============================================================
// INITIALIZATION - Sample Data
// ============================================================

export const initializeDefaultData = async () => {
  try {
    // Check if data already exists
    const students: any[] = await getStudents();
    const teachers: any[] = await getTeachers();
    
    // Check if Juanito Dela Cruz exists
    const juanitoExists: boolean = students.some((s: any) => 
      s.firstName === 'Juanito' && s.lastName === 'Dela Cruz'
    );
    
    if (!juanitoExists) {
      // Add Juanito Dela Cruz as a sample student
      await addStudent({
        firstName: 'Juanito',
        lastName: 'Dela Cruz',
        lrn: '202500000001',
        grade: '10',
        sex: 'Male',
        age: 17,
        email: 'juanito.delacruz@school.edu',
        phone: '09171234567',
        address: '123 Sample St, Sample City',
        guardian: 'Maria Dela Cruz',
        guardianContact: '09187654321',
        status: 'Active',
        enrollDate: new Date().toISOString().split('T')[0],
      });
    }
    
    // Initialize sample students if none exist
    if (students.length === 0) {
      const sampleStudents: any[] = [];
      let idCounter: number = 1;
      
      const SECTIONS: { [key: number]: string } = {
        1: 'MATTHEW', 2: 'MARK', 3: 'LUKE', 4: 'JOHN', 5: 'ACTS',
        6: 'ROMANS', 7: 'GENESIS', 8: 'EXODUS', 9: 'LEVITICUS', 10: 'NUMBERS',
      };
      
      for (let grade: number = 1; grade <= 10; grade++) {
        for (let i: number = 1; i <= 12; i++) {
          sampleStudents.push({
            id: `S${String(idCounter).padStart(3, '0')}`,
            lrn: `2025${String(idCounter).padStart(8, '0')}`,
            firstName: `Student${idCounter}`,
            lastName: SECTIONS[grade],
            grade: String(grade),
            sex: i % 2 === 0 ? 'Male' : 'Female',
            age: 10 + grade,
            email: `student${idCounter}@school.edu`,
            phone: `0917${String(2000000 + idCounter)}`,
            address: 'Brgy. Example City',
            guardian: `Parent ${idCounter}`,
            guardianContact: `09${String(300000000 + idCounter)}`,
            status: 'Active',
            enrollDate: '2025-06-01',
          });
          idCounter++;
        }
      }
      
      await saveStudents(sampleStudents);
    }
    
    // Initialize default teacher if none exists
    if (teachers.length === 0) {
      const defaultTeacher: any = {
        id: 'teacher01',
        username: 'admin',
        password: 'admin123',
        fullName: 'Teacher Account',
        accountType: 'teacher',
      };
      await saveTeachers([defaultTeacher]);
    }
    
    return true;
  } catch (error) {
    console.error('Error initializing default data:', error);
    return false;
  }
};

// ============================================================
// CLEAR ALL DATA (for testing)
// ============================================================

export const clearAllData = async () => {
  try {
    await AsyncStorage.multiRemove([
      STORAGE_KEYS.CURRENT_USER,
      STORAGE_KEYS.STUDENTS,
      STORAGE_KEYS.TEACHERS,
      STORAGE_KEYS.ATTENDANCE,
      STORAGE_KEYS.GRADES,
    ]);
    return true;
  } catch (error) {
    console.error('Error clearing all data:', error);
    return false;
  }
};