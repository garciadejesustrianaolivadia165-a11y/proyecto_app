
import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  TouchableOpacity,
  TextInput,
} from 'react-native';

import { useFocusEffect } from '@react-navigation/native';
import { PieChart } from 'react-native-gifted-charts';
import { obtenerEstadisticas } from '../../api/estadisticas';

// Colores del Dashboard
const COLORES = [
  '#159A9C',
  '#3977D5',
  '#8B5CF6',
  '#D69E36',
  '#E56B6F',
  '#64748B',
];

// Formato de moneda dominicana
const moneda = (valor) =>
  Number(valor || 0).toLocaleString('es-DO', {
    style: 'currency',
    currency: 'DOP',
    minimumFractionDigits: 2,
  });

// Tarjetas del resumen
function StatCard({ titulo, valor, descripcion, color }) {
  return (
    <View style={[styles.card, { borderLeftColor: color }]}>
      <Text style={styles.cardTitulo}>{titulo}</Text>
      <Text style={styles.cardValor}>{valor}</Text>

      {!!descripcion && (
        <Text style={styles.cardDescripcion}>{descripcion}</Text>
      )}
    </View>
  );
}

// Filas de información
function EstadoFila({ titulo, valor }) {
  const mostrarValor =
    typeof valor === 'number'
      ? valor.toLocaleString('es-DO')
      : valor ?? 0;

  return (
    <View style={styles.fila}>
      <Text style={styles.filaTitulo}>{titulo}</Text>
      <Text style={styles.filaValor}>{mostrarValor}</Text>
    </View>
  );
}

// Mensaje cuando no existen datos
function GraficoVacio({ mensaje }) {
  return (
    <View style={styles.graficoVacio}>
      <Text style={styles.textoVacio}>{mensaje}</Text>
    </View>
  );
}

