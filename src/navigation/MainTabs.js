import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { colores, sombraPrimaria } from '../theme';
import { opcionesEncabezado } from './opciones';
import CatalogoScreen from '../screens/menu/CatalogoScreen';
import MasScreen from '../screens/menu/MasScreen';
import DashboardScreen from '../screens/dashboard/DashboardScreen';
// ===== Pantallas de cada integrante =====
import FacturasScreen from '../screens/facturas/MisFacturasScreen'; // Integrante 4
import NuevaFacturaScreen from '../screens/facturas/NuevaFactura'; // Integrante 3

const Tab = createBottomTabNavigator();

const iconos = {
  Inicio: ['home', 'home-outline'],
  Facturas: ['receipt', 'receipt-outline'],
  Catalogo: ['albums', 'albums-outline'],
  Mas: ['menu', 'menu-outline'],
};

export default function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        ...opcionesEncabezado,
        tabBarActiveTintColor: colores.primario,
        tabBarInactiveTintColor: '#B5B4C7',
        tabBarStyle: {
          height: 68,
          paddingBottom: 10,
          paddingTop: 8,
          borderTopWidth: 0,
          backgroundColor: colores.superficie,
          elevation: 12,
          shadowColor: '#2A0A6B',
          shadowOpacity: 0.06,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: -2 },
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        tabBarIcon: ({ focused, color, size }) => {
          const par = iconos[route.name];
          return par ? <Ionicons name={focused ? par[0] : par[1]} size={size} color={color} /> : null;
        },
      })}
    >
      <Tab.Screen name="Inicio" component={DashboardScreen} />
      <Tab.Screen
        name="Facturas"
        component={FacturasScreen}
        options={({ navigation }) => ({
          title: 'Mis facturas',
          tabBarLabel: 'Facturas',
          // Acceso al mapa de facturas (Integrante 4)
          headerRight: () => (
            <Pressable
              onPress={() => navigation.navigate('MapaFacturas')}
              hitSlop={10}
              style={{ marginRight: 16 }}
              accessibilityLabel="Ver mapa de facturas"
            >
              <Ionicons name="map-outline" size={24} color={colores.primario} />
            </Pressable>
          ),
        })}
      />
      <Tab.Screen
        name="Nueva"
        component={NuevaFacturaScreen}
        options={{
          title: 'Nueva factura',
          tabBarLabel: 'Nueva',
          // Botón central destacado para la acción principal: emitir factura.
          tabBarIcon: ({ focused }) => (
            <View style={[s.central, focused && s.centralActivo]}>
              <Ionicons name="add" size={30} color="#fff" />
            </View>
          ),
        }}
      />
      <Tab.Screen name="Catalogo" component={CatalogoScreen} options={{ title: 'Clientes y productos', tabBarLabel: 'Catálogo' }} />
      <Tab.Screen name="Mas" component={MasScreen} options={{ headerShown: false, tabBarLabel: 'Más' }} />
    </Tab.Navigator>
  );
}

const s = StyleSheet.create({
  central: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: colores.primario,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -30,
    borderWidth: 4,
    borderColor: colores.fondo,
    ...sombraPrimaria,
  },
  centralActivo: { backgroundColor: colores.primarioOscuro },
});
