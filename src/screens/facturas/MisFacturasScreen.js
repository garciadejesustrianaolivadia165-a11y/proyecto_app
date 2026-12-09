import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';

import { obtenerFacturas } from '../../api/facturas';

const POR_PAGINA = 20;

export default function MisFacturasScreen({ navigation }) {
  const [facturas, setFacturas] = useState([]);
  const [pagina, setPagina] = useState(1);
  const [total, setTotal] = useState(0);
  const [tipo, setTipo] = useState('');
  const [cargando, setCargando] = useState(true);
  const [actualizando, setActualizando] = useState(false);
  const [error, setError] = useState('');

  const cargarFacturas = async (numeroPagina, filtro) => {
    setCargando(true);
    setError('');

    try {
      const data = await obtenerFacturas({
        pagina: numeroPagina,
        porPagina: POR_PAGINA,
        tipoEcf: filtro,
      });

      setFacturas(data.facturas || []);
      setTotal(data.total || 0);
    } catch (err) {
      setError(err.message || 'Error al cargar las facturas.');
    } finally {
      setCargando(false);
      setActualizando(false);
    }
  };

  useEffect(() => {
    cargarFacturas(pagina, tipo);
  }, [pagina, tipo]);

  const cambiarFiltro = (nuevoTipo) => {
    setPagina(1);
    setTipo(nuevoTipo);
  };

  const actualizar = () => {
    setActualizando(true);
    cargarFacturas(pagina, tipo);
  };

  const formatoMoneda = (valor) => {
    return `RD$ ${Number(valor || 0).toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  const colorEstado = (estado) => {
    switch (estado?.toLowerCase()) {
      case 'aceptado':
        return '#15803D';
      case 'rechazado':
        return '#DC2626';
      case 'enviado':
        return '#D97706';
      default:
        return '#64748B';
    }
  };

  const renderFactura = ({ item }) => (
    <TouchableOpacity
      style={styles.tarjeta}
      activeOpacity={0.8}
      onPress={() =>
        navigation.navigate('DetalleFactura', {
          id: item.id,
        })
      }
    >
      <View style={styles.fila}>
        <Text style={styles.ncf}>
          {item.ncf || 'Sin NCF'}
        </Text>

        <Text
          style={[
            styles.estado,
            { color: colorEstado(item.estado_dgii) },
          ]}
        >
          {item.estado_dgii || 'Sin estado'}
        </Text>
      </View>

      <Text style={styles.cliente}>
        {item.receptor?.razon_social || 'Consumidor final'}
      </Text>

      <Text style={styles.descripcion}>
        {item.tipo_nombre || `Tipo ${item.tipo_ecf}`}
      </Text>

      <View style={styles.separador} />

      <View style={styles.fila}>
        <Text style={styles.fecha}>
          {item.fecha_emision || 'Sin fecha'}
        </Text>

        <Text style={styles.monto}>
          {formatoMoneda(item.total)}
        </Text>
      </View>
    </TouchableOpacity>
  );

  const filtros = [
    { label: 'Todas', value: '' },
    { label: 'Tipo 31', value: '31' },
    { label: 'Tipo 32', value: '32' },
  ];

  return (
    <View style={styles.contenedor}>
      <Text style={styles.titulo}>Mis facturas</Text>

      <Text style={styles.subtitulo}>
        Consulta y administra tus facturas emitidas.
      </Text>

      <View style={styles.filtros}>
        {filtros.map((filtro) => (
          <TouchableOpacity
            key={filtro.label}
            disabled={cargando}
            style={[
              styles.filtro,
              tipo === filtro.value && styles.filtroActivo,
            ]}
            onPress={() => cambiarFiltro(filtro.value)}
          >
            <Text
              style={[
                styles.textoFiltro,
                tipo === filtro.value &&
                  styles.textoFiltroActivo,
              ]}
            >
              {filtro.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.resultados}>
        {total} factura(s) encontrada(s)
      </Text>

      {cargando && !actualizando ? (
        <View style={styles.centrado}>
          <ActivityIndicator size="large" color="#1E3A5F" />
          <Text style={styles.mensaje}>
            Cargando facturas...
          </Text>
        </View>
      ) : error ? (
        <View style={styles.centrado}>
          <Text style={styles.error}>{error}</Text>

          <TouchableOpacity
            style={styles.boton}
            onPress={() => cargarFacturas(pagina, tipo)}
          >
            <Text style={styles.textoBoton}>
              Reintentar
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={facturas}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderFactura}
          contentContainerStyle={styles.lista}
          refreshControl={
            <RefreshControl
              refreshing={actualizando}
              onRefresh={actualizar}
            />
          }
          ListEmptyComponent={
            <View style={styles.centrado}>
              <Text style={styles.vacio}>
                No hay facturas disponibles
              </Text>
              <Text style={styles.mensaje}>
                Las facturas emitidas aparecerán aquí.
              </Text>
            </View>
          }
        />
      )}

      {!cargando && !error && total > 0 && (
        <View style={styles.paginacion}>
          <TouchableOpacity
            disabled={pagina === 1}
            style={[
              styles.botonPagina,
              pagina === 1 && styles.deshabilitado,
            ]}
            onPress={() => setPagina((p) => p - 1)}
          >
            <Text style={styles.textoBoton}>Anterior</Text>
          </TouchableOpacity>

          <Text style={styles.numeroPagina}>
            {pagina} de {Math.ceil(total / POR_PAGINA)}
          </Text>

          <TouchableOpacity
            disabled={pagina * POR_PAGINA >= total}
            style={[
              styles.botonPagina,
              pagina * POR_PAGINA >= total &&
                styles.deshabilitado,
            ]}
            onPress={() => setPagina((p) => p + 1)}
          >
            <Text style={styles.textoBoton}>Siguiente</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    flex: 1,
    backgroundColor: '#F5F7FA',
    padding: 20,
  },
  titulo: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#1E3A5F',
    marginBottom: 5,
  },
  subtitulo: {
    fontSize: 14,
    color: '#64748B',
    marginBottom: 22,
  },
  filtros: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 18,
  },
  filtro: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: '#E2E8F0',
    alignItems: 'center',
  },
  filtroActivo: {
    backgroundColor: '#1E3A5F',
  },
  textoFiltro: {
    color: '#475569',
    fontWeight: '600',
  },
  textoFiltroActivo: {
    color: '#FFFFFF',
  },
  resultados: {
    fontSize: 13,
    color: '#64748B',
    marginBottom: 14,
  },
  lista: {
    flexGrow: 1,
    paddingBottom: 15,
  },
  tarjeta: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    elevation: 2,
  },
  fila: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  ncf: {
    flex: 1,
    fontSize: 15,
    fontWeight: 'bold',
    color: '#1E3A5F',
  },
  estado: {
    fontSize: 12,
    fontWeight: 'bold',
    textTransform: 'capitalize',
  },
  cliente: {
    fontSize: 16,
    fontWeight: '600',
    color: '#334155',
    marginTop: 12,
  },
  descripcion: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 5,
  },
  separador: {
    height: 1,
    backgroundColor: '#E2E8F0',
    marginVertical: 12,
  },
  fecha: {
    fontSize: 13,
    color: '#64748B',
  },
  monto: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#1E3A5F',
  },
  centrado: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  mensaje: {
    color: '#64748B',
    textAlign: 'center',
    marginTop: 12,
  },
  vacio: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#334155',
    textAlign: 'center',
  },
  error: {
    color: '#DC2626',
    textAlign: 'center',
    marginBottom: 18,
  },
  boton: {
    backgroundColor: '#1E3A5F',
    padding: 14,
    borderRadius: 10,
  },
  textoBoton: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 13,
  },
  paginacion: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  botonPagina: {
    backgroundColor: '#1E3A5F',
    padding: 12,
    borderRadius: 8,
  },
  deshabilitado: {
    opacity: 0.4,
  },
  numeroPagina: {
    color: '#475569',
    fontWeight: '600',
  },
});