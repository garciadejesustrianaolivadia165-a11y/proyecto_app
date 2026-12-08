import React, { useCallback, useEffect, useRef, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Campo, Cargando, MensajeError, Tarjeta, Vacio } from '../../components';
import { listarPreguntas } from '../../api/contenido';
import { textoError } from '../../hooks/useCarga';
import { fechaCorta } from '../../utils/formato';
import { colores, espacio, radio, sombra, tipografia } from '../../theme';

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
        <Campo placeholder="Buscar en el foro..." value={buscar} onChangeText={setBuscar} autoCapitalize="sentences" />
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
              <Text style={tipografia.subtitulo} numberOfLines={2}>{item.titulo}</Text>
              <Text style={s.extracto} numberOfLines={2}>{item.contenido}</Text>
              <View style={s.meta}>
                <Text style={tipografia.pequeno}>
                  {item.autor} · {fechaCorta(item.creado)}
                </Text>
                <View style={s.respuestas}>
                  <Ionicons name="chatbubble-outline" size={14} color={colores.acento} />
                  <Text style={s.respuestasTxt}>{item.total_respuestas ?? 0}</Text>
                </View>
              </View>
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
  segmento: { flexDirection: 'row', backgroundColor: colores.borde, borderRadius: radio.md, padding: 3 },
  opcion: { flex: 1, paddingVertical: espacio.sm, borderRadius: radio.sm, alignItems: 'center' },
  opcionActiva: { backgroundColor: colores.superficie, ...sombra },
  opcionTxt: { color: colores.textoSuave, fontWeight: '600' },
  opcionTxtActiva: { color: colores.primario },
  contenido: { padding: espacio.lg, paddingBottom: 100 },
  extracto: { color: colores.textoSuave, marginTop: espacio.xs, fontSize: 14 },
  meta: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: espacio.sm },
  respuestas: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  respuestasTxt: { color: colores.acento, fontWeight: '700' },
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
