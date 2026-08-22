/**
 * ============================================================
 * FETCH UTILITY
 * Wrapper cho Fetch API với:
 *  - Async/Await
 *  - Timeout
 *  - Retry
 *  - Auto Auth Header (JWT)
 *  - Error Handling
 *  - Unauthorized Redirect (401)
 *  - Structured Error Response
 * ============================================================
 */

import API_CONFIG from '../config/api.config.js';
import { authService } from '../services/auth.service.js';

/**
 * Tạo fetch request với timeout
 * @param {string} url
 * @param {RequestInit} options
 * @param {number} timeoutMs
 * @returns {Promise<Response>}
 */
function fetchWithTimeout(url, options, timeoutMs = API_CONFIG.TIMEOUT) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  return fetch(url, { ...options, signal: controller.signal })
    .finally(() => clearTimeout(timeoutId));
}

/**
 * Delay helper cho retry
 * @param {number} ms
 */
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Core HTTP Client
 * @param {string} endpoint
 * @param {RequestInit} options
 * @param {Object} config
 * @returns {Promise<any>}
 */
async function request(endpoint, options = {}, config = {}) {
  const {
    retries = API_CONFIG.RETRY_ATTEMPTS,
    retryDelay = API_CONFIG.RETRY_DELAY,
    auth = true,       // Có đính kèm JWT không
    rawResponse = false, // Trả về Response object thay vì parsed JSON
  } = config;

  const url = `${API_CONFIG.BASE_URL}${endpoint}`;

  // Build headers
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  // Đính kèm JWT token nếu cần
  if (auth) {
    const token = authService.getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }

  const requestOptions = {
    ...options,
    headers,
  };

  let lastError;

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const response = await fetchWithTimeout(url, requestOptions);

      // Xử lý 401 Unauthorized → redirect về login
      if (response.status === 401) {
        authService.logout();
        // Nếu không phải trang login thì redirect
        if (!window.location.pathname.includes('/login')) {
          window.location.href = '/pages/login.html?reason=unauthorized';
        }
        throw new ApiError('Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.', 401);
      }

      // Xử lý 403 Forbidden
      if (response.status === 403) {
        throw new ApiError('Bạn không có quyền thực hiện thao tác này.', 403);
      }

      // Xử lý 404 Not Found
      if (response.status === 404) {
        const data = await tryParseJson(response);
        throw new ApiError(data?.message || 'Không tìm thấy tài nguyên.', 404);
      }

      // Xử lý response không thành công
      if (!response.ok) {
        const data = await tryParseJson(response);
        throw new ApiError(
          data?.message || `Lỗi ${response.status}: ${response.statusText}`,
          response.status,
          data
        );
      }

      if (rawResponse) return response;

      // Parse JSON nếu có content
      if (response.status === 204) return null;

      const contentType = response.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        return await response.json();
      }

      return await response.text();

    } catch (error) {
      lastError = error;

      // Không retry nếu là lỗi business (4xx)
      if (error instanceof ApiError && error.status >= 400 && error.status < 500) {
        throw error;
      }

      // Không retry nếu là timeout cancel
      if (error.name === 'AbortError') {
        throw new ApiError('Yêu cầu bị timeout. Vui lòng thử lại.', 408);
      }

      // Không retry nếu hết lần thử
      if (attempt >= retries) break;

      // Chờ trước khi retry (exponential backoff)
      await delay(retryDelay * Math.pow(2, attempt));
      console.warn(`[API] Retry attempt ${attempt + 1} for ${endpoint}`);
    }
  }

  // Nếu là lỗi network (offline)
  if (!navigator.onLine) {
    throw new ApiError('Mất kết nối mạng. Vui lòng kiểm tra internet của bạn.', 0);
  }

  throw lastError || new ApiError('Có lỗi không xác định xảy ra.', 0);
}

/**
 * Helper để parse JSON an toàn
 */
async function tryParseJson(response) {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

/**
 * Custom Error class cho API errors
 */
export class ApiError extends Error {
  constructor(message, status, data = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

/**
 * HTTP Method Helpers
 */
export const http = {
  /**
   * GET request
   * @param {string} endpoint
   * @param {Object} params - Query parameters
   * @param {Object} config
   */
  get(endpoint, params = {}, config = {}) {
    const url = buildUrl(endpoint, params);
    return request(url, { method: 'GET' }, config);
  },

  /**
   * POST request
   * @param {string} endpoint
   * @param {any} body
   * @param {Object} config
   */
  post(endpoint, body, config = {}) {
    return request(endpoint, {
      method: 'POST',
      body: body ? JSON.stringify(body) : undefined,
    }, config);
  },

  /**
   * PUT request
   * @param {string} endpoint
   * @param {any} body
   * @param {Object} config
   */
  put(endpoint, body, config = {}) {
    return request(endpoint, {
      method: 'PUT',
      body: body ? JSON.stringify(body) : undefined,
    }, config);
  },

  /**
   * DELETE request
   * @param {string} endpoint
   * @param {Object} config
   */
  delete(endpoint, config = {}) {
    return request(endpoint, { method: 'DELETE' }, config);
  },

  /**
   * PATCH request
   * @param {string} endpoint
   * @param {any} body
   * @param {Object} config
   */
  patch(endpoint, body, config = {}) {
    return request(endpoint, {
      method: 'PATCH',
      body: body ? JSON.stringify(body) : undefined,
    }, config);
  },
};

/**
 * Build URL với query params
 * @param {string} endpoint
 * @param {Object} params
 * @returns {string}
 */
function buildUrl(endpoint, params = {}) {
  if (!params || typeof params !== 'object') return endpoint;

  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== null && v !== undefined && v !== '')
  );

  if (Object.keys(cleanParams).length === 0) return endpoint;

  const query = new URLSearchParams(cleanParams).toString();
  return `${endpoint}?${query}`;
}
