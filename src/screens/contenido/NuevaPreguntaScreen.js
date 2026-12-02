import React, { useState } from 'react';
import { Boton, Campo, Encabezado, MensajeError, Pantalla } from '../../components';
import { crearPregunta } from '../../api/contenido';
import { textoError } from '../../hooks/useCarga';

// Crear una pregunta en el foro, con validación visual de los campos.
export default function NuevaPreguntaScreen({ navigation }) {
  const [titulo, setTitulo] = useState('');
  const [contenido, setContenido] = useState('');
  const [tocados, setTocados] = useState({});
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState(null);

  const errores = {
    titulo: titulo.trim().length < 5 ? 'El título debe tener al menos 5 caracteres.' : null,
    contenido: contenido.trim().length < 10 ? 'Describe tu pregunta (mínimo 10 caracteres).' : null,
  };
  const valido = !errores.titulo && !errores.contenido;

  async function publicar() {
    setTocados({ titulo: true, contenido: true });
    if (!valido) return;
    setEnviando(true);
    setError(null);
    try {
      const { data } = await crearPregunta(titulo.trim(), contenido.trim());
      if (data.ok === false) throw new Error(data.error);
      navigation.goBack();
    } catch (e) {
      setError(textoError(e));
      setEnviando(false);
    }
  }

  return (
    <Pantalla>
      <Encabezado titulo="Nueva pregunta" subtitulo="Tu pregunta será visible para toda la comunidad." />
      <MensajeError texto={error} />
      <Campo
        etiqueta="Título"
        placeholder="¿Qué diferencia hay entre e-CF 31 y 32?"
        value={titulo}
        onChangeText={setTitulo}
        onBlur={() => setTocados((t) => ({ ...t, titulo: true }))}
        error={tocados.titulo ? errores.titulo : null}
        autoCapitalize="sentences"
        maxLength={150}
      />
      <Campo
        etiqueta="Detalle"
        placeholder="Explica tu duda con detalle..."
        value={contenido}
        onChangeText={setContenido}
        onBlur={() => setTocados((t) => ({ ...t, contenido: true }))}
        error={tocados.contenido ? errores.contenido : null}
        multiline
        autoCapitalize="sentences"
      />
      <Boton titulo="Publicar pregunta" onPress={publicar} cargando={enviando} />
    </Pantalla>
  );
}
