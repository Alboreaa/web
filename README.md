# ALBOR — portfolio estático

Sitio 100 % estático: solo HTML, CSS y JavaScript que se ejecutan en el navegador.
No hay servidor propio, ni base de datos, ni cuentas, ni cookies, ni estadísticas.

## Estructura
```
index.html  work.html  about.html  contact.html  privacy.html   ← las 5 páginas
css/style.css          ← TODO el diseño (con secciones comentadas)
js/i18n.js             ← idiomas EN / DE / ES / PL y selector de idioma
js/site.js             ← menú, aro de carga, vuelta al Home por inactividad, giro del botón
js/home.js             ← solo el Home: logo animado, reloj, saludo, "Wow, estás en…" y terminal
js/effects.js          ← solo el Home: red de puntos animada, cursor decorativo e iconos magnéticos
js/lang/*.json         ← los textos de cada idioma
js/tz-country.json     ← zona horaria → país (para el "Wow…", sin servicios externos)
img/  docs/            ← imágenes, iconos de redes y los 3 PDFs de casos de estudio
```

## Probarlo en tu PC (opcional)
Dentro de la carpeta: `python3 -m http.server 8000` y abre http://localhost:8000
(Hace falta un servidor aunque sea mínimo, porque los idiomas se cargan con `fetch`; abrir el archivo con doble clic no sirve.)

## Publicarlo
Es solo copiar archivos; no hay nada que instalar ni reiniciar.
* **Hosting normal (por ejemplo IONOS):** sube TODO el contenido de esta carpeta a la carpeta pública (`/` o `htdocs`) por SFTP o el gestor de archivos. Activa el certificado SSL (HTTPS) en el panel.
* **Tu propio servidor con Nginx:** copia la carpeta a `/var/www/mipagina` y usa:
```nginx
server {
    listen 80;
    server_name tu-dominio.de;
    root /var/www/mipagina;
    index index.html;
    location / { try_files $uri $uri/ =404; }
}
```
y luego `sudo nginx -t && sudo systemctl reload nginx` (+ `sudo certbot --nginx` para HTTPS).

## Antes de hacerlo público
1. `privacy.html`: cambia `[your full name]` por tu nombre y `[hosting provider: name and address]` por tu proveedor.
2. Si cambias algún `.css`/`.js`/`.json`, sube el número `?v=1` de los enlaces (o el `VERSION` de `js/i18n.js`) para que los navegadores no usen copias viejas.
3. Los iconos de redes son de Font Awesome Free (licencia CC BY 4.0, https://fontawesome.com/license/free).
