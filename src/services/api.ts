import axios from 'axios';
import { API_BASE_URL } from '../utils/apiBase';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Air Quality endpoints
export const fetchAQIData = async (lat: number, lon: number) => {
  try {
    const response = await apiClient.get('/aqi', {
      params: { lat, lon },
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching AQI data:', error);
    throw error;
  }
};

// Predict AQI based on pollutants
export const predictAQI = async (pollutants: Record<string, number>) => {
  try {
    const response = await apiClient.post('/predict-aqi', pollutants);
    return response.data;
  } catch (error) {
    console.error('Error predicting AQI:', error);
    throw error;
  }
};

// What-if analysis
export const whatIfAnalysis = async (parameters: Record<string, number>) => {
  try {
    const response = await apiClient.post('/what-if', parameters);
    return response.data;
  } catch (error) {
    console.error('Error in what-if analysis:', error);
    throw error;
  }
};

// Source estimation
export const sourceEstimation = async (pollutants: Record<string, number>) => {
  try {
    const response = await apiClient.post('/source-estimation', pollutants);
    return response.data;
  } catch (error) {
    console.error('Error in source estimation:', error);
    throw error;
  }
};

// Dashboard data
export const fetchDashboardData = async () => {
  try {
    const response = await apiClient.get('/dashboard');
    return response.data;
  } catch (error) {
    console.error('Error fetching dashboard data:', error);
    throw error;
  }
};

export default apiClient;
