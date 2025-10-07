# AyéWò - Satellite Change Detection System

## 🛰️ Overview

AyéWò (Yoruba: "Observe the World") is an open-source automated satellite change detection system for Nigeria that monitors areas of interest and detects land-surface changes using Sentinel-2 satellite imagery.

## ✨ Features

- **Automated Change Detection**: NDVI and RGB-based change detection algorithms
- **Sentinel-2 Integration**: Direct access to Microsoft Planetary Computer STAC API
- **Interactive Web Interface**: React frontend with Leaflet maps and before/after comparisons
- **RESTful API**: FastAPI backend with comprehensive endpoints
- **Geospatial Outputs**: GeoTIFF change masks and visualization PNG files
- **Containerized Deployment**: Docker and Docker Compose ready
- **Open Source**: MIT license, no proprietary dependencies

## 🚀 Quick Start

### Prerequisites

- Python 3.10+
- Node.js 18+
- Docker & Docker Compose (optional)

### Option 1: Docker Compose (Recommended)

```bash
# Clone or navigate to the project directory
cd ayewo

# Start all services
docker-compose up --build

# Access the application
# Frontend: http://localhost:3000
# Backend API: http://localhost:8000
# API Docs: http://localhost:8000/docs
```

### Option 2: Manual Setup

#### Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run the server
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

#### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm start
```

### Option 3: Test the Pipeline Directly

```bash
cd backend
python test_pipeline.py
```

## 📊 Usage

### Web Interface

1. Open http://localhost:3000
2. Configure your Area of Interest (AOI) or use the default Abuja region
3. Set before and after dates (default: 2 months ago to today)
4. Click "Run Change Detection"
5. View results including:
   - Change percentage and statistics
   - Before/after satellite imagery
   - Change detection overlay
   - Downloadable GeoTIFF and visualization files

### API Endpoints

- `POST /api/v1/detect-changes` - Run change detection
- `GET /api/v1/search-imagery` - Search for available imagery
- `GET /api/v1/results` - List all results
- `GET /api/v1/aoi/default` - Get default AOI configuration
- `GET /api/v1/health` - Health check

See full API documentation at http://localhost:8000/docs

## 🔧 Configuration

### Default Area of Interest

The system comes pre-configured with a default AOI covering central Abuja:

```python
# Coordinates: [minx, miny, maxx, maxy]
DEFAULT_AOI_BOUNDS = [7.3986, 9.0765, 7.5390, 9.2058]
```

### Change Detection Parameters

Key parameters can be adjusted in `backend/app/core/config.py`:

- `MAX_CLOUD_COVER`: Maximum cloud cover percentage (default: 20%)
- `CHANGE_THRESHOLD`: RGB change detection threshold (default: 0.3)
- `NDVI_THRESHOLD`: NDVI change detection threshold (default: 0.1)
- `RESOLUTION`: Spatial resolution in meters (default: 10m)

## 📁 Project Structure

```
ayewo/
├── backend/                 # Python FastAPI backend
│   ├── app/
│   │   ├── api/            # API routes
│   │   ├── core/           # Configuration
│   │   └── services/       # Satellite processing
│   ├── requirements.txt
│   ├── Dockerfile
│   └── test_pipeline.py
├── frontend/               # React frontend
│   ├── src/
│   │   ├── components/     # React components
│   │   └── services/       # API client
│   ├── public/
│   ├── package.json
│   └── Dockerfile
├── data/                   # Downloaded satellite data
├── outputs/               # Generated results
└── docker-compose.yml
```

## 🛠️ Development

### Backend Development

The backend uses:
- **FastAPI** for the REST API
- **rasterio** for geospatial raster processing
- **geopandas** for vector data handling
- **planetary-computer** for Sentinel-2 access
- **stackstac** for efficient satellite data loading
- **numpy/matplotlib** for change detection algorithms

### Frontend Development

The frontend uses:
- **React** with functional components and hooks
- **Tailwind CSS** for styling
- **Leaflet** for interactive maps
- **Axios** for API communication

### Adding New AOIs

1. Define new AOI bounds in decimal degrees
2. Update the configuration or pass custom bounds via API
3. Test with different geographic regions

### Extending Change Detection

1. Add new methods to `SatelliteProcessor.detect_changes()`
2. Implement custom algorithms (e.g., machine learning models)
3. Add new visualization options

## 📊 Technical Details

### Change Detection Algorithms

**NDVI Method** (default):
- Calculates Normalized Difference Vegetation Index for both time periods
- Computes pixel-wise NDVI differences
- Applies threshold to identify significant changes
- Effective for vegetation and land-cover changes

**RGB Method**:
- Computes Euclidean distance in RGB color space
- Normalizes and applies threshold
- Good for general visual changes

### Data Sources

- **Sentinel-2 L2A**: Surface reflectance, 10m resolution
- **Microsoft Planetary Computer**: Cloud-optimized access
- **STAC API**: Standardized catalog interface

### Output Formats

- **Visualization PNG**: Before/after comparison with change overlay
- **GeoTIFF**: Georeferenced binary change mask
- **JSON Metadata**: Analysis parameters and statistics

## 🚢 Deployment

### Production Deployment

1. Configure environment variables
2. Set up reverse proxy (nginx)
3. Enable HTTPS
4. Configure monitoring and logging

### Scaling Considerations

- Add Redis for caching
- Implement background job queues
- Use object storage for large outputs
- Consider horizontal scaling for API

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details.

## 🙏 Acknowledgments

- Microsoft Planetary Computer for Sentinel-2 data access
- ESA Copernicus Programme for Sentinel-2 imagery
- Open-source geospatial community
- Nigeria space and remote sensing community

## 📞 Support

- Issues: Create a GitHub issue
- Documentation: See `/docs` endpoint when running
- Community: Join discussions in the repository

---

**AyéWò** - *Observing Nigeria's changing landscape, one pixel at a time* 🇳🇬🛰️