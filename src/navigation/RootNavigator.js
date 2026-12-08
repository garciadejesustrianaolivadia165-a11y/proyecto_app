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

// Pantallas pendientes de otros integrantes
const ClientesScreen = crearProximamente('Clientes', 'Integrante 2', 'people-outline');
const ProductosScreen = crearProximamente('Productos', 'Integrante 2', 'cube-outline');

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

            <Stack.Screen name="Clientes" component={ClientesScreen} />
            <Stack.Screen name="Productos" component={ProductosScreen} />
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
