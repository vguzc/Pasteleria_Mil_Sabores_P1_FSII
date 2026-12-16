/**
 * PASTELERÍA MIL SABORES — src/services/api.js
 * Cliente HTTP REST versionado (/api/v1) con autenticación Bearer JWT y renovación automática (refresh token).
 * Compatible con desarrollo local (http://localhost:8080/api/v1) y producción AWS EC2 + Nginx (/api/v1).
 */

/* global __API_BASE_URL__ */
export const API_BASE_URL =
  (typeof window !== 'undefined' && window.__MIL_SABORES_API_URL__) ||
  (typeof __API_BASE_URL__ !== 'undefined' ? __API_BASE_URL__ : 'http://localhost:8080/api/v1');

const TOKEN_KEY = 'mil_sabores_jwt_token';
const REFRESH_TOKEN_KEY = 'mil_sabores_jwt_refresh_token';

export const tokenStorage = {
  get: () => {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },
  set: (token) => {
    try {
      if (token) localStorage.setItem(TOKEN_KEY, token);
    } catch (e) {
      console.warn('Error guardando token JWT', e);
    }
  },
  getRefresh: () => {
    try {
      return localStorage.getItem(REFRESH_TOKEN_KEY);
    } catch {
      return null;
    }
  },
  setRefresh: (refreshToken) => {
    try {
      if (refreshToken) localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
    } catch (e) {
      console.warn('Error guardando refresh token JWT', e);
    }
  },
  remove: () => {
    try {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(REFRESH_TOKEN_KEY);
    } catch (e) {
      console.warn('Error eliminando tokens JWT', e);
    }
  }
};

let refreshPromise = null;

async function tryRefreshToken() {
  const refreshToken = tokenStorage.getRefresh();
  if (!refreshToken) return false;

  if (!refreshPromise) {
    refreshPromise = fetch(`${API_BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({ refreshToken })
    })
      .then(async (res) => {
        if (!res.ok) {
          tokenStorage.remove();
          return false;
        }
        const data = await res.json();
        if (data?.token) {
          tokenStorage.set(data.token);
          if (data.refreshToken) tokenStorage.setRefresh(data.refreshToken);
          return true;
        }
        return false;
      })
      .catch(() => false)
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
}

/**
 * Función base para peticiones HTTP REST con Bearer Token y renovación automática en 401
 */
export async function request(endpoint, options = {}, isRetry = false) {
  const url = `${API_BASE_URL}${endpoint}`;
  const headers = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    ...(options.headers || {})
  };

  const token = tokenStorage.get();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(url, { ...options, headers });
  } catch (networkErr) {
    const err = new Error('No se pudo conectar con el servidor backend.');
    err.isNetworkError = true;
    err.cause = networkErr;
    throw err;
  }

  // Renovación automática de JWT en 401 (si existe refreshToken y no es ruta de auth)
  if (response.status === 401 && !isRetry && !endpoint.startsWith('/auth/')) {
    const refreshed = await tryRefreshToken();
    if (refreshed) {
      return request(endpoint, options, true);
    }
  }

  if (response.status === 204) {
    return null;
  }

  const contentType = response.headers.get('content-type') || '';
  const isJson = contentType.includes('application/json');
  const data = isJson ? await response.json() : await response.text();

  if (!response.ok) {
    const errorMsg =
      (data && (data.message || data.mensaje)) ||
      (typeof data === 'string' && data.trim() ? data : `Error HTTP ${response.status}`);
    const err = new Error(errorMsg);
    err.status = response.status;
    err.payload = data;
    throw err;
  }

  return data;
}

// -------------------------------------------------------------
// 1. AUTENTICACIÓN (/api/v1/auth)
// -------------------------------------------------------------
export const authApi = {
  async login(correo, clave) {
    const data = await request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ correo, clave })
    });
    if (data?.token) tokenStorage.set(data.token);
    if (data?.refreshToken) tokenStorage.setRefresh(data.refreshToken);
    return data;
  },

  async register(usuarioData) {
    const data = await request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(usuarioData)
    });
    if (data?.token) tokenStorage.set(data.token);
    if (data?.refreshToken) tokenStorage.setRefresh(data.refreshToken);
    return data;
  },

  // Alias de compatibilidad
  async registro(usuarioData) {
    return this.register(usuarioData);
  },

  async refresh() {
    const refreshToken = tokenStorage.getRefresh();
    if (!refreshToken) throw new Error('No hay refresh token disponible.');
    const data = await request('/auth/refresh', {
      method: 'POST',
      body: JSON.stringify({ refreshToken })
    });
    if (data?.token) tokenStorage.set(data.token);
    if (data?.refreshToken) tokenStorage.setRefresh(data.refreshToken);
    return data;
  },

  async me() {
    return request('/auth/me');
  },

  async updateMe(fields) {
    return request('/auth/me', {
      method: 'PUT',
      body: JSON.stringify(fields)
    });
  },

  logout() {
    tokenStorage.remove();
  }
};

// -------------------------------------------------------------
// 2. PRODUCTOS (/api/v1/productos)
// -------------------------------------------------------------
export const productosApi = {
  async getAll(params = {}) {
    const query = new URLSearchParams();
    if (params.categoria) query.append('categoria', params.categoria);
    const qs = query.toString() ? `?${query.toString()}` : '';
    return request(`/productos${qs}`);
  },

  async getOffers() {
    return request('/productos/ofertas');
  },

  async getCritical() {
    return request('/productos/criticos');
  },

  async getById(codigo) {
    return request(`/productos/${encodeURIComponent(codigo)}`);
  },

  async create(productoData) {
    return request('/productos', {
      method: 'POST',
      body: JSON.stringify(productoData)
    });
  },

  async update(codigo, productoData) {
    return request(`/productos/${encodeURIComponent(codigo)}`, {
      method: 'PUT',
      body: JSON.stringify(productoData)
    });
  },

  async delete(codigo) {
    return request(`/productos/${encodeURIComponent(codigo)}`, {
      method: 'DELETE'
    });
  }
};

// -------------------------------------------------------------
// 3. CATEGORÍAS (/api/v1/categorias)
// -------------------------------------------------------------
export const categoriasApi = {
  async getAll() {
    return request('/categorias');
  },

  async getById(id) {
    return request(`/categorias/${id}`);
  },

  async create(categoriaData) {
    return request('/categorias', {
      method: 'POST',
      body: JSON.stringify(categoriaData)
    });
  },

  async update(id, categoriaData) {
    return request(`/categorias/${id}`, {
      method: 'PUT',
      body: JSON.stringify(categoriaData)
    });
  },

  async delete(id) {
    return request(`/categorias/${id}`, {
      method: 'DELETE'
    });
  }
};

// -------------------------------------------------------------
// 4. BOLETAS / ÓRDENES (/api/v1/boletas)
// -------------------------------------------------------------
export const boletasApi = {
  async create(boletaData) {
    return request('/boletas', {
      method: 'POST',
      body: JSON.stringify(boletaData)
    });
  },

  async getAll() {
    return request('/boletas');
  },

  async getMine() {
    return request('/boletas/mias');
  },

  async getById(id) {
    return request(`/boletas/${encodeURIComponent(id)}`);
  },

  async updateStatus(id, estado) {
    return request(`/boletas/${id}/estado`, {
      method: 'PATCH',
      body: JSON.stringify({ estado })
    });
  }
};

export const ordenesApi = boletasApi;

// -------------------------------------------------------------
// 5. USUARIOS (/api/v1/usuarios)
// -------------------------------------------------------------
export const usuariosApi = {
  async getAll() {
    return request('/usuarios');
  },

  async getById(id) {
    return request(`/usuarios/${id}`);
  },

  async getHistorial(id) {
    return request(`/usuarios/${id}/boletas`);
  },

  async create(usuarioData) {
    return request('/usuarios', {
      method: 'POST',
      body: JSON.stringify(usuarioData)
    });
  },

  async update(id, usuarioData) {
    return request(`/usuarios/${id}`, {
      method: 'PUT',
      body: JSON.stringify(usuarioData)
    });
  },

  async delete(id) {
    return request(`/usuarios/${id}`, {
      method: 'DELETE'
    });
  }
};

// -------------------------------------------------------------
// 6. REPORTES (/api/v1/reportes)
// -------------------------------------------------------------
export const reportesApi = {
  async getResumen() {
    return request('/reportes/resumen');
  }
};

export default {
  API_BASE_URL,
  auth: authApi,
  productos: productosApi,
  categorias: categoriasApi,
  boletas: boletasApi,
  ordenes: boletasApi,
  usuarios: usuariosApi,
  reportes: reportesApi,
  tokenStorage
};
