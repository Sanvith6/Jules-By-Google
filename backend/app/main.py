from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from prometheus_fastapi_instrumentator import Instrumentator
from backend.app.db.helix import init_schema
from backend.app.api import chat, graph, search, recommend, incidents

app = FastAPI(
    title="DevOps Copilot API",
    description="API for DevOps AI Copilot using HelixDB & OpenRouter",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def startup_event():
    init_schema()

Instrumentator().instrument(app).expose(app)

app.include_router(chat.router, prefix="/api/chat", tags=["chat"])
app.include_router(graph.router, prefix="/api/graph", tags=["graph"])
app.include_router(search.router, prefix="/api/search", tags=["search"])
app.include_router(recommend.router, prefix="/api/recommend", tags=["recommend"])
app.include_router(incidents.router, prefix="/api/incidents", tags=["incidents"])

@app.get("/")
def read_root():
    return {"message": "Welcome to DevOps Copilot API"}
