from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from backend.app.services.agents import RetrievalAgent, RecommendationAgent

router = APIRouter()

class RecommendRequest(BaseModel):
    user_id: str

class RecommendResponse(BaseModel):
    recommendations: str

@router.post("/", response_model=RecommendResponse)
async def get_recommendations(request: RecommendRequest):
    try:
        context_data = RetrievalAgent.build_context(request.user_id, "What should I learn next?")
        recommendations = RecommendationAgent.generate_recommendations(request.user_id, context_data)

        return RecommendResponse(recommendations=recommendations)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
