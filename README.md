# API de Catálogo de Productos

API RESTful para gestión de catálogo de productos, desarrollada como prueba técnica backend. Esta API proporciona endpoints para crear, leer y actualizar productos con validación, autenticación y manejo de errores adecuados.

## 👤 Autor

**Juan Fernando Álvarez Gallego**

- 📧 Email: alvarezjfernandog@gmail.com
- 📱 Teléfono: +57 302 285 60 79
- 💻 GitHub: [Juanfeross](https://github.com/Juanfeross)
- 💼 LinkedIn: [Juan Fernando Álvarez Gallego](https://www.linkedin.com/in/juan-fernando-álvarez-gallego)

## 🚀 Inicio Rápido

### Requisitos Previos

- Node.js 18+ (con soporte para ES modules)
- npm o yarn

### Instalación

1. Clona el repositorio o extrae los archivos del proyecto
2. Instala las dependencias:

```bash
npm install
```

### Ejecutar la Aplicación

Inicia el servidor de desarrollo con recarga automática:

```bash
npm run dev
```

El servidor se iniciará en `http://localhost:3000`

Para modo producción:

```bash
npm start
```

### Verificar que el Servidor Está Corriendo

Puedes verificar si el servidor está funcionando visitando:

```
GET http://localhost:3000/health
```

Respuesta esperada:
```json
{
  "status": "ok"
}
```

## 📚 Documentación de la API

### URL Base

```
http://localhost:3000
```

### Autenticación

Algunos endpoints requieren autenticación usando un header con API key:

```
x-api-key: test-key
```

### Endpoints

#### 1. GET /products

Obtiene todos los productos del catálogo.

**Autenticación:** No requerida

**Request:**
```http
GET /products
```

**Respuesta (200 OK):**
```json
[
  {
    "id": "1",
    "name": "Taza Cerámica",
    "sku": "TAZ-001",
    "price": 9.99,
    "stock": 50,
    "status": "active"
  },
  {
    "id": "2",
    "name": "Camisa Negra",
    "sku": "CAM-NEG-002",
    "price": 19.99,
    "stock": 15,
    "status": "active"
  }
]
```

#### 2. POST /products

Crea un nuevo producto en el catálogo.

**Autenticación:** Requerida (`x-api-key: test-key`)

**Request:**
```http
POST /products
Content-Type: application/json
x-api-key: test-key

{
  "name": "Laptop Gaming",
  "sku": "LAP-GAM-001",
  "price": 1299.99,
  "stock": 5,
  "status": "active"
}
```

**Validaciones:**
- `name`: Requerido, string no vacío
- `sku`: Requerido, único, string no vacío
- `price`: Opcional, debe ser >= 0 (por defecto: 0)
- `stock`: Opcional, debe ser >= 0 y entero (por defecto: 0)
- `status`: Opcional (por defecto: "active")

**Respuesta (201 Created):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "name": "Laptop Gaming",
  "sku": "LAP-GAM-001",
  "price": 1299.99,
  "stock": 5,
  "status": "active"
}
```

**Respuestas de Error:**
- `400 Bad Request`: Errores de validación
- `401 Unauthorized`: API key faltante o inválida
- `409 Conflict`: El SKU ya existe

#### 3. PATCH /products/:id/stock

Actualiza la cantidad de stock de un producto específico.

**Autenticación:** Requerida (`x-api-key: test-key`)

**Request:**
```http
PATCH /products/1/stock
Content-Type: application/json
x-api-key: test-key

{
  "stock": 100
}
```

**Validaciones:**
- `stock`: Requerido, debe ser >= 0 y entero

**Respuesta (200 OK):**
```json
{
  "id": "1",
  "name": "Taza Cerámica",
  "sku": "TAZ-001",
  "price": 9.99,
  "stock": 100,
  "status": "active"
}
```

**Respuestas de Error:**
- `400 Bad Request`: Valor de stock inválido
- `401 Unauthorized`: API key faltante o inválida
- `404 Not Found`: Producto no encontrado

#### 4. POST /products/:id/reindex

Inicia un trabajo asíncrono de reindexación para un producto. Este endpoint retorna inmediatamente con un status 202 mientras el trabajo se ejecuta en segundo plano durante 2-3 segundos.

**Autenticación:** Requerida (`x-api-key: test-key`)

**Request:**
```http
POST /products/1/reindex
x-api-key: test-key
```

**Respuesta (202 Accepted):**
```json
{
  "message": "Reindexación iniciada",
  "productId": "1"
}
```

**Respuestas de Error:**
- `401 Unauthorized`: API key faltante o inválida
- `404 Not Found`: Producto no encontrado

## 🧪 Pruebas con Postman

### Configuración de Postman

1. **Crear una Colección:**
   - Crea una nueva colección llamada "Product Catalog API"
   - Establece la variable de URL base: `{{base_url}}` = `http://localhost:3000`

2. **Configurar Headers:**
   - Para endpoints autenticados, agrega el header:
     - Key: `x-api-key`
     - Value: `test-key`

### Escenarios de Prueba

#### Escenario 1: Obtener Todos los Productos
1. Crea una petición GET a `{{base_url}}/products`
2. Envía la petición
3. Esperado: 200 OK con array de productos

#### Escenario 2: Crear un Producto
1. Crea una petición POST a `{{base_url}}/products`
2. Agrega el header `x-api-key: test-key`
3. Establece el body como JSON:
   ```json
   {
     "name": "Producto Test",
     "sku": "TEST-001",
     "price": 10.99,
     "stock": 20
   }
   ```
4. Envía la petición
5. Esperado: 201 Created con datos del producto

#### Escenario 3: Actualizar Stock
1. Primero, obtén un ID de producto desde GET /products
2. Crea una petición PATCH a `{{base_url}}/products/{id}/stock`
3. Agrega el header `x-api-key: test-key`
4. Establece el body como JSON:
   ```json
   {
     "stock": 50
   }
   ```
5. Envía la petición
6. Esperado: 200 OK con producto actualizado

#### Escenario 4: Probar Autenticación
1. Crea una petición POST a `{{base_url}}/products`
2. **No agregues** el header `x-api-key`
3. Envía la petición
4. Esperado: 401 Unauthorized

#### Escenario 5: Probar Validaciones
1. Crea una petición POST a `{{base_url}}/products`
2. Agrega el header `x-api-key: test-key`
3. Establece el body como JSON sin el campo `name`:
   ```json
   {
     "sku": "TEST-002"
   }
   ```
4. Envía la petición
5. Esperado: 400 Bad Request con errores de validación

### Colección de Postman

Puedes importar la siguiente estructura de colección:

```
Product Catalog API
├── GET Todos los Productos
├── POST Crear Producto (con auth)
├── POST Crear Producto (sin auth) - Debe fallar
├── POST Crear Producto (datos inválidos) - Debe fallar
├── PATCH Actualizar Stock
├── PATCH Actualizar Stock (ID inválido) - Debe fallar
└── POST Reindexar Producto
```

## 🧪 Ejecutar Tests

### Resumen de la Suite de Tests

El proyecto incluye cobertura completa de tests con:
- **69 tests** en total
- **51 tests unitarios** cubriendo servicios, modelos, validadores y middlewares
- **18 tests de integración** cubriendo todos los endpoints de la API

### Ejecutar Todos los Tests

```bash
npm test
```

### Ejecutar Suites Específicas de Tests

**Solo tests unitarios:**
```bash
npm run test:unit
```

**Solo tests de integración:**
```bash
npm run test:integration
```

**Modo watch (para desarrollo):**
```bash
npm run test:watch
```

### Estructura de Tests

```
tests/
├── unit/                    # Tests unitarios
│   ├── product.service.test.js
│   ├── product.model.test.js
│   ├── validators.test.js
│   ├── auth.middleware.test.js
│   └── error.middleware.test.js
└── integration/            # Tests de integración
    └── product.integration.test.js
```

### Qué Cubren los Tests

**Tests Unitarios:**
- Lógica de negocio del servicio de productos
- Operaciones del modelo de base de datos
- Reglas de validación de entrada
- Middleware de autenticación
- Middleware de manejo de errores

**Tests de Integración:**
- Todos los endpoints HTTP (GET, POST, PATCH)
- Requisitos de autenticación
- Respuestas de errores de validación
- Escenarios de éxito
- Escenarios de error (404, 401, 409, 400)

### Salida Esperada de los Tests

Cuando todos los tests pasen, deberías ver:

```
Test Suites: 6 passed, 6 total
Tests:       69 passed, 69 total
```

## 🏗️ Arquitectura

### Estructura del Proyecto

```
src/
├── modules/                # Módulos de funcionalidades (domain-driven)
│   └── products/
│       ├── product.controller.js    # Manejadores de peticiones HTTP
│       ├── product.service.js        # Capa de lógica de negocio
│       ├── product.model.js          # Capa de acceso a datos
│       ├── product.routes.js         # Definiciones de rutas
│       └── product.validators.js     # Validación de entrada
├── core/                   # Funcionalidad compartida
│   ├── database/           # Configuración de base de datos
│   ├── middleware/         # Middlewares compartidos (auth)
│   └── errors/             # Manejo de errores
└── index.js                # Punto de entrada de la aplicación
```

### Patrón de Arquitectura

El proyecto sigue una **arquitectura modular híbrida** que demuestra:

- **Separación de Responsabilidades**: Separación clara entre controladores, servicios y modelos
- **Principios SOLID**: Responsabilidad única, inversión de dependencias
- **Escalabilidad**: Fácil agregar nuevos módulos (usuarios, órdenes, etc.)
- **Testabilidad**: Cada capa puede ser testeada independientemente
- **Mantenibilidad**: Estructura de código bien organizada

### Stack Tecnológico

- **Runtime**: Node.js con ES Modules
- **Framework**: Express.js
- **Base de Datos**: SQLite (better-sqlite3)
- **Testing**: Jest con Supertest
- **Arquitectura**: Modular con patrón de capa de servicios

## 📊 Base de Datos

La aplicación usa SQLite con inicialización automática de la base de datos. El archivo `products.db` se crea automáticamente en el primer inicio.

**Datos Iniciales:**
La base de datos viene pre-poblada con 3 productos de ejemplo:
- Taza Cerámica (TAZ-001)
- Camisa Negra (CAM-NEG-002)
- Cuaderno A5 (CUE-A5-003)

## 🔒 Características de Seguridad

- Autenticación con API key para endpoints protegidos
- Validación y sanitización de entrada
- Prevención de inyección SQL (usando consultas parametrizadas)
- Manejo de errores que no expone información sensible

## 📝 Calidad del Código

- Principios de código limpio
- Convenciones de nombres consistentes
- Manejo de errores comprehensivo
- Cobertura extensa de tests
- Código bien documentado

## 🎯 Cumplimiento de Requisitos

Esta implementación cumple todos los requisitos de la prueba técnica:

✅ **Endpoints**: GET /products, POST /products, PATCH /products/:id/stock  
✅ **Validaciones**: name y sku requeridos, sku único, price ≥ 0, stock ≥ 0  
✅ **Autenticación**: header x-api-key para POST y PATCH  
✅ **Trabajo Asíncrono**: POST /products/:id/reindex con respuesta 202 y simulación de 2-3s  
✅ **Entrega**: README, comando npm run dev, y tests comprehensivos  

## 📞 Contacto

Para preguntas o comentarios sobre este proyecto, por favor contacta a:

**Juan Fernando Álvarez Gallego**  
📧 alvarezjfernandog@gmail.com  
📱 +57 302 285 60 79
