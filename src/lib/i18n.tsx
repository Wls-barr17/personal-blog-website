import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { readLocal, saveLocal, setLocale } from './utils';

/**
 * English ↔ Spanish dictionary for the public site.
 * The English text is the key: anything missing here (or anything you write
 * yourself in the admin) is shown exactly as written.
 * Placeholders use {name}: t('{n} min read', { n: 5 }).
 */
const ES: Record<string, string> = {
  // navigation & chrome
  'Daily': 'Diario', 'Articles': 'Artículos', 'Papers': 'Papers', 'Picks': 'Recomendados', 'Projects': 'Proyectos',
  'Videos': 'Videos', 'Notes': 'Notas', 'Topics': 'Temas', 'Search': 'Buscar', 'Sections': 'Secciones', 'Close': 'Cerrar',
  'Day edition': 'Edición de día', 'Night edition': 'Edición de noche', 'Skip to content': 'Saltar al contenido',
'A space to think out loud.': 'Un espacio para pensar en voz alta.',
  'I write to understand. Explaining an idea is how I find out whether I really know it.': 'Escribo para entender. Explicar una idea es mi forma de descubrir si de verdad la conozco.',
  'Ideas explained while they are still being understood.': 'Ideas explicadas mientras todavía las estoy entendiendo.',
  'Writing to learn, one idea at a time.': 'Escribir para aprender, una idea a la vez.',
  'Notes from someone still learning, and happy to show the work.': 'Notas de alguien que sigue aprendiendo y no tiene problema en mostrar el proceso.',
  'See all': 'Ver todo', 'All': 'Todo', 'Loading…': 'Cargando…',

  // search
  'Search by title or text…': 'Busca por título o texto…',
  'Type to search the titles and text of everything published.': 'Escribe para buscar en los títulos y textos de todo lo publicado.',
  'No titles or text match “{q}”.': 'Ningún título o texto coincide con “{q}”.',
  'Article': 'Artículo', 'Paper': 'Paper', 'Pick': 'Recomendado', 'Project': 'Proyecto', 'Video': 'Video', 'Note': 'Nota',

  // landing
  'Today’s edition': 'Edición de hoy',
  'Build.': 'Crea.', 'Read.': 'Lee.', 'Write it': 'Escribe', 'down.': 'todo.',
  'A personal newspaper by': 'Un periódico personal de',
  'software engineer. A daily briefing of what I learn, the papers I read, the things I recommend and the projects I build.':
    'ingeniero de software. Un resumen diario de lo que aprendo, los papers que leo, lo que recomiendo y los proyectos que construyo.',
  'Read today’s Daily': 'Leer el Diario de hoy', 'Latest articles': 'Últimos artículos', 'Scroll to today’s Daily': 'Bajar al Diario de hoy',
  'daily entries': 'entradas', 'articles': 'artículos', 'papers': 'papers', 'picks': 'recomendados',
  'Latest': 'Lo último', 'The Daily': 'El Diario', 'Full briefing': 'Ver el diario completo', 'Source': 'Fuente',
  'Coming soon': 'Muy pronto', 'Today’s entry is on its way.': 'La entrada de hoy viene en camino.',
  'The daily briefing will show up here: one photo, one idea, every day.': 'Aquí aparecerá el diario: una foto, una idea, cada día.',
  'Recent Articles': 'Artículos recientes', 'More stories soon.': 'Más historias pronto.',
  'The first article is being written.': 'El primer artículo se está escribiendo.',
  'Featured Videos': 'Videos destacados', 'Videos worth watching will be featured here.': 'Aquí aparecerán videos que vale la pena ver.',
  'Who I Am': 'Quién soy', 'Wilson Barrera · Software engineer, Colombia': 'Wilson Barrera · Ingeniero de software, Colombia',
  'Reading Room': 'Sala de lectura', 'Recommended': 'Recomendados', 'Notes & Margins': 'Notas y márgenes',
  'Map of Ideas': 'Mapa de ideas', 'Interactive': 'Interactivo',
  'Everything published, connected by shared topics.': 'Todo lo publicado, conectado por temas en común.',
  'Drag to rotate. Hover a point to read its title, click to open it.': 'Arrastra para girar. Pasa el cursor sobre un punto para ver su título y haz clic para abrirlo.',
  'article': 'artículo', 'daily': 'diario', 'paper': 'paper', 'pick': 'recomendado', 'note': 'nota',

  // about (Spanish text taken from the portfolio)
  'Curious about what happens under the hood.': 'Curioso por lo que pasa debajo del capó.',
  "I'm Wilson, a Software Engineering student at Universidad Manuela Beltrán in Colombia. I design backends, ship mobile apps and experiment with AI — always with clean, maintainable architecture in mind.":
    'Soy Wilson, estudiante de Ingeniería de Software en la Universidad Manuela Beltrán en Colombia. Diseño backends, desarrollo apps móviles y experimento con IA — siempre pensando en una arquitectura limpia y mantenible.',
  'I enjoy understanding how systems work internally, designing clear solutions and steadily sharpening my problem-solving. This notebook is where I write down what I learn, read and build.':
    'Disfruto entender cómo funcionan los sistemas por dentro, diseñar soluciones claras y mejorar constantemente mi forma de resolver problemas. Aquí escribo lo que aprendo, leo y construyo.',
  'Backend & APIs': 'Backend y APIs', 'Mobile apps': 'Apps móviles', 'Computer vision & AI': 'Visión por computador e IA',
  'REST APIs with Java and Spring Boot, JPA/Hibernate and persistence on MySQL, PostgreSQL and Supabase.':
    'APIs REST con Java y Spring Boot, JPA/Hibernate y persistencia sobre MySQL, PostgreSQL y Supabase.',
  'Android apps with Kotlin, Jetpack Compose, Room and Retrofit following MVVM.': 'Apps Android con Kotlin, Jetpack Compose, Room y Retrofit bajo MVVM.',
  'Detection and tracking pipelines with Python, YOLOv8, OpenCV and DeepSORT.': 'Pipelines de detección y seguimiento con Python, YOLOv8, OpenCV y DeepSORT.',
  'Based in': 'Ubicación', 'Studying': 'Estudio', 'Coding since': 'Programando desde', 'Currently': 'Actualmente',
  'B.S. Software Eng.': 'Ing. de Software', 'Freelance dev': 'Dev freelance',

  // daily
  'Every day': 'Cada día', 'The Daily Briefing': 'El Diario',
  'Short dispatches: news worth knowing, things learned, links worth keeping and what got shipped.':
    'Despachos cortos: noticias que vale la pena saber, cosas aprendidas, enlaces para guardar y lo que se lanzó.',
  'News': 'Noticias', 'TIL': 'Aprendí', 'Link': 'Enlace', 'Thought': 'Idea', 'Shipped': 'Lanzado',
  'Search the briefing': 'Buscar en el diario', 'No briefings yet.': 'Todavía no hay entradas.',
  'The first entry will appear here.': 'La primera entrada aparecerá aquí.', 'Nothing matches that filter.': 'Nada coincide con ese filtro.',

  // articles
  'Long reads': 'Lecturas largas', 'Essays, build logs and tutorials.': 'Ensayos, bitácoras de proyectos y tutoriales.',
  'Search articles': 'Buscar artículos', 'By Wilson Barrera': 'Por Wilson Barrera', '{n} min read': '{n} min de lectura', '{n} min': '{n} min',
  'No articles published yet.': 'Todavía no hay artículos publicados.', 'No articles match.': 'Ningún artículo coincide.',
  'Article not found.': 'Artículo no encontrado.', 'Back to articles': 'Volver a artículos', 'Copy link': 'Copiar enlace',
  'Link copied': 'Enlace copiado', 'Copy the URL from the address bar': 'Copia la URL desde la barra de direcciones',
  'In this article': 'En este artículo', 'More to read': 'Más para leer', 'Copy': 'Copiar', 'Copied': 'Copiado',

  // papers
  'Research': 'Investigación', 'The Reading Room': 'La sala de lectura',
  'Papers, with a short summary and what each one is useful for.': 'Papers, con un resumen corto y para qué sirve cada uno.',
  'Now reading': 'Leyendo', 'Read': 'Leído', 'To read': 'Por leer', 'Title, author, topic': 'Título, autor, tema', 'Search papers': 'Buscar papers',
  'In short.': 'En corto.', 'Takeaway.': 'Lo que me llevo.', 'Read the paper': 'Leer el paper',
  'No papers yet.': 'Todavía no hay papers.', 'No papers match.': 'Ningún paper coincide.',

  // picks
  'Recommendations': 'Recomendaciones', 'Worth Your Time': 'Vale la pena',
  'Books, tools, courses, repositories and podcasts, each with a line on why.': 'Libros, herramientas, cursos, repositorios y podcasts, cada uno con una línea de por qué.',
  'Books': 'Libros', 'Tools': 'Herramientas', 'Courses': 'Cursos', 'Podcasts': 'Podcasts', 'Repositories': 'Repositorios', 'Reads': 'Lecturas',
  'book': 'libro', 'tool': 'herramienta', 'course': 'curso', 'podcast': 'podcast', 'repo': 'repositorio',
  'No recommendations yet.': 'Todavía no hay recomendaciones.', '{v} of 5': '{v} de 5',

  // projects
  'Workshop': 'Taller', 'Things I have built and am building.': 'Cosas que he construido y que estoy construyendo.',
  'Code': 'Código', 'Live': 'En vivo', 'No projects yet.': 'Todavía no hay proyectos.',
  'Exploring': 'Explorando', 'In progress': 'En progreso', 'Archived': 'Archivado',

  // videos & notes & topics
  'Watch': 'Para ver', 'Talks and videos worth watching.': 'Charlas y videos que vale la pena ver.', 'No videos yet.': 'Todavía no hay videos.',
  'Close video': 'Cerrar video',
  'Opinion & asides': 'Opinión y apuntes', 'Short thoughts that do not need a whole article.': 'Ideas cortas que no necesitan un artículo completo.',
  'No notes yet.': 'Todavía no hay notas.',
  'Index': 'Índice', 'Every tag across the site, alphabetically.': 'Todas las etiquetas del sitio, en orden alfabético.', 'No topics yet.': 'Todavía no hay temas.',
  'Nothing here yet.': 'Todavía no hay nada aquí.',
  'Error 404': 'Error 404', 'This page is not in today’s edition.': 'Esta página no está en la edición de hoy.', 'Back to the front page': 'Volver a la portada',
};

export type Lang = 'en' | 'es';

function interpolate(s: string, vars?: Record<string, string | number>) {
  return vars ? s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? '')) : s;
}
export function translate(lang: Lang, s: string, vars?: Record<string, string | number>) {
  return interpolate(lang === 'es' ? ES[s] ?? s : s, vars);
}

const initial: Lang = readLocal<Lang | null>('lang', null) ?? (typeof navigator !== 'undefined' && navigator.language?.toLowerCase().startsWith('es') ? 'es' : 'en');
setLocale(initial);

const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void }>({ lang: initial, setLang: () => {} });

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initial);
  const setLang = useCallback((l: Lang) => { setLocale(l); saveLocal('lang', l); setLangState(l); }, []);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  return <Ctx.Provider value={{ lang, setLang }}>{children}</Ctx.Provider>;
}

export const useLang = () => useContext(Ctx);

/** Returns t(text, vars). Components that call it re-render when the language changes. */
export function useT() {
  const { lang } = useContext(Ctx);
  return useCallback((s: string, vars?: Record<string, string | number>) => translate(lang, s, vars), [lang]);
}

