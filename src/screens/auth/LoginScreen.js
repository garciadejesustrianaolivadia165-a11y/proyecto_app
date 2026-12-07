import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { esCorreoValido } from '../../utils/validaciones';
import { Hero } from '../../components';
import { colores, espacio, radio } from '../../theme';
import { Banner, Boton, Campo } from './ui';

// Lógica: integrante 1. Diseño: integrante 7 (encabezado morado + hoja blanca).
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
    <KeyboardAvoidingView style={s.raiz} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled" bounces={false}>
        <Hero redondeado={false} style={s.hero}>
          <View style={s.logo}>
            <Ionicons name="receipt" size={34} color={colores.primario} />
          </View>
          <Text style={s.marca}>e-Factura</Text>
          <Text style={s.lema}>Emite tus comprobantes fiscales electrónicos desde el teléfono.</Text>
        </Hero>

        <View style={s.hoja}>
          <Text style={s.titulo}>Iniciar sesión</Text>
          <Text style={s.sub}>Ingresa con tu correo y clave</Text>
          <Banner texto={info} tipo="ok" />
          <Banner texto={error} />
          <Campo
            icono="mail-outline"
            placeholder="Correo electrónico"
            keyboardType="email-address"
            value={correo}
            onChangeText={setCorreo}
            error={correo && !esCorreoValido(correo) ? 'Correo inválido' : null}
          />
          <Campo icono="lock-closed-outline" placeholder="Clave" secureTextEntry value={clave} onChangeText={setClave} />
          <TouchableOpacity style={s.olvido} onPress={() => navigation.navigate('Recuperar')}>
            <Text style={s.enlace}>¿Olvidaste tu clave?</Text>
          </TouchableOpacity>
          <Boton titulo="Entrar" onPress={entrar} cargando={cargando} disabled={!valido} />
          <View style={s.registro}>
            <Text style={s.registroTxt}>¿No tienes cuenta? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Registro')}>
              <Text style={s.enlace}>Crear cuenta</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}


const s = StyleSheet.create({
  raiz: { flex: 1, backgroundColor: colores.superficie },
  hero: { paddingBottom: 64, alignItems: 'flex-start' },
  logo: {
    width: 64,
    height: 64,
    borderRadius: radio.lg,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: espacio.xl,
  },
  marca: { color: '#fff', fontSize: 30, fontWeight: '800', marginTop: espacio.lg },
  lema: { color: 'rgba(255,255,255,0.8)', fontSize: 15, marginTop: espacio.sm, lineHeight: 21, maxWidth: 300 },
  hoja: {
    flex: 1,
    backgroundColor: colores.superficie,
    borderTopLeftRadius: radio.xl,
    borderTopRightRadius: radio.xl,
    marginTop: -32,
    padding: espacio.xl,
  },
  titulo: { fontSize: 24, fontWeight: '800', color: colores.texto },
  sub: { color: colores.textoSuave, marginTop: espacio.xs, marginBottom: espacio.xl, fontSize: 15 },
  olvido: { alignSelf: 'flex-end', marginTop: -espacio.xs },
  enlace: { color: colores.primario, fontWeight: '700', fontSize: 14 },
  registro: { flexDirection: 'row', justifyContent: 'center', marginTop: espacio.xl },
  registroTxt: { color: colores.textoSuave, fontSize: 14 },
});
