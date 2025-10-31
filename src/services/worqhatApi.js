import axios from 'axios';

// Use backend proxy server in development, direct URL in production
const WORQHAT_BASE_URL = import.meta.env.DEV ? 'http://localhost:3001' : 'https://api.worqhat.com';

class WorqHatAPI {
  constructor() {
    this.apiKey = localStorage.getItem('worqhat_api_key') || '';
    this.workflowId = localStorage.getItem('worqhat_workflow_id') || '';
    this.customEndpoint = localStorage.getItem('worqhat_custom_endpoint') || '';
    this.aiWorkflowId = localStorage.getItem('worqhat_ai_workflow_id') || '9091fd74-a08e-420f-b1c6-125651a86fc0';
  }

  setCredentials(apiKey, workflowId, customEndpoint = '', aiWorkflowId = '') {
    this.apiKey = apiKey;
    this.workflowId = workflowId;
    this.customEndpoint = customEndpoint;
    this.aiWorkflowId = aiWorkflowId || '9091fd74-a08e-420f-b1c6-125651a86fc0';
    localStorage.setItem('worqhat_api_key', apiKey);
    localStorage.setItem('worqhat_workflow_id', workflowId);
    localStorage.setItem('worqhat_custom_endpoint', customEndpoint);
    localStorage.setItem('worqhat_ai_workflow_id', aiWorkflowId);
  }

  getCredentials() {
    return {
      apiKey: this.apiKey,
      workflowId: this.workflowId,
      customEndpoint: this.customEndpoint,
      aiWorkflowId: this.aiWorkflowId,
      isConfigured: !!(this.apiKey && this.workflowId)
    };
  }

  // Workflow 1: Receipt Upload → Extract → Save
  async uploadReceipt(file, userId = 'user-123') {
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('userId', userId);

      const response = await axios.post(
        `${WORQHAT_BASE_URL}/flows/file/${this.workflowId}`,
        formData,
        {
          headers: {
            'x-api-key': this.apiKey
          }
        }
      );

      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error('Receipt upload error:', error);
      console.error('Error details:', error.response?.data);
      return {
        success: false,
        error: error.response?.data?.message || error.response?.data?.error || error.message
      };
    }
  }

  // Upload receipt from URL
  async uploadReceiptFromUrl(url, userId = 'user-123') {
    try {
      const formData = new FormData();
      formData.append('url', url);
      formData.append('userId', userId);

      const response = await axios.post(
        `${WORQHAT_BASE_URL}/flows/file/${this.workflowId}`,
        formData,
        {
          headers: {
            'x-api-key': this.apiKey
          }
        }
      );

      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error('Receipt upload from URL error:', error);
      console.error('Error details:', error.response?.data);
      return {
        success: false,
        error: error.response?.data?.message || error.response?.data?.error || error.message
      };
    }
  }

  // Database operations
  async insertExpense(expenseData) {
    try {
      const response = await axios.post(
        `${WORQHAT_BASE_URL}/db/insert`,
        {
          table: 'expenses',
          data: expenseData,
          environment: 'production'
        },
        {
          headers: {
            'x-api-key': this.apiKey,
            'Content-Type': 'application/json'
          }
        }
      );

      console.log('✅ Expense inserted successfully');
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error('Insert expense error:', error);
      console.error('Error details:', error.response?.data);
      return {
        success: false,
        error: error.response?.data?.message || error.response?.data?.error || error.message
      };
    }
  }

  async getExpenses(userId, filters = {}) {
    try {
      const queryParams = {
        table: 'expenses',
        filters: {
          user_id: userId,
          ...filters
        },
        environment: 'production'
      };

      const response = await axios.post(
        `${WORQHAT_BASE_URL}/db/query`,
        queryParams,
        {
          headers: {
            'x-api-key': this.apiKey,
            'Content-Type': 'application/json'
          }
        }
      );

      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error('Get expenses error:', error);
      return {
        success: false,
        error: error.response?.data?.message || error.message
      };
    }
  }

  // Budget operations
  async getBudgets(userId) {
    try {
      const response = await axios.post(
        `${WORQHAT_BASE_URL}/db/query`,
        {
          table: 'budgets',
          filters: { user_id: userId },
          environment: 'production'
        },
        {
          headers: {
            'x-api-key': this.apiKey,
            'Content-Type': 'application/json'
          }
        }
      );

      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error('Get budgets error:', error);
      return {
        success: false,
        error: error.response?.data?.message || error.message
      };
    }
  }

  async upsertBudget(budgetData) {
    try {
      const response = await axios.post(
        `${WORQHAT_BASE_URL}/db/upsert`,
        {
          table: 'budgets',
          data: budgetData,
          environment: 'production'
        },
        {
          headers: {
            'x-api-key': this.apiKey,
            'Content-Type': 'application/json'
          }
        }
      );

      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error('Upsert budget error:', error);
      return {
        success: false,
        error: error.response?.data?.message || error.message
      };
    }
  }

  // Workflow 7: AI Chat Assistant
  async chatQuery(query, userId) {
    try {
      const response = await axios.post(
        `${WORQHAT_BASE_URL}/flows/trigger/${this.aiWorkflowId}`,
        {
          query
        },
        {
          headers: {
            'x-api-key': this.apiKey,
            'Content-Type': 'application/json'
          }
        }
      );

      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error('Chat query error:', error);
      console.error('Error details:', error.response?.data);
      return {
        success: false,
        error: error.response?.data?.message || error.response?.data?.error || error.message
      };
    }
  }
}

export default new WorqHatAPI();
