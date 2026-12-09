import React, { useLayoutEffect, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Boton, Campo, MensajeError, Pantalla, Tarjeta } from '../../components';
import { consultarRnc, crearCliente, editarCliente, eliminarCliente } from '../../api/clientes';
import { textoError } from '../../hooks/useCarga';
import { formatearTelefono, soloDigitos, validarCliente, esRncValido } from '../../utils/validaciones';
import { colores, espacio, radio, tipografia } from '../../theme';

const CAMPOS = ['rnc', 'nombre', 'nombre_comercial', 'telefono', 'correo', 'direccion', 'notas'];

// Integrante 2 - Crear o editar un cliente. Con RNC se puede consultar en la DGII
// para llenar el nombre automáticamente. En modo edición también permite eliminar.
export default function ClienteFormScreen({ navigation, route }) {
  const original = route.params?.cliente; // si viene, estamos editando
  const editando = !!original;
  const desdeRnc = route.params?.contribuyente; // si viene de "Consultar RNC"

  const [f, setF] = useState(() => {
    const base = Object.fromEntries(CAMPOS.map((k) => [k, original?.[k] ? String(original[k]) : '']));
    if (desdeRnc) {
      base.rnc = desdeRnc.rnc || '';
      base.nombre = desdeRnc.nombre || '';
      base.nombre_comercial = desdeRnc.nombre_comercial || '';
    }
    return base;
  });
  const [tocados, setTocados] = useState({});
  const [error, setError] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [eliminando, setEliminando] = useState(false);
  const [consultando, setConsultando] = useState(false);
  const [dgii, setDgii] = useState(desdeRnc || null);
  const [dgiiError, setDgiiError] = useState(null);

  useLayoutEffect(() => {
    navigation.setOptions({ title: editando ? 'Editar cliente' : 'Nuevo cliente' });
  }, [navigation, editando]);

  const set = (k) => (v) => {
    setF((p) => ({ ...p, [k]: v }));
    if (k === 'rnc') {
      setDgii(null);
      setDgiiError(null);
    }
  };
  const tocar = (k) => () => setTocados((t) => ({ ...t, [k]: true }));
  const errores = validarCliente(f);
  const ver = (k) => (tocados[k] ? errores[k] : null);

  // Consulta el RNC en la DGII y llena nombre y nombre comercial.
  async function consultar() {
    setTocados((t) => ({ ...t, rnc: true }));
    if (!esRncValido(f.rnc)) return;
    setConsultando(true);
    setDgii(null);
    setDgiiError(null);
    try {
      const { data } = await consultarRnc(soloDigitos(f.rnc));
      if (data.ok === false) throw new Error(data.error);
      const c = data.contribuyente;
      setDgii(c);
      setF((p) => ({ ...p, nombre: c.nombre || p.nombre, nombre_comercial: c.nombre_comercial || p.nombre_comercial }));
    } catch (e) {
      setDgiiError(e.status === 404 ? 'Ese RNC no aparece en la DGII. Puedes escribir el nombre a mano.' : textoError(e));
    } finally {
      setConsultando(false);
    }
  }

  // Arma el cuerpo para el API. Al crear se omiten los campos vacíos; al editar se envían
  // vacíos para que el API borre lo que el usuario quitó.
  function cuerpo() {
    const d = {
      nombre: f.nombre.trim(),
      rnc: soloDigitos(f.rnc),
      nombre_comercial: f.nombre_comercial.trim(),
      telefono: f.telefono.trim() ? formatearTelefono(f.telefono) : '',
      correo: f.correo.trim().toLowerCase(),
      direccion: f.direccion.trim(),
      notas: f.notas.trim(),
    };
    if (!editando) Object.keys(d).forEach((k) => !d[k] && delete d[k]);
    return d;
  }

  async function guardar() {
    setTocados(Object.fromEntries(CAMPOS.map((k) => [k, true])));
    if (Object.keys(errores).length) return;
    setGuardando(true);
    setError(null);
    try {
      const { data } = editando ? await editarCliente(original.id, cuerpo()) : await crearCliente(cuerpo());
      if (data.ok === false) throw new Error(data.error);
      // Si se creó desde "Consultar RNC", volver directo a la lista de clientes.
      if (desdeRnc) navigation.popTo('Clientes');
      else navigation.goBack();
    } catch (e) {
      setError(textoError(e));
      setGuardando(false);
    }
  }

  function confirmarEliminar() {
    Alert.alert('Eliminar cliente', `¿Seguro que deseas eliminar a "${original.nombre}"? Esta acción no se puede deshacer.`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: eliminar },
    ]);
  }

  async function eliminar() {
    setEliminando(true);
    setError(null);
    try {
      const { data } = await eliminarCliente(original.id);
      if (data.ok === false) throw new Error(data.error);
      navigation.goBack();
    } catch (e) {
      setError(textoError(e));
      setEliminando(false);
    }
  }

  const ocupado = guardando || eliminando;

  return (
    <Pantalla>
      <MensajeError texto={error} />

      <Text style={s.seccion}>Datos fiscales</Text>
      <View style={s.filaRnc}>
        <View style={{ flex: 1 }}>
          <Campo
            etiqueta="RNC o cédula (opcional)"
            placeholder="131880681"
            keyboardType="number-pad"
            maxLength={13}
            value={f.rnc}
            onChangeText={set('rnc')}
            onBlur={tocar('rnc')}
            error={ver('rnc')}
          />
        </View>
        <Boton
          titulo="Consultar"
          variante="secundario"
          onPress={consultar}
          cargando={consultando}
          disabled={!f.rnc.trim() || ocupado}
          style={s.botonRnc}
        />
      </View>

      {!!dgiiError && <MensajeError texto={dgiiError} tipo="aviso" />}
      {!!dgii && <ResultadoDgii c={dgii} />}

      <Campo
        etiqueta="Nombre o razón social *"
        placeholder="EMPRESA EJEMPLO SRL"
        autoCapitalize="characters"
        value={f.nombre}
        onChangeText={set('nombre')}
        onBlur={tocar('nombre')}
        error={ver('nombre')}
        maxLength={150}
      />
      <Campo
        etiqueta="Nombre comercial"
        placeholder="Ejemplo Store"
        autoCapitalize="words"
        value={f.nombre_comercial}
        onChangeText={set('nombre_comercial')}
        maxLength={150}
      />

      <Text style={s.seccion}>Contacto</Text>
      <Campo
        etiqueta="Teléfono"
        placeholder="809-555-1234"
        keyboardType="phone-pad"
        value={f.telefono}
        onChangeText={set('telefono')}
        onBlur={tocar('telefono')}
        error={ver('telefono')}
        maxLength={14}
      />
      <Campo
        etiqueta="Correo"
        placeholder="compras@ejemplo.com"
        keyboardType="email-address"
        value={f.correo}
        onChangeText={set('correo')}
        onBlur={tocar('correo')}
        error={ver('correo')}
      />
      <Campo
        etiqueta="Dirección"
        placeholder="Av. Las Américas, Santo Domingo Este"
        autoCapitalize="sentences"
        value={f.direccion}
        onChangeText={set('direccion')}
      />
      <Campo
        etiqueta="Notas"
        placeholder="Condiciones de pago, persona de contacto..."
        autoCapitalize="sentences"
        value={f.notas}
        onChangeText={set('notas')}
        multiline
      />

      <Boton titulo={editando ? 'Guardar cambios' : 'Crear cliente'} onPress={guardar} cargando={guardando} disabled={eliminando} />
      {editando && (
        <Boton titulo="Eliminar cliente" variante="peligro" onPress={confirmarEliminar} cargando={eliminando} disabled={guardando} style={s.eliminar} />
      )}
    </Pantalla>
  );
}

// Datos que devolvió la DGII para el RNC consultado.
export function ResultadoDgii({ c }) {
  const activo = String(c.estado || '').toUpperCase() === 'ACTIVO';
  return (
    <Tarjeta style={s.dgii}>
      <View style={s.dgiiTitulo}>
        <Ionicons name={activo ? 'checkmark-circle' : 'alert-circle'} size={20} color={activo ? colores.exito : colores.aviso} />
        <Text style={[tipografia.etiqueta, { color: activo ? colores.exito : colores.aviso }]}>
          DGII · {c.estado || 'Sin estado'}
        </Text>
      </View>
      <Dato titulo="RNC" valor={c.rnc} />
      <Dato titulo="Nombre" valor={c.nombre} />
      <Dato titulo="Nombre comercial" valor={c.nombre_comercial} />
      <Dato titulo="Actividad" valor={c.actividad_economica} />
      <Dato titulo="Régimen de pagos" valor={c.regimen_pagos} />
      <Dato titulo="Facturador electrónico" valor={c.facturador_electronico} />
    </Tarjeta>
  );
}

function Dato({ titulo, valor }) {
  if (!valor) return null;
  return (
    <View style={s.dato}>
      <Text style={s.datoTitulo}>{titulo}</Text>
      <Text style={s.datoValor}>{valor}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  seccion: { ...tipografia.etiqueta, textTransform: 'uppercase', marginBottom: espacio.sm, marginTop: espacio.xs },
  filaRnc: { flexDirection: 'row', alignItems: 'flex-start', gap: espacio.sm },
  botonRnc: { marginTop: 22, minHeight: 50, paddingHorizontal: espacio.md },
  dgii: { borderLeftWidth: 4, borderLeftColor: colores.acento, borderRadius: radio.md },
  dgiiTitulo: { flexDirection: 'row', alignItems: 'center', gap: espacio.xs, marginBottom: espacio.sm },
  dato: { flexDirection: 'row', paddingVertical: 3 },
  datoTitulo: { width: 130, color: colores.textoSuave, fontSize: 13 },
  datoValor: { flex: 1, color: colores.texto, fontSize: 13, fontWeight: '600' },
  eliminar: { marginTop: espacio.md },
});
