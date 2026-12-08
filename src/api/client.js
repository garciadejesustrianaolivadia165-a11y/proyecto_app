import axios from 'axios';
import * as SecureStore from 'expo-secure-store';
import { API_URL, MATRICULA } from '../config';

export const TOKEN_KEY = 'auth_token';
export const DEBE_CAMBIAR_KEY = 'debe_cambiar_clave';

// El AuthContext registra aquí su logout para que un 401 devuelva al login.
let onUnauthorized = null;
export const setUnauthorizedHandler = (fn) => {
  onUnauthorized = fn;
};

const api = axios.create({
  baseURL: API_URL,
  timeout: 30000,
  headers: { Accept: 'application/json' },
});

// Header Authorization: token (sin "Bearer"), o la matrícula si no hay sesión.
api.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync(TOKEN_KEY);
  config.headers.Authorization = token || MATRICULA;
  return config;
});

// Convierte cualquier fallo en un Error con el texto del API (error) y datos útiles.
function normalizar(err) {
  const status = err.response?.status;
  const data = err.response?.data;
  let mensaje = data?.error;
  if (!mensaje) {
    mensaje = err.response
      ? `Error del servidor (${status})`
      : 'No hay conexión con el servidor. Revisa tu internet.';
  }
  const e = new Error(mensaje);
  e.status = status;
  e.codigo = data?.codigo;
  e.data = data;
  if (status === 429) {
    e.reintentarEn = Number(data?.reintentar_en ?? err.response?.headers?.['retry-after'] ?? 0) || 0;
  }
  return e;
}

api.interceptors.response.use(
  (res) => res,
  async (err) => {
    const status = err.response?.status;
    const url = err.config?.url || '';
    // 401 fuera del login = token vencido/inválido: borrar sesión y volver al login.
    if (status === 401 && !url.includes('/auth/login')) {
      await SecureStore.deleteItemAsync(TOKEN_KEY);
      await SecureStore.deleteItemAsync(DEBE_CAMBIAR_KEY);
      if (onUnauthorized) onUnauthorized();
    }
    // 429: se rechaza sin reintentar; e.reintentarEn trae los segundos a esperar.
    return Promise.reject(normalizar(err));
  }
);

export default api;
