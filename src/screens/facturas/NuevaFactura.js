import { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

const TIPOS = [
  { codigo: '32', nombre: 'Consumo' },
  { codigo: '31', nombre: 'Crédito fiscal' },
];

export default function NuevaFactura() {
  const [tipo, setTipo] = useState('32');

  return (
    <View style={styles.contenedor}>
      <Text style={styles.titulo}>Nueva factura</Text>

      <Text style={styles.etiqueta}>Tipo de factura</Text>
      <View style={styles.fila}>
        {TIPOS.map((t) => (
          <TouchableOpacity
            key={t.codigo}
            style={[styles.opcion, tipo === t.codigo && styles.opcionActiva]}
            onPress={() => setTipo(t.codigo)}
          >
            <Text style={tipo === t.codigo ? styles.textoActivo : styles.texto}>
              {t.codigo} - {t.nombre}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {tipo === '31' && (
        <Text style={styles.aviso}>El tipo 31 exige un cliente con RNC.</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1, padding: 16, paddingTop: 48 },
  titulo: { fontSize: 22, fontWeight: 'bold', marginBottom: 16 },
  etiqueta: { fontSize: 14, marginBottom: 8 },
  fila: { flexDirection: 'row', gap: 8 },
  opcion: { padding: 12, borderWidth: 1, borderColor: '#999', borderRadius: 8 },
  opcionActiva: { backgroundColor: '#1a73e8', borderColor: '#1a73e8' },
  texto: { color: '#333' },
  textoActivo: { color: '#fff' },
  aviso: { marginTop: 12, color: '#b00020' },
});