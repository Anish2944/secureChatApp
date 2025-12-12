import { useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const useSocket = (conversationIds: string[] = []) => {
  const socketRef = useRef<Socket | null>(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    const connect = async () => {
      const token = await AsyncStorage.getItem('accessToken');
      const instance = io(process.env.EXPO_PUBLIC_API_URL || 'http://localhost:8000', {
        auth: { token }
      });
      socketRef.current = instance;
      instance.on('connect', () => {
        setConnected(true);
        instance.emit('join', conversationIds);
      });
      instance.on('disconnect', () => setConnected(false));
    };
    connect();
    return () => {
      socketRef.current?.disconnect();
    };
  }, []);

  useEffect(() => {
    if (socketRef.current && connected) {
      socketRef.current.emit('join', conversationIds);
    }
  }, [conversationIds, connected]);

  return { socket: socketRef.current, connected };
};
