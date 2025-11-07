import { useEffect, useState, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import { getAuthToken } from '../lib/auth';

interface Message {
  senderId: string;
  senderEmail: string;
  message: string;
  timestamp: string;
}

interface UseSocketReturn {
  socket: Socket | null;
  connected: boolean;
  joinRoom: (roomId: string) => void;
  leaveRoom: (roomId: string) => void;
  sendMessage: (roomId: string, message: string) => void;
  messages: Message[];
}

export const useSocket = (): UseSocketReturn => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [connected, setConnected] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);

  useEffect(() => {
    const token = getAuthToken();
    if (!token) return;

    const socketInstance = io(process.env.NEXT_PUBLIC_API_BASE?.replace('/api', '') || 'http://localhost:5000', {
      auth: { token }
    });

    socketInstance.on('connect', () => {
      console.log('Socket connected');
      setConnected(true);
    });

    socketInstance.on('disconnect', () => {
      console.log('Socket disconnected');
      setConnected(false);
    });

    socketInstance.on('message', (msg: Message) => {
      setMessages(prev => [...prev, msg]);
    });

    socketInstance.on('user-joined', (data: any) => {
      console.log('User joined:', data);
    });

    socketInstance.on('user-left', (data: any) => {
      console.log('User left:', data);
    });

    setSocket(socketInstance);

    return () => {
      socketInstance.disconnect();
    };
  }, []);

  const joinRoom = useCallback((roomId: string) => {
    if (socket) {
      socket.emit('join-room', { roomId });
    }
  }, [socket]);

  const leaveRoom = useCallback((roomId: string) => {
    if (socket) {
      socket.emit('leave-room', { roomId });
    }
  }, [socket]);

  const sendMessage = useCallback((roomId: string, message: string) => {
    if (socket) {
      socket.emit('message', { roomId, message });
    }
  }, [socket]);

  return {
    socket,
    connected,
    joinRoom,
    leaveRoom,
    sendMessage,
    messages
  };
};
