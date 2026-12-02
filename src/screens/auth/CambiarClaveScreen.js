import React, { useState } from 'react';
import { ScrollView, Text } from 'react-native';
import { cambiarClave } from '../../api/auth';
import { useAuth } from '../../context/AuthContext';
import { claveValida } from '../../utils/validaciones';
import { Banner, Boton, Campo, s } from './ui';

// obligatorio = true cuando se entró con clave temporal: no se puede usar la app hasta cambiarla.
export default function CambiarClaveScreen({ navigation, obligatorio }) {
  const { claveCambiada, logout } = useAuth();
  const [actual, setActual] = useState('');
  const [nueva, setNueva] = useState('');
  const [confirmar, setConfirmar] = useState('');
  const [error, setError] = useState(null);
  const [ok, setOk] = useState(null);
  const [cargando, setCargando] = useState(false);

  const valido = (obligatorio || actual.length > 0) && claveValida(nueva) && nueva === confirmar;

  async function guardar() {
    setCargando(true);
    setError(null);
    try {
      const res = await cambiarClave(obligatorio ? null : actual, nueva);
      if (!res.data.ok) return setError(res.data.error);
      setActual('');
      setNueva('');
      setConfirmar('');
      setOk(res.data.mensaje || 'Clave actualizada');
      await claveCambiada(); // si era obligatoria, el navegador pasa solo a la app
    } catch (e) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={s.pantalla} keyboardShouldPersistTaps="handled">
      <Text style={s.titulo}>Cambiar clave</Text>
      {obligatorio && <Text style={s.sub}>Entraste con una clave temporal. Debes crear una nueva para continuar.</Text>}
      <Banner texto={error} />
      <Banner texto={ok} tipo="ok" />
      {!obligatorio && <Campo placeholder="Clave actual" secureTextEntry value={actual} onChangeText={setActual} />}
      <Campo
        placeholder="Nueva clave (mín. 6)"
        secureTextEntry
        value={nueva}
        onChangeText={setNueva}
        error={nueva && !claveValida(nueva) ? 'Mínimo 6 caracteres' : null}
      />
      <Campo
        placeholder="Confirmar nueva clave"
        secureTextEntry
        value={confirmar}
        onChangeText={setConfirmar}
        error={confirmar && confirmar !== nueva ? 'Las claves no coinciden' : null}
      />
      <Boton titulo="Guardar" onPress={guardar} cargando={cargando} disabled={!valido} />
      {obligatorio && <Boton titulo="Cerrar sesión" secundario onPress={logout} />}
    </ScrollView>
  );
}
