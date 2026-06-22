import os
import json
import logging
from openai import OpenAI
from typing import List, Dict, Any, Tuple, Generator

logger = logging.getLogger(__name__)

class LLMService:
    def __init__(self):
        self.provider = os.getenv("LLM_PROVIDER", "openrouter")
        self.api_key = os.getenv(f"{self.provider.upper()}_API_KEY", "dummy_key_for_testing")

        if self.provider == "openrouter":
            self.base_url = os.getenv("OPENROUTER_BASE_URL", "https://openrouter.ai/api/v1")
            self.model = os.getenv("OPENROUTER_MODEL", "cohere/north-mini-code:free")
        else:
            self.base_url = None # Default for OpenAI
            self.model = os.getenv("OPENAI_MODEL", "gpt-4o")

        self.client = OpenAI(
            base_url=self.base_url,
            api_key=self.api_key,
            max_retries=3
        )

    def log_token_usage(self, response: Any):
        if hasattr(response, 'usage') and response.usage:
            logger.info(f"Token Usage - Prompt: {response.usage.prompt_tokens}, Completion: {response.usage.completion_tokens}, Total: {response.usage.total_tokens}")

    def generate_embedding(self, text: str) -> List[float]:
        model = "text-embedding-3-small" if self.provider == "openai" else "openai/text-embedding-3-small"
        response = self.client.embeddings.create(
            input=text,
            model=model
        )
        return response.data[0].embedding

    def extract_memory_from_message(self, message: str) -> List[Dict[str, str]]:
        prompt = f"Extract any relevant DevOps-related entities from the following user message. Classify them into: 'Skill', 'Project', 'Tool', 'Preference', 'Learning'. Return the result as a JSON array of objects with keys 'type' and 'value'. If nothing is found, return an empty array []. User message: '{message}'"

        try:
            system_prompt = "You are a specialized memory extraction agent. Always return output as valid JSON containing a 'memories' key with an array of objects."
            response = self.client.chat.completions.create(
                model=self.model,
                messages=[{"role": "system", "content": system_prompt}, {"role": "user", "content": prompt}],
            )
            self.log_token_usage(response)
            content = response.choices[0].message.content

            if content.startswith("```json"): content = content.split("```json")[1].split("```")[0].strip()
            elif content.startswith("```"): content = content.split("```")[1].split("```")[0].strip()

            result = json.loads(content)

            if isinstance(result, dict) and "memories" in result: return result["memories"]
            if isinstance(result, dict):
                 for val in result.values():
                     if isinstance(val, list): return val
                 return []
            return result if isinstance(result, list) else []
        except Exception as e:
            logger.error(f"Error extracting memory: {e}")
            return []

    def generate_chat_response(self, message: str, context_text: str, chat_history: List[Dict[str, str]], stream: bool = False) -> Any:
        system_prompt = f"You are an AI DevOps Copilot. You remember users' skills, projects, tools, and preferences. Answer the user's question. Use the retrieved context to personalize your answer and provide recommendations if needed. Retrieved Context: {context_text}"
        messages = [{"role": "system", "content": system_prompt}]
        for msg in chat_history: messages.append({"role": msg["role"], "content": msg["content"]})
        messages.append({"role": "user", "content": message})

        response = self.client.chat.completions.create(
            model=self.model,
            messages=messages,
            stream=stream
        )

        if stream: return response
        self.log_token_usage(response)
        return response.choices[0].message.content, "Based on user profile and past interactions."

llm_service = LLMService()

def generate_embedding(text: str) -> List[float]:
    return llm_service.generate_embedding(text)

def extract_memory_from_message(message: str) -> List[Dict[str, str]]:
    return llm_service.extract_memory_from_message(message)

def generate_chat_response(message: str, context_text: str, chat_history: List[Dict[str, str]]) -> Tuple[str, str]:
    return llm_service.generate_chat_response(message, context_text, chat_history, stream=False)
