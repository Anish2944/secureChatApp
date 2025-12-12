import React, { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { createConversation } from '../../api/conversations';
import { findUserByEmail } from '../../api/users';

// Create a 1:1 chat by looking up the other user via email.
export default function NewChatScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCreate = async () => {
    const trimmed = email.trim().toLowerCase();
    if (!trimmed) return;
    setLoading(true);
    try {
      const user = await findUserByEmail(trimmed);
      const convo = await createConversation({ participantIds: [user.id], isGroup: false });
      router.replace(`/chat/${convo._id}`);
    } catch (err: any) {
      const message = err?.response?.data?.error || 'Could not create conversation';
      Alert.alert('Error', message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Start a chat by email</Text>
      <TextInput
        placeholder="friend@example.com"
        placeholderTextColor="#90A4AE"
        autoCapitalize="none"
        keyboardType="email-address"
        style={styles.input}
        value={email}
        onChangeText={setEmail}
      />
      <Pressable style={styles.button} onPress={handleCreate} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Create chat</Text>}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0E1B2C', padding: 20 },
  label: { color: '#90A4AE', marginBottom: 8 },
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
  buttonText: { color: '#fff', fontWeight: '700' }
});
