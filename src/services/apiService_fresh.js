// Fresh API Service - Simple and Clean
const API_BASE_URL = 'http://127.0.0.1:8009';

class ApiService {
  // Health check
  static async healthCheck() {
    try {
      const response = await fetch(`${API_BASE_URL}/health`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        console.log('✅ Health check successful:', data);
        return true;
      } else {
        console.error('❌ Health check failed:', response.status);
        return false;
      }
    } catch (error) {
      console.error('❌ Health check error:', error);
      return false;
    }
  }

  // Upload data
  static async uploadData(file) {
    try {
      console.log('📤 Uploading file:', file.name);
      
      // Convert file to base64
      const base64Data = await this.fileToBase64(file);
      
      const requestBody = {
        filename: file.name,
        data: base64Data,
        content_type: file.type || 'text/csv'
      };
      
      const response = await fetch(`${API_BASE_URL}/upload`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody)
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Upload failed: ${response.status} - ${errorText}`);
      }
      
      const result = await response.json();
      console.log('✅ Upload successful:', result);
      return result;
      
    } catch (error) {
      console.error('❌ Upload error:', error);
      throw new Error(`Failed to upload data: ${error.message}`);
    }
  }

  // Get sessions
  static async getSessions() {
    try {
      const response = await fetch(`${API_BASE_URL}/sessions`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        throw new Error(`Failed to get sessions: ${response.status}`);
      }
      
      const result = await response.json();
      console.log('✅ Get sessions successful:', result);
      return result;
      
    } catch (error) {
      console.error('❌ Get sessions error:', error);
      throw new Error(`Failed to get sessions: ${error.message}`);
    }
  }

  // Get specific session
  static async getSession(sessionId) {
    try {
      const response = await fetch(`${API_BASE_URL}/session/${sessionId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        throw new Error(`Failed to get session: ${response.status}`);
      }
      
      const result = await response.json();
      console.log('✅ Get session successful:', result);
      return result;
      
    } catch (error) {
      console.error('❌ Get session error:', error);
      throw new Error(`Failed to get session: ${error.message}`);
    }
  }

  // Run EDA (Exploratory Data Analysis)
  static async runEDA(sessionId) {
    try {
      console.log('📊 Running EDA for session:', sessionId);
      
      const response = await fetch(`${API_BASE_URL}/eda/${sessionId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        throw new Error(`Failed to run EDA: ${response.status}`);
      }
      
      const result = await response.json();
      console.log('✅ EDA completed:', result);
      return result;
      
    } catch (error) {
      console.error('❌ EDA error:', error);
      throw new Error(`Failed to run EDA: ${error.message}`);
    }
  }

  // Get available models
  static async getAvailableModels() {
    try {
      const response = await fetch(`${API_BASE_URL}/models`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        throw new Error(`Failed to get models: ${response.status}`);
      }
      
      const result = await response.json();
      console.log('✅ Get models successful:', result);
      return result;
      
    } catch (error) {
      console.error('❌ Get models error:', error);
      throw new Error(`Failed to get models: ${error.message}`);
    }
  }

  // Train models
  static async trainModels(sessionId, targetColumn, selectedModels = []) {
    try {
      console.log('🚀 Starting model training...');
      console.log('Session ID:', sessionId);
      console.log('Target Column:', targetColumn);
      console.log('Selected Models:', selectedModels);
      
      if (!sessionId) throw new Error('Session ID is required');
      if (!targetColumn) throw new Error('Target column is required');
      
      const isHealthy = await this.healthCheck();
      if (!isHealthy) throw new Error('Backend is not available. Please ensure the backend is running on port 8008.');
      
      const requestBody = {
        session_id: sessionId,
        target_column: targetColumn,
        models: selectedModels  // Send selected models to backend
      };
      
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 60000); // 60 second timeout
      
      const response = await fetch(`${API_BASE_URL}/train`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(requestBody),
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      
      if (!response.ok) {
        const errorText = await response.text().catch(() => 'No response body');
        throw new Error(`Training failed: ${response.status} - ${errorText}`);
      }
      
      const result = await response.json();
      console.log('✅ Training successful:', result);
      return result;
      
    } catch (error) {
      if (error.name === 'AbortError') {
        throw new Error('Training request timed out. Please try again.');
      }
      console.error('❌ Training error:', error);
      throw new Error(`Failed to train models: ${error.message}`);
    }
  }

  // Delete session
  static async deleteSession(sessionId) {
    try {
      const response = await fetch(`${API_BASE_URL}/sessions/${sessionId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        throw new Error(`Failed to delete session: ${response.status}`);
      }
      
      const result = await response.json();
      console.log('✅ Delete session successful:', result);
      return result;
      
    } catch (error) {
      console.error('❌ Delete session error:', error);
      throw new Error(`Failed to delete session: ${error.message}`);
    }
  }

  // Delete all sessions
  static async deleteAllSessions() {
    try {
      const response = await fetch(`${API_BASE_URL}/sessions`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        throw new Error(`Failed to delete all sessions: ${response.status}`);
      }
      
      const result = await response.json();
      console.log('✅ Delete all sessions successful:', result);
      return result;
      
    } catch (error) {
      console.error('❌ Delete all sessions error:', error);
      throw new Error(`Failed to delete all sessions: ${error.message}`);
    }
  }

  // Analyze data for cleaning insights
  static async analyzeData(sessionId) {
    try {
      console.log('🔍 Analyzing data for session:', sessionId);
      
      if (!sessionId) throw new Error('Session ID is required');
      
      const response = await fetch(`${API_BASE_URL}/analyze/${sessionId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Analysis failed: ${response.status} - ${errorText}`);
      }
      
      const result = await response.json();
      console.log('✅ Data analysis successful:', result);
      return result;
      
    } catch (error) {
      console.error('❌ Data analysis error:', error);
      throw new Error(`Failed to analyze data: ${error.message}`);
    }
  }

  // Clean data
  static async cleanData(sessionId, actions) {
    try {
      console.log('🧹 Cleaning data for session:', sessionId);
      console.log('Actions:', actions);
      
      if (!sessionId) throw new Error('Session ID is required');
      if (!actions || actions.length === 0) throw new Error('Cleaning actions are required');
      
      const response = await fetch(`${API_BASE_URL}/clean/${sessionId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(actions)
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Cleaning failed: ${response.status} - ${errorText}`);
      }
      
      const result = await response.json();
      console.log('✅ Data cleaning successful:', result);
      return result;
      
    } catch (error) {
      console.error('❌ Data cleaning error:', error);
      throw new Error(`Failed to clean data: ${error.message}`);
    }
  }

  // Helper: Convert file to base64
  static fileToBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        // Remove the data URL prefix (data:text/csv;base64,)
        const base64 = reader.result.split(',')[1];
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }
}

export default ApiService;












