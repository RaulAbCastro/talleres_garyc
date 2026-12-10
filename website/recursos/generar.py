"""Genera el catálogo estático para la vista previa de Quarto y GitHub Pages."""
import csv
import shutil
from html import escape
from pathlib import Path
from urllib.parse import urlsplit

FUENTE = Path(__file__).resolve().parent
DESTINO = FUENTE.parents[1] / "slides" / "recursos"

# El orden favorece los campos de consulta habitual. La vista completa usa los 13.
COLUMNAS = {
    "Title": "Recurso", "Type": "Tipo", "Level": "Nivel", "Sessions": "Sesiones",
    "Free": "Gratuito", "Topics": "Temas", "Author / Host": "Autor o anfitrión",
    "Year": "Año", "Language": "Idioma", "Link": "Enlace", "Notes": "Notas",
    "Checked": "Verificación en el CSV", "ID": "ID",
}
RESUMEN = {"Title", "Type", "Level", "Sessions", "Free"}


def enlace(url, texto):
    destino = urlsplit(url)
    if destino.scheme in {"https", "http"} and destino.netloc:
        return f'<a href="{escape(url, quote=True)}" target="_blank" rel="noopener">{texto}</a>'
    return texto


def fila(registro):
    celdas = []
    for columna in COLUMNAS:
        valor = registro[columna]
        contenido = escape(valor) if valor else '<span class="sin-dato" aria-label="Sin dato">—</span>'
        if columna == "Title":
            contenido = enlace(registro["Link"], contenido)
            autor = escape(registro["Author / Host"])
            if autor:
                contenido += f'<small class="autor">{autor}</small>'
        elif columna == "Link" and valor:
            contenido = enlace(valor, contenido)
        etiqueta = "th" if columna == "Title" else "td"
        atributo = ' scope="row"' if columna == "Title" else ""
        clase = "principal" if columna in RESUMEN else "adicional"
        celdas.append(f'<{etiqueta}{atributo} class="{clase}" data-valor="{escape(valor, quote=True)}">{contenido}</{etiqueta}>')
    return "<tr>" + "".join(celdas) + "</tr>"


def main():
    with (FUENTE / "recursos.csv").open(encoding="utf-8-sig", newline="") as archivo:
        lector = csv.DictReader(archivo, strict=True)
        if len(lector.fieldnames or []) != len(COLUMNAS) or set(lector.fieldnames) != set(COLUMNAS):
            raise ValueError("Las columnas de recursos.csv difieren de las del catálogo.")
        registros = list(lector)
    if any(None in r or None in r.values() for r in registros):
        raise ValueError("Una fila de recursos.csv tiene un número inesperado de campos.")

    encabezados = []
    for campo, nombre in COLUMNAS.items():
        clase = "principal" if campo in RESUMEN else "adicional"
        encabezados.append(f'<th scope="col" class="{clase}" data-campo="{campo}">{nombre}</th>')
    html = (FUENTE / "plantilla.html").read_text(encoding="utf-8")
    html = html.replace("{{total}}", str(len(registros))).replace("{{columnas}}", "".join(encabezados))
    html = html.replace("{{filas}}", "\n".join(map(fila, registros)))
    DESTINO.mkdir(parents=True, exist_ok=True)
    (DESTINO / "index.html").write_text(html, encoding="utf-8")
    for nombre in ("recursos.csv", "tabla.css", "tabla.js"):
        shutil.copyfile(FUENTE / nombre, DESTINO / nombre)


if __name__ == "__main__":
    main()
