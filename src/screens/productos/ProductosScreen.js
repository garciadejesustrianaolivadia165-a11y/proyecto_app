import React, { useCallback, useRef, useState } from 'react';
import { FlatList, Image, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Campo, Cargando, MensajeError, Tarjeta, Vacio } from '../../components';
import BotonFlotante from '../../components/BotonFlotante';
import Segmento from '../../components/Segmento';
import useListaPaginada from '../../hooks/useListaPaginada';
import { listarProductos } from '../../api/productos';
import { moneda } from '../../utils/formato';
import { colores, espacio, radio, tipografia } from '../../theme';

const TIPOS = [
  { valor: '', texto: 'Todos' },
  { valor: 'producto', texto: 'Productos' },
  { valor: 'servicio', texto: 'Servicios' },
];

// Integrante 2 - Lista de productos y servicios: buscar, filtrar por tipo, paginar, crear y editar.
export default function ProductosScreen({ navigation }) {
  const [buscar, setBuscar] = useState('');
  const [tipo, setTipo] = useState('');

  const lista = useListaPaginada(
    (pagina) => listarProductos({ q: buscar.trim(), tipo, pagina }),
    (data) => ({ items: data.productos ?? [], total: data.total ?? 0 }),
    [buscar, tipo]
  );
  const categorias = lista.extra?.categorias ?? [];

  const refrescarRef = useRef(lista.refrescar);
  refrescarRef.current = lista.refrescar;
  const primeraVez = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (primeraVez.current) {
        primeraVez.current = false;
        return;
      }
      refrescarRef.current();
    }, [])
  );

  const filtrado = !!buscar.trim() || !!tipo;

  return (
    <View style={s.raiz}>
      <View style={s.filtros}>
        <Campo
          placeholder="Buscar por nombre, código o descripción..."
          value={buscar}
          onChangeText={setBuscar}
          returnKeyType="search"
        />
        <Segmento opciones={TIPOS} valor={tipo} onCambiar={setTipo} />
        {!lista.cargando && !lista.error && (
          <Text style={s.conteo}>
            {lista.total} {lista.total === 1 ? 'resultado' : 'resultados'}
          </Text>
        )}
      </View>

      {lista.cargando ? (
        <Cargando texto="Cargando productos..." />
      ) : (
        <FlatList
          contentContainerStyle={s.contenido}
          data={lista.items}
          keyExtractor={(p) => String(p.id)}
          keyboardShouldPersistTaps="handled"
          refreshControl={<RefreshControl refreshing={lista.refrescando} onRefresh={lista.refrescar} />}
          onEndReached={lista.cargarMas}
          onEndReachedThreshold={0.3}
          ListHeaderComponent={<MensajeError texto={lista.error} onReintentar={lista.recargar} />}
          ListEmptyComponent={
            !lista.error ? (
              <Vacio
                icono="cube-outline"
                texto={filtrado ? 'Ningún producto coincide con el filtro.' : 'Aún no tienes productos. Toca + para crear el primero.'}
              />
            ) : null
          }
          ListFooterComponent={lista.cargandoMas ? <Cargando enLinea texto="Cargando más..." /> : null}
          renderItem={({ item }) => (
            <FilaProducto
              producto={item}
              onPress={() => navigation.navigate('ProductoForm', { producto: item, categorias })}
            />
          )}
        />
      )}

      <BotonFlotante etiqueta="Nuevo producto" onPress={() => navigation.navigate('ProductoForm', { categorias })} />
    </View>
  );
}

function FilaProducto({ producto: p, onPress }) {
  const servicio = Number(p.bien_servicio) === 2 || p.tipo === 'servicio';
  return (
    <Tarjeta onPress={onPress} style={[s.fila, p.activo === false && s.inactivo]}>
      {p.imagen_url ? (
        <Image source={{ uri: p.imagen_url }} style={s.imagen} />
      ) : (
        <View style={[s.imagen, s.icono]}>
          <Ionicons name={servicio ? 'construct-outline' : 'cube-outline'} size={24} color={colores.primario} />
        </View>
      )}
      <View style={{ flex: 1 }}>
        <Text style={s.nombre} numberOfLines={2}>{p.nombre}</Text>
        <Text style={tipografia.pequeno} numberOfLines={1}>
          {[p.codigo, p.categoria, p.unidad_nombre].filter(Boolean).join(' · ') || (servicio ? 'Servicio' : 'Producto')}
        </Text>
        <View style={s.chips}>
          <Chip texto={servicio ? 'Servicio' : 'Producto'} />
          <Chip texto={`ITBIS ${p.tasa_itbis ?? 18}%`} />
          {p.activo === false && <Chip texto="Inactivo" gris />}
        </View>
      </View>
      <View style={s.precios}>
        <Text style={s.precio}>{moneda(p.precio_con_itbis ?? p.precio)}</Text>
        <Text style={tipografia.pequeno}>
          {Number(p.tasa_itbis) === 0 ? 'Exento' : `${moneda(p.precio)} + ITBIS`}
        </Text>
      </View>
    </Tarjeta>
  );
}

function Chip({ texto, gris }) {
  return (
    <View style={[s.chip, gris && s.chipGris]}>
      <Text style={[s.chipTxt, gris && s.chipTxtGris]}>{texto}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  raiz: { flex: 1, backgroundColor: colores.fondo },
  filtros: { paddingHorizontal: espacio.lg, paddingTop: espacio.lg },
  conteo: { ...tipografia.pequeno, marginTop: -espacio.xs, marginLeft: espacio.xs },
  contenido: { padding: espacio.lg, paddingBottom: 100 },
  fila: { flexDirection: 'row', alignItems: 'center', gap: espacio.md },
  inactivo: { opacity: 0.6 },
  imagen: { width: 52, height: 52, borderRadius: radio.md, backgroundColor: colores.borde },
  icono: { backgroundColor: '#e7eef7', alignItems: 'center', justifyContent: 'center' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: espacio.xs, marginTop: espacio.xs },
  chip: { backgroundColor: '#e0f2f1', borderRadius: radio.pill, paddingHorizontal: espacio.sm, paddingVertical: 2 },
  chipGris: { backgroundColor: colores.fondo },
  chipTxt: { color: colores.acento, fontSize: 11, fontWeight: '700' },
  chipTxtGris: { color: colores.textoSuave },
  nombre: { fontSize: 16, fontWeight: '600', color: colores.texto },
  precios: { alignItems: 'flex-end', maxWidth: 130 },
  precio: { fontSize: 15, fontWeight: '700', color: colores.primario },
});
