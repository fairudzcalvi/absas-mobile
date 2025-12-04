import React, { createContext, useContext, useEffect, useState } from 'react';
import { DATA_EVENTS, dataEmitter, getAttendance, getCurrentUser, getGrades, getStudents } from '../utils/storage';

type DataContextType = {
  students: any[];
  attendance: any;
  grades: any;
  currentUser: any;
  refreshData: () => Promise<void>;
};

const DataContext = createContext<DataContextType>({
  students: [],
  attendance: {},
  grades: {},
  currentUser: null,
  refreshData: async () => {},
});

export const DataProvider = ({ children }: { children: React.ReactNode }) => {
  const [students, setStudents] = useState<any[]>([]);
  const [attendance, setAttendance] = useState<any>({});
  const [grades, setGrades] = useState<any>({});
  const [currentUser, setCurrentUser] = useState<any>(null);

  const refreshData = async () => {
    try {
      const [studentsData, attendanceData, gradesData, userData] = await Promise.all([
        getStudents(),
        getAttendance(),
        getGrades(),
        getCurrentUser(),
      ]);
      
      setStudents(studentsData);
      setAttendance(attendanceData || {});
      setGrades(gradesData || {});
      setCurrentUser(userData);
    } catch (error) {
      console.error('Error refreshing data:', error);
    }
  };

  // Set up event listeners for data updates
  useEffect(() => {
    // Initial data load
    refreshData();

    // Listen for data update events
    const onStudentsUpdated = () => {
      getStudents().then(setStudents);
    };

    const onAttendanceUpdated = () => {
      getAttendance().then(setAttendance);
    };

    const onGradesUpdated = () => {
      getGrades().then(setGrades);
    };

    const onUserUpdated = (user: any) => {
      setCurrentUser(user);
    };


    dataEmitter.on(DATA_EVENTS.STUDENTS_UPDATED, onStudentsUpdated);
    dataEmitter.on(DATA_EVENTS.ATTENDANCE_UPDATED, onAttendanceUpdated);
    dataEmitter.on(DATA_EVENTS.GRADES_UPDATED, onGradesUpdated);
    dataEmitter.on(DATA_EVENTS.USER_UPDATED, onUserUpdated);

    // Clean up event listeners
    return () => {
      dataEmitter.off(DATA_EVENTS.STUDENTS_UPDATED, onStudentsUpdated);
      dataEmitter.off(DATA_EVENTS.ATTENDANCE_UPDATED, onAttendanceUpdated);
      dataEmitter.off(DATA_EVENTS.GRADES_UPDATED, onGradesUpdated);
      dataEmitter.off(DATA_EVENTS.USER_UPDATED, onUserUpdated);
    };
  }, []);

  return (
    <DataContext.Provider value={{ students, attendance, grades, currentUser, refreshData }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  return useContext(DataContext);
};