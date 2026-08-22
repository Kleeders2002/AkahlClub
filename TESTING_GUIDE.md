# 🧪 Testing Guide - CATÁLOGO (AKAHL Atelier)

Guía completa de pruebas para verificar que el módulo CATÁLOGO funciona correctamente.

---

## 📋 Requisitos Previos

1. **Servidor corriendo:** `npm start` o `node server/index.js`
2. **Base de datos conectada:** Verificar que `DATABASE_URL` está configurado
3. **Token de acceso:** Obtener token JWT del endpoint de PIN

---

## 🔐 PASO 1: Autenticación

### 1.1 Verificar PIN correcto

```bash
POST http://localhost:4000/api/catalogo/auth/verify-pin
Content-Type: application/json

{
  "pin": "1234"
}
```

**✅ Verificar:**
- Status: 200
- `success: true`
- `token` existe y es un string JWT
- `user.role` es ADMIN o el rol correspondiente
- `user.permissions` incluye ["read", "write", "delete"]

**Guarda el token para las siguientes pruebas:**
```
TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

---

### 1.2 Verificar PIN incorrecto

```bash
POST http://localhost:4000/api/catalogo/auth/verify-pin
Content-Type: application/json

{
  "pin": "0000"
}
```

**✅ Verificar:**
- Status: 401
- `success: false`
- `message: "PIN inválido"`

---

### 1.3 Verificar formato inválido

```bash
POST http://localhost:4000/api/catalogo/auth/verify-pin
Content-Type: application/json

{
  "pin": "12"
}
```

**✅ Verificar:**
- Status: 400
- `message: "PIN debe tener exactamente 4 dígitos"`

---

## 🏷️ PASO 2: Marcas

### 2.1 GET - Obtener todas las marcas

```bash
GET http://localhost:4000/api/catalogo/marcas
Authorization: Bearer {TOKEN}
```

**✅ Verificar:**
- Status: 200
- `success: true`
- `data` es un array
- `count` coincide con `data.length`
- Cada marca tiene: `id_marca`, `nombre`, `createdAt`, `updatedAt`, `_count.colecciones`

---

### 2.2 GET - Obtener marca por ID

```bash
GET http://localhost:4000/api/catalogo/marcas/1
Authorization: Bearer {TOKEN}
```

**✅ Verificar:**
- Status: 200
- `data.id_marca` es 1
- `data.colecciones` es un array
- `_count.colecciones` coincide con longitud de `colecciones`

**Probar con ID inexistente:**
```bash
GET http://localhost:4000/api/catalogo/marcas/9999
```
**✅ Verificar:** Status: 404, `message: "Marca not found"`

---

### 2.3 POST - Crear marca

```bash
POST http://localhost:4000/api/catalogo/marcas
Authorization: Bearer {TOKEN_ADMIN}
Content-Type: application/json

{
  "nombre": "TEST BRAND"
}
```

**✅ Verificar:**
- Status: 201
- `success: true`
- `data.nombre` es "TEST BRAND"
- `data.id_marca` es un número nuevo
- `createdAt` y `updatedAt` existen

**Guardar ID para pruebas posteriores:**
```
MARCA_ID = {response.data.id_marca}
```

---

### 2.4 POST - Crear marca duplicada (debe fallar)

```bash
POST http://localhost:4000/api/catalogo/marcas
Authorization: Bearer {TOKEN_ADMIN}
Content-Type: application/json

{
  "nombre": "TEST BRAND"
}
```

**✅ Verificar:**
- Status: 400
- `success: false`
- `message: "A marca with this name already exists"`

---

### 2.5 PUT - Actualizar marca

```bash
PUT http://localhost:4000/api/catalogo/marcas/{MARCA_ID}
Authorization: Bearer {TOKEN_ADMIN}
Content-Type: application/json

