import os
import requests
import time
from typing import Optional

class ElevenLabsTTS:
    def __init__(self):
        self.api_key = os.environ.get("ELEVENLABS_API_KEY", "mock_key")
        self.is_mock = self.api_key == "mock_key"
        self.base_url = "https://api.elevenlabs.io/v1/text-to-speech"
        
        # Default voice IDs for personalities
        self.voice_map = {
            "friendly_mentor": "EXAVITQu4vr4xnSDxMaL", # Bella
            "faang_interviewer": "21m00Tcm4TlvDq8ikWAM", # Rachel
            "startup_founder": "ErXw3asvP84Zl67R9059", # Josh
            "strict_technical": "onwK4e9Zox9o7975D8S8", # Daniel
            "hr_recruiter": "ThT5KcBeYPX3keUQqHPh", # Dorothy
        }

    def generate_speech(self, text: str, personality: str = "faang_interviewer") -> Optional[bytes]:
        if self.is_mock:
            print(f"TTS Mock: {text}")
            return None
            
        voice_id = self.voice_map.get(personality, self.voice_map["faang_interviewer"])
        url = f"{self.base_url}/{voice_id}"
        
        headers = {
            "Accept": "audio/mpeg",
            "Content-Type": "application/json",
            "xi-api-key": self.api_key
        }
        
        data = {
            "text": text,
            "model_id": "eleven_monolingual_v1",
            "voice_settings": {
                "stability": 0.5,
                "similarity_boost": 0.5
            }
        }
        
        try:
            response = requests.post(url, json=data, headers=headers)
            if response.status_code == 200:
                return response.content
            else:
                print(f"ElevenLabs Error: {response.text}")
                return None
        except Exception as e:
            print(f"TTS Error: {e}")
            return None
