"""
AyéWò FastAPI Application
Main application entry point
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import HTMLResponse
import os

from .core.config import settings
from .api.routes import router

# Create FastAPI application
app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description=settings.DESCRIPTION,
    openapi_url=f"{settings.API_V1_STR}/openapi.json"
)

# Set up CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.BACKEND_CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API routes
app.include_router(router, prefix=settings.API_V1_STR)

# Serve static files (outputs)
if os.path.exists(settings.OUTPUT_DIR):
    app.mount("/outputs", StaticFiles(directory=settings.OUTPUT_DIR), name="outputs")

# Root endpoint
@app.get("/", response_class=HTMLResponse)
async def root():
    """Root endpoint with basic information"""
    return """
    <!DOCTYPE html>
    <html>
    <head>
        <title>AyéWò - Satellite Change Detection</title>
        <style>
            body { font-family: Arial, sans-serif; margin: 40px; }
            .container { max-width: 800px; }
            .header { color: #2c5aa0; }
            .endpoint { background: #f5f5f5; padding: 10px; margin: 10px 0; border-radius: 5px; }
            .code { font-family: monospace; background: #eee; padding: 2px 4px; }
        </style>
    </head>
    <body>
        <div class="container">
            <h1 class="header">🛰️ AyéWò - Satellite Change Detection API</h1>
            <p><strong>Version:</strong> """ + settings.VERSION + """</p>
            <p><strong>Description:</strong> """ + settings.DESCRIPTION + """</p>
            
            <h2>Available Endpoints:</h2>
            
            <div class="endpoint">
                <strong>GET /api/v1/</strong> - API information
            </div>
            
            <div class="endpoint">
                <strong>GET /api/v1/health</strong> - Health check
            </div>
            
            <div class="endpoint">
                <strong>POST /api/v1/detect-changes</strong> - Run change detection analysis
            </div>
            
            <div class="endpoint">
                <strong>GET /api/v1/search-imagery</strong> - Search for satellite imagery
            </div>
            
            <div class="endpoint">
                <strong>GET /api/v1/results</strong> - List all results
            </div>
            
            <div class="endpoint">
                <strong>GET /api/v1/aoi/default</strong> - Get default AOI (Abuja)
            </div>
            
            <h2>Documentation:</h2>
            <p>Visit <a href="/docs">/docs</a> for interactive API documentation</p>
            <p>Visit <a href="/redoc">/redoc</a> for alternative documentation</p>
            
            <h2>Quick Start:</h2>
            <p>Run change detection with default settings:</p>
            <div class="code">
                curl -X POST "http://localhost:8000/api/v1/detect-changes"
            </div>
        </div>
    </body>
    </html>
    """

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)