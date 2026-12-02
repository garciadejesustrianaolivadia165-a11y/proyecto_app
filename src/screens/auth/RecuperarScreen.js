import React, { useState } from 'react';
import { ScrollView, Text } from 'react-native';
import { resetClave } from '../../api/auth';
import { esCorreoValido } from '../../utils/validaciones';
import { Banner, Boton, Campo, s } from './ui';

export default function RecuperarScreen({ navigation }) {
  const [correo, setCorreo] = useState('');
  const [temporal, setTemporal] = useState(null);
  const [error, setError] = useState(null);
  const [cargando, setCargando] = useState(false);

  async function recuperar() {
    setCargando(true);
    setError(null);
    setTemporal(null);
    try {
      const res = await resetClave(correo.trim());
      if (!res.data.ok) setError(res.data.error);
      else setTemporal(res.data.clave_temporal);
    } catch (e) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={s.pantalla} keyboardShouldPersistTaps="handled">
      <Text style={s.titulo}>Recuperar clave</Text>
      <Text style={s.sub}>Te mostraremos una clave temporal. Al entrar con ella deberás cambiarla.</Text>
      <Banner texto={error} />
      <Campo
        placeholder="Correo"
        keyboardType="email-address"
        value={correo}
        onChangeText={setCorreo}
        error={correo && !esCorreoValido(correo) ? 'Correo inválido' : null}
      />
      <Boton titulo="Generar clave temporal" onPress={recuperar} cargando={cargando} disabled={!esCorreoValido(correo)} />
      {temporal && (
        <>
          <Banner tipo="ok" texto="Tu clave temporal (válida 1 hora, un solo uso):" />
          <Text selectable style={s.clave}>{temporal}</Text>
          <Boton titulo="Ir a iniciar sesión" onPress={() => navigation.navigate('Login', { correo: correo.trim() })} />
        </>
      )}
      <Boton titulo="Volver" secundario onPress={() => navigation.goBack()} />
    </ScrollView>
  );
}
