import { AlertLevel, getAlertBadgeInfo } from './notificacion-badge.helper';

export interface PlainLanguageGuideInfo {
  level: AlertLevel;
  tituloClaro: string;
  queSignifica: string;
  accionSugerida: string;
  lecturaVoz: string;
}

interface GuideRule {
  keywords: string[];
  level: AlertLevel;
  tituloClaro: string;
  queSignifica: string;
  accionSugerida: string;
}

const SUNAFIL_MODULE_RULES: Record<string, Omit<GuideRule, 'keywords'>> = {
  ACCIONES_PREVIAS: {
    level: 'FISCALIZACION',
    tituloClaro: 'Aviso Preventivo de SUNAFIL (Acción Previa)',
    queSignifica:
      'Aún no es una multa ni un proceso sancionador. SUNAFIL advierte posibles inconsistencias laborales y otorga un plazo para aclarar o subsanar.',
    accionSugerida:
      'Revisar la fecha límite, reunir constancias de planilla o contratos y responder dentro del plazo indicado para evitar una inspección formal.',
  },
  ALERTAS_FORMALIZACION: {
    level: 'FISCALIZACION',
    tituloClaro: 'Alerta de Incorporación a Planilla',
    queSignifica:
      'SUNAFIL detectó posibles trabajadores sin registro formal en planilla y solicita acreditar su situación laboral.',
    accionSugerida:
      'Verificar T-Registro y contratos vigentes de los trabajadores observados y enviar el sustento antes del vencimiento.',
  },
  ALERTAS_SST: {
    level: 'FISCALIZACION',
    tituloClaro: 'Requerimiento de Seguridad y Salud en el Trabajo (SST)',
    queSignifica:
      'Se solicita información o cumplimiento preventivo en seguridad laboral, capacitaciones, exámenes o registro de incidentes.',
    accionSugerida:
      'Confirmar la vigencia de registros obligatorios de SST y remitir evidencia documentada al área laboral o inspector.',
  },
  FISCALIZACION: {
    level: 'CRITICA',
    tituloClaro: 'Inspección Laboral en Curso',
    queSignifica:
      'Existe una orden de inspección o requerimiento formal de SUNAFIL con plazos legales estrictos.',
    accionSugerida:
      'No dejar vencer el plazo de comparecencia o entrega documentaria; coordinar de inmediato la respuesta con el contador o asesor laboral.',
  },
  COBRANZA: {
    level: 'CRITICA',
    tituloClaro: 'Expediente o Multa en Cobranza SUNAFIL',
    queSignifica:
      'Corresponde a una multa laboral firme o expediente de cobranza que puede generar intereses o medidas coactivas.',
    accionSugerida:
      'Validar estado de pago, prescripción o acogimiento a fraccionamiento de multa laboral a la brevedad.',
  },
};

const ASUNTO_RULES: GuideRule[] = [
  {
    keywords: ['coactiv', 'embargo', 'ejecucion coactiva'],
    level: 'CRITICA',
    tituloClaro: 'Cobranza Coactiva — Riesgo de Embargo',
    queSignifica:
      'SUNAT ha iniciado cobro forzoso por una deuda exigible impaga. Si no se atiende, puede derivar en retención de cuentas bancarias.',
    accionSugerida:
      'Verificar el monto exigible, revisar el expediente coactivo en el PDF y gestionar pago inmediato, fraccionamiento o suspensión de cobranza.',
  },
  {
    keywords: ['orden de pago'],
    level: 'CRITICA',
    tituloClaro: 'Orden de Pago — Tributo Pendiente',
    queSignifica:
      'La empresa presentó declaración pero figura deuda pendiente de cancelación. El plazo de defensa suele ser de 20 días hábiles.',
    accionSugerida:
      'Confirmar si el tributo ya fue pagado o rectificado; de mantenerse pendiente, cancelar o fraccionar antes de que pase a cobranza coactiva.',
  },
  {
    keywords: ['multa', 'sancion', 'sanción'],
    level: 'CRITICA',
    tituloClaro: 'Resolución de Multa Administrativa o Tributaria',
    queSignifica:
      'Se imputa una infracción formal o sustancial. Generalmente aplica régimen de gradualidad con rebaja si se subsana voluntariamente.',
    accionSugerida:
      'Revisar el artículo infringido y verificar si aplica descuento por subsanación y pago anticipado antes de la notificación coactiva.',
  },
  {
    keywords: ['inductiva', 'esquela', 'citacion', 'citación'],
    level: 'FISCALIZACION',
    tituloClaro: 'Aviso Preventivo o Esquela (No es multa directa)',
    queSignifica:
      'La entidad detectó una diferencia entre comprobantes o declaraciones y pide aclaración o rectificación voluntaria.',
    accionSugerida:
      'Comparar las cifras con el registro contable del periodo y presentar descargo o rectificatoria antes de la fecha indicada.',
  },
  {
    keywords: ['requerimiento', 'fiscalizaci', 'fiscalizacion', 'carta de presentaci'],
    level: 'FISCALIZACION',
    tituloClaro: 'Requerimiento de Fiscalización',
    queSignifica:
      'Procedimiento formal de revisión donde se exige presentar documentación sustentatoria en un plazo determinado.',
    accionSugerida:
      'Recopilar libros, facturas y contratos solicitados, y confirmar su presentación por Mesa de Partes Virtual o casilla.',
  },
];

