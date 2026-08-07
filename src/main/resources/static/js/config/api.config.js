/**
 * ============================================================
 * API CONFIGURATION
 * Base URL, headers, timeout settings
 * ============================================================
 */

const API_CONFIG = {
  BASE_URL: 'http://localhost:8088/api',
  TIMEOUT: 10000, // 10 seconds
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000, // 1 second
};

export default API_CONFIG;
