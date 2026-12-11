/** How wide each planet's path around the Sun is drawn (half-width in scene units; not to scale).
 *  The paths are seen at a slant, so they are ellipses ORBIT_TILT times as high as wide. */
export const ORBIT: Record<string, number> = { merkur: 230, venus: 330, erde: 440, mars: 550, jupiter: 720, saturn: 900, uranus: 1060, neptun: 1200 };
export const ORBIT_TILT = 0.45;
/** The Moon circles the Earth at this distance. */
export const MOON_ORBIT = 85;
