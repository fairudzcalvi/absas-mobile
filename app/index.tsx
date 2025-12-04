// app/index.tsx
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
// Added getStudents to imports
import { getCurrentUser, getStudents, getTeachers, initializeDefaultData, saveCurrentUser } from '../utils/storage';

const DEFAULT_STUDENT_CREDENTIALS = {
  username: 'student1',
  password: 'student123',
};

export default function LoginScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'student' | 'teacher'>('student');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    checkExistingSession();
  }, []);

  const checkExistingSession = async () => {
    try {
      await initializeDefaultData();
      
      const user = await getCurrentUser();
      if (user) {
        if (user.accountType === 'teacher') {
          router.replace('/(teacher)/students');
        } else {
          router.replace('/(tabs)');
        }
      }
    } catch (e) {
      console.error('Session check error:', e);
    } finally {
      setInitializing(false);
    }
  };

  const handleLogin = async () => {
    setError('');
    setLoading(true);

    if (!username || !password) {
      setError('Please enter username and password');
      setLoading(false);
      return;
    }

    try {
      if (activeTab === 'student') {
        // FIXED: Student Logic
        // 1. Verify credentials against hardcoded demo credentials
        if (username === DEFAULT_STUDENT_CREDENTIALS.username && password === DEFAULT_STUDENT_CREDENTIALS.password) {
          
          // 2. Find the ACTUAL student record for "Juanito" from storage
          // This ensures the ID matches what the teacher sees
          const students = await getStudents();
          const realStudent = students.find((s: any) => 
            s.firstName === 'Juanito' && s.lastName === 'Dela Cruz'
          );

          if (realStudent) {
            // Log in as the real student record found in database
            await saveCurrentUser({ 
              ...realStudent, 
              accountType: 'student' 
            });
            router.replace('/(tabs)');
          } else {
            // Fallback (Should rarely happen if initializeDefaultData runs correctly)
            setError('Student record not found. Please restart app.');
          }
        } else {
          setError('Invalid username or password');
        }
      } else {
        // Teacher login
        const teachers = await getTeachers();
        const teacher = teachers.find(
          (t: any) => t.username === username && t.password === password
        );

        if (teacher) {
          await saveCurrentUser(teacher);
          router.replace('/(teacher)/students');
        } else {
          setError('Invalid username or password');
        }
      }
    } catch (e) {
      console.error(e);
      Alert.alert('Error', 'Failed to login');
    } finally {
      setLoading(false);
    }
  };

  if (initializing) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#ffd400" />
        <Text style={styles.initText}>Initializing...</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <View style={styles.loginCard}>
        <View style={styles.logoContainer}>

          <Image
            source={require('@/assets/images/logo.png')}
            style={styles.logoImage}
            resizeMode="contain"
          />
          <Text style={styles.systemTitle}>A.B. Simpson Alliance School</Text>
          <Text style={styles.systemSubtitle}>
            School Information Management System
          </Text>
        </View>

        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'student' && styles.tabActive]}
            onPress={() => {
              setActiveTab('student');
              setError('');
              setUsername('');
              setPassword('');
            }}
          >
            <Text style={[styles.tabText, activeTab === 'student' && styles.tabTextActive]}>
              Student
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'teacher' && styles.tabActive]}
            onPress={() => {
              setActiveTab('teacher');
              setError('');
              setUsername('');
              setPassword('');
            }}
          >
            <Text style={[styles.tabText, activeTab === 'teacher' && styles.tabTextActive]}>
              Teacher
            </Text>
          </TouchableOpacity>
        </View>

        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        <View style={styles.formGroup}>
          <Text style={styles.label}>Username</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter username"
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
            editable={!loading}
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Password</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            editable={!loading}
          />
        </View>

        <TouchableOpacity
          style={[styles.loginButton, loading && styles.loginButtonDisabled]}
          onPress={handleLogin}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <Text style={styles.loginButtonText}>Login</Text>
          )}
        </TouchableOpacity>

        <View style={styles.credentialsBox}>
          <Text style={styles.credentialsTitle}>Default Credentials:</Text>
          {activeTab === 'student' ? (
            <>
              <Text style={styles.credentialsText}>
                Username: <Text style={styles.bold}>student1</Text>
              </Text>
              <Text style={styles.credentialsText}>
                Password: <Text style={styles.bold}>student123</Text>
              </Text>
            </>
          ) : (
            <>
              <Text style={styles.credentialsText}>
                Username: <Text style={styles.bold}>admin</Text>
              </Text>
              <Text style={styles.credentialsText}>
                Password: <Text style={styles.bold}>admin123</Text>
              </Text>
            </>
          )}
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#8b0000',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  initText: {
    color: '#ffd400',
    marginTop: 10,
    fontSize: 16,
  },
  loginCard: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: '#ffffff',
    borderRadius: 15,
    padding: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 25,
  },
  logoImage: {
    width: 120,
    height: 120,
    marginBottom: 15,
  },
  systemTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#8b0000',
    textAlign: 'center',
    marginBottom: 5,
  },
  systemSubtitle: {
    fontSize: 13,
    color: '#666',
    textAlign: 'center',
  },
  tabContainer: {
    flexDirection: 'row',
    marginBottom: 20,
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#8b0000',
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    backgroundColor: '#ffffff',
  },
  tabActive: {
    backgroundColor: '#8b0000',
  },
  tabText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#8b0000',
  },
  tabTextActive: {
    color: '#ffffff',
  },
  errorText: {
    color: '#dc3545',
    textAlign: 'center',
    marginBottom: 15,
    fontSize: 14,
  },
  formGroup: {
    marginBottom: 20,
  },
  label: {
    color: '#8b0000',
    fontWeight: '600',
    marginBottom: 8,
    fontSize: 14,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 15,
    backgroundColor: '#fff',
  },
  loginButton: {
    backgroundColor: '#8b0000',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  loginButtonDisabled: {
    opacity: 0.7,
  },
  loginButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  credentialsBox: {
    marginTop: 20,
    padding: 15,
    backgroundColor: '#f6f6f6',
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#ffd400',
  },
  credentialsTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#8b0000',
    marginBottom: 8,
  },
  credentialsText: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  bold: {
    fontWeight: 'bold',
    color: '#8b0000',
  },
});