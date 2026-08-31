# Demo de notificaciones Web Push

Proyecto local con Node.js + Express + SQLite en `backend/` y Angular 18.2.14 + `@angular/service-worker` en `frontend/`. Usa Web Push API estándar, sin Firebase. SQLite es la base elegida para probar sin servicios externos.

## Requisitos

- Node.js 20 o superior
- Un navegador con Web Push (Chrome, Edge o Firefox)
- HTTPS en producción. `localhost` es un origen seguro para desarrollo.

## 1. Generar VAPID keys

Las claves VAPID identifican al servidor ante el proveedor de push. La pública viaja al navegador; la privada solo queda en el backend.

```powershell
cd backend
npm install
npm run generate-vapid
Copy-Item .env.example .env
```

Copia las dos claves impresas en `backend/.env`. Configura también `VAPID_SUBJECT`, por ejemplo `mailto:tu@email.com`. No publiques la clave privada.

Copia la `VAPID_PUBLIC_KEY` en `frontend/src/app/notification.service.ts`, reemplazando `REPLACE_WITH_VAPID_PUBLIC_KEY`.

## 2. Ejecutar backend

```powershell
cd backend
npm run dev
```

La API queda en `http://localhost:3000`. `GET /api/health` sirve para verificarla.

## 3. Buildear y servir Angular

El service worker no se registra en `ng serve` porque la app solo lo habilita en producción. Sirve el build generado con un servidor estático:

```powershell
cd frontend
npm install
npm run build:prod
npx http-server dist/web-push-frontend/browser -p 4200
```

Abre `http://localhost:4200`.

## 4. Probar el flujo

1. Pulsa **Activar notificaciones** y acepta el permiso.
2. El navegador crea una suscripción con `endpoint`, `keys.p256dh` y `keys.auth`; el frontend la envía a `POST /api/subscribe` con el usuario demo `demo-user-1`.
3. Desde otra terminal dispara un mensaje:

```powershell
Invoke-RestMethod http://localhost:3000/api/notify -Method Post -ContentType 'application/json' -Body '{"userId":"demo-user-1","title":"Prueba Web Push","body":"Mensaje recibido","url":"/"}'
```

4. Cierra la pestaña o el navegador y vuelve a ejecutar el comando. El proveedor de push y el service worker entregan la notificación fuera de la página abierta.
5. Un click en la notificación navega a la URL incluida en `data.url`.
6. **Desactivar notificaciones** borra el registro del backend y cancela la suscripción local.

## API

- `POST /api/subscribe`: `{ userId, subscription }`
- `DELETE /api/subscribe`: `{ userId, endpoint }`
- `POST /api/notify`: `{ userId, title, body, url }`

La tabla SQLite contiene `userId`, `endpoint`, `p256dh`, `auth` y `createdAt`. Cuando el proveedor responde `404` o `410 Gone`, el backend elimina automáticamente el endpoint obsoleto.

## Qué hacen VAPID y el cifrado

`SwPush.requestSubscription()` obtiene del navegador una clave pública de aplicación (VAPID) y una suscripción con claves de cifrado. `web-push` usa `p256dh` y `auth` para cifrar el contenido de cada mensaje para ese navegador; usa la clave privada VAPID para firmar la solicitud enviada al servicio push. El servidor nunca necesita descifrar el mensaje y la clave privada no debe llegar al frontend.

## Limitaciones de esta demo

El `userId` está fijado a `demo-user-1` solo para simplificar la prueba. En una aplicación real debe salir de una sesión autenticada y el endpoint debe validar autorización. También conviene agregar rate limiting, validación de URL, logs y un proveedor de SQLite administrado o Postgres al desplegar.
