import React from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../context/AuthContext';
import { Cargando } from '../components';
import { colores } from '../theme';
import { opcionesEncabezado } from './opciones';
import MainTabs from './MainTabs';
import { crearProximamente } from '../screens/comun/ProximamenteScreen';

// Integrante 1 - Cuenta y sesión
import LoginScreen from '../screens/auth/LoginScreen';
import RegistroScreen from '../screens/auth/RegistroScreen';
import RecuperarScreen from '../screens/auth/RecuperarScreen';
import CambiarClaveScreen from '../screens/auth/CambiarClaveScreen';

// Perfil real integrado desde main
import PerfilScreen from '../screens/perfil/PerfilScreen';

// Integrante 7 - Contenido y comunidad
import NoticiasScreen from '../screens/contenido/NoticiasScreen';
import NoticiaDetalleScreen from '../screens/contenido/NoticiaDetalleScreen';
import VideosScreen from '../screens/contenido/VideosScreen';
import VideoScreen from '../screens/contenido/VideoScreen';
import ForoScreen from '../screens/contenido/ForoScreen';
import PreguntaDetalleScreen from '../screens/contenido/PreguntaDetalleScreen';
import NuevaPreguntaScreen from '../screens/contenido/NuevaPreguntaScreen';

// Integrante 2 - Clientes y productos
import ClientesScreen from '../screens/clientes/ClientesScreen';
import ClienteFormScreen from '../screens/clientes/ClienteFormScreen';
import ConsultaRncScreen from '../screens/clientes/ConsultaRncScreen';
import ProductosScreen from '../screens/productos/ProductosScreen';
import ProductoFormScreen from '../screens/productos/ProductoFormScreen';

// Integrante 4 - Mis facturas
import DetalleFacturaScreen from '../screens/facturas/DetalleFacturaScreen';
import MapaFacturasScreen from '../screens/facturas/MapaFacturasScreen';

const Stack = createNativeStackNavigator();

const temaNavegacion = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: colores.primario,
    background: colores.fondo,
  },
};

export default function RootNavigator() {
  const { token, cargando, debeCambiarClave } = useAuth();

  if (cargando) return <Cargando texto="Iniciando..." />;

  return (
    <NavigationContainer theme={temaNavegacion}>
      <Stack.Navigator screenOptions={opcionesEncabezado}>
        {!token ? (
          <>
            <Stack.Screen
              name="Login"
              component={LoginScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="Registro"
              component={RegistroScreen}
              options={{ title: 'Crear cuenta' }}
            />
            <Stack.Screen
              name="Recuperar"
              component={RecuperarScreen}
              options={{ title: 'Recuperar clave' }}
            />
          </>
        ) : debeCambiarClave ? (
          <Stack.Screen
            name="CambiarClaveObligatorio"
            options={{ headerShown: false }}
          >
            {(props) => <CambiarClaveScreen {...props} obligatorio />}
          </Stack.Screen>
        ) : (
          <>
            {/* Navegación principal: Inicio, Facturas, Nueva, Catálogo y Más */}
            <Stack.Screen
              name="Tabs"
              component={MainTabs}
              options={{ headerShown: false }}
            />

            <Stack.Screen name="CambiarClave" options={{ title: 'Cambiar clave' }}>
              {(props) => <CambiarClaveScreen {...props} />}
            </Stack.Screen>

            {/* Integrante 4 - Mis facturas (la lista está en la pestaña Facturas) */}
            <Stack.Screen
              name="DetalleFactura"
              component={DetalleFacturaScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="MapaFacturas"
              component={MapaFacturasScreen}
              options={{ headerShown: false }}
            />

            {/* Integrante 2 - Clientes y productos */}
            <Stack.Screen name="Clientes" component={ClientesScreen} />
            <Stack.Screen name="ClienteForm" component={ClienteFormScreen} options={{ title: 'Cliente' }} />
            <Stack.Screen name="ConsultaRnc" component={ConsultaRncScreen} options={{ title: 'Consultar RNC' }} />
            <Stack.Screen name="Productos" component={ProductosScreen} />
            <Stack.Screen name="ProductoForm" component={ProductoFormScreen} options={{ title: 'Producto' }} />
            <Stack.Screen
              name="Perfil"
              component={PerfilScreen}
              options={{ title: 'Mi perfil' }}
            />

            {/* Integrante 7 - Contenido y comunidad */}
            <Stack.Screen name="Noticias" component={NoticiasScreen} />
            <Stack.Screen
              name="NoticiaDetalle"
              component={NoticiaDetalleScreen}
              options={{ title: 'Noticia' }}
            />
            <Stack.Screen name="Videos" component={VideosScreen} />
            <Stack.Screen
              name="Video"
              component={VideoScreen}
              options={({ route }) => ({
                title: route.params?.video?.nombre ?? 'Video',
              })}
            />
            <Stack.Screen name="Foro" component={ForoScreen} />
            <Stack.Screen
              name="Pregunta"
              component={PreguntaDetalleScreen}
              options={{ title: 'Pregunta' }}
            />
            <Stack.Screen
              name="NuevaPregunta"
              component={NuevaPreguntaScreen}
              options={{ title: 'Preguntar' }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