// Gráfico de barras construido con React Native
function GraficoBarras({ datos, color }) {
  const valores = datos.map((item) => {
    const numero = Number(item.value);
    return Number.isFinite(numero) && numero > 0 ? numero : 0;
  });

  const maximo = Math.max(...valores, 0);

  if (!datos.length || maximo === 0) {
    return (
      <GraficoVacio
        mensaje="No hay importes para representar en este período."
      />
    );
  }

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
    >
      <View style={styles.barrasContenedor}>
        {datos.map((item, index) => {
          const valor = valores[index];

          const altura = Math.max(
            (valor / maximo) * 145,
            valor > 0 ? 4 : 0
          );

          return (
            <View
              style={styles.barraColumna}
              key={`${item.label}-${index}`}
            >
              <Text style={styles.barraValor}>
                {valor > 0 ? moneda(valor) : ''}
              </Text>

              <View style={styles.barraArea}>
                <View
                  style={[
                    styles.barra,
                    {
                      height: altura,
                      backgroundColor: color,
                    },
                  ]}
                />
              </View>

              <Text style={styles.barraEtiqueta}>
                {item.label}
              </Text>
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}

// Filas de los rankings
function RankingFila({ nombre, detalle, total }) {
  return (
    <View style={styles.rankingFila}>
      <View style={styles.rankingInfo}>
        <Text style={styles.rankingNombre} numberOfLines={2}>
          {nombre || 'Sin nombre'}
        </Text>

        {!!detalle && (
          <Text style={styles.rankingDetalle}>
            {detalle}
          </Text>
        )}
      </View>

      <Text style={styles.rankingTotal}>
        {moneda(total)}
      </Text>
    </View>
  );
}

export default function DashboardScreen() {
  const [estadisticas, setEstadisticas] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [actualizando, setActualizando] = useState(false);
  const [error, setError] = useState(null);

  // Estados de los filtros
  const [desde, setDesde] = useState('');
  const [hasta, setHasta] = useState('');

  const [filtrosAplicados, setFiltrosAplicados] = useState({
    desde: '',
    hasta: '',
  });

  // Consultar estadísticas del usuario
  const cargarEstadisticas = useCallback(
    async (refrescar = false, filtros = filtrosAplicados) => {
      if (refrescar) {
        setActualizando(true);
      } else {
        setCargando(true);
      }

      setError(null);

      try {
        const resultado = await obtenerEstadisticas(filtros);
        setEstadisticas(resultado);
      } catch (e) {
        setError(
          e.message || 'No se pudieron cargar las estadísticas.'
        );
      } finally {
        setCargando(false);
        setActualizando(false);
      }
    },
    [filtrosAplicados]
  );

  // Actualizar al regresar a la pantalla
  useFocusEffect(
    useCallback(() => {
      cargarEstadisticas();
    }, [cargarEstadisticas])
  );

  // Aplicar filtros por fecha
  const aplicarFiltros = () => {
    const formatoFecha = /^\d{4}-\d{2}-\d{2}$/;

    if (desde && !formatoFecha.test(desde)) {
      setError('La fecha inicial debe tener formato AAAA-MM-DD.');
      return;
    }

    if (hasta && !formatoFecha.test(hasta)) {
      setError('La fecha final debe tener formato AAAA-MM-DD.');
      return;
    }

    if (desde && hasta && desde > hasta) {
      setError(
        'La fecha inicial no puede ser posterior a la fecha final.'
      );
      return;
    }

    setFiltrosAplicados({ desde, hasta });
  };

  // Limpiar filtros
  const limpiarFiltros = () => {
    setDesde('');
    setHasta('');

    setFiltrosAplicados({
      desde: '',
      hasta: '',
    });
  };

  // Pantalla de carga
  if (cargando && !estadisticas) {
    return (
      <View style={styles.centrado}>
        <ActivityIndicator size="large" color="#159A9C" />

        <Text style={styles.mensajeCarga}>
          Cargando estadísticas...
        </Text>
      </View>
    );
  }

  // Pantalla de error
  if (error && !estadisticas) {
    return (
      <View style={styles.centrado}>
        <Text style={styles.errorTitulo}>
          No fue posible cargar el Dashboard
        </Text>

        <Text style={styles.errorTexto}>{error}</Text>

        <TouchableOpacity
          style={styles.boton}
          onPress={() => cargarEstadisticas()}
        >
          <Text style={styles.botonTexto}>Reintentar</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Datos recibidos de la API
  const resumen = estadisticas?.resumen || {};
  const porEstado = estadisticas?.por_estado || {};

  const porDia = Array.isArray(estadisticas?.por_dia)
    ? estadisticas.por_dia
    : [];

  const porMes = Array.isArray(estadisticas?.por_mes)
    ? estadisticas.por_mes
    : [];

  const porTipo = Array.isArray(estadisticas?.por_tipo)
    ? estadisticas.por_tipo
    : [];

  const topClientes = Array.isArray(estadisticas?.top_clientes)
    ? estadisticas.top_clientes
    : [];

  const topProductos = Array.isArray(estadisticas?.top_productos)
    ? estadisticas.top_productos
    : [];

  const sinFacturas = Number(resumen.facturas || 0) === 0;

  // Preparar datos del gráfico diario
  const datosDiarios = porDia.map((item, index) => ({
    value: Number(item.total || 0),
    label:
      index % 5 === 0
        ? String(item.periodo || '').slice(8, 10)
        : '',
  }));

  // Preparar datos del gráfico mensual
  const datosMensuales = porMes.map((item) => ({
    value: Number(item.total || 0),
    label: String(item.periodo || '').slice(5, 7),
  }));

  // Preparar datos del gráfico circular
  const datosTipos = porTipo
    .filter((item) => Number(item.cantidad || 0) > 0)
    .map((item, index) => ({
      value: Number(item.cantidad || 0),
      color: COLORES[index % COLORES.length],
      text: String(item.tipo_ecf || ''),
    }));

  return (
    <ScrollView
      style={styles.contenedor}
      contentContainerStyle={styles.contenido}
      refreshControl={
        <RefreshControl
          refreshing={actualizando}
          onRefresh={() => cargarEstadisticas(true)}
          colors={['#159A9C']}
        />
      }
    >
      {/* ENCABEZADO */}
      <View style={styles.encabezado}>
        <View>
          <Text style={styles.titulo}>Dashboard</Text>

          <Text style={styles.subtitulo}>
            Resumen de tu facturación
          </Text>
        </View>

        <TouchableOpacity
          onPress={() => cargarEstadisticas(true)}
          style={styles.botonActualizar}
        >
          <Text style={styles.actualizarTexto}>
            Actualizar
          </Text>
        </TouchableOpacity>
      </View>

      {error && (
        <View style={styles.avisoError}>
          <Text style={styles.errorTexto}>{error}</Text>
        </View>
      )}

      {/* FILTROS DE FECHA */}
      <Text style={styles.seccionTitulo}>
        Filtrar estadísticas
      </Text>

      <View style={styles.filtros}>
        <Text style={styles.inputEtiqueta}>
          Desde (AAAA-MM-DD)
        </Text>

        <TextInput
          style={styles.inputFecha}
          value={desde}
          onChangeText={setDesde}
          placeholder="2026-01-01"
          keyboardType="numbers-and-punctuation"
          maxLength={10}
        />

        <Text style={styles.inputEtiqueta}>
          Hasta (AAAA-MM-DD)
        </Text>

        <TextInput
          style={styles.inputFecha}
          value={hasta}
          onChangeText={setHasta}
          placeholder="2026-12-31"
          keyboardType="numbers-and-punctuation"
          maxLength={10}
        />

        <View style={styles.filtrosBotones}>
          <TouchableOpacity
            style={styles.botonAplicar}
            onPress={aplicarFiltros}
          >
            <Text style={styles.botonTexto}>
              Aplicar filtros
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.botonLimpiar}
            onPress={limpiarFiltros}
          >
            <Text style={styles.limpiarTexto}>
              Limpiar
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* RESUMEN GENERAL */}
      <Text style={styles.seccionTitulo}>
        Resumen general
      </Text>

      <View style={styles.grid}>
        <StatCard
          titulo="Total facturado"
          valor={moneda(resumen.total)}
          descripcion="Facturación válida"
          color="#159A9C"
        />

        <StatCard
          titulo="ITBIS acumulado"
          valor={moneda(resumen.itbis)}
          descripcion="Impuesto generado"
          color="#3977D5"
        />

        <StatCard
          titulo="Facturas"
          valor={String(resumen.facturas ?? 0)}
          descripcion="Documentos registrados"
          color="#8B5CF6"
        />

        <StatCard
          titulo="Promedio"
          valor={moneda(resumen.promedio)}
          descripcion="Por factura"
          color="#D69E36"
        />
      </View>

      {/* INFORMACIÓN ADICIONAL */}
      <Text style={styles.seccionTitulo}>
        Información adicional
      </Text>

      <View style={styles.lista}>
        <EstadoFila
          titulo="Clientes"
          valor={resumen.clientes}
        />

        <EstadoFila
          titulo="Productos"
          valor={resumen.productos}
        />

        <EstadoFila
          titulo="Borradores"
          valor={resumen.borradores}
        />

        <EstadoFila
          titulo="Factura mayor"
          valor={moneda(resumen.factura_mayor)}
        />
      </View>

      {/* ESTADO DE FACTURAS */}
      <Text style={styles.seccionTitulo}>
        Estado de facturas
      </Text>

      <View style={styles.lista}>
        <EstadoFila
          titulo="Enviadas"
          valor={porEstado.enviado}
        />

        <EstadoFila
          titulo="Aceptadas"
          valor={porEstado.aceptado}
        />

        <EstadoFila
          titulo="Aceptadas con observaciones"
          valor={porEstado.aceptado_obs}
        />

        <EstadoFila
          titulo="Rechazadas"
          valor={porEstado.rechazado}
        />
      </View>

      {/* FACTURACIÓN DIARIA */}
      <Text style={styles.seccionTitulo}>
        Facturación diaria
      </Text>

      <View style={styles.graficoCard}>
        <Text style={styles.graficoSubtitulo}>
          Total facturado por día
        </Text>

        <GraficoBarras
          datos={datosDiarios}
          color="#159A9C"
        />
      </View>

      {/* FACTURACIÓN MENSUAL */}
      <Text style={styles.seccionTitulo}>
        Facturación mensual
      </Text>

      <View style={styles.graficoCard}>
        <Text style={styles.graficoSubtitulo}>
          Comparación de los últimos meses
        </Text>

        <GraficoBarras
          datos={datosMensuales}
          color="#3977D5"
        />
      </View>

      {/* COMPROBANTES POR TIPO */}
      <Text style={styles.seccionTitulo}>
        Comprobantes por tipo
      </Text>

      <View style={styles.graficoCard}>
        {datosTipos.length > 0 ? (
          <>
            <View style={styles.graficoCircular}>
              <PieChart
                data={datosTipos}
                radius={105}
                showText
                textSize={11}
                textColor="#FFFFFF"
                focusOnPress
              />
            </View>

            {porTipo.map((item, index) => (
              <View
                style={styles.leyendaFila}
                key={`${item.tipo_ecf}-${index}`}
              >
                <View
                  style={[
                    styles.leyendaColor,
                    {
                      backgroundColor:
                        COLORES[index % COLORES.length],
                    },
                  ]}
                />

                <Text style={styles.leyendaTexto}>
                  {item.nombre || `Tipo ${item.tipo_ecf}`}
                </Text>

                <Text style={styles.leyendaValor}>
                  {Number(item.cantidad || 0)}
                </Text>
              </View>
            ))}
          </>
        ) : (
          <GraficoVacio
            mensaje="No hay comprobantes para mostrar."
          />
        )}
      </View>

      {/* TOP 5 CLIENTES */}
      <Text style={styles.seccionTitulo}>
        Top 5 clientes
      </Text>

      <View style={styles.lista}>
        {topClientes.length > 0 ? (
          topClientes.slice(0, 5).map((item, index) => (
            <RankingFila
              key={`${item.rnc || item.nombre}-${index}`}
              nombre={item.nombre}
              detalle={`${Number(item.cantidad || 0)} facturas`}
              total={item.total}
            />
          ))
        ) : (
          <GraficoVacio
            mensaje="Todavía no hay clientes registrados en el ranking."
          />
        )}
      </View>

      {/* TOP 5 PRODUCTOS */}
      <Text style={styles.seccionTitulo}>
        Top 5 productos
      </Text>

      <View style={styles.lista}>
        {topProductos.length > 0 ? (
          topProductos.slice(0, 5).map((item, index) => (
            <RankingFila
              key={`${item.descripcion}-${index}`}
              nombre={item.descripcion}
              detalle={`${Number(item.veces || 0)} ventas · Cantidad: ${Number(item.cantidad || 0)}`}
              total={item.total}
            />
          ))
        ) : (
          <GraficoVacio
            mensaje="Todavía no hay productos en el ranking."
          />
        )}
      </View>

      {/* ESTADO VACÍO */}
      {sinFacturas && (
        <View style={styles.vacio}>
          <Text style={styles.vacioTitulo}>
            Aún no hay facturas
          </Text>

          <Text style={styles.vacioTexto}>
            Cuando registres facturas, aquí aparecerán tus estadísticas.
          </Text>
        </View>
      )}

      <Text style={styles.pie}>
        Datos obtenidos directamente del API de facturación.
      </Text>
    </ScrollView>
  );
}

// ESTILOS
const styles = StyleSheet.create({
  contenedor: {
    flex: 1,
    backgroundColor: '#F4F7FA',
  },

  contenido: {
    padding: 16,
    paddingBottom: 35,
  },

  centrado: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 25,
    backgroundColor: '#F4F7FA',
  },

  mensajeCarga: {
    marginTop: 12,
    color: '#64748B',
    fontSize: 14,
  },

  encabezado: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },

  titulo: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#172B4D',
  },

  subtitulo: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 4,
  },

  botonActualizar: {
    backgroundColor: '#159A9C',
    paddingVertical: 9,
    paddingHorizontal: 13,
    borderRadius: 8,
  },

  actualizarTexto: {
    color: '#FFFFFF',
    fontWeight: '600',
  },

  seccionTitulo: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#172B4D',
    marginBottom: 12,
    marginTop: 15,
  },

  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },

  card: {
    width: '48.5%',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    borderLeftWidth: 4,
    elevation: 2,
  },

  cardTitulo: {
    color: '#64748B',
    fontSize: 12,
    marginBottom: 10,
  },

  cardValor: {
    color: '#172B4D',
    fontSize: 18,
    fontWeight: 'bold',
  },

  cardDescripcion: {
    color: '#94A3B8',
    fontSize: 11,
    marginTop: 7,
  },

  lista: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 15,
    marginBottom: 12,
    elevation: 1,
  },

  fila: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#EEF1F5',
  },

  filaTitulo: {
    color: '#475569',
    fontSize: 14,
    flex: 1,
  },

  filaValor: {
    color: '#172B4D',
    fontWeight: 'bold',
    fontSize: 14,
  },

  filtros: {
    backgroundColor: '#FFFFFF',
    padding: 15,
    borderRadius: 12,
    elevation: 1,
  },

  inputEtiqueta: {
    color: '#475569',
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 6,
  },

  inputFecha: {
    backgroundColor: '#F4F7FA',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: '#172B4D',
    marginBottom: 12,
  },

  filtrosBotones: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 3,
  },

  botonAplicar: {
    flex: 1,
    backgroundColor: '#159A9C',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },

  botonLimpiar: {
    backgroundColor: '#E2E8F0',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },

  limpiarTexto: {
    color: '#475569',
    fontWeight: '600',
  },

  botonTexto: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },

  graficoCard: {
    backgroundColor: '#FFFFFF',
    padding: 15,
    borderRadius: 12,
    marginBottom: 12,
    elevation: 1,
    overflow: 'hidden',
  },

  graficoSubtitulo: {
    fontSize: 13,
    color: '#64748B',
    marginBottom: 15,
  },

  barrasContenedor: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    minHeight: 205,
    paddingTop: 8,
    paddingHorizontal: 4,
  },

  barraColumna: {
    width: 58,
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginHorizontal: 4,
  },

  barraValor: {
    color: '#64748B',
    fontSize: 9,
    height: 22,
    textAlign: 'center',
  },

  barraArea: {
    height: 150,
    width: '100%',
    justifyContent: 'flex-end',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#CBD5E1',
  },

  barra: {
    width: 24,
    borderTopLeftRadius: 5,
    borderTopRightRadius: 5,
    minHeight: 0,
  },

  barraEtiqueta: {
    color: '#64748B',
    fontSize: 10,
    marginTop: 7,
    textAlign: 'center',
  },

  graficoCircular: {
    alignItems: 'center',
    paddingVertical: 12,
  },

  graficoVacio: {
    paddingVertical: 25,
    alignItems: 'center',
  },

  textoVacio: {
    color: '#94A3B8',
    fontSize: 13,
    textAlign: 'center',
  },

  leyendaFila: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 9,
    borderTopWidth: 1,
    borderTopColor: '#EEF1F5',
  },

  leyendaColor: {
    width: 11,
    height: 11,
    borderRadius: 6,
    marginRight: 9,
  },

  leyendaTexto: {
    flex: 1,
    color: '#475569',
    fontSize: 13,
  },

  leyendaValor: {
    color: '#172B4D',
    fontWeight: 'bold',
  },

  rankingFila: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: '#EEF1F5',
  },

  rankingInfo: {
    flex: 1,
    paddingRight: 10,
  },

  rankingNombre: {
    color: '#172B4D',
    fontSize: 14,
    fontWeight: '600',
  },

  rankingDetalle: {
    color: '#94A3B8',
    fontSize: 11,
    marginTop: 4,
  },

  rankingTotal: {
    color: '#159A9C',
    fontWeight: 'bold',
    fontSize: 13,
  },

  vacio: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    marginTop: 10,
  },

  vacioTitulo: {
    color: '#172B4D',
    fontWeight: 'bold',
    fontSize: 16,
  },

  vacioTexto: {
    color: '#64748B',
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
  },

  avisoError: {
    backgroundColor: '#FEE2E2',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },

  errorTitulo: {
    fontWeight: 'bold',
    color: '#B91C1C',
    fontSize: 17,
    textAlign: 'center',
  },

  errorTexto: {
    color: '#B91C1C',
    textAlign: 'center',
    marginTop: 8,
  },

  boton: {
    backgroundColor: '#159A9C',
    padding: 12,
    borderRadius: 8,
    marginTop: 18,
  },

  pie: {
    textAlign: 'center',
    fontSize: 11,
    color: '#94A3B8',
    marginTop: 18,
  },
});
