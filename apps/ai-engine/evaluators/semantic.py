from sentence_transformers import SentenceTransformer, util
import os

class SemanticEvaluator:
    def __init__(self):
        # We only load this if not in mock mode or if requested, to save memory
        self.model = None
        self.is_mock = os.environ.get("MOCK_EVAL", "true").lower() == "true"
        
    def _load_model(self):
        if not self.model and not self.is_mock:
            self.model = SentenceTransformer('all-MiniLM-L6-v2')
            
    def evaluate(self, ideal_answer: str, student_answer: str) -> float:
        if self.is_mock:
            # Mock similarity based on length and keywords
            if len(student_answer) < 10:
                return 0.2
            return 0.85
            
        self._load_model()
        embedding1 = self.model.encode(ideal_answer)
        embedding2 = self.model.encode(student_answer)
        similarity = util.cos_sim(embedding1, embedding2)
        return float(similarity[0][0])
