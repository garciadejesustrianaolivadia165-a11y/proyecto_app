import React from 'react';
import { StyleSheet, View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { colores, sombraPrimaria } from '../theme';
import { opcionesEncabezado } from './opciones';
import { crearProximamente } from '../screens/comun/ProximamenteScreen';
import CatalogoScreen from '../screens/menu/CatalogoScreen';
import MasScreen from '../screens/menu/MasScreen';

// ===== Pantallas de cada integrante =====
// Cuando tu pantalla esté lista, cambia la línea de abajo por tu import real. Ejemplo:
//   import DashboardScreen from '../screens/dashboard/DashboardScreen';
const DashboardScreen = crearProximamente('Inicio / Dashboard', 'Integrante 5', 'stats-chart-outline');
const FacturasScreen = crearProximamente('Mis facturas', 'Integrante 4', 'receipt-outline');
const NuevaFacturaScreen = crearProximamente('Nueva factura', 'Integrante 3', 'add-circle-outline');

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
      <Tab.Screen name="Facturas" component={FacturasScreen} options={{ title: 'Mis facturas', tabBarLabel: 'Facturas' }} />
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
