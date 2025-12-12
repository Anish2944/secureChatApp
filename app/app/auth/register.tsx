import React, { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import { Link, useRouter } from 'expo-router';
import { useAuth } from '../../store/auth';

export default function RegisterScreen() {
  const router = useRouter();
  const { register } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleRegister = async () => {
    setLoading(true);
    setError('');
    try {
      await register({ email, password, name });
      router.replace('/tabs');
    } catch (err) {
      setError('Registration failed. Try again with a new email.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Create account</Text>
      <TextInput
        placeholder="Name"
        placeholderTextColor="#90A4AE"
        style={styles.input}
        value={name}
        onChangeText={setName}
      />
      <TextInput
        placeholder="Email"
        placeholderTextColor="#90A4AE"
        autoCapitalize="none"
        keyboardType="email-address"
        style={styles.input}
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        placeholder="Password (min 8 chars)"
        placeholderTextColor="#90A4AE"
        secureTextEntry
        style={styles.input}
        value={password}
        onChangeText={setPassword}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Pressable style={styles.button} onPress={handleRegister} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Sign up</Text>}
      </Pressable>
      <Text style={styles.switchText}>
        Already have an account? <Link href="/auth/login" style={styles.link}>Login</Link>
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0E1B2C', padding: 20, justifyContent: 'center' },
  title: { color: '#E3F2FD', fontSize: 24, fontWeight: '700', marginBottom: 20 },
  input: {
    backgroundColor: '#152238',
    color: '#fff',
    padding: 14,
    borderRadius: 12,
    marginBottom: 12
  },
  button: {
    backgroundColor: '#1E88E5',
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8
  },
  buttonText: { color: '#fff', fontWeight: '700' },
  link: { color: '#8CE0FF', fontWeight: '600' },
  switchText: { color: '#90A4AE', marginTop: 16 },
  error: { color: '#ef5350', marginBottom: 8 }
});
