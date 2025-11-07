import { Server as SocketIOServer, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';

interface AuthenticatedSocket extends Socket {
  user?: {
    id: string;
    email: string;
    role: string;
  };
}

export const initializeSocket = (io: SocketIOServer) => {
  // Authentication middleware
  io.use((socket: AuthenticatedSocket, next) => {
    const token = socket.handshake.auth.token;
    
    if (!token) {
      return next(new Error('Authentication error: No token provided'));
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;
      socket.user = {
        id: decoded.id,
        email: decoded.email,
        role: decoded.role
      };
      next();
    } catch (err) {
      next(new Error('Authentication error: Invalid token'));
    }
  });

  // Connection handler
  io.on('connection', (socket: AuthenticatedSocket) => {
    console.log(`User connected: ${socket.user?.email} (${socket.id})`);

    // Join a consultation room
    socket.on('join-room', (data: { roomId: string }) => {
      const { roomId } = data;
      socket.join(roomId);
      
      // Notify others in room
      socket.to(roomId).emit('user-joined', {
        userId: socket.user?.id,
        userName: socket.user?.email,
        timestamp: new Date().toISOString()
      });

      console.log(`${socket.user?.email} joined room: ${roomId}`);
    });

    // Handle chat messages
    socket.on('message', (data: { roomId: string; message: string }) => {
      const { roomId, message } = data;
      
      const chatMessage = {
        senderId: socket.user?.id,
        senderEmail: socket.user?.email,
        message,
        timestamp: new Date().toISOString()
      };

      // Broadcast to all in room including sender
      io.to(roomId).emit('message', chatMessage);
      
      console.log(`Message in ${roomId} from ${socket.user?.email}: ${message}`);
    });

    // Typing indicator
    socket.on('typing', (data: { roomId: string; isTyping: boolean }) => {
      const { roomId, isTyping } = data;
      
      socket.to(roomId).emit('typing', {
        userId: socket.user?.id,
        isTyping,
        timestamp: new Date().toISOString()
      });
    });

    // Leave room
    socket.on('leave-room', (data: { roomId: string }) => {
      const { roomId } = data;
      socket.leave(roomId);
      
      socket.to(roomId).emit('user-left', {
        userId: socket.user?.id,
        userName: socket.user?.email,
        timestamp: new Date().toISOString()
      });

      console.log(`${socket.user?.email} left room: ${roomId}`);
    });

    // Disconnect handler
    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.user?.email} (${socket.id})`);
    });
  });
};
