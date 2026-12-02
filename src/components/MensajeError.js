import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colores, espacio, radio } from '../theme';
import Boton from './Boton';

// Muestra el texto `error` del API. Con onReintentar aparece un botón para volver a intentar.
// tipo: 'error' | 'exito' | 'aviso'
export default function MensajeError({ texto, onReintentar, tipo = 'error', style }) {
  if (!texto) return null;
  const t = tipos[tipo] || tipos.error;
  return (
    <View style={[s.caja, { backgroundColor: t.fondo, borderColor: t.color }, style]} accessibilityRole="alert">
      <View style={s.fila}>
        <Ionicons name={t.icono} size={20} color={t.color} />
        <Text style={s.texto}>{texto}</Text>
      </View>
      {!!onReintentar && <Boton titulo="Reintentar" variante="secundario" onPress={onReintentar} />}
    </View>
  );
}

const tipos = {
  error: { color: colores.error, fondo: colores.errorFondo, icono: 'alert-circle' },
  exito: { color: colores.exito, fondo: colores.exitoFondo, icono: 'checkmark-circle' },
  aviso: { color: colores.aviso, fondo: colores.avisoFondo, icono: 'time' },
};

const s = StyleSheet.create({
  caja: { borderWidth: 1, borderRadius: radio.md, padding: espacio.md, marginBottom: espacio.md },
  fila: { flexDirection: 'row', alignItems: 'flex-start', gap: espacio.sm },
  texto: { flex: 1, color: colores.texto, fontSize: 14, lineHeight: 20 },
});
