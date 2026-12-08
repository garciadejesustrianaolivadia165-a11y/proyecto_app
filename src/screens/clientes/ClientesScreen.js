import React, { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Campo, Cargando, MensajeError, Tarjeta, Vacio } from '../../components';
import BotonFlotante from '../../components/BotonFlotante';
import useListaPaginada from '../../hooks/useListaPaginada';
import { listarClientes } from '../../api/clientes';
import { colores, espacio, radio, tipografia } from '../../theme';

// Integrante 2 - Lista de clientes: buscar (nombre, RNC o correo), paginar, crear y editar.
export default function ClientesScreen({ navigation }) {
  const [buscar, setBuscar] = useState('');

  const lista = useListaPaginada(
    (pagina) => listarClientes({ q: buscar.trim(), pagina }),
    (data) => ({ items: data.clientes ?? [], total: data.total ?? 0 }),
    [buscar]
  );

  // Botón "Consultar RNC" en la barra superior.
  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity onPress={() => navigation.navigate('ConsultaRnc')} accessibilityLabel="Consultar RNC" hitSlop={10}>
          <Ionicons name="search-circle-outline" size={28} color={colores.textoInverso} />
        </TouchableOpacity>
      ),
    });
  }, [navigation]);

  // Al volver del formulario, refrescar (la primera vez ya carga el hook).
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

  return (
    <View style={s.raiz}>
      <View style={s.filtros}>
        <Campo
          placeholder="Buscar por nombre, RNC o correo..."
          value={buscar}
          onChangeText={setBuscar}
          autoCapitalize="none"
          returnKeyType="search"
        />
        {!lista.cargando && !lista.error && (
          <Text style={s.conteo}>
            {lista.total} {lista.total === 1 ? 'cliente' : 'clientes'}
            {buscar.trim() ? ' encontrados' : ''}
          </Text>
        )}
      </View>

      {lista.cargando ? (
        <Cargando texto="Cargando clientes..." />
      ) : (
        <FlatList
          contentContainerStyle={s.contenido}
          data={lista.items}
          keyExtractor={(c) => String(c.id)}
          keyboardShouldPersistTaps="handled"
          refreshControl={<RefreshControl refreshing={lista.refrescando} onRefresh={lista.refrescar} />}
          onEndReached={lista.cargarMas}
          onEndReachedThreshold={0.3}
          ListHeaderComponent={<MensajeError texto={lista.error} onReintentar={lista.recargar} />}
          ListEmptyComponent={
            !lista.error ? (
              <Vacio
                icono="people-outline"
                texto={buscar.trim() ? 'Ningún cliente coincide con la búsqueda.' : 'Aún no tienes clientes. Toca + para crear el primero.'}
              />
            ) : null
          }
          ListFooterComponent={lista.cargandoMas ? <Cargando enLinea texto="Cargando más..." /> : null}
          renderItem={({ item }) => (
            <FilaCliente cliente={item} onPress={() => navigation.navigate('ClienteForm', { cliente: item })} />
          )}
        />
      )}

      <BotonFlotante etiqueta="Nuevo cliente" onPress={() => navigation.navigate('ClienteForm')} />
    </View>
  );
}

function FilaCliente({ cliente, onPress }) {
  const iniciales = (cliente.nombre || '?')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();
  const contacto = [cliente.telefono, cliente.correo].filter(Boolean).join(' · ');

  return (
    <Tarjeta onPress={onPress} style={s.fila}>
      <View style={s.avatar}>
        <Text style={s.iniciales}>{iniciales}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={tipografia.subtitulo} numberOfLines={1}>{cliente.nombre}</Text>
        {!!cliente.nombre_comercial && cliente.nombre_comercial !== cliente.nombre && (
          <Text style={tipografia.pequeno} numberOfLines={1}>{cliente.nombre_comercial}</Text>
        )}
        <View style={s.meta}>
          <View style={[s.chip, !cliente.rnc && s.chipGris]}>
            <Text style={[s.chipTxt, !cliente.rnc && s.chipTxtGris]}>
              {cliente.rnc ? `RNC ${cliente.rnc}` : 'Sin RNC'}
            </Text>
          </View>
        </View>
        {!!contacto && <Text style={[tipografia.pequeno, s.contacto]} numberOfLines={1}>{contacto}</Text>}
      </View>
      <Ionicons name="chevron-forward" size={20} color={colores.placeholder} />
    </Tarjeta>
  );
}

const s = StyleSheet.create({
  raiz: { flex: 1, backgroundColor: colores.fondo },
  filtros: { paddingHorizontal: espacio.lg, paddingTop: espacio.lg },
  conteo: { ...tipografia.pequeno, marginTop: -espacio.xs, marginLeft: espacio.xs },
  contenido: { padding: espacio.lg, paddingBottom: 100 },
  fila: { flexDirection: 'row', alignItems: 'center', gap: espacio.md },
  avatar: { width: 46, height: 46, borderRadius: 23, backgroundColor: colores.primario, alignItems: 'center', justifyContent: 'center' },
  iniciales: { color: '#fff', fontWeight: '700', fontSize: 16 },
  meta: { flexDirection: 'row', marginTop: espacio.xs },
  chip: { backgroundColor: '#e0f2f1', borderRadius: radio.pill, paddingHorizontal: espacio.sm, paddingVertical: 2 },
  chipGris: { backgroundColor: colores.fondo },
  chipTxt: { color: colores.acento, fontSize: 12, fontWeight: '700' },
  chipTxtGris: { color: colores.textoSuave },
  contacto: { marginTop: espacio.xs },
});
