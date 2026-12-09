import React from 'react';
import { StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colores, espacio, sombra } from '../theme';

// Botón redondo abajo a la derecha para la acción principal de una lista (ej. "Nuevo cliente").
export default function BotonFlotante({ onPress, icono = 'add', etiqueta }) {
  return (
    <TouchableOpacity style={s.fab} onPress={onPress} accessibilityRole="button" accessibilityLabel={etiqueta}>
      <Ionicons name={icono} size={30} color="#fff" />
    </TouchableOpacity>
  );
}

const s = StyleSheet.create({
  fab: {
    position: 'absolute',
    right: espacio.xl,
    bottom: espacio.xl,
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: colores.primario,
    alignItems: 'center',
    justifyContent: 'center',
    ...sombra,
    elevation: 5,
  },
});
