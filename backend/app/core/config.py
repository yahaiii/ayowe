# AyéWò Configuration
import os
from typing import Optional

class Settings:
    """Application settings and configuration"""
    
    # API Configuration
    API_V1_STR: str = "/api/v1"
    PROJECT_NAME: str = "AyéWò - Satellite Change Detection"
    VERSION: str = "0.1.0"
    DESCRIPTION: str = "Open-source automated satellite change detection system for Nigeria"
    
    # CORS settings
    BACKEND_CORS_ORIGINS: list = [
        "http://localhost:3000",  # React dev server
        "http://localhost:8080",  # Alternative frontend port
        "http://127.0.0.1:3000",
        "http://127.0.0.1:8080",
    ]
    
    # Data directories
    DATA_DIR: str = "/app/data"
    OUTPUT_DIR: str = "/app/outputs"
    
    # Planetary Computer STAC API
    STAC_API_URL: str = "https://planetarycomputer.microsoft.com/api/stac/v1"
    
    # Default AOI for Obasanjo Space Centre, Lugbe (focused area)
    DEFAULT_AOI_BOUNDS: list = [7.17, 8.99, 7.19, 9.01]  # [minx, miny, maxx, maxy] - smaller focused area
    DEFAULT_AOI_NAME: str = "Obasanjo_Space_Centre_Lugbe"
    
    # Satellite data settings
    COLLECTION: str = "sentinel-2-l2a"
    MAX_CLOUD_COVER: float = 20.0
    RESOLUTION: int = 10  # meters
    
    # Change detection settings
    CHANGE_THRESHOLD: float = 0.3
    NDVI_THRESHOLD: float = 0.1
    
    # Create directories if they don't exist
    def __init__(self):
        os.makedirs(self.DATA_DIR, exist_ok=True)
        os.makedirs(self.OUTPUT_DIR, exist_ok=True)

settings = Settings()