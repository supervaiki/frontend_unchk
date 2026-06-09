import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import {join} from 'node:path';

const browserDistFolder = join(import.meta.dirname, '../browser');

const app = express();
const angularApp = new AngularNodeAppEngine();

// Parse JSON request bodies
app.use(express.json());

// Enable CORS
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
    return;
  }
  next();
});

// REVERSE PROXY FOR CLIENT INTERACTION WITH REAL EXTERNAL API
// This forwards all /api/v1 requests seamlessly and prevents CORS issues.
app.use('/api/v1', async (req, res) => {
  const targetBase = process.env['API_URL'] || 'http://localhost:8080/api/v1';
  
  // Format the base target URL
  const base = targetBase.endsWith('/') ? targetBase.slice(0, -1) : targetBase;
  const subPath = req.path;
  
  // Build full query string if present
  const queryParams = Object.keys(req.query).length 
    ? '?' + new URLSearchParams(req.query as unknown as Record<string, string>).toString() 
    : '';

    
  const targetUrl = `${base}${subPath}${queryParams}`;

  try {
    const headers = new Headers();
    
    // Hop-by-hop & forbidden headers that Node fetch (undici) rejects or expects to handle itself
    const forbiddenHeaders = [
      'connection',
      'keep-alive',
      'transfer-encoding',
      'te',
      'trailer',
      'upgrade',
      'proxy-authorization',
      'proxy-authenticate',
      'content-length',
      'host'
    ];

    // Forward incoming client headers, skipping forbidden/hop-by-hop ones
    for (const [key, value] of Object.entries(req.headers)) {
      if (value !== undefined && !forbiddenHeaders.includes(key.toLowerCase())) {
        if (Array.isArray(value)) {
          value.forEach(v => headers.append(key, v));
        } else {
          headers.set(key, value);
        }
      }
    }

    // Force Host header to target's host name to avoid routing issues (e.g., Supabase/Heroku)
    const urlObj = new URL(targetUrl);
    headers.set('host', urlObj.host);

    const fetchOptions: RequestInit = {
      method: req.method,
      headers: headers,
    };

    // Forward the JSON body for write requests representation
    if (req.method !== 'GET' && req.method !== 'HEAD' && req.body && Object.keys(req.body).length > 0) {
      fetchOptions.body = JSON.stringify(req.body);
    }

    const response = await fetch(targetUrl, fetchOptions);

    // Set the status from deep API response
    res.status(response.status);

    // Forward API headers safely, bypassing connection management
    response.headers.forEach((value, key) => {
      const lowerKey = key.toLowerCase();
      if (['content-encoding', 'transfer-encoding', 'connection', 'keep-alive'].includes(lowerKey)) {
        return;
      }
      res.setHeader(key, value);
    });

    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      const data = await response.json();
      res.json(data);
    } else {
      const text = await response.text();
      res.send(text);
    }
  } catch (error) {
    console.error(`CORS Proxy error when forwarding to ${targetUrl}:`, error);
    res.status(502).json({
      status: 502,
      error: 'Bad Gateway',
      message: `Impossible de joindre votre serveur d'API externe à l'adresse: ${targetUrl}. Veuillez vérifier que le serveur est démarré et accessible.`,
      details: error instanceof Error ? error.message : String(error)
    });
  }
});

/**
 * Serve static files from /browser
 */
app.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
  }),
);

/**
 * Handle all other requests by rendering the Angular application.
 */
app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then((response) =>
      response ? writeResponseToNodeResponse(response, res) : next(),
    )
    .catch(next);
});

/**
 * Start the server if this module is the main entry point, or it is ran via PM2.
 */
if (isMainModule(import.meta.url) || process.env['pm_id']) {
  const port = process.env['PORT'] || 4000;
  app.listen(port, (error) => {
    if (error) {
      throw error;
    }

    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

/**
 * Request handler used by the Angular CLI (for dev-server and during build) or Firebase Cloud Functions.
 */
export const reqHandler = createNodeRequestHandler(app);
