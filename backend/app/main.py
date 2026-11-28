from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.database.connection import init_db
from app.api import auth, organizations, servers, monitoring, loadbalancer, predictions

app = FastAPI(
    title="CloudPilot AI",
    description="Intelligent Cloud Load Balancing & Auto-Scaling Platform API",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# CORS — allow React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register all routers
app.include_router(auth.router, prefix="/api")
app.include_router(organizations.router, prefix="/api")
app.include_router(servers.router, prefix="/api")
app.include_router(monitoring.router, prefix="/api")
app.include_router(loadbalancer.router, prefix="/api")
app.include_router(predictions.router, prefix="/api")


@app.on_event("startup")
async def startup():
    await init_db()
    print("✅ CloudPilot AI backend started — DB tables created")


@app.get("/")
async def root():
    return {
        "app": "CloudPilot AI",
        "version": "1.0.0",
        "status": "running",
        "docs": "/docs",
    }


@app.get("/health")
@app.get("/api/health")
async def health():
    return {"status": "healthy", "service": "cloudpilot-ai"}
