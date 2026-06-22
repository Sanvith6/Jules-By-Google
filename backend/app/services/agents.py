from typing import List, Dict, Any, Tuple
from datetime import datetime
from backend.app.db.helix import (
    add_memory_node, add_user_skill, add_user_project, add_user_preference,
    store_conversation, search_conversations, get_user_graph, get_user,
    helix_client, read_batch, write_batch, g, param, Predicate
)
from backend.app.services.llm import llm_service

# ==========================================
# 1. Memory Agent
# ==========================================
class MemoryAgent:
    """
    Handles memory extraction, scoring, insertion, and decay.
    """
    @staticmethod
    def process_and_store_message(user_id: str, message: str) -> List[str]:
        memories_added = []
        extracted_entities = llm_service.extract_memory_from_message(message)

        for entity in extracted_entities:
            e_type = entity.get("type", "").lower()
            e_val = entity.get("value", "")
            if not e_val:
                continue

            importance = 8.0 if e_type in ["skill", "project"] else 5.0

            if e_type == "skill":
                add_user_skill(user_id, e_val)
                memories_added.append(f"Learned skill: {e_val}")
            elif e_type == "project":
                add_user_project(user_id, e_val)
                memories_added.append(f"Added project: {e_val}")
            elif e_type in ["tool", "preference"]:
                add_user_preference(user_id, e_val)
                memories_added.append(f"Added preference: {e_val}")
            elif e_type == "learning":
                add_memory_node(user_id, e_val, "Learning", importance=importance)
                memories_added.append(f"Learning goal: {e_val}")

        embedding = llm_service.generate_embedding(message)
        timestamp = datetime.utcnow().isoformat()

        summary = ResponseAgent.summarize_conversation([{"role": "user", "content": message}])
        store_conversation(user_id, timestamp, summary, embedding)

        return memories_added

    @staticmethod
    def decay_memories(user_id: str):
        pass

# ==========================================
# 2. Retrieval Agent
# ==========================================
class RetrievalAgent:
    @staticmethod
    def build_context(user_id: str, query: str) -> Dict[str, Any]:
        context_data = {"user_info": "", "skills": [], "projects": [], "preferences": [], "past_conversations": []}
        user_data = get_user(user_id)
        if user_data: context_data["user_info"] = user_data.get('name', 'Unknown')

        graph_data = get_user_graph(user_id)
        context_data["skills"] = [s.get('name', '') for s in graph_data.get("skills", []) if isinstance(s, dict)]
        context_data["projects"] = [p.get('name', '') for p in graph_data.get("projects", []) if isinstance(p, dict)]
        context_data["preferences"] = [p.get('name', '') for p in graph_data.get("preferences", []) if isinstance(p, dict)]

        try:
            query_embedding = llm_service.generate_embedding(query)
            similar_convs = search_conversations(query_embedding, limit=3)

            if similar_convs and similar_convs.data and "results" in similar_convs.data:
                convs = similar_convs.data["results"]
                if convs:
                    for c in convs:
                        if isinstance(c, dict): context_data["past_conversations"].append(c.get('summary', ''))
        except Exception as e:
            print(f"Vector search failed: {e}")

        return context_data

    @staticmethod
    def format_context_string(context_data: Dict[str, Any]) -> str:
        parts = []
        if context_data["user_info"]: parts.append(f"User Info: {context_data['user_info']}")
        if context_data["skills"]: parts.append(f"Skills: {', '.join(context_data['skills'])}")
        if context_data["projects"]: parts.append(f"Projects: {', '.join(context_data['projects'])}")
        if context_data["preferences"]: parts.append(f"Preferences: {', '.join(context_data['preferences'])}")
        if context_data["past_conversations"]:
            parts.append("Past related conversations:")
            for c in context_data["past_conversations"]: parts.append(f"- {c}")

        return "\n".join(parts)

# ==========================================
# 3. Reasoning Agent
# ==========================================
class ReasoningAgent:
    @staticmethod
    def analyze(query: str, context_data: Dict[str, Any]) -> str:
        if "recommend" in query.lower() or "next" in query.lower():
            return "RECOMMEND"
        return "CHAT"

# ==========================================
# 4. Recommendation Agent
# ==========================================
class RecommendationAgent:
    @staticmethod
    def generate_recommendations(user_id: str, context_data: Dict[str, Any]) -> str:
        prompt = f"Based on the user's profile, recommend 3-5 tools/skills. Skills: {', '.join(context_data['skills'])} Projects: {', '.join(context_data['projects'])} Preferences: {', '.join(context_data['preferences'])}. Explain reasoning."
        response, _ = llm_service.generate_chat_response(prompt, "", [])
        return response

# ==========================================
# 5. Response Agent
# ==========================================
class ResponseAgent:
    @staticmethod
    def generate_response(query: str, context_string: str, chat_history: List[Dict[str, str]]) -> Tuple[str, str]:
        return llm_service.generate_chat_response(query, context_string, chat_history, stream=False)

    @staticmethod
    def summarize_conversation(chat_history: List[Dict[str, str]]) -> str:
        if not chat_history: return ""
        last_msg = chat_history[-1].get("content", "")
        if len(last_msg) <= 50: return last_msg

        prompt = f"Summarize the main point of this message in one short sentence: '{last_msg}'"
        try:
           response, _ = llm_service.generate_chat_response(prompt, "", [])
           return response.strip()
        except Exception:
           return last_msg[:50] + ".."
