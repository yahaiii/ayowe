import React, { useState, useEffect } from 'react';
import ErrorBoundary from './components/ErrorBoundary';
import Header from './components/Header';
import MapView from './components/MapView';
import ChangeDetectionForm from './components/ChangeDetectionForm';
import ResultsDisplay from './components/ResultsDisplay';
import apiService from './services/api';
import './App.css';

function App() {
  const [defaultAOI, setDefaultAOI] = useState(null);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [apiStatus, setApiStatus] = useState('checking');

  // Check API health and load default AOI on component mount
  useEffect(() => {
    const initializeApp = async () => {
      try {
        // Check API health
        await apiService.healthCheck();
        setApiStatus('connected');
        
        // Load default AOI
        const aoiResponse = await apiService.getDefaultAOI();
        setDefaultAOI(aoiResponse);
      } catch (error) {
        console.error('Failed to initialize app:', error);
        setApiStatus('disconnected');
        setError('Unable to connect to the AyéWò backend. Please ensure the server is running.');
      }
    };

    initializeApp();
  }, []);

  const handleChangeDetection = async (formData) => {
    setLoading(true);
    setError(null);
    setResults(null);

    try {
      const response = await apiService.detectChanges({
        aoi_bounds: formData.aoi_bounds,
        aoi_name: formData.aoi_name,
        before_date: formData.before_date,
        after_date: formData.after_date
      });

      if (response.status === 'success') {
        setResults(response.results);
      } else {
        setError('Change detection failed: ' + response.message);
      }
    } catch (error) {
      console.error('Change detection error:', error);
      setError(
        error.response?.data?.detail || 
        'Failed to run change detection. Please check your inputs and try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const getStatusIndicator = () => {
    switch (apiStatus) {
      case 'checking':
        return (
          <div className="flex items-center text-yellow-600">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-yellow-600 mr-2"></div>
            Connecting to AyéWò backend...
          </div>
        );
      case 'connected':
        return (
          <div className="flex items-center text-green-600">
            <div className="w-2 h-2 bg-green-600 rounded-full mr-2"></div>
            Backend connected
          </div>
        );
      case 'disconnected':
        return (
          <div className="flex items-center text-red-600">
            <div className="w-2 h-2 bg-red-600 rounded-full mr-2"></div>
            Backend disconnected
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-gray-50">
        <Header />
        
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Status Bar */}
        <div className="mb-6 p-4 bg-white rounded-lg shadow-sm border-l-4 border-ayewo-blue">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                Welcome to AyéWò
              </h2>
              <p className="text-gray-600 text-sm">
                Observe land-surface changes across Nigeria using satellite imagery
              </p>
            </div>
            <div className="text-sm">
              {getStatusIndicator()}
            </div>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">Error</h3>
                <div className="mt-2 text-sm text-red-700">{error}</div>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column - Form and Map */}
          <div className="space-y-6">
            <ChangeDetectionForm
              onSubmit={handleChangeDetection}
              loading={loading}
              defaultAOI={defaultAOI}
            />
            
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                🗺️ Area of Interest
              </h3>
              <MapView
                aoi_bounds={defaultAOI?.aoi_bounds || results?.aoi_bounds}
                aoi_name={defaultAOI?.aoi_name || results?.aoi_name}
                results={results}
              />
            </div>
          </div>

          {/* Right Column - Results */}
          <div className="space-y-6">
            {results ? (
              <ResultsDisplay results={results} />
            ) : (
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">🛰️</div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    Ready for Analysis
                  </h3>
                  <p className="text-gray-600">
                    Configure your area of interest and date range, then run change detection to see results here.
                  </p>
                  {apiStatus === 'disconnected' && (
                    <div className="mt-4 p-3 bg-yellow-50 rounded-md">
                      <p className="text-sm text-yellow-800">
                        Please start the AyéWò backend server to begin analysis.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Info Footer */}
        <div className="mt-12 bg-white rounded-lg shadow-sm p-6">
          <div className="text-center">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              About AyéWò
            </h3>
            <p className="text-gray-600 max-w-3xl mx-auto">
              AyéWò (Yoruba: "Observe the World") is an open-source automated satellite change detection system 
              for Nigeria. It uses Sentinel-2 imagery from Microsoft Planetary Computer to detect and visualize 
              land-surface changes through NDVI analysis and spectral differencing.
            </p>
            <div className="mt-4 flex justify-center space-x-6 text-sm text-gray-500">
              <span>📡 Sentinel-2 Imagery</span>
              <span>🌱 NDVI Analysis</span>
              <span>🚀 FastAPI Backend</span>
              <span>⚛️ React Frontend</span>
            </div>
          </div>
        </div>
      </main>
      </div>
    </ErrorBoundary>
  );
}

export default App;