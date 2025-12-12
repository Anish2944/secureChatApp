import React, { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import { useAuth } from '../../store/auth';
import { updateProfile } from '../../api/users';

export default function ProfileScreen() {
  const { user, setUser, logout } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    setMessage('');
    try {
      const updated = await updateProfile({ name });
      setUser(updated);
      setMessage('Saved');
    } catch (err) {
      setMessage('Update failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Email</Text>
      <Text style={styles.value}>{user?.email}</Text>
      <Text style={styles.label}>Display name</Text>
      <TextInput style={styles.input} value={name} onChangeText={setName} />
      {message ? <Text style={styles.info}>{message}</Text> : null}
      <Pressable style={styles.button} onPress={handleSave} disabled={saving}>
        {saving ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Save</Text>}
      </Pressable>
      <Pressable style={[styles.button, styles.logout]} onPress={logout}>
        <Text style={styles.buttonText}>Logout</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0E1B2C', padding: 20 },
  label: { color: '#90A4AE', marginTop: 16 },
  value: { color: '#E3F2FD', fontSize: 16, marginTop: 4 },
  input: {
    backgroundColor: '#152238',
    color: '#fff',
    padding: 14,
    borderRadius: 12,
    marginTop: 6
  },
  button: {
    backgroundColor: '#1E88E5',
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 16
  },
  logout: { backgroundColor: '#ef5350' },
  buttonText: { color: '#fff', fontWeight: '700' },
  info: { color: '#8CE0FF', marginTop: 8 }
});
