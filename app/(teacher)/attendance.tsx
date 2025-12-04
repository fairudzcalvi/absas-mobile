import { Calendar } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Colors, SECTIONS } from '../../constants/Colors';
import { useData } from '../../contexts/DataContext';
import { DATA_EVENTS, dataEmitter, getAttendance, setStudentAttendance } from '../../utils/storage';

export default function TeacherAttendanceScreen() {
  const { students: contextStudents, refreshData } = useData();
  const [filteredStudents, setFilteredStudents] = useState<any[]>([]);
  const [attendance, setAttendance] = useState<any>({});
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [gradeFilter, setGradeFilter] = useState('');
  const [searchText, setSearchText] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    filterStudents();
  }, [contextStudents, gradeFilter, searchText, selectedDate]);

  useEffect(() => {
    const onAttendanceUpdated = () => {
      loadData();
      refreshData();
    };
    dataEmitter.on(DATA_EVENTS.ATTENDANCE_UPDATED, onAttendanceUpdated);
    return () => {
      dataEmitter.off(DATA_EVENTS.ATTENDANCE_UPDATED, onAttendanceUpdated);
    };
  }, []);

  const loadData = async () => {
    const attendanceData = await getAttendance();
    setAttendance(attendanceData || {});
    await refreshData();
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const filterStudents = () => {
    let filtered = [...contextStudents];

    if (gradeFilter) {
      filtered = filtered.filter((s) => s.grade === gradeFilter);
    }

    if (searchText) {
      const search = searchText.toLowerCase();
      filtered = filtered.filter(
        (s) =>
          s.firstName.toLowerCase().includes(search) ||
          s.lastName.toLowerCase().includes(search) ||
          s.id.toLowerCase().includes(search)
      );
    }

    setFilteredStudents(filtered);
  };

  const handleAttendance = async (studentId: string, status: 'Present' | 'Absent' | 'Late') => {
    await setStudentAttendance(selectedDate, studentId, status);
    await loadData();
    await refreshData();
    Alert.alert('Success', 'Attendance marked successfully');
  };

  const getStudentStatus = (studentId: string) => {
    const key = `${selectedDate}_${studentId}`;
    return attendance[key]?.status || null;
  };

  // Change date
  const changeDate = (days: number) => {
    const date = new Date(selectedDate);
    date.setDate(date.getDate() + days);
    setSelectedDate(date.toISOString().split('T')[0]);
  };

  return (
    <View style={styles.container}>
      <ScrollView refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
        <View style={styles.content}>
          {/* Date Selector */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Select Date</Text>
            <View style={styles.dateSelector}>
              <TouchableOpacity style={styles.dateBtn} onPress={() => changeDate(-1)}>
                <Text style={styles.dateBtnText}>← Prev</Text>
              </TouchableOpacity>
              <View style={styles.dateDisplay}>
                <Calendar size={20} color={Colors.maroon} />
                <Text style={styles.dateText}>
                  {new Date(selectedDate).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </Text>
              </View>
              <TouchableOpacity style={styles.dateBtn} onPress={() => changeDate(1)}>
                <Text style={styles.dateBtnText}>Next →</Text>
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              style={styles.todayBtn}
              onPress={() => setSelectedDate(new Date().toISOString().split('T')[0])}
            >
              <Text style={styles.todayBtnText}>Today</Text>
            </TouchableOpacity>
          </View>

          {/* Filters */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Filters</Text>
            <TextInput
              style={styles.input}
              placeholder="Search student..."
              value={searchText}
              onChangeText={setSearchText}
            />
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <TouchableOpacity
                style={[styles.filterChip, !gradeFilter && styles.filterChipActive]}
                onPress={() => setGradeFilter('')}
              >
                <Text style={[styles.filterChipText, !gradeFilter && styles.filterChipTextActive]}>
                  All Grades
                </Text>
              </TouchableOpacity>
              {Object.keys(SECTIONS).map((g) => (
                <TouchableOpacity
                  key={g}
                  style={[styles.filterChip, gradeFilter === g && styles.filterChipActive]}
                  onPress={() => setGradeFilter(g)}
                >
                  <Text style={[styles.filterChipText, gradeFilter === g && styles.filterChipTextActive]}>
                    Grade {g}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Attendance List */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Mark Attendance ({filteredStudents.length} students)</Text>
            {filteredStudents.map((student) => {
              const status = getStudentStatus(student.id);
              return (
                <View key={student.id} style={styles.attendanceRow}>
                  <View style={styles.studentInfo}>
                    <Text style={styles.studentName}>
                      {student.firstName} {student.lastName}
                    </Text>
                    <Text style={styles.studentDetail}>
                      Grade {student.grade} - {SECTIONS[student.grade as keyof typeof SECTIONS]}
                    </Text>
                  </View>
                  <View style={styles.attendanceButtons}>
                    <TouchableOpacity
                      style={[styles.attBtn, styles.presentBtn, status === 'Present' && styles.attBtnActive]}
                      onPress={() => handleAttendance(student.id, 'Present')}
                    >
                      <Text style={[styles.attBtnText, status === 'Present' && styles.attBtnTextActive]}>P</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.attBtn, styles.absentBtn, status === 'Absent' && styles.attBtnActive]}
                      onPress={() => handleAttendance(student.id, 'Absent')}
                    >
                      <Text style={[styles.attBtnText, status === 'Absent' && styles.attBtnTextActive]}>A</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.attBtn, styles.lateBtn, status === 'Late' && styles.attBtnActive]}
                      onPress={() => handleAttendance(student.id, 'Late')}
                    >
                      <Text style={[styles.attBtnText, status === 'Late' && styles.attBtnTextActive]}>L</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })}
            {filteredStudents.length === 0 && (
              <Text style={styles.emptyText}>No students found</Text>
            )}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.lightGray,
  },
  content: {
    padding: 15,
  },
  card: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.maroon,
    marginBottom: 15,
  },
  dateSelector: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  dateBtn: {
    padding: 10,
    backgroundColor: Colors.lightGray,
    borderRadius: 8,
  },
  dateBtnText: {
    color: Colors.maroon,
    fontWeight: '600',
  },
  dateDisplay: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 10,
    backgroundColor: Colors.lightGray,
    borderRadius: 8,
  },
  dateText: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.maroon,
  },
  todayBtn: {
    backgroundColor: Colors.gold,
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  todayBtnText: {
    color: Colors.maroon,
    fontWeight: 'bold',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 10,
    marginBottom: 15,
    fontSize: 14,
  },
  filterChip: {
    backgroundColor: Colors.lightGray,
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  filterChipActive: {
    backgroundColor: Colors.maroon,
    borderColor: Colors.maroon,
  },
  filterChipText: {
    fontSize: 13,
    color: Colors.muted,
    fontWeight: '600',
  },
  filterChipTextActive: {
    color: Colors.white,
  },
  attendanceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    backgroundColor: Colors.lightGray,
    borderRadius: 8,
    marginBottom: 10,
  },
  studentInfo: {
    flex: 1,
  },
  studentName: {
    fontSize: 15,
    fontWeight: 'bold',
    color: Colors.maroon,
    marginBottom: 4,
  },
  studentDetail: {
    fontSize: 12,
    color: Colors.muted,
  },
  attendanceButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  attBtn: {
    width: 40,
    height: 40,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
  },
  presentBtn: {
    backgroundColor: '#e3f9e5',
    borderColor: '#e3f9e5',
  },
  absentBtn: {
    backgroundColor: '#fde2e2',
    borderColor: '#fde2e2',
  },
  lateBtn: {
    backgroundColor: '#fff4cc',
    borderColor: '#fff4cc',
  },
  attBtnActive: {
    borderColor: Colors.maroon,
  },
  attBtnText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.muted,
  },
  attBtnTextActive: {
    color: Colors.maroon,
  },
  emptyText: {
    textAlign: 'center',
    color: Colors.muted,
    fontSize: 14,
    paddingVertical: 20,
  },
});