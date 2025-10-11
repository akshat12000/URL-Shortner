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

// Get cache statistics from a backend server
const getBackendCacheStats = async (backend) => {
  try {
    const fetch = (await import('node-fetch')).default;
    const response = await fetch(`${backend.url}/cache/stats`, { 
      method: 'GET',
      timeout: 2000 
    });
    if (response.ok) {
      return await response.json();
    }
    return null;
  } catch (error) {
    return null;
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
  
  // Get cache statistics from all backends
  const backendDetails = await Promise.all(
    backends.map(async (backend) => {
      const isHealthy = await checkBackendHealth(backend);
      const cacheStats = isHealthy ? await getBackendCacheStats(backend) : null;
      
      return {
        name: backend.name,
        url: backend.url,
        healthy: isHealthy,
        cache: cacheStats ? {
          hitRate: cacheStats.cacheStats.hitRate,
          totalRequests: cacheStats.cacheStats.totalRequests,
          cachedItems: cacheStats.cacheStats.size,
          capacity: cacheStats.cacheStats.capacity
        } : null
      };
    })
  );

  // Calculate overall cache statistics
  const totalCacheRequests = backendDetails
    .filter(b => b.cache)
    .reduce((sum, b) => sum + b.cache.totalRequests, 0);
  
  const totalCacheHits = backendDetails
    .filter(b => b.cache)
    .reduce((sum, b) => {
      const hitRate = parseFloat(b.cache.hitRate.replace('%', ''));
      return sum + (b.cache.totalRequests * hitRate / 100);
    }, 0);

  const overallHitRate = totalCacheRequests > 0 
    ? ((totalCacheHits / totalCacheRequests) * 100).toFixed(2) + '%' 
    : '0%';

  res.json({
    loadBalancer: 'healthy',
    timestamp: new Date().toISOString(),
    totalBackends: backends.length,
    healthyBackends: healthyBackends.length,
    cacheOverview: {
      overallHitRate: overallHitRate,
      totalRequests: totalCacheRequests,
      totalCachedItems: backendDetails
        .filter(b => b.cache)
        .reduce((sum, b) => sum + b.cache.cachedItems, 0)
    },
    backends: backendDetails
  });
});

// Cache statistics endpoint for all backends
app.get('/cache/overview', async (req, res) => {
  const cacheDetails = await Promise.all(
    backends.map(async (backend) => {
      const isHealthy = await checkBackendHealth(backend);
      const cacheStats = isHealthy ? await getBackendCacheStats(backend) : null;
      
      return {
        server: backend.name,
        url: backend.url,
        healthy: isHealthy,
        cacheStats: cacheStats ? cacheStats.cacheStats : null,
        cachedUrls: cacheStats ? cacheStats.cachedUrls : []
      };
    })
  );

  res.json({
    timestamp: new Date().toISOString(),
    backends: cacheDetails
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