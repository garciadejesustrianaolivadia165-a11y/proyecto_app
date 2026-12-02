import React, { useState } from 'react';
import { ScrollView, Text } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { esCorreoValido } from '../../utils/validaciones';
import { Banner, Boton, Campo, s } from './ui';

export default function LoginScreen({ navigation, route }) {
  const { login } = useAuth();
  const [correo, setCorreo] = useState(route.params?.correo ?? '');
  const [clave, setClave] = useState('');
  const [error, setError] = useState(null);
  const [cargando, setCargando] = useState(false);
  const info = route.params?.mensaje;

  const valido = esCorreoValido(correo) && clave.length > 0;

  async function entrar() {
    setCargando(true);
    setError(null);
    try {
      await login(correo.trim(), clave);
    } catch (e) {
      setError(e.message);
      setCargando(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={s.pantalla} keyboardShouldPersistTaps="handled">
      <Text style={s.titulo}>Facturación Electrónica</Text>
      <Text style={s.sub}>Inicia sesión para continuar</Text>
      <Banner texto={info} tipo="ok" />
      <Banner texto={error} />
      <Campo
        placeholder="Correo"
        keyboardType="email-address"
        value={correo}
        onChangeText={setCorreo}
        error={correo && !esCorreoValido(correo) ? 'Correo inválido' : null}
      />
      <Campo placeholder="Clave" secureTextEntry value={clave} onChangeText={setClave} />
      <Boton titulo="Entrar" onPress={entrar} cargando={cargando} disabled={!valido} />
      <Boton titulo="¿Olvidaste tu clave?" secundario onPress={() => navigation.navigate('Recuperar')} />
      <Boton titulo="Crear cuenta" secundario onPress={() => navigation.navigate('Registro')} />
    </ScrollView>
  );
}
