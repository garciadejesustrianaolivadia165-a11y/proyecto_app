import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';

import MapView, { Marker, Callout } from 'react-native-maps';

import { obtenerFacturas } from '../../api/facturas';

const REGION_INICIAL = {
  latitude: 18.7357,
  longitude: -70.1627,
  latitudeDelta: 3.5,
  longitudeDelta: 3.5,
};

const moneda = (valor) =>
  `RD$ ${Number(valor ?? 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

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

export default function MapaFacturasScreen({ navigation }) {
  const [facturas, setFacturas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const cargarFacturas = async () => {
    setCargando(true);
    setError('');

    try {
      let pagina = 1;
      const porPagina = 50;
      let resultados = [];

      while (true) {
        const data = await obtenerFacturas({
          pagina,
          porPagina,
        });

        const lista = data.facturas || [];

        resultados = [...resultados, ...lista];

        if (
          lista.length < porPagina ||
          (data.total != null &&
            resultados.length >= data.total)
        ) {
          break;
        }

        pagina++;
      }

      setFacturas(resultados);
    } catch (err) {
      setError(
        err.message || 'No se pudieron cargar las facturas.'
      );
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarFacturas();
  }, []);

  const facturasConUbicacion = facturas
    .filter((factura) => {
      const lat = factura.ubicacion?.latitud;
      const lng = factura.ubicacion?.longitud;

      return (
        lat != null &&
        lng != null &&
        lat !== '' &&
        lng !== '' &&
        Number.isFinite(Number(lat)) &&
        Number.isFinite(Number(lng)) &&
        Math.abs(Number(lat)) <= 90 &&
        Math.abs(Number(lng)) <= 180 &&
        !(Number(lat) === 0 && Number(lng) === 0)
      );
    })
    .map((factura) => ({
      ...factura,
      coordenadas: {
        latitude: Number(factura.ubicacion.latitud),
        longitude: Number(factura.ubicacion.longitud),
      },
    }));

  if (cargando) {
    return (
      <View style={styles.centrado}>
        <ActivityIndicator
          size="large"
          color="#1E3A5F"
        />

        <Text style={styles.mensaje}>
          Cargando ubicaciones...
        </Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centrado}>
        <Text style={styles.error}>{error}</Text>

        <TouchableOpacity
          style={styles.boton}
          onPress={cargarFacturas}
        >
          <Text style={styles.textoBoton}>
            Reintentar
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.volver}>
            Volver a mis facturas
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.contenedor}>
      <View style={styles.encabezado}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.volver}>
            ‹ Volver a mis facturas
          </Text>
        </TouchableOpacity>

        <Text style={styles.titulo}>
          Mapa de facturas
        </Text>

        <Text style={styles.subtitulo}>
          Ubicaciones de emisión de tus comprobantes
        </Text>

        <View style={styles.resumen}>
          <View style={styles.estadistica}>
            <Text style={styles.numero}>
              {facturas.length}
            </Text>

            <Text style={styles.etiqueta}>
              Facturas
            </Text>
          </View>

          <View style={styles.estadistica}>
            <Text style={styles.numero}>
              {facturasConUbicacion.length}
            </Text>

            <Text style={styles.etiqueta}>
              Geolocalizadas
            </Text>
          </View>

          <View style={styles.estadistica}>
            <Text style={styles.numero}>
              {facturas.length -
                facturasConUbicacion.length}
            </Text>

            <Text style={styles.etiqueta}>
              Sin ubicación
            </Text>
          </View>
        </View>
      </View>

      <MapView
        style={styles.mapa}
        initialRegion={REGION_INICIAL}
      >
        {facturasConUbicacion.map((factura) => (
          <Marker
            key={factura.id}
            coordinate={factura.coordenadas}
            pinColor={colorEstado(factura.estado_dgii)}
          >
            <Callout
              onPress={() =>
                navigation.navigate('DetalleFactura', {
                  id: factura.id,
                })
              }
            >
              <View style={styles.informacion}>
                <Text style={styles.ncf}>
                  {factura.ncf || 'Sin NCF'}
                </Text>

                <Text style={styles.cliente}>
                  {factura.receptor?.razon_social ||
                    'Consumidor final'}
                </Text>

                <Text style={styles.total}>
                  {moneda(factura.total)}
                </Text>

                <Text
                  style={[
                    styles.estado,
                    {
                      color: colorEstado(
                        factura.estado_dgii
                      ),
                    },
                  ]}
                >
                  {factura.estado_dgii || 'Sin estado'}
                </Text>

                <Text style={styles.detalle}>
                  Ver detalle de factura ›
                </Text>
              </View>
            </Callout>
          </Marker>
        ))}
      </MapView>

      <View style={styles.pie}>
        <Text style={styles.tituloLeyenda}>
          Estado de las facturas
        </Text>

        <View style={styles.leyenda}>
          <Indicador
            color="#15803D"
            texto="Aceptada"
          />

          <Indicador
            color="#D97706"
            texto="Enviada"
          />

          <Indicador
            color="#DC2626"
            texto="Rechazada"
          />
        </View>

        {facturasConUbicacion.length === 0 && (
          <Text style={styles.mensaje}>
            No hay facturas con ubicación disponible.
          </Text>
        )}

        <TouchableOpacity
          style={styles.boton}
          onPress={cargarFacturas}
        >
          <Text style={styles.textoBoton}>
            Actualizar mapa
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function Indicador({ color, texto }) {
  return (
    <View style={styles.indicador}>
      <View
        style={[
          styles.punto,
          { backgroundColor: color },
        ]}
      />

      <Text style={styles.etiqueta}>{texto}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  encabezado: {
    padding: 20,
    backgroundColor: '#FFFFFF',
  },
  volver: {
    color: '#1E3A5F',
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 14,
    marginTop: 8,
  },
  titulo: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#1E3A5F',
  },
  subtitulo: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 5,
  },
  resumen: {
    flexDirection: 'row',
    marginTop: 20,
    gap: 8,
  },
  estadistica: {
    flex: 1,
    backgroundColor: '#F1F5F9',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  numero: {
    fontSize: 23,
    fontWeight: 'bold',
    color: '#1E3A5F',
  },
  etiqueta: {
    color: '#64748B',
    fontSize: 11,
    marginTop: 4,
  },
  mapa: {
    flex: 1,
    width: '100%',
  },
  pie: {
    backgroundColor: '#FFFFFF',
    padding: 18,
  },
  tituloLeyenda: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1E3A5F',
    marginBottom: 12,
  },
  leyenda: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
  },
  indicador: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  punto: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  informacion: {
    width: 210,
    padding: 8,
  },
  ncf: {
    color: '#1E3A5F',
    fontSize: 15,
    fontWeight: 'bold',
  },
  cliente: {
    color: '#64748B',
    fontSize: 13,
    marginTop: 5,
  },
  total: {
    color: '#1E3A5F',
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 8,
  },
  estado: {
    fontWeight: '600',
    fontSize: 13,
    marginTop: 6,
    textTransform: 'capitalize',
  },
  detalle: {
    color: '#2563EB',
    fontWeight: '600',
    marginTop: 12,
  },
  boton: {
    backgroundColor: '#1E3A5F',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 15,
  },
  textoBoton: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  centrado: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#F5F7FA',
  },
  mensaje: {
    color: '#64748B',
    textAlign: 'center',
    marginTop: 12,
  },
  error: {
    color: '#DC2626',
    textAlign: 'center',
  },
});