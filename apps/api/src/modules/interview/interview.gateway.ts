import { Server, Socket } from 'socket.io';
import axios from 'axios';
import { prisma } from '../../lib/prisma';

const AI_ENGINE_URL = process.env.AI_ENGINE_URL || 'http://localhost:8000';
const AI_TIMEOUT_MS = 15_000;
const MAX_RETRIES = 2;

// Check if DB is available (Dev-Resilient Mode)
let isDbAvailable = false;
async function checkDb() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    isDbAvailable = true;
    console.log('✅ Interview Gateway: Database persistence active');
  } catch (err) {
    isDbAvailable = false;
    console.warn('⚠️  Interview Gateway: Database unreachable, persistence disabled');
  }
}
checkDb();

export const handleInterviewEvents = (io: Server, socket: Socket) => {
  console.log(`[Interview] ${socket.id} connected`);

  let state: 'waiting' | 'listening' | 'analyzing' | 'responding' | 'completed' = 'waiting';
  let roomId = '';
  let interviewType = 'System Design';
  let personality = 'faang_interviewer';
  let turnCount = 0;

  const setState = (next: typeof state) => {
    state = next;
    if (roomId) io.to(roomId).emit('interview:state', { state });
  };

  socket.on('join_interview', async (data: { roomId: string; userId?: string; interviewType?: string; personality?: string }) => {
    roomId = data.roomId;
    interviewType = data.interviewType || 'System Design';
    personality = data.personality || 'faang_interviewer';
    
    socket.join(roomId);
    setState('listening');
    console.log(`[Interview] ${socket.id} joined ${roomId} (${interviewType}, ${personality})`);

    // Persistence: Create session if DB is up
    if (isDbAvailable && data.userId) {
      try {
        await prisma.interviewSession.create({
          data: {
            id: roomId,
            userId: data.userId,
            type: interviewType.toUpperCase().replace(' ', '_') as any,
            status: 'IN_PROGRESS',
            startedAt: new Date(),
          }
        });
      } catch (err) {
        console.error('[Interview] Failed to create session in DB:', (err as Error).message);
      }
    }
  });

  socket.on('transcript:update', async (data: { transcript: string; isFinal: boolean; interviewType?: string }) => {
    if (!roomId || state === 'completed') return;
    if (!data.isFinal || !data.transcript.trim()) return;

    turnCount++;
    setState('analyzing');

    let lastError: unknown;

    for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
      try {
        const response = await axios.post(
          `${AI_ENGINE_URL}/api/v1/interview/chat`,
          {
            session_id: roomId,
            transcript: data.transcript,
            interview_type: data.interviewType || interviewType,
            personality: personality,
          },
          { timeout: AI_TIMEOUT_MS }
        );

        const aiText = response.data.response;
        const isCompleted = response.data.is_completed || false;

        setState('responding');
        io.to(roomId).emit('ai:response', { text: aiText, isCompleted });

        // Persistence: Save question/answer node
        if (isDbAvailable) {
          try {
            await prisma.interviewQuestion.create({
              data: {
                interviewSessionId: roomId,
                questionText: aiText,
                orderIndex: turnCount,
                answer: {
                  create: {
                    transcript: data.transcript,
                    confidenceScore: response.data.confidence_scores?.slice(-1)[0] || 0,
                  }
                }
              }
            });
          } catch (err) {
            console.error('[Interview] Failed to save Q/A node:', (err as Error).message);
          }
        }

        if (isCompleted) {
          setState('completed');
          await handleCompletion(roomId);
        }
        return; // success, exit retry loop

      } catch (err) {
        lastError = err;
        console.warn(`[Interview] AI Engine attempt ${attempt + 1} failed:`, (err as Error).message);
        if (attempt < MAX_RETRIES) {
          await new Promise(r => setTimeout(r, 1000 * (attempt + 1)));
        }
      }
    }

    // All retries exhausted — graceful fallback
    console.error('[Interview] AI Engine unreachable after retries:', lastError);
    io.to(roomId).emit('ai:response', {
      text: "I didn't quite catch that. Could you elaborate on your last point?",
      isCompleted: false,
    });
    setState('listening');
  });

  socket.on('ai:speech_ended', () => {
    if (state !== 'completed') setState('listening');
  });

  socket.on('end_interview', () => {
    setState('completed');
    console.log(`[Interview] ${socket.id} ended interview ${roomId}`);
  });

  async function handleCompletion(id: string) {
    if (!isDbAvailable) return;

    try {
      // 1. Get evaluation from AI Engine
      const evalResponse = await axios.post(`${AI_ENGINE_URL}/api/v1/evaluate`, { session_id: id });
      const e = evalResponse.data;

      // 2. Update session and create feedback
      await prisma.$transaction([
        prisma.interviewSession.update({
          where: { id },
          data: { status: 'COMPLETED', completedAt: new Date() }
        }),
        prisma.interviewFeedback.create({
          data: {
            interviewSessionId: id,
            overallScore: e.score * 100,
            strengths: e.keywords_matched,
            weaknesses: e.weak_topics,
            detailedFeedback: e.feedback,
          }
        })
      ]);
      console.log(`[Interview] Session ${id} finalized and persisted.`);
    } catch (err) {
      console.error(`[Interview] Failed to finalize session ${id}:`, (err as Error).message);
    }
  }

  socket.on('disconnect', () => {
    console.log(`[Interview] ${socket.id} disconnected`);
  });
};
