# DevOps AI Copilot with HelixDB

A production-ready AI-powered DevOps Copilot that remembers users, projects, skills, preferences, infrastructure, incidents, and conversations over time. It leverages **HelixDB** as the primary memory layer to combine Knowledge Graph, Vector Search, and Long-Term Memory.

The assistant becomes smarter as users interact with it, creating a deep contextual understanding of their ecosystem.

---

## 📋 Project Overview

### Problem Statement
DevOps engineers juggle immense context—tools, architectural decisions, past incident root causes, and interconnected skills. Traditional chat interfaces drop this context between sessions, requiring engineers to constantly re-explain their infrastructure.

### Solution Architecture
The DevOps AI Copilot uses a sophisticated Multi-Agent pipeline to extract entities from user conversations and store them durably in HelixDB—a unified Graph-Vector database. When you ask a question, the copilot queries past interactions and your knowledge graph subgraph to generate highly personalized recommendations and answers via OpenRouter LLMs.

### Technology Stack
* **Frontend:** Next.js, Tailwind CSS, ShadCN UI, ReactFlow
* **Backend:** FastAPI, Python, Pydantic
* **LLM:** OpenRouter (Cohere, OpenAI Fallbacks)
* **Memory & Storage:** HelixDB (Graph + Vector Native)
* **Observability:** Prometheus, Grafana
* **Deployment:** Docker Compose, Kubernetes, Helm

---

## 🌟 Key Features

* **Conversational Graph RAG:** Chat naturally while the AI builds a knowledge graph of your skills, tools, and projects.
* **Semantic Memory Search:** Use natural language to query past conversations, architectural decisions, and tracked skills.
* **Multi-Agent Architecture:** A modular pipeline containing Memory, Retrieval, Reasoning, Recommendation, and Response agents.
* **Memory Scoring & Ranking:** Memories are tagged with confidence and importance metrics, tracked over their lifecycle.
* **AI Recommendation Engine:** Get personalized tool and learning suggestions based on your graph context.
* **Incident Knowledge Base:** Log post-mortem data (Root Cause, Resolution) so the Copilot can recall fixes during future outages.
* **Observability:** Built-in Prometheus metrics and a Grafana dashboard template for tracking API latency, request rates, and LLM throughput.

---

## 🏛️ Architecture Documentation

### System Architecture
```text
[ Frontend (Next.js, Tailwind, ReactFlow) ]
                   │
                   ▼  REST API
[         FastAPI Backend (Python)        ]
                   │
           [ Multi-Agent Layer ]
                   │
       ┌───────────┴───────────┐
       ▼                       ▼
[ HelixDB + Vector Search ]  [ OpenRouter LLM ]
```

### Agent Workflow
```text
User Query
    ↓
Retrieval Agent (Fetches graph topology & similar embeddings)
    ↓
Memory Agent (Extracts intent, scores confidence & importance)
    ↓
Reasoning Agent (Determines semantic path)
    ↓
Recommendation Agent (If User requests advice)
    ↓
Response Agent (Generates finalized answer)
```

### Memory Lifecycle
```text
User Message
    ↓
Memory Extraction (LLM identifies Skill/Project/Tool)
    ↓
Graph Update (Nodes created, edges linked in HelixDB)
    ↓
Embedding Generation (Semantic representation via OpenRouter)
    ↓
Memory Ranking (Assignment of confidence & importance)
    ↓
Storage (Persisted to volume)
```

### Graph + Vector Retrieval Flow
```text
Question
    ↓
Vector Search (Find n-nearest Conversation clusters)
    ↓
Graph Traversal (Extract connected dependencies: PREFERS, WORKED_ON)
    ↓
Context Builder (Stringify sub-graph to textual context)
    ↓
LLM Response (Agent formulates personalized reply)
```

---

## 🗄️ Knowledge Graph Schema (HelixDB)

**Nodes:**
* `User` (id, name, role)
* `Skill` (name)
* `Project` (name)
* `Tool` (name)
* `Memory` (confidence, importance, created_at, updated_at, last_accessed, retrieval_count)
* `Conversation` (summary, timestamp, embedding)
* `Incident`, `RootCause`, `Resolution`, `LessonLearned`

