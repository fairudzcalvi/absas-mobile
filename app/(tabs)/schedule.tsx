import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useData } from '../../contexts/DataContext';
import { SECTIONS } from '../../constants/Colors';

const SCHEDULE = [
  {
    time: '7:30 - 8:15 AM',
    monday: { subject: 'Flag Ceremony', room: '' },
    tuesday: { subject: '', room: '' },
    wednesday: { subject: '', room: '' },
    thursday: { subject: '', room: '' },
    friday: { subject: '', room: '' },
  },
  {
    time: '8:15 - 9:00 AM',
    monday: { subject: 'Math', room: 'Rm 3' },
    tuesday: { subject: 'Physical Education', room: 'Rm 4' },
    wednesday: { subject: 'Science', room: 'Rm 5' },
    thursday: { subject: 'English', room: 'Rm 6' },
    friday: { subject: 'MAPEH', room: 'Rm 7' },
  },
  {
    time: '9:00 - 10:00 AM',
    monday: { subject: 'Filipino', room: 'Rm 3' },
    tuesday: { subject: 'Filipino', room: 'Rm 4' },
    wednesday: { subject: 'Filipino', room: 'Rm 5' },
    thursday: { subject: 'Filipino', room: 'Rm 6' },
    friday: { subject: 'Filipino', room: 'Rm 7' },
  },
  {
    time: '10:00 - 10:30 AM',
    monday: { subject: 'RECESS', room: '' },
    tuesday: { subject: 'RECESS', room: '' },
    wednesday: { subject: 'RECESS', room: '' },
    thursday: { subject: 'RECESS', room: '' },
    friday: { subject: 'RECESS', room: '' },
  },
  {
    time: '10:30 - 12:00 PM',
    monday: { subject: 'Computer', room: 'Rm 6' },
    tuesday: { subject: '', room: '' },
    wednesday: { subject: 'Science', room: 'Rm 3' },
    thursday: { subject: '', room: '' },
    friday: { subject: 'Computer', room: 'Rm 5' },
  },
  {
    time: '12:00 - 1:00 PM',
    monday: { subject: 'LUNCH BREAK', room: '' },
    tuesday: { subject: 'LUNCH BREAK', room: '' },
    wednesday: { subject: 'LUNCH BREAK', room: '' },
    thursday: { subject: 'LUNCH BREAK', room: '' },
    friday: { subject: 'LUNCH BREAK', room: '' },
  },
  {
    time: '1:00 - 2:00 PM',
    monday: { subject: 'English', room: 'Rm 5' },
    tuesday: { subject: 'English', room: 'Rm 5' },
    wednesday: { subject: '', room: '' },
    thursday: { subject: 'English', room: 'Rm 10' },
    friday: { subject: '', room: '' },
  },
  {
    time: '2:00 - 3:00 PM',
    monday: { subject: '', room: '' },
    tuesday: { subject: 'Filipino', room: 'Rm 4' },
    wednesday: { subject: 'Filipino', room: 'Rm 8' },
    thursday: { subject: 'Filipino', room: 'Rm 7' },
    friday: { subject: '', room: '' },
  },
  {
    time: '3:00 - 4:00 PM',
    monday: { subject: 'MAPEH', room: 'Rm 3' },
    tuesday: { subject: '', room: '' },
    wednesday: { subject: 'MAPEH', room: 'Rm 9' },
    thursday: { subject: '', room: '' },
    friday: { subject: 'MAPEH', room: 'Rm 11' },
  },
];

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

