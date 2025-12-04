// app/(tabs)/index.tsx - Final Student Profile
import { useRouter } from 'expo-router';
import { Calendar, FileText, LogOut, UserCheck } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useData } from '../../contexts/DataContext';
import { clearCurrentUser, DATA_EVENTS, dataEmitter, getAttendance, getGrades } from '../../utils/storage';

export default function ProfileScreen() {
  const router = useRouter();
  const { currentUser, refreshData } = useData();
  const [loading, setLoading] = useState(!currentUser);
  const [attendanceStats, setAttendanceStats] = useState({
    present: 0,
    absent: 0,
    late: 0,
    total: 0,
    percentage: 0
  });
  const [recentGrades, setRecentGrades] = useState<any>({});

  useEffect(() => {
    const loadData = async () => {
      if (!currentUser) {
        router.replace('/');
      } else {
        await loadStudentData();
        setLoading(false);
      }
    };

    loadData();

    const onAttendanceUpdated = () => loadStudentData();
    const onGradesUpdated = () => loadStudentData();
    const onUserUpdated = () => refreshData();

    dataEmitter.on(DATA_EVENTS.ATTENDANCE_UPDATED, onAttendanceUpdated);
    dataEmitter.on(DATA_EVENTS.GRADES_UPDATED, onGradesUpdated);
    dataEmitter.on(DATA_EVENTS.USER_UPDATED, onUserUpdated);

    return () => {
      dataEmitter.off(DATA_EVENTS.ATTENDANCE_UPDATED, onAttendanceUpdated);
      dataEmitter.off(DATA_EVENTS.GRADES_UPDATED, onGradesUpdated);
      dataEmitter.off(DATA_EVENTS.USER_UPDATED, onUserUpdated);
    };
  }, [currentUser]);

  const loadStudentData = async () => {
    if (!currentUser) return;

    try {
      const attendanceData = await getAttendance();
      const studentAttendance = Object.values(attendanceData).filter(
        (record: any) => record.studentId === currentUser.id
      );

      const present = studentAttendance.filter((a: any) => a.status === 'Present').length;
      const absent = studentAttendance.filter((a: any) => a.status === 'Absent').length;
      const late = studentAttendance.filter((a: any) => a.status === 'Late').length;
      const total = studentAttendance.length;
      const percentage = total > 0 ? Math.round((present / total) * 100) : 0;

      setAttendanceStats({ present, absent, late, total, percentage });

      const gradesData = await getGrades();
      const studentGrades: any = {};

      Object.keys(gradesData).forEach((key) => {
        if (key.startsWith(`${currentUser.grade}_`)) {
          const subject = key.split('_').slice(1).join('_');
          const grades = gradesData[key][currentUser.id];
          if (grades) {
            studentGrades[subject] = grades;
          }
        }
      });

      setRecentGrades(studentGrades);
    } catch (error) {
      console.error('Error loading student data:', error);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      "Confirm Logout",
      "Are you sure you want to log out?",
      [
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
      ]
    );
  };

  const calculateAverage = () => {
    const subjects = Object.values(recentGrades);
    if (subjects.length === 0) return 'N/A';

    let total = 0;
    let count = 0;

    subjects.forEach((grades: any) => {
      ['q1', 'q2', 'q3', 'q4'].forEach((quarter) => {
        if (grades[quarter] && grades[quarter] !== '') {
          total += Number(grades[quarter]);
          count++;
        }
      });
    });

    return count > 0 ? (total / count).toFixed(2) : 'N/A';
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#8b0000" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  if (!currentUser) return null;

  return (
    <ScrollView style={styles.container}>
      {/* Header Actions */}
      <View style={styles.headerActions}>
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <LogOut size={18} color="#ffffff" />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        {/* User Header */}
        <View style={styles.header}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {((currentUser.fullName || `${currentUser.firstName || ''} ${currentUser.lastName || ''}`).trim().split(' ').map((n: string) => n[0]).join('') || 'ST').toUpperCase()}
            </Text>
          </View>
          <Text style={styles.userName}>
            {currentUser.fullName || `${currentUser.firstName || ''} ${currentUser.lastName || ''}`.trim() || 'Student'}
          </Text>
          <Text style={styles.userGrade}>Grade {currentUser.grade} - Student</Text>

          {/* Quick Stats */}
          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{attendanceStats.percentage}%</Text>
              <Text style={styles.statLabel}>Attendance</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{calculateAverage()}</Text>
              <Text style={styles.statLabel}>Average</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{Object.keys(recentGrades).length}</Text>
              <Text style={styles.statLabel}>Subjects</Text>
            </View>
          </View>
        </View>

        {/* Quick Access Cards */}
        <View style={[styles.quickAccessContainer, { flexWrap: 'wrap' }]}>
          <TouchableOpacity 
            style={[styles.quickAccessCard, { backgroundColor: '#8b0000' }]}
            onPress={() => router.push('/(tabs)/explore')}
          >
            <FileText size={32} color="#ffd400" />
            <Text style={styles.quickAccessTitle}>View Grades</Text>
            <Text style={styles.quickAccessSubtitle}>Check all quarters</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.quickAccessCard, { backgroundColor: '#28a745' }]}
            onPress={() => router.push('/(tabs)/schedule')}
          >
            <Calendar size={32} color="#ffffff" />
            <Text style={styles.quickAccessTitle}>Class Schedule</Text>
            <Text style={styles.quickAccessSubtitle}>Weekly timetable</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.quickAccessCard, { backgroundColor: '#007bff' }]}
            onPress={() => router.push('/(tabs)/attendance')}
          >
            <UserCheck size={32} color="#ffffff" />
            <Text style={styles.quickAccessTitle}>Attendance</Text>
            <Text style={styles.quickAccessSubtitle}>View records</Text>
          </TouchableOpacity>
        </View>

        {/* Attendance Summary Card */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <UserCheck size={20} color="#8b0000" />
            <Text style={styles.cardTitle}>Attendance Summary</Text>
          </View>
          
          <View style={styles.attendanceGrid}>
            <View style={styles.attendanceItem}>
              <View style={[styles.attendanceBadge, { backgroundColor: '#d4edda' }]}>
                <Text style={styles.attendanceCount}>{attendanceStats.present}</Text>
              </View>
              <Text style={styles.attendanceLabel}>Present</Text>
            </View>
            <View style={styles.attendanceItem}>
              <View style={[styles.attendanceBadge, { backgroundColor: '#f8d7da' }]}>
                <Text style={styles.attendanceCount}>{attendanceStats.absent}</Text>
              </View>
              <Text style={styles.attendanceLabel}>Absent</Text>
            </View>
            <View style={styles.attendanceItem}>
              <View style={[styles.attendanceBadge, { backgroundColor: '#fff3cd' }]}>
                <Text style={styles.attendanceCount}>{attendanceStats.late}</Text>
              </View>
              <Text style={styles.attendanceLabel}>Late</Text>
            </View>
            <View style={styles.attendanceItem}>
              <View style={[styles.attendanceBadge, { backgroundColor: '#d1ecf1' }]}>
                <Text style={styles.attendanceCount}>{attendanceStats.total}</Text>
              </View>
              <Text style={styles.attendanceLabel}>Total Days</Text>
            </View>
          </View>
        </View>

        {/* Recent Grades Preview */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <FileText size={20} color="#8b0000" />
            <Text style={styles.cardTitle}>Recent Grades</Text>
          </View>
          {Object.keys(recentGrades).length > 0 ? (
            <>
              {Object.entries(recentGrades).slice(0, 3).map(([subject, grades]: [string, any]) => (
                <View key={subject} style={styles.gradePreviewRow}>
                  <Text style={styles.gradeSubject}>{subject}</Text>
                  <View style={styles.gradeQuartersPreview}>
                    {['q1', 'q2', 'q3', 'q4'].map((q) => (
                      <Text key={q} style={[
                        styles.gradeQuickValue,
                        grades[q] ? styles.gradeQuickValueFilled : styles.gradeQuickValueEmpty
                      ]}>
                        {grades[q] || '—'}
                      </Text>
                    ))}
                  </View>
                </View>
              ))}
              <TouchableOpacity 
                style={styles.viewAllButton}
                onPress={() => router.push('/(tabs)/explore')}
              >
                <Text style={styles.viewAllText}>View All Grades →</Text>
              </TouchableOpacity>
            </>
          ) : (
            <Text style={styles.noDataText}>No grades available yet</Text>
          )}
        </View>

        {/* Personal Information Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Personal Information</Text>
          <InfoRow label="Student ID" value={currentUser.id} />
          <InfoRow label="LRN" value={currentUser.lrn || 'N/A'} />
          <InfoRow label="Full Name" value={currentUser.fullName || `${currentUser.firstName || ''} ${currentUser.lastName || ''}`.trim() || 'N/A'} />
          <InfoRow label="Grade Level" value={`Grade ${currentUser.grade}`} />
          <InfoRow label="Email" value={currentUser.email || 'N/A'} />
          <InfoRow label="Phone" value={currentUser.phone || 'N/A'} />
          <InfoRow label="Guardian" value={currentUser.guardian || 'N/A'} />
          <InfoRow label="Guardian Contact" value={currentUser.guardianContact || 'N/A'} />
        </View>

        {/* Logout Button */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <LogOut size={20} color="#ffffff" />
          <Text style={styles.logoutButtonText}>Logout</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f6f6f6' },
  headerActions: {
    backgroundColor: '#8b0000',
    padding: 15,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  logoutText: { color: '#ffffff', marginLeft: 6, fontSize: 14, fontWeight: '500' },
  content: { padding: 15 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f6f6f6' },
  loadingText: { fontSize: 16, color: '#666', marginTop: 10 },
  header: {
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 25,
    marginBottom: 15,
    elevation: 3,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#8b0000',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  avatarText: { color: '#ffd400', fontSize: 28, fontWeight: 'bold' },
  userName: { fontSize: 22, fontWeight: 'bold', color: '#8b0000', marginBottom: 5 },
  userGrade: { fontSize: 14, color: '#666', marginBottom: 15 },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginTop: 15,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  statItem: { alignItems: 'center', flex: 1 },
  statValue: { fontSize: 20, fontWeight: 'bold', color: '#8b0000', marginBottom: 4 },
  statLabel: { fontSize: 12, color: '#666' },
  quickAccessContainer: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 15,
  },
  quickAccessCard: {
    flex: 1,
    minWidth: '48%',
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    elevation: 3,
  },
  quickAccessTitle: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 10,
  },
  quickAccessSubtitle: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 12,
    marginTop: 4,
  },
  card: { 
    backgroundColor: '#fff', 
    borderRadius: 12, 
    padding: 20, 
    marginBottom: 15, 
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
    gap: 8,
  },
  cardTitle: { 
    fontSize: 18, 
    fontWeight: 'bold', 
    color: '#8b0000',
  },
  attendanceGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  attendanceItem: {
    alignItems: 'center',
    flex: 1,
  },
  attendanceBadge: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  attendanceCount: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  attendanceLabel: {
    fontSize: 11,
    color: '#666',
    textAlign: 'center',
  },
  gradePreviewRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f5f5f5',
  },
  gradeSubject: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  gradeQuartersPreview: {
    flexDirection: 'row',
    gap: 8,
  },
  gradeQuickValue: {
    fontSize: 14,
    fontWeight: 'bold',
    minWidth: 30,
    textAlign: 'center',
  },
  gradeQuickValueFilled: { color: '#8b0000' },
  gradeQuickValueEmpty: { color: '#ccc' },
  viewAllButton: {
    marginTop: 10,
    paddingVertical: 10,
    alignItems: 'center',
  },
  viewAllText: {
    color: '#8b0000',
    fontWeight: '600',
    fontSize: 14,
  },
  noDataText: {
    textAlign: 'center',
    color: '#999',
    fontSize: 14,
    paddingVertical: 20,
  },
  infoRow: { 
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#f5f5f5',
    paddingVertical: 10,
  },
  infoLabel: { flex: 1, fontSize: 13, color: '#666', fontWeight: '500' },
  infoValue: { flex: 2, fontSize: 13, color: '#333', fontWeight: '600' },
  logoutButton: {
    backgroundColor: '#dc3545',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 15,
    borderRadius: 10,
    marginTop: 10,
    marginBottom: 30,
    gap: 10,
  },
  logoutButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});