"""
AyéWò API Routes
FastAPI routes for satellite change detection
"""

from fastapi import APIRouter, HTTPException, BackgroundTasks
from typing import List, Dict, Optional
from datetime import datetime, timedelta
import os
import json

from ..services.satellite_service import run_change_detection_pipeline, SatelliteProcessor
from ..core.config import settings

router = APIRouter()


@router.get("/")
async def root():
    """API root endpoint"""
    return {
        "message": "AyéWò - Satellite Change Detection API",
        "version": settings.VERSION,
        "description": settings.DESCRIPTION
    }


@router.get("/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy", "timestamp": datetime.now().isoformat()}


@router.post("/detect-changes")
async def detect_changes(
    aoi_bounds: Optional[List[float]] = None,
    aoi_name: Optional[str] = None,
    before_date: Optional[str] = None,
    after_date: Optional[str] = None,
    background_tasks: BackgroundTasks = None
):
    """
    Run change detection analysis
    
    Args:
        aoi_bounds: [minx, miny, maxx, maxy] coordinates
        aoi_name: Name for the area of interest
        before_date: Start date (YYYY-MM-DD)
        after_date: End date (YYYY-MM-DD)
    """
    
    try:
        # Use defaults if not provided
        if aoi_bounds is None:
            aoi_bounds = settings.DEFAULT_AOI_BOUNDS
        if aoi_name is None:
            aoi_name = settings.DEFAULT_AOI_NAME
        if before_date is None:
            before_date = (datetime.now() - timedelta(days=60)).strftime("%Y-%m-%d")
        if after_date is None:
            after_date = datetime.now().strftime("%Y-%m-%d")
        
        # Validate inputs
        if len(aoi_bounds) != 4:
            raise HTTPException(status_code=400, detail="AOI bounds must have 4 coordinates [minx, miny, maxx, maxy]")
        
        # Run change detection pipeline
        results = run_change_detection_pipeline(
            aoi_bounds=aoi_bounds,
            aoi_name=aoi_name,
            before_date=before_date,
            after_date=after_date
        )
        
        return {
            "status": "success",
            "message": "Change detection completed successfully",
            "results": results
        }
        
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Change detection failed: {str(e)}")


@router.get("/search-imagery")
async def search_imagery(
    aoi_bounds: List[float],
    start_date: str,
    end_date: str,
    max_cloud_cover: Optional[float] = None
):
    """
    Search for available satellite imagery
    
    Args:
        aoi_bounds: [minx, miny, maxx, maxy] coordinates
        start_date: Start date (YYYY-MM-DD)
        end_date: End date (YYYY-MM-DD)
        max_cloud_cover: Maximum cloud cover percentage
    """
    
    try:
        if len(aoi_bounds) != 4:
            raise HTTPException(status_code=400, detail="AOI bounds must have 4 coordinates")
        
        processor = SatelliteProcessor()
        imagery = processor.search_imagery(
            aoi_bounds=aoi_bounds,
            start_date=start_date,
            end_date=end_date,
            max_cloud_cover=max_cloud_cover
        )
        
        return {
            "status": "success",
            "count": len(imagery),
            "imagery": imagery
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Imagery search failed: {str(e)}")


@router.get("/results")
async def list_results():
    """List all available change detection results"""
    
    try:
        results = []
        output_dir = settings.OUTPUT_DIR
        
        if os.path.exists(output_dir):
            for filename in os.listdir(output_dir):
                if filename.endswith("_metadata.json"):
                    filepath = os.path.join(output_dir, filename)
                    try:
                        with open(filepath, 'r') as f:
                            metadata = json.load(f)
                        results.append(metadata)
                    except Exception:
                        continue  # Skip corrupted files
        
        # Sort by date (newest first)
        results.sort(key=lambda x: x.get('after_date', ''), reverse=True)
        
        return {
            "status": "success",
            "count": len(results),
            "results": results
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to list results: {str(e)}")


@router.get("/results/{result_id}")
async def get_result(result_id: str):
    """Get specific change detection result by ID"""
    
    try:
        # Look for metadata file with this ID
        output_dir = settings.OUTPUT_DIR
        metadata_file = None
        
        for filename in os.listdir(output_dir):
            if result_id in filename and filename.endswith("_metadata.json"):
                metadata_file = os.path.join(output_dir, filename)
                break
        
        if not metadata_file or not os.path.exists(metadata_file):
            raise HTTPException(status_code=404, detail="Result not found")
        
        with open(metadata_file, 'r') as f:
            result = json.load(f)
        
        return {
            "status": "success",
            "result": result
        }
        
    except FileNotFoundError:
        raise HTTPException(status_code=404, detail="Result not found")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get result: {str(e)}")


@router.get("/aoi/default")
async def get_default_aoi():
    """Get default AOI configuration"""
    
    return {
        "aoi_name": settings.DEFAULT_AOI_NAME,
        "aoi_bounds": settings.DEFAULT_AOI_BOUNDS,
        "description": "Default AOI for Abuja Central, Nigeria"
    }