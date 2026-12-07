const BASE_URL = 'https://jsonplaceholder.typicode.com';
const DEFAULT_TIMEOUT_MS = 5000;
const IDEMPOTENT_METHODS = new Set(['GET', 'HEAD', 'OPTIONS', 'PUT', 'DELETE']);

export class ApiError extends Error {
  constructor(message, { status = 0, statusText = '', url = '', isTimeout = false, isAborted = false } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.statusText = statusText;
    this.url = url;
    this.isTimeout = isTimeout;
    this.isAborted = isAborted;
  }
}

function sleep(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(signal.reason ?? new DOMException('Запит скасовано', 'AbortError'));
      return;
    }

    const timerId = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);

    function onAbort() {
      clearTimeout(timerId);
      reject(signal.reason ?? new DOMException('Запит скасовано', 'AbortError'));
    }

    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

function buildSignal(externalSignal, timeoutMs) {
  const timeoutSignal = AbortSignal.timeout(timeoutMs);
  if (!externalSignal) {
    return timeoutSignal;
  }
  return AbortSignal.any([externalSignal, timeoutSignal]);
}

function classifyError(error, externalSignal, url) {
  if (error instanceof ApiError) {
    return error;
  }

  if (externalSignal?.aborted) {
    return new ApiError('Запит скасовано користувачем або новим запитом.', {
      url,
      isAborted: true
    });
  }

  if (error?.name === 'TimeoutError') {
    return new ApiError('Перевищено час очікування відповіді сервера (5 с).', {
      url,
      isTimeout: true
    });
  }

  if (error?.name === 'AbortError') {
    return new ApiError('Запит було перервано.', {
      url,
      isAborted: true
    });
  }

  return new ApiError(error?.message || 'Помилка мережевого з’єднання.', { url });
}

function shouldRetry(error, method, attempt, maxRetries) {
  if (attempt >= maxRetries) {
    return false;
  }
  if (!IDEMPOTENT_METHODS.has(method)) {
    return false;
  }
  if (error.isAborted) {
    return false;
  }
  if (error.status >= 400 && error.status < 500 && error.status !== 429) {
    return false;
  }
  return true;
}

export async function request(endpoint, options = {}) {
  const {
    method = 'GET',
    headers = {},
    body,
    signal: externalSignal,
    timeoutMs = DEFAULT_TIMEOUT_MS,
    retries = 3,
    baseDelayMs = 300
  } = options;

  const upperMethod = method.toUpperCase();
  const url = endpoint.startsWith('http') ? endpoint : `${BASE_URL}${endpoint}`;

  const requestHeaders = {
    Accept: 'application/json',
    ...headers
  };

  let preparedBody = body;
  if (body !== undefined && body !== null) {
    if (!requestHeaders['Content-Type']) {
      requestHeaders['Content-Type'] = 'application/json';
    }
    if (typeof body !== 'string' && !(body instanceof FormData)) {
      preparedBody = JSON.stringify(body);
    }
  }

  for (let attempt = 1; attempt <= retries; attempt += 1) {
    const combinedSignal = buildSignal(externalSignal, timeoutMs);

    try {
      const response = await fetch(url, {
        method: upperMethod,
        headers: requestHeaders,
        body: preparedBody,
        signal: combinedSignal
      });

      if (!response.ok) {
        throw new ApiError(`HTTP помилка ${response.status}: ${response.statusText || 'Помилка сервера'}`, {
          status: response.status,
          statusText: response.statusText,
          url
        });
      }

      if (response.status === 204) {
        return null;
      }

      try {
        return await response.json();
      } catch {
        throw new ApiError('Сервер повернув некоректний JSON.', {
          status: response.status,
          statusText: response.statusText,
          url
        });
      }
    } catch (rawError) {
      const apiError = classifyError(rawError, externalSignal, url);

      if (!shouldRetry(apiError, upperMethod, attempt, retries)) {
        throw apiError;
      }

      const delay = baseDelayMs * 2 ** (attempt - 1);
      await sleep(delay, externalSignal);
    }
  }
}

export function getUsers({ signal } = {}) {
  return request('/users', { method: 'GET', signal });
}

export function getUserPosts(userId, { signal } = {}) {
  return request(`/users/${encodeURIComponent(userId)}/posts`, { method: 'GET', signal });
}

export function getUserAlbums(userId, { signal } = {}) {
  return request(`/users/${encodeURIComponent(userId)}/albums`, { method: 'GET', signal });
}

export function getMissingResource({ signal } = {}) {
  return request('/users/9999', { method: 'GET', retries: 1, signal });
}