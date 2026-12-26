// Genera las imágenes del README a partir del repositorio del sitio, que se
// espera en la carpeta de al lado. El texto se convierte a trazos porque GitHub
// no carga fuentes dentro de un SVG.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import opentype from "opentype.js";
import wawoff2 from "wawoff2";

const RAIZ = new URL("../", import.meta.url);
const SITIO = new URL("../jsebastiandq/", RAIZ);
const leer = (url) => readFileSync(fileURLToPath(url));
const buffer = (b) => new Uint8Array(b).buffer;

const titulos = opentype.parse(buffer(leer(new URL("src/fuentes/anybody-800-108.woff", SITIO))));
const textos = opentype.parse(
  buffer(await wawoff2.decompress(leer(new URL("node_modules/@fontsource/instrument-sans/files/instrument-sans-latin-600-normal.woff2", RAIZ)))),
);
const iconos = JSON.parse(leer(new URL("src/contenido/iconos.json", SITIO)));
const { STACK } = await import(new URL("src/contenido/sitio.ts", SITIO));

const n = (x) => Number(x.toFixed(2));
const trazo = (fuente, texto, x, y, cuerpo) => fuente.getPath(texto, x, y, cuerpo).toPathData(1);
const ancho = (fuente, texto, cuerpo) => fuente.getAdvanceWidth(texto, cuerpo);
const guardar = (ruta, svg) => writeFileSync(fileURLToPath(new URL(`imagenes/${ruta}`, RAIZ)), svg + "\n");

rmSync(fileURLToPath(new URL("imagenes/", RAIZ)), { recursive: true, force: true });
mkdirSync(fileURLToPath(new URL("imagenes/stack/", RAIZ)), { recursive: true });

// --- Cabecera -------------------------------------------------------------

const ANCHO = 1000;
const ALTO = 460;
const ESCALA = 0.55;
const NOMBRE = "J. Sebastián Duque";

// Rebote de la caída, el mismo gesto con que se arma el logo en el sitio.
const rebote = (p) => {
  const k = 7.5625;
  const d = 2.75;
  if (p < 1 / d) return k * p * p;
  if (p < 2 / d) return k * (p - 1.5 / d) ** 2 + 0.75;
  if (p < 2.5 / d) return k * (p - 2.25 / d) ** 2 + 0.9375;
  return k * (p - 2.625 / d) ** 2 + 0.984375;
};
const CURVA = `linear(${Array.from({ length: 41 }, (_, i) => Number(rebote(i / 40).toFixed(3))).join(",")})`;

function cabecera(cargo) {
  const centrado = (fuente, texto, y, cuerpo) => trazo(fuente, texto, (ANCHO - ancho(fuente, texto, cuerpo)) / 2, y, cuerpo);
  const cuerpoNombre = (880 / ancho(titulos, NOMBRE, 100)) * 100;
  const x = n(ANCHO / 2 - 208.65 * ESCALA);
  const y = n(38 - 71.6 * ESCALA);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ANCHO} ${ALTO}" width="${ANCHO}" height="${ALTO}" role="img" aria-label="${NOMBRE}. ${cargo}">
<style>
@media (prefers-reduced-motion: no-preference) {
  .p { animation: caer 1.05s ${CURVA} .55s backwards; }
  .p2 { animation-delay: .3s; }
  .p3 { animation-delay: .95s; }
  .p4 { animation-delay: .8s; }
  .p5 { animation-delay: .1s; }
}
@keyframes caer { from { transform: translateY(-560px); } }
</style>
<rect width="${ANCHO}" height="${ALTO}" rx="28"/>
<g transform="translate(${x} ${y}) scale(${ESCALA})">
<g fill="#fff">
<rect class="p" x="88.1" y="213.2" width="62.4" height="166.2" rx="31.2"/>
<rect class="p p2" x="178.9" y="297.2" width="62.4" height="166.2" rx="31.2"/>
<rect class="p p3" x="269.6" y="71.6" width="62.4" height="307.7" rx="31.2"/>
</g>
<g fill="#CDE925">
<circle class="p p4" cx="210.1" cy="251.1" r="34"/>
<circle class="p p5" cx="119.3" cy="431.2" r="34"/>
</g>
</g>
<path fill="#fff" d="${centrado(titulos, NOMBRE, 358, cuerpoNombre)}"/>
<path fill="#D6D6D6" d="${centrado(textos, cargo, 422, 35)}"/>
</svg>`;
}

guardar("cabecera-es.svg", cabecera("Desarrollador full stack · jsebastiandq.com"));
guardar("cabecera-en.svg", cabecera("Full stack developer · jsebastiandq.com"));

// --- Cápsulas del stack ---------------------------------------------------

// Estos dos iconos son apaisados, igual que en el sitio.
const ANCHOS = new Set(["GSAP", "WooCommerce"]);
const LADO = 20;
const MARGEN = 3; // aire entre filas cuando las cápsulas pasan de línea

const archivo = (nombre) => nombre.toLowerCase().replace(/[^a-z0-9]/g, "");

for (const nombre of STACK) {
  const { color, trazo: d } = iconos[nombre];
  const apaisado = ANCHOS.has(nombre);
  const anchoIcono = apaisado ? 36 : LADO;
  const escala = anchoIcono / 24;
  const xTexto = 16 + anchoIcono + 9;
  const w = Math.ceil(xTexto + ancho(textos, nombre, 17) + 18);
  const h = 40;
  const yIcono = MARGEN + h / 2 - 12 * escala;
  guardar(
    `stack/${archivo(nombre)}.svg`,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h + MARGEN * 2}" width="${w}" height="${h + MARGEN * 2}" role="img" aria-label="${nombre}">
<rect x=".5" y="${MARGEN + 0.5}" width="${w - 1}" height="${h - 1}" rx="${(h - 1) / 2}" fill="#151515" stroke="#3D3D3D"/>
<path transform="translate(16 ${n(yIcono)}) scale(${n(escala)})" fill="${color}" d="${d}"/>
<path fill="#fff" d="${trazo(textos, nombre, xTexto, MARGEN + 26, 17)}"/>
</svg>`,
  );
}

