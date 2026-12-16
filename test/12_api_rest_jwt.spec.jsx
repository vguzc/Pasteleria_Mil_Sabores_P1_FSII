import { API_BASE_URL, tokenStorage, productosApi } from '../src/services/api';

describe('12. Integración REST (/api/v1) y Seguridad JWT con Renovación Automática', () => {
  beforeEach(() => {
    tokenStorage.remove();
  });

  afterEach(() => {
    tokenStorage.remove();
  });

  it('usa rutas versionadas /api/v1 y gestiona access + refresh tokens en localStorage', () => {
    expect(API_BASE_URL.endsWith('/api/v1')).toBeTrue();

    tokenStorage.set('jwt-access-123');
    tokenStorage.setRefresh('jwt-refresh-456');

    expect(tokenStorage.get()).toBe('jwt-access-123');
    expect(tokenStorage.getRefresh()).toBe('jwt-refresh-456');

    tokenStorage.remove();
    expect(tokenStorage.get()).toBeNull();
    expect(tokenStorage.getRefresh()).toBeNull();
  });

  it('adjunta Authorization Bearer JWT y renueva automáticamente tras 401', async () => {
    tokenStorage.set('expired-access-token');
    tokenStorage.setRefresh('valid-refresh-token');

    const fetchSpy = spyOn(window, 'fetch').and.callFake((url, opts) => {
      if (url.endsWith('/auth/refresh')) {
        return Promise.resolve(new Response(JSON.stringify({
          token: 'fresh-access-token',
          refreshToken: 'fresh-refresh-token'
        }), { status: 200, headers: { 'Content-Type': 'application/json' } }));
      }
      if (opts.headers.Authorization === 'Bearer expired-access-token') {
        return Promise.resolve(new Response(JSON.stringify({ message: 'Expired' }), {
          status: 401,
          headers: { 'Content-Type': 'application/json' }
        }));
      }
      return Promise.resolve(new Response(JSON.stringify([{ id: 'TC001', nombre: 'Torta Tres Leches' }]), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      }));
    });

    const data = await productosApi.getAll();

    expect(Array.isArray(data)).toBeTrue();
    expect(data[0].id).toBe('TC001');
    expect(tokenStorage.get()).toBe('fresh-access-token');
    expect(fetchSpy.calls.count()).toBe(3); // 1er intento 401 -> refresh -> reintento 200
  });
});
