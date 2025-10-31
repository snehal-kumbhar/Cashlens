import React, { useState } from 'react';
import { Save, Key, Workflow, CheckCircle, AlertCircle, Copy, Check } from 'lucide-react';
import { useApp } from '../context/AppContext';

const Settings = () => {
  const { apiConfig, updateApiConfig, currentUser } = useApp();
  const [apiKey, setApiKey] = useState(apiConfig.apiKey);
  const [workflowId, setWorkflowId] = useState(apiConfig.workflowId);
  const [aiWorkflowId, setAiWorkflowId] = useState(apiConfig.aiWorkflowId || '');
  const [customEndpoint, setCustomEndpoint] = useState(apiConfig.customEndpoint || '');
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleSave = () => {
    updateApiConfig(apiKey, workflowId, customEndpoint, aiWorkflowId);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const exampleApiKey = 'wh_mhet70k7knN5qJYtXnNxo2oWz14YBoJWQeC9w7ZN6Aef';
  const exampleWorkflowId = 'caf3567b-555c-4642-b1fc-37b68e8af8e9';
  const exampleAiWorkflowId = '9091fd74-a08e-420f-b1c6-125651a86fc0';
  const exampleEndpoint = `https://api.worqhat.com/flows/file/${exampleWorkflowId}`;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Settings</h2>
        <p className="text-gray-600 mt-1">Configure your WorqHat API credentials and preferences</p>
      </div>

      {/* API Configuration */}
      <div className="card">
        <div className="flex items-center mb-6">
          <div className="p-2 bg-primary-100 rounded-lg mr-3">
            <Key className="w-6 h-6 text-primary-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">WorqHat API Configuration</h3>
            <p className="text-sm text-gray-600">Connect your WorqHat account to enable AI features</p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="label">API Key</label>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="wh_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
              className="input-field font-mono text-sm"
            />
            <p className="text-xs text-gray-500 mt-1">
              Your WorqHat API key (starts with "wh_")
            </p>
          </div>

          <div>
            <label className="label">Workflow ID</label>
            <input
              type="text"
              value={workflowId}
              onChange={(e) => setWorkflowId(e.target.value)}
              placeholder="caf3567b-555c-4642-b1fc-37b68e8af8e9"
              className="input-field font-mono text-sm"
            />
            <p className="text-xs text-gray-500 mt-1">
              Your receipt processing workflow ID
            </p>
          </div>

          <div>
            <label className="label">AI Assistant Workflow ID</label>
            <input
              type="text"
              value={aiWorkflowId}
              onChange={(e) => setAiWorkflowId(e.target.value)}
              placeholder="9091fd74-a08e-420f-b1c6-125651a86fc0"
              className="input-field font-mono text-sm"
            />
            <p className="text-xs text-gray-500 mt-1">
              Your AI chat assistant workflow ID (for natural language queries)
            </p>
          </div>

          <div>
            <label className="label">Custom Endpoint URL (Optional)</label>
            <input
              type="text"
              value={customEndpoint}
              onChange={(e) => setCustomEndpoint(e.target.value)}
              placeholder="https://api.worqhat.com/flows/file/your-workflow-id"
              className="input-field font-mono text-sm"
            />
            <p className="text-xs text-gray-500 mt-1">
              Full endpoint URL for your workflow (optional - overrides default)
            </p>
          </div>

          {/* Status Indicator */}
          <div className={`p-4 rounded-lg flex items-start ${
            apiConfig.isConfigured 
              ? 'bg-green-50 border border-green-200' 
              : 'bg-yellow-50 border border-yellow-200'
          }`}>
            {apiConfig.isConfigured ? (
              <>
                <CheckCircle className="w-5 h-5 text-green-600 mr-3 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-green-900">API Configured</p>
                  <p className="text-sm text-green-700 mt-1">
                    Your WorqHat API is connected and ready to use
                  </p>
                </div>
              </>
            ) : (
              <>
                <AlertCircle className="w-5 h-5 text-yellow-600 mr-3 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-yellow-900">API Not Configured</p>
                  <p className="text-sm text-yellow-700 mt-1">
                    Please enter your API credentials to enable AI features
                  </p>
                </div>
              </>
            )}
          </div>

          <button
            onClick={handleSave}
            disabled={!apiKey || !workflowId}
            className="btn-primary w-full"
          >
            {saved ? (
              <>
                <CheckCircle className="w-5 h-5 inline mr-2" />
                Saved Successfully!
              </>
            ) : (
              <>
                <Save className="w-5 h-5 inline mr-2" />
                Save Configuration
              </>
            )}
          </button>
        </div>
      </div>

      {/* Example Configuration */}
      <div className="card bg-blue-50 border border-blue-200">
        <div className="flex items-center mb-4">
          <div className="p-2 bg-blue-100 rounded-lg mr-3">
            <Workflow className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-blue-900">Example Configuration</h3>
            <p className="text-sm text-blue-700">Reference values from your WorqHat setup</p>
          </div>
        </div>

        <div className="space-y-3">
          <div className="bg-white rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-medium text-gray-600">API Key Example</p>
              <button
                onClick={() => handleCopy(exampleApiKey)}
                className="text-xs text-blue-600 hover:text-blue-800 flex items-center"
              >
                {copied ? (
                  <>
                    <Check className="w-3 h-3 mr-1" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3 mr-1" />
                    Copy
                  </>
                )}
              </button>
            </div>
            <code className="text-xs text-gray-800 font-mono break-all">{exampleApiKey}</code>
          </div>

          <div className="bg-white rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-medium text-gray-600">Workflow ID Example</p>
              <button
                onClick={() => handleCopy(exampleWorkflowId)}
                className="text-xs text-blue-600 hover:text-blue-800 flex items-center"
              >
                {copied ? (
                  <>
                    <Check className="w-3 h-3 mr-1" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3 mr-1" />
                    Copy
                  </>
                )}
              </button>
            </div>
            <code className="text-xs text-gray-800 font-mono break-all">{exampleWorkflowId}</code>
          </div>

          <div className="bg-white rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-medium text-gray-600">AI Workflow ID Example</p>
              <button
                onClick={() => handleCopy(exampleAiWorkflowId)}
                className="text-xs text-blue-600 hover:text-blue-800 flex items-center"
              >
                {copied ? (
                  <>
                    <Check className="w-3 h-3 mr-1" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3 mr-1" />
                    Copy
                  </>
                )}
              </button>
            </div>
            <code className="text-xs text-gray-800 font-mono break-all">{exampleAiWorkflowId}</code>
          </div>

          <div className="bg-white rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-medium text-gray-600">Full Endpoint Example</p>
              <button
                onClick={() => handleCopy(exampleEndpoint)}
                className="text-xs text-blue-600 hover:text-blue-800 flex items-center"
              >
                {copied ? (
                  <>
                    <Check className="w-3 h-3 mr-1" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3 mr-1" />
                    Copy
                  </>
                )}
              </button>
            </div>
            <code className="text-xs text-gray-800 font-mono break-all">{exampleEndpoint}</code>
            <p className="text-xs text-gray-500 mt-2">
              Use this format if you want to specify a custom endpoint URL
            </p>
          </div>
        </div>
      </div>

      {/* User Profile */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">User Profile</h3>
        <div className="space-y-4">
          <div>
            <label className="label">Name</label>
            <input
              type="text"
              value={currentUser.name}
              readOnly
              className="input-field bg-gray-50"
            />
          </div>
          <div>
            <label className="label">Email</label>
            <input
              type="email"
              value={currentUser.email}
              readOnly
              className="input-field bg-gray-50"
            />
          </div>
          <div>
            <label className="label">Timezone</label>
            <input
              type="text"
              value={currentUser.timezone}
              readOnly
              className="input-field bg-gray-50"
            />
          </div>
          <div>
            <label className="label">User ID</label>
            <input
              type="text"
              value={currentUser.id}
              readOnly
              className="input-field bg-gray-50 font-mono text-sm"
            />
          </div>
        </div>
      </div>

      {/* Instructions */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-3">How to get your API credentials</h3>
        <ol className="space-y-2 text-sm text-gray-700">
          <li className="flex items-start">
            <span className="font-bold mr-2">1.</span>
            <span>Log in to your <a href="https://app.worqhat.com" target="_blank" rel="noopener noreferrer" className="text-primary-600 hover:underline">WorqHat account</a></span>
          </li>
          <li className="flex items-start">
            <span className="font-bold mr-2">2.</span>
            <span>Navigate to Settings → API Keys and copy your API key</span>
          </li>
          <li className="flex items-start">
            <span className="font-bold mr-2">3.</span>
            <span>Go to Workflows and create or open your receipt processing workflow</span>
          </li>
          <li className="flex items-start">
            <span className="font-bold mr-2">4.</span>
            <span>Copy the Workflow ID from the workflow settings or endpoint URL</span>
          </li>
          <li className="flex items-start">
            <span className="font-bold mr-2">5.</span>
            <span>Paste both values in the form above and click Save</span>
          </li>
        </ol>
      </div>
    </div>
  );
};

export default Settings;
