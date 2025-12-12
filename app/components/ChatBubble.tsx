import React from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';

type Props = {
  text: string;
  isMine?: boolean;
  status?: 'queued' | 'sent' | 'delivered' | 'seen';
  time?: string;
};

const statusSymbol = {
  queued: '•',
  sent: '✓',
  delivered: '✓✓',
  seen: '✓✓'
};

export const ChatBubble = ({ text, isMine, status, time }: Props) => {
  return (
    <View style={[styles.container, isMine ? styles.right : styles.left]}>
      <View style={[styles.bubble, isMine ? styles.mine : styles.theirs]}>
        <Text style={styles.text}>{text}</Text>
        <View style={styles.meta}>
          {time && <Text style={styles.time}>{time}</Text>}
          {status && <Text style={[styles.status, status === 'seen' && styles.seen]}>{statusSymbol[status]}</Text>}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { paddingHorizontal: 12, marginVertical: 4, flexDirection: 'row' },
  left: { justifyContent: 'flex-start' },
  right: { justifyContent: 'flex-end' },
  bubble: {
    maxWidth: '82%',
    borderRadius: 18,
    padding: 12,
    ...Platform.select({
      web: {
        boxShadow: '0px 4px 12px rgba(0,0,0,0.12)'
      },
      default: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 6,
        elevation: 3
      }
    })
  },
  mine: {
    backgroundColor: '#2563EB',
    borderTopRightRadius: 4
  },
  theirs: {
    backgroundColor: '#182235',
    borderTopLeftRadius: 4
  },
  text: { color: '#fff', fontSize: 16 },
  meta: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 6 },
  time: { fontSize: 10, color: '#cfd8dc', marginRight: 6 },
  status: { fontSize: 10, color: '#cfd8dc' },
  seen: { color: '#8CE0FF' }
});
