// server/server.js - Production-ready version
import express from 'express';
import cors from 'cors';
import Anthropic from '@anthropic-ai/sdk';
import dotenv from 'dotenv';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';

dotenv.config();

// Validate required environment variables
const apiKey = process.env.ANTHROPIC_API_KEY;
if (!apiKey) {
  console.error('ERROR: ANTHROPIC_API_KEY is required but not set in environment variables');
  process.exit(1);
}

const app = express();

// Security: Add security headers
app.use(helmet());

// Security: Configure CORS properly
const allowedOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(',').map(origin => origin.trim())
  : ['http://localhost:5173', 'http://127.0.0.1:5173'];

// For development, allow all origins; for production, use allowedOrigins
const corsOptions = process.env.NODE_ENV === 'production'
  ? { origin: allowedOrigins, credentials: true }
  : { origin: true, credentials: true };

app.use(cors(corsOptions));

// Security: Limit request body size (prevents large payload attacks)
app.use(express.json({ limit: '1mb' }));

// Security: Rate limiting to prevent abuse
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: process.env.NODE_ENV === 'production' ? 50 : 100, // Limit each IP to 50 requests per 15min in production
  message: { error: 'Too many requests, please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});

app.use('/api/', limiter);

// Initialize Anthropic client
const anthropic = new Anthropic({ apiKey });

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// Claude API proxy endpoint
app.post('/api/claude', async (req, res) => {
  try {
    const { messages, max_tokens } = req.body;

    // Input validation
    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({
        error: 'Invalid request: messages array is required and must not be empty'
      });
    }

    // Validate max_tokens
    const tokens = max_tokens || 4000;
    if (tokens < 1 || tokens > 8192) {
      return res.status(400).json({
        error: 'Invalid request: max_tokens must be between 1 and 8192'
      });
    }

    // Validate message structure
    for (const msg of messages) {
      if (!msg.role || !msg.content) {
        return res.status(400).json({
          error: 'Invalid request: each message must have role and content'
        });
      }
      if (!['user', 'assistant'].includes(msg.role)) {
        return res.status(400).json({
          error: 'Invalid request: message role must be "user" or "assistant"'
        });
      }
    }

    // Call Anthropic API
    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: tokens,
      messages: messages,
    });

    res.json(response);
  } catch (error) {
    console.error('API Error:', error.message);

    // Don't expose internal error details in production
    if (process.env.NODE_ENV === 'production') {
      res.status(500).json({
        error: 'An error occurred processing your request'
      });
    } else {
      res.status(500).json({
        error: error.message,
        type: error.constructor.name
      });
    }
  }
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Server Error:', err.message);
  res.status(500).json({
    error: process.env.NODE_ENV === 'production'
      ? 'Internal server error'
      : err.message
  });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔒 CORS allowed origins:`, allowedOrigins);
});
