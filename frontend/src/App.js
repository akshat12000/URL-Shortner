import React, { useState, useEffect } from 'react';
import axios from 'axios';

const App = () => {
  const [originalUrl, setOriginalUrl] = useState('');
  const [shortUrl, setShortUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [urls, setUrls] = useState([]);

  const API_BASE_URL = 'http://localhost:5000';

  // Fetch all URLs on component mount
  useEffect(() => {
    fetchUrls();
  }, []);

  const fetchUrls = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/url`);
      setUrls(response.data);
    } catch (error) {
      console.error('Error fetching URLs:', error);
    }
  };

  const validateUrl = (url) => {
    const pattern = new RegExp(
      '^(https?:\\/\\/)?' + // protocol
      '((([a-z\\d]([a-z\\d-]*[a-z\\d])*)\\.)+[a-z]{2,}|' + // domain name
      '((\\d{1,3}\\.){3}\\d{1,3}))' + // OR ip (v4) address
      '(\\:\\d+)?(\\/[-a-z\\d%_.~+]*)*' + // port and path
      '(\\?[;&a-z\\d%_.~+=-]*)?' + // query string
      '(\\#[-a-z\\d_]*)?$',
      'i'
    );
    return !!pattern.test(url);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!originalUrl.trim()) {
      setError('Please enter a URL');
      return;
    }

    let urlToShorten = originalUrl.trim();
    
    // Add protocol if missing
    if (!urlToShorten.startsWith('http://') && !urlToShorten.startsWith('https://')) {
      urlToShorten = 'https://' + urlToShorten;
    }

    if (!validateUrl(urlToShorten)) {
      setError('Please enter a valid URL');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await axios.post(`${API_BASE_URL}/api/url/shorten`, {
        originalUrl: urlToShorten
      });

      setShortUrl(response.data.shortUrl);
      setOriginalUrl('');
      
      // Refresh the URLs list
      fetchUrls();
      
    } catch (error) {
      setError('Error creating short URL. Please try again.');
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      alert('Copied to clipboard!');
    } catch (error) {
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = text;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      alert('Copied to clipboard!');
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <div className="app">
      <div className="container">
        <h1 className="title">🔗 URL Shortener</h1>
        
        <form onSubmit={handleSubmit} className="url-form">
          <div className="form-group">
            <input
              type="text"
              value={originalUrl}
              onChange={(e) => setOriginalUrl(e.target.value)}
              placeholder="Enter URL to shorten (e.g., google.com or https://google.com)"
              className="form-input"
              disabled={loading}
            />
          </div>
          
          <button type="submit" className="btn" disabled={loading}>
            {loading ? 'Shortening...' : 'Shorten URL'}
          </button>
          
          {error && <div className="error">{error}</div>}
        </form>

        {shortUrl && (
          <div className="result">
            <h3>✅ URL Shortened Successfully!</h3>
            <div className="url-item">
              <a 
                href={shortUrl} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="url-link"
              >
                {shortUrl}
              </a>
              <button 
                onClick={() => copyToClipboard(shortUrl)}
                className="copy-btn"
              >
                Copy
              </button>
            </div>
          </div>
        )}

        {urls.length > 0 && (
          <div className="result">
            <h3>📋 Recent URLs ({urls.length})</h3>
            {urls.slice(0, 10).map((url) => (
              <div key={url._id}>
                <div className="url-item">
                  <a 
                    href={url.shortUrl} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="url-link"
                  >
                    {url.shortUrl}
                  </a>
                  <button 
                    onClick={() => copyToClipboard(url.shortUrl)}
                    className="copy-btn"
                  >
                    Copy
                  </button>
                </div>
                <div className="stats">
                  Original: {url.originalUrl.length > 50 ? url.originalUrl.substring(0, 50) + '...' : url.originalUrl} | 
                  Clicks: {url.clicks} | 
                  Created: {formatDate(url.createdAt)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default App;