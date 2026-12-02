import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as SecureStore from 'expo-secure-store';
import { DEBE_CAMBIAR_KEY, TOKEN_KEY, setUnauthorizedHandler } from '../api/client';
import * as authApi from '../api/auth';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(null);
  const [usuario, setUsuario] = useState(null);
  const [debeCambiarClave, setDebeCambiarClave] = useState(false);
  const [cargando, setCargando] = useState(true);

  const limpiar = useCallback(async () => {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
    await SecureStore.deleteItemAsync(DEBE_CAMBIAR_KEY);
    setToken(null);
    setUsuario(null);
    setDebeCambiarClave(false);
  }, []);

  // Sesión guardada: leer token y validar con GET /auth/me.
  useEffect(() => {
    (async () => {
      try {
        const guardado = await SecureStore.getItemAsync(TOKEN_KEY);
        if (guardado) {
          const res = await authApi.me();
          if (res.data?.ok) {
            setToken(guardado);
            setUsuario(res.data.usuario ?? res.data.data ?? res.data);
            const flag = await SecureStore.getItemAsync(DEBE_CAMBIAR_KEY);
            setDebeCambiarClave(flag === '1' || res.data.debe_cambiar_clave === true);
          } else {
            await limpiar();
          }
        }
      } catch (e) {
        // 401 ya limpia la sesión en el interceptor; sin red tampoco dejamos entrar.
        if (e.status === 401) await limpiar();
      } finally {
        setCargando(false);
      }
    })();
  }, [limpiar]);

  // Un 401 en cualquier pantalla -> login.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      setToken(null);
      setUsuario(null);
      setDebeCambiarClave(false);
    });
    return () => setUnauthorizedHandler(null);
  }, []);

  const login = useCallback(async (correo, clave) => {
    const res = await authApi.login(correo, clave);
    if (!res.data?.ok) throw new Error(res.data?.error || 'No se pudo iniciar sesión');
    const { token: t, usuario: u, debe_cambiar_clave } = res.data;
    await SecureStore.setItemAsync(TOKEN_KEY, t);
    await SecureStore.setItemAsync(DEBE_CAMBIAR_KEY, debe_cambiar_clave ? '1' : '0');
    setToken(t);
    setUsuario(u);
    setDebeCambiarClave(!!debe_cambiar_clave);
    return res.data;
  }, []);

  const claveCambiada = useCallback(async () => {
    await SecureStore.setItemAsync(DEBE_CAMBIAR_KEY, '0');
    setDebeCambiarClave(false);
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logoutApi();
    } catch (e) {
      // aunque falle el API, se cierra la sesión local
    }
    await limpiar();
  }, [limpiar]);

  const value = useMemo(
    () => ({ token, usuario, debeCambiarClave, cargando, login, logout, claveCambiada }),
    [token, usuario, debeCambiarClave, cargando, login, logout, claveCambiada]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
