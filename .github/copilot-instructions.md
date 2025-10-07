# AyéWò - Satellite Change Detection System

This is an open-source automated satellite change detection system for Nigeria that monitors areas of interest and detects land-surface changes.

## Project Structure
- Backend: Python FastAPI with satellite processing (rasterio, numpy, geopandas, planetary-computer)
- Frontend: React with Tailwind CSS and Leaflet for interactive maps
- Data: Sentinel-2 imagery via Microsoft Planetary Computer STAC API
- Deployment: Docker containerization

## Development Focus
- MVP: Simple change detection pipeline for Abuja AOI
- Change detection using NDVI or RGB differencing
- Before/after comparison interface with change mask overlay
- Open-source dependencies only
- Human-centric, transparent interface

## Progress Tracking
- [x] Project requirements clarified
- [x] Initial project structure created
- [x] Backend API implementation
- [x] Frontend React application  
- [x] Docker configuration
- [x] Change detection pipeline
- [x] Testing and deployment setup
- [x] Complete MVP delivered

## Quick Start
```bash
# Start with Docker Compose
docker-compose up --build

# Or test the pipeline directly
cd backend && python test_pipeline.py

# Access at:
# Frontend: http://localhost:3000
# Backend: http://localhost:8000
# API Docs: http://localhost:8000/docs
```