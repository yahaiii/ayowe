import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';

const ChangeDetectionForm = ({ onSubmit, loading, defaultAOI }) => {
  const [formData, setFormData] = useState({
    aoi_name: '',
    aoi_bounds: [],
    before_date: '',
    after_date: ''
  });

  useEffect(() => {
    if (defaultAOI) {
      const today = new Date();
      const twoMonthsAgo = new Date();
      twoMonthsAgo.setMonth(today.getMonth() - 2);

      setFormData({
        aoi_name: defaultAOI.aoi_name || '',
        aoi_bounds: defaultAOI.aoi_bounds || [],
        before_date: format(twoMonthsAgo, 'yyyy-MM-dd'),
        after_date: format(today, 'yyyy-MM-dd')
      });
    }
  }, [defaultAOI]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleBoundsChange = (value) => {
    try {
      // Parse comma-separated bounds: minx,miny,maxx,maxy
      const bounds = value.split(',').map(b => parseFloat(b.trim()));
      if (bounds.length === 4 && bounds.every(b => !isNaN(b))) {
        handleInputChange('aoi_bounds', bounds);
      }
    } catch (error) {
      console.error('Invalid bounds format');
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-xl font-semibold text-gray-900 mb-4">
        🛰️ Change Detection Analysis
      </h2>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* AOI Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Area of Interest Name
          </label>
          <input
            type="text"
            value={formData.aoi_name}
            onChange={(e) => handleInputChange('aoi_name', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-ayewo-blue focus:border-transparent"
            placeholder="e.g., Abuja_Central"
          />
        </div>

        {/* AOI Bounds */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            AOI Bounds (minx,miny,maxx,maxy)
          </label>
          <input
            type="text"
            value={formData.aoi_bounds.join(',')}
            onChange={(e) => handleBoundsChange(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-ayewo-blue focus:border-transparent"
            placeholder="7.3986,9.0765,7.5390,9.2058"
          />
          <p className="text-xs text-gray-500 mt-1">
            Longitude/Latitude coordinates for the bounding box
          </p>
        </div>

        {/* Date Range */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Before Date
            </label>
            <input
              type="date"
              value={formData.before_date}
              onChange={(e) => handleInputChange('before_date', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-ayewo-blue focus:border-transparent"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              After Date
            </label>
            <input
              type="date"
              value={formData.after_date}
              onChange={(e) => handleInputChange('after_date', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-ayewo-blue focus:border-transparent"
            />
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading || !formData.aoi_bounds.length}
          className={`w-full py-3 px-4 rounded-md font-medium text-white transition-colors ${
            loading || !formData.aoi_bounds.length
              ? 'bg-gray-400 cursor-not-allowed'
              : 'bg-ayewo-blue hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-ayewo-blue focus:ring-offset-2'
          }`}
        >
          {loading ? (
            <div className="flex items-center justify-center">
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
              Processing...
            </div>
          ) : (
            'Run Change Detection'
          )}
        </button>
      </form>
    </div>
  );
};

export default ChangeDetectionForm;