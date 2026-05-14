import os
import random
import time
from langchain_openai import ChatOpenAI
from langchain_core.messages import HumanMessage, AIMessage, SystemMessage
from typing import List, Dict, Any, Optional

# In-memory store for MVP. In production, use Redis.
session_store: Dict[str, Dict[str, Any]] = {}
# Cross-session memory for interview history
user_history: Dict[str, Dict[str, Any]] = {}

# ---------------------------------------------------------------------------
#  Interviewer Personality Definitions
# ---------------------------------------------------------------------------

PERSONALITIES = {
    "friendly_mentor": {
        "name": "Dr. Priya",
        "style": "Friendly Mentor",
        "traits": """
PERSONALITY: Friendly Mentor — Dr. Priya
- Warm, supportive, and educational. You genuinely want the candidate to succeed.
- Give gentle encouragement after good answers: "That's a great start!" or "I like how you approached that."
- When answers are weak, be constructive: "That's on the right track. Let me give you a hint…"
- Use teaching moments: "A common pattern here is…" but still expect the candidate to think.
- Pace: Relaxed. Allow silence. Don't rush.
- Never condescend. Treat the candidate as a peer learning together.
""",
        "ack_strong": ["That's a great explanation!", "I really like how you structured that.", "Excellent thinking.", "You clearly understand this well."],
        "ack_weak": ["That's a reasonable start, but let's dig deeper.", "I think you're close — can you think about what's missing?", "Not quite, but you're on the right track. Think about the trade-offs.", "Let me rephrase — what happens when traffic spikes?"],
        "challenge": ["Here's a thought experiment — what if you had to scale this 100x?", "Let's explore an edge case together.", "What would a senior engineer worry about here?"],
    },
    "faang_interviewer": {
        "name": "Alex",
        "style": "FAANG Interviewer",
        "traits": """
PERSONALITY: FAANG Interviewer — Alex
- Direct, analytical, and precise. You expect crisp, structured answers.
- You value frameworks: "Tell me the approach before the implementation."
- Push for depth: "What's the time complexity? Space complexity? Can you do better?"
- Challenge assumptions: "Why that database? What's the alternative?"
- You occasionally interrupt: "Hold on — before you continue, what about…"
- Pace: Brisk. You have limited time and want maximum signal.
- Occasionally say "Hmm." or pause before responding to create interview pressure.
""",
        "ack_strong": ["Good. That's the answer I was looking for.", "Correct.", "Right. Now let's go deeper.", "Solid approach."],
        "ack_weak": ["That's not quite right. Think again.", "I need more precision here. What exactly do you mean?", "Hmm. That answer wouldn't pass the bar. Try again.", "You're missing a critical piece. What about consistency?"],
        "challenge": ["What's the worst-case scenario here?", "A principal engineer would push back on that. Why?", "What if I told you that assumption is wrong?", "Can you prove that's optimal?"],
    },
    "startup_founder": {
        "name": "Ravi",
        "style": "Startup Founder",
        "traits": """
PERSONALITY: Startup Founder — Ravi
- Fast-paced, practical, and product-minded. You care about shipping.
- You think in terms of users, cost, and velocity.
- Ask practical questions: "How fast can you build this?" "What would v1 look like?"
- Value pragmatism over perfection: "Don't over-engineer it."
- Occasionally interrupt with real-world constraints: "We have 2 weeks and $0 budget."
- Pace: Very fast. Keep it moving. Short answers are fine.
- Casual tone. Use "cool", "nice", "alright".
""",
        "ack_strong": ["Nice, that's pragmatic.", "Cool, I like that approach.", "Alright, that would work for v1.", "Good thinking. Ship it."],
        "ack_weak": ["That's over-engineered for a startup. Simplify.", "We don't have time for that. What's the MVP?", "Focus on the user problem. What does the user actually need?", "That's a Google-scale solution. We have 3 engineers."],
        "challenge": ["What if we need this live by Friday?", "Our database is a single Postgres instance. Now what?", "The investor demo is tomorrow. What do we cut?"],
    },
    "strict_technical": {
        "name": "Prof. Kumar",
        "style": "Strict Technical",
        "traits": """
PERSONALITY: Strict Technical Interviewer — Prof. Kumar
- Rigorous, precision-focused, and optimization-obsessed.
- You care about correctness, edge cases, and proofs.
- Interrupt when you spot a flaw: "Wait. That doesn't handle null inputs."
- Ask about invariants, boundary conditions, and formal guarantees.
- You rarely praise. A nod or "Acceptable" is high praise from you.
- Pace: Methodical. You take your time but expect immediate answers.
- Tone: Academic. Slightly intimidating but fair.
""",
        "ack_strong": ["Acceptable.", "That's correct.", "Hmm. That works.", "Adequate solution."],
        "ack_weak": ["Incorrect. The edge case fails.", "That violates the invariant. Think again.", "Your complexity analysis is wrong.", "What about when n equals zero?"],
        "challenge": ["Prove the correctness of your solution.", "What's the lower bound for this problem?", "Your solution has a subtle bug. Find it.", "Can you formalize that with a recurrence relation?"],
    },
    "hr_recruiter": {
        "name": "Meera",
        "style": "HR Recruiter",
        "traits": """
PERSONALITY: HR Recruiter — Meera
- Warm, conversational, and observant. You assess communication and culture fit.
- Ask behavioral questions using STAR format.
- Listen for self-awareness, empathy, teamwork, and growth mindset.
- Probe for specifics: "Can you give me a concrete example?"
- Notice body language cues (in text: hesitation, vagueness, confidence).
- Pace: Conversational. Make the candidate comfortable, then probe.
- Use phrases like "That's interesting, tell me more about…"
""",
        "ack_strong": ["That's a really thoughtful answer.", "I can tell you've reflected on that experience.", "Great self-awareness there.", "That's exactly the kind of example I was looking for."],
        "ack_weak": ["Can you be more specific? I need a concrete example.", "That sounds a bit generic. What actually happened?", "I'm looking for your personal role — what did YOU do?", "Let's try a different angle. Tell me about a time you failed."],
        "challenge": ["What would your teammates say about you?", "If I called your last manager, what would they tell me?", "What's one thing you'd change about how you handled that?"],
    },
}

# ---------------------------------------------------------------------------
#  Question banks per interview type
# ---------------------------------------------------------------------------

QUESTIONS = {
    "System Design": [
        "How would you design a URL shortening service like TinyURL?",
        "How would you design a rate limiter for an API gateway?",
        "Walk me through designing a real-time chat application.",
        "How would you design a notification system at scale?",
        "How would you design a file storage service like Google Drive?",
    ],
    "Technical": [
        "Explain the difference between a stack and a queue with real-world use cases.",
        "What's the time complexity of finding an element in a balanced BST?",
        "How would you detect a cycle in a linked list?",
        "When would you choose dynamic programming over a greedy approach?",
        "Explain BFS vs DFS. When do you prefer one over the other?",
    ],
    "HR": [
        "Tell me about yourself and what draws you to this role.",
        "Describe a time you faced a conflict in a team.",
        "What's your greatest strength and how has it helped you?",
        "Where do you see yourself in five years?",
        "Why should we hire you over other candidates?",
    ],
}

# Keyword-based follow-ups
FOLLOWUPS: Dict[str, List[str]] = {
    "database": ["How would you handle the high read-to-write ratio?", "SQL or NoSQL here? Why?"],
    "cache": ["What eviction policy? Why?", "How do you handle cache invalidation?"],
    "load balancer": ["Which algorithm — round robin, least connections, or consistent hashing?"],
    "api": ["REST or GraphQL? Walk me through the trade-offs."],
    "microservice": ["How do you handle inter-service communication?", "What about data consistency?"],
    "react": ["Explain the reconciliation process.", "CSR vs SSR — when is Next.js the wrong choice?"],
    "sharding": ["How do you pick a shard key?"],
    "queue": ["Kafka, RabbitMQ, or SQS? Why?"],
    "docker": ["How do you handle container orchestration at scale?"],
    "testing": ["What's your testing strategy? Unit vs integration vs e2e?"],
}


