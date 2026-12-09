import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Avatar, Boton, Campo, Cargando, MensajeError, Pantalla, Tarjeta } from '../../components';
import useCarga, { textoError } from '../../hooks/useCarga';
import { responderPregunta, verPregunta } from '../../api/contenido';
import { fechaHora } from '../../utils/formato';
import { colores, espacio, tipografia } from '../../theme';

// Ver una pregunta con sus respuestas y responderla.
export default function PreguntaDetalleScreen({ route }) {
  const { id } = route.params;
  const { datos: p, cargando, error, recargar } = useCarga(
    () => verPregunta(id),
    (data) => data.pregunta ?? data
  );
  const [respuesta, setRespuesta] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [errorEnvio, setErrorEnvio] = useState(null);
  const [exito, setExito] = useState(null);
  const [tocado, setTocado] = useState(false);

  const errorValidacion =
    tocado && respuesta.trim().length < 3 ? 'Escribe al menos 3 caracteres.' : null;

  async function enviar() {
    setTocado(true);
    if (respuesta.trim().length < 3) return;
    setEnviando(true);
    setErrorEnvio(null);
    setExito(null);
    try {
      const { data } = await responderPregunta(id, respuesta.trim());
      if (data.ok === false) throw new Error(data.error);
      setRespuesta('');
      setTocado(false);
      setExito('Respuesta publicada.');
      recargar();
    } catch (e) {
      setErrorEnvio(textoError(e));
    } finally {
      setEnviando(false);
    }
  }

  if (cargando && !p) return <Cargando texto="Cargando pregunta..." />;

  return (
    <Pantalla>
      <MensajeError texto={error} onReintentar={recargar} />
      {p && (
        <>
          <Tarjeta>
            <Text style={tipografia.titulo}>{p.titulo}</Text>
            <Text style={s.meta}>
              {p.autor} · {fechaHora(p.creado)}
            </Text>
            <Text style={tipografia.cuerpo}>{p.contenido}</Text>
          </Tarjeta>

          <Text style={s.seccion}>
            {(p.respuestas?.length ?? 0) === 1 ? '1 respuesta' : `${p.respuestas?.length ?? 0} respuestas`}
          </Text>
          {(p.respuestas ?? []).map((r) => (
            <View key={r.id} style={s.respuesta}>
              <Avatar nombre={r.autor} foto={r.autor_foto_url} tamano={36} />
              <View style={s.burbuja}>
                <Text style={s.autor}>{r.autor}</Text>
                <Text style={tipografia.cuerpo}>{r.contenido}</Text>
                <Text style={tipografia.pequeno}>{fechaHora(r.creado)}</Text>
              </View>
            </View>
          ))}

          <Text style={s.seccion}>Tu respuesta</Text>
          <MensajeError texto={errorEnvio} />
          <MensajeError texto={exito} tipo="exito" />
          <Campo
            placeholder="Escribe tu respuesta..."
            value={respuesta}
            onChangeText={setRespuesta}
            onBlur={() => setTocado(true)}
            error={errorValidacion}
            multiline
            autoCapitalize="sentences"
          />
          <Boton titulo="Responder" onPress={enviar} cargando={enviando} disabled={!respuesta.trim()} />
        </>
      )}
    </Pantalla>
  );
}

const s = StyleSheet.create({
  meta: { ...tipografia.pequeno, marginTop: espacio.xs, marginBottom: espacio.md },
  seccion: { ...tipografia.etiqueta, marginTop: espacio.lg, marginBottom: espacio.md },
  respuesta: { flexDirection: 'row', gap: espacio.sm, marginBottom: espacio.md, alignItems: 'flex-start' },
  burbuja: {
    flex: 1,
    backgroundColor: colores.superficie,
    padding: espacio.md,
    borderRadius: 16,
    borderTopLeftRadius: 4,
    gap: espacio.xs,
  },
  autor: { fontWeight: '700', color: colores.primario },
});
