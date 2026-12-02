import React from 'react';
import { Alert, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Pantalla, Tarjeta } from '../../components';
import { useAuth } from '../../context/AuthContext';
import { colores, espacio, radio, tipografia } from '../../theme';

// Tab "Más": perfil, contenido (noticias, videos, foro) y cuenta.
export default function MasScreen({ navigation }) {
  const { usuario, logout } = useAuth();
  const nombre = [usuario?.nombre, usuario?.apellido].filter(Boolean).join(' ') || 'Usuario';
  const iniciales = nombre
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const confirmarSalida = () =>
    Alert.alert('Cerrar sesión', '¿Seguro que deseas salir?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Salir', style: 'destructive', onPress: logout },
    ]);

  return (
    <Pantalla>
      <Tarjeta onPress={() => navigation.navigate('Perfil')} style={s.perfil}>
        {usuario?.foto_url ? (
          <Image source={{ uri: usuario.foto_url }} style={s.avatar} />
        ) : (
          <View style={[s.avatar, s.avatarIniciales]}>
            <Text style={s.iniciales}>{iniciales}</Text>
          </View>
        )}
        <View style={{ flex: 1 }}>
          <Text style={tipografia.subtitulo}>{nombre}</Text>
          <Text style={tipografia.pequeno}>{usuario?.correo}</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={colores.placeholder} />
      </Tarjeta>

      <Text style={s.seccion}>Comunidad</Text>
      <Tarjeta style={s.grupo}>
        <Item icono="newspaper-outline" texto="Noticias" onPress={() => navigation.navigate('Noticias')} />
        <Item icono="play-circle-outline" texto="Videos" onPress={() => navigation.navigate('Videos')} />
        <Item icono="chatbubbles-outline" texto="Foro" onPress={() => navigation.navigate('Foro')} ultimo />
      </Tarjeta>

      <Text style={s.seccion}>Cuenta</Text>
      <Tarjeta style={s.grupo}>
        <Item icono="key-outline" texto="Cambiar clave" onPress={() => navigation.navigate('CambiarClave')} />
        <Item icono="log-out-outline" texto="Cerrar sesión" onPress={confirmarSalida} peligro ultimo />
      </Tarjeta>
    </Pantalla>
  );
}

function Item({ icono, texto, onPress, peligro, ultimo }) {
  const color = peligro ? colores.error : colores.primario;
  return (
    <TouchableOpacity style={[s.item, !ultimo && s.itemBorde]} onPress={onPress}>
      <Ionicons name={icono} size={22} color={color} />
      <Text style={[s.itemTxt, peligro && { color }]}>{texto}</Text>
      {!peligro && <Ionicons name="chevron-forward" size={18} color={colores.placeholder} />}
    </TouchableOpacity>
  );
}

const s = StyleSheet.create({
  perfil: { flexDirection: 'row', alignItems: 'center', gap: espacio.md },
  avatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: colores.borde },
  avatarIniciales: { backgroundColor: colores.primario, alignItems: 'center', justifyContent: 'center' },
  iniciales: { color: '#fff', fontSize: 20, fontWeight: '700' },
  seccion: { ...tipografia.etiqueta, textTransform: 'uppercase', marginTop: espacio.md, marginBottom: espacio.sm, marginLeft: espacio.xs },
  grupo: { paddingVertical: 0 },
  item: { flexDirection: 'row', alignItems: 'center', gap: espacio.md, paddingVertical: espacio.lg },
  itemBorde: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colores.borde },
  itemTxt: { flex: 1, fontSize: 16, color: colores.texto },
});
