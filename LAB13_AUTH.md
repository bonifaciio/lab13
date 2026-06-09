# Laboratorio 13: autenticación con NextAuth.js

**Estudiante:** Bonifacio Zevillano Jaramillo  
**Correo:** Bonifacio.zevillano@tecsup.edu.pe  
**GitHub:** https://github.com/bonifaciio

Esta implementación está preparada para Next.js con App Router y NextAuth.js
v4. Usa memoria temporal: los usuarios, hashes e intentos fallidos desaparecen
cuando se reinicia el servidor.

## Paso 1: instalar dependencias

NextAuth ya debe estar instalado por el laboratorio. Agrega `bcrypt` y sus
tipos:

```bash
npm install bcrypt
npm install --save-dev @types/bcrypt
```

Si NextAuth todavía no figura en `package.json`:

```bash
npm install next-auth
```

## Paso 2: almacenamiento temporal

Crear `lib/auth-memory-store.ts`. Este archivo almacena usuarios en un `Map`,
cuenta los intentos fallidos y bloquea el correo durante 15 minutos después del
tercer fallo.

## Paso 3: configuración de NextAuth

Crear `lib/auth-options.ts` y modificar
`app/api/auth/[...nextauth]/route.ts`. La configuración conserva Google y
agrega GitHub y credenciales. La contraseña se valida con `bcrypt.compare`.
Las páginas protegidas que necesiten `authOptions` deben importarlo desde
`@/lib/auth-options`.

## Paso 4: API de registro

Crear `app/api/register/route.ts`. La ruta valida los datos, evita correos
duplicados y cifra la contraseña con `bcrypt.hash(password, 12)`.

## Paso 5: formulario de registro

Crear `app/register/page.tsx` y `app/auth.module.css`. Al completar el registro,
el formulario redirige a `/signIn`.

## Paso 6: página de inicio de sesión

Modificar o reemplazar `app/signIn/page.tsx`. Incluye el formulario de
credenciales y los botones para Google y GitHub. Todos los métodos redirigen a
`/dashboard` después de autenticar correctamente.

## Paso 7: variables de entorno

Copiar `.env.local.example` como `.env.local` y completar:

```dotenv
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GITHUB_CLIENT_ID=
GITHUB_CLIENT_SECRET=
NEXTAUTH_SECRET=
NEXTAUTH_URL=http://localhost:3000
```

Para generar un secreto local:

```bash
openssl rand -base64 32
```

No subir `.env.local` al repositorio.

## Paso 8: configurar GitHub OAuth

1. Abrir GitHub y entrar a **Settings > Developer settings > OAuth Apps**.
2. Seleccionar **New OAuth App**.
3. Usar `Laboratorio 13` como nombre.
4. Configurar **Homepage URL** como `http://localhost:3000`.
5. Configurar **Authorization callback URL** como
   `http://localhost:3000/api/auth/callback/github`.
6. Copiar el Client ID en `GITHUB_CLIENT_ID`.
7. Generar un Client Secret y copiarlo en `GITHUB_CLIENT_SECRET`.
8. Reiniciar el servidor después de modificar `.env.local`.

Para producción deben cambiarse la Homepage URL, el callback y `NEXTAUTH_URL`
por el dominio real.

## Paso 9: ejecutar y probar

```bash
npm run dev
```

Pruebas:

1. Abrir `http://localhost:3000/register` y registrar un usuario.
2. Iniciar sesión en `http://localhost:3000/signIn` con sus credenciales.
3. Cerrar sesión y escribir una contraseña incorrecta tres veces. El tercer
   intento debe bloquear ese correo durante 15 minutos.
4. Reiniciar el servidor para limpiar el almacenamiento temporal si se necesita
   repetir la prueba.
5. Probar los botones de Google y GitHub.
6. Confirmar la navegación autenticada a `/dashboard` y `/profile`.

## Archivos

Crear:

- `lib/auth-memory-store.ts`
- `lib/auth-options.ts`
- `app/api/register/route.ts`
- `app/register/page.tsx`
- `app/auth.module.css`
- `.env.local` a partir de `.env.local.example`

Modificar:

- `app/api/auth/[...nextauth]/route.ts`
- `app/signIn/page.tsx`

No se agrega base de datos, roles, panel de administración ni recuperación de
contraseña.

## Despliegue en GitHub y Vercel

### 1. Subir el proyecto a GitHub

Antes de subirlo, comprobar que `.env.local` esté incluido en `.gitignore`.
Las credenciales OAuth y `NEXTAUTH_SECRET` no deben publicarse.