function buildExtrasVoice(notif: any): string {
  const parts: string[] = [];
  if (notif?.empresa?.razonSocial) {
    parts.push(`Empresa: ${notif.empresa.razonSocial}.`);
  }
  if (notif?.montoExigible) {
    parts.push(`Monto exigible registrado: ${notif.montoExigible}.`);
  }
  if (notif?.plazoDias) {
    parts.push(`Plazo otorgado: ${notif.plazoDias} días hábiles.`);
  }
  if (notif?.fechaLimite) {
    const fechaTxt = new Date(notif.fechaLimite).toLocaleDateString('es-PE', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
    parts.push(`Fecha límite: ${fechaTxt}.`);
  }
  return parts.join(' ');
}

/**
 * Traduce el asunto y metadatos de una notificación SUNAT o SUNAFIL a Lenguaje Claro (ODS 10),
 * facilitando comprensión temprana sin tecnicismos jurídicos para MYPEs y asistentes.
 */
export function getPlainLanguageSummary(notif: any): PlainLanguageGuideInfo {
  const asunto = String(notif?.asunto || '');
  const modulo = String(notif?.moduloSunafil || '');
  const asuntoLower = asunto.toLowerCase();

  let matched: Omit<GuideRule, 'keywords'> | undefined = ASUNTO_RULES.find((rule) =>
    rule.keywords.some((kw) => asuntoLower.includes(kw))
  );

  if (!matched && modulo && SUNAFIL_MODULE_RULES[modulo]) {
    matched = SUNAFIL_MODULE_RULES[modulo];
  }

  if (!matched) {
    const badge = getAlertBadgeInfo(asunto);
    matched = {
      level: badge.level,
      tituloClaro: 'Notificación Informativa del Buzón Electrónico',
      queSignifica:
        'Comunicación registrada en el buzón oficial. Conviene revisarla para confirmar si corresponde solo a acuse de trámite o requiere seguimiento.',
      accionSugerida:
        'Leer el documento adjunto, dejar constancia interna en Gestión y marcar la revisión correspondiente.',
    };
  }

  const extras = buildExtrasVoice(notif);
  const lecturaVoz = `${matched.tituloClaro}. ${extras} Asunto: ${asunto}. Qué significa: ${matched.queSignifica} Qué hacer: ${matched.accionSugerida}`;

  return {
    level: matched.level,
    tituloClaro: matched.tituloClaro,
    queSignifica: matched.queSignifica,
    accionSugerida: matched.accionSugerida,
    lecturaVoz,
  };
}

/**
 * Construye el texto en español claro para leer en voz alta el Morning Brief diario.
 */
export function buildMorningBriefSpeech(resumen: {
  nuevas24h?: number;
  urgentes24h?: number;
  misAsignadasPendientes?: number;
  plazos3Dias?: number;
  empresasConError?: number;
}): string {
  return [
    'Resumen diario ORACON BES.',
    `Se registraron ${resumen.nuevas24h || 0} notificaciones nuevas en las últimas 24 horas,`,
    `de las cuales ${resumen.urgentes24h || 0} son urgentes o críticas.`,
    `Tienes ${resumen.misAsignadasPendientes || 0} notificaciones asignadas pendientes,`,
    `${resumen.plazos3Dias || 0} vencimientos en los próximos 3 días`,
    `y ${resumen.empresasConError || 0} empresas con observaciones de acceso.`,
  ].join(' ');
}

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
}

export function stopSpanishSpeech(): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
}

export function speakSpanish(
  text: string,
  onStart?: () => void,
  onEnd?: () => void
): boolean {
  if (!isSpeechSupported() || !text.trim()) return false;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'es-PE';
  utterance.rate = 1;
  utterance.onstart = () => onStart?.();
  utterance.onend = () => onEnd?.();
  utterance.onerror = () => onEnd?.();
  window.speechSynthesis.speak(utterance);
  return true;
}