**Relationships:**
* `User` → `HAS_SKILL` → `Skill`
* `User` → `WORKED_ON` → `Project`
* `User` → `PREFERS` → `Tool`
* `User` → `HAS_MEMORY` → `Memory`
* `User` → `PARTICIPATED_IN` → `Conversation`
* `Incident` → `CAUSED_BY` → `RootCause`
* `Incident` → `FIXED_BY` → `Resolution`
* `Incident` → `RESULTED_IN` → `LessonLearned`

---

## 🚀 Local Docker Deployment

### Prerequisites
* Docker
* Docker Compose

### Environment Setup
1. Copy the `.env.example` file to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Open `.env` and configure your API keys (specifically `OPENROUTER_API_KEY`).

**Environment Variables Reference:**
* `LLM_PROVIDER`: The primary LLM provider (Default: `openrouter`).
* `OPENROUTER_API_KEY`: Your OpenRouter authentication key.
* `OPENROUTER_MODEL`: Model name (Default: `cohere/north-mini-code:free`).
* `HELIX_URL`: The HelixDB endpoint connection target.
* `NEXT_PUBLIC_API_URL`: Next.js public endpoint variable targeting the backend.

### Docker Compose Commands
```bash
# Build and Start the full stack (detached)
docker compose up -d

# Check running processes and health checks
docker compose ps

# View backend logs
docker compose logs backend -f

# Spin down gracefully
docker compose down
```

### Local Demo URLs
* **Frontend UI:** [http://localhost:3000](http://localhost:3000)
* **Backend API (Swagger Docs):** [http://localhost:8000/docs](http://localhost:8000/docs)
* **Prometheus:** [http://localhost:9090](http://localhost:9090)
* **Grafana Dashboard:** [http://localhost:3001](http://localhost:3001) *(Default Login: admin / admin)*

### Storage Volumes
Docker creates persistent volumes to ensure your data survives container restarts:
* `helixdb-data`: Stores your Knowledge Graph, Memories, and Embeddings.
* `prometheus-data`: Stores scraped metrics and time series data.
* `grafana-storage`: Persists custom dashboards and configuration.

### Troubleshooting & Reset Instructions
* **Port Conflicts:** Ensure `3000`, `8000`, `6969`, `9090`, and `3001` are free before starting.
* **Environment Resets:** If you encounter database corruption or wish to wipe all graph and memory data clean, spin down destroying volumes:
  ```bash
  docker compose down -v
  ```

---

## ☸️ Kubernetes & Helm Deployment

For production distributed clusters, a Helm chart is provided.

1. Navigate to the charts directory.
2. Ensure your `helm/devops-copilot/values.yaml` is updated with your production secrets.
3. Install the chart:
   ```bash
   helm install copilot ./helm/devops-copilot
   ```
4. Access via your cluster's Ingress / LoadBalancer definitions mapping to port 3000.

---

## 📖 API Documentation

The backend exposes a fully interactive Swagger UI at `/docs`. Core endpoints include:

* `POST /api/chat/` - Submits a chat message, extracts memories, and triggers the LLM Multi-Agent pipeline.
* `GET /api/graph/{user_id}/visualize` - Exports graph topology mapped directly for ReactFlow visualization.
* `POST /api/search/` - Semantic natural language search across encoded conversation memory.
* `POST /api/recommend/` - Trigger the AI Recommendation Agent using the user's isolated graph profile context.
* `POST /api/incidents/` - Add a new post-mortem incident directly to the Knowledge Graph.

---

## 📸 Screenshots & Assets
*Placeholder for generated portfolio assets detailing:*
1. **Dashboard**
2. **Interactive Memory Chat**
3. **Graph Node Visualization**
4. **Memory Timeline Tracking**
5. **AI Recommendation Pipeline Output**

---

## 🗺️ Future Roadmap

* **RBAC & Multi-Tenant Orgs:** Expand the graph schema to isolate memory contexts by organization or team namespaces.
* **Agent Orchestration:** Allow the Reasoning Agent to execute CI/CD bash commands securely in a sandbox based on conversational queries.
* **Enterprise Integrations:** Sync incident data automatically from external ticket providers (Jira, PagerDuty).
* **Automated Memory Decay:** Implement scheduled background jobs to incrementally reduce the `importance` score of older, untouched Memory nodes over time.

---
*Created by Jules AI*
