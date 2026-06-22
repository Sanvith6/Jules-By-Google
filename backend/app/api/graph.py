from fastapi import APIRouter, HTTPException
from backend.app.models.schemas import GraphResponse, UserProfile
from backend.app.db.helix import get_user_graph, get_user, create_user

router = APIRouter()

@router.get("/user/{user_id}", response_model=UserProfile)
async def get_user_profile(user_id: str):
    user = get_user(user_id)
    if not user:
        create_user(user_id, "Demo User", "demo@example.com", "DevOps Engineer")
        user = get_user(user_id)

    graph_data = get_user_graph(user_id)

    return UserProfile(
        user_id=user_id,
        name=user.get("name", "Unknown"),
        email=user.get("email", ""),
        role=user.get("role", "Engineer"),
        skills=[s.get("name", "") for s in graph_data.get("skills", []) if isinstance(s, dict)],
        projects=[p.get("name", "") for p in graph_data.get("projects", []) if isinstance(p, dict)],
        preferences=[p.get("name", "") for p in graph_data.get("preferences", []) if isinstance(p, dict)]
    )

@router.get("/{user_id}/visualize", response_model=GraphResponse)
async def visualize_graph(user_id: str):
    try:
        user = get_user(user_id)
        if not user:
            raise HTTPException(status_code=404, detail="User not found")

        graph_data = get_user_graph(user_id)

        nodes = []
        edges = []

        nodes.append({"id": user_id, "label": user.get("name", "User"), "type": "User"})

        for idx, skill in enumerate(graph_data.get("skills", [])):
            if isinstance(skill, dict):
                skill_id = f"skill_{idx}"
                nodes.append({"id": skill_id, "label": skill.get("name", ""), "type": "Skill"})
                edges.append({"source": user_id, "target": skill_id, "label": "HAS_SKILL"})

        for idx, project in enumerate(graph_data.get("projects", [])):
            if isinstance(project, dict):
                proj_id = f"proj_{idx}"
                nodes.append({"id": proj_id, "label": project.get("name", ""), "type": "Project"})
                edges.append({"source": user_id, "target": proj_id, "label": "WORKED_ON"})

        for idx, pref in enumerate(graph_data.get("preferences", [])):
            if isinstance(pref, dict):
                pref_id = f"pref_{idx}"
                nodes.append({"id": pref_id, "label": pref.get("name", ""), "type": "Tool"})
                edges.append({"source": user_id, "target": pref_id, "label": "PREFERS"})

        for idx, memory in enumerate(graph_data.get("memories", [])):
            if isinstance(memory, dict):
                mem_id = f"mem_{idx}"
                importance = memory.get("importance", 5)
                nodes.append({"id": mem_id, "label": memory.get("name", ""), "type": "Memory", "data": {"importance": importance}})
                edges.append({"source": user_id, "target": mem_id, "label": "HAS_MEMORY"})

        return GraphResponse(nodes=nodes, edges=edges)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
