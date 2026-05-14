import { Server as HttpServer } from 'http';
import { Server } from 'socket.io';
import { handleInterviewEvents } from '../modules/interview/interview.gateway';

export let io: Server;

export const initializeSockets = (httpServer: HttpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: process.env.FRONTEND_URL || '*',
      methods: ['GET', 'POST'],
    },
  });

  // Try Redis adapter, fall back to in-memory
  tryRedisAdapter();

  // Namespaces
  const interviewNamespace = io.of('/interview');
  interviewNamespace.on('connection', (socket) => {
    handleInterviewEvents(io.of('/interview') as any, socket);
  });

  const notificationNamespace = io.of('/notifications');
  notificationNamespace.on('connection', (socket) => {
    console.log(`User connected to notification NS: ${socket.id}`);
  });

  console.log('✅ Socket.io initialized');
};

async function tryRedisAdapter() {
  try {
    const { createAdapter } = await import('@socket.io/redis-adapter');
    const { redis } = await import('../lib/redis');
    const pubClient = redis;
    const subClient = pubClient.duplicate();
    io.adapter(createAdapter(pubClient, subClient));
    console.log('✅ Socket.io using Redis adapter');
  } catch (err) {
    console.warn('⚠️  Redis adapter unavailable, using in-memory (OK for dev)');
  }
}
