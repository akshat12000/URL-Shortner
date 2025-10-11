/**
 * LRU (Least Recently Used) Cache Implementation
 * Stores the most recently accessed URLs for fast retrieval
 */
class LRUCache {
  constructor(capacity = 4) {
    this.capacity = capacity;
    this.cache = new Map();
    this.hits = 0;
    this.misses = 0;
    this.evictions = 0;
  }

  /**
   * Get a URL from cache
   * @param {string} key - The URL code
   * @returns {Object|null} - The cached URL object or null if not found
   */
  get(key) {
    if (this.cache.has(key)) {
      // Move to end (most recently used)
      const value = this.cache.get(key);
      this.cache.delete(key);
      this.cache.set(key, value);
      this.hits++;
      
      console.log(`🟢 Cache HIT for key: ${key}`);
      return value;
    }
    
    this.misses++;
    console.log(`🔴 Cache MISS for key: ${key}`);
    return null;
  }

  /**
   * Put a URL into cache
   * @param {string} key - The URL code
   * @param {Object} value - The URL object to cache
   */
  set(key, value) {
    // If key exists, update it and move to end
    if (this.cache.has(key)) {
      this.cache.delete(key);
      this.cache.set(key, value);
      console.log(`🔄 Cache UPDATED for key: ${key}`);
      return;
    }

    // If at capacity, remove least recently used (first item)
    if (this.cache.size >= this.capacity) {
      const firstKey = this.cache.keys().next().value;
      this.cache.delete(firstKey);
      this.evictions++;
      console.log(`🗑️  Cache EVICTED key: ${firstKey} (LRU policy)`);
    }

    // Add new item
    this.cache.set(key, value);
    console.log(`✅ Cache SET for key: ${key}`);
  }

  /**
   * Update an existing item in cache (doesn't affect hit/miss stats)
   * @param {string} key - The URL code
   * @param {Object} value - The updated URL object
   */
  update(key, value) {
    if (this.cache.has(key)) {
      this.cache.delete(key);
      this.cache.set(key, value);
      console.log(`🔄 Cache UPDATED for key: ${key} (no stats impact)`);
      return true;
    }
    return false;
  }

  /**
   * Remove a URL from cache
   * @param {string} key - The URL code to remove
   */
  delete(key) {
    if (this.cache.has(key)) {
      this.cache.delete(key);
      console.log(`❌ Cache DELETED key: ${key}`);
      return true;
    }
    return false;
  }

  /**
   * Clear all cache entries
   */
  clear() {
    const size = this.cache.size;
    this.cache.clear();
    console.log(`🧹 Cache CLEARED (${size} items removed)`);
  }

  /**
   * Get cache statistics
   * @returns {Object} - Cache statistics
   */
  getStats() {
    const total = this.hits + this.misses;
    const hitRate = total > 0 ? ((this.hits / total) * 100).toFixed(2) : 0;
    const missRate = total > 0 ? ((this.misses / total) * 100).toFixed(2) : 0;

    return {
      capacity: this.capacity,
      size: this.cache.size,
      hits: this.hits,
      misses: this.misses,
      evictions: this.evictions,
      hitRate: `${hitRate}%`,
      missRate: `${missRate}%`,
      totalRequests: total
    };
  }

  /**
   * Get all cached items (for debugging/monitoring)
   * @returns {Array} - Array of cached items with metadata
   */
  getAllItems() {
    const items = [];
    let position = 1;
    
    for (const [key, value] of this.cache) {
      items.push({
        position: position,
        key: key,
        originalUrl: value.originalUrl,
        shortUrl: value.shortUrl,
        clicks: value.clicks,
        isLRU: position === 1, // First item is least recently used
        isMRU: position === this.cache.size // Last item is most recently used
      });
      position++;
    }
    
    return items;
  }

  /**
   * Get cache size
   * @returns {number} - Current number of items in cache
   */
  size() {
    return this.cache.size;
  }

  /**
   * Check if cache has a key
   * @param {string} key - The URL code to check
   * @returns {boolean} - True if key exists in cache
   */
  has(key) {
    return this.cache.has(key);
  }
}

module.exports = LRUCache;