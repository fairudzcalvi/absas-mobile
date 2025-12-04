// app/(teacher)/grades.tsx - Teacher Grades Management
import React, { useEffect, useState } from 'react';
import {
  Alert,
  Modal,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Colors, SECTIONS, SUBJECTS } from '../../constants/Colors';
import { useData } from '../../contexts/DataContext';
import { DATA_EVENTS, dataEmitter, getGrades, setStudentGrade } from '../../utils/storage';

type Quarter = 'q1' | 'q2' | 'q3' | 'q4';

const QUARTER_OPTIONS: { id: Quarter; label: string }[] = [
  { id: 'q1', label: '1st Quarter' },
  { id: 'q2', label: '2nd Quarter' },
  { id: 'q3', label: '3rd Quarter' },
  { id: 'q4', label: '4th Quarter' },
];

export default function TeacherGradesScreen() {
  const { students: contextStudents, refreshData } = useData();
  const [filteredStudents, setFilteredStudents] = useState<any[]>([]);
  const [grades, setGrades] = useState<any>({});
  const [selectedStudent, setSelectedStudent] = useState<any>(null);
  const [selectedGrade, setSelectedGrade] = useState<string>('10');
  const [selectedSubject, setSelectedSubject] = useState<string>('');
  const [selectedQuarter, setSelectedQuarter] = useState<Quarter>('q1');
  const [gradeFilter, setGradeFilter] = useState('');
  const [searchText, setSearchText] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editFormData, setEditFormData] = useState({
    studentId: '',
    subject: '',
    quarter: 'q1' as Quarter,
    grade: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    filterStudents();
  }, [contextStudents, gradeFilter, searchText]);

  useEffect(() => {
    const onGradesUpdated = () => loadData();
    dataEmitter.on(DATA_EVENTS.GRADES_UPDATED, onGradesUpdated);
    return () => {
      dataEmitter.off(DATA_EVENTS.GRADES_UPDATED, onGradesUpdated);
    };
  }, []);

  const loadData = async () => {
    const gradesData = await getGrades();
    setGrades(gradesData || {});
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
          s.id.toLowerCase().includes(search) ||
          s.lrn?.includes(search)
      );
    }

    setFilteredStudents(filtered);
  };

  const getStudentGrades = (studentId: string, gradeLevel: string) => {
    const studentGrades: any = {};
    Object.keys(SUBJECTS).forEach((subjectKey) => {
      const key = `${gradeLevel}_${subjectKey}`;
      if (grades[key] && grades[key][studentId]) {
        studentGrades[subjectKey] = grades[key][studentId];
      } else {
        studentGrades[subjectKey] = { q1: '', q2: '', q3: '', q4: '' };
      }
    });
    return studentGrades;
  };

  const openEditModal = (student: any, subject: string, quarter: Quarter) => {
    const studentGrades = getStudentGrades(student.id, student.grade);
    const currentGrade = studentGrades[subject]?.[quarter] || '';
    
    setEditFormData({
      studentId: student.id,
      subject,
      quarter,
      grade: currentGrade.toString(),
    });
    setSelectedStudent(student);
    setEditModalVisible(true);
  };

  const handleSaveGrade = async () => {
    if (!selectedStudent) return;
    
    const gradeValue = parseFloat(editFormData.grade);
    if (isNaN(gradeValue) || gradeValue < 0 || gradeValue > 100) {
      Alert.alert('Error', 'Please enter a valid grade between 0 and 100');
      return;
    }

    await setStudentGrade(
      selectedStudent.grade,
      editFormData.subject,
      editFormData.studentId,
      editFormData.quarter,
      gradeValue
    );

    await loadData();
    setEditModalVisible(false);
    Alert.alert('Success', 'Grade saved successfully');
  };

  const openViewModal = (student: any) => {
    setSelectedStudent(student);
    setSelectedGrade(student.grade);
    setSelectedSubject('');
    setModalVisible(true);
  };

  return (
    <View style={styles.container}>
      <ScrollView refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
        <View style={styles.content}>
          {/* Filters */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Find Student</Text>
            <TextInput
              style={styles.input}
              placeholder="Search by name, LRN, or ID..."
              value={searchText}
              onChangeText={setSearchText}
            />
            <View style={styles.filterRow}>
              <Text style={styles.label}>Filter by Grade:</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <TouchableOpacity
                  style={[styles.filterChip, !gradeFilter && styles.filterChipActive]}
                  onPress={() => setGradeFilter('')}
                >
                  <Text style={[styles.filterChipText, !gradeFilter && styles.filterChipTextActive]}>
                    All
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
          </View>

          {/* Students List */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Students ({filteredStudents.length})</Text>
            {filteredStudents.map((student) => {
              const studentGrades = getStudentGrades(student.id, student.grade);
              const hasGrades = Object.values(studentGrades).some((subj: any) =>
                ['q1', 'q2', 'q3', 'q4'].some((q) => subj[q])
              );

              return (
                <TouchableOpacity
                  key={student.id}
                  style={styles.studentCard}
                  onPress={() => openViewModal(student)}
                >
                  <View style={styles.studentInfo}>
                    <Text style={styles.studentName}>
                      {student.firstName} {student.lastName}
                    </Text>
                    <Text style={styles.studentDetail}>
                      Grade {student.grade} - {SECTIONS[student.grade as keyof typeof SECTIONS]}
                    </Text>
                    <Text style={styles.studentDetail}>LRN: {student.lrn}</Text>
                  </View>
                  <View style={styles.gradeStatus}>
                    <Text style={[styles.statusBadge, hasGrades ? styles.hasGrades : styles.noGrades]}>
                      {hasGrades ? 'Has Grades' : 'No Grades'}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
            {filteredStudents.length === 0 && (
              <Text style={styles.emptyText}>No students found</Text>
            )}
          </View>
        </View>
      </ScrollView>

      {/* View Grades Modal */}
      <Modal visible={modalVisible} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              Grades: {selectedStudent?.firstName} {selectedStudent?.lastName}
            </Text>
            {selectedStudent && (
              <ScrollView>
                {/* Quarter Selector */}
                <View style={styles.quarterSelector}>
                  {QUARTER_OPTIONS.map((q) => (
                    <TouchableOpacity
                      key={q.id}
                      style={[styles.quarterBtn, selectedQuarter === q.id && styles.quarterBtnActive]}
                      onPress={() => setSelectedQuarter(q.id)}
                    >
                      <Text
                        style={[styles.quarterBtnText, selectedQuarter === q.id && styles.quarterBtnTextActive]}
                      >
                        {q.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                {/* Grades Table */}
                <View style={styles.gradesContainer}>
                  {Object.entries(SUBJECTS).map(([subjectKey, subjectName]) => {
                    const studentGrades = getStudentGrades(selectedStudent.id, selectedStudent.grade);
                    const grade = studentGrades[subjectKey]?.[selectedQuarter] || '';
                    
                    return (
                      <View key={subjectKey} style={styles.gradeRow}>
                        <View style={styles.subjectColumn}>
                          <Text style={styles.subjectLabel}>{subjectName}</Text>
                        </View>
                        <View style={styles.gradeColumn}>
                          <TouchableOpacity
                            style={[styles.gradeButton, grade && styles.gradeButtonFilled]}
                            onPress={() => openEditModal(selectedStudent, subjectKey, selectedQuarter)}
                          >
                            <Text style={[styles.gradeButtonText, grade && styles.gradeButtonTextFilled]}>
                              {grade || 'Add'}
                            </Text>
                          </TouchableOpacity>
                        </View>
                      </View>
                    );
                  })}
                </View>
              </ScrollView>
            )}
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.closeBtn} onPress={() => setModalVisible(false)}>
                <Text style={styles.closeBtnText}>Close</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Edit Grade Modal */}
      <Modal visible={editModalVisible} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Edit Grade</Text>
            {selectedStudent && (
              <>
                <Text style={styles.modalSubtitle}>
                  {selectedStudent.firstName} {selectedStudent.lastName}
                </Text>
                <Text style={styles.modalSubtitle}>
                  {SUBJECTS[editFormData.subject]} - {QUARTER_OPTIONS.find(q => q.id === editFormData.quarter)?.label}
                </Text>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Grade (0-100)</Text>
                  <TextInput
                    style={styles.input}
                    value={editFormData.grade}
                    onChangeText={(text) => setEditFormData({ ...editFormData, grade: text })}
                    keyboardType="numeric"
                    placeholder="Enter grade"
                  />
                </View>

                <View style={styles.modalActions}>
                  <TouchableOpacity
                    style={styles.cancelBtn}
                    onPress={() => setEditModalVisible(false)}
                  >
                    <Text style={styles.cancelBtnText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.saveBtn} onPress={handleSaveGrade}>
                    <Text style={styles.saveBtnText}>Save</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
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
    elevation: 3,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.maroon,
    marginBottom: 15,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
    fontSize: 14,
  },
  filterRow: {
    marginTop: 10,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.maroon,
    marginBottom: 8,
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
  studentCard: {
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
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.maroon,
    marginBottom: 4,
  },
  studentDetail: {
    fontSize: 13,
    color: Colors.muted,
    marginBottom: 2,
  },
  gradeStatus: {
    marginLeft: 10,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    fontSize: 12,
    fontWeight: '600',
  },
  hasGrades: {
    backgroundColor: '#d4edda',
    color: '#155724',
  },
  noGrades: {
    backgroundColor: '#fff3cd',
    color: '#856404',
  },
  emptyText: {
    textAlign: 'center',
    color: Colors.muted,
    fontSize: 14,
    paddingVertical: 20,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 20,
    maxHeight: '90%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.maroon,
    marginBottom: 10,
  },
  modalSubtitle: {
    fontSize: 14,
    color: Colors.muted,
    marginBottom: 15,
  },
  quarterSelector: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 20,
  },
  quarterBtn: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: Colors.lightGray,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  quarterBtnActive: {
    backgroundColor: Colors.maroon,
    borderColor: Colors.maroon,
  },
  quarterBtnText: {
    fontSize: 12,
    color: Colors.muted,
    fontWeight: '600',
  },
  quarterBtnTextActive: {
    color: Colors.white,
  },
  gradesContainer: {
    marginBottom: 20,
  },
  gradeRow: {
    flexDirection: 'row',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  subjectColumn: {
    flex: 1,
    justifyContent: 'center',
  },
  subjectLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  gradeColumn: {
    width: 100,
    alignItems: 'flex-end',
  },
  gradeButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    backgroundColor: Colors.lightGray,
    minWidth: 80,
    alignItems: 'center',
  },
  gradeButtonFilled: {
    backgroundColor: Colors.maroon,
    borderColor: Colors.maroon,
  },
  gradeButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.muted,
  },
  gradeButtonTextFilled: {
    color: Colors.white,
  },
  formGroup: {
    marginBottom: 20,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 20,
  },
  cancelBtn: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    backgroundColor: Colors.lightGray,
    alignItems: 'center',
  },
  cancelBtnText: {
    color: Colors.muted,
    fontWeight: 'bold',
  },
  saveBtn: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    backgroundColor: Colors.maroon,
    alignItems: 'center',
  },
  saveBtnText: {
    color: Colors.white,
    fontWeight: 'bold',
  },
  closeBtn: {
    padding: 12,
    borderRadius: 8,
    backgroundColor: Colors.maroon,
    alignItems: 'center',
  },
  closeBtnText: {
    color: Colors.white,
    fontWeight: 'bold',
  },
});