import os
from typing import Optional, Dict, Any, List
from helix_db import Client, g, write_batch, read_batch, param, define_params, Predicate
from datetime import datetime

helix_url = os.getenv("HELIX_URL", "http://localhost:6969")
helix_client = Client(url=helix_url, api_key=os.getenv("HELIX_API_KEY"))

params = define_params({
    "user_id": param.string(),
    "name": param.string(),
    "email": param.string(),
    "role": param.string(),
    "skill_name": param.string(),
    "project_name": param.string(),
    "tool_name": param.string(),
    "timestamp": param.string(),
    "summary": param.string(),
    "memory_text": param.string(),
    "embedding": param.array(param.f64()),
    "incident_id": param.string(),
    "title": param.string(),
    "root_cause": param.string(),
    "resolution": param.string(),
    "lesson_learned": param.string(),
    "confidence": param.f64(),
    "importance": param.f64(),
    "created_at": param.string(),
    "updated_at": param.string(),
    "last_accessed": param.string(),
    "retrieval_count": param.i64()
})

def init_schema():
    pass

def create_user(user_id: str, name: str, email: str, role: str):
    q = (write_batch().var_as("user", g().add_n("User", {"user_id": user_id, "name": name, "email": email, "role": role})).ret("user"))
    return helix_client.query(q)

def get_user(user_id: str):
    q = (read_batch().var_as("user", g().v("User").has("user_id", Predicate.eq(user_id))).ret("user"))
    res = helix_client.query(q)
    return res.data.get("user") if res.data else None

def add_memory_node(user_id: str, memory_text: str, label: str, importance: float = 5.0):
    now = datetime.utcnow().isoformat()
    q = (write_batch()
         .var_as("user", g().v("User").has("user_id", Predicate.eq(user_id)))
         .var_as("memory", g().add_n(label, {
             "name": memory_text, "confidence": 0.9, "importance": importance,
             "created_at": now, "updated_at": now, "last_accessed": now, "retrieval_count": 0
         }))
         .var_as("edge", g().add_e("HAS_MEMORY").from_var("user").to_var("memory"))
         .ret("memory")
        )
    return helix_client.query(q)

def add_user_skill(user_id: str, skill_name: str):
    q = (write_batch().var_as("user", g().v("User").has("user_id", Predicate.eq(user_id))).var_as("skill", g().add_n("Skill", {"name": skill_name})).var_as("edge", g().add_e("HAS_SKILL").from_var("user").to_var("skill")).ret("skill"))
    return helix_client.query(q)

def add_user_project(user_id: str, project_name: str):
    q = (write_batch().var_as("user", g().v("User").has("user_id", Predicate.eq(user_id))).var_as("project", g().add_n("Project", {"name": project_name})).var_as("edge", g().add_e("WORKED_ON").from_var("user").to_var("project")).ret("project"))
    return helix_client.query(q)

def add_user_preference(user_id: str, tool_name: str):
    q = (write_batch().var_as("user", g().v("User").has("user_id", Predicate.eq(user_id))).var_as("tool", g().add_n("Tool", {"name": tool_name})).var_as("edge", g().add_e("PREFERS").from_var("user").to_var("tool")).ret("tool"))
    return helix_client.query(q)

def store_conversation(user_id: str, timestamp: str, summary: str, embedding: list[float]):
    q = (write_batch().var_as("user", g().v("User").has("user_id", Predicate.eq(user_id))).var_as("conv", g().add_n("Conversation", {"timestamp": timestamp, "summary": summary, "embedding": embedding})).var_as("edge", g().add_e("PARTICIPATED_IN").from_var("user").to_var("conv")).ret("conv"))
    return helix_client.query(q)

def search_conversations(embedding: list[float], limit: int = 5):
    q = (read_batch().var_as("results", g().v("Conversation").nearest("embedding", embedding, limit)).ret("results"))
    return helix_client.query(q)

def get_user_graph(user_id: str):
    q = (read_batch().var_as("user", g().v("User").has("user_id", Predicate.eq(user_id)))
         .var_as("skills", g().var("user").out("HAS_SKILL"))
         .var_as("projects", g().var("user").out("WORKED_ON"))
         .var_as("preferences", g().var("user").out("PREFERS"))
         .var_as("memories", g().var("user").out("HAS_MEMORY"))
         .ret({"user": "user", "skills": "skills", "projects": "projects", "preferences": "preferences", "memories": "memories"})
         )
    res = helix_client.query(q)
    return res.data if res.data else {}

def create_incident(title: str, root_cause: str, resolution: str, lesson_learned: str):
    now = datetime.utcnow().isoformat()
    q = (write_batch()
         .var_as("incident", g().add_n("Incident", {"title": title, "created_at": now}))
         .var_as("rc", g().add_n("RootCause", {"name": root_cause}))
         .var_as("res", g().add_n("Resolution", {"name": resolution}))
         .var_as("ll", g().add_n("LessonLearned", {"name": lesson_learned}))
         .var_as("e1", g().add_e("CAUSED_BY").from_var("incident").to_var("rc"))
         .var_as("e2", g().add_e("FIXED_BY").from_var("incident").to_var("res"))
         .var_as("e3", g().add_e("RESULTED_IN").from_var("incident").to_var("ll"))
         .ret("incident")
        )
    return helix_client.query(q)

def get_incidents():
    q = (read_batch().var_as("incidents", g().v("Incident")).ret("incidents"))
    res = helix_client.query(q)
    return res.data.get("incidents", []) if res.data else []