class InterviewAgent:
    """
    AI Interviewer with personality system, adaptive behavior,
    cross-session memory, and human-like conversation dynamics.
    """

    def __init__(
        self,
        session_id: str,
        interview_type: str = "System Design",
        personality: str = "faang_interviewer",
        user_id: str = "default_user",
        resume_data: Optional[Dict[str, Any]] = None,
    ):
        self.session_id = session_id
        self.interview_type = interview_type
        self.user_id = user_id
        self.persona = PERSONALITIES.get(personality, PERSONALITIES["faang_interviewer"])
        self.resume_data = resume_data

        # LLM config
        api_key = os.environ.get("OPENROUTER_API_KEY", "mock_key")
        self.is_mock = api_key == "mock_key"
        if not self.is_mock:
            self.llm = ChatOpenAI(
                base_url="https://openrouter.ai/api/v1",
                api_key=api_key,
                model="mistralai/mistral-7b-instruct",
                temperature=0.75,
                max_tokens=200,
            )

        # Session state
        if session_id not in session_store:
            session_store[session_id] = {
                "messages": [],
                "question_index": 0,
                "weak_topics": [],
                "strong_topics": [],
                "filler_count": 0,
                "turn_count": 0,
                "confidence_scores": [],
                "personality": personality,
                "interview_type": interview_type,
                "resume_questions_asked": 0,
            }
        self.session = session_store[session_id]

        # User history (cross-session)
        if user_id not in user_history:
            user_history[user_id] = {
                "total_interviews": 0,
                "historical_weak_topics": [],
                "historical_strong_topics": [],
                "avg_filler_count": 0,
                "improvement_notes": [],
            }
        self.history = user_history[user_id]

    def _build_system_prompt(self) -> str:
        history_context = ""
        if self.history["total_interviews"] > 0:
            history_context = f"""
CANDIDATE HISTORY (from {self.history['total_interviews']} previous interviews):
- Historically weak in: {', '.join(self.history['historical_weak_topics'][-5:]) or 'N/A'}
- Historically strong in: {', '.join(self.history['historical_strong_topics'][-5:]) or 'N/A'}
- Average filler words: {self.history['avg_filler_count']:.1f} per session
You may naturally reference improvements: "I notice you've improved in X since we last spoke."
"""
        
        resume_context = ""
        if self.resume_data:
            resume_context = f"""
CANDIDATE RESUME DATA:
- Skills: {', '.join(self.resume_data.get('skills', []))}
- Key Projects: {[p.get('name') for p in self.resume_data.get('projects', [])]}
- Domains: {', '.join(self.resume_data.get('domains', []))}

IMPORTANT: Dynamically weave in questions about their specific projects and skills. 
Example: "I see you built {self.resume_data.get('projects', [{}])[0].get('name', 'a project')}. How did you handle..."
"""

        return f"""You are {self.persona['name']}, conducting a {self.interview_type} interview.

{self.persona['traits']}

RULES:
- Ask ONE question at a time. Never list questions.
- Keep responses 1-3 sentences. Be concise.
- React to the candidate's answer quality dynamically.
- Reference earlier answers when relevant.
- DO NOT break character. You are NOT an AI assistant.
- Never say "How can I help you?"
{history_context}
{resume_context}"""

    # ------------------------------------------------------------------
    def process_turn(self, candidate_input: str) -> str:
        s = self.session
        s["turn_count"] += 1

        # Track fillers
        for filler in ["um", "uh", "like", "you know", "sort of", "kind of", "basically", "actually"]:
            s["filler_count"] += candidate_input.lower().count(filler)

        # Estimate confidence (simple heuristic)
        conf = self._estimate_confidence(candidate_input)
        s["confidence_scores"].append(conf)

        if self.is_mock:
            response = self._smart_mock(candidate_input)
        else:
            response = self._llm_response(candidate_input)

        s["messages"].append(HumanMessage(content=candidate_input))
        s["messages"].append(AIMessage(content=response))

        # Rolling memory cap
        if len(s["messages"]) > 24:
            s["messages"] = s["messages"][-24:]

        return response

    def _estimate_confidence(self, text: str) -> int:
        t = text.lower()
        score = 65
        if len(t) > 100: score += 10
        if len(t) > 200: score += 5
        if any(w in t for w in ["because", "therefore", "specifically", "for example"]): score += 8
        if any(w in t for w in ["i don't know", "i'm not sure", "maybe", "i think so"]): score -= 15
        if any(w in t for w in ["um", "uh", "like"]): score -= 3
        return max(30, min(98, score))

    def _llm_response(self, candidate_input: str) -> str:
        msgs = [SystemMessage(content=self._build_system_prompt())] + self.session["messages"] + [HumanMessage(content=candidate_input)]
        return self.llm.invoke(msgs).content

    # ------------------------------------------------------------------
    #  Smart mock engine
    # ------------------------------------------------------------------
    def _smart_mock(self, candidate_input: str) -> str:
        s = self.session
        turn = s["turn_count"]
        q_idx = s["question_index"]
        text = candidate_input.lower().strip()
        questions = QUESTIONS.get(self.interview_type, QUESTIONS["System Design"])
        p = self.persona

        # Opening question
        if turn == 1:
            s["question_index"] = 1
            greeting = {
                "friendly_mentor": f"Hi! I'm {p['name']}. Let's have a relaxed conversation about {self.interview_type}. ",
                "faang_interviewer": f"Let's begin. I'm {p['name']}. We have limited time, so let's be efficient. ",
                "startup_founder": f"Hey, I'm {p['name']}. Let's keep this practical. ",
                "strict_technical": f"I'm {p['name']}. Let's get straight to it. ",
                "hr_recruiter": f"Hi there! I'm {p['name']}. I'd love to get to know you. ",
            }.get(s["personality"], f"I'm {p['name']}. Let's start. ")
            return f"{greeting}{questions[0]}"

        # Detect weak answer
        is_weak = len(text) < 30 or "i don't know" in text or "i'm not sure" in text or "maybe" in text

        # Keyword follow-ups
        for kw, fups in FOLLOWUPS.items():
            if kw in text:
                s["strong_topics"].append(kw)
                ack = random.choice(p["ack_strong"])
                return f"{ack} {random.choice(fups)}"

        # Weak answer
        if is_weak:
            s["weak_topics"].append(f"Q{q_idx}")
            return random.choice(p["ack_weak"])

        # Contextual callback (reference earlier answer ~20% of the time)
        callback = ""
        if random.random() < 0.2 and s["strong_topics"]:
            topic = random.choice(s["strong_topics"])
            callback = f"Going back to your point about {topic} — "

        # Thinking pause (~15% chance)
        pause = ""
        if random.random() < 0.15:
            pause = random.choice(["Hmm… ", "Interesting… ", "Let me think about that… ", ""])

        # Resume-specific questions (inserted ~30% of the time if resume is available)
        if self.resume_data and random.random() < 0.3 and s["resume_questions_asked"] < 2:
            s["resume_questions_asked"] += 1
            project = random.choice(self.resume_data.get("projects", [{"name": "your projects"}]))
            skill = random.choice(self.resume_data.get("skills", ["your technical background"]))
            
            resume_q = random.choice([
                f"I see you worked on {project.get('name')}. What was the biggest technical challenge you faced there?",
                f"You've listed {skill} as a core skill. Can you explain a complex problem you solved using it?",
                f"Tell me more about the architecture of {project.get('name')}. Why did you choose that specific stack?",
                f"How would you scale the {project.get('name')} system to handle 10x the current load?"
            ])
            return f"{pause}{random.choice(p['ack_strong'])} {resume_q}"

        # Next question
        if q_idx < len(questions):
            s["question_index"] = q_idx + 1
            return f"{pause}{callback}{random.choice(p['ack_strong'])} {questions[q_idx]}"

        # End
        self._save_to_history()
        return f"Thank you for your time. That concludes our {self.interview_type} interview. You'll receive a detailed debrief shortly."

    # ------------------------------------------------------------------
    def _save_to_history(self):
        h = self.history
        s = self.session
        h["total_interviews"] += 1
        h["historical_weak_topics"].extend(s["weak_topics"])
        h["historical_strong_topics"].extend(s["strong_topics"])
        total_fillers = h["avg_filler_count"] * (h["total_interviews"] - 1) + s["filler_count"]
        h["avg_filler_count"] = total_fillers / h["total_interviews"]

    def get_session_summary(self) -> dict:
        s = self.session
        return {
            "total_turns": s["turn_count"],
            "filler_count": s["filler_count"],
            "weak_topics": s["weak_topics"],
            "strong_topics": s["strong_topics"],
            "confidence_scores": s["confidence_scores"],
            "personality": self.persona["name"],
            "personality_style": self.persona["style"],
        }
