# Quick Start Guide

## Prerequisites

- Node.js 18+
- Docker & Docker Compose
- OpenAI API Key
- MongoDB (local or Atlas)

## 1. Local Development

### Setup Environment
```bash
cp .env.example .env
# Edit .env and add your OpenAI API key
```

### Backend Setup
```bash
cd backend
npm install
npm start
# Backend runs on http://localhost:4000
```

### Frontend Setup (in a new terminal)
```bash
cd frontend
npm install
npm run dev
# Frontend runs on http://localhost:5173
```

### Test the API
```bash
curl -X POST http://localhost:4000/api/ask \
  -H "Content-Type: application/json" \
  -d '{"prompt":"How do I manage social media anxiety?"}'
```

## 2. Docker Local Development

```bash
# Build and run full stack
docker-compose up

# Backend: http://localhost:4000
# Frontend: http://localhost:5173
# MongoDB: localhost:27017
```

## 3. Cloud Deployment

### AWS ECS
```bash
bash deploy-aws.sh
# Follow the prompts and next-steps output
```

### Azure Container Instances
```bash
bash deploy-azure.sh
```

### General Docker Hub Deployment
```bash
# Build
docker build -t yourusername/ai-wellness-backend:latest ./backend

# Push
docker push yourusername/ai-wellness-backend:latest

# Deploy to any VPS/server
docker pull yourusername/ai-wellness-backend:latest
docker run -p 4000:4000 \
  -e OPENAI_API_KEY="..." \
  -e MONGODB_URI="..." \
  yourusername/ai-wellness-backend:latest
```

## Environment Variables

Required:
- `OPENAI_API_KEY` - Your OpenAI API key
- `MONGODB_URI` - MongoDB connection string (default: mongodb://localhost:27017/social-wellness)
- `PORT` - Backend port (default: 4000)

## API Endpoints

### POST /api/ask
Request wellness guidance for a prompt.

**Request:**
```json
{
  "prompt": "How do I deal with social media FOMO?"
}
```

**Response:**
```json
{
  "prompt": "How do I deal with social media FOMO?",
  "response": "FOMO (fear of missing out) is common... [wellness guidance]"
}
```

### GET /api/relevant?query=...
Find similar past prompts using semantic search.

**Query:**
```
GET /api/relevant?query=social%20media%20anxiety
```

**Response:**
```json
{
  "query": "social media anxiety",
  "recommendations": [
    {
      "prompt": "How do I manage social media anxiety?",
      "response": "...",
      "score": 0.92
    }
  ]
}
```

### GET /api/health
Health check endpoint.

**Response:**
```json
{
  "status": "ok",
  "service": "AI Wellness Agent backend"
}
```

## Troubleshooting

### "Cannot find module 'openai'"
```bash
cd backend
npm install
```

### "MongoDB connection refused"
Ensure MongoDB is running:
```bash
docker run -d -p 27017:27017 mongo:latest
```

Or update `MONGODB_URI` to your Atlas cluster.

### "OPENAI_API_KEY is not defined"
Add to `.env`:
```
OPENAI_API_KEY=sk-...
```

### Frontend not connecting to backend
Check `vite.config.js` proxy setting points to `http://localhost:4000`

## Next Steps

1. Customize the wellness guidance prompt in `backend/server.js`
2. Add authentication to the API
3. Implement user profiles and session management
4. Deploy to your chosen cloud platform
5. Set up monitoring and logging (CloudWatch, Application Insights, etc.)
