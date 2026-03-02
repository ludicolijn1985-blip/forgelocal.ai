/**
 * Vercel Serverless Function — Groq API Proxy
 * 
 * Routes browser requests to Groq API to avoid CORS issues.
 * Supports both chat completions and API key validation.
 * 
 * Endpoint: POST /api/groq
 * Body: { model, messages, apiKey, temperature?, max_tokens?, provider? }
 */

export default async function handler(req, res) {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // Handle preflight
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { model, messages, apiKey, temperature, max_tokens, provider } = req.body;

    if (!apiKey) {
      return res.status(400).json({ error: 'API key is required' });
    }

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: 'Messages array is required' });
    }

    // Determine the target API based on provider
    let url = 'https://api.groq.com/openai/v1/chat/completions';
    let headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    };
    let body = {
      model: model || 'llama-3.3-70b-versatile',
      messages,
      temperature: temperature ?? 0.3,
      max_tokens: max_tokens ?? 4000,
    };

    if (provider === 'openai') {
      url = 'https://api.openai.com/v1/chat/completions';
    } else if (provider === 'grok') {
      url = 'https://api.x.ai/v1/chat/completions';
    } else if (provider === 'anthropic') {
      url = 'https://api.anthropic.com/v1/messages';
      headers = {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      };
      body = {
        model: model || 'claude-sonnet-4-20250514',
        messages,
        max_tokens: max_tokens ?? 4000,
      };
    }

    const response = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error: data.error?.message || data.error || `API returned ${response.status}`,
        details: data,
      });
    }

    return res.status(200).json(data);
  } catch (error) {
    console.error('Proxy error:', error);
    return res.status(500).json({
      error: 'Internal proxy error',
      message: error.message || 'Unknown error',
    });
  }
}