Crear un repositorio vacío en la cuenta
https://github.com/bonifaciio, por ejemplo `lab13-nextauth`, y ejecutar desde
la raíz del proyecto:

```bash
git init
git add .
git commit -m "Implementar autenticacion con NextAuth"
git branch -M main
git remote add origin https://github.com/bonifaciio/lab13-nextauth.git
git push -u origin main
```

Si el proyecto ya tiene un repositorio Git configurado, solo se necesitan los
comandos `git add`, `git commit` y `git push`.

### 2. Importar el repositorio en Vercel

1. Ingresar a https://vercel.com y autenticarse con GitHub.
2. Seleccionar **Add New > Project**.
3. Buscar `bonifaciio/lab13-nextauth` y seleccionar **Import**.
4. Confirmar que el Framework Preset detectado sea **Next.js**.
5. Mantener los comandos de instalación y compilación detectados por Vercel.
6. Agregar las variables de entorno indicadas en la siguiente sección.
7. Seleccionar **Deploy**.

Los nuevos `push` a la rama `main` generarán despliegues de producción
automáticos.

### 3. Variables de entorno en Vercel

En **Project > Settings > Environment Variables**, agregar:

```dotenv
GOOGLE_CLIENT_ID=cliente_google_de_produccion
GOOGLE_CLIENT_SECRET=secreto_google_de_produccion
GITHUB_CLIENT_ID=cliente_github_de_produccion
GITHUB_CLIENT_SECRET=secreto_github_de_produccion
NEXTAUTH_SECRET=el_mismo_secreto_aleatorio_estable
NEXTAUTH_URL=https://lab13-nextauth.vercel.app
```

El dominio anterior es un ejemplo. Se debe usar la URL estable asignada al
proyecto, sin `/` al final. Configurar las seis variables para el entorno
**Production**.

`NEXTAUTH_SECRET` puede generarse localmente con:

```bash
openssl rand -base64 32
```

Después de crear o modificar variables en Vercel, ejecutar un nuevo despliegue
desde **Deployments > Redeploy** o enviar un nuevo commit. Los cambios en
variables no modifican despliegues anteriores.

### 4. Configurar NEXTAUTH_URL para producción

Después del primer despliegue, copiar el dominio estable mostrado por Vercel.
Por ejemplo:

```dotenv
NEXTAUTH_URL=https://lab13-nextauth.vercel.app
```

No usar `http://localhost:3000` ni una URL temporal de Preview como valor de
producción. Si posteriormente se configura un dominio propio, actualizar
`NEXTAUTH_URL` con ese dominio y actualizar también los callbacks OAuth.

NextAuth puede detectar Vercel mediante sus variables del sistema, pero en este
laboratorio se configura `NEXTAUTH_URL` explícitamente porque forma parte de
los requisitos.

### 5. Callbacks OAuth de producción

Reemplazar `lab13-nextauth.vercel.app` por el dominio real del proyecto.

En el cliente OAuth de Google Cloud, agregar en
**Authorized redirect URIs**:

```text
http://localhost:3000/api/auth/callback/google
https://lab13-nextauth.vercel.app/api/auth/callback/google
```

Google permite registrar ambos callbacks en el mismo cliente OAuth y exige que
la URL coincida exactamente, incluyendo `https`, dominio y ruta.

En la OAuth App de GitHub destinada a producción, configurar:

```text
Homepage URL:
https://lab13-nextauth.vercel.app

Authorization callback URL:
https://lab13-nextauth.vercel.app/api/auth/callback/github
```

Una OAuth App de GitHub admite una sola callback. Para mantener funcionando
localhost y producción al mismo tiempo, usar dos OAuth Apps:

- Desarrollo: callback
  `http://localhost:3000/api/auth/callback/github`.
- Producción: callback
  `https://lab13-nextauth.vercel.app/api/auth/callback/github`.

Las credenciales de la app de desarrollo van en `.env.local`; las credenciales
de la app de producción van en las variables de Vercel.

### Limitación del almacenamiento temporal

Vercel puede crear, suspender o reemplazar instancias de ejecución. Por ello,
los usuarios registrados y los intentos fallidos guardados en memoria pueden
desaparecer o no compartirse entre solicitudes atendidas por instancias
diferentes. El despliegue sirve para demostrar el laboratorio, pero este
almacenamiento temporal no debe considerarse persistente ni apto para una
aplicación real.
