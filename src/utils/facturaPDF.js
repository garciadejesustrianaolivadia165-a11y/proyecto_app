import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { obtenerFacturaPDF } from '../api/facturas';

// Descargar y guardar temporalmente el PDF.
export const descargarFacturaPDF = async (
  id,
  ncf
) => {
  const contenido = await obtenerFacturaPDF(id);

  const nombreSeguro = String(ncf || id)
    .replace(/[^a-zA-Z0-9_-]/g, '_');

  const archivo = new File(
    Paths.cache,
    `Factura_${nombreSeguro}.pdf`
  );

  archivo.create({
    overwrite: true,
    intermediates: true,
  });

  archivo.write(new Uint8Array(contenido));

  return archivo.uri;
};

// Compartir el archivo PDF desde el dispositivo.
export const compartirArchivoPDF = async (
  id,
  ncf
) => {
  const disponible = await Sharing.isAvailableAsync();

  if (!disponible) {
    throw new Error(
      'Compartir archivos no está disponible.'
    );
  }

  const uri = await descargarFacturaPDF(id, ncf);

  await Sharing.shareAsync(uri, {
    mimeType: 'application/pdf',
    dialogTitle: 'Compartir factura electrónica',
    UTI: 'com.adobe.pdf',
  });

  return uri;
};