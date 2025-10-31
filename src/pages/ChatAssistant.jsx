import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Loader, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import worqhatApi from '../services/worqhatApi';

const ChatAssistant = () => {
  const { currentUser, apiConfig } = useApp();
  const [messages, setMessages] = useState([
    {
      id: 1,
      role: 'assistant',
      content: "Hi! I'm your AI expense assistant. Ask me questions like:\n\n• How much did I spend on Food last month?\n• Show me my top 3 merchants\n• What's my total spending this week?\n• How much have I spent on Travel in October?",
      timestamp: new Date()
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const suggestedQueries = [
    "How much did I spend on Food last month?",
    "Show my total expenses this week",
    "What are my top 5 merchants?",
    "How much have I spent on Travel?"
  ];

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;

    if (!apiConfig.isConfigured) {
      // Add error message
      setMessages(prev => [...prev, {
        id: Date.now(),
        role: 'assistant',
        content: 'Please configure your WorqHat API credentials in Settings first.',
        timestamp: new Date(),
        error: true
      }]);
      return;
    }

    const userMessage = {
      id: Date.now(),
      role: 'user',
      content: inputMessage,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);

    try {
      // Call WorqHat AI chat API
      const response = await worqhatApi.chatQuery(inputMessage, currentUser.id);

      if (response.success) {
        // Extract the actual data from the workflow response
        let answer = '';
        
        // Try to extract the nested data
        const workflowData = response.data?.data?.data;
        
        if (workflowData) {
          // Format the data into a readable response
          if (typeof workflowData === 'object') {
            // Handle database query results
            const tableKeys = Object.keys(workflowData);
            if (tableKeys.length > 0) {
              const tableName = tableKeys[0];
              const results = workflowData[tableName];
              
              if (Array.isArray(results) && results.length > 0) {
                // Format the results
                answer = formatQueryResults(inputMessage, results);
              } else {
                answer = "I couldn't find any data matching your query.";
              }
            } else {
              answer = "No results found for your query.";
            }
          } else {
            answer = String(workflowData);
          }
        } else {
          // Fallback to response or message
          answer = response.data?.response || response.data?.message || "I processed your query, but couldn't generate a readable response.";
        }
        
        const assistantMessage = {
          id: Date.now() + 1,
          role: 'assistant',
          content: answer,
          data: response.data,
          timestamp: new Date()
        };
        setMessages(prev => [...prev, assistantMessage]);
      } else {
        // Show error message
        const errorMessage = {
          id: Date.now() + 1,
          role: 'assistant',
          content: `Error: ${response.error}`,
          timestamp: new Date(),
          error: true
        };
        setMessages(prev => [...prev, errorMessage]);
      }
    } catch (error) {
      const errorMessage = {
        id: Date.now() + 1,
        role: 'assistant',
        content: 'Sorry, I encountered an error processing your request. Please try again.',
        timestamp: new Date(),
        error: true
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const formatQueryResults = (query, results) => {
    const lowerQuery = query.toLowerCase();
    
    // If there's a total_spent field
    if (results[0]?.total_spent !== undefined) {
      const total = results[0].total_spent;
      if (total === null || total === 0) {
        return "You haven't spent anything in this category yet.";
      }
      return `You spent ₹${total.toFixed(2)} based on your query.`;
    }
    
    // If there are multiple rows with merchant/category info
    if (results.length > 1 && results[0]?.merchant) {
      let response = "Here are your top results:\n\n";
      results.forEach((row, index) => {
        response += `${index + 1}. ${row.merchant || 'Unknown'} - ₹${row.amount || row.total_amount || 0}\n`;
      });
      return response;
    }
    
    // Generic response with data
    if (results.length === 1) {
      const row = results[0];
      const keys = Object.keys(row);
      let response = "Here's what I found:\n\n";
      keys.forEach(key => {
        if (row[key] !== null && row[key] !== undefined) {
          response += `${key}: ${row[key]}\n`;
        }
      });
      return response;
    }
    
    return `I found ${results.length} results for your query.`;
  };

  const generateMockResponse = (query) => {
    const lowerQuery = query.toLowerCase();
    
    if (lowerQuery.includes('food')) {
      return "You spent ₹6,300 on Food in the last month. This includes 15 transactions across merchants like Cafe Latte, Swiggy, and Starbucks.";
    } else if (lowerQuery.includes('travel')) {
      return "Your Travel expenses for October 2025 total ₹2,450. This includes Uber, Ola, and Metro recharges.";
    } else if (lowerQuery.includes('total') || lowerQuery.includes('spending')) {
      return "Your total spending this month is ₹12,450 across 23 transactions. The top categories are Food (₹6,300), Groceries (₹3,200), and Travel (₹2,450).";
    } else if (lowerQuery.includes('merchant')) {
      return "Your top 5 merchants are:\n1. BigBasket - ₹1,850\n2. Cafe Latte - ₹1,200\n3. Uber - ₹950\n4. Swiggy - ₹820\n5. Starbucks - ₹520";
    } else {
      return "I found some information related to your query. Your recent spending shows ₹12,450 this month across various categories.";
    }
  };

  const handleSuggestedQuery = (query) => {
    setInputMessage(query);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="max-w-4xl mx-auto h-[calc(100vh-12rem)] flex flex-col">
      {/* Header */}
      <div className="mb-4">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-gradient-to-br from-primary-500 to-primary-700 rounded-full">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">AI Assistant</h2>
            <p className="text-gray-600">Ask questions about your expenses in natural language</p>
          </div>
        </div>
      </div>

      {/* Chat Container */}
      <div className="flex-1 card overflow-hidden flex flex-col">
        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex items-start space-x-3 ${
                message.role === 'user' ? 'flex-row-reverse space-x-reverse' : ''
              }`}
            >
              {/* Avatar */}
              <div
                className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                  message.role === 'user'
                    ? 'bg-primary-100'
                    : message.error
                    ? 'bg-red-100'
                    : 'bg-gray-100'
                }`}
              >
                {message.role === 'user' ? (
                  <User className="w-5 h-5 text-primary-700" />
                ) : (
                  <Bot className={`w-5 h-5 ${message.error ? 'text-red-600' : 'text-gray-700'}`} />
                )}
              </div>

              {/* Message Content */}
              <div
                className={`flex-1 max-w-2xl ${
                  message.role === 'user' ? 'text-right' : 'text-left'
                }`}
              >
                <div
                  className={`inline-block px-4 py-3 rounded-lg ${
                    message.role === 'user'
                      ? 'bg-primary-600 text-white'
                      : message.error
                      ? 'bg-red-50 text-red-900 border border-red-200'
                      : 'bg-gray-100 text-gray-900'
                  }`}
                >
                  <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                </div>
                <p className="text-xs text-gray-500 mt-1 px-1">
                  {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </div>
          ))}

          {/* Loading indicator */}
          {isLoading && (
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
                <Bot className="w-5 h-5 text-gray-700" />
              </div>
              <div className="bg-gray-100 px-4 py-3 rounded-lg">
                <Loader className="w-5 h-5 text-gray-600 animate-spin" />
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Suggested Queries */}
        {messages.length <= 1 && (
          <div className="px-6 pb-4">
            <p className="text-xs text-gray-500 mb-2">Try asking:</p>
            <div className="flex flex-wrap gap-2">
              {suggestedQueries.map((query, index) => (
                <button
                  key={index}
                  onClick={() => handleSuggestedQuery(query)}
                  className="text-xs px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors"
                >
                  {query}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input Area */}
        <div className="border-t border-gray-200 p-4">
          <div className="flex space-x-3">
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask a question about your expenses..."
              className="flex-1 input-field"
              disabled={isLoading}
            />
            <button
              onClick={handleSendMessage}
              disabled={!inputMessage.trim() || isLoading}
              className="btn-primary px-6"
            >
              {isLoading ? (
                <Loader className="w-5 h-5 animate-spin" />
              ) : (
                <Send className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Info */}
      <div className="mt-4 card bg-blue-50 border border-blue-200">
        <p className="text-sm text-blue-800">
          <strong>How it works:</strong> Ask questions in natural language. The AI converts your query into a database search, retrieves the data, and formats a human-friendly answer.
        </p>
      </div>
    </div>
  );
};

export default ChatAssistant;
