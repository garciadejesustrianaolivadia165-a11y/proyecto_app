import React from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useIsFocused } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colores, espacio, radio } from '../theme';

// Encabezado morado con degradado (como la pantalla "Home" del kit).
// Úsalo arriba de Inicio (integrante 5), Más y el login. `children` va dentro del morado.
export default function Hero({ children, style, alto = 'auto', redondeado = true }) {
  const insets = useSafeAreaInsets();
  const enfocada = useIsFocused(); // barra de estado blanca solo mientras esta pantalla está visible
  return (
    <LinearGradient
      colors={colores.degradado}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[s.hero, { paddingTop: insets.top + espacio.lg, minHeight: alto }, redondeado && s.redondeado, style]}
    >
      {enfocada && <StatusBar style="light" />}
      {/* Círculos decorativos suaves */}
      <View style={[s.circulo, s.circulo1]} />
      <View style={[s.circulo, s.circulo2]} />
      {children}
    </LinearGradient>
  );
}

const s = StyleSheet.create({
  hero: { paddingHorizontal: espacio.xl, paddingBottom: espacio.xxl, overflow: 'hidden' },
  redondeado: { borderBottomLeftRadius: radio.xl, borderBottomRightRadius: radio.xl },
  circulo: { position: 'absolute', borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.07)' },
  circulo1: { width: 220, height: 220, top: -80, right: -60 },
  circulo2: { width: 160, height: 160, bottom: -70, left: -50 },
});
