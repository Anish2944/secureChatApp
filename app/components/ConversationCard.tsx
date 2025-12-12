import React from 'react';
import { Pressable, View, Text, StyleSheet } from 'react-native';

type Props = {
  title: string;
  lastMessage?: string;
  unreadCount?: number;
  onPress: () => void;
};

export const ConversationCard = ({ title, lastMessage, unreadCount, onPress }: Props) => (
  <Pressable style={styles.card} onPress={onPress}>
    <View>
      <View style={styles.row}>
        <Text style={styles.title}>{title}</Text>
        {unreadCount ? (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{unreadCount}</Text>
          </View>
        ) : null}
      </View>
      {lastMessage ? <Text style={styles.subtitle} numberOfLines={1}>{lastMessage}</Text> : null}
    </View>
  </Pressable>
);

const styles = StyleSheet.create({
  card: {
    padding: 14,
    borderBottomColor: '#1F2A3C',
    borderBottomWidth: 1,
    backgroundColor: '#0E1B2C'
  },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { color: '#E3F2FD', fontSize: 16, fontWeight: '600' },
  subtitle: { color: '#90A4AE', marginTop: 4 },
  badge: {
    backgroundColor: '#2563EB',
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2
  },
  badgeText: { color: '#fff', fontSize: 12, fontWeight: '700' }
});
