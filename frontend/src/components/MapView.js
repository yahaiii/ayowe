import React from 'react';
import { MapContainer, TileLayer, Rectangle, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

const MapView = ({ aoi_bounds, aoi_name, results = null }) => {
  // Convert bounds format [minx, miny, maxx, maxy] to [[south, west], [north, east]]
  const bounds = aoi_bounds ? [
    [aoi_bounds[1], aoi_bounds[0]], // [miny, minx] = [south, west]
    [aoi_bounds[3], aoi_bounds[2]]  // [maxy, maxx] = [north, east]
  ] : null;

  // Default center (Abuja)
  const center = aoi_bounds ? 
    [(aoi_bounds[1] + aoi_bounds[3]) / 2, (aoi_bounds[0] + aoi_bounds[2]) / 2] :
    [9.0765, 7.3986];

  return (
    <div className="h-96 w-full rounded-lg overflow-hidden border border-gray-200">
      <MapContainer
        center={center}
        zoom={12}
        className="h-full w-full"
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        {bounds && (
          <Rectangle
            bounds={bounds}
            pathOptions={{
              color: results ? '#ef4444' : '#3b82f6',
              weight: 3,
              fillOpacity: results ? 0.3 : 0.1
            }}
          >
            <Popup>
              <div className="text-sm">
                <div className="font-semibold">{aoi_name || 'Area of Interest'}</div>
                {results && (
                  <div className="mt-2 space-y-1">
                    <div>Change detected: {results.change_detection?.change_percentage?.toFixed(2)}%</div>
                    <div>Method: {results.change_detection?.method?.toUpperCase()}</div>
                  </div>
                )}
              </div>
            </Popup>
          </Rectangle>
        )}
      </MapContainer>
    </div>
  );
};

export default MapView;