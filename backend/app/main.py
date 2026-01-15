"""FastAPI main application."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .api.routes_data import router as data_router
from .api.routes_transition import router as transition_router
from .api.routes_hyperplane import router as hyperplane_router

app = FastAPI(
    title="Transition Matrix API",
    description="Backend API for Transition Matrix Web Application",
    version="0.1.0"
)

# CORS middleware for frontend access
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(data_router, prefix="/api")
app.include_router(transition_router, prefix="/api")
app.include_router(hyperplane_router, prefix="/api")


@app.get("/")
def root():
    """Root endpoint with API info."""
    return {
        "name": "Transition Matrix API",
        "version": "0.1.0",
        "docs": "/docs"
    }


@app.get("/health")
def health():
    """Health check endpoint."""
    return {"status": "ok"}
