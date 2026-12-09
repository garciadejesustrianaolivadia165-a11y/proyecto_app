import React, { useEffect, useLayoutEffect, useState } from 'react';
import { Alert, FlatList, Modal, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Boton, Campo, Cargando, MensajeError, Pantalla, Tarjeta } from '../../components';
import Segmento from '../../components/Segmento';
import { crearProducto, editarProducto, eliminarProducto, listarUnidades } from '../../api/productos';
import { textoError } from '../../hooks/useCarga';
import { leerPrecio, validarProducto } from '../../utils/validaciones';
import { moneda } from '../../utils/formato';
import { colores, espacio, radio, tipografia } from '../../theme';

const TASAS = [
  { valor: 18, texto: '18 %' },
  { valor: 16, texto: '16 %' },
  { valor: 0, texto: 'Exento' },
];
const TIPOS = [
  { valor: 1, texto: 'Producto (bien)' },
  { valor: 2, texto: 'Servicio' },
];
const UNIDAD_POR_DEFECTO = { codigo: 47, nombre: 'Unidad' };

// Las unidades de medida casi nunca cambian: se piden una vez por sesión de la app.
let unidadesCache = null;

// Integrante 2 - Crear o editar un producto o servicio. En modo edición también permite eliminar.
export default function ProductoFormScreen({ navigation, route }) {
  const original = route.params?.producto;
  const editando = !!original;
  const categorias = route.params?.categorias ?? [];

  const [f, setF] = useState(() => ({
    nombre: original?.nombre ?? '',
    codigo: original?.codigo ?? '',
    precio: original?.precio != null ? Number(original.precio).toFixed(2) : '',
    tasa_itbis: original?.tasa_itbis != null ? Number(original.tasa_itbis) : 18,
    bien_servicio: Number(original?.bien_servicio) || 1,
    unidad_medida: original?.unidad_medida ?? UNIDAD_POR_DEFECTO.codigo,
    categoria: original?.categoria ?? '',
    descripcion: original?.descripcion ?? '',
    activo: original?.activo ?? true,
  }));
  const [unidadNombre, setUnidadNombre] = useState(original?.unidad_nombre ?? UNIDAD_POR_DEFECTO.nombre);
  const [tocados, setTocados] = useState({});
  const [error, setError] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [eliminando, setEliminando] = useState(false);
  const [verUnidades, setVerUnidades] = useState(false);

  useLayoutEffect(() => {
    navigation.setOptions({ title: editando ? 'Editar producto' : 'Nuevo producto' });
  }, [navigation, editando]);

  const set = (k) => (v) => setF((p) => ({ ...p, [k]: v }));
  const tocar = (k) => () => setTocados((t) => ({ ...t, [k]: true }));
  const errores = validarProducto(f);
  const ver = (k) => (tocados[k] ? errores[k] : null);

  // Vista previa del precio final (el API calcula el mismo valor como precio_con_itbis).
  const precio = leerPrecio(f.precio);
  const itbis = Number.isNaN(precio) ? 0 : Math.round(precio * f.tasa_itbis) / 100;
  const total = Number.isNaN(precio) ? 0 : precio + itbis;

  function cuerpo() {
    const d = {
      nombre: f.nombre.trim(),
      precio: leerPrecio(f.precio),
      codigo: f.codigo.trim(),
      tasa_itbis: f.tasa_itbis,
      bien_servicio: f.bien_servicio,
      unidad_medida: f.unidad_medida,
      categoria: f.categoria.trim(),
      descripcion: f.descripcion.trim(),
      activo: f.activo,
    };
    if (!editando) ['codigo', 'categoria', 'descripcion'].forEach((k) => !d[k] && delete d[k]);
    return d;
  }

  async function guardar() {
    setTocados({ nombre: true, precio: true, codigo: true, tasa_itbis: true });
    if (Object.keys(errores).length) return;
    setGuardando(true);
    setError(null);
    try {
      const { data } = editando ? await editarProducto(original.id, cuerpo()) : await crearProducto(cuerpo());
      if (data.ok === false) throw new Error(data.error);
      navigation.goBack();
    } catch (e) {
      setError(textoError(e));
      setGuardando(false);
    }
  }

  function confirmarEliminar() {
    Alert.alert('Eliminar producto', `¿Seguro que deseas eliminar "${original.nombre}"? Esta acción no se puede deshacer.`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: eliminar },
    ]);
  }

  async function eliminar() {
    setEliminando(true);
    setError(null);
    try {
      const { data } = await eliminarProducto(original.id);
      if (data.ok === false) throw new Error(data.error);
      navigation.goBack();
    } catch (e) {
      setError(textoError(e));
      setEliminando(false);
    }
  }

  return (
    <>
    <Pantalla>
      <MensajeError texto={error} />

      <Text style={s.etiqueta}>Tipo</Text>
      <Segmento opciones={TIPOS} valor={f.bien_servicio} onCambiar={set('bien_servicio')} />

      <Campo
        etiqueta="Nombre *"
        placeholder={f.bien_servicio === 2 ? 'Servicio de desarrollo móvil' : 'Mouse inalámbrico'}
        autoCapitalize="sentences"
        value={f.nombre}
        onChangeText={set('nombre')}
        onBlur={tocar('nombre')}
        error={ver('nombre')}
        maxLength={80}
      />
      <Campo
        etiqueta="Código (opcional)"
        placeholder="MOU-001"
        autoCapitalize="characters"
        value={f.codigo}
        onChangeText={set('codigo')}
        onBlur={tocar('codigo')}
        error={ver('codigo')}
        maxLength={30}
      />
      <Campo
        etiqueta="Precio sin ITBIS (RD$) *"
        placeholder="850.00"
        keyboardType="decimal-pad"
        value={f.precio}
        onChangeText={set('precio')}
        onBlur={tocar('precio')}
        error={ver('precio')}
      />

      <Text style={s.etiqueta}>Tasa de ITBIS</Text>
      <Segmento opciones={TASAS} valor={f.tasa_itbis} onCambiar={set('tasa_itbis')} />

      <Tarjeta style={s.resumen}>
        <Linea texto="Precio" valor={moneda(Number.isNaN(precio) ? 0 : precio)} />
        <Linea texto={`ITBIS (${f.tasa_itbis} %)`} valor={moneda(itbis)} />
        <View style={s.separador} />
        <Linea texto="Precio final" valor={moneda(total)} fuerte />
      </Tarjeta>

      <Text style={s.etiqueta}>Unidad de medida</Text>
      <TouchableOpacity style={s.selector} onPress={() => setVerUnidades(true)} accessibilityRole="button">
        <Text style={s.selectorTxt}>{unidadNombre}</Text>
        <Ionicons name="chevron-down" size={18} color={colores.textoSuave} />
      </TouchableOpacity>

      <Campo
        etiqueta="Categoría"
        placeholder="Tecnología"
        autoCapitalize="sentences"
        value={f.categoria}
        onChangeText={set('categoria')}
        maxLength={50}
      />
      {categorias.length > 0 && (
        <View style={s.sugerencias}>
          {categorias.map((c) => (
            <TouchableOpacity
              key={c}
              style={[s.sugerencia, f.categoria === c && s.sugerenciaActiva]}
              onPress={() => set('categoria')(c)}
            >
              <Text style={[s.sugerenciaTxt, f.categoria === c && s.sugerenciaTxtActiva]}>{c}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      <Campo
        etiqueta="Descripción"
        placeholder="Detalles del producto o servicio"
        autoCapitalize="sentences"
        value={f.descripcion}
        onChangeText={set('descripcion')}
        multiline
      />

      <View style={s.activo}>
        <View style={{ flex: 1 }}>
          <Text style={tipografia.subtitulo}>Activo</Text>
          <Text style={tipografia.pequeno}>Los inactivos no se ofrecen al emitir facturas.</Text>
        </View>
        <Switch
          value={f.activo}
          onValueChange={set('activo')}
          trackColor={{ true: colores.acento, false: colores.borde }}
          thumbColor="#fff"
        />
      </View>

      <Boton titulo={editando ? 'Guardar cambios' : 'Crear producto'} onPress={guardar} cargando={guardando} disabled={eliminando} />
      {editando && (
        <Boton titulo="Eliminar producto" variante="peligro" onPress={confirmarEliminar} cargando={eliminando} disabled={guardando} style={s.eliminar} />
      )}
    </Pantalla>

      {/* Fuera del ScrollView para no anidar listas. */}
      <SelectorUnidad
        visible={verUnidades}
        actual={f.unidad_medida}
        onCerrar={() => setVerUnidades(false)}
        onElegir={(u) => {
          set('unidad_medida')(Number(u.codigo));
          setUnidadNombre(u.nombre);
          setVerUnidades(false);
        }}
      />
    </>
  );
}

function Linea({ texto, valor, fuerte }) {
  return (
    <View style={s.linea}>
      <Text style={[s.lineaTxt, fuerte && s.fuerte]}>{texto}</Text>
      <Text style={[s.lineaTxt, fuerte && s.fuerte]}>{valor}</Text>
    </View>
  );
}

// Lista de unidades de medida de la DGII (GET /catalogos/unidades_medida).
function SelectorUnidad({ visible, actual, onCerrar, onElegir }) {
  const [unidades, setUnidades] = useState(unidadesCache);
  const [error, setError] = useState(null);
  const [cargando, setCargando] = useState(false);

  async function cargar() {
    setCargando(true);
    setError(null);
    try {
      const { data } = await listarUnidades();
      if (data.ok === false) throw new Error(data.error);
      unidadesCache = data.items ?? [];
      setUnidades(unidadesCache);
    } catch (e) {
      setError(textoError(e));
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    if (visible && !unidades) cargar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onCerrar}>
      <View style={s.modalFondo}>
        <View style={s.modal}>
          <View style={s.modalTitulo}>
            <Text style={tipografia.subtitulo}>Unidad de medida</Text>
            <TouchableOpacity onPress={onCerrar} hitSlop={10} accessibilityLabel="Cerrar">
              <Ionicons name="close" size={24} color={colores.textoSuave} />
            </TouchableOpacity>
          </View>
          {cargando ? (
            <Cargando texto="Cargando unidades..." />
          ) : (
            <FlatList
              data={unidades ?? []}
              keyExtractor={(u) => String(u.codigo)}
              ListHeaderComponent={<MensajeError texto={error} onReintentar={cargar} />}
              renderItem={({ item }) => {
                const elegida = Number(item.codigo) === Number(actual);
                return (
                  <TouchableOpacity style={s.unidad} onPress={() => onElegir(item)}>
                    <Text style={[s.unidadTxt, elegida && s.unidadElegida]}>{item.nombre}</Text>
                    {elegida && <Ionicons name="checkmark" size={20} color={colores.acento} />}
                  </TouchableOpacity>
                );
              }}
            />
          )}
        </View>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  etiqueta: { fontSize: 13, fontWeight: '600', color: colores.textoSuave, marginBottom: espacio.xs },
  resumen: { paddingVertical: espacio.md },
  linea: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 2 },
  lineaTxt: { color: colores.textoSuave, fontSize: 14 },
  fuerte: { color: colores.primario, fontWeight: '700', fontSize: 16 },
  separador: { height: StyleSheet.hairlineWidth, backgroundColor: colores.borde, marginVertical: espacio.xs },
  selector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: colores.borde,
    borderRadius: radio.md,
    padding: espacio.md,
    backgroundColor: colores.superficie,
    marginBottom: espacio.md,
  },
  selectorTxt: { fontSize: 16, color: colores.texto },
  sugerencias: { flexDirection: 'row', flexWrap: 'wrap', gap: espacio.xs, marginTop: -espacio.sm, marginBottom: espacio.md },
  sugerencia: { borderWidth: 1, borderColor: colores.borde, borderRadius: radio.pill, paddingHorizontal: espacio.md, paddingVertical: 4 },
  sugerenciaActiva: { borderColor: colores.acento, backgroundColor: '#e0f2f1' },
  sugerenciaTxt: { color: colores.textoSuave, fontSize: 13 },
  sugerenciaTxtActiva: { color: colores.acento, fontWeight: '700' },
  activo: { flexDirection: 'row', alignItems: 'center', gap: espacio.md, marginBottom: espacio.md },
  eliminar: { marginTop: espacio.md },
  modalFondo: { flex: 1, backgroundColor: 'rgba(15,23,42,0.4)', justifyContent: 'flex-end' },
  modal: { backgroundColor: colores.superficie, borderTopLeftRadius: radio.lg, borderTopRightRadius: radio.lg, maxHeight: '75%', paddingBottom: espacio.lg },
  modalTitulo: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: espacio.lg, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colores.borde },
  unidad: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: espacio.md, paddingHorizontal: espacio.lg },
  unidadTxt: { fontSize: 16, color: colores.texto },
  unidadElegida: { color: colores.acento, fontWeight: '700' },
});
