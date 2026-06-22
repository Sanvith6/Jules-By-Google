from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any

class ChatMessage(BaseModel):
    role: str # 'user' or 'assistant'
    content: str

class ChatRequest(BaseModel):
    user_id: str
    message: str
    context: Optional[List[ChatMessage]] = Field(default_factory=list)

class ChatResponse(BaseModel):
    response: str
    reasoning: Optional[str] = None
    extracted_memories: Optional[List[str]] = None

class UserProfile(BaseModel):
    user_id: str
    name: str
    email: str
    role: str
    skills: List[str] = Field(default_factory=list)
    projects: List[str] = Field(default_factory=list)
    preferences: List[str] = Field(default_factory=list)

class SearchRequest(BaseModel):
    user_id: str
    query: str

class SearchResponse(BaseModel):
    results: List[Dict[str, Any]]

class GraphResponse(BaseModel):
    nodes: List[Dict[str, Any]]
    edges: List[Dict[str, Any]]
