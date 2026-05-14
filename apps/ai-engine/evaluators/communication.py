import re

class CommunicationEvaluator:
    def __init__(self):
        self.filler_words = ["um", "uh", "like", "you know", "sort of", "kind of"]
        
    def evaluate(self, transcript: str) -> dict:
        transcript_lower = transcript.lower()
        
        words = transcript_lower.split()
        total_words = len(words)
        
        filler_count = 0
        for filler in self.filler_words:
            # Simple count, could use regex for whole word match
            filler_count += len(re.findall(rf'\b{filler}\b', transcript_lower))
            
        if total_words == 0:
            return {"filler_count": 0, "clarity_score": 0.0, "feedback": "No speech detected."}
            
        # Calculate clarity penalty (more fillers = lower score)
        penalty = (filler_count / total_words) * 2.0 
        clarity_score = max(0.0, min(1.0, 1.0 - penalty))
        
        feedback = "Great clarity and pacing."
        if clarity_score < 0.7:
            feedback = f"Try to reduce filler words. We detected {filler_count} in your response."
            
        return {
            "filler_count": filler_count,
            "clarity_score": clarity_score,
            "feedback": feedback
        }
