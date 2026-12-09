import { colores } from '../theme';

// Encabezado blanco con título centrado (como "Statistic", "Contact" del kit).
export const opcionesEncabezado = {
  headerStyle: { backgroundColor: colores.superficie },
  headerTintColor: colores.texto,
  headerTitleAlign: 'center',
  headerTitleStyle: { fontWeight: '700', fontSize: 17, color: colores.texto },
  headerShadowVisible: false,
  headerBackTitle: '',
  headerBackButtonDisplayMode: 'minimal',
  contentStyle: { backgroundColor: colores.fondo },
};
