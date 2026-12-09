import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Pantalla, Tarjeta } from '../../components';
import { colores, espacio, radio, tipografia } from '../../theme';

// Tab "Catálogo": entrada a Clientes y Productos (pantallas del integrante 2).
export default function CatalogoScreen({ navigation }) {
  return (
    <Pantalla>
      <Text style={s.intro}>Administra los datos que usarás al emitir tus facturas.</Text>
      <View style={s.grid}>
        <Mosaico
          icono="people"
          titulo="Clientes"
          texto="Buscar, crear y consultar RNC"
          onPress={() => navigation.navigate('Clientes')}
        />
        <Mosaico
          icono="cube"
          titulo="Productos"
          texto="Precios e ITBIS"
          color="#0E9F8B"
          fondo="#E3F6F3"
          onPress={() => navigation.navigate('Productos')}
        />
      </View>
    </Pantalla>
  );
}

function Mosaico({ icono, titulo, texto, onPress, color = colores.primario, fondo = colores.primarioSuave }) {
  return (
    <Tarjeta onPress={onPress} style={s.mosaico}>
      <View style={[s.icono, { backgroundColor: fondo }]}>
        <Ionicons name={icono} size={26} color={color} />
      </View>
      <Text style={[tipografia.subtitulo, s.titulo]}>{titulo}</Text>
      <Text style={tipografia.pequeno}>{texto}</Text>
      <View style={s.flecha}>
        <Ionicons name="arrow-forward" size={16} color={colores.primario} />
      </View>
    </Tarjeta>
  );
}

const s = StyleSheet.create({
  intro: { color: colores.textoSuave, fontSize: 15, marginBottom: espacio.lg, lineHeight: 21 },
  grid: { flexDirection: 'row', gap: espacio.md },
  mosaico: { flex: 1, minHeight: 180 },
  icono: { width: 52, height: 52, borderRadius: radio.md, alignItems: 'center', justifyContent: 'center' },
  titulo: { marginTop: espacio.lg, marginBottom: espacio.xs },
  flecha: {
    position: 'absolute',
    right: espacio.lg,
    bottom: espacio.lg,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colores.primarioSuave,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
