import React from 'react';
import { Redirect } from 'expo-router';
import { View, ActivityIndicator, Text, StyleSheet } from 'react-native';
import { useAuth } from '../store/auth';

export default function Index() {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color="#1E88E5" />
        <Text style={styles.text}>Loading...</Text>
      </View>
    );
  }
  if (!user) return <Redirect href="/auth/login" />;
  return <Redirect href="/tabs" />;
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#0E1B2C' },
  text: { color: '#E3F2FD', marginTop: 8 }
});
