import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Pantalla, Tarjeta } from '../../components';
import { colores, espacio, radio, tipografia } from '../../theme';

// Tab "Catálogo": entrada a Clientes y Productos (pantallas del integrante 2).
export default function CatalogoScreen({ navigation }) {
  return (
    <Pantalla>
      <Opcion
        icono="people-outline"
        titulo="Clientes"
        texto="Listar, buscar, crear y consultar RNC"
        onPress={() => navigation.navigate('Clientes')}
      />
      <Opcion
        icono="cube-outline"
        titulo="Productos"
        texto="Listar, buscar, crear y editar productos"
        onPress={() => navigation.navigate('Productos')}
      />
    </Pantalla>
  );
}

function Opcion({ icono, titulo, texto, onPress }) {
  return (
    <Tarjeta onPress={onPress} style={s.fila}>
      <View style={s.icono}>
        <Ionicons name={icono} size={26} color={colores.primario} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={tipografia.subtitulo}>{titulo}</Text>
        <Text style={tipografia.pequeno}>{texto}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color={colores.placeholder} />
    </Tarjeta>
  );
}

const s = StyleSheet.create({
  fila: { flexDirection: 'row', alignItems: 'center', gap: espacio.md },
  icono: { width: 48, height: 48, borderRadius: radio.md, backgroundColor: '#e7eef7', alignItems: 'center', justifyContent: 'center' },
});
