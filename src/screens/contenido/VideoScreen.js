import React from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { Boton, Cargando } from '../../components';
import { colores, espacio, tipografia } from '../../theme';

// Reproduce el video de YouTube dentro de la app con un iframe en un WebView.
// baseUrl da un "origen" al iframe; sin él YouTube puede mostrar "Error 153".
export default function VideoScreen({ route }) {
  const { video } = route.params;
  const codigo = video.codigo_youtube;
  const html = `<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">
<style>html,body{margin:0;padding:0;background:#000;height:100%}iframe{border:0;width:100%;height:100%}</style></head>
<body><iframe src="https://www.youtube.com/embed/${codigo}?playsinline=1&rel=0"
allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></body></html>`;

  return (
    <View style={s.raiz}>
      <View style={s.reproductor}>
        <WebView
          source={{ html, baseUrl: 'https://factura.ia3x.com' }}
          allowsFullscreenVideo
          allowsInlineMediaPlayback
          mediaPlaybackRequiresUserAction={false}
          startInLoadingState
          renderLoading={() => <Cargando texto="Cargando video..." />}
          style={s.webview}
        />
      </View>
      <View style={s.info}>
        <Text style={tipografia.subtitulo}>{video.nombre}</Text>
        <Boton
          titulo="Abrir en YouTube"
          variante="secundario"
          onPress={() => Linking.openURL(video.url || `https://www.youtube.com/watch?v=${codigo}`)}
        />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  raiz: { flex: 1, backgroundColor: colores.fondo },
  reproductor: { width: '100%', aspectRatio: 16 / 9, backgroundColor: '#000' },
  webview: { flex: 1, backgroundColor: '#000' },
  info: { padding: espacio.lg, gap: espacio.sm },
});
