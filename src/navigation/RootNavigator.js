import React from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../context/AuthContext';
import LoginScreen from '../screens/auth/LoginScreen';
import RegistroScreen from '../screens/auth/RegistroScreen';
import RecuperarScreen from '../screens/auth/RecuperarScreen';
import CambiarClaveScreen from '../screens/auth/CambiarClaveScreen';
import { Boton } from '../screens/auth/ui';
import MisFacturasScreen from '../screens/facturas/MisFacturasScreen';
import DetalleFacturaScreen from '../screens/facturas/DetalleFacturaScreen';
import MapaFacturasScreen from '../screens/facturas/MapaFacturasScreen';

const Stack = createNativeStackNavigator();

// Pantalla temporal hasta la integración de los Tabs
// correspondientes al integrante 7.
function InicioTemporal({ navigation }) {
  const { usuario, logout } = useAuth();

  return (
    <View
      style={{
        flex: 1,
        justifyContent: 'center',
        padding: 24,
      }}
    >
      <Text
        style={{
          fontSize: 20,
          marginBottom: 16,
        }}
      >
        Hola, {usuario?.nombre ?? 'usuario'}
      </Text>

      {/* Accesos temporales al módulo de facturas */}
      <Boton
        titulo="Mis facturas"
        onPress={() => navigation.navigate('MisFacturas')}
      />

      <Boton
        titulo="Mapa de facturas"
        onPress={() => navigation.navigate('MapaFacturas')}
      />

      <Boton
        titulo="Cambiar clave"
        onPress={() => navigation.navigate('CambiarClave')}
      />

      <Boton
        titulo="Cerrar sesión"
        secundario
        onPress={logout}
      />
    </View>
  );
}

export default function RootNavigator() {
  const { token, cargando, debeCambiarClave } = useAuth();

  if (cargando) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
        }}
      >
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator>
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
              options={{ title: 'Registro' }}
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
            {(props) => (
              <CambiarClaveScreen
                {...props}
                obligatorio
              />
            )}
          </Stack.Screen>
        ) : (
          <>
            <Stack.Screen
              name="Inicio"
              component={InicioTemporal}
            />

            {/* Módulo de facturas */}
            <Stack.Screen
              name="MisFacturas"
              component={MisFacturasScreen}
              options={{ headerShown: false }}
            />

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

            <Stack.Screen
              name="CambiarClave"
              options={{ title: 'Cambiar clave' }}
            >
              {(props) => (
                <CambiarClaveScreen {...props} />
              )}
            </Stack.Screen>
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}