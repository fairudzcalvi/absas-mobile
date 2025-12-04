// app/(tabs)/attendance.tsx - Student Attendance View
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Calendar, UserCheck } from 'lucide-react-native';
import { useData } from '../../contexts/DataContext';
import { DATA_EVENTS, dataEmitter, getAttendance } from '../../utils/storage';

export default function StudentAttendanceScreen() {
  const { currentUser, refreshData } = useData();
  const [attendanceRecords, setAttendanceRecords] = useState<any[]>([]);
  const [filteredRecords, setFilteredRecords] = useState<any[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [stats, setStats] = useState({
    present: 0,
    absent: 0,
    late: 0,
    total: 0,
    percentage: 0,
  });

  const loadAttendance = useCallback(async () => {
    if (!currentUser?.id) {
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      const attendanceData = await getAttendance();
      const studentRecords = Object.values(attendanceData)
        .filter((record: any) => record.studentId === currentUser.id)
        .map((record: any) => ({
          ...record,
          dateObj: new Date(record.date),
        }))
        .sort((a: any, b: any) => b.dateObj - a.dateObj);

      setAttendanceRecords(studentRecords);

      const present = studentRecords.filter((a: any) => a.status === 'Present').length;
      const absent = studentRecords.filter((a: any) => a.status === 'Absent').length;
      const late = studentRecords.filter((a: any) => a.status === 'Late').length;
      const total = studentRecords.length;
      const percentage = total > 0 ? Math.round((present / total) * 100) : 0;

      setStats({ present, absent, late, total, percentage });

      if (selectedDate) {
        setFilteredRecords(studentRecords.filter((r: any) => r.date === selectedDate));
      } else {
        setFilteredRecords(studentRecords);
      }
    } catch (err) {
      console.error('Error loading attendance:', err);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  }, [currentUser, selectedDate]);

  useEffect(() => {
    loadAttendance();

    const onAttendanceUpdated = () => {
      loadAttendance();
    };

    dataEmitter.on(DATA_EVENTS.ATTENDANCE_UPDATED, onAttendanceUpdated);

    return () => {
      dataEmitter.off(DATA_EVENTS.ATTENDANCE_UPDATED, onAttendanceUpdated);
    };
  }, [loadAttendance]);

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshData();
    await loadAttendance();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Present':
        return '#28a745';
      case 'Absent':
        return '#dc3545';
      case 'Late':
        return '#ffc107';
      default:
        return '#999';
    }
  };

  const getStatusBgColor = (status: string) => {
    switch (status) {
      case 'Present':
        return '#d4edda';
      case 'Absent':
        return '#f8d7da';
      case 'Late':
        return '#fff3cd';
      default:
        return '#f5f5f5';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const uniqueDates = Array.from(new Set(attendanceRecords.map((r: any) => r.date))).sort().reverse();

  if (isLoading && attendanceRecords.length === 0) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color="#8b0000" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#8b0000']} tintColor="#8b0000" />
        }
      >
        {/* Stats Cards */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <UserCheck size={24} color="#28a745" />
            <Text style={styles.statValue}>{stats.present}</Text>
            <Text style={styles.statLabel}>Present</Text>
          </View>
          <View style={styles.statCard}>
            <UserCheck size={24} color="#dc3545" />
            <Text style={styles.statValue}>{stats.absent}</Text>
            <Text style={styles.statLabel}>Absent</Text>
          </View>
          <View style={styles.statCard}>
            <UserCheck size={24} color="#ffc107" />
            <Text style={styles.statValue}>{stats.late}</Text>
            <Text style={styles.statLabel}>Late</Text>
          </View>
          <View style={styles.statCard}>
            <Calendar size={24} color="#8b0000" />
            <Text style={styles.statValue}>{stats.total}</Text>
            <Text style={styles.statLabel}>Total Days</Text>
          </View>
        </View>

        {/* Attendance Percentage */}
        <View style={styles.percentageCard}>
          <Text style={styles.percentageLabel}>Attendance Rate</Text>
          <Text style={styles.percentageValue}>{stats.percentage}%</Text>
        </View>

        {/* Filter by Date */}
        {uniqueDates.length > 0 && (
          <View style={styles.filterCard}>
            <Text style={styles.filterTitle}>Filter by Date</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <TouchableOpacity
                style={[styles.dateFilterChip, !selectedDate && styles.dateFilterChipActive]}
                onPress={() => setSelectedDate('')}
              >
                <Text style={[styles.dateFilterText, !selectedDate && styles.dateFilterTextActive]}>All</Text>
              </TouchableOpacity>
              {uniqueDates.slice(0, 10).map((date) => (
                <TouchableOpacity
                  key={date}
                  style={[styles.dateFilterChip, selectedDate === date && styles.dateFilterChipActive]}
                  onPress={() => setSelectedDate(date)}
                >
                  <Text style={[styles.dateFilterText, selectedDate === date && styles.dateFilterTextActive]}>
                    {new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Attendance Records */}
        <View style={styles.recordsCard}>
          <Text style={styles.recordsTitle}>
            Attendance Records {selectedDate ? `(${formatDate(selectedDate)})` : ''}
          </Text>
          {filteredRecords.length > 0 ? (
            filteredRecords.map((record, index) => (
              <View key={index} style={styles.recordRow}>
                <View style={styles.recordDate}>
                  <Text style={styles.recordDateText}>{formatDate(record.date)}</Text>
                </View>
                <View
                  style={[
                    styles.statusBadge,
                    { backgroundColor: getStatusBgColor(record.status) },
                  ]}
                >
                  <Text style={[styles.statusText, { color: getStatusColor(record.status) }]}>
                    {record.status}
                  </Text>
                </View>
              </View>
            ))
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateText}>No attendance records found</Text>
              <Text style={styles.emptyStateSubtext}>
                Attendance will appear here once your teacher marks it
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f6f6f6',
  },
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flexGrow: 1,
    padding: 16,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
    gap: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 15,
    alignItems: 'center',
    elevation: 3,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#8b0000',
    marginVertical: 8,
  },
  statLabel: {
    fontSize: 11,
    color: '#666',
    textAlign: 'center',
  },
  percentageCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    marginBottom: 16,
    elevation: 3,
    borderLeftWidth: 4,
    borderLeftColor: '#8b0000',
  },
  percentageLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  percentageValue: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#8b0000',
  },
  filterCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 15,
    marginBottom: 16,
    elevation: 3,
  },
  filterTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#8b0000',
    marginBottom: 10,
  },
  dateFilterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  dateFilterChipActive: {
    backgroundColor: '#8b0000',
    borderColor: '#8b0000',
  },
  dateFilterText: {
    fontSize: 13,
    color: '#666',
    fontWeight: '600',
  },
  dateFilterTextActive: {
    color: '#fff',
  },
  recordsCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 15,
    elevation: 3,
  },
  recordsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#8b0000',
    marginBottom: 15,
  },
  recordRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f5f5f5',
  },
  recordDate: {
    flex: 1,
  },
  recordDateText: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 13,
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  emptyStateText: {
    fontSize: 18,
    color: '#666',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
});
