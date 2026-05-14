import os
import json
from langchain_openai import ChatOpenAI
from langchain_core.messages import SystemMessage, HumanMessage
from typing import Dict, Any, List

class ResumeAnalyzer:
    def __init__(self):
        api_key = os.environ.get("OPENROUTER_API_KEY", "mock_key")
        self.is_mock = api_key == "mock_key"
        if not self.is_mock:
            self.llm = ChatOpenAI(
                base_url="https://openrouter.ai/api/v1",
                api_key=api_key,
                model="mistralai/mistral-7b-instruct",
                temperature=0.1,
            )

    def analyze(self, resume_text: str) -> Dict[str, Any]:
        if self.is_mock:
            return self._mock_analysis()
        
        prompt = """
        You are an expert technical recruiter. Analyze the following resume text and extract structured information.
        
        EXTRACT:
        1. Skills (Technical and Soft)
        2. Projects (Name, Tech Stack, Summary)
        3. Experience (Role, Company, Duration, Key achievements)
        4. Education
        5. Domains (e.g. Fintech, Healthcare, AI/ML)
        
        Return the result as a STRICT JSON object.
        """
        
        try:
            messages = [
                SystemMessage(content=prompt),
                HumanMessage(content=resume_text)
            ]
            response = self.llm.invoke(messages)
            # Basic JSON extraction
            content = response.content
            start = content.find('{')
            end = content.rfind('}') + 1
            return json.loads(content[start:end])
        except Exception as e:
            print(f"Error analyzing resume: {e}")
            return self._mock_analysis()

    def _mock_analysis(self) -> Dict[str, Any]:
        return {
            "skills": ["React", "Node.js", "TypeScript", "PostgreSQL", "Docker", "System Design"],
            "projects": [
                {
                    "name": "Are You Ready?",
                    "tech_stack": ["Next.js", "FastAPI", "Socket.io"],
                    "summary": "AI-powered placement readiness platform."
                }
            ],
            "experience": [
                {
                    "role": "Full Stack Developer Intern",
                    "company": "Tech Corp",
                    "duration": "3 months",
                    "achievements": ["Built a dashboard for 10k users", "Optimized API latency by 40%"]
                }
            ],
            "education": ["B.Tech in Computer Science"],
            "domains": ["Web Development", "AI", "Education Technology"]
        }
