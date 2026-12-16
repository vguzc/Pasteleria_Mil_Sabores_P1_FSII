import React, { createContext, useContext, useState, useEffect } from 'react';
import { userService } from '../services/db';
import { authApi, tokenStorage } from '../services/api';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(() => userService.getActiveUser());
  const [jwtToken, setJwtToken] = useState(() => tokenStorage.get());
  const [loadingAuth, setLoadingAuth] = useState(false);

  useEffect(() => {
    const handleAuthChange = () => {
      setCurrentUser(userService.getActiveUser());
      setJwtToken(tokenStorage.get());
    };
    window.addEventListener('auth-changed', handleAuthChange);
    return () => window.removeEventListener('auth-changed', handleAuthChange);
  }, []);

  // Revalida y mantiene la sesión JWT activa en recargas de página (F5)
  useEffect(() => {
    const syncSession = async () => {
      const token = tokenStorage.get();
      if (!token) return;
      setLoadingAuth(true);
      try {
        const perfil = await authApi.me();
        if (perfil) {
          userService.setActiveUser(perfil);
          setCurrentUser(perfil);
          setJwtToken(tokenStorage.get());
        }
      } catch (err) {
        if (!err.isNetworkError && err.status === 401) {
          // Token caducado y refresh rechazado: limpiar sesión expirada
          tokenStorage.remove();
          userService.logout();
          setCurrentUser(null);
          setJwtToken(null);
        }
      } finally {
        setLoadingAuth(false);
      }
    };
    syncSession();
  }, []);

  const login = async (correo, clave) => {
    try {
      const res = await authApi.login(correo, clave);
      if (res && res.token && res.usuario) {
        setJwtToken(res.token);
        userService.setActiveUser(res.usuario);
        setCurrentUser(res.usuario);
        return { success: true, user: res.usuario, token: res.token };
      }
    } catch (apiError) {
      if (!apiError.isNetworkError) {
        return { success: false, message: apiError.message || 'Correo o contraseña incorrectos.' };
      }
      console.warn('Backend no disponible; usando autenticación local de respaldo.');
    }

    const localUser = userService.authenticate(correo, clave);
    if (localUser) {
      setCurrentUser(localUser);
      return { success: true, user: localUser };
    }

    return { success: false, message: 'Correo o contraseña incorrectos.' };
  };

  const register = async (userData) => {
    try {
      const res = await authApi.register(userData);
      if (res && res.token && res.usuario) {
        setJwtToken(res.token);
        userService.setActiveUser(res.usuario);
        setCurrentUser(res.usuario);
        return { success: true, user: res.usuario, token: res.token };
      }
    } catch (apiError) {
      if (!apiError.isNetworkError) {
        return { success: false, message: apiError.message || 'No se pudo completar el registro.' };
      }
      console.warn('Backend no disponible; registrando en almacenamiento local de respaldo.');
    }

    const existing = userService.getById(userData.correo);
    if (existing) {
      return { success: false, message: 'Ya existe una cuenta registrada con este correo electrónico.' };
    }
    const created = userService.create({ ...userData, rol: 'cliente' });
    userService.setActiveUser(created);
    setCurrentUser(created);
    return { success: true, user: created };
  };

  const logout = () => {
    authApi.logout();
    userService.logout();
    tokenStorage.remove();
    setCurrentUser(null);
    setJwtToken(null);
  };

  const updateUser = async (fields) => {
    if (!currentUser) return null;
    if (tokenStorage.get()) {
      try {
        const updatedRemote = await authApi.updateMe(fields);
        if (updatedRemote) {
          userService.setActiveUser(updatedRemote);
          setCurrentUser(updatedRemote);
          return updatedRemote;
        }
      } catch (err) {
        if (!err.isNetworkError) throw err;
      }
    }
    const updated = userService.update(currentUser.id, fields);
    if (updated) {
      setCurrentUser(updated);
    }
    return updated;
  };

  const isAdmin = currentUser?.rol === 'administrador';
  const isVendedor = currentUser?.rol === 'vendedor';
  const isCliente = currentUser?.rol === 'cliente' || (!isAdmin && !isVendedor && !!currentUser);

  return (
    <AuthContext.Provider value={{
      currentUser,
      jwtToken,
      loadingAuth,
      login,
      register,
      logout,
      updateUser,
      isAdmin,
      isVendedor,
      isCliente
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    return {
      currentUser: null,
      jwtToken: null,
      loadingAuth: false,
      login: async () => ({ success: false }),
      register: async () => ({ success: false }),
      logout: () => {},
      updateUser: async () => null,
      isAdmin: false,
      isVendedor: false,
      isCliente: false
    };
  }
  return context;
}
