import React, { useState } from 'react';
import { View, TextInput, Pressable, Text, StyleSheet } from 'react-native';

type Props = {
  onSend: (text: string) => void;
  onSendImage?: () => void;
};

export const MessageInput = ({ onSend, onSendImage }: Props) => {
  const [text, setText] = useState('');

  const handleSend = () => {
    if (!text.trim()) return;
    onSend(text.trim());
    setText('');
  };

  return (
    <View style={styles.container}>
      <Pressable style={styles.attach} onPress={onSendImage}>
        <Text style={styles.attachText}>+</Text>
      </Pressable>
      <TextInput
        placeholder="Type a message"
        placeholderTextColor="#90A4AE"
        style={styles.input}
        value={text}
        onChangeText={setText}
      />
      <Pressable style={styles.button} onPress={handleSend}>
        <Text style={styles.buttonText}>Send</Text>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: 12,
    backgroundColor: '#0E1B2C',
    borderTopWidth: 1,
    borderTopColor: '#1F2A3C'
  },
  attach: {
    width: 38,
    height: 38,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#1F2A3C',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
    backgroundColor: '#152238'
  },
  attachText: { color: '#8CE0FF', fontSize: 20, fontWeight: '700' },
  input: {
    flex: 1,
    backgroundColor: '#152238',
    color: '#fff',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginRight: 8
  },
  button: {
    backgroundColor: '#1E88E5',
    paddingHorizontal: 16,
    borderRadius: 12,
    justifyContent: 'center'
  },
  buttonText: { color: '#fff', fontWeight: '600' }
});