{
  "nombre": "TEST BRAND UPDATED"
}
```

**✅ Verificar:**
- Status: 200
- `data.nombre` es "TEST BRAND UPDATED"
- `updatedAt` cambió

---

### 2.6 DELETE - Eliminar marca (sin colecciones)

```bash
DELETE http://localhost:4000/api/catalogo/marcas/{MARCA_ID}
Authorization: Bearer {TOKEN_ADMIN}
```

**✅ Verificar:**
- Status: 200
- `message: "Marca deleted successfully"`

---

### 2.7 DELETE - Eliminar marca con colecciones (debe fallar)

Primero crea una colección (ver paso 3), luego intenta eliminar la marca:

```bash
DELETE http://localhost:4000/api/catalogo/marcas/1
Authorization: Bearer {TOKEN_ADMIN}
```

**✅ Verificar:**
- Status: 400
- `message: "Cannot delete marca with existing colecciones"`

---

## 📚 PASO 3: Colecciones

### 3.1 GET - Obtener todas las colecciones

```bash
GET http://localhost:4000/api/catalogo/colecciones
Authorization: Bearer {TOKEN}
```

**✅ Verificar:**
- Status: 200
- `data` es un array
- Cada colección tiene: `id_coleccion`, `nombre`, `descuento_default`, `marca`, `_count.telas`
- `marca.nombre` existe

---

### 3.2 GET - Obtener colecciones de una marca

```bash
GET http://localhost:4000/api/catalogo/colecciones/marcas/1/colecciones
Authorization: Bearer {TOKEN}
```

**✅ Verificar:**
- Status: 200
- `marca` indica el nombre de la marca
- Todas las colecciones pertenecen a esa marca

---

### 3.3 GET - Obtener colección por ID

```bash
GET http://localhost:4000/api/catalogo/colecciones/1
Authorization: Bearer {TOKEN}
```

**✅ Verificar:**
- Status: 200
- `data.id_coleccion` es 1
- `data.telass` es un array
- `data.marca` tiene información completa

---

### 3.4 POST - Crear colección

```bash
POST http://localhost:4000/api/catalogo/colecciones/marcas/1/colecciones
Authorization: Bearer {TOKEN_ADMIN}
Content-Type: application/json

{
  "nombre": "TEST COLLECTION",
  "descuento_default": 0.35
}
```

**✅ Verificar:**
- Status: 201
- `data.nombre` es "TEST COLLECTION" (mayúsculas)
- `data.id_marca` es 1
- `data.descuento_default` es 0.35

**Guardar ID:**
```
COLECCION_ID = {response.data.id_coleccion}
```

---

### 3.5 POST - Crear colección con marca inexistente (debe fallar)

```bash
POST http://localhost:4000/api/catalogo/colecciones/marcas/9999/colecciones
Authorization: Bearer {TOKEN_ADMIN}
Content-Type: application/json

{
  "nombre": "TEST",
  "descuento_default": 0.35
}
```

**✅ Verificar:**
- Status: 404
- `message: "Marca not found"`

---

### 3.6 PUT - Actualizar colección

```bash
PUT http://localhost:4000/api/catalogo/colecciones/{COLECCION_ID}
Authorization: Bearer {TOKEN_ADMIN}
Content-Type: application/json

{
  "nombre": "TEST COLLECTION UPDATED",
  "descuento_default": 0.40
}
```

**✅ Verificar:**
- Status: 200
- `data.nombre` es "TEST COLLECTION UPDATED"
- `data.descuento_default` es 0.40

---

### 3.7 DELETE - Eliminar colección (sin telas)

```bash
DELETE http://localhost:4000/api/catalogo/colecciones/{COLECCION_ID}
Authorization: Bearer {TOKEN_ADMIN}
```

**✅ Verificar:**
- Status: 200
- `message: "Coleccion deleted successfully"`

---

### 3.8 DELETE - Eliminar colección con telas (debe fallar)

Intenta eliminar una colección que tenga telas:

```bash
DELETE http://localhost:4000/api/catalogo/colecciones/1
Authorization: Bearer {TOKEN_ADMIN}
```

**✅ Verificar:**
- Status: 400
- `message: "Cannot delete coleccion with existing telas"`

---

## 🧵 PASO 4: Telas

### 4.1 GET - Obtener todas las telas

```bash
GET http://localhost:4000/api/catalogo/fabrics
Authorization: Bearer {TOKEN}
```

**✅ Verificar:**
- Status: 200
- `data` es un array
- Cada tela tiene: `id_tela`, `codigo`, `precio_por_yarda`, `descuento`, `precio_neto`, `coleccion`
- `precio_neto` = `precio_por_yarda` * (1 - `descuento`)
- `coleccion.marca.nombre` existe

---

### 4.2 GET - Buscar tela por código

```bash
GET http://localhost:4000/api/catalogo/fabrics/code/1425000
Authorization: Bearer {TOKEN}
```

**✅ Verificar:**
- Status: 200
- `data.codigo` es "1425000"

**Probar código inexistente:**
```bash
GET http://localhost:4000/api/catalogo/fabrics/code/CODIGO999
```
**✅ Verificar:** Status: 404

---

### 4.3 GET - Buscar telas por texto

```bash
GET http://localhost:4000/api/catalogo/fabrics/search?q=SUPERNOVA
Authorization: Bearer {TOKEN}
```

**✅ Verificar:**
- Status: 200
- Resultados incluyen "SUPERNOVA" en `coleccion_nombre`

**Probar búsqueda vacía:**
```bash
GET http://localhost:4000/api/catalogo/fabrics/search
```
**✅ Verificar:** Retorna todas las telas (como GET /fabrics)

---

### 4.4 POST - Crear UNA tela

```bash
POST http://localhost:4000/api/catalogo/fabrics
Authorization: Bearer {TOKEN_ADMIN}
Content-Type: application/json

