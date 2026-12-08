import React, { useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { Boton, Campo, Encabezado, MensajeError, Pantalla } from '../../components';
import { consultarRnc } from '../../api/clientes';
import { textoError } from '../../hooks/useCarga';
import { esRncValido, soloDigitos } from '../../utils/validaciones';
import { tipografia, espacio } from '../../theme';
import { ResultadoDgii } from './ClienteFormScreen';

// Integrante 2 - Consultar un RNC o cédula en la DGII y, si existe, crear el cliente con esos datos.
export default function ConsultaRncScreen({ navigation }) {
  const [rnc, setRnc] = useState('');
  const [tocado, setTocado] = useState(false);
  const [consultando, setConsultando] = useState(false);
  const [resultado, setResultado] = useState(null);
  const [error, setError] = useState(null);

  const errorRnc = tocado && !esRncValido(rnc) ? 'El RNC debe tener 9 dígitos (u 11 si es cédula).' : null;

  async function consultar() {
    setTocado(true);
    if (!esRncValido(rnc)) return;
    setConsultando(true);
    setResultado(null);
    setError(null);
    try {
      const { data } = await consultarRnc(soloDigitos(rnc));
      if (data.ok === false) throw new Error(data.error);
      setResultado(data.contribuyente);
    } catch (e) {
      setError(e.status === 404 ? 'No se encontró ningún contribuyente con ese RNC.' : textoError(e));
    } finally {
      setConsultando(false);
    }
  }

  return (
    <Pantalla>
      <Encabezado titulo="Consultar RNC" subtitulo="Busca un contribuyente en la DGII por su RNC o cédula." />
      <Campo
        etiqueta="RNC o cédula"
        placeholder="131880681"
        keyboardType="number-pad"
        maxLength={13}
        value={rnc}
        onChangeText={(v) => {
          setRnc(v);
          setResultado(null);
          setError(null);
        }}
        onBlur={() => setTocado(true)}
        onSubmitEditing={consultar}
        error={errorRnc}
      />
      <Boton titulo="Consultar en la DGII" onPress={consultar} cargando={consultando} disabled={!rnc.trim()} />

      <MensajeError texto={error} style={s.separado} />
      {!!resultado && (
        <>
          <Text style={[tipografia.etiqueta, s.separado]}>RESULTADO</Text>
          <ResultadoDgii c={resultado} />
          <Boton
            titulo="Crear cliente con este RNC"
            onPress={() => navigation.navigate('ClienteForm', { contribuyente: resultado })}
          />
        </>
      )}
    </Pantalla>
  );
}

const s = StyleSheet.create({
  separado: { marginTop: espacio.lg, marginBottom: espacio.sm },
});
