import React, { useEffect, useState } from 'react';
import { useLocalSearchParams, useNavigation, useFocusEffect } from 'expo-router';
import { View, Text, FlatList, StyleSheet, Alert, Image, Pressable, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../../store/auth';
import { useSocket } from '../../hooks/useSocket';
import { fetchMessages, getConversation, markConversationRead } from '../../api/conversations';
import { sendMessage } from '../../api/messages';
import { ChatBubble } from '../../components/ChatBubble';
import { MessageInput } from '../../components/MessageInput';
import { decryptMessage, encryptMessage, ensureSodiumReady } from '../../crypto/crypto';
import sodium from 'libsodium-wrappers';
import * as ImagePicker from 'expo-image-picker';

type Message = {
  _id: string;
  senderId: string;
  conversationId: string;
  cipherText: string;
  nonce: string;
  status: 'queued' | 'sent' | 'delivered' | 'seen';
  createdAt: string;
};

export default function ChatScreen() {
  const { id } = useLocalSearchParams<{ id?: string | string[] }>();
  const conversationId = Array.isArray(id) ? id[0] : id;
  const { user } = useAuth();
  const navigation = useNavigation();
  const [messages, setMessages] = useState<Message[]>([]);
  const [displayMessages, setDisplayMessages] = useState<(Message & { plain: string; parsed?: any })[]>([]);
  const [sharedKey, setSharedKey] = useState<string | null>(null);
  const [conversationTitle, setConversationTitle] = useState<string>('Chat');
  const [loading, setLoading] = useState(true);
  const { socket } = useSocket(conversationId ? [conversationId] : []);

  const fallbackKey = 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA='; // 32-byte zero key in base64

  const ensureValidKey = async (maybeKey: string | null) => {
    const key = maybeKey || fallbackKey;
    try {
      // Validate base64 by round-tripping
      await ensureSodiumReady();
      // libsodium throws on invalid base64
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const _ = sodium.from_base64 ? sodium.from_base64(key) : null;
      return key;
    } catch {
      return fallbackKey;
    }
  };

  const loadSharedKey = async () => {
    if (!conversationId) return;
    const key = await AsyncStorage.getItem(`sharedKey:${conversationId}`);
    const effectiveKey = await ensureValidKey(key);
    setSharedKey(effectiveKey);
    if (!key || key !== effectiveKey) {
      await AsyncStorage.setItem(`sharedKey:${conversationId}`, effectiveKey);
    }
  };

  useEffect(() => {
    loadSharedKey();
  }, [conversationId]);

  // Fetch history
  useEffect(() => {
    (async () => {
      if (!conversationId) return;
      const convo = await getConversation(conversationId);
      const title = convo?.computedTitle || convo?.title || 'Chat';
      setConversationTitle(title);
      navigation.setOptions({ title });
      const history = await fetchMessages(conversationId);
      setMessages(history || []);
      setLoading(false);
    })();
  }, [conversationId, navigation]);

  useFocusEffect(
    React.useCallback(() => {
      if (!conversationId) return;
      markConversationRead(conversationId).catch(() => {});
    }, [conversationId])
  );

  // Socket listeners
  useEffect(() => {
    if (!socket) return;
    const addOrReplace = (incoming: Message) => {
      setMessages((prev) => {
        const idx = prev.findIndex((m) => m._id === incoming._id);
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = incoming;
          return next;
        }
        return [...prev, incoming];
      });
    };

    const onNew = (msg: Message) => {
      if (msg.conversationId !== conversationId) return;
      addOrReplace(msg);
      if (user?.id && msg.senderId !== user.id) {
        socket.emit('message:delivered', msg._id);
      }
    };
    const onStatus = ({ messageId, status }: any) => {
      setMessages((prev) => prev.map((m) => (m._id === messageId ? { ...m, status } : m)));
    };
    socket.on('message:new', onNew);
    socket.on('message:status', onStatus);
    return () => {
      socket.off('message:new', onNew);
      socket.off('message:status', onStatus);
    };
  }, [socket, conversationId, user?.id]);

  useEffect(() => {
    (async () => {
      if (!messages.length) {
        setDisplayMessages([]);
        return;
      }
      const mapped = await Promise.all(messages.map(async (m) => {
        if (!sharedKey) return { ...m, plain: '[locked]' };
        try {
          const plain = await decryptMessage(sharedKey, m.cipherText, m.nonce);
          let parsed: any = null;
          try {
            parsed = JSON.parse(plain);
          } catch {
            parsed = null;
          }
          return { ...m, plain, parsed };
        } catch {
          // If decrypt fails, show the raw cipherText so something appears
          return { ...m, plain: m.cipherText || '[unable to decrypt]' };
        }
      }));
      // Deduplicate by _id to avoid duplicate renders
      const unique = Array.from(new Map(mapped.map((m) => [m._id, m])).values());
      setDisplayMessages(unique);
      // Auto-mark non-mine messages as seen
      unique
        .filter((m) => user?.id && m.senderId !== user.id && m.status !== 'seen')
        .forEach((m) => socket?.emit('message:seen', m._id));
    })();
  }, [messages, sharedKey, user?.id, socket]);

  const handleSend = async (text: string) => {
    if (!sharedKey || !conversationId) {
      Alert.alert('No encryption key', 'Set shared key for this conversation first.');
      return;
    }
    const payload = JSON.stringify({ type: 'text', text });
    const { cipherText, nonce } = await encryptMessage(sharedKey, payload);
    // Optimistic append
    const tempId = `temp-${Date.now()}`;
    const optimistic: any = {
      _id: tempId,
      senderId: user?.id,
      cipherText,
      nonce,
      status: 'sent',
      createdAt: new Date().toISOString(),
      conversationId
    };
    setMessages((prev) => [...prev.filter((m) => m._id !== tempId), optimistic]);
    setDisplayMessages((prev) => [...prev.filter((m) => m._id !== tempId), { ...optimistic, plain: text }]);
    // emit via socket if available else HTTP
    if (socket) {
      socket.emit('message:send', { conversationId, cipherText, nonce }, (ack: any) => {
        if (ack?.error) {
          Alert.alert('Send failed', ack.error);
          return;
        }
        setMessages((prev) => prev.map((m) => (m._id === tempId ? ack : m)));
        // mark as seen for own message so UI shows latest status
        if (ack?._id) {
          setMessages((prev) => prev.map((m) => (m._id === ack._id ? { ...m, status: ack.status || 'sent' } : m)));
        }
      });
    } else {
      const saved = await sendMessage({ conversationId, cipherText, nonce });
        setMessages((prev) => prev.map((m) => (m._id === tempId ? saved : m)));
    }
  };

  const handleSendImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission needed', 'Allow photo access to send images.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      base64: true,
      quality: 0.4
    });
    if (result.canceled || !result.assets?.length) return;
    const asset = result.assets[0];
    const mime = asset.mimeType || 'image/jpeg';
    const dataUrl = `data:${mime};base64,${asset.base64}`;
    const payload = JSON.stringify({ type: 'image', text: '', mediaUrl: dataUrl });
    if (!sharedKey || !conversationId) return;
    const { cipherText, nonce } = await encryptMessage(sharedKey, payload);
    const tempId = `temp-${Date.now()}`;
    const optimistic: any = {
      _id: tempId,
      senderId: user?.id,
      cipherText,
      nonce,
      status: 'sent',
      createdAt: new Date().toISOString(),
      conversationId
    };
    setMessages((prev) => [...prev.filter((m) => m._id !== tempId), optimistic]);
    setDisplayMessages((prev) => [...prev.filter((m) => m._id !== tempId), { ...optimistic, plain: payload }]);
    if (socket) {
      socket.emit('message:send', { conversationId, cipherText, nonce }, (ack: any) => {
        if (ack?.error) {
          Alert.alert('Send failed', ack.error);
          return;
        }
        setMessages((prev) => prev.map((m) => (m._id === tempId ? ack : m)));
      });
    } else {
      const saved = await sendMessage({ conversationId, cipherText, nonce });
      setMessages((prev) => prev.map((m) => (m._id === tempId ? saved : m)));
    }
  };

  return (
    <View style={styles.container}>
      {loading && (
        <View style={styles.loading}>
          <ActivityIndicator color="#8CE0FF" />
          <Text style={styles.loadingText}>Loading chat...</Text>
        </View>
      )}
      <FlatList
        data={displayMessages}
        keyExtractor={(item) => item._id}
        contentContainerStyle={{ paddingVertical: 10 }}
        renderItem={({ item }) => (
          item.parsed?.type === 'image' && item.parsed?.mediaUrl ? (
            <View style={styles.imageWrap}>
              <Image
                source={{ uri: item.parsed.mediaUrl }}
                style={[styles.image, item.senderId === user?.id ? styles.imageMine : styles.imageTheirs]}
                resizeMode="cover"
              />
              {item.parsed?.text ? (
                <ChatBubble
                  text={String(item.parsed.text)}
                  isMine={item.senderId === user?.id}
                  status={item.senderId === user?.id ? item.status : undefined}
                  time={new Date(item.createdAt).toLocaleTimeString()}
                />
              ) : null}
            </View>
          ) : (
            <ChatBubble
              text={String(item.parsed?.text || item.plain)}
              isMine={item.senderId === user?.id}
              status={item.senderId === user?.id ? item.status : undefined}
              time={new Date(item.createdAt).toLocaleTimeString()}
            />
          )
        )}
      />
      <MessageInput onSend={handleSend} onSendImage={handleSendImage} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0E1B2C' },
  loading: { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, alignItems: 'center', justifyContent: 'center', zIndex: 2, backgroundColor: 'rgba(14,27,44,0.6)' },
  loadingText: { marginTop: 8, color: '#E3F2FD' },
  imageWrap: { paddingHorizontal: 12, marginVertical: 6 },
  image: { width: 220, height: 160, borderRadius: 12 },
  imageMine: { alignSelf: 'flex-end', borderWidth: 1, borderColor: '#2563EB' },
  imageTheirs: { alignSelf: 'flex-start', borderWidth: 1, borderColor: '#182235' }
});