{
  "id_coleccion": 1,
  "codigo": "TEST001",
  "precio_por_yarda": 100,
  "descuento": 0.30
}
```

**✅ Verificar:**
- Status: 201
- `data.codigo` es "TEST001" (mayúsculas)
- `data.precio_neto` es 70 (100 * 0.7)

---

### 4.5 POST - Crear MÚLTIPLES telas (BATCH)

```bash
POST http://localhost:4000/api/catalogo/fabrics/batch
Authorization: Bearer {TOKEN_ADMIN}
Content-Type: application/json

{
  "id_coleccion": 1,
  "codigos": ["BATCH001", "BATCH002", "BATCH003", "BATCH004", "BATCH005"],
  "precio_por_yarda": 120,
  "descuento": 0.25
}
```

**✅ Verificar:**
- Status: 201 o 207
- `success: true`
- `created` es 5
- `total` es 5
- `data.length` es 5
- `errors` está vacío
- Todos los `precio_neto` son 90 (120 * 0.75)

**Guardar IDs:**
```
TELA_IDS = [response.data[0].id_tela, response.data[1].id_tela, ...]
```

---

### 4.6 POST - Crear telas con códigos duplicados (debe dar errores)

```bash
POST http://localhost:4000/api/catalogo/fabrics/batch
Authorization: Bearer {TOKEN_ADMIN}
Content-Type: application/json

{
  "id_coleccion": 1,
  "codigos": ["BATCH001", "DUPLICATE001"],
  "precio_por_yarda": 120,
  "descuento": 0.25
}
```

**✅ Verificar:**
- Status: 207 (multi-status)
- `created` es 1 (solo el nuevo)
- `errors` tiene 1 elemento
- `errors[0].codigo` es "BATCH001"
- `errors[0].message` menciona que ya existe

---

### 4.7 POST - Crear telas con colección inexistente (debe fallar)

```bash
POST http://localhost:4000/api/catalogo/fabrics/batch
Authorization: Bearer {TOKEN_ADMIN}
Content-Type: application/json

{
  "id_coleccion": 9999,
  "codigos": ["TEST999"],
  "precio_por_yarda": 100,
  "descuento": 0.30
}
```

**✅ Verificar:**
- Status: 400
- `message: "Collection not found"`

---

### 4.8 PUT - Actualizar UNA tela

```bash
PUT http://localhost:4000/api/catalogo/fabrics/{TELA_IDS[0]}
Authorization: Bearer {TOKEN_ADMIN}
Content-Type: application/json

{
  "precio_por_yarda": 150,
  "descuento": 0.35
}
```

**✅ Verificar:**
- Status: 200
- `data.precio_por_yarda` es 150
- `data.precio_neto` es 97.5 (150 * 0.65)

---

### 4.9 PUT - Actualizar MÚLTIPLES telas (BATCH)

```bash
PUT http://localhost:4000/api/catalogo/fabrics/batch
Authorization: Bearer {TOKEN_ADMIN}
Content-Type: application/json

{
  "ids": [{TELA_IDS[0]}, {TELA_IDS[1]}, {TELA_IDS[2]}],
  "precio_por_yarda": 200,
  "descuento": 0.20
}
```

**✅ Verificar:**
- Status: 200
- `success: true`
- `updated` es 3
- `data.length` es 3
- Todos los `precio_neto` son 160 (200 * 0.8)

---

### 4.10 PUT - Actualizar telas con IDs inexistentes (parcial)

```bash
PUT http://localhost:4000/api/catalogo/fabrics/batch
Authorization: Bearer {TOKEN_ADMIN}
Content-Type: application/json

