import React, { createContext, useContext, useState, useEffect } from 'react';
import worqhatApi from '../services/worqhatApi';

const AppContext = createContext();

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
};

export const AppProvider = ({ children }) => {
  const [apiConfig, setApiConfig] = useState({
    apiKey: '',
    workflowId: '',
    aiWorkflowId: '',
    customEndpoint: '',
    isConfigured: false
  });
  const [currentUser, setCurrentUser] = useState({
    id: 'user-demo-123',
    email: 'user@example.com',
    name: 'Demo User',
    timezone: 'Asia/Kolkata'
  });

  useEffect(() => {
    // Load saved configuration
    const credentials = worqhatApi.getCredentials();
    setApiConfig(credentials);
  }, []);

  const updateApiConfig = (apiKey, workflowId, customEndpoint = '', aiWorkflowId = '') => {
    worqhatApi.setCredentials(apiKey, workflowId, customEndpoint, aiWorkflowId);
    setApiConfig({
      apiKey,
      workflowId,
      aiWorkflowId,
      customEndpoint,
      isConfigured: !!(apiKey && workflowId)
    });
  };

  const value = {
    apiConfig,
    updateApiConfig,
    currentUser,
    setCurrentUser
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};
