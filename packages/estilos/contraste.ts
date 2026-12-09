// Contraste de color según WCAG 2.2 (sin librerías).
// Solo acepta #rrggbb; cualquier otro formato lanza un Error para no dar un resultado falso.
const HEX = /^#[0-9a-f]{6}$/i;

// Luminancia relativa: 0 es negro y 1 es blanco.
export function luminancia(hex: string): number {
  if (!HEX.test(hex)) throw new Error(`Color inválido: «${hex}». Usa el formato #rrggbb.`);
  const [r, g, b] = [1, 3, 5].map(i => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    // Linealiza el canal: deshace la corrección gamma de sRGB.
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b; // el ojo es más sensible al verde
}

// Razón de contraste entre dos colores (de 1 a 21), en cualquier orden, redondeada a dos decimales.
export function contraste(a: string, b: string): number {
  const [clara, oscura] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
  return Math.round(((clara + 0.05) / (oscura + 0.05)) * 100) / 100;
}

// Nivel AA: texto normal necesita 4.5 o más; texto grande (24px, o 18.66px en negrita), 3 o más.
export function cumpleAA(texto: string, fondo: string, grande = false): boolean {
  return contraste(texto, fondo) >= (grande ? 3 : 4.5);
}
