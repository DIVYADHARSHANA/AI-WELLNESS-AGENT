# Architecture and Use Case Diagram

## High-Level Use Case Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                      User Interaction Layer                     │
├─────────────────────────────────────────────────────────────────┤
│  1. User opens React Frontend                                   │
│  2. User enters social media wellness prompt                    │
│  3. Frontend sends POST request to /api/ask                     │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────────┐
│                  Backend API Layer (Express)                    │
├─────────────────────────────────────────────────────────────────┤
│  - Receives prompt                                              │
│  - Applies Prompt Engineering (system role, context)           │
│  - Calls OpenAI LLM API (gpt-4o-mini)                          │
│  - Receives wellness guidance response                          │
│  - Creates embedding using text-embedding-3-large             │
│  - Stores prompt, response, embedding in MongoDB              │
│  - Returns response to frontend                                │
└────────────────────────┬────────────────────────────────────────┘
                         │
        ┌────────────────┼────────────────┐
        ▼                ▼                ▼
   ┌────────────┐  ┌────────────┐  ┌────────────┐
   │   OpenAI   │  │ OpenAI     │  │  MongoDB   │
   │  gpt-4o-mi │  │  Embedding │  │ Vector DB  │
   │   API      │  │  API       │  │  Collection│
   └────────────┘  └────────────┘  └────────────┘

```

## Detailed System Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                         FRONTEND LAYER                              │
├─────────────────────────────────────────────────────────────────────┤
│  React + Vite Application                                           │
│  - User Interface (textarea for prompt input)                       │
│  - Form submission handler                                          │
│  - Response display component                                       │
│  - Error handling                                                   │
│  Port: 5173                                                         │
└────────────────────────┬────────────────────────────────────────────┘
                         │
                  HTTP/JSON Exchange
                         │
┌────────────────────────▼────────────────────────────────────────────┐
│                      BACKEND API LAYER                              │
├─────────────────────────────────────────────────────────────────────┤
│  Express.js Server (Node.js)                                        │
│  Port: 4000                                                         │
│                                                                      │
│  Routes:                                                            │
│  - GET /api/health          (health check)                         │
│  - POST /api/ask            (wellness query)                       │
│  - GET /api/relevant        (vector similarity search)             │
│                                                                      │
│  Prompt Engineering Pipeline:                                       │
│  1. Extract user prompt                                            │
│  2. Wrap with system context ("supportive wellness advisor")      │
│  3. Enhance with guidance keywords                                │
│  4. Send to OpenAI for generation                                 │
│                                                                      │
└────────┬──────────────────┬──────────────────┬───────────────────┘
         │                  │                  │
    API Call           Vector Create      Data Persist
         │                  │                  │
         ▼                  ▼                  ▼
    ┌─────────┐       ┌──────────┐      ┌───────────┐
    │ OpenAI  │       │ OpenAI   │      │ MongoDB   │
    │ LLM API │       │ Embedding│      │ Database  │
    │         │       │ API      │      │           │
    │         │       │          │      │ Collection│
    │Response │       │ Vector   │      │ ChatHist  │
    │Generation│      │ Embedding│      │ - prompt  │
    │         │       │          │      │ - response│
    └─────────┘       └──────────┘      │ - embedding│
                                        │ - timestamp│
                                        └───────────┘

```

## Technology Stack

| Layer      | Technology               | Purpose                          |
|------------|--------------------------|----------------------------------|
| Frontend   | React 18 + Vite          | User interface                   |
| Backend    | Express.js (Node.js)     | REST API, prompt engineering     |
| LLM        | OpenAI (gpt-4o-mini)     | Response generation              |
| Embeddings | OpenAI (text-embedding)  | Semantic search vectors          |
| Database   | MongoDB                  | Chat history and vectors         |
| Container  | Docker + Docker Compose  | Deployment orchestration         |
| Cloud      | AWS/Azure/Docker Hub     | Container registry & hosting     |

## Prompt Engineering Strategy

### System Role Definition
```
"You are an empathetic social media wellness assistant. 
Answer briefly with actionable awareness tips, emotional 
resilience guidance, and safe self-care suggestions."
```

### User Prompt Enhancement
```
"Prompt engineering notes: maintain supportive tone, 
validate feelings, provide awareness steps, and suggest 
next actions. User request: [USER_INPUT]"
```

This two-layer approach ensures:
- Clear role boundaries
- Consistent tone (empathetic, safe)
- Actionable, specific guidance
- Validated emotional context

## Vector Database & Semantic Search

The system uses OpenAI embeddings to:
1. Convert each prompt to a 3072-dimensional embedding
2. Store embeddings alongside chat history in MongoDB
3. Calculate cosine similarity between queries
4. Return top 5 similar past prompts and responses

Benefits:
- Find similar wellness concerns without keyword matching
- Provide contextual awareness suggestions
- Build knowledge base of supported questions

## Deployment Strategy

### Local Development
```bash
docker-compose up
```

### Cloud Deployment Options

1. **AWS ECS**
   - Push image to ECR
   - Create ECS cluster and task definitions
   - Set environment variables in ECS

2. **Azure Container Instances**
   - Push to Azure Container Registry
   - Deploy via Azure CLI

3. **Docker Hub + VPS**
   - Push image to Docker Hub
   - SSH to VPS and run: `docker pull && docker run`

All approaches maintain:
- Same Docker image
- Environment variable configuration
- Port mapping (4000, 5173)
- MongoDB connection string via env var

## Data Flow Summary

User Query → Frontend → Backend → LLM API → Embedding API → MongoDB → Response → Frontend Display

Each step is independent, allowing for:
- Asynchronous error handling
- Rate limiting on external APIs
- Graceful degradation
- Audit trail in MongoDB
