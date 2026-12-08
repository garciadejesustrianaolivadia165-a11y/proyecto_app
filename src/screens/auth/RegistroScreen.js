import React, { useState } from 'react';
import { ScrollView, Text } from 'react-native';
import { registrarUsuario } from '../../api/auth';
import { claveValida, esCorreoValido } from '../../utils/validaciones';
import { Banner, Boton, Campo, s } from './ui';

export default function RegistroScreen({ navigation }) {
  const [f, setF] = useState({ nombre: '', apellido: '', correo: '', clave: '', confirmar: '' });
  const [error, setError] = useState(null);
  const [cargando, setCargando] = useState(false);
  const set = (k) => (v) => setF((p) => ({ ...p, [k]: v }));

  const errores = {
    nombre: !f.nombre.trim() ? 'Obligatorio' : null,
    apellido: !f.apellido.trim() ? 'Obligatorio' : null,
    correo: !esCorreoValido(f.correo) ? 'Correo inválido' : null,
    clave: !claveValida(f.clave) ? 'Mínimo 6 caracteres' : null,
    confirmar: f.confirmar !== f.clave ? 'Las claves no coinciden' : null,
  };
  const valido = Object.values(errores).every((e) => !e);
  const ver = (k) => (f[k] ? errores[k] : null);

  async function registrar() {
    setCargando(true);
    setError(null);
    try {
      const res = await registrarUsuario({
        nombre: f.nombre.trim(),
        apellido: f.apellido.trim(),
        correo: f.correo.trim(),
        clave: f.clave,
      });
      if (!res.data.ok) return setError(res.data.error);
      navigation.navigate('Login', {
        correo: f.correo.trim(),
        mensaje: res.data.mensaje || 'Cuenta creada. Inicia sesión.',
      });
    } catch (e) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={s.pantalla} keyboardShouldPersistTaps="handled">
      <Text style={s.titulo}>Crear cuenta</Text>
      <Banner texto={error} />
      <Campo placeholder="Nombre" autoCapitalize="words" value={f.nombre} onChangeText={set('nombre')} error={ver('nombre')} />
      <Campo placeholder="Apellido" autoCapitalize="words" value={f.apellido} onChangeText={set('apellido')} error={ver('apellido')} />
      <Campo placeholder="Correo" keyboardType="email-address" value={f.correo} onChangeText={set('correo')} error={ver('correo')} />
      <Campo placeholder="Clave (mín. 6)" secureTextEntry value={f.clave} onChangeText={set('clave')} error={ver('clave')} />
      <Campo placeholder="Confirmar clave" secureTextEntry value={f.confirmar} onChangeText={set('confirmar')} error={ver('confirmar')} />
      <Boton titulo="Registrarme" onPress={registrar} cargando={cargando} disabled={!valido} />
      <Boton titulo="Volver al login" secundario onPress={() => navigation.goBack()} />
    </ScrollView>
  );
}
