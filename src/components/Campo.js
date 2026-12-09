import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colores, espacio, radio } from '../theme';

// Input relleno con borde morado al enfocar, ícono opcional a la izquierda,
// botón de ojo en las claves y mensaje de error en rojo debajo (validación visual).
export default function Campo({ etiqueta, error, icono, style, multiline, secureTextEntry, onFocus, onBlur, ...props }) {
  const [enfocado, setEnfocado] = useState(false);
  const [oculto, setOculto] = useState(!!secureTextEntry);
  const colorIcono = error ? colores.error : enfocado ? colores.primario : colores.placeholder;

  return (
    <View style={s.contenedor}>
      {!!etiqueta && <Text style={s.etiqueta}>{etiqueta}</Text>}
      <View
        style={[
          s.caja,
          multiline && s.multilinea,
          enfocado && s.cajaEnfocada,
          !!error && s.cajaError,
        ]}
      >
        {!!icono && <Ionicons name={icono} size={20} color={colorIcono} style={s.icono} />}
        <TextInput
          style={[s.input, multiline && s.inputMultilinea, style]}
          placeholderTextColor={colores.placeholder}
          autoCapitalize="none"
          multiline={multiline}
          textAlignVertical={multiline ? 'top' : 'center'}
          secureTextEntry={oculto}
          onFocus={(e) => {
            setEnfocado(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setEnfocado(false);
            onBlur?.(e);
          }}
          {...props}
        />
        {secureTextEntry && (
          <TouchableOpacity onPress={() => setOculto((o) => !o)} hitSlop={10} accessibilityLabel="Mostrar u ocultar clave">
            <Ionicons name={oculto ? 'eye-off-outline' : 'eye-outline'} size={20} color={colores.placeholder} />
          </TouchableOpacity>
        )}
      </View>
      {!!error && <Text style={s.error}>{error}</Text>}
    </View>
  );
}

const s = StyleSheet.create({
  contenedor: { marginBottom: espacio.md },
  etiqueta: { fontSize: 14, fontWeight: '600', color: colores.texto, marginBottom: espacio.sm },
  caja: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colores.campo,
    borderRadius: radio.md,
    borderWidth: 1.5,
    borderColor: 'transparent',
    paddingHorizontal: espacio.lg,
    minHeight: 54,
  },
  multilinea: { alignItems: 'flex-start', paddingVertical: espacio.md },
  cajaEnfocada: { borderColor: colores.primario, backgroundColor: colores.superficie },
  cajaError: { borderColor: colores.error, backgroundColor: colores.superficie },
  icono: { marginRight: espacio.md },
  input: { flex: 1, fontSize: 16, color: colores.texto, paddingVertical: espacio.md },
  inputMultilinea: { minHeight: 100, paddingVertical: 0 },
  error: { color: colores.error, fontSize: 12, marginTop: espacio.xs, marginLeft: espacio.xs },
});
