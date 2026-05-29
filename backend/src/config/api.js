const axios = require('axios');

const API_BASE_URL = 'https://api-motorizado-qa.sbccperu.com/api/v1';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
});

let currentToken = null;

const getAuthToken = async () => {
  try {
    const response = await axios.post(`${API_BASE_URL}/auth/token`, {
      clientId: "bot-dispatch",
      clientSecret: "bot-dispatch-secret-123",
      grantType: "client_credentials"
    });
    
    if (response.data && response.data.success) {
      currentToken = response.data.data.access_Token;
      return currentToken;
    }
  } catch (error) {
    console.error('Error fetching auth token:', error.message);
    throw error;
  }
};

apiClient.interceptors.request.use(async (config) => {
  if (!currentToken) {
    await getAuthToken();
  }
  
  if (currentToken) {
    config.headers.Authorization = `Bearer ${currentToken}`;
  }
  
  return config;
}, (error) => {
  return Promise.reject(error);
});

apiClient.interceptors.response.use((response) => {
  return response;
}, async (error) => {
  const originalRequest = error.config;
  
  if (error.response && error.response.status === 401 && !originalRequest._retry) {
    originalRequest._retry = true;
    try {
      await getAuthToken();
      originalRequest.headers.Authorization = `Bearer ${currentToken}`;
      return axios(originalRequest);
    } catch (refreshError) {
      return Promise.reject(refreshError);
    }
  }
  
  return Promise.reject(error);
});

module.exports = apiClient;