{
  "ids": [{TELA_IDS[0]}, 99999, 88888],
  "precio_por_yarda": 250
}
```

**✅ Verificar:**
- `updated` es 1
- `errors.length` es 2
- `errors` contiene los IDs inexistentes

---

### 4.11 DELETE - Eliminar UNA tela

```bash
DELETE http://localhost:4000/api/catalogo/fabrics/{TELA_IDS[3]}
Authorization: Bearer {TOKEN_ADMIN}
```

**✅ Verificar:**
- Status: 200
- `message: "Fabric deleted successfully"`

---

### 4.12 DELETE - Eliminar MÚLTIPLES telas (BATCH)

```bash
DELETE http://localhost:4000/api/catalogo/fabrics/batch
Authorization: Bearer {TOKEN_ADMIN}
Content-Type: application/json

{
  "ids": [{TELA_IDS[1]}, {TELA_IDS[2]}, {TELA_IDS[4]}]
}
```

**✅ Verificar:**
- Status: 200
- `success: true`
- `deleted` es 3
- `data` contiene los IDs y códigos eliminados
- `errors` está vacío

---

### 4.13 DELETE - Eliminar tela inexistente

```bash
DELETE http://localhost:4000/api/catalogo/fabrics/99999
Authorization: Bearer {TOKEN_ADMIN}
```

**✅ Verificar:**
- Status: 404
- `message: "Fabric not found"`

---

## ✖️ PASO 5: Multiplicadores

### 5.1 GET - Obtener todos los multiplicadores

```bash
GET http://localhost:4000/api/catalogo/multiplicadores
Authorization: Bearer {TOKEN}
```

**✅ Verificar:**
- Status: 200
- `success: true`
- `data` es un array de 5 elementos
- Cada elemento tiene:
  - ✅ `id`, `nombre`
  - ✅ `yardas_requeridas`, `costo_manufactura`, `costo_envio`, `costo_forro`, `markup`
  - ❌ NO tiene `codigo`
  - ❌ NO tiene `createdAt`
  - ❌ NO tiene `updatedAt`

---

### 5.2 POST - Actualizar UNO multiplicador

```bash
POST http://localhost:4000/api/catalogo/multiplicadores
Authorization: Bearer {TOKEN_ADMIN}
Content-Type: application/json

{
  "multiplicadores": [
    {
      "id_tipo_prenda": 1,
      "costo_manufactura": 160
    }
  ]
}
```

**✅ Verificar:**
- Status: 200
- `updated` es 1
- `data[0].costo_manufactura` es 160
- Otros valores se mantienen igual

---

### 5.3 POST - Actualizar MÚLTIPLES multiplicadores

```bash
POST http://localhost:4000/api/catalogo/multiplicadores
Authorization: Bearer {TOKEN_ADMIN}
Content-Type: application/json

{
  "multiplicadores": [
    {
      "id_tipo_prenda": 1,
      "yardas_requeridas": 2.8,
      "costo_manufactura": 170,
      "markup": 3.2
    },
    {
      "id_tipo_prenda": 2,
      "costo_envio": 160
    },
    {
      "id_tipo_prenda": 3,
      "costo_forro": 25
    }
  ]
}
```

**✅ Verificar:**
- Status: 200
- `updated` es 3
- `data.length` es 3
- Solo se actualizaron los campos enviados
- Valores no enviados se mantuvieron igual

---

### 5.4 POST - Actualizar con ID inexistente (debe dar error)

```bash
POST http://localhost:4000/api/catalogo/multiplicadores
Authorization: Bearer {TOKEN_ADMIN}
Content-Type: application/json

{
  "multiplicadores": [
    {
      "id_tipo_prenda": 9999,
      "costo_manufactura": 200
    }
  ]
}
```

**✅ Verificar:**
- Status: 200 (pero con errores)
- `updated` es 0
- `errors.length` es 1
- `errors[0].message` es "Tipo de prenda not found"

---

### 5.5 POST - Array vacío (debe fallar)

```bash
POST http://localhost:4000/api/catalogo/multiplicadores
Authorization: Bearer {TOKEN_ADMIN}
Content-Type: application/json

{
  "multiplicadores": []
}
```

**✅ Verificar:**
- Status: 400
- `message: "multiplicadores array cannot be empty"`

---

### 5.6 POST - Sin campo multiplicadores (debe fallar)

```bash
POST http://localhost:4000/api/catalogo/multiplicadores
Authorization: Bearer {TOKEN_ADMIN}
Content-Type: application/json

{}
```

**✅ Verificar:**
- Status: 400
- `message: "multiplicadores must be an array"`

---

## 💰 PASO 6: Precios

### 6.1 GET - Obtener configuración de precios

```bash
GET http://localhost:4000/api/catalogo/pricing/config
Authorization: Bearer {TOKEN}
```

**✅ Verificar:**
- Status: 200
- `data.tipos_prenda` es un array
- Incluye `codigo` (a diferencia de multiplicadores)

---

### 6.2 POST - Calcular precio por código de tela

```bash
POST http://localhost:4000/api/catalogo/pricing/calculate
Authorization: Bearer {TOKEN}
Content-Type: application/json