export default function ScheduleScreen() {
  const { currentUser } = useData();
  
  const getCurrentDay = () => {
    const today = new Date().getDay();
    // 0 = Sunday, 1 = Monday, etc.
    return today >= 1 && today <= 5 ? DAYS[today - 1] : null;
  };

  const currentDay = getCurrentDay();
  const studentGrade = currentUser?.grade || '10';
  const studentSection = SECTIONS[studentGrade as keyof typeof SECTIONS] || 'A';

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        {/* Info Card */}
        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>Weekly Timetable</Text>
          <Text style={styles.infoSubtitle}>Grade {studentGrade} - Section {studentSection}</Text>
          <Text style={styles.infoText}>School Year: 2025-2026</Text>
          {currentDay && (
            <View style={styles.todayBadge}>
              <Text style={styles.todayText}>Today: {currentDay}</Text>
            </View>
          )}
        </View>

        {/* Schedule by Day */}
        {DAYS.map((day) => (
          <View key={day} style={styles.dayCard}>
            <View style={styles.dayHeader}>
              <Text style={styles.dayTitle}>{day}</Text>
              {currentDay === day && (
                <View style={styles.currentDayBadge}>
                  <Text style={styles.currentDayText}>Today</Text>
                </View>
              )}
            </View>

            {SCHEDULE.map((slot, index) => {
              const dayKey = day.toLowerCase() as keyof typeof slot;
              const classInfo = slot[dayKey] as { subject: string; room: string };
              
              if (!classInfo.subject) return null;

              const isBreak = classInfo.subject.includes('RECESS') || 
                             classInfo.subject.includes('LUNCH') || 
                             classInfo.subject.includes('Flag');

              return (
                <View key={index} style={styles.scheduleItem}>
                  <View style={styles.timeContainer}>
                    <Text style={styles.timeText}>{slot.time}</Text>
                  </View>
                  <View style={[
                    styles.classContainer,
                    isBreak && styles.breakContainer
                  ]}>
                    <Text style={[
                      styles.subjectText,
                      isBreak && styles.breakText
                    ]}>
                      {classInfo.subject}
                    </Text>
                    {classInfo.room && (
                      <Text style={styles.roomText}>{classInfo.room}</Text>
                    )}
                  </View>
                </View>
              );
            })}
          </View>
        ))}

        {/* Weekend Notice */}
        <View style={styles.weekendCard}>
          <Text style={styles.weekendTitle}>Weekend</Text>
          <Text style={styles.weekendText}>No classes on Saturday and Sunday</Text>
        </View>

        {/* Legend */}
        <View style={styles.legendCard}>
          <Text style={styles.legendTitle}>Legend</Text>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#8b0000' }]} />
            <Text style={styles.legendText}>Regular Classes</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#999' }]} />
            <Text style={styles.legendText}>Breaks & Special Events</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f6f6f6',
  },
  content: {
    padding: 15,
  },
  infoCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 15,
    borderLeftWidth: 4,
    borderLeftColor: '#8b0000',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  infoTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#8b0000',
    marginBottom: 5,
  },
  infoSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 3,
  },
  infoText: {
    fontSize: 13,
    color: '#666',
  },
  todayBadge: {
    backgroundColor: '#ffd400',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    alignSelf: 'flex-start',
    marginTop: 10,
  },
  todayText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#8b0000',
  },
  dayCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  dayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
    paddingBottom: 10,
    borderBottomWidth: 2,
    borderBottomColor: '#8b0000',
  },
  dayTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#8b0000',
  },
  currentDayBadge: {
    backgroundColor: '#28a745',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  currentDayText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: 'bold',
  },
  scheduleItem: {
    flexDirection: 'row',
    marginBottom: 12,
    alignItems: 'flex-start',
  },
  timeContainer: {
    width: 100,
    paddingRight: 10,
  },
  timeText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '600',
  },
  classContainer: {
    flex: 1,
    backgroundColor: '#fdf3f3',
    borderLeftWidth: 4,
    borderLeftColor: '#8b0000',
    padding: 10,
    borderRadius: 8,
  },
  breakContainer: {
    backgroundColor: '#f5f5f5',
    borderLeftColor: '#999',
  },
  subjectText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#7c0000',
    marginBottom: 2,
  },
  breakText: {
    color: '#666',
    fontStyle: 'italic',
  },
  roomText: {
    fontSize: 12,
    color: '#444',
  },
  weekendCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 15,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#ddd',
    borderStyle: 'dashed',
  },
  weekendTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#666',
    marginBottom: 5,
  },
  weekendText: {
    fontSize: 14,
    color: '#999',
  },
  legendCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 15,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  legendTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#8b0000',
    marginBottom: 10,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 10,
  },
  legendText: {
    fontSize: 13,
    color: '#666',
  },
});