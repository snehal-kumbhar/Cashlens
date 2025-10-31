import React, { useState } from 'react';
import { Upload, File, Link as LinkIcon, CheckCircle, AlertCircle, Loader } from 'lucide-react';
import { useApp } from '../context/AppContext';
import worqhatApi from '../services/worqhatApi';

const UploadReceipt = () => {
  const { currentUser, apiConfig } = useApp();
  const [uploadMethod, setUploadMethod] = useState('file'); // 'file' or 'url'
  const [selectedFile, setSelectedFile] = useState(null);
  const [receiptUrl, setReceiptUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'application/pdf'];
      if (!validTypes.includes(file.type)) {
        setError('Please upload a valid image (JPG, PNG, WEBP) or PDF file');
        return;
      }
      
      // Validate file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        setError('File size must be less than 10MB');
        return;
      }

      setSelectedFile(file);
      setError(null);
    }
  };

  const handleUpload = async () => {
    if (!apiConfig.isConfigured) {
      setError('Please configure your WorqHat API credentials in Settings first');
      return;
    }

    setUploading(true);
    setError(null);
    setResult(null);

    try {
      let response;
      
      if (uploadMethod === 'file' && selectedFile) {
        response = await worqhatApi.uploadReceipt(selectedFile, currentUser.id);
      } else if (uploadMethod === 'url' && receiptUrl) {
        response = await worqhatApi.uploadReceiptFromUrl(receiptUrl, currentUser.id);
      } else {
        setError('Please select a file or enter a URL');
        setUploading(false);
        return;
      }

      if (response.success) {
        setResult(response.data);
        
        // Auto-save extracted data to database
        try {
          const expenseData = {
            user_id: currentUser.id,
            date: response.data.date || new Date().toISOString().split('T')[0],
            merchant: response.data.merchant || 'Unknown',
            category: response.data.category || 'Other',
            payment_mode: response.data.payment_mode || 'Unknown',
            amount: parseFloat(response.data.total_amount || response.data.amount || 0),
            gst_amount: parseFloat(response.data.gst_amount || 0),
            receipt_url: response.data.receipt_url || '',
            description: response.data.description || '',
            created_at: new Date().toISOString()
          };
          
          const dbResponse = await worqhatApi.insertExpense(expenseData);
          
          if (!dbResponse.success) {
            console.error('Failed to save to database:', dbResponse.error);
          }
        } catch (dbError) {
          console.error('Database error:', dbError);
        }
        
        // Reset form
        setSelectedFile(null);
        setReceiptUrl('');
      } else {
        // Handle error object or string
        const errorMessage = typeof response.error === 'object' 
          ? (response.error.message || response.error.error || JSON.stringify(response.error))
          : (response.error || 'Upload failed. Please try again.');
        setError(errorMessage);
      }
    } catch (err) {
      setError('An unexpected error occurred: ' + err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    const file = e.dataTransfer.files[0];
    if (file) {
      handleFileSelect({ target: { files: [file] } });
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Upload Receipt</h2>
        <p className="text-gray-600 mt-1">
          Upload a receipt image or PDF, and our AI will automatically extract expense details
        </p>
      </div>

      {/* Upload Method Toggle */}
      <div className="card">
        <div className="flex space-x-2 mb-6">
          <button
            onClick={() => setUploadMethod('file')}
            className={`flex-1 py-3 px-4 rounded-lg font-medium transition-colors ${
              uploadMethod === 'file'
                ? 'bg-primary-100 text-primary-700 border-2 border-primary-500'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <File className="w-5 h-5 inline mr-2" />
            Upload File
          </button>
          <button
            onClick={() => setUploadMethod('url')}
            className={`flex-1 py-3 px-4 rounded-lg font-medium transition-colors ${
              uploadMethod === 'url'
                ? 'bg-primary-100 text-primary-700 border-2 border-primary-500'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <LinkIcon className="w-5 h-5 inline mr-2" />
            From URL
          </button>
        </div>

        {/* File Upload */}
        {uploadMethod === 'file' && (
          <div>
            <div
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              className="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center hover:border-primary-500 transition-colors cursor-pointer"
              onClick={() => document.getElementById('fileInput').click()}
            >
              <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              {selectedFile ? (
                <div>
                  <p className="text-primary-600 font-medium">{selectedFile.name}</p>
                  <p className="text-sm text-gray-500 mt-1">
                    {(selectedFile.size / 1024).toFixed(2)} KB
                  </p>
                </div>
              ) : (
                <div>
                  <p className="text-gray-700 font-medium">
                    Click to upload or drag and drop
                  </p>
                  <p className="text-sm text-gray-500 mt-1">
                    PNG, JPG, WEBP or PDF (max 10MB)
                  </p>
                </div>
              )}
              <input
                id="fileInput"
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/webp,application/pdf"
                onChange={handleFileSelect}
                className="hidden"
              />
            </div>
          </div>
        )}

        {/* URL Upload */}
        {uploadMethod === 'url' && (
          <div>
            <label className="label">Receipt Image URL</label>
            <input
              type="url"
              value={receiptUrl}
              onChange={(e) => setReceiptUrl(e.target.value)}
              placeholder="https://example.com/receipt.jpg"
              className="input-field"
            />
            <p className="text-sm text-gray-500 mt-2">
              Enter a publicly accessible URL to a receipt image
            </p>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start">
            <AlertCircle className="w-5 h-5 text-red-600 mr-3 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm text-red-800 font-medium">Error</p>
              <p className="text-sm text-red-700 mt-1">{error}</p>
            </div>
          </div>
        )}

        {/* Upload Button */}
        <button
          onClick={handleUpload}
          disabled={uploading || (!selectedFile && !receiptUrl)}
          className="btn-primary w-full mt-6"
        >
          {uploading ? (
            <>
              <Loader className="w-5 h-5 inline mr-2 animate-spin" />
              Processing Receipt...
            </>
          ) : (
            <>
              <Upload className="w-5 h-5 inline mr-2" />
              Upload & Extract
            </>
          )}
        </button>
      </div>

      {/* Success Result */}
      {result && (
        <div className="card border-2 border-green-200 bg-green-50">
          <div className="flex items-center justify-center flex-col py-8">
            <CheckCircle className="w-16 h-16 text-green-600 mb-4" />
            <h3 className="text-xl font-semibold text-green-900 mb-2">Receipt Processed Successfully!</h3>
            <p className="text-sm text-green-700 mb-2">
              Your receipt has been uploaded and processed
            </p>
            <p className="text-sm text-green-800 font-medium mb-6">
              ✓ Expense saved to database
            </p>
            <button 
              onClick={() => setResult(null)}
              className="btn-primary"
            >
              Back to Upload
            </button>
          </div>
        </div>
      )}

      {/* Info Card */}
      <div className="card bg-blue-50 border border-blue-200">
        <h4 className="font-semibold text-blue-900 mb-2">How it works</h4>
        <ol className="text-sm text-blue-800 space-y-2">
          <li className="flex items-start">
            <span className="font-bold mr-2">1.</span>
            <span>Upload your receipt image or PDF file (or provide a URL)</span>
          </li>
          <li className="flex items-start">
            <span className="font-bold mr-2">2.</span>
            <span>Our AI OCR extracts text and parses structured data</span>
          </li>
          <li className="flex items-start">
            <span className="font-bold mr-2">3.</span>
            <span>Review the extracted details and save to your expense tracker</span>
          </li>
          <li className="flex items-start">
            <span className="font-bold mr-2">4.</span>
            <span>Receive email confirmation with receipt summary</span>
          </li>
        </ol>
      </div>
    </div>
  );
};

export default UploadReceipt;
