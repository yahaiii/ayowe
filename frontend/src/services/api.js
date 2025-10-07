/**
 * AyéWò API Service
 * Handles communication with the FastAPI backend
 */

import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || '/api/v1';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 300000, // 5 minutes for processing
});

export const apiService = {
  // Health check
  async healthCheck() {
    const response = await api.get('/health');
    return response.data;
  },

  // Get default AOI (mock implementation since endpoint doesn't exist)
  async getDefaultAOI() {
    return {
      aoi_name: 'Obasanjo Space Centre, Lugbe',
      aoi_bounds: [7.17, 8.99, 7.19, 9.01]
    };
  },

  // Search for imagery (not implemented yet)
  async searchImagery(aoi_bounds, start_date, end_date, max_cloud_cover = 20) {
    // This endpoint doesn't exist yet, return mock data
    return {
      message: "Search imagery endpoint not implemented yet"
    };
  },

  // Run change detection using the correct endpoint
  async detectChanges(params = {}) {
    const queryParams = new URLSearchParams({
      aoi_name: params.aoi_name || 'Abuja',
      before_date: params.before_date || '2023-01-01',
      after_date: params.after_date || '2023-12-31'
    });
    
    const response = await api.post(`/detect-changes?${queryParams}`);
    return response.data;
  },

  // List all results
  async listResults() {
    const response = await api.get('/results');
    return response.data;
  },

  // Get specific result
  async getResult(resultId) {
    const response = await api.get(`/results/${resultId}`);
    return response.data;
  }
};

export default apiService;