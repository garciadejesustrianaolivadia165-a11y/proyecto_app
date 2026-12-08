
import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  ScrollView,
} from 'react-native';

import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import api from '../../api/client';

export default function PerfilScreen() {
  const [foto, setFoto] = useState(null);
  const [cargando, setCargando] = useState(false);

  const seleccionarFoto = async (origen) => {
    try {
      let resultado;

      if (origen === 'camara') {
        const permiso = await ImagePicker.requestCameraPermissionsAsync();

        if (!permiso.granted) {
          Alert.alert(
            'Permiso necesario',
            'Debes permitir el acceso a la cámara para tomar una foto.'
          );
          return;
        }

        resultado = await ImagePicker.launchCameraAsync({
          mediaTypes: ['images'],
          allowsEditing: true,
          aspect: [1, 1],
          quality: 1,
        });
      } else {
        const permiso = await ImagePicker.requestMediaLibraryPermissionsAsync();

        if (!permiso.granted) {
          Alert.alert(
            'Permiso necesario',
            'Debes permitir el acceso a la galería para seleccionar una foto.'
          );
          return;
        }

        resultado = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ['images'],
          allowsEditing: true,
          aspect: [1, 1],
          quality: 1,
        });
      }

      if (resultado.canceled || !resultado.assets?.length) {
        return;
      }

      await subirFoto(resultado.assets[0].uri);
    } catch (error) {
      Alert.alert('Error', error.message || 'No se pudo seleccionar la foto.');
    }
  };

  const subirFoto = async (uriOriginal) => {
    setCargando(true);

    try {
      // Reducir el ancho a 800 píxeles y comprimir en formato JPEG.
     const comprimida = await ImageManipulator.manipulateAsync(
  uriOriginal,
  [
    {
      resize: {
        width: 800,
      },
    },
  ],
  {
    compress: 0.7,
    format: ImageManipulator.SaveFormat.JPEG,
  }
);
      const datos = new FormData();

      datos.append('foto', {
        uri: comprimida.uri,
        name: 'perfil.jpg',
        type: 'image/jpeg',
      });

      const respuesta = await api.post('/auth/me/foto', datos, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (respuesta.data?.ok === false) {
        throw new Error(respuesta.data.error || 'No se pudo subir la foto.');
      }

      setFoto(comprimida.uri);

      Alert.alert('Éxito', 'Tu foto de perfil se ha actualizado.');
    } catch (error) {
      let mensaje = error.message || 'No se pudo subir la foto.';

      if (error.status === 429) {
        mensaje += ` Espera ${error.reintentarEn || 0} segundos antes de intentar otra vez.`;
      }

      Alert.alert('Error al subir la foto', mensaje);
    } finally {
      setCargando(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.contenedor}>
      <Text style={styles.titulo}>Mi perfil</Text>

      <View style={styles.fotoContenedor}>
        {foto ? (
          <Image source={{ uri: foto }} style={styles.foto} />
        ) : (
          <View style={styles.fotoVacia}>
            <Text style={styles.icono}>👤</Text>
          </View>
        )}
      </View>

      <Text style={styles.subtitulo}>Foto de perfil</Text>
      <Text style={styles.descripcion}>
        Puedes tomar una fotografía o seleccionar una imagen de tu galería.
      </Text>

      {cargando ? (
        <View style={styles.cargando}>
          <ActivityIndicator size="large" color="#2563EB" />
          <Text style={styles.textoCargando}>Procesando y subiendo foto...</Text>
        </View>
      ) : (
        <>
          <TouchableOpacity
            style={styles.boton}
            onPress={() => seleccionarFoto('camara')}
          >
            <Text style={styles.textoBoton}>📷 Tomar foto</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.botonSecundario}
            onPress={() => seleccionarFoto('galeria')}
          >
            <Text style={styles.textoBotonSecundario}>🖼️ Elegir de galería</Text>
          </TouchableOpacity>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    flexGrow: 1,
    alignItems: 'center',
    padding: 25,
    backgroundColor: '#F8FAFC',
  },
  titulo: {
    fontSize: 27,
    fontWeight: 'bold',
    color: '#172554',
    marginBottom: 30,
  },
  fotoContenedor: {
    width: 150,
    height: 150,
    borderRadius: 75,
    overflow: 'hidden',
    marginBottom: 20,
  },
  foto: {
    width: '100%',
    height: '100%',
  },
  fotoVacia: {
    flex: 1,
    backgroundColor: '#DBEAFE',
    justifyContent: 'center',
    alignItems: 'center',
  },
  icono: {
    fontSize: 65,
  },
  subtitulo: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1E293B',
  },
  descripcion: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 30,
  },
  boton: {
    width: '100%',
    backgroundColor: '#2563EB',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 15,
  },
  textoBoton: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  botonSecundario: {
    width: '100%',
    borderWidth: 1,
    borderColor: '#2563EB',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
  },
  textoBotonSecundario: {
    color: '#2563EB',
    fontSize: 16,
    fontWeight: 'bold',
  },
  cargando: {
    alignItems: 'center',
    marginTop: 20,
  },
  textoCargando: {
    marginTop: 10,
    color: '#475569',
  },
});
