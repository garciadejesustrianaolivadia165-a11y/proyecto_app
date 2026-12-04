
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Linking,
  Share,
} from 'react-native';

import {
  obtenerFacturaPorId,
  compartirFactura,
} from '../../api/facturas';

import {
  descargarFacturaPDF,
  compartirArchivoPDF,
} from '../../utils/facturaPDF';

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

export default function DetalleFacturaScreen({
  route,
  navigation,
}) {
  const { id } = route.params;

  const [factura, setFactura] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [accion, setAccion] = useState(null);

  const cargarFactura = async () => {
    setCargando(true);
    setError('');

    try {
      const data = await obtenerFacturaPorId(id);
      const detalle = data.factura ?? data;

      if (!detalle?.id) {
        throw new Error('No se encontró la factura.');
      }

      setFactura(detalle);
    } catch (err) {
      setError(
        err.message || 'No se pudo cargar la factura.'
      );
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarFactura();
  }, [id]);

  // Descargar el PDF al almacenamiento temporal.
  const manejarDescargaPDF = async () => {
    if (accion) return;

    setAccion('descargar');

    try {
      await descargarFacturaPDF(
        factura.id,
        factura.ncf
      );

      Alert.alert(
        'PDF descargado',
        'El PDF se guardó temporalmente. Puedes utilizar Compartir PDF para enviarlo o guardarlo en otra aplicación.'
      );
    } catch (err) {
      Alert.alert(
        'Error de descarga',
        err.message || 'No se pudo descargar el PDF.'
      );
    } finally {
      setAccion(null);
    }
  };

  // Compartir el archivo PDF original.
  const manejarCompartirPDF = async () => {
    if (accion) return;

    setAccion('pdf');

    try {
      await compartirArchivoPDF(
        factura.id,
        factura.ncf
      );
    } catch (err) {
      Alert.alert(
        'Error',
        err.message || 'No se pudo compartir el PDF.'
      );
    } finally {
      setAccion(null);
    }
  };

  // Generar un enlace temporal desde el API.
  const manejarCompartirEnlace = async (medio) => {
    if (accion) return;

    setAccion(medio);

    try {
      const data = await compartirFactura(
        factura.id,
        24
      );

      if (!data?.url) {
        throw new Error(
          'No se pudo generar el enlace.'
        );
      }

      if (medio === 'whatsapp') {
        if (!data.whatsapp_url) {
          throw new Error(
            'El enlace de WhatsApp no está disponible.'
          );
        }

        await Linking.openURL(data.whatsapp_url);
      } else if (medio === 'correo') {
        if (!data.mailto_url) {
          throw new Error(
            'El enlace de correo no está disponible.'
          );
        }

        await Linking.openURL(data.mailto_url);
      } else {
        await Share.share({
          message:
            `Factura electrónica ${factura.ncf || ''}\n\n` +
            `Total: ${moneda(factura.total)}\n\n` +
            `Consultar PDF: ${data.url}\n\n` +
            'Enlace válido durante 24 horas.',
        });
      }
    } catch (err) {
      Alert.alert(
        'No se pudo compartir',
        err.message || 'Inténtalo nuevamente.'
      );
    } finally {
      setAccion(null);
    }
  };

  // Confirmar antes de crear un enlace público.
  const confirmarEnlace = (medio) => {
    Alert.alert(
      'Compartir factura',
      'Se creará un enlace público válido durante 24 horas. Cualquier persona que tenga el enlace podrá consultar el PDF.',
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Continuar',
          onPress: () =>
            manejarCompartirEnlace(medio),
        },
      ]
    );
  };

  if (cargando) {
    return (
      <View style={styles.centrado}>
        <ActivityIndicator
          size="large"
          color="#1E3A5F"
        />

        <Text style={styles.mensaje}>
          Cargando factura...
        </Text>
      </View>
    );
  }

  if (error || !factura) {
    return (
      <View style={styles.centrado}>
        <Text style={styles.error}>
          {error || 'Factura no encontrada'}
        </Text>

        <TouchableOpacity
          style={styles.boton}
          onPress={cargarFactura}
        >
          <Text style={styles.textoBoton}>
            Reintentar
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.botonSecundario}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.textoSecundario}>
            Volver
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.contenedor}
      contentContainerStyle={styles.contenido}
    >
      <TouchableOpacity
        onPress={() => navigation.goBack()}
      >
        <Text style={styles.volver}>
          ‹ Volver a mis facturas
        </Text>
      </TouchableOpacity>

      <Text style={styles.titulo}>
        Detalle de factura
      </Text>

      <Text style={styles.subtitulo}>
        Información del comprobante electrónico
      </Text>

      {/* Información general */}
      <View style={styles.tarjeta}>
        <Text style={styles.etiqueta}>
          Número de comprobante
        </Text>

        <Text style={styles.ncf}>
          {factura.ncf || 'Sin NCF'}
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

        <View style={styles.separador} />

        <Campo
          etiqueta="Tipo de comprobante"
          valor={factura.tipo_nombre}
        />

        <Campo
          etiqueta="Fecha de emisión"
          valor={factura.fecha_emision}
        />

        <Campo
          etiqueta="Track ID"
          valor={factura.track_id}
        />
      </View>

      {/* Datos del cliente */}
      <View style={styles.tarjeta}>
        <Text style={styles.tituloSeccion}>
          Datos del cliente
        </Text>

        <Campo
          etiqueta="Razón social"
          valor={
            factura.receptor?.razon_social ||
            'Consumidor final'
          }
        />

        <Campo
          etiqueta="RNC"
          valor={factura.receptor?.rnc}
        />

        <Campo
          etiqueta="Dirección"
          valor={factura.receptor?.direccion}
        />
      </View>

      {/* Productos */}
      <View style={styles.tarjeta}>
        <Text style={styles.tituloSeccion}>
          Productos y servicios
        </Text>

        {(factura.items || []).map((item, index) => (
          <View
            key={`${item.linea}-${index}`}
            style={styles.producto}
          >
            <Text style={styles.nombreProducto}>
              {item.descripcion}
            </Text>

            <Campo
              etiqueta="Cantidad"
              valor={item.cantidad}
            />

            <Campo
              etiqueta="Precio unitario"
              valor={moneda(item.precio_unitario)}
            />

            <Campo
              etiqueta="Descuento"
              valor={moneda(item.descuento)}
            />

            <Campo
              etiqueta="ITBIS"
              valor={moneda(item.itbis)}
            />

            <Campo
              etiqueta="Subtotal"
              valor={moneda(item.subtotal)}
            />
          </View>
        ))}

        {!factura.items?.length && (
          <Text style={styles.mensaje}>
            No hay productos disponibles.
          </Text>
        )}
      </View>

      {/* Totales */}
      <View style={styles.tarjeta}>
        <Text style={styles.tituloSeccion}>
          Resumen de pago
        </Text>

        <Campo
          etiqueta="Subtotal"
          valor={moneda(factura.subtotal)}
        />

        <Campo
          etiqueta="Total ITBIS"
          valor={moneda(factura.total_itbis)}
        />

        <View style={styles.separador} />

        <Text style={styles.etiqueta}>
          Total de la factura
        </Text>

        <Text style={styles.total}>
          {moneda(factura.total)}
        </Text>
      </View>

      {/* Estado DGII */}
      <View style={styles.tarjeta}>
        <Text style={styles.tituloSeccion}>
          Estado ante la DGII
        </Text>

        <Campo
          etiqueta="Estado actual"
          valor={factura.estado_dgii}
        />

        <Campo
          etiqueta="Mensaje DGII"
          valor={factura.mensaje_dgii}
        />

        <Campo
          etiqueta="Factura anulada"
          valor={
            factura.anulada == null
              ? 'No disponible'
              : factura.anulada
              ? 'Sí'
              : 'No'
          }
        />

        <BotonAccion
          titulo="Actualizar estado"
          onPress={cargarFactura}
          disabled={!!accion}
        />
      </View>

      {/* Ubicación */}
      <View style={styles.tarjeta}>
        <Text style={styles.tituloSeccion}>
          Ubicación de emisión
        </Text>

        <Campo
          etiqueta="Latitud"
          valor={factura.ubicacion?.latitud}
        />

        <Campo
          etiqueta="Longitud"
          valor={factura.ubicacion?.longitud}
        />
      </View>

      {/* PDF y opciones para compartir */}
      <View style={styles.tarjeta}>
        <Text style={styles.tituloSeccion}>
          Documento electrónico
        </Text>

        <Text style={styles.descripcion}>
          Descarga o comparte el comprobante
          electrónico original con su código QR.
        </Text>

        <BotonAccion
          titulo="Descargar PDF"
          onPress={manejarDescargaPDF}
          cargando={accion === 'descargar'}
          disabled={!!accion}
        />

        <BotonAccion
          titulo="Compartir PDF"
          onPress={manejarCompartirPDF}
          cargando={accion === 'pdf'}
          disabled={!!accion}
          color="#334155"
        />

        <View style={styles.separador} />

        <Text style={styles.tituloSeccion}>
          Compartir enlace
        </Text>

        <Text style={styles.descripcion}>
          Genera un enlace temporal válido
          durante 24 horas.
        </Text>

        <BotonAccion
          titulo="Compartir por WhatsApp"
          onPress={() =>
            confirmarEnlace('whatsapp')
          }
          cargando={accion === 'whatsapp'}
          disabled={!!accion}
          color="#15803D"
        />

        <BotonAccion
          titulo="Enviar por correo"
          onPress={() =>
            confirmarEnlace('correo')
          }
          cargando={accion === 'correo'}
          disabled={!!accion}
          color="#2563EB"
        />

        <BotonAccion
          titulo="Compartir enlace"
          onPress={() =>
            confirmarEnlace('enlace')
          }
          cargando={accion === 'enlace'}
          disabled={!!accion}
          color="#64748B"
        />

        <Text style={styles.nota}>
          Los enlaces temporales se generan
          directamente desde el servidor.
        </Text>
      </View>
    </ScrollView>
  );
}

