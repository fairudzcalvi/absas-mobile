// app/(tabs)/explore.tsx - UPDATED VERSION
import { FileText } from 'lucide-react-native';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useData } from '../../contexts/DataContext';
import { DATA_EVENTS, dataEmitter, getStudentGrades } from '../../utils/storage';
import GradesTable from '../components/GradesTable';

type Quarter = 'q1' | 'q2' | 'q3' | 'q4';

const QUARTER_OPTIONS = [
  { id: 'all', label: 'All' },
  { id: 'q1', label: '1st Q' },
  { id: 'q2', label: '2nd Q' },
  { id: 'q3', label: '3rd Q' },
  { id: 'q4', label: '4th Q' },
];

export default function GradesScreen() {
  const { currentUser, grades, refreshData } = useData();
  const [subjects, setSubjects] = useState<any[]>([]);
  const [selectedQuarter, setSelectedQuarter] = useState<Quarter | 'all'>('all');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [transcriptVisible, setTranscriptVisible] = useState<boolean>(false);

  const loadStudentGrades = useCallback(async () => {
    if (!currentUser?.id) {
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      
      // Get grades from context (already loaded by DataProvider)
      const studentGradeData = await getStudentGrades(
        currentUser.grade || '10',
        'all',
        currentUser.id
      );

      // Transform data for display
      const formattedGrades = Object.entries(studentGradeData).map(([subject, data]: [string, any]) => {
        const quarters = {
          q1: data.q1 || '',
          q2: data.q2 || '',
          q3: data.q3 || '',
          q4: data.q4 || '',
        };

        // Calculate final grade if all quarters are filled
        const allQuartersFilled = (['q1', 'q2', 'q3', 'q4'] as Quarter[]).every(
          q => quarters[q] !== '' && quarters[q] !== null && quarters[q] !== undefined
        );

        let final = '';
        if (allQuartersFilled) {
          const sum = Object.values(quarters).reduce<number>(
            (acc, val) => acc + (Number(val) || 0),
            0
          );
          final = (sum / 4).toFixed(2);
        }

        return {
          name: subject,
          ...quarters,
          final,
          status: allQuartersFilled ? 'Completed' : 'Ongoing'
        };
      });

      setSubjects(formattedGrades);
    } catch (err) {
      console.error('Error loading grades:', err);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  }, [currentUser, grades]);

  useEffect(() => {
    loadStudentGrades();
    
    const onGradesUpdated = () => {
      loadStudentGrades();
      refreshData();
    };
    
    dataEmitter.on(DATA_EVENTS.GRADES_UPDATED, onGradesUpdated);
    
    return () => {
      dataEmitter.off(DATA_EVENTS.GRADES_UPDATED, onGradesUpdated);
    };
  }, [loadStudentGrades, refreshData]);

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshData();
    await loadStudentGrades();
    setRefreshing(false);
  };

  const calculateAverage = useCallback((): string => {
    if (subjects.length === 0) return 'N/A';

    if (selectedQuarter === 'all') {
      const { total, count } = subjects.reduce(
        (acc, subject) => {
          ['q1', 'q2', 'q3', 'q4'].forEach(q => {
            const value = subject[q];
            if (value !== '' && value !== null && value !== undefined) {
              acc.total += Number(value) || 0;
              acc.count += 1;
            }
          });
          return acc;
        },
        { total: 0, count: 0 }
      );

      return count > 0 ? (total / count).toFixed(2) : 'N/A';
    }

    const filtered = subjects
      .map(subject => subject[selectedQuarter])
      .filter(grade => grade !== '' && grade !== null && grade !== undefined);

    if (filtered.length === 0) return 'N/A';

    const sum = filtered.reduce<number>((total, grade) => {
      const numGrade = Number(grade);
      return total + (isNaN(numGrade) ? 0 : numGrade);
    }, 0);
    
    return (sum / filtered.length).toFixed(2);
  }, [selectedQuarter, subjects]);

  if (isLoading && subjects.length === 0) {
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
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#8b0000']}
            tintColor="#8b0000"
          />
        }
      >
        <View style={styles.header}>
          <Text style={styles.title}>My Grades</Text>
          <View style={styles.headerRight}>
            <View style={styles.averageContainer}>
              <Text style={styles.averageLabel}>Average:</Text>
              <Text style={styles.averageValue}>{calculateAverage()}</Text>
            </View>
            <TouchableOpacity
              style={styles.transcriptButton}
              onPress={() => setTranscriptVisible(true)}
            >
              <FileText size={18} color="#ffffff" />
              <Text style={styles.transcriptButtonText}>Transcript</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.quarterSelector}>
          {QUARTER_OPTIONS.map((quarter) => (
            <TouchableOpacity
              key={quarter.id}
              style={[
                styles.quarterButton,
                selectedQuarter === quarter.id && styles.quarterButtonActive,
              ]}
              onPress={() => setSelectedQuarter(quarter.id as Quarter | 'all')}
              disabled={refreshing}
            >
              <Text
                style={[
                  styles.quarterButtonText,
                  selectedQuarter === quarter.id && styles.quarterButtonTextActive,
                ]}
              >
                {quarter.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.gradesTableContainer}>
          <GradesTable
            grades={subjects}
            selectedQuarter={selectedQuarter}
            showStatus={true}
          />
        </View>

        {subjects.length === 0 && !isLoading && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>No grades available yet</Text>
            <Text style={styles.emptyStateSubtext}>
              Grades will appear here once your teacher enters them
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Transcript Modal */}
      <Modal visible={transcriptVisible} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Academic Transcript</Text>
            <Text style={styles.modalSubtitle}>
              {currentUser?.fullName || `${currentUser?.firstName || ''} ${currentUser?.lastName || ''}`.trim()}
            </Text>
            <Text style={styles.modalSubtitle}>Grade {currentUser?.grade || 'N/A'}</Text>
            
            <ScrollView style={styles.transcriptScroll}>
              <View style={styles.transcriptTable}>
                <View style={styles.transcriptHeader}>
                  <Text style={styles.transcriptHeaderText}>Subject</Text>
                  <Text style={styles.transcriptHeaderText}>Q1</Text>
                  <Text style={styles.transcriptHeaderText}>Q2</Text>
                  <Text style={styles.transcriptHeaderText}>Q3</Text>
                  <Text style={styles.transcriptHeaderText}>Q4</Text>
                  <Text style={styles.transcriptHeaderText}>Final</Text>
                </View>
                {subjects.map((subject, index) => {
                  const allQuartersFilled = (['q1', 'q2', 'q3', 'q4'] as Quarter[]).every(
                    q => subject[q] !== '' && subject[q] !== null && subject[q] !== undefined
                  );
                  const final = allQuartersFilled ? subject.final : '—';
                  
                  return (
                    <View key={index} style={styles.transcriptRow}>
                      <Text style={styles.transcriptSubject}>{subject.name}</Text>
                      <Text style={styles.transcriptGrade}>{subject.q1 || '—'}</Text>
                      <Text style={styles.transcriptGrade}>{subject.q2 || '—'}</Text>
                      <Text style={styles.transcriptGrade}>{subject.q3 || '—'}</Text>
                      <Text style={styles.transcriptGrade}>{subject.q4 || '—'}</Text>
                      <Text style={[styles.transcriptGrade, styles.transcriptFinal]}>{final}</Text>
                    </View>
                  );
                })}
              </View>
              <View style={styles.transcriptFooter}>
                <Text style={styles.transcriptFooterLabel}>Overall Average:</Text>
                <Text style={styles.transcriptFooterValue}>{calculateAverage()}</Text>
              </View>
            </ScrollView>
            
            <TouchableOpacity
              style={styles.modalCloseButton}
              onPress={() => setTranscriptVisible(false)}
            >
              <Text style={styles.modalCloseButtonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
    paddingTop: 10,
  },
  headerRight: {
    alignItems: 'flex-end',
    gap: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#8b0000',
  },
  averageContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  averageLabel: {
    fontSize: 14,
    color: '#666',
    marginRight: 8,
  },
  averageValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#8b0000',
  },
  quarterSelector: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
    flexWrap: 'wrap',
  },
  quarterButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
    marginBottom: 8,
  },
  quarterButtonActive: {
    backgroundColor: '#8b0000',
  },
  quarterButtonText: {
    color: '#666',
    fontWeight: '500',
    fontSize: 13,
  },
  quarterButtonTextActive: {
    color: '#fff',
  },
  gradesTableContainer: {
    marginBottom: 20,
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
  transcriptButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#8b0000',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  transcriptButtonText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    maxHeight: '90%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#8b0000',
    marginBottom: 8,
  },
  modalSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  transcriptScroll: {
    maxHeight: 400,
    marginVertical: 20,
  },
  transcriptTable: {
    backgroundColor: '#f6f6f6',
    borderRadius: 8,
    overflow: 'hidden',
  },
  transcriptHeader: {
    flexDirection: 'row',
    backgroundColor: '#8b0000',
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  transcriptHeaderText: {
    flex: 1,
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  transcriptRow: {
    flexDirection: 'row',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    backgroundColor: '#fff',
  },
  transcriptSubject: {
    flex: 2,
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
  },
  transcriptGrade: {
    flex: 1,
    fontSize: 13,
    textAlign: 'center',
    color: '#666',
  },
  transcriptFinal: {
    fontWeight: 'bold',
    color: '#8b0000',
  },
  transcriptFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 10,
    backgroundColor: '#f6f6f6',
    borderRadius: 8,
    marginTop: 10,
  },
  transcriptFooterLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  transcriptFooterValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#8b0000',
  },
  modalCloseButton: {
    backgroundColor: '#8b0000',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  modalCloseButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});