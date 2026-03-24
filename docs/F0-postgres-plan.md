# Fase 0 - Diseno objetivo (PostgreSQL only)

## 1) Alcance cerrado para esta fase

- Base de datos oficial: PostgreSQL (sin H2).
- Objetivo de F0: cerrar diseno tecnico para ejecutar F1 sin retrabajo.
- Se mantiene la app actual funcionando mientras se prepara la migracion.

## 2) Modelo de dominio objetivo: Employee

Entidad propuesta para F1:

- `id` (UUID, PK)
- `employeeCode` (String, unico, no nulo) - codigo visible de empleado
- `firstName` (String, no nulo)
- `lastName` (String, no nulo)
- `email` (String, unico, no nulo)
- `phone` (String, nullable)
- `department` (String, no nulo)
- `position` (String, no nulo)
- `salary` (Decimal, no nulo, >= 0)
- `hireDate` (Date, no nulo)
- `active` (boolean, no nulo, default true)
- `createdAt` (timestamp, no nulo)
- `updatedAt` (timestamp, no nulo)

Reglas minimas:

- Unicidad en `employee_code` y `email`.
- Validacion de email con formato basico.
- `salary` no puede ser negativo.

## 3) API REST objetivo

Base path: `/api/employees`

- `GET /api/employees`
  - Lista empleados (activos e inactivos).
  - 200 OK
- `GET /api/employees/{id}`
  - Retorna un empleado por UUID.
  - 200 OK / 404 Not Found
- `POST /api/employees`
  - Crea empleado.
  - 201 Created / 400 Bad Request / 409 Conflict (email o employeeCode repetido)
- `PUT /api/employees/{id}`
  - Actualiza empleado completo.
  - 200 OK / 400 / 404 / 409
- `PATCH /api/employees/{id}/status`
  - Activa o desactiva empleado.
  - 200 OK / 404
- `DELETE /api/employees/{id}`
  - Borrado logico (`active=false`).
  - 204 No Content / 404

Formato de error estandar:

```json
{
  "timestamp": "2026-03-23T10:15:30Z",
  "status": 409,
  "error": "Conflict",
  "message": "Email already exists",
  "path": "/api/employees"
}
```

## 4) Configuracion objetivo Spring + PostgreSQL

Variables de entorno propuestas para Ubuntu/Docker:

- `DB_HOST` (default `localhost`)
- `DB_PORT` (default `5432`)
- `DB_NAME` (default `employee_db`)
- `DB_USER` (default `employee_user`)
- `DB_PASSWORD` (default `employee_pass`)
- `SERVER_PORT` (default `8080`)

Configuracion esperada en `application.yaml` (a aplicar en F1):

```yaml
server:
  port: ${SERVER_PORT:8080}

spring:
  datasource:
    url: jdbc:postgresql://${DB_HOST:localhost}:${DB_PORT:5432}/${DB_NAME:employee_db}
    username: ${DB_USER:employee_user}
    password: ${DB_PASSWORD:employee_pass}
  jpa:
    hibernate:
      ddl-auto: validate
    open-in-view: false
    properties:
      hibernate:
        format_sql: true
  flyway:
    enabled: true

app:
  identifier: Employee Manager
```

## 5) Estructura de paquetes recomendada

Dentro de `co.edu.uptc.employee_service`:

- `controllers`
- `dtos.request`
- `dtos.response`
- `entities`
- `repositories`
- `services`
- `mappers`
- `exceptions`
- `config`

Nota: `models` y `utilities/JsonUtil` se deprecara al finalizar F1.

## 6) Criterios de aceptacion F0

- Modelo de datos definido con restricciones claras.
- Contrato API definido con codigos HTTP y errores.
- Config PostgreSQL definida por variables de entorno.
- Estructura de proyecto objetivo aprobada.

## 7) Decisiones cerradas

- Solo PostgreSQL.
- Persistencia relacional con JPA + migraciones Flyway.
- Borrado logico con campo `active`.
- CRUD completo + cambio de estado.

## 8) Pendientes para confirmar antes de F1

1. Nombre final de atributos en espanol o ingles (recomendado ingles tecnico).
2. Moneda del salario (solo valor numerico o valor + currency).
3. Si `employeeCode` se envia desde frontend o se autogenera en backend.

