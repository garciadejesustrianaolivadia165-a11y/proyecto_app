import React from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Avatar, Hero, IconoAccion, Tarjeta } from '../../components';
import { useAuth } from '../../context/AuthContext';
import { colores, espacio, radio, sombra, tipografia } from '../../theme';

// Tab "Más": encabezado morado con el perfil, accesos rápidos y opciones de cuenta.
export default function MasScreen({ navigation }) {
  const { usuario, logout } = useAuth();
  const nombre = [usuario?.nombre, usuario?.apellido].filter(Boolean).join(' ') || 'Usuario';

  const confirmarSalida = () =>
    Alert.alert('Cerrar sesión', '¿Seguro que deseas salir?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Salir', style: 'destructive', onPress: logout },
    ]);

  return (
    <ScrollView style={s.raiz} contentContainerStyle={{ paddingBottom: espacio.xxl }}>
      <Hero style={s.hero}>
        <View style={s.filaPerfil}>
          <Avatar nombre={nombre} foto={usuario?.foto_url} tamano={52} borde />
          <View style={{ flex: 1 }}>
            <Text style={s.hola}>Hola,</Text>
            <Text style={s.nombre} numberOfLines={1}>{nombre}</Text>
          </View>
          <TouchableOpacity style={s.botonCirculo} onPress={() => navigation.navigate('Perfil')} accessibilityLabel="Mi perfil">
            <Ionicons name="settings-outline" size={20} color="#fff" />
          </TouchableOpacity>
        </View>
        <Text style={s.correo}>{usuario?.correo}</Text>
      </Hero>

      {/* Tarjeta blanca flotante con accesos rápidos (como Top Up / Send / Request / History) */}
      <View style={s.accesos}>
        <IconoAccion icono="newspaper-outline" texto="Noticias" onPress={() => navigation.navigate('Noticias')} />
        <IconoAccion icono="play-circle-outline" texto="Videos" onPress={() => navigation.navigate('Videos')} />
        <IconoAccion icono="chatbubbles-outline" texto="Foro" onPress={() => navigation.navigate('Foro')} />
        <IconoAccion icono="person-outline" texto="Perfil" onPress={() => navigation.navigate('Perfil')} />
      </View>

      <View style={s.cuerpo}>
        <Text style={s.seccion}>Mi cuenta</Text>
        <Tarjeta style={s.grupo}>
          <Item icono="person-circle-outline" texto="Mi perfil y foto" onPress={() => navigation.navigate('Perfil')} />
          <Item icono="key-outline" texto="Cambiar clave" onPress={() => navigation.navigate('CambiarClave')} />
          <Item icono="log-out-outline" texto="Cerrar sesión" onPress={confirmarSalida} peligro ultimo />
        </Tarjeta>
      </View>
    </ScrollView>
  );
}

function Item({ icono, texto, onPress, peligro, ultimo }) {
  const color = peligro ? colores.error : colores.primario;
  return (
    <TouchableOpacity style={[s.item, !ultimo && s.itemBorde]} onPress={onPress}>
      <View style={[s.itemIcono, { backgroundColor: peligro ? colores.errorFondo : colores.primarioSuave }]}>
        <Ionicons name={icono} size={20} color={color} />
      </View>
      <Text style={[s.itemTxt, peligro && { color }]}>{texto}</Text>
      {!peligro && <Ionicons name="chevron-forward" size={18} color={colores.placeholder} />}
    </TouchableOpacity>
  );
}

const s = StyleSheet.create({
  raiz: { flex: 1, backgroundColor: colores.fondo },
  hero: { paddingBottom: 70 },
  filaPerfil: { flexDirection: 'row', alignItems: 'center', gap: espacio.md, marginTop: espacio.sm },
  hola: { color: 'rgba(255,255,255,0.75)', fontSize: 14 },
  nombre: { color: '#fff', fontSize: 22, fontWeight: '800' },
  correo: { color: 'rgba(255,255,255,0.75)', marginTop: espacio.md, fontSize: 14 },
  botonCirculo: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  accesos: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: colores.superficie,
    marginHorizontal: espacio.xl,
    marginTop: -48,
    paddingVertical: espacio.lg,
    borderRadius: radio.lg,
    ...sombra,
  },
  cuerpo: { paddingHorizontal: espacio.xl, paddingTop: espacio.xl },
  seccion: { ...tipografia.etiqueta, marginBottom: espacio.md },
  grupo: { paddingVertical: espacio.xs },
  item: { flexDirection: 'row', alignItems: 'center', gap: espacio.md, paddingVertical: espacio.md },
  itemBorde: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colores.borde },
  itemIcono: { width: 40, height: 40, borderRadius: radio.sm, alignItems: 'center', justifyContent: 'center' },
  itemTxt: { flex: 1, fontSize: 15, fontWeight: '600', color: colores.texto },
});
