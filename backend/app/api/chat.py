from fastapi import APIRouter, HTTPException
from backend.app.models.schemas import ChatRequest, ChatResponse
from backend.app.services.agents import (
    MemoryAgent, RetrievalAgent, ReasoningAgent, RecommendationAgent, ResponseAgent
)
from prometheus_client import Summary, Counter

router = APIRouter()

CHAT_LATENCY = Summary('chat_processing_seconds', 'Time spent processing chat request')
CHAT_REQUESTS = Counter('chat_requests_total', 'Total chat requests')

@router.post("/", response_model=ChatResponse)
@CHAT_LATENCY.time()
async def chat_endpoint(request: ChatRequest):
    CHAT_REQUESTS.inc()
    try:
        extracted_memories = MemoryAgent.process_and_store_message(request.user_id, request.message)
        context_data = RetrievalAgent.build_context(request.user_id, request.message)
        context_string = RetrievalAgent.format_context_string(context_data)
        intent = ReasoningAgent.analyze(request.message, context_data)

        history = [{"role": msg.role, "content": msg.content} for msg in request.context] if request.context else []

        if intent == "RECOMMEND":
            response_text = RecommendationAgent.generate_recommendations(request.user_id, context_data)
            reasoning = "Recommendation Agent triggered based on intent."
        else:
            response_text, reasoning = ResponseAgent.generate_response(request.message, context_string, history)

        return ChatResponse(
            response=response_text,
            reasoning=reasoning,
            extracted_memories=extracted_memories
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
