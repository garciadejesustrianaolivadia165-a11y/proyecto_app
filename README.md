# Facturación Electronica

Aplicación móvil desarrollada con **React Native** y **Expo** como parte del proyecto académico del ITLA. La aplicación permite gestionar el flujo de facturación electrónica desde un dispositivo móvil y consumir los servicios de una API REST.

## Características principales

- Inicio de sesión y registro de usuarios.
- Recuperación y cambio de contraseña.
- Gestión de productos.
- Creación y consulta de facturas.
- Dashboard con estadísticas de facturación:
  - Total facturado.
  - ITBIS.
  - Cantidad y promedio de facturas.
  - Estadísticas diarias y mensuales.
  - Distribución por tipo de comprobante.
  - Principales clientes y productos.
- Selección de fotografía de perfil y uso de la cámara.
- Funcionalidades de ubicación y mapa.
- Navegación por módulos mediante pestañas.

## Tecnologías utilizadas

- React Native
- Expo SDK 58
- JavaScript
- React Navigation
- Axios
- Expo Secure Store
- Expo Image Picker
- Expo Location
- Expo Sharing
- React Native Gifted Charts
- React Native SVG

## Requisitos

Antes de ejecutar el proyecto, es necesario tener instalado:

- Node.js y npm.
- Git.
- Expo Go en un dispositivo móvil.
- Conexión a internet.

Para generar compilaciones nativas se utiliza Expo Application Services (EAS Build).

## Instalación

Clonar el repositorio:

```bash
git clone https://github.com/garciadejesustrianaolivadia165-a11y/proyecto_app.git
```

Entrar en la carpeta del proyecto:

```bash
cd proyecto_app
```

Instalar las dependencias:

```bash
npm install
```

## Ejecutar la aplicación

Iniciar el servidor de desarrollo:

```bash
npx expo start
```

Abrir Expo Go en el dispositivo móvil y escanear el código QR.

Para una conexión local, normalmente el dispositivo y la computadora deben estar conectados a la misma red Wi-Fi.

Si existen problemas de conexión, utilizar:

```bash
npx expo start --tunnel
```

## API y servicios

La aplicación consume una API REST.

**URL base:**

https://factura.ia3x.com/apix

**Documentación Swagger:**

https://factura.ia3x.com/apix/docs

**Portal del proyecto:**

https://factura.ia3x.com

Las solicitudes se centralizan mediante el cliente Axios compartido del proyecto. No se deben publicar tokens, contraseñas ni claves privadas en el repositorio.

## Generación del APK

Para generar una versión instalable de Android se utiliza Expo Application Services (EAS Build).

Instalar EAS CLI:

```bash
npm install -g eas-cli
```

Iniciar sesión:

```bash
eas login
```

Verificar la cuenta:

```bash
eas whoami
```

Configurar EAS si el proyecto todavía no está vinculado:

```bash
eas build:configure
```

Generar el APK:

```bash
eas build --platform android --profile preview
```

El perfil `preview` debe estar configurado en `eas.json` con distribución interna y `android.buildType` establecido en `apk`.

Cuando finalice la compilación, Expo proporcionará un enlace desde el cual se podrá descargar el archivo APK.

## Configuración Android

**Identificador del paquete:**

```text
com.itla.facturacion
```

La aplicación solicita permisos relacionados con cámara y ubicación para las funcionalidades que los utilizan. El sistema operativo puede solicitar autorización al usuario.

## Estructura del proyecto

La organización general del código es la siguiente:

```text
src/
├── api/          # Comunicación con la API
├── components/   # Componentes reutilizables
├── config/       # Configuración de la aplicación
├── context/      # Contextos compartidos y autenticación
├── navigation/   # Navegación de la aplicación
├── screens/      # Pantallas y módulos
└── theme/        # Colores y estilos
```

## Pruebas y validaciones

Antes de realizar una entrega se recomienda ejecutar:

```bash
npx expo-doctor
```

También se deben realizar pruebas en un dispositivo físico:

- Inicio y cierre de sesión.
- Registro y gestión de productos.
- Creación y consulta de facturas.
- Visualización de estadísticas del Dashboard.
- Navegación entre módulos.
- Permisos de cámara y ubicación.
- Instalación y funcionamiento del APK sin depender de Expo Go.

## Repositorio

Proyecto académico desarrollado en equipo para el Instituto Tecnológico de las Américas (ITLA).

**GitHub:**

https://github.com/garciadejesustrianaolivadia165-a11y/proyecto_app

## Seguridad

- No subir archivos `.env` que contengan secretos.
- No incluir tokens, contraseñas ni credenciales en el código.
- No compartir el archivo de firma Android (Keystore) ni sus contraseñas.
- Revisar los permisos solicitados por la aplicación antes de publicar una compilación.

## Licencia

Proyecto académico. No se especifica una licencia de distribución en este repositorio.
