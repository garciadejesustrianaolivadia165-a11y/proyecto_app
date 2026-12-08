import React from 'react';
import { ActivityIndicator, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

// Piezas mínimas para las pantallas de auth. El #7 puede reemplazarlas por src/components.
export const Campo = ({ error, ...props }) => (
  <View style={s.campo}>
    <TextInput style={[s.input, error && s.inputError]} placeholderTextColor="#94a3b8" autoCapitalize="none" {...props} />
    {!!error && <Text style={s.errorTxt}>{error}</Text>}
  </View>
);

export const Boton = ({ titulo, onPress, cargando, disabled, secundario }) => (
  <TouchableOpacity
    style={[s.boton, secundario && s.botonSec, (disabled || cargando) && s.botonOff]}
    onPress={onPress}
    disabled={disabled || cargando}
  >
    {cargando ? <ActivityIndicator color="#fff" /> : <Text style={[s.botonTxt, secundario && s.botonSecTxt]}>{titulo}</Text>}
  </TouchableOpacity>
);

export const Banner = ({ texto, tipo = 'error' }) =>
  texto ? (
    <View style={[s.banner, tipo === 'ok' ? s.bannerOk : s.bannerErr]}>
      <Text style={s.bannerTxt}>{texto}</Text>
    </View>
  ) : null;

export const s = StyleSheet.create({
  pantalla: { flexGrow: 1, justifyContent: 'center', padding: 24, backgroundColor: '#f8fafc' },
  titulo: { fontSize: 26, fontWeight: '700', color: '#1e3a5f', marginBottom: 6 },
  sub: { color: '#475569', marginBottom: 20 },
  campo: { marginBottom: 12 },
  input: { borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 8, padding: 12, backgroundColor: '#fff', fontSize: 16 },
  inputError: { borderColor: '#dc2626' },
  errorTxt: { color: '#dc2626', fontSize: 12, marginTop: 4 },
  boton: { backgroundColor: '#1e3a5f', padding: 14, borderRadius: 8, alignItems: 'center', marginTop: 6 },
  botonSec: { backgroundColor: 'transparent' },
  botonOff: { opacity: 0.5 },
  botonTxt: { color: '#fff', fontWeight: '600', fontSize: 16 },
  botonSecTxt: { color: '#1e3a5f' },
  banner: { padding: 12, borderRadius: 8, marginBottom: 12 },
  bannerErr: { backgroundColor: '#fee2e2' },
  bannerOk: { backgroundColor: '#dcfce7' },
  bannerTxt: { color: '#111827' },
  clave: { fontSize: 22, fontWeight: '700', letterSpacing: 2, textAlign: 'center', marginTop: 6 },
});