function Campo({ etiqueta, valor }) {
  return (
    <View style={styles.campo}>
      <Text style={styles.etiqueta}>
        {etiqueta}
      </Text>

      <Text style={styles.valor}>
        {valor == null || valor === ''
          ? 'No disponible'
          : String(valor)}
      </Text>
    </View>
  );
}

function BotonAccion({
  titulo,
  onPress,
  cargando = false,
  disabled = false,
  color = '#1E3A5F',
}) {
  return (
    <TouchableOpacity
      style={[
        styles.boton,
        { backgroundColor: color },
        disabled && styles.botonDeshabilitado,
      ]}
      onPress={onPress}
      disabled={disabled || cargando}
    >
      {cargando ? (
        <View style={styles.filaCarga}>
          <ActivityIndicator
            size="small"
            color="#FFFFFF"
          />

          <Text style={styles.textoBoton}>
            Procesando...
          </Text>
        </View>
      ) : (
        <Text style={styles.textoBoton}>
          {titulo}
        </Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  contenido: {
    padding: 20,
    paddingBottom: 40,
  },
  volver: {
    color: '#1E3A5F',
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 18,
  },
  titulo: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#1E3A5F',
  },
  subtitulo: {
    color: '#64748B',
    fontSize: 14,
    marginTop: 5,
    marginBottom: 22,
  },
  tarjeta: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    elevation: 2,
  },
  tituloSeccion: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E3A5F',
    marginBottom: 16,
  },
  etiqueta: {
    color: '#64748B',
    fontSize: 13,
  },
  valor: {
    color: '#334155',
    fontSize: 15,
    fontWeight: '500',
    marginTop: 4,
  },
  campo: {
    marginBottom: 12,
  },
  ncf: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1E3A5F',
    marginTop: 5,
  },
  estado: {
    fontSize: 14,
    fontWeight: 'bold',
    textTransform: 'capitalize',
    marginTop: 10,
  },
  separador: {
    height: 1,
    backgroundColor: '#E2E8F0',
    marginVertical: 15,
  },
  producto: {
    backgroundColor: '#F5F7FA',
    padding: 14,
    borderRadius: 10,
    marginBottom: 12,
  },
  nombreProducto: {
    color: '#1E3A5F',
    fontWeight: 'bold',
    fontSize: 16,
    marginBottom: 12,
  },
  total: {
    color: '#1E3A5F',
    fontSize: 30,
    fontWeight: 'bold',
    marginTop: 6,
  },
  boton: {
    backgroundColor: '#1E3A5F',
    borderRadius: 10,
    padding: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  textoBoton: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
  },
  botonSecundario: {
    padding: 14,
    marginTop: 10,
  },
  textoSecundario: {
    color: '#1E3A5F',
    fontWeight: '600',
  },
  centrado: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F7FA',
    padding: 24,
  },
  mensaje: {
    color: '#64748B',
    textAlign: 'center',
    marginTop: 12,
  },
  error: {
    color: '#DC2626',
    textAlign: 'center',
    marginBottom: 15,
  },
  descripcion: {
    color: '#64748B',
    fontSize: 14,
    lineHeight: 21,
    marginBottom: 10,
  },
  nota: {
    color: '#64748B',
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
    marginTop: 16,
  },
  botonDeshabilitado: {
    opacity: 0.6,
  },
  filaCarga: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
});
