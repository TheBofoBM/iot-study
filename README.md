# IoT Study

Aplicación de estudio en español, preparada para GitHub Pages. No requiere servidor de aplicaciones, cuenta de usuario ni clave de API.

- Ruta de aprendizaje por temas, ejemplos, notas personales y progreso por lección.
- Tarjetas con respuesta oculta, filtros por tema, difíciles y guardadas, y repetición espaciada.
- Práctica guiada y simulacro con tiempo opcional, revisión explicada y repaso de errores.
- Biblioteca de ocho PDFs originales, lector de texto por página, búsqueda global y glosario.
- Progreso local, respaldo/importación JSON, modo oscuro y diseño adaptable.
- Repaso **Prioridad del maestro** con los cuatro patrones de comunicación, diagramas de MCU/MPU y comparación BLE/Wi-Fi. Incluye filtros en lecciones, tarjetas y exámenes.

La práctica prioritaria asegura cobertura de los cuatro patrones, MCU, MPU, BLE y Wi-Fi al seleccionar al menos diez preguntas. Es una regla de cobertura para estudiar, no una afirmación sobre porcentajes de la evaluación. Las ampliaciones de Wi-Fi (STA/AP y SSID) están identificadas como complemento y enlazan a documentación oficial de Espressif.

## Uso local

Con Node.js instalado:

```sh
npm start
```

Abre `http://127.0.0.1:4173/iot-study/`. No hace falta instalar paquetes. Usa HTTP en lugar de abrir `index.html` directamente para permitir módulos y carga del texto de los PDFs.

```sh
npm test
npm run check
```

## GitHub Pages

El sitio está en `docs/`. En **Settings → Pages**, publica la rama `main`, carpeta `/docs`. `.nojekyll` permite servir los archivos estáticos sin procesarlos con Jekyll. Todos los recursos usan rutas relativas y la navegación usa fragmentos, por lo que funciona en `/iot-study/` sin reglas adicionales de servidor.

## Contenido y fuentes

El material se organiza en diez temas. Los resúmenes, ejemplos de estudio y ejercicios se elaboraron a partir de los ocho PDFs proporcionados. Cada lección enlaza a páginas verificadas del documento correspondiente. Los archivos originales se conservan en `docs/materiales/`; `texto.json` contiene el texto extraído, con páginas en el mismo orden. Las imágenes y diagramas se consultan en el PDF original.

El adjunto `download` contiene metadatos binarios de tipo `.DS_Store`; no contiene material de estudio y no se publica.

Se señalan dos precisiones en las lecciones: la errata de “salida digital” de la parte 1 y el alcance del esquema Exchange–Binding–Queue de RabbitMQ/AMQP 0-9-1. Se evita generalizar arquitecturas, radios o especificaciones a todas las variantes de una familia.

Los derechos del material original corresponden a sus autores. Este repositorio no añade una licencia sobre los PDFs.

## Persistencia y repasos

Los datos se guardan en `localStorage` con la clave `iot-study:v1`. No se envían a ningún backend. Cada navegador y origen mantiene su propio progreso: el progreso del servidor local no se traslada automáticamente al sitio publicado; usa el respaldo JSON para moverlo. En navegación privada o con almacenamiento bloqueado puede no conservarse.

“Otra vez” programa un repaso en un minuto y devuelve la tarjeta al final de la sesión; “Me costó” programa diez minutos; “Lo recordé” parte de un día y duplica el intervalo; “Muy fácil” parte de cuatro días y triplica el intervalo previo. Son reglas sencillas de programación, no una medición objetiva de dominio. El avance de lecciones, la confianza declarada y los resultados de examen se muestran por separado.

El cronómetro de un simulacro usa una fecha de finalización absoluta: sigue contando al cambiar de sección o cerrar la pestaña. Las preguntas sin responder cuentan como no acertadas. La práctica guiada muestra feedback al comprobar; el simulacro lo muestra al finalizar.

## Estructura

```text
docs/                 Sitio publicable
  content.js          Lecciones, ejercicios, tarjetas y glosario
  core.js             Evaluación, programación de repasos y persistencia
  app.js              Navegación e interacciones
  styles.css          Diseño adaptable y modo oscuro
  materiales/         PDFs originales y texto por página
scripts/              Servidor local y validación del contenido
tests/                Pruebas de lógica de estudio
```

Fuentes técnicas para las precisiones: [salidas digitales Arduino](https://docs.arduino.cc/learn/microcontrollers/digital-pins/), [conceptos de AMQP 0-9-1 de RabbitMQ](https://www.rabbitmq.com/tutorials/amqp-concepts).
