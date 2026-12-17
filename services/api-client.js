(function () {
  let token = null;
  class ApiError extends Error {
    constructor(message, status, details) { super(message); this.name = 'ApiError'; this.status = status; this.details = details; }
  }
  async function request(path, options = {}) {
    const config = window.MUSAFIR_CONFIG;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), config.timeoutMs || 10000);
    const headers = new Headers(options.headers || {});
    if (!(options.body instanceof FormData) && options.body != null) headers.set('Content-Type', 'application/json');
    if (token) headers.set('Authorization', `Bearer ${token}`);
    try {
      const response = await fetch(`${(config.apiBaseUrl || '').replace(/\/$/, '')}${path}`, {
        ...options, headers, signal: controller.signal,
        body: options.body && !(options.body instanceof FormData) && typeof options.body !== 'string' ? JSON.stringify(options.body) : options.body
      });
      const type = response.headers.get('content-type') || '';
      const data = type.includes('application/json') ? await response.json() : await response.text();
      if (!response.ok) throw new ApiError(data?.message || `Request failed (${response.status})`, response.status, data);
      return data;
    } catch (error) {
      if (error.name === 'AbortError') throw new ApiError('The request timed out. Please try again.', 0);
      if (error.name === 'TypeError') throw new ApiError('Could not reach the service. Check the backend URL and CORS settings.', 0);
      throw error;
    } finally { clearTimeout(timer); }
  }
  window.MusafirApi = { request, setToken(value) { token = value || null; }, ApiError };
})();
