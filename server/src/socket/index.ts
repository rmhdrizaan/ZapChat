import { Server, Socket } from 'socket.io';
import { getRedisClient } from '../config/redis';
import { UserModel } from '../models/User';
import { SOCKET_EVENTS } from '../../../shared/src/constants';
import { SocketData } from '../../../shared/src/types';

const userModel = new UserModel();
const redis = getRedisClient();

interface SocketUser {
  userId: string;
  socketId: string;
  status: 'online' | 'away' | 'ghost';
  joinedAt: Date;
}

export const setupSocketIO = (io: Server) => {
  // Store active connections
  const activeConnections = new Map<string, SocketUser>();

  // Authentication middleware
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (!token) {
        return next(new Error('Authentication error'));
      }

      // Verify token (implement JWT verification)
      // const decoded = verifyToken(token);
      // socket.data.userId = decoded.userId;
      
      // For now, we'll use a simplified version
      const userId = token; // In production, decode JWT
      socket.data.userId = userId;
      
      next();
    } catch (error) {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', async (socket: Socket) => {
    const userId = socket.data.userId;
    console.log(`🔗 User connected: ${userId}`);

    // Add to active connections
    activeConnections.set(socket.id, {
      userId,
      socketId: socket.id,
      status: 'online',
      joinedAt: new Date(),
    });

    // Update user status
    await userModel.updateStatus(userId, 'online');
    
    // Store user-socket mapping in Redis
    await redis.set(`user:${userId}:socket`, socket.id);
    await redis.sadd(`online:users`, userId);

    // Join user's personal room
    socket.join(`user:${userId}`);

    // Notify others about user's online status
    socket.broadcast.emit(SOCKET_EVENTS.USER_CONNECTED, {
      userId,
      timestamp: new Date(),
    });

    // Send current online users to the connected user
    const onlineUsers = await redis.smembers('online:users');
    socket.emit(SOCKET_EVENTS.PRESENCE_UPDATE, {
      onlineUsers,
      timestamp: new Date(),
    });

    // Message events
    socket.on(SOCKET_EVENTS.MESSAGE_NEW, async (data) => {
      const { chatId, message } = data;
      
      // Join chat room if not already joined
      socket.join(`chat:${chatId}`);
      
      // Broadcast to chat room except sender
      socket.to(`chat:${chatId}`).emit(SOCKET_EVENTS.MESSAGE_NEW, {
        chatId,
        message,
        senderId: userId,
        timestamp: new Date(),
      });
    });

    socket.on(SOCKET_EVENTS.TYPING_START, ({ chatId }) => {
      socket.to(`chat:${chatId}`).emit(SOCKET_EVENTS.TYPING_START, {
        chatId,
        userId,
        timestamp: new Date(),
      });
    });

    socket.on(SOCKET_EVENTS.TYPING_STOP, ({ chatId }) => {
      socket.to(`chat:${chatId}`).emit(SOCKET_EVENTS.TYPING_STOP, {
        chatId,
        userId,
        timestamp: new Date(),
      });
    });

    socket.on(SOCKET_EVENTS.MESSAGE_REACTION, ({ chatId, messageId, reaction }) => {
      socket.to(`chat:${chatId}`).emit(SOCKET_EVENTS.MESSAGE_REACTION, {
        chatId,
        messageId,
        reaction,
        userId,
        timestamp: new Date(),
      });
    });

    // User status events
    socket.on(SOCKET_EVENTS.USER_STATUS_CHANGED, async ({ status }) => {
      await userModel.updateStatus(userId, status);
      
      socket.broadcast.emit(SOCKET_EVENTS.USER_STATUS_CHANGED, {
        userId,
        status,
        timestamp: new Date(),
      });
    });

    socket.on(SOCKET_EVENTS.USER_MOOD_CHANGED, async ({ mood }) => {
      await userModel.updateMood(userId, mood);
      
      socket.broadcast.emit(SOCKET_EVENTS.USER_MOOD_CHANGED, {
        userId,
        mood,
        timestamp: new Date(),
      });
    });

    // Call events
    socket.on(SOCKET_EVENTS.CALL_INCOMING, ({ toUserId, callData }) => {
      io.to(`user:${toUserId}`).emit(SOCKET_EVENTS.CALL_INCOMING, {
        fromUserId: userId,
        callData,
        timestamp: new Date(),
      });
    });

    // Room events
    socket.on(SOCKET_EVENTS.ROOM_JOINED, ({ roomId }) => {
      socket.join(`room:${roomId}`);
      socket.to(`room:${roomId}`).emit(SOCKET_EVENTS.ROOM_JOINED, {
        roomId,
        userId,
        timestamp: new Date(),
      });
    });

    // Disconnection handling
    socket.on('disconnect', async () => {
      console.log(`🔌 User disconnected: ${userId}`);

      activeConnections.delete(socket.id);
      await redis.del(`user:${userId}:socket`);
      await redis.srem('online:users', userId);

      // Check if user has other active connections
      const hasOtherConnections = Array.from(activeConnections.values())
        .some(conn => conn.userId === userId);

      if (!hasOtherConnections) {
        await userModel.updateStatus(userId, 'offline');
        
        socket.broadcast.emit(SOCKET_EVENTS.USER_DISCONNECTED, {
          userId,
          timestamp: new Date(),
        });
      }
    });

    // Error handling
    socket.on('error', (error) => {
      console.error('Socket error:', error);
    });
  });

  // Periodic cleanup
  setInterval(() => {
    // Clean up stale connections
    const now = new Date();
    for (const [socketId, connection] of activeConnections.entries()) {
      const age = now.getTime() - connection.joinedAt.getTime();
      if (age > 5 * 60 * 1000) { // 5 minutes
        const socket = io.sockets.sockets.get(socketId);
        if (socket) {
          socket.disconnect();
        }
        activeConnections.delete(socketId);
      }
    }
  }, 60000); // Every minute
};