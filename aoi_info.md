# AyéWò AOI Configuration - Obasanjo Space Centre, Lugbe

## New Area of Interest Details

**Location**: Obasanjo Space Centre, Lugbe, Abuja, Nigeria
**Area Name**: `Obasanjo_Space_Centre_Lugbe`

### Coordinates (WGS84)
- **Bounding Box**: [7.17, 8.99, 7.19, 9.01]
- **Min Longitude**: 7.17° E
- **Min Latitude**: 8.99° N  
- **Max Longitude**: 7.19° E
- **Max Latitude**: 9.01° N

### Area Characteristics
- **Size**: Approximately 2km × 2km (much smaller and focused)
- **Coverage**: ~4 square kilometers
- **Focus**: Nigeria's primary space research facility and surrounding area
- **Purpose**: Ideal for detecting infrastructure development and land use changes

### Previous vs Current AOI

| Aspect | Previous (Abuja Central) | Current (Obasanjo Space Centre) |
|--------|-------------------------|--------------------------------|
| **Area Name** | `Abuja_Central` | `Obasanjo_Space_Centre_Lugbe` |
| **Bounding Box** | [7.3986, 9.0765, 7.5390, 9.2058] | [7.17, 8.99, 7.19, 9.01] |
| **Size** | ~14km × 14km (~196 km²) | ~2km × 2km (~4 km²) |
| **Coverage** | Large urban area | Focused research facility |
| **Analysis Speed** | Slower (larger area) | Faster (smaller area) |
| **Detail Level** | Lower resolution effective | Higher resolution effective |

### Benefits of Smaller AOI

1. **Faster Processing**: Smaller area = quicker analysis
2. **Higher Detail**: More focused analysis on specific infrastructure
3. **Relevant Changes**: Changes detected are more meaningful for the space centre
4. **Better Visualization**: Clearer before/after comparisons
5. **Reduced Noise**: Less irrelevant urban development in background

### Usage in AyéWò

The system now defaults to this focused area when you:
- Leave AOI fields blank in the web interface
- Use the API without specifying custom coordinates
- Run change detection analysis

### API Example

```bash
# Test the new AOI
curl -X POST "http://localhost:8000/api/v1/detect-changes?aoi_name=Obasanjo_Space_Centre_Lugbe&before_date=2023-01-01&after_date=2023-12-31"
```

This focused approach makes AyéWò more practical for monitoring specific infrastructure development around Nigeria's space program facilities.