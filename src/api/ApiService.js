import AsyncStorage from '@react-native-async-storage/async-storage';
import API_CONFIG from './config';

const STORAGE_KEYS = {
  ACCESS_TOKEN:  'accessToken',
  REFRESH_TOKEN: 'refreshToken',
};

class ApiService {
  constructor() {
    this.baseURL = API_CONFIG.BASE_URL;
    this.token   = null;
  }

  // Call once on app start (e.g. in App.js) to restore token from storage
  async init() {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
      if (stored) {
        this.token = stored;
        console.log('✅ Token restored from AsyncStorage');
      }
    } catch (error) {
      console.error('❌ Failed to restore token:', error);
    }
  }

  async apiCall(endpoint, method = 'GET', body = null, requiresAuth = true) {
    const url = `${this.baseURL}${endpoint}`;

    console.log(`🌐 API Call: ${method} ${url}`);

    const headers = { 'Content-Type': 'application/json' };

    if (requiresAuth && this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
      console.log('🔐 Authorization header added');
    }

    const config = { method, headers };

    if (body && method !== 'GET') {
      config.body = JSON.stringify(body);
    }

    try {
      const response = await fetch(url, config);
      const data     = await response.json();

      console.log('📥 Response Status:', response.status);
      console.log('📥 Response Data:', data);

      if (!response.ok) {
        throw new Error(data.message || data.error || 'API request failed');
      }

      return {
        success: true,
        data:    data.data || data,
        message: data.message || 'Success',
      };
    } catch (error) {
      console.error('❌ API Error:', error);
      return {
        success: false,
        data:    null,
        message: error.message || 'Something went wrong',
      };
    }
  }

  async login(email, password) {
    const response = await this.apiCall(
      API_CONFIG.ENDPOINTS.LOGIN,
      'POST',
      { email, password },
      false   // no auth header for login
    );

    if (response.success && response.data?.accessToken) {
      // Save in memory for immediate use
      this.token = response.data.accessToken;

      // Persist to AsyncStorage so token survives app restarts
      await AsyncStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN,  response.data.accessToken);
      if (response.data.refreshToken) {
        await AsyncStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, response.data.refreshToken);
      }

      console.log('✅ Login successful, token saved to memory + AsyncStorage');
    }

    return response;
  }

  async logout() {
    this.token = null;
    await AsyncStorage.multiRemove([STORAGE_KEYS.ACCESS_TOKEN, STORAGE_KEYS.REFRESH_TOKEN]);
    console.log('✅ Logged out, tokens cleared');
  }

  async getAllClients() {
    return this.apiCall(API_CONFIG.ENDPOINTS.CLIENTS, 'GET');
  }

  async getAllVehicles() {
    return this.apiCall(API_CONFIG.ENDPOINTS.VEHICLES, 'GET');
  }
}

export default new ApiService();