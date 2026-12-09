import React, { useCallback, useEffect, useRef, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Avatar, Campo, Cargando, MensajeError, Tarjeta, Vacio } from '../../components';
import { listarPreguntas } from '../../api/contenido';
import { textoError } from '../../hooks/useCarga';
import { fechaCorta } from '../../utils/formato';
import { colores, espacio, radio, sombra, sombraPrimaria, tipografia } from '../../theme';

// Foro: ver preguntas (todas o solo las de nuestra app), buscar y crear nuevas.
export default function ForoScreen({ navigation }) {
  const [preguntas, setPreguntas] = useState([]);
  const [buscar, setBuscar] = useState('');
  const [alcance, setAlcance] = useState('todos');
  const [cargando, setCargando] = useState(true);
  const [refrescando, setRefrescando] = useState(false);
  const [error, setError] = useState(null);

  const cargar = useCallback(
    async (modo) => {
      if (modo === 'refresco') setRefrescando(true);
      else setCargando(true);
      setError(null);
      try {
        const { data } = await listarPreguntas({ buscar: buscar.trim(), alcance });
        if (data.ok === false) throw new Error(data.error);
        setPreguntas(data.preguntas ?? []);
      } catch (e) {
        setError(textoError(e));
      } finally {
        setCargando(false);
        setRefrescando(false);
      }
    },
    [buscar, alcance]
  );

  // Buscar con un retardo de 500 ms para no gastar una llamada por cada letra.
  useEffect(() => {
    const t = setTimeout(() => cargar(), 500);
    return () => clearTimeout(t);
  }, [cargar]);

  // Al volver de crear/responder, refrescar la lista (no en la primera vez, que ya carga arriba).
  const cargarRef = useRef(cargar);
  cargarRef.current = cargar;
  const primeraVez = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (primeraVez.current) {
        primeraVez.current = false;
        return;
      }
      cargarRef.current('refresco');
    }, [])
  );

  return (
    <View style={s.raiz}>
      <View style={s.filtros}>
        <Campo icono="search-outline" placeholder="Buscar en el foro..." value={buscar} onChangeText={setBuscar} autoCapitalize="sentences" />
        <View style={s.segmento}>
          {[
            ['todos', 'Todas'],
            ['matricula', 'De nuestra app'],
          ].map(([valor, texto]) => (
            <TouchableOpacity
              key={valor}
              style={[s.opcion, alcance === valor && s.opcionActiva]}
              onPress={() => setAlcance(valor)}
            >
              <Text style={[s.opcionTxt, alcance === valor && s.opcionTxtActiva]}>{texto}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {cargando ? (
        <Cargando texto="Cargando preguntas..." />
      ) : (
        <FlatList
          contentContainerStyle={s.contenido}
          data={preguntas}
          keyExtractor={(p) => String(p.id)}
          refreshControl={<RefreshControl refreshing={refrescando} onRefresh={() => cargar('refresco')} />}
          ListHeaderComponent={<MensajeError texto={error} onReintentar={() => cargar()} />}
          ListEmptyComponent={
            !error ? <Vacio texto="Aún no hay preguntas. ¡Sé el primero en preguntar!" icono="chatbubbles-outline" /> : null
          }
          renderItem={({ item }) => (
            <Tarjeta onPress={() => navigation.navigate('Pregunta', { id: item.id, titulo: item.titulo })}>
              <View style={s.autorFila}>
                <Avatar nombre={item.autor} foto={item.autor_foto_url} tamano={40} />
                <View style={{ flex: 1 }}>
                  <Text style={s.autor} numberOfLines={1}>{item.autor}</Text>
                  <Text style={tipografia.pequeno}>{fechaCorta(item.creado)}</Text>
                </View>
                <View style={s.respuestas}>
                  <Ionicons name="chatbubble-ellipses" size={14} color={colores.primario} />
                  <Text style={s.respuestasTxt}>{item.total_respuestas ?? 0}</Text>
                </View>
              </View>
              <Text style={tipografia.subtitulo} numberOfLines={2}>{item.titulo}</Text>
              <Text style={s.extracto} numberOfLines={2}>{item.contenido}</Text>
            </Tarjeta>
          )}
        />
      )}

      <TouchableOpacity
        style={s.fab}
        onPress={() => navigation.navigate('NuevaPregunta')}
        accessibilityLabel="Hacer una pregunta"
      >
        <Ionicons name="add" size={30} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}

const s = StyleSheet.create({
  raiz: { flex: 1, backgroundColor: colores.fondo },
  filtros: { paddingHorizontal: espacio.lg, paddingTop: espacio.lg },
  segmento: { flexDirection: 'row', backgroundColor: colores.superficie, borderRadius: radio.pill, padding: 4, ...sombra },
  opcion: { flex: 1, paddingVertical: espacio.sm + 2, borderRadius: radio.pill, alignItems: 'center' },
  opcionActiva: { backgroundColor: colores.primario },
  opcionTxt: { color: colores.textoSuave, fontWeight: '700' },
  opcionTxtActiva: { color: colores.textoInverso },
  autorFila: { flexDirection: 'row', alignItems: 'center', gap: espacio.md, marginBottom: espacio.md },
  autor: { fontWeight: '700', color: colores.texto, fontSize: 14 },
  contenido: { padding: espacio.lg, paddingBottom: 100 },
  extracto: { color: colores.textoSuave, marginTop: espacio.xs, fontSize: 14 },
  respuestas: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colores.primarioSuave, paddingHorizontal: 10, paddingVertical: 4, borderRadius: radio.pill },
  respuestasTxt: { color: colores.primario, fontWeight: '700', fontSize: 13 },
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
    ...sombraPrimaria,
  },
});
