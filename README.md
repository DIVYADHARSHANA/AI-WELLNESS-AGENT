# AI Social Media Wellness & Awareness Agent

This project demonstrates a wellness-focused AI agent for social media awareness, including prompt engineering, LLM API integration, a vector-support database, web backend, frontend, and container deployment.

## Project Components

- **Backend**: Node.js + Express + MongoDB
- **LLM API**: OpenAI `gpt-4o-mini` for answer generation and `text-embedding-3-large` for semantic search
- **Database**: MongoDB stores prompts, responses, embeddings, and daily wellness logs
- **Frontend**: React + Vite user interface
- **Deployment**: Docker Compose for local container-based development

## Use Case Overview

The user enters a social media wellness question in the frontend.
The frontend sends the request to the backend API.
The backend uses prompt engineering to craft the request for the OpenAI LLM.
The LLM returns a supportive wellness answer.
The backend also stores the prompt and its embedding in MongoDB.
Users can query similar past prompts for awareness guidance and save daily wellness logs.

## Architecture

- **Frontend**: React app at `/frontend`
- **Backend**: Express server at `/backend`
- **Database**: MongoDB collections for `ChatHistory` and `DailyLog`
- **Cloud deployment**: Docker and any container host (AWS ECS, Azure Container Instances, etc.)

## Prompt Engineering Principles Used

- Define a supportive system role
- Enhance user prompt with guidance terms like `supportive tone`, `validate feelings`, and `awareness steps`
- Keep responses actionable and safe
- Separate input transformation from model call

## Setup

1. Create `.env` files from the examples:
   - `backend/.env.example` → `backend/.env`
   - `frontend/.env.example` → `frontend/.env`
2. Install backend dependencies:
   - `cd backend`
   - `npm install`
3. Install frontend dependencies:
   - `cd ../frontend`
   - `npm install`
4. Start backend:
   - `npm run dev`
5. Start frontend:
   - `npm run dev`

## Docker Compose

Run the full stack locally:

```bash
docker compose up --build
```

This starts:
- MongoDB on port 27017
- Backend on port 4000
- Frontend on port 5173

## API Overview

- `GET /api/health` - Health check
- `POST /api/ask` - Generate wellness guidance
- `GET /api/relevant` - Retrieve similar prompt recommendations
- `GET /api/logs` - List daily logs
- `POST /api/logs` - Create a daily log
- `GET /api/logs/:id` - Get one daily log
- `PUT /api/logs/:id` - Update a daily log
- `DELETE /api/logs/:id` - Delete a daily log

## Files

- `/backend/server.js`
- `/backend/models/DailyLog.js`
- `/backend/routes/logs.js`
- `/backend/utils/openaiHelper.js`
- `/backend/utils/vectorSearch.js`
- `/frontend/src/App.jsx`
- `/frontend/vite.config.js`