{
  "tipo_prenda_codigo": "jacket",
  "codigo_tela": "1425000"
}
```

**✅ Verificar:**
- Status: 200
- `data.precio_final` existe
- `data.tela.codigo_completo` incluye marca, colección y código
- `data.desglose` tiene todos los valores
- Fórmula: `precio_final` = (`costo_tela` + `gastos_fijos`) * `markup`

---

### 6.3 POST - Calcular precio por ID de tela

```bash
POST http://localhost:4000/api/catalogo/pricing/calculate
Authorization: Bearer {TOKEN}
Content-Type: application/json

{
  "tipo_prenda_codigo": "jacket",
  "id_tela": 1
}
```

**✅ Verificar:**
- Status: 200
- Mismo resultado que por código

---

### 6.4 POST - Calcular precio con tipo inexistente (debe fallar)

```bash
POST http://localhost:4000/api/catalogo/pricing/calculate
Authorization: Bearer {TOKEN}
Content-Type: application/json

{
  "tipo_prenda_codigo": "tipo_inexistente",
  "codigo_tela": "1425000"
}
```

**✅ Verificar:**
- Status: 400
- `message: "Tipo de prenda no encontrado"`

---

### 6.5 POST - Calcular TODOS los precios

```bash
POST http://localhost:4000/api/catalogo/pricing/calculate-all
Authorization: Bearer {TOKEN}
Content-Type: application/json

{
  "codigo_tela": "1425000"
}
```

**✅ Verificar:**
- Status: 200
- `data.precios` es un array de 5 elementos (uno por tipo de prenda)
- Cada elemento tiene `tipo_prenda`, `codigo`, `precio_final`, `desglose`

---

## 🔒 PASO 7: Seguridad

### 7.1 Acceder sin token (debe fallar)

```bash
GET http://localhost:4000/api/catalogo/marcas
```

**✅ Verificar:**
- Status: 401
- `message: "No token proporcionado"`

---

### 7.2 Acceder con token inválido (debe fallar)

```bash
GET http://localhost:4000/api/catalogo/marcas
Authorization: Bearer invalid_token_12345
```

**✅ Verificar:**
- Status: 401
- `message: "Token inválido o expirado"`

---

### 7.3 Acceder a endpoint Admin sin permisos (debe fallar)

```bash
POST http://localhost:4000/api/catalogo/marcas
Authorization: Bearer {TOKEN_NO_ADMIN}
Content-Type: application/json

{
  "nombre": "SHOULD FAIL"
}
```

**✅ Verificar:**
- Status: 403
- O el middleware bloquea correctamente

---

## 📋 Checklist Final

Antes de considerar que la app funciona, verifica:

- [ ] Todos los endpoints GET retornan datos correctamente
- [ ] Todos los endpoints POST/PUT/DELETE requieren token de Admin
- [ ] Las restricciones de eliminación funcionan (Marca→Colección→Tela)
- [ ] Las operaciones batch manejan errores parcialmente correctamente
- [ ] Los cálculos de precio son correctos
- [ ] Los códigos se guardan en mayúsculas
- [ ] Los descuentos usan formato decimal (0.35, no 35)
- [ ] Los precios netos se calculan automáticamente
- [ ] Los multiplicadores NO incluyen codigo, createdAt, updatedAt
- [ ] Los tokens expirados o inválidos son rechazados

---

## 🚀 Orden Recomendado de Pruebas

1. **Autenticación** (obtener token)
2. **GET endpoints** (lectura, sin riesgos)
3. **POST endpoints** (creación)
4. **PUT endpoints** (actualización)
5. **DELETE endpoints** (eliminación)
6. **Operaciones batch** (masivas)
7. **Seguridad** (tokens y permisos)
8. **Edge cases** (errores y validaciones)

---

## 💡 Tips para Testing

- **Usa Postman, Insomnia, o Thunder Client** para facilitar las pruebas
- **Guarda los IDs** creados durante las pruebas para usarlos en pruebas posteriores
- **Prueba en orden:** No pruebes eliminar antes de crear
- **Verifica los cálculos:** Los precios netos y finales deben ser correctos
- **Revisa los errores:** Los mensajes de error deben ser claros
- **Limpieza:** Elimina los datos de prueba al terminar (opcional si es BD de desarrollo)
