# CreatorIQ FastAPI Backend Foundation

This is the backend service foundation for CreatorIQ, built using FastAPI, Pydantic, and SQLAlchemy with SQLite.

## 📁 Directory Structure

```text
backend/
├── app/
│   ├── api/          # Endpoints (health, title, thumbnail, vision)
│   ├── core/         # Settings, Database setup, Security helpers
│   ├── models/       # SQLAlchemy database models
│   ├── schemas/      # Pydantic schemas for request/response validation
│   ├── services/     # Business logic layer
│   ├── routers/      # Router initializations
│   ├── utils/        # File, image, and video utilities
│   ├── uploads/      # Media storage (videos, images, faces, outputs)
│   ├── static/       # Static assets
│   └── main.py       # FastAPI app entry point & router registration
├── requirements.txt  # Project Python dependencies
├── .env.example      # Environment variable template
└── README.md
```

## 🚀 Getting Started

1. **Install Dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

2. **Run Dev Server**:
   ```bash
   uvicorn app.main:app --reload
   ```

3. **Access Interactive Documentation**:
   - **Swagger UI**: [http://localhost:8000/docs](http://localhost:8000/docs)
   - **ReDoc**: [http://localhost:8000/redoc](http://localhost:8000/redoc)

## 📡 API Endpoints

- `GET /api/health` - Service health status
- `POST /api/title/analyze` - Title analysis & recommendations
- `POST /api/thumbnail/generate` - Thumbnail generation
- `POST /api/vision/analyze` - Image vision analysis
