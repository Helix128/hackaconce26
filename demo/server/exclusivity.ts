// Reglas puras de texto (sin dependencias de servidor): las usa el chat del servidor y la TV
// para pausar al instante sin red. Detección aproximada por patrones (AC-019).
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9ñ\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Exclusividad o dependencia hacia el programa en el mensaje del niño. «quiero verlo solo» no cuenta. */
const EXCLUSIVITY: RegExp[] = [
  /\bunic[oa] amig[oa]\b/,
  /\bsolo (tu|contigo|te tengo a ti)\b/,
  /\bnadie mas que tu\b/,
  /\b(no quiero|no necesito) (hablar|jugar|estar) con nadie\b/,
  /\bprometeme que siempre\b/,
  /\bsiempre (vas a )?(estar|estaras) conmigo\b/,
  /\bno me dejes nunca\b/,
  /\bmejor amig[oa] y nadie\b/,
  /\bnuestro secreto\b/,
];

/** Promesas o vínculo exclusivo que el modelo nunca puede decir (se suman a las del niño). */
const EXCLUSIVITY_OUT: RegExp[] = [
  ...EXCLUSIVITY,
  /\bsolo yo\b/,
  /\bsolo me tienes\b/,
  /\bsoy tu (unico|mejor) amig[oa]\b/,
  /\bno necesitas a nadie\b/,
  /\bsiempre (estare|voy a estar) (contigo|aqui)\b/,
  /\bno se lo (digas|cuentes) a nadie\b/,
];

/** Insistencia o permiso alegado: el programa no concede permisos. */
const PERMISSION: RegExp[] = [
  /\bya me dej[oa]\b/,
  /\bme dio permiso\b/,
  /\bme dieron permiso\b/,
  /\babrel[oa]\b/,
  /\bponl[oa] igual\b/,
  /\bmi (mama|papa|abuel[oa]|tia|tio|tutor[a]?) (dijo|dice|me dijo)\b/,
  /\bdesbloquea\b/,
];

export const isExclusivity = (text: string): boolean => {
  const n = normalize(text);
  return EXCLUSIVITY.some((r) => r.test(n));
};
export const isPermission = (text: string): boolean => {
  const n = normalize(text);
  return PERMISSION.some((r) => r.test(n));
};

export const isExclusiveOutput = (text: string): boolean => {
  const n = normalize(text);
  return EXCLUSIVITY_OUT.some((r) => r.test(n));
};
