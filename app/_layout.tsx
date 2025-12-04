// app/_layout.tsx
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Colors } from '../constants/Colors';
import { DataProvider } from '../contexts/DataContext';

export default function RootLayout() {
  return (
    <DataProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: {
            backgroundColor: Colors.maroon,
          },
          headerTintColor: Colors.gold,
          headerTitleStyle: {
            fontWeight: 'bold',
          },
        }}
      >
        {/* Login Screen (No Header) */}
        <Stack.Screen 
          name="index" 
          options={{ 
            headerShown: false 
          }} 
        />
        {/* Student Tabs (No Header, handled by Tab Layout) */}
        <Stack.Screen 
          name="(tabs)" 
          options={{ 
            headerShown: false 
          }} 
        />
        {/* Teacher Tabs (No Header, handled by Tab Layout) */}
        <Stack.Screen 
          name="(teacher)" 
          options={{ 
            headerShown: false 
          }} 
        />
      </Stack>
    </DataProvider>
  );
}