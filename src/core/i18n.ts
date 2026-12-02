import type { Line } from './audio.svelte';
import { settings, otherLang } from './settings.svelte';

export type Bi = { de: string; es: string };

/**
 * Turn a bilingual text into the lines Xochi should speak, according to the narration setting.
 * mode 'both': in "Beide/Ambos" mode say it in both languages (names, greetings).
 * mode 'primary': in "Beide/Ambos" mode say it only in the primary language (facts).
 */
export function lines(key: string, t: Bi, mode: 'both' | 'primary' = 'primary'): Line[] {
  const n = settings.narration;
  if (n !== 'both') return [{ key, lang: n, text: t[n] }];
  const p = settings.primary;
  const out: Line[] = [{ key, lang: p, text: t[p] }];
  if (mode === 'both') out.push({ key, lang: otherLang(p), text: t[otherLang(p)] });
  return out;
}

/** Xochi's lines (keys allow family recordings to replace them later). */
export const xochi = {
  greet: {
    de: 'Servus! Ich bin Xochi. Komm, wir suchen Tiere am Fluss! Wer versteckt sich da?',
    es: '¡Hola! Soy Xochi. ¡Vamos a buscar animales en el río! ¿Quién se esconde ahí?'
  },
  search: {
    de: 'Wer versteckt sich am Fluss? Such mal gut!',
    es: '¿Quién se esconde en el río? ¡Busca bien!'
  },
  again: {
    de: 'Tipp nochmal auf den Eisvogel!',
    es: '¡Toca otra vez al martín pescador!'
  },
  praise: {
    de: 'Super! Du hast genau hingeschaut!',
    es: '¡Qué padre! ¡Te fijaste muy bien!'
  },
  voiceTest: {
    de: 'Hallo! Ich bin Xochi, das Axolotl.',
    es: '¡Hola! Soy Xochi, el ajolote.'
  }
} satisfies Record<string, Bi>;

/** Parent-area UI labels. */
export const ui = {
  de: {
    title: 'Elternbereich',
    close: 'Schließen',
    tabCard: 'Elternkarte',
    tabVoice: 'Sprache & Stimmen',
    tabTech: 'Technik-Check',
    narration: 'Xochi spricht',
    both: 'Beide',
    primary: 'Hauptsprache bei „Beide“',
    parentLang: 'Sprache im Elternbereich',
    voiceDe: 'Deutsche Stimme',
    voiceEs: 'Spanische Stimme (Mexiko)',
    auto: 'Automatisch (beste)',
    test: 'Testen',
    rate: 'Sprechtempo',
    noVoice: 'Keine Stimme gefunden.',
    noMx: 'Keine mexikanische Stimme (es-MX) gefunden. Auf dem iPad: Einstellungen › Bedienungshilfen › Gesprochene Inhalte › Stimmen › Spanisch (Mexiko) – eine „Erweitert“-Stimme laden.',
    network: 'braucht Internet',
    facts: 'Überraschende Fakten',
    deeper: 'Mehr erfahren',
    connection: 'Verbindung',
    talk: 'Fragt sie …',
    real: 'Draußen entdecken',
    profile: 'Steckbrief',
    size: 'Größe',
    status: 'Schutz',
    unchecked: 'Fakten noch nicht mit Quellen geprüft (Entwurf).',
    standalone: 'Vom Home-Bildschirm gestartet',
    offlineReady: 'Offline bereit (Service Worker)',
    online: 'Internetverbindung',
    persisted: 'Dauerhafter Speicher',
    usage: 'Speicher belegt',
    voicesDe: 'Deutsche Stimmen',
    voicesEs: 'Spanische Stimmen',
    withoutMx: 'ohne es-MX',
    yes: 'ja',
    no: 'nein',
    refresh: 'Aktualisieren',
    testSfx: 'Tierstimme abspielen (Audiodatei)',
    testBoth: 'Beide Stimmen nacheinander',
    persist: 'Dauerhaften Speicher anfordern',
    update: 'Neue Version verfügbar – jetzt laden',
    upToDate: 'Version',
    speechDebug: 'Sprach-Diagnose',
    audioMode: 'Audio-Modus (iOS)',
    audioAuto: 'Automatisch (System)',
    audioPlayback: 'Wiedergabe – ignoriert Stummschaltung',
    clearLog: 'Log leeren',
    speechDebugHint: 'RAW = einfachster Sprachtest ohne Stimmenwahl. Hörst du RAW, aber nicht Xochi, liegt es an der Stimmenwahl. Hörst du gar nichts: Lautstärke, Stummschaltung im Kontrollzentrum und „Gesprochene Inhalte“ prüfen.',
    airplaneHint: 'Test: Flugmodus an → App schließen → vom Home-Bildschirm neu öffnen. Alles muss funktionieren.'
  },
  es: {
    title: 'Área de papás',
    close: 'Cerrar',
    tabCard: 'Tarjeta para papás',
    tabVoice: 'Idioma y voces',
    tabTech: 'Revisión técnica',
    narration: 'Xochi habla',
    both: 'Ambos',
    primary: 'Idioma principal en “Ambos”',
    parentLang: 'Idioma del área de papás',
    voiceDe: 'Voz en alemán',
    voiceEs: 'Voz en español (México)',
    auto: 'Automática (la mejor)',
    test: 'Probar',
    rate: 'Velocidad de voz',
    noVoice: 'No se encontró ninguna voz.',
    noMx: 'No hay voz mexicana (es-MX). En el iPad: Ajustes › Accesibilidad › Contenido leído › Voces › Español (México) – descarga una voz “Mejorada”.',
    network: 'necesita internet',
    facts: 'Datos sorprendentes',
    deeper: 'Saber más',
    connection: 'Conexión',
    talk: 'Pregúntenle …',
    real: 'Descubrir afuera',
    profile: 'Ficha',
    size: 'Tamaño',
    status: 'Protección',
    unchecked: 'Datos aún no verificados con fuentes (borrador).',
    standalone: 'Abierto desde la pantalla de inicio',
    offlineReady: 'Listo sin internet (Service Worker)',
    online: 'Conexión a internet',
    persisted: 'Almacenamiento permanente',
    usage: 'Almacenamiento usado',
    voicesDe: 'Voces en alemán',
    voicesEs: 'Voces en español',
    withoutMx: 'sin es-MX',
    yes: 'sí',
    no: 'no',
    refresh: 'Actualizar',
    testSfx: 'Reproducir sonido del animal (archivo)',
    testBoth: 'Ambas voces seguidas',
    persist: 'Pedir almacenamiento permanente',
    update: 'Nueva versión disponible – cargar ahora',
    upToDate: 'Versión',
    speechDebug: 'Diagnóstico de voz',
    audioMode: 'Modo de audio (iOS)',
    audioAuto: 'Automático (sistema)',
    audioPlayback: 'Reproducción – ignora el modo silencio',
    clearLog: 'Borrar registro',
    speechDebugHint: 'RAW = prueba de voz más simple, sin elegir voz. Si oyes RAW pero no a Xochi, el problema es la voz elegida. Si no oyes nada: revisa volumen, silencio en el Centro de control y “Contenido leído”.',
    airplaneHint: 'Prueba: modo avión → cerrar la app → abrirla de nuevo desde la pantalla de inicio. Todo debe funcionar.'
  }
} as const;
