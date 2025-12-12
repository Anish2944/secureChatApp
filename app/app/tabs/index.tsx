import React from 'react';
import { View, Text, FlatList, RefreshControl, StyleSheet, Pressable } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { listConversations } from '../../api/conversations';
import { ConversationCard } from '../../components/ConversationCard';
import { useRouter } from 'expo-router';

type Conversation = {
  _id: string;
  title?: string;
  computedTitle?: string;
  lastMessageRef?: { cipherText?: string };
  unreadCount?: number;
};

export default function ConversationsScreen() {
  const router = useRouter();
  const { data = [], refetch, isFetching } = useQuery<Conversation[]>({
    queryKey: ['conversations'],
    queryFn: listConversations
  });

  return (
    <View style={styles.container}>
      <FlatList
        data={data}
        keyExtractor={(item) => item._id}
        refreshControl={<RefreshControl refreshing={isFetching} onRefresh={refetch} />}
        renderItem={({ item }) => (
          <ConversationCard
            title={item.computedTitle || item.title || 'Chat'}
            lastMessage={item.lastMessageRef?.cipherText ? 'Encrypted message' : ''}
            unreadCount={item.unreadCount}
            onPress={() => router.push(`/chat/${item._id}`)}
          />
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>No chats yet</Text>
            <Pressable style={styles.button} onPress={() => router.push('/chat/new')}>
              <Text style={styles.buttonText}>Start a chat</Text>
            </Pressable>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0B1626' },
  empty: { alignItems: 'center', marginTop: 80 },
  emptyText: { color: '#90A4AE', marginBottom: 12 },
  button: {
    backgroundColor: '#1E88E5',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12
  },
  buttonText: { color: '#fff', fontWeight: '700' }
});