// --- README ---------------------------------------------------------------

const { es } = await import(new URL("src/contenido/es.ts", SITIO));
const { en } = await import(new URL("src/contenido/en.ts", SITIO));

const capsulas = STACK.map((s) => `<picture><img src="imagenes/stack/${archivo(s)}.svg" alt="${s}" height="46"></picture>`).join("\n");

// La presentación es propia de GitHub: el sitio conserva su tono directo.
const FICHA_ES = `const sebastian = {
  rol: "full stack developer",
  base: "Colombia",
  programaDesde: 2015,
  frontend: ["TypeScript", "React", "Next.js", "Tailwind", "GSAP"],
  backend: ["PHP", "Node", "Python", "Prisma", "MySQL"],
  tiendas: ["Shopify", "WooCommerce"],
  automatiza: ["n8n", "webhooks", "APIs", "IA"],
  enProduccion: [
    "ecommerce en Shopify para 4 países",
    "reservas con un agente automático",
    "tiendas en WooCommerce con plugin propio",
  ],
  enseña: "desarrollo de software en el SENA, desde 2023",
};

while (sebastian.encuentra("trabajo repetido")) {
  sebastian.automatiza.push("eso también");
}`;

const FICHA_EN = `const sebastian = {
  role: "full stack developer",
  base: "Colombia",
  codingSince: 2015,
  frontend: ["TypeScript", "React", "Next.js", "Tailwind", "GSAP"],
  backend: ["PHP", "Node", "Python", "Prisma", "MySQL"],
  stores: ["Shopify", "WooCommerce"],
  automates: ["n8n", "webhooks", "APIs", "AI"],
  inProduction: [
    "Shopify ecommerce for 4 countries",
    "reservations with an automated agent",
    "WooCommerce stores with a custom plugin",
  ],
  teaches: "software development at SENA, since 2023",
};

while (sebastian.finds("repetitive work")) {
  sebastian.automates.push("that too");
}`;

const readme = (t, { cargo, idioma, sitio, correo, ficha }) => `<a href="https://jsebastiandq.com${t.base}"><img src="imagenes/cabecera-${t.idioma}.svg" alt="${NOMBRE}. ${cargo}" width="100%"></a>

${idioma}

\`\`\`ts
${ficha}
\`\`\`

## ${t.stack.titulo}

<p>
${capsulas}
</p>

## ${t.contacto.titulo}

- **${sitio}:** [jsebastiandq.com](https://jsebastiandq.com${t.base})
- **${t.cv.titulo}:** [jsebastiandq.com${t.base}/cv](https://jsebastiandq.com${t.base}/cv)
- **LinkedIn:** [in/jsebastiandq](https://www.linkedin.com/in/jsebastiandq/)
- **${correo}:** [info@jsebastiandq.com](mailto:info@jsebastiandq.com)

${t.contacto.redes}
`;

const escribir = (nombre, texto) => writeFileSync(fileURLToPath(new URL(nombre, RAIZ)), texto);
escribir("README.md", readme(es, { cargo: "Desarrollador full stack", idioma: "[English version](README.en.md)", sitio: "Sitio web", correo: "Correo", ficha: FICHA_ES }));
escribir("README.en.md", readme(en, { cargo: "Full stack developer", idioma: "[Versión en español](README.md)", sitio: "Website", correo: "Email", ficha: FICHA_EN }));
