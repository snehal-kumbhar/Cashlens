import express from 'express';
import cors from 'cors';
import multer from 'multer';
import axios from 'axios';
import FormData from 'form-data';

const app = express();
const upload = multer({ storage: multer.memoryStorage() });

// Enable CORS for frontend - allow both localhost and 127.0.0.1 from any port
app.use(cors({
  origin: function(origin, callback) {
    // Allow requests with no origin (like mobile apps, curl, postman)
    if (!origin) return callback(null, true);
    
    // Allow localhost and 127.0.0.1 from any port
    if (origin.match(/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/)) {
      return callback(null, true);
    }
    
    callback(new Error('Not allowed by CORS'));
  },
  credentials: true
}));

app.use(express.json());

const WORQHAT_BASE_URL = 'https://api.worqhat.com';

// Proxy endpoint for file upload
app.post('/flows/file/:workflowId', upload.single('file'), async (req, res) => {
  try {
    const { workflowId } = req.params;
    const apiKey = req.headers['x-api-key'];
    
    console.log(`📤 File upload request received for workflow: ${workflowId}`);
    console.log(`   File: ${req.file ? req.file.originalname : 'No file'}`);
    console.log(`   Body: ${JSON.stringify(req.body)}`);
    
    if (!apiKey) {
      return res.status(401).json({ error: 'API key required in x-api-key header' });
    }

    const formData = new FormData();
    
    // Handle file upload
    if (req.file) {
      formData.append('file', req.file.buffer, {
        filename: req.file.originalname,
        contentType: req.file.mimetype
      });
      console.log(`   ✓ File added to form data`);
    }
    
    // Handle URL upload (from body since multer handles multipart)
    if (req.body.url) {
      formData.append('url', req.body.url);
      console.log(`   ✓ URL added to form data`);
    }
    
    // Add userId if present
    if (req.body.userId) {
      formData.append('userId', req.body.userId);
      console.log(`   ✓ UserId added to form data`);
    }
    
    // Add name if present
    if (req.body.name) {
      formData.append('name', req.body.name);
      console.log(`   ✓ Name added: ${req.body.name}`);
    }

    console.log(`🚀 Forwarding to Worqhat API...`);
    
    const response = await axios.post(
      `${WORQHAT_BASE_URL}/flows/file/${workflowId}`,
      formData,
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          ...formData.getHeaders()
        }
      }
    );

    console.log(`✅ Success! Status: ${response.status}`);
    res.json(response.data);
  } catch (error) {
    console.error('❌ Proxy error:', error.response?.data || error.message);
    res.status(error.response?.status || 500).json({
      error: error.response?.data || { message: error.message }
    });
  }
});

// Proxy endpoint for DB operations
app.post('/db/:operation', async (req, res) => {
  try {
    const { operation } = req.params;
    const apiKey = req.headers['x-api-key'];
    
    console.log(`💾 Database ${operation} request received`);
    console.log(`   Table: ${req.body.table}`);
    if (operation === 'insert' && req.body.data) {
      console.log(`   Inserting: ${req.body.data.merchant || 'N/A'} - ₹${req.body.data.amount || 0}`);
    }
    
    if (!apiKey) {
      return res.status(401).json({ error: 'API key required in x-api-key header' });
    }

    console.log(`🚀 Forwarding to Worqhat DB...`);
    
    const response = await axios.post(
      `${WORQHAT_BASE_URL}/db/${operation}`,
      req.body,
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        }
      }
    );

    console.log(`✅ Database ${operation} successful`);
    res.json(response.data);
  } catch (error) {
    console.error(`❌ Database ${req.params.operation} error:`, error.response?.data || error.message);
    res.status(error.response?.status || 500).json({
      error: error.response?.data || { message: error.message }
    });
  }
});

// Proxy endpoint for trigger workflows (AI Assistant)
app.post('/flows/trigger/:workflowId', async (req, res) => {
  try {
    const { workflowId } = req.params;
    const apiKey = req.headers['x-api-key'];
    
    console.log(`💬 AI Assistant query received for workflow: ${workflowId}`);
    console.log(`   Query: ${req.body.query}`);
    console.log(`   Full payload:`, JSON.stringify(req.body, null, 2));
    
    if (!apiKey) {
      return res.status(401).json({ error: 'API key required in x-api-key header' });
    }

    console.log(`🚀 Forwarding to Worqhat AI workflow...`);
    console.log(`   URL: ${WORQHAT_BASE_URL}/flows/trigger/${workflowId}`);
    console.log(`   API Key: ${apiKey.substring(0, 10)}...`);
    
    const response = await axios.post(
      `${WORQHAT_BASE_URL}/flows/trigger/${workflowId}`,
      req.body,
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        }
      }
    );

    console.log(`✅ AI response received:`, JSON.stringify(response.data, null, 2));
    res.json(response.data);
  } catch (error) {
    console.error('❌ AI query error:');
    console.error('   Status:', error.response?.status);
    console.error('   Data:', JSON.stringify(error.response?.data, null, 2));
    console.error('   Message:', error.message);
    res.status(error.response?.status || 500).json({
      error: error.response?.data || { message: error.message }
    });
  }
});

// Proxy endpoint for text workflows
app.post('/flows/text/:workflowId', async (req, res) => {
  try {
    const { workflowId } = req.params;
    const apiKey = req.headers['x-api-key'];
    
    if (!apiKey) {
      return res.status(401).json({ error: 'API key required in x-api-key header' });
    }

    console.log(`Proxying text workflow: ${workflowId}`);
    
    const response = await axios.post(
      `${WORQHAT_BASE_URL}/flows/text/${workflowId}`,
      req.body,
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        }
      }
    );

    res.json(response.data);
  } catch (error) {
    console.error('Proxy error:', error.response?.data || error.message);
    res.status(error.response?.status || 500).json({
      error: error.response?.data || { message: error.message }
    });
  }
});

const PORT = 3001;
app.listen(PORT, () => {
  console.log(`✅ Proxy server running on http://localhost:${PORT}`);
  console.log('This server will forward requests to Worqhat API without CORS issues');
});
