// app/components/GradesTable.tsx
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

export interface GradeData {
  name: string;
  q1: string | number;
  q2: string | number;
  q3: string | number;
  q4: string | number;
  final: string | number;
  status?: string;
}

interface GradesTableProps {
  grades: GradeData[];
  selectedQuarter: 'all' | 'q1' | 'q2' | 'q3' | 'q4';
  showStatus?: boolean;
}

export default function GradesTable({ grades, selectedQuarter, showStatus = false }: GradesTableProps) {
  const getGradeColor = (grade: string | number) => {
    const numGrade = Number(grade);
    if (!grade || isNaN(numGrade)) return '#999';
    if (numGrade >= 90) return '#28a745';
    if (numGrade >= 85) return '#007bff';
    if (numGrade >= 80) return '#ffc107';
    if (numGrade >= 75) return '#ff8c00';
    return '#dc3545';
  };

  const renderGradeCell = (grade: string | number) => {
    const displayGrade = grade || '—';
    return (
      <Text style={[styles.gradeText, { color: getGradeColor(grade) }]}>
        {displayGrade}
      </Text>
    );
  };

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
      <View style={styles.table}>
        {/* Table Header */}
        <View style={styles.tableRow}>
          <View style={[styles.cell, styles.headerCell, styles.subjectCell]}>
            <Text style={styles.headerText}>Subject</Text>
          </View>
          {selectedQuarter === 'all' ? (
            <>
              <View style={[styles.cell, styles.headerCell]}>
                <Text style={styles.headerText}>Q1</Text>
              </View>
              <View style={[styles.cell, styles.headerCell]}>
                <Text style={styles.headerText}>Q2</Text>
              </View>
              <View style={[styles.cell, styles.headerCell]}>
                <Text style={styles.headerText}>Q3</Text>
              </View>
              <View style={[styles.cell, styles.headerCell]}>
                <Text style={styles.headerText}>Q4</Text>
              </View>
              <View style={[styles.cell, styles.headerCell]}>
                <Text style={styles.headerText}>Final</Text>
              </View>
            </>
          ) : (
            <View style={[styles.cell, styles.headerCell]}>
              <Text style={styles.headerText}>Grade</Text>
            </View>
          )}
          {showStatus && (
            <View style={[styles.cell, styles.headerCell]}>
              <Text style={styles.headerText}>Status</Text>
            </View>
          )}
        </View>

        {/* Table Body */}
        {grades.map((item, index) => (
          <View key={index} style={[styles.tableRow, styles.dataRow]}>
            <View style={[styles.cell, styles.subjectCell]}>
              <Text style={styles.subjectText}>{item.name}</Text>
            </View>
            {selectedQuarter === 'all' ? (
              <>
                <View style={styles.cell}>{renderGradeCell(item.q1)}</View>
                <View style={styles.cell}>{renderGradeCell(item.q2)}</View>
                <View style={styles.cell}>{renderGradeCell(item.q3)}</View>
                <View style={styles.cell}>{renderGradeCell(item.q4)}</View>
                <View style={styles.cell}>
                  <Text style={[styles.gradeText, styles.finalGrade]}>
                    {item.final || '—'}
                  </Text>
                </View>
              </>
            ) : (
              <View style={styles.cell}>
                {renderGradeCell(item[selectedQuarter])}
              </View>
            )}
            {showStatus && (
              <View style={styles.cell}>
                <View
                  style={[
                    styles.statusBadge,
                    item.status === 'Completed' ? styles.statusCompleted : styles.statusOngoing,
                  ]}
                >
                  <Text style={styles.statusText}>{item.status || 'Ongoing'}</Text>
                </View>
              </View>
            )}
          </View>
        ))}

        {grades.length === 0 && (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No grades available</Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  table: {
    backgroundColor: '#fff',
    borderRadius: 8,
    overflow: 'hidden',
    minWidth: '100%',
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  dataRow: {
    backgroundColor: '#fff',
  },
  cell: {
    padding: 12,
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 70,
  },
  headerCell: {
    backgroundColor: '#8b0000',
    borderRightWidth: 1,
    borderRightColor: 'rgba(255, 255, 255, 0.1)',
  },
  subjectCell: {
    minWidth: 150,
    alignItems: 'flex-start',
  },
  headerText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  subjectText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  gradeText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  finalGrade: {
    color: '#8b0000',
    fontSize: 18,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusCompleted: {
    backgroundColor: '#d4edda',
  },
  statusOngoing: {
    backgroundColor: '#fff3cd',
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#333',
  },
  emptyContainer: {
    padding: 30,
    alignItems: 'center',
  },
  emptyText: {
    color: '#999',
    fontSize: 14,
  },
});