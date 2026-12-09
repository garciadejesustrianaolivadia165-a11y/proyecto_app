import React from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { colores, espacio, radio, sombraPrimaria } from '../theme';

// Botón tipo píldora.
// variante: 'primario' (morado) | 'secundario' (borde morado) | 'texto' (solo texto) | 'peligro'
export default function Boton({ titulo, onPress, cargando, disabled, variante = 'primario', style }) {
  const inactivo = disabled || cargando;
  const v = estilosVariante[variante] || estilosVariante.primario;
  return (
    <TouchableOpacity
      style={[s.base, v.caja, inactivo && (variante === 'primario' ? s.primarioInactivo : s.inactivo), style]}
      onPress={onPress}
      disabled={inactivo}
      activeOpacity={0.85}
      accessibilityRole="button"
      accessibilityState={{ disabled: inactivo, busy: !!cargando }}
    >
      {cargando ? (
        <ActivityIndicator color={v.texto.color} />
      ) : (
        <Text style={[s.texto, v.texto]}>{titulo}</Text>
      )}
    </TouchableOpacity>
  );
}

const s = StyleSheet.create({
  base: {
    minHeight: 54,
    paddingHorizontal: espacio.xl,
    borderRadius: radio.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: espacio.md,
  },
  texto: { fontSize: 16, fontWeight: '700' },
  inactivo: { opacity: 0.5 },
  // Como en el kit: el botón principal deshabilitado se pone gris.
  primarioInactivo: { backgroundColor: '#C9C8D6', shadowOpacity: 0, elevation: 0 },
});

const estilosVariante = {
  primario: { caja: { backgroundColor: colores.primario, ...sombraPrimaria }, texto: { color: colores.textoInverso } },
  secundario: {
    caja: { backgroundColor: colores.superficie, borderWidth: 1.5, borderColor: colores.primario },
    texto: { color: colores.primario },
  },
  texto: { caja: { backgroundColor: 'transparent', minHeight: 44 }, texto: { color: colores.primario } },
  peligro: { caja: { backgroundColor: colores.error }, texto: { color: colores.textoInverso } },
};
