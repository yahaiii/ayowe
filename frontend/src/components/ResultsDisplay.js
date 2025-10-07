import React from 'react';
import { format, isValid, parseISO } from 'date-fns';

const ResultsDisplay = ({ results, onViewDetails }) => {
  if (!results) return null;

  // Helper function to safely format dates
  const safeFormatDate = (dateString) => {
    if (!dateString) return null;
    try {
      const date = parseISO(dateString);
      return isValid(date) ? format(date, 'MMM dd, yyyy') : null;
    } catch (error) {
      console.warn('Invalid date format:', dateString);
      return null;
    }
  };

  const changeData = results.change_detection || {};
  const changePercentage = changeData.change_percentage || 0;
  
  // Color coding based on change percentage
  const getChangeColor = (percentage) => {
    if (percentage < 1) return 'text-green-600';
    if (percentage < 5) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getChangeBadge = (percentage) => {
    if (percentage < 1) return 'bg-green-100 text-green-800';
    if (percentage < 5) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-gray-900">
          📊 Analysis Results
        </h2>
        <span className={`px-3 py-1 rounded-full text-sm font-medium ${getChangeBadge(changePercentage)}`}>
          {changePercentage.toFixed(2)}% Change
        </span>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-gray-50 rounded-lg p-4">
          <div className="text-sm font-medium text-gray-500">Area</div>
          <div className="text-lg font-semibold text-gray-900">{results.aoi_name}</div>
        </div>
        
        <div className="bg-gray-50 rounded-lg p-4">
          <div className="text-sm font-medium text-gray-500">Time Period</div>
          <div className="text-sm text-gray-900">
            {results.before_date && results.after_date ? (
              (() => {
                const beforeFormatted = safeFormatDate(results.before_date);
                const afterFormatted = safeFormatDate(results.after_date);
                if (beforeFormatted && afterFormatted) {
                  return `${beforeFormatted} → ${afterFormatted}`;
                }
                return 'Invalid date range';
              })()
            ) : (
              'Date range not available'
            )}
          </div>
        </div>
        
        <div className="bg-gray-50 rounded-lg p-4">
          <div className="text-sm font-medium text-gray-500">Method</div>
          <div className="text-lg font-semibold text-gray-900">
            {changeData.method?.toUpperCase() || 'NDVI'}
          </div>
        </div>
      </div>

      {/* Change Statistics */}
      <div className="mb-6">
        <h3 className="text-lg font-medium text-gray-900 mb-3">Change Statistics</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <div className="text-sm text-gray-500">Total Pixels</div>
            <div className="text-lg font-semibold">{changeData.total_pixels?.toLocaleString()}</div>
          </div>
          <div>
            <div className="text-sm text-gray-500">Changed Pixels</div>
            <div className={`text-lg font-semibold ${getChangeColor(changePercentage)}`}>
              {changeData.changed_pixels?.toLocaleString()}
            </div>
          </div>
          <div>
            <div className="text-sm text-gray-500">Cloud Cover (Before)</div>
            <div className="text-lg font-semibold">{results.before_cloud_cover?.toFixed(1)}%</div>
          </div>
          <div>
            <div className="text-sm text-gray-500">Cloud Cover (After)</div>
            <div className="text-lg font-semibold">{results.after_cloud_cover?.toFixed(1)}%</div>
          </div>
        </div>
      </div>

      {/* NDVI Metrics (if available) */}
      {changeData.method === 'ndvi' && (
        <div className="mb-6">
          <h3 className="text-lg font-medium text-gray-900 mb-3">NDVI Analysis</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <div className="text-sm text-gray-500">Mean NDVI (Before)</div>
              <div className="text-lg font-semibold">{changeData.mean_ndvi_before?.toFixed(3)}</div>
            </div>
            <div>
              <div className="text-sm text-gray-500">Mean NDVI (After)</div>
              <div className="text-lg font-semibold">{changeData.mean_ndvi_after?.toFixed(3)}</div>
            </div>
            <div>
              <div className="text-sm text-gray-500">Mean Difference</div>
              <div className={`text-lg font-semibold ${
                changeData.mean_ndvi_difference > 0 ? 'text-green-600' : 'text-red-600'
              }`}>
                {changeData.mean_ndvi_difference > 0 ? '+' : ''}{changeData.mean_ndvi_difference?.toFixed(3)}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Outputs */}
      {results.outputs && (
        <div>
          <h3 className="text-lg font-medium text-gray-900 mb-3">Generated Outputs</h3>
          <div className="space-y-2">
            {results.outputs.visualization && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                    <div>
                      <div className="font-medium text-blue-900">Change Detection Visualization</div>
                      <div className="text-sm text-blue-700">Before/after comparison with change overlay</div>
                    </div>
                    <button
                      onClick={() => window.open(results.outputs.visualization, '_blank')}
                      className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                    >
                      View Full Size
                    </button>
                  </div>
                
                  {/* Inline Visualization Display */}
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="font-medium text-gray-900 mb-3">Change Detection Results</h4>
                    <div className="flex justify-center">
                      <img 
                        src={results.outputs.visualization} 
                        alt="Change Detection Visualization"
                        className="max-w-full h-auto border border-gray-200 rounded-lg shadow-sm"
                        onError={(e) => {
                          console.error('Failed to load visualization:', results.outputs.visualization);
                          e.target.style.display = 'none';
                          e.target.nextSibling.style.display = 'block';
                        }}
                      />
                      <div className="hidden text-center p-8 text-gray-500">
                        <div className="text-lg mb-2">📊</div>
                        <div>Visualization not available</div>
                        <div className="text-sm">The change detection completed, but the visualization image could not be loaded.</div>
                      </div>
                    </div>
                  </div>
                </div>
            )}
            
            {results.outputs.change_mask_geotiff && (
              <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                <div>
                  <div className="font-medium text-green-900">Change Mask GeoTIFF</div>
                  <div className="text-sm text-green-700">Georeferenced change detection mask</div>
                </div>
                <button
                  onClick={() => window.open(`/outputs/${results.outputs.change_mask_geotiff.split('/').pop()}`, '_blank')}
                  className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
                >
                  Download
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ResultsDisplay;