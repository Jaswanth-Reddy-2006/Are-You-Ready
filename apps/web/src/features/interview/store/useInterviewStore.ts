import { create } from 'zustand';

type InterviewState = {
  roomId: string;
  status: 'waiting' | 'listening' | 'analyzing' | 'responding' | 'completed';
  transcriptLog: Array<{ role: 'interviewer' | 'candidate', text: string }>;
  aiSpeaking: boolean;
  confidenceScore: number;
  isRecording: boolean;
  isVideoOn: boolean;
  setRoomId: (id: string) => void;
  setStatus: (status: InterviewState['status']) => void;
  addTranscriptLine: (role: 'interviewer' | 'candidate', text: string) => void;
  setAiSpeaking: (isSpeaking: boolean) => void;
  setConfidenceScore: (score: number) => void;
  toggleRecording: () => void;
  toggleVideo: () => void;
};

export const useInterviewStore = create<InterviewState>((set) => ({
  roomId: '',
  status: 'waiting',
  transcriptLog: [],
  aiSpeaking: false,
  confidenceScore: 85,
  isRecording: false,
  isVideoOn: true,
  setRoomId: (id) => set({ roomId: id }),
  setStatus: (status) => set({ status }),
  addTranscriptLine: (role, text) => set((state) => ({
    transcriptLog: [...state.transcriptLog, { role, text }]
  })),
  setAiSpeaking: (isSpeaking) => set({ aiSpeaking: isSpeaking }),
  setConfidenceScore: (score) => set({ confidenceScore: score }),
  toggleRecording: () => set((state) => ({ isRecording: !state.isRecording })),
  toggleVideo: () => set((state) => ({ isVideoOn: !state.isVideoOn })),
}));
