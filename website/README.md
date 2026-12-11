# Menú de los talleres

El menú está en [index.html](index.html), con estilos en [styles.css](styles.css).
El enlace «temario» abre el [PDF del temario](../syllabus/Syllabus_v4.pdf).
El enlace «recursos por sesión» abre el catálogo filtrable. Para actualizarlo,
sustituye [recursos/recursos.csv](recursos/recursos.csv) conservando sus columnas y
ejecuta la compilación habitual. En la bienvenida y en las dos sesiones del Taller 1, el ícono de tabla en la parte superior de cada diapositiva abre el catálogo.
La bienvenida y las sesiones 1 y 2 del Taller 1 enlazan a sus diapositivas. Los demás temas
previstos se consultan en las listas desplegables.

## Vista previa

Desde la raíz del repositorio:

```bash
bash slides/publicar.sh
python3 -m http.server 8000 --bind 0.0.0.0 --directory slides/_site
```

En Codespaces, abre el puerto 8000 en **Ports**. La tarea **HTML: vista previa**
de VS Code también compila las presentaciones y sirve el menú.

## Añadir una presentación

Cuando una sesión esté lista, incluye sus archivos en el
[empaquetado de Pages](../slides/publicar.sh) y convierte su título en un enlace
relativo a `./taller-N/sesion-M/` dentro de `index.html`.
Comprueba en la vista previa que el enlace abra las diapositivas.
GitHub Actions publica el menú como [entrada de GitHub Pages](https://raulabcastro.github.io/talleres_garyc/)
al subir cambios a `main`.
