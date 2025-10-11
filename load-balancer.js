const express = require('express');
const httpProxy = require('http-proxy-middleware');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS for all origins
app.use(cors());

// Backend server configurations
const backends = [
  { url: 'http://localhost:5001', name: 'Server-1' },
  { url: 'http://localhost:5002', name: 'Server-2' },
  { url: 'http://localhost:5003', name: 'Server-3' }
];

let currentBackendIndex = 0;

// Round-robin load balancing function
const getNextBackend = () => {
  const backend = backends[currentBackendIndex];
  currentBackendIndex = (currentBackendIndex + 1) % backends.length;
  return backend;
};

// Health check for backend servers
const checkBackendHealth = async (backend) => {
  try {
    const fetch = (await import('node-fetch')).default;
    const response = await fetch(`${backend.url}/health`, { 
      method: 'GET',
      timeout: 2000 
    });
    return response.ok;
  } catch (error) {
    return false;
  }
};

// Get healthy backends
const getHealthyBackends = async () => {
  const healthyBackends = [];
  for (const backend of backends) {
    const isHealthy = await checkBackendHealth(backend);
    if (isHealthy) {
      healthyBackends.push(backend);
    }
  }
  return healthyBackends;
};

// Load balancer info endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'URL Shortener Load Balancer',
    backends: backends.map(b => b.name),
    status: 'running'
  });
});

// Health check endpoint for load balancer
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// Load balancer status endpoint
app.get('/status', async (req, res) => {
  const healthyBackends = await getHealthyBackends();
  res.json({
    loadBalancer: 'healthy',
    totalBackends: backends.length,
    healthyBackends: healthyBackends.length,
    backends: await Promise.all(
      backends.map(async (backend) => ({
        name: backend.name,
        url: backend.url,
        healthy: await checkBackendHealth(backend)
      }))
    )
  });
});

// Custom proxy middleware with load balancing
const customProxy = (req, res) => {
  const backend = getNextBackend();
  
  console.log(`[${new Date().toISOString()}] Routing ${req.method} ${req.path} to ${backend.name} (${backend.url})`);
  
  const proxy = httpProxy.createProxyMiddleware({
    target: backend.url,
    changeOrigin: true,
    onError: (err, req, res) => {
      console.error(`Error proxying to ${backend.name}:`, err.message);
      res.status(503).json({ 
        error: 'Service temporarily unavailable',
        backend: backend.name 
      });
    },
    onProxyReq: (proxyReq, req, res) => {
      // Add custom headers to track which backend is being used
      proxyReq.setHeader('X-Load-Balancer', 'URL-Shortener-LB');
      proxyReq.setHeader('X-Backend-Server', backend.name);
    },
    onProxyRes: (proxyRes, req, res) => {
      // Add response headers to indicate which backend served the request
      res.setHeader('X-Served-By', backend.name);
      res.setHeader('X-Load-Balancer', 'URL-Shortener-LB');
    }
  });
  
  proxy(req, res);
};

// Route all API calls through the load balancer
app.use('/api', customProxy);

// Route short URL redirects through the load balancer
app.get('/:code', customProxy);

// Start the load balancer
app.listen(PORT, () => {
  console.log(`🔀 Load Balancer running on http://localhost:${PORT}`);
  console.log(`📊 Distributing load across ${backends.length} backend servers:`);
  backends.forEach((backend, index) => {
    console.log(`   ${index + 1}. ${backend.name} - ${backend.url}`);
  });
  console.log(`\n💡 Visit http://localhost:${PORT}/status to check backend health`);
});