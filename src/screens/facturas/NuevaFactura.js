import { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import * as Location from 'expo-location';
import { listarProductos, listarClientes } from '../../api/emision';
import { emitirFactura, obtenerFactura, construirCuerpo } from '../../api/facturas';
import { calcularTotales } from '../../utils/totales';

const TIPOS = [
  { codigo: '32', nombre: 'Consumo' },
  { codigo: '31', nombre: 'Crédito fiscal' },
];

const ESTADOS_FINALES = ['aceptado', 'aceptado_obs', 'rechazado'];

export default function NuevaFactura() {
  const [tipo, setTipo] = useState('32');
  const [productos, setProductos] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [cliente, setCliente] = useState(null);
  const [cantidades, setCantidades] = useState({});
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [ubicacion, setUbicacion] = useState(null);
  const [errorGps, setErrorGps] = useState(null);
  const [emitiendo, setEmitiendo] = useState(false);
  const [errorEmision, setErrorEmision] = useState(null);
  const [resultado, setResultado] = useState(null);
  const [espera, setEspera] = useState(0);
  const intervalo = useRef(null);
  const pendiente = useRef(null);

  function detenerConsulta() {
    if (intervalo.current) {
      clearInterval(intervalo.current);
      intervalo.current = null;
    }
  }

  // Maneja errores del API. Si es 429, inicia la espera y pausa la consulta.
  function manejarError(e, idEnConsulta) {
    const status = e.response?.status;
    if (status === 429) {
      const datos = e.response?.data;
      const segundos =
        Number(datos?.reintentar_en) ||
        Number(e.response?.headers?.['retry-after']) ||
        60;
      detenerConsulta();
      if (idEnConsulta) pendiente.current = idEnConsulta;
      setErrorEmision(null);
      setEspera(segundos);
      return;
    }
    detenerConsulta();
    setErrorEmision(e.response?.data?.error ?? e.message);
  }

  // Cuenta regresiva de la espera
  useEffect(() => {
    if (espera <= 0) return;
    const t = setTimeout(() => setEspera((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [espera]);

  // Al terminar la espera, retoma la consulta de estado si había una pendiente
  useEffect(() => {
    if (espera === 0 && pendiente.current) {
      const id = pendiente.current;
      pendiente.current = null;
      iniciarConsulta(id);
    }
  }, [espera]);

  async function obtenerUbicacion() {
    setErrorGps('Obteniendo ubicación...');
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setUbicacion(null);
        setErrorGps('Se necesita el permiso de ubicación para emitir la factura.');
        return;
      }

      const esperaGps = new Promise((_, rechazar) =>
        setTimeout(() => rechazar(new Error('tiempo agotado')), 10000)
      );

      let pos;
      try {
        pos = await Promise.race([
          Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.Balanced,
          }),
          esperaGps,
        ]);
      } catch (e) {
        pos = await Location.getLastKnownPositionAsync();
        if (!pos) throw e;
      }

      setUbicacion({
        latitud: pos.coords.latitude,
        longitud: pos.coords.longitude,
      });
      setErrorGps(null);
    } catch (e) {
      setUbicacion(null);
      setErrorGps('No se pudo obtener la ubicación: ' + e.message);
    }
  }

  useEffect(() => {
    async function cargar() {
      try {
        const [rp, rc] = await Promise.all([listarProductos(), listarClientes()]);
        if (!rp.data.ok) setError(rp.data.error);
        else if (!rc.data.ok) setError(rc.data.error);
        else {
          setProductos(rp.data.productos ?? []);
          setClientes(rc.data.clientes ?? []);
        }
      } catch (e) {
        setError(e.response?.data?.error ?? e.message);
      } finally {
        setCargando(false);
      }
    }
    cargar();
    obtenerUbicacion();
    return detenerConsulta;
  }, []);

  function cambiar(id, delta) {
    setCantidades((prev) => {
      const nueva = Math.max(0, (prev[id] || 0) + delta);
      return { ...prev, [id]: nueva };
    });
  }

  function elegirTipo(codigo) {
    setTipo(codigo);
    if (codigo === '31' && cliente && !cliente.rnc) setCliente(null);
  }

  const clientesDisponibles =
    tipo === '31' ? clientes.filter((c) => c.rnc) : clientes;

  const lineas = productos
    .filter((p) => (cantidades[p.id] || 0) > 0)
    .map((p) => ({ producto: p, cantidad: cantidades[p.id] }));

  const items = lineas.map((l) => ({
    cantidad: l.cantidad,
    precio_unitario: l.producto.precio,
    tasa_itbis: l.producto.tasa_itbis,
  }));

  const totales = calcularTotales(items);

  let motivoBloqueo = null;
  if (lineas.length === 0) motivoBloqueo = 'Agrega al menos un producto.';
  else if (tipo === '31' && !cliente) motivoBloqueo = 'El tipo 31 exige elegir un cliente con RNC.';
  else if (!ubicacion) motivoBloqueo = 'Falta la ubicación del teléfono.';

  function iniciarConsulta(id) {
    detenerConsulta();
    intervalo.current = setInterval(async () => {
      try {
        const res = await obtenerFactura(id);
        const f = res.data.factura;
        if (f) {
          setResultado(f);
          if (ESTADOS_FINALES.includes(f.estado_dgii)) detenerConsulta();
        }
      } catch (e) {
        manejarError(e, id);
      }
    }, 3000);
  }

  async function emitir() {
    if (emitiendo || espera > 0 || motivoBloqueo) return;
    setEmitiendo(true);
    setErrorEmision(null);
    setResultado(null);
    try {
      const cuerpo = construirCuerpo({ tipo, cliente, lineas, ubicacion });
      const res = await emitirFactura(cuerpo);
      if (!res.data.ok) {
        setErrorEmision(res.data.error);
      } else {
        const f = res.data.factura;
        setResultado(f);
        if (!ESTADOS_FINALES.includes(f.estado_dgii)) iniciarConsulta(f.id);
      }
    } catch (e) {
      manejarError(e, null);
    } finally {
      setEmitiendo(false);
    }
  }

  const bloqueado = emitiendo || espera > 0 || !!motivoBloqueo;

  return (
    <ScrollView contentContainerStyle={styles.contenedor}>
      <Text style={styles.titulo}>Nueva factura</Text>

      <Text style={styles.etiqueta}>Tipo de factura</Text>
      <View style={styles.fila}>
        {TIPOS.map((t) => (
          <TouchableOpacity
            key={t.codigo}
            style={[styles.opcion, tipo === t.codigo && styles.opcionActiva]}
            onPress={() => elegirTipo(t.codigo)}
          >
            <Text style={tipo === t.codigo ? styles.textoActivo : styles.texto}>
              {t.codigo} - {t.nombre}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={[styles.etiqueta, { marginTop: 20 }]}>
        Cliente {tipo === '31' ? '(obligatorio, con RNC)' : '(opcional)'}
      </Text>

      {cargando && <ActivityIndicator size="large" />}
      {error && <Text style={styles.aviso}>{error}</Text>}

      {tipo === '32' && (
        <TouchableOpacity
          style={[styles.cliente, !cliente && styles.clienteActivo]}
          onPress={() => setCliente(null)}
        >
          <Text style={!cliente ? styles.textoActivo : styles.texto}>
            Consumidor final (sin cliente)
          </Text>
        </TouchableOpacity>
      )}

      {!cargando && !error && clientesDisponibles.length === 0 && (
        <Text>No hay registros</Text>
      )}

      {clientesDisponibles.map((c) => (
        <TouchableOpacity
          key={c.id}
          style={[styles.cliente, cliente?.id === c.id && styles.clienteActivo]}
          onPress={() => setCliente(c)}
        >
          <Text style={cliente?.id === c.id ? styles.textoActivo : styles.texto}>
            {c.nombre}
            {c.rnc ? ` · RNC ${c.rnc}` : ''}
          </Text>
        </TouchableOpacity>
      ))}

      <Text style={[styles.etiqueta, { marginTop: 20 }]}>Productos</Text>

      {!cargando && !error && productos.length === 0 && (
        <Text>No hay registros</Text>
      )}

      {productos.map((p) => (
        <View key={p.id} style={styles.producto}>
          <View style={{ flex: 1 }}>
            <Text style={styles.nombre}>{p.nombre}</Text>
            <Text>
              RD$ {p.precio} · ITBIS {p.tasa_itbis}%
            </Text>
          </View>
          <TouchableOpacity style={styles.boton} onPress={() => cambiar(p.id, -1)}>
            <Text style={styles.textoBoton}>−</Text>
          </TouchableOpacity>
          <Text style={styles.cantidad}>{cantidades[p.id] || 0}</Text>
          <TouchableOpacity style={styles.boton} onPress={() => cambiar(p.id, 1)}>
            <Text style={styles.textoBoton}>+</Text>
          </TouchableOpacity>
        </View>
      ))}

      <Text style={[styles.etiqueta, { marginTop: 20 }]}>Ubicación</Text>
      {ubicacion && (
        <Text>
          Lat {ubicacion.latitud.toFixed(5)}, Lon {ubicacion.longitud.toFixed(5)}
        </Text>
      )}
      {errorGps && <Text style={styles.aviso}>{errorGps}</Text>}
      <TouchableOpacity style={[styles.cliente, { marginTop: 8 }]} onPress={obtenerUbicacion}>
        <Text style={styles.texto}>Actualizar ubicación</Text>
      </TouchableOpacity>

      <View style={styles.totales}>
        <Text>Subtotal: RD$ {totales.subtotal}</Text>
        <Text>ITBIS: RD$ {totales.itbis}</Text>
        <Text style={styles.total}>Total: RD$ {totales.total}</Text>
      </View>

      {motivoBloqueo && <Text style={styles.aviso}>{motivoBloqueo}</Text>}

      {espera > 0 && (
        <Text style={styles.aviso}>
          Límite alcanzado, espera {espera} segundo{espera === 1 ? '' : 's'}.
        </Text>
      )}

      <TouchableOpacity
        style={[styles.emitir, bloqueado && styles.emitirOff]}
        onPress={emitir}
        disabled={bloqueado}
      >
        {emitiendo ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.textoActivo}>
            {espera > 0 ? `Espera ${espera} s` : 'Emitir factura'}
          </Text>
        )}
      </TouchableOpacity>

      {errorEmision && <Text style={styles.aviso}>{errorEmision}</Text>}

      {resultado && (
        <View style={styles.resultado}>
          <Text style={styles.nombre}>Resultado DGII</Text>
          <Text>e-NCF: {resultado.ncf}</Text>
          <Text>Estado: {resultado.estado_dgii}</Text>
          <Text>Total: RD$ {resultado.total}</Text>
          {resultado.mensaje_dgii ? <Text>Mensaje: {resultado.mensaje_dgii}</Text> : null}
          {!ESTADOS_FINALES.includes(resultado.estado_dgii) && (
            <Text>
              {espera > 0
                ? 'Consulta en pausa por el límite del API...'
                : 'Consultando el estado cada 3 segundos...'}
            </Text>
          )}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenedor: { padding: 16, paddingTop: 48, paddingBottom: 48 },
  titulo: { fontSize: 22, fontWeight: 'bold', marginBottom: 16 },
  etiqueta: { fontSize: 14, marginBottom: 8 },
  fila: { flexDirection: 'row', gap: 8 },
  opcion: { padding: 12, borderWidth: 1, borderColor: '#999', borderRadius: 8 },
  opcionActiva: { backgroundColor: '#1a73e8', borderColor: '#1a73e8' },
  texto: { color: '#333' },
  textoActivo: { color: '#fff' },
  aviso: { marginTop: 12, color: '#b00020' },
  cliente: {
    padding: 12,
    borderWidth: 1,
    borderColor: '#999',
    borderRadius: 8,
    marginBottom: 8,
  },
  clienteActivo: { backgroundColor: '#1a73e8', borderColor: '#1a73e8' },
  producto: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderColor: '#ddd',
  },
  nombre: { fontWeight: 'bold' },
  boton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#1a73e8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  textoBoton: { color: '#fff', fontSize: 20 },
  cantidad: { width: 36, textAlign: 'center', fontSize: 16 },
  totales: { marginTop: 20, padding: 12, backgroundColor: '#f1f3f4', borderRadius: 8 },
  total: { fontWeight: 'bold', fontSize: 18, marginTop: 4 },
  emitir: {
    marginTop: 16,
    padding: 14,
    borderRadius: 8,
    backgroundColor: '#188038',
    alignItems: 'center',
  },
  emitirOff: { backgroundColor: '#9aa0a6' },
  resultado: { marginTop: 16, padding: 12, backgroundColor: '#e6f4ea', borderRadius: 8 },
});