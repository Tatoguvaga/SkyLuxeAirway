# SkyLuxe Airway

Juegos y herramientas para simulación aérea. La portada, MAYDAY, el cuestionario y las seis calculadoras funcionan como invitado. El botón **Guardar en mi perfil** ofrece registro o inicio de sesión sin salir de la actividad. El resultado pendiente se conserva mientras la página siga abierta.

## Instalación en Hostinger

1. Haz una copia de la web anterior. Selecciona PHP 8.2 o superior con PDO MySQL y sesiones. Activa HTTPS y la redirección a HTTPS antes de habilitar cuentas.
2. Crea una base MySQL vacía y un usuario exclusivo para la aplicación. En phpMyAdmin importa una sola vez `database/001_accounts.sql`. El usuario de ejecución necesita SELECT, INSERT, UPDATE y DELETE sobre esas cuatro tablas.
3. Copia **el contenido de public_html** a la raíz pública del dominio. Conserva la carpeta `private` como hermana de `public_html`, fuera de la raíz pública. No subas el repositorio completo a una carpeta pública. Si la ruta privada de tu alojamiento es distinta, ajusta la variable $file en api.php.
4. En el servidor copia `private/config.example.php` a `private/config.php`. Configura host, nombre de base, usuario, contraseña, URL HTTPS de la raíz sin barra final, remitente de correo autorizado, titular y correo de contacto. Limita la lectura al proceso de PHP y al propietario. No subas credenciales a GitHub.
5. Comprueba el envío con mail() del alojamiento. Verifica los enlaces de confirmación y recuperación con un buzón de prueba. Revisa las condiciones y la información de privacidad antes de abrir el registro. Configura enabled en true para probar en un entorno privado y después en producción. Si no hay configuración, las funciones públicas siguen disponibles.
6. Comprueba que `/api.php` devuelve JSON y nunca muestra código PHP. Excluye la API de cualquier caché del alojamiento. Usa la URL canónica del dominio también en los enlaces de correo.

## Pruebas

Ejecuta `php -l public_html/api.php` y `php -l private/config.example.php`. En una instalación de pruebas con una base aislada y correo de prueba, ejecuta `TEST_URL=https://tu-dominio-de-pruebas python3 tests/accounts.py`. Crea y borra dos cuentas temporales. Comprueba manualmente el correo, cambio de contraseña, caducidad de enlaces y guardado desde el navegador. Si se interrumpe la prueba, revisa las cuentas test_ en la base de pruebas.

## Alcance

- El historial de cada piloto contiene únicamente lo que decide guardar. La bitácora local de MAYDAY permanece independiente. No se importan automáticamente partidas anteriores.
- El usuario puede guardar al registrarse. La verificación de correo es opcional para el historial privado. Los enlaces duran 30 minutos. La sesión caduca tras una hora de inactividad o antes si lo determina el alojamiento.
- Los XP son personales y proceden del navegador. Se suman puntuaciones sobre 100 por partida, cuestionario y práctica. Los cálculos no generan XP. No hay clasificación competitiva, certificados, suscripciones ni administración de cursos en esta entrega.
- Las cuentas requieren PHP y MySQL. GitHub Pages y las vistas estáticas no ejecutan esta API.
