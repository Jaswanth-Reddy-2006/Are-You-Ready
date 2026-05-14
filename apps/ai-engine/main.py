from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List
import uvicorn
import traceback
from agents.interviewer import InterviewAgent, PERSONALITIES

from agents.resume_analyzer import ResumeAnalyzer

from utils.tts import ElevenLabsTTS
from fastapi.responses import Response

app = FastAPI(title="Are You Ready? AI Engine", version="3.0.0")
analyzer = ResumeAnalyzer()
tts_engine = ElevenLabsTTS()

app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_credentials=True, allow_methods=["*"], allow_headers=["*"])


class TTSRequest(BaseModel):
    text: str
    personality: str = "faang_interviewer"


@app.post("/api/v1/tts")
def generate_tts(req: TTSRequest):
    audio_content = tts_engine.generate_speech(req.text, req.personality)
    if audio_content:
        return Response(content=audio_content, media_type="audio/mpeg")
    else:
        # Fallback for frontend to use browser TTS
        raise HTTPException(status_code=204, detail="TTS generation skipped (mock or error)")


class ChatRequest(BaseModel):
    session_id: str
    transcript: str
    interview_type: str = "System Design"
    personality: str = "faang_interviewer"
    user_id: str = "default_user"
    resume_text: Optional[str] = None
    resume_data: Optional[Dict[str, Any]] = None


class ChatResponse(BaseModel):
    response: str
    is_completed: bool = False
    turn_count: int = 0
    weak_topics: List[str] = []
    confidence_scores: List[int] = []
    personality_name: str = ""
    personality_style: str = ""
    analyzed_resume: Optional[Dict[str, Any]] = None


class EvaluationRequest(BaseModel):
    session_id: Optional[str] = None
    question: str = ""
    ideal_answer: str = ""
    student_answer: str = ""


class EvaluationResponse(BaseModel):
    score: float
    confidence: float
    keywords_matched: List[str]
    feedback: str
    filler_count: int = 0
    weak_topics: List[str] = []
    confidence_scores: List[int] = []
    personality_name: str = ""


class PersonalityInfo(BaseModel):
    id: str
    name: str
    style: str


@app.get("/health")
def health():
    return {"status": "ok", "service": "ai-engine", "version": "3.0.0"}


@app.get("/api/v1/personalities", response_model=List[PersonalityInfo])
def list_personalities():
    return [PersonalityInfo(id=k, name=v["name"], style=v["style"]) for k, v in PERSONALITIES.items()]


@app.post("/api/v1/interview/chat", response_model=ChatResponse)
def interview_chat(req: ChatRequest):
    try:
        # Analyze resume if text provided but no data yet
        res_data = req.resume_data
        if req.resume_text and not res_data:
            res_data = analyzer.analyze(req.resume_text)

        agent = InterviewAgent(
            session_id=req.session_id,
            interview_type=req.interview_type,
            personality=req.personality,
            user_id=req.user_id,
            resume_data=res_data
        )
        ai_response = agent.process_turn(req.transcript)
        summary = agent.get_session_summary()

        is_done = "concludes" in ai_response.lower() or "that concludes" in ai_response.lower()

        return ChatResponse(
            response=ai_response,
            is_completed=is_done,
            turn_count=summary["total_turns"],
            weak_topics=summary["weak_topics"],
            confidence_scores=summary["confidence_scores"],
            personality_name=summary["personality"],
            personality_style=summary["personality_style"],
            analyzed_resume=res_data
        )
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/v1/evaluate", response_model=EvaluationResponse)
def evaluate(req: EvaluationRequest):
    filler_count = 0
    weak: List[str] = []
    confs: List[int] = []
    p_name = ""

    if req.session_id:
        try:
            agent = InterviewAgent(session_id=req.session_id)
            s = agent.get_session_summary()
            filler_count = s["filler_count"]
            weak = s["weak_topics"]
            confs = s["confidence_scores"]
            p_name = s["personality"]
        except Exception:
            pass

    return EvaluationResponse(
        score=0.85, confidence=0.9,
        keywords_matched=["scalability", "load balancer", "cache"],
        feedback="Good answer, but could expand more on database sharding.",
        filler_count=filler_count, weak_topics=weak,
        confidence_scores=confs, personality_name=p_name,
    )


if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
