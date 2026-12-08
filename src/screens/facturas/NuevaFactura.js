import { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { listarProductos, listarClientes } from '../../api/emision';
import { calcularTotales } from '../../utils/totales';

const TIPOS = [
  { codigo: '32', nombre: 'Consumo' },
  { codigo: '31', nombre: 'Crédito fiscal' },
];

export default function NuevaFactura() {
  const [tipo, setTipo] = useState('32');
  const [productos, setProductos] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [cliente, setCliente] = useState(null);
  const [cantidades, setCantidades] = useState({});
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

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
        setError(e.message);
      } finally {
        setCargando(false);
      }
    }
    cargar();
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

  const items = productos
    .filter((p) => (cantidades[p.id] || 0) > 0)
    .map((p) => ({
      cantidad: cantidades[p.id],
      precio_unitario: p.precio,
      tasa_itbis: p.tasa_itbis,
    }));

  const totales = calcularTotales(items);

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

      <View style={styles.totales}>
        <Text>Subtotal: RD$ {totales.subtotal}</Text>
        <Text>ITBIS: RD$ {totales.itbis}</Text>
        <Text style={styles.total}>Total: RD$ {totales.total}</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenedor: { padding: 16, paddingTop: 48 },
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
});