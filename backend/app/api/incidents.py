from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from backend.app.db.helix import create_incident, get_incidents

router = APIRouter()

class IncidentRequest(BaseModel):
    title: str
    root_cause: str
    resolution: str
    lesson_learned: str

class IncidentResponse(BaseModel):
    id: str
    title: str
    created_at: str

@router.post("/", response_model=IncidentResponse)
async def report_incident(request: IncidentRequest):
    try:
        res = create_incident(request.title, request.root_cause, request.resolution, request.lesson_learned)

        if res and res.data and "incident" in res.data:
            inc = res.data["incident"]
            return IncidentResponse(
                id=inc.get("id", ""),
                title=inc.get("title", ""),
                created_at=inc.get("created_at", "")
            )
        raise HTTPException(status_code=500, detail="Failed to create incident graph")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/")
async def list_incidents():
    try:
        incidents = get_incidents()
        return {"incidents": incidents}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
