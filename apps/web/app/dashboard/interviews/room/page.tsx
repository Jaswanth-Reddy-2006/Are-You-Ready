"use client";

import { InterviewRoom } from "@/features/interview/components/InterviewRoom";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

function RoomContent() {
  const params = useSearchParams();
  const interviewType = params.get("type") || "System Design";
  const personality = params.get("personality") || "faang_interviewer";

  return <InterviewRoom interviewType={interviewType} personality={personality} />;
}

export default function InterviewRoomPage() {
  return (
    <Suspense fallback={<div className="h-screen w-full flex items-center justify-center bg-background"><p className="text-muted-foreground animate-pulse">Loading interview room…</p></div>}>
      <RoomContent />
    </Suspense>
  );
}
