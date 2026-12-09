import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { colores } from '../theme';

// Foto redonda; si no hay foto muestra las iniciales sobre fondo lila.
const fondos = ['#F1E9FF', '#E3F6F3', '#FFF1E6', '#E8F0FF', '#FDE9F1'];
const textos = ['#7B2CF5', '#0E9F8B', '#E07B1A', '#2D6BEA', '#D63B7A'];

export default function Avatar({ nombre = '', foto, tamano = 44, borde = false }) {
  const iniciales = nombre
    .trim()
    .split(/\s+/)
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase() || '?';
  const i = (nombre.charCodeAt(0) || 0) % fondos.length;
  const dim = { width: tamano, height: tamano, borderRadius: tamano / 2 };
  const bordeEst = borde && { borderWidth: 2, borderColor: '#fff' };
  if (foto) return <Image source={{ uri: foto }} style={[dim, s.foto, bordeEst]} />;
  return (
    <View style={[dim, s.circulo, { backgroundColor: fondos[i] }, bordeEst]}>
      <Text style={{ color: textos[i], fontWeight: '700', fontSize: tamano * 0.38 }}>{iniciales}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  foto: { backgroundColor: colores.borde },
  circulo: { alignItems: 'center', justifyContent: 'center' },
});
