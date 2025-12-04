// app/(teacher)/students.tsx - Final Teacher Dashboard
import { useRouter } from 'expo-router';
import { Edit, Eye, FileText, LogOut, Trash2, UserCheck, UserPlus, Users } from 'lucide-react-native';
import React, { useCallback, useEffect, useState } from 'react';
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
import { Colors, SECTIONS } from '../../constants/Colors';
import { useData } from '../../contexts/DataContext';
import { addStudent, clearCurrentUser, DATA_EVENTS, dataEmitter, deleteStudent, getAttendance, getGrades, updateStudent } from '../../utils/storage';

export default function TeacherDashboardScreen() {
  const router = useRouter();
  const { students: contextStudents, refreshData } = useData();
  const [filteredStudents, setFilteredStudents] = useState<any[]>([]);
  const [searchText, setSearchText] = useState('');
  const [gradeFilter, setGradeFilter] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [viewModalVisible, setViewModalVisible] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<any>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState({
    totalStudents: 0,
    presentToday: 0,
    gradesEntered: 0,
  });

  const [formData, setFormData] = useState({
    lrn: '',
    firstName: '',
    lastName: '',
    grade: '1',
    sex: 'Male',
    age: '',
    email: '',
    phone: '',
    address: '',
    guardian: '',
    guardianContact: '',
  });

  const filterStudents = useCallback(() => {
    let filtered = [...contextStudents];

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

    if (gradeFilter) {
      filtered = filtered.filter((s) => s.grade === gradeFilter);
    }

    setFilteredStudents(filtered);
  }, [contextStudents, searchText, gradeFilter]);

  useEffect(() => {
    filterStudents();
    loadStats();
  }, [filterStudents]);

  const loadStats = async () => {
    const attendance = await getAttendance();
    const grades = await getGrades();
    
    const today = new Date().toISOString().split('T')[0];
    const presentToday = Object.values(attendance).filter(
      (a: any) => a.date === today && a.status === 'Present'
    ).length;

    const gradesEntered = Object.keys(grades).length;

    setStats({
      totalStudents: contextStudents.length,
      presentToday,
      gradesEntered,
    });
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshData();
    await loadStats();
    setRefreshing(false);
  };

  useEffect(() => {
    const onStudentsUpdated = () => refreshData();
    dataEmitter.on(DATA_EVENTS.STUDENTS_UPDATED, onStudentsUpdated);
    return () => {
      dataEmitter.off(DATA_EVENTS.STUDENTS_UPDATED, onStudentsUpdated);
    };
  }, [refreshData]);

  const openAddModal = () => {
    setSelectedStudent(null);
    setFormData({
      lrn: '',
      firstName: '',
      lastName: '',
      grade: '1',
      sex: 'Male',
      age: '',
      email: '',
      phone: '',
      address: '',
      guardian: '',
      guardianContact: '',
    });
    setModalVisible(true);
  };

  const openEditModal = (student: any) => {
    setSelectedStudent(student);
    setFormData({
      lrn: student.lrn,
      firstName: student.firstName,
      lastName: student.lastName,
      grade: student.grade,
      sex: student.sex,
      age: student.age.toString(),
      email: student.email,
      phone: student.phone,
      address: student.address,
      guardian: student.guardian,
      guardianContact: student.guardianContact,
    });
    setModalVisible(true);
  };

  const openViewModal = (student: any) => {
    setSelectedStudent(student);
    setViewModalVisible(true);
  };

  const handleSave = async () => {
    if (!formData.firstName || !formData.lastName || !formData.lrn) {
      Alert.alert('Error', 'Please fill in required fields');
      return;
    }

    const studentData = {
      ...formData,
      age: parseInt(formData.age) || 0,
    };

    if (selectedStudent) {
      await updateStudent(selectedStudent.id, studentData);
    } else {
      await addStudent(studentData);
    }

    await refreshData();
    setModalVisible(false);
  };

  const handleDelete = (student: any) => {
    Alert.alert('Delete Student', `Delete ${student.firstName} ${student.lastName}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteStudent(student.id);
          await refreshData();
        },
      },
    ]);
  };

  const handleLogout = () => {
    Alert.alert("Confirm Logout", "Are you sure you want to log out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          try {
            await clearCurrentUser();
            router.replace({ pathname: "/", params: { timestamp: Date.now() } });
          } catch (error) {
            Alert.alert("Error", "Failed to log out. Please try again.");
          }
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      {/* Header Actions */}
      <View style={styles.headerActions}>
        <Text style={styles.headerTitle}>Teacher Dashboard</Text>
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <LogOut size={18} color="#ffffff" />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      <ScrollView refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
        <View style={styles.content}>
          {/* Stats Cards */}
          <View style={styles.statsRow}>
            <View style={[styles.statCard, { borderLeftColor: '#8b0000' }]}>
              <Users size={24} color="#8b0000" />
              <Text style={styles.statValue}>{stats.totalStudents}</Text>
              <Text style={styles.statLabel}>Total Students</Text>
            </View>
            <View style={[styles.statCard, { borderLeftColor: '#28a745' }]}>
              <UserCheck size={24} color="#28a745" />
              <Text style={styles.statValue}>{stats.presentToday}</Text>
              <Text style={styles.statLabel}>Present Today</Text>
            </View>
            <View style={[styles.statCard, { borderLeftColor: '#007bff' }]}>
              <FileText size={24} color="#007bff" />
              <Text style={styles.statValue}>{stats.gradesEntered}</Text>
              <Text style={styles.statLabel}>Grades Entered</Text>
            </View>
          </View>

          {/* Quick Actions */}
          <View style={styles.quickActionsContainer}>
            <Text style={styles.sectionTitle}>Quick Actions</Text>
            <View style={styles.quickActionsGrid}>
              <TouchableOpacity 
                style={[styles.quickActionCard, { backgroundColor: '#8b0000' }]}
                onPress={() => router.push('/(teacher)/grades')}
              >
                <FileText size={28} color="#ffd400" />
                <Text style={styles.quickActionText}>Manage Grades</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.quickActionCard, { backgroundColor: '#28a745' }]}
                onPress={() => router.push('/(teacher)/attendance')}
              >
                <UserCheck size={28} color="#ffffff" />
                <Text style={styles.quickActionText}>Mark Attendance</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Filters */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Find Students</Text>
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

          {/* Add Student Button */}
          <TouchableOpacity style={styles.addButton} onPress={openAddModal}>
            <UserPlus size={20} color="#ffffff" />
            <Text style={styles.addButtonText}>Add New Student</Text>
          </TouchableOpacity>

          {/* Students List */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Students ({filteredStudents.length})</Text>
            {filteredStudents.map((student) => (
              <View key={student.id} style={styles.studentCard}>
                <View style={styles.studentInfo}>
                  <Text style={styles.studentName}>
                    {student.firstName} {student.lastName}
                  </Text>
                  <Text style={styles.studentDetail}>
                    Grade {student.grade} - {SECTIONS[student.grade as keyof typeof SECTIONS]}
                  </Text>
                  <Text style={styles.studentDetail}>LRN: {student.lrn}</Text>
                  <Text style={styles.studentDetail}>{student.sex} • Age {student.age}</Text>
                </View>
                <View style={styles.studentActions}>
                  <TouchableOpacity
                    style={[styles.actionBtn, styles.viewBtn]}
                    onPress={() => openViewModal(student)}
                  >
                    <Eye size={18} color="#ffffff" />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.actionBtn, styles.editBtn]}
                    onPress={() => openEditModal(student)}
                  >
                    <Edit size={18} color="#ffffff" />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.actionBtn, styles.deleteBtn]}
                    onPress={() => handleDelete(student)}
                  >
                    <Trash2 size={18} color="#ffffff" />
                  </TouchableOpacity>
                </View>
              </View>
            ))}
            {filteredStudents.length === 0 && (
              <Text style={styles.emptyText}>No students found</Text>
            )}
          </View>
        </View>
      </ScrollView>

      {/* Add/Edit Modal */}
      <Modal visible={modalVisible} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <ScrollView>
              <Text style={styles.modalTitle}>
                {selectedStudent ? 'Edit Student' : 'Add Student'}
              </Text>

              <View style={styles.formRow}>
                <View style={styles.formHalf}>
                  <Text style={styles.label}>First Name *</Text>
                  <TextInput
                    style={styles.input}
                    value={formData.firstName}
                    onChangeText={(text) => setFormData({ ...formData, firstName: text })}
                  />
                </View>
                <View style={styles.formHalf}>
                  <Text style={styles.label}>Last Name *</Text>
                  <TextInput
                    style={styles.input}
                    value={formData.lastName}
                    onChangeText={(text) => setFormData({ ...formData, lastName: text })}
                  />
                </View>
              </View>

              <Text style={styles.label}>LRN *</Text>
              <TextInput
                style={styles.input}
                value={formData.lrn}
                onChangeText={(text) => setFormData({ ...formData, lrn: text })}
                keyboardType="numeric"
              />

              <View style={styles.formRow}>
                <View style={styles.formThird}>
                  <Text style={styles.label}>Grade</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    {Object.keys(SECTIONS).map((g) => (
                      <TouchableOpacity
                        key={g}
                        style={[styles.gradeChip, formData.grade === g && styles.gradeChipActive]}
                        onPress={() => setFormData({ ...formData, grade: g })}
                      >
                        <Text style={[styles.gradeChipText, formData.grade === g && styles.gradeChipTextActive]}>
                          {g}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              </View>

              <View style={styles.formRow}>
                <View style={styles.formHalf}>
                  <Text style={styles.label}>Gender</Text>
                  <View style={styles.genderRow}>
                    <TouchableOpacity
                      style={[styles.genderBtn, formData.sex === 'Male' && styles.genderBtnActive]}
                      onPress={() => setFormData({ ...formData, sex: 'Male' })}
                    >
                      <Text style={[styles.genderBtnText, formData.sex === 'Male' && styles.genderBtnTextActive]}>
                        Male
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.genderBtn, formData.sex === 'Female' && styles.genderBtnActive]}
                      onPress={() => setFormData({ ...formData, sex: 'Female' })}
                    >
                      <Text style={[styles.genderBtnText, formData.sex === 'Female' && styles.genderBtnTextActive]}>
                        Female
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
                <View style={styles.formHalf}>
                  <Text style={styles.label}>Age</Text>
                  <TextInput
                    style={styles.input}
                    value={formData.age}
                    onChangeText={(text) => setFormData({ ...formData, age: text })}
                    keyboardType="numeric"
                  />
                </View>
              </View>

              <Text style={styles.label}>Guardian</Text>
              <TextInput
                style={styles.input}
                value={formData.guardian}
                onChangeText={(text) => setFormData({ ...formData, guardian: text })}
              />

              <Text style={styles.label}>Guardian Contact</Text>
              <TextInput
                style={styles.input}
                value={formData.guardianContact}
                onChangeText={(text) => setFormData({ ...formData, guardianContact: text })}
                keyboardType="phone-pad"
              />

              <View style={styles.modalActions}>
                <TouchableOpacity style={styles.cancelBtn} onPress={() => setModalVisible(false)}>
                  <Text style={styles.cancelBtnText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
                  <Text style={styles.saveBtnText}>Save</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* View Modal */}
      <Modal visible={viewModalVisible} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Student Details</Text>
            {selectedStudent && (
              <ScrollView>
                <View style={styles.viewGrid}>
                  <View style={styles.viewItem}>
                    <Text style={styles.viewLabel}>ID:</Text>
                    <Text style={styles.viewValue}>{selectedStudent.id}</Text>
                  </View>
                  <View style={styles.viewItem}>
                    <Text style={styles.viewLabel}>LRN:</Text>
                    <Text style={styles.viewValue}>{selectedStudent.lrn}</Text>
                  </View>
                  <View style={styles.viewItem}>
                    <Text style={styles.viewLabel}>Name:</Text>
                    <Text style={styles.viewValue}>
                      {selectedStudent.firstName} {selectedStudent.lastName}
                    </Text>
                  </View>
                  <View style={styles.viewItem}>
                    <Text style={styles.viewLabel}>Grade:</Text>
                    <Text style={styles.viewValue}>
                      Grade {selectedStudent.grade} - {SECTIONS[selectedStudent.grade as keyof typeof SECTIONS]}
                    </Text>
                  </View>
                  <View style={styles.viewItem}>
                    <Text style={styles.viewLabel}>Gender:</Text>
                    <Text style={styles.viewValue}>{selectedStudent.sex}</Text>
                  </View>
                  <View style={styles.viewItem}>
                    <Text style={styles.viewLabel}>Age:</Text>
                    <Text style={styles.viewValue}>{selectedStudent.age}</Text>
                  </View>
                  <View style={styles.viewItem}>
                    <Text style={styles.viewLabel}>Guardian:</Text>
                    <Text style={styles.viewValue}>{selectedStudent.guardian}</Text>
                  </View>
                  <View style={styles.viewItem}>
                    <Text style={styles.viewLabel}>Contact:</Text>
                    <Text style={styles.viewValue}>{selectedStudent.guardianContact}</Text>
                  </View>
                </View>
              </ScrollView>
            )}
            <TouchableOpacity style={styles.closeBtn} onPress={() => setViewModalVisible(false)}>
              <Text style={styles.closeBtnText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.lightGray },
  headerActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    backgroundColor: '#8b0000',
  },
  headerTitle: {
    color: '#ffd400',
    fontSize: 18,
    fontWeight: 'bold',
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  logoutText: { color: Colors.white, fontWeight: '600', fontSize: 14 },
  content: { padding: 15 },
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 15 },
  statCard: {
    flex: 1,
    backgroundColor: Colors.white,
    borderRadius: 10,
    padding: 15,
    borderLeftWidth: 4,
    elevation: 3,
    alignItems: 'center',
  },
  statValue: { fontSize: 24, fontWeight: 'bold', color: Colors.maroon, marginVertical: 5 },
  statLabel: { fontSize: 11, color: Colors.muted, textAlign: 'center' },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.maroon,
    marginBottom: 10,
  },
  quickActionsContainer: { marginBottom: 15 },
  quickActionsGrid: { flexDirection: 'row', gap: 10 },
  quickActionCard: {
    flex: 1,
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    elevation: 3,
  },
  quickActionText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
    marginTop: 8,
    textAlign: 'center',
  },
  card: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    elevation: 3,
  },
  cardTitle: { fontSize: 18, fontWeight: 'bold', color: Colors.maroon, marginBottom: 15 },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
    fontSize: 14,
  },
  filterRow: { marginTop: 10 },
  label: { fontSize: 13, fontWeight: '600', color: Colors.maroon, marginBottom: 8 },
  filterChip: {
    backgroundColor: Colors.lightGray,
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  filterChipActive: { backgroundColor: Colors.maroon, borderColor: Colors.maroon },
  filterChipText: { fontSize: 13, color: Colors.muted, fontWeight: '600' },
  filterChipTextActive: { color: Colors.white },
  addButton: {
    backgroundColor: Colors.maroon,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 8,
    gap: 8,
    marginBottom: 15,
  },
  addButtonText: { color: Colors.white, fontWeight: 'bold', fontSize: 15 },
  studentCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    backgroundColor: Colors.lightGray,
    borderRadius: 8,
    marginBottom: 10,
  },
  studentInfo: { flex: 1 },
  studentName: { fontSize: 16, fontWeight: 'bold', color: Colors.maroon, marginBottom: 4 },
  studentDetail: { fontSize: 13, color: Colors.muted, marginBottom: 2 },
  studentActions: { flexDirection: 'row', gap: 8 },
  actionBtn: { width: 36, height: 36, borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
  viewBtn: { backgroundColor: '#007bff' },
  editBtn: { backgroundColor: Colors.success },
  deleteBtn: { backgroundColor: Colors.error },
  emptyText: { textAlign: 'center', color: Colors.muted, fontSize: 14, paddingVertical: 20 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
  modalContent: { backgroundColor: Colors.white, borderRadius: 12, padding: 20, maxHeight: '90%' },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: Colors.maroon, marginBottom: 20 },
  formRow: { flexDirection: 'row', gap: 10 },
  formHalf: { flex: 1 },
  formThird: { flex: 1 },
  gradeChip: {
    backgroundColor: Colors.lightGray,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 15,
    marginRight: 8,
    marginTop: 5,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  gradeChipActive: { backgroundColor: Colors.maroon, borderColor: Colors.maroon },
  gradeChipText: { fontSize: 13, color: Colors.muted, fontWeight: '600' },
  gradeChipTextActive: { color: Colors.white },
  genderRow: { flexDirection: 'row', gap: 10 },
  genderBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    alignItems: 'center',
    backgroundColor: Colors.lightGray,
  },
  genderBtnActive: { backgroundColor: Colors.maroon, borderColor: Colors.maroon },
  genderBtnText: { fontSize: 14, color: Colors.muted, fontWeight: '600' },
  genderBtnTextActive: { color: Colors.white },
  modalActions: { flexDirection: 'row', gap: 10, marginTop: 20 },
  cancelBtn: { flex: 1, padding: 12, borderRadius: 8, backgroundColor: Colors.lightGray, alignItems: 'center' },
  cancelBtnText: { color: Colors.muted, fontWeight: 'bold' },
  saveBtn: { flex: 1, padding: 12, borderRadius: 8, backgroundColor: Colors.maroon, alignItems: 'center' },
  saveBtnText: { color: Colors.white, fontWeight: 'bold' },
  viewGrid: { gap: 15 },
  viewItem: {
    backgroundColor: Colors.lightGray,
    padding: 12,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: Colors.maroon,
  },
  viewLabel: { fontSize: 12, color: Colors.muted, marginBottom: 4 },
  viewValue: { fontSize: 15, color: '#333', fontWeight: '600' },
  closeBtn: { marginTop: 20, padding: 12, borderRadius: 8, backgroundColor: Colors.maroon, alignItems: 'center' },
  closeBtnText: { color: Colors.white, fontWeight: 'bold' },
});
