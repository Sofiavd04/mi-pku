# Mi PKU

App web instalable para registrar la proteína diaria con fenilcetonuria (PKU). Está en español y funciona sin conexión. Los datos se guardan solo en el dispositivo de cada persona.

**Versión de prueba.** No es un producto sanitario ni sustituye al equipo médico. El límite diario lo fija la pauta de cada paciente, y el texto informativo está pendiente de revisión profesional.

## Abrirla en local

    python3 -m http.server 8123

Después, abre http://localhost:8123. No hay que compilar nada.

## Archivos

| Archivo | Contenido |
| --- | --- |
| `calc.js` | Cálculos de proteína, semanas y límites |
| `data.js` | Alimentos, generado con `herramientas/alimentos.py` |
| `importar.js` | Lectura de listas de alimentos en PDF o texto |
| `pdf/` | PDF.js 6.5.438 de Mozilla, sin modificar, con licencia Apache 2.0 |
| `app.js` | Pantallas, comidas guardadas y almacenamiento |
| `sw.js` | Uso sin conexión. Cambia el nombre de la caché en cada versión |

Pruebas: `node pruebas/calculos.js` y, con Playwright y el servidor local en marcha, `node pruebas/interfaz.js` y `node pruebas/importar.js`.

## Datos

U.S. Department of Agriculture, Agricultural Research Service. FoodData Central, SR Legacy (2018). fdc.nal.usda.gov. Dominio público (CC0 1.0).
