import type { Line } from './audio.svelte';
import { settings, otherLang } from './settings.svelte';
import xochiLines from '../../content/lines/xochi.json';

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

/**
 * Xochi's spoken lines live in content/lines/xochi.json, shared with the voice generator
 * (scripts/gen-voice.mjs). Audio key = "xochi.<name>".
 */
export const xochi = xochiLines satisfies Record<string, Bi>;

/** Parent-area UI labels. */
export const ui = {
  de: {
    title: 'Elternbereich',
    close: 'Schließen',
    tabCard: 'Elternkarte',
    tabVoice: 'Sprache & Stimmen',
    tabTech: 'Technik-Check',
    tabPlay: 'Spiel & Zeit',
    together: 'Gemeinsam-Modus',
    togetherHint: 'Nach jeder Entdeckung erscheint oben rechts eine kleine Karte mit einem überraschenden Fakt und einer Frage an sie. Dazu ein Flaggen-Knopf, um Xochis Sprache mit einem Tipp zu wechseln.',
    on: 'An',
    off: 'Aus',
    puzzleSize: 'Puzzle-Teile',
    sessionLength: 'Spielzeit bis Xochi schlafen geht',
    minutes: 'Min.',
    left: 'noch',
    sessionOver: 'Xochi schläft – Spielzeit ist um.',
    continuePlay: 'Weiterspielen (Zeit neu starten)',
    restartTimer: 'Zeit neu starten',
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
    voiceFiles: 'Erzeugte Sprachdateien',
    withoutMx: 'ohne es-MX',
    yes: 'ja',
    no: 'nein',
    refresh: 'Aktualisieren',
    testSfx: 'Tierstimme abspielen (Audiodatei)',
    testBoth: 'Beide Stimmen nacheinander',
    persist: 'Dauerhaften Speicher anfordern',
    resetProgress: 'Entdeckungen zurücksetzen',
    resetConfirm: 'Wirklich alles zurücksetzen? Nochmal tippen',
    update: 'Neue Version verfügbar – jetzt laden',
    upToDate: 'Version',
    speechDebug: 'Sprach-Diagnose',
    audioMode: 'Audio-Modus (iOS)',
    audioAuto: 'Automatisch (System)',
    audioPlayback: 'Wiedergabe – ignoriert Stummschaltung',
    clearLog: 'Log leeren',
    speechDebugHint: 'RAW = einfachster Sprachtest ohne Stimmenwahl. Hörst du RAW, aber nicht Xochi, liegt es an der Stimmenwahl. Hörst du gar nichts: Lautstärke, Stummschaltung im Kontrollzentrum und „Gesprochene Inhalte“ prüfen.',
    airplaneHint: 'Test: Flugmodus an → App schließen → vom Home-Bildschirm neu öffnen. Alles muss funktionieren.',
    tabCredits: 'Bild- & Tonnachweise',
    photo: 'Foto',
    sound: 'Ton',
    creditsHint: 'Die echten Fotos und Tierstimmen stammen von Wikimedia Commons (gemeinfrei, CC0 oder CC BY). Danke an alle Fotografinnen, Fotografen und Tonaufnehmenden!',
    creditsOwn: 'Zeichnungen, Xochi und Platzhalter-Klänge: selbst erstellt für Xochi Explora. Stimmen: Azure AI Speech (Amala, Larissa).'
  },
  es: {
    title: 'Área de papás',
    close: 'Cerrar',
    tabCard: 'Tarjeta para papás',
    tabVoice: 'Idioma y voces',
    tabTech: 'Revisión técnica',
    tabPlay: 'Juego y tiempo',
    together: 'Modo juntos',
    togetherHint: 'Después de cada descubrimiento aparece arriba a la derecha una tarjetita con un dato sorprendente y una pregunta para ella. Además, un botón de bandera para cambiar el idioma de Xochi con un toque.',
    on: 'Sí',
    off: 'No',
    puzzleSize: 'Piezas del rompecabezas',
    sessionLength: 'Tiempo de juego hasta que Xochi se duerme',
    minutes: 'min',
    left: 'quedan',
    sessionOver: 'Xochi está dormida: se acabó el tiempo de juego.',
    continuePlay: 'Seguir jugando (reiniciar tiempo)',
    restartTimer: 'Reiniciar tiempo',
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
    voiceFiles: 'Archivos de voz generados',
    withoutMx: 'sin es-MX',
    yes: 'sí',
    no: 'no',
    refresh: 'Actualizar',
    testSfx: 'Reproducir sonido del animal (archivo)',
    testBoth: 'Ambas voces seguidas',
    persist: 'Pedir almacenamiento permanente',
    resetProgress: 'Borrar descubrimientos',
    resetConfirm: '¿De verdad borrar todo? Toca otra vez',
    update: 'Nueva versión disponible – cargar ahora',
    upToDate: 'Versión',
    speechDebug: 'Diagnóstico de voz',
    audioMode: 'Modo de audio (iOS)',
    audioAuto: 'Automático (sistema)',
    audioPlayback: 'Reproducción – ignora el modo silencio',
    clearLog: 'Borrar registro',
    speechDebugHint: 'RAW = prueba de voz más simple, sin elegir voz. Si oyes RAW pero no a Xochi, el problema es la voz elegida. Si no oyes nada: revisa volumen, silencio en el Centro de control y “Contenido leído”.',
    airplaneHint: 'Prueba: modo avión → cerrar la app → abrirla de nuevo desde la pantalla de inicio. Todo debe funcionar.',
    tabCredits: 'Créditos de fotos y sonidos',
    photo: 'Foto',
    sound: 'Sonido',
    creditsHint: 'Las fotos y sonidos reales de los animales vienen de Wikimedia Commons (dominio público, CC0 o CC BY). ¡Gracias a todas las personas que tomaron las fotos y grabaron los sonidos!',
    creditsOwn: 'Dibujos, Xochi y sonidos de relleno: hechos para Xochi Explora. Voces: Azure AI Speech (Amala, Larissa).'
  }
} as const;
