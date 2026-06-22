from fastapi import APIRouter, HTTPException
from backend.app.models.schemas import SearchRequest, SearchResponse
from backend.app.services.llm import llm_service
from backend.app.db.helix import search_conversations

router = APIRouter()

@router.post("/", response_model=SearchResponse)
async def semantic_search(request: SearchRequest):
    try:
        query_embedding = llm_service.generate_embedding(request.query)
        similar_convs = search_conversations(query_embedding, limit=5)

        results = []
        if similar_convs and similar_convs.data and "results" in similar_convs.data:
            convs = similar_convs.data["results"]
            if convs:
                for c in convs:
                    if isinstance(c, dict):
                        results.append({
                            "type": "conversation",
                            "summary": c.get('summary', ''),
                            "timestamp": c.get('timestamp', '')
                        })

        return SearchResponse(results=results)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
