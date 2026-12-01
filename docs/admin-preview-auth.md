# Admin y preview de Vercel (Supabase Auth)

El editor `/admin` y la previsualización `/?preview=true` usan una sesión de Supabase Auth. El parámetro `preview=true` **no** desbloquea nada por sí solo.

## Preparación

1. En **el proyecto Supabase que ya utiliza el calendario**, ve a **Authentication > Users**, crea o invita a tu usuario y establece una contraseña segura. Confirma su correo si la configuración lo exige.
2. Copia el **UUID** del usuario, no su correo.
3. En **Vercel > Project > Settings > Environment Variables**, comprueba que ya existen:
   - `NEXT_PUBLIC_SUPABASE_URL` (URL del proyecto)
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (clave publicable)
   - `SUPABASE_SECRET_KEY` (clave secreta **solo del servidor**, no `NEXT_PUBLIC_`)
4. Añade `ADMIN_USER_ID` = UUID del usuario de Auth. Configúrala en **Production** y, si usas despliegues de prueba, también en **Preview**.
5. Redepliega la aplicación para aplicar la variable.
6. Abre `/admin/login`, inicia sesión y accede al editor `/admin`.
7. Desde el botón **Ver calendario** se abre `/?preview=true`. La sesión autoriza las 24 puertas y fotografías sin cambiar las fechas públicas.

## Notas de seguridad

- El único administrador autorizado es el usuario con UID exactamente igual a `ADMIN_USER_ID`.
- El editor, la subida de imágenes y el listado de progreso exigen identidad de administrador en producción.
- El modo preview usa exactamente la misma comprobación del servidor tanto para las sorpresas como para las fotografías privadas.
- El calendario público mantiene su desbloqueo por fecha de Madrid. `/api/progress` continúa rechazando cambios sobre días futuros incluso en preview.
- El modo local `npm run dev` en localhost conserva el acceso sin contraseña.
- El repositorio está marcado como **público**. Hazlo privado antes de subir cartas o fotografías íntimas. Ocultar las puertas en la web no protege archivos de un repositorio público.
- Si el usuario no puede acceder, comprueba el UUID exacto y que el proyecto de Auth es el mismo que usa el calendario; iniciar sesión como otro usuario no basta.
- Las sesiones dependen del navegador. Evita compartir capturas que muestren tokens o cookies.
- No guardes variables secretas en el repositorio.

## Validación antes de fusionar

1. Ejecuta `npm ci`, `npm run build` en local con las variables de entorno configuradas.
2. En un navegador privado: `/?preview=true` debe mantener días futuros bloqueados.
3. Sin sesión: `/api/local-admin` debe rechazar con 403.
4. Con sesión de un usuario distinto: el editor debe seguir denegado.
5. Con el administrador autenticado: `/admin` debe permitir guardar una sorpresa y subir una foto.
6. Con sesión de administrador: `/?preview=true` y `/api/private-photo/24?preview=true` deben funcionar si hay foto para ese día.
7. Tras cerrar sesión, el preview debe dejar de funcionar.
