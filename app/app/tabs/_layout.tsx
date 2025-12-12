import React from 'react';
import { Tabs } from 'expo-router';
import { useAuth } from '../../store/auth';
import { Redirect } from 'expo-router';

export default function TabsLayout() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Redirect href="/auth/login" />;
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: '#0E1B2C' },
        headerTintColor: '#E3F2FD',
        tabBarStyle: { backgroundColor: '#0E1B2C', borderTopColor: '#1F2A3C' },
        tabBarActiveTintColor: '#1E88E5',
        tabBarInactiveTintColor: '#90A4AE'
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Chats' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
    </Tabs>
  );
}
