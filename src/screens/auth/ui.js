import React from 'react';
import { StyleSheet } from 'react-native';
import { Boton as BotonBase, Campo as CampoBase, MensajeError } from '../../components';
import { colores, espacio, tipografia } from '../../theme';

// Adaptador: las pantallas de auth (integrante 1) siguen usando Campo, Boton, Banner y s,
// pero ahora se dibujan con los componentes y el tema compartidos (integrante 7).
export const Campo = (props) => <CampoBase {...props} />;

export const Boton = ({ titulo, onPress, cargando, disabled, secundario }) => (
  <BotonBase
    titulo={titulo}
    onPress={onPress}
    cargando={cargando}
    disabled={disabled}
    variante={secundario ? 'texto' : 'primario'}
  />
);

export const Banner = ({ texto, tipo = 'error' }) => (
  <MensajeError texto={texto} tipo={tipo === 'ok' ? 'exito' : 'error'} />
);

export const s = StyleSheet.create({
  pantalla: { flexGrow: 1, justifyContent: 'center', padding: espacio.xl, backgroundColor: colores.fondo },
  titulo: { ...tipografia.titulo, fontSize: 26, color: colores.primario, marginBottom: espacio.xs },
  sub: { color: colores.textoSuave, marginBottom: espacio.xl, fontSize: 15 },
  clave: {
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: 2,
    textAlign: 'center',
    marginTop: espacio.sm,
    color: colores.primario,
  },
});
