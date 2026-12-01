
import { type TranslationKey } from './translation.types'

export const translations: Record<TranslationKey, string> = {
  'auth.terms.line': 'Al continuar, aceptas nuestros ${terms} y nuestra ${privacy}.',
  'auth.terms.terms-link': 'Términos de uso',
  'auth.terms.privacy-link': 'Política de privacidad',

  'onboarding.apple.cta': 'Continuar con Apple',
  'onboarding.apple.cta.loading': 'Entrando…',
  'onboarding.apple.cta.a11y':
    'Continuar con Apple. Inicia tu sesión en ${appName}.',
  'onboarding.apple.error.unreachable':
    'No hemos podido contactar con Apple ahora mismo. ¿Lo intentamos otra vez?',
  'onboarding.apple.error.cancelled': 'Has cancelado el inicio de sesión.',
  'onboarding.apple.error.generic':
    'Algo no ha ido del todo bien. ¿Lo intentamos otra vez?',

  'onboarding.google.cta': 'Continuar con Google',
  'onboarding.google.cta.loading': 'Entrando…',
  'onboarding.google.cta.a11y':
    'Continuar con Google. Inicia tu sesión en ${appName}.',
  'onboarding.google.error.unreachable':
    'No hemos podido contactar con Google ahora mismo. ¿Lo intentamos otra vez?',
  'onboarding.google.error.cancelled': 'Has cancelado el inicio de sesión.',
  'onboarding.google.error.generic':
    'Algo no ha ido del todo bien. ¿Lo intentamos otra vez?',
  'auth.signin.failed.haze': 'No se ha podido iniciar sesión ahora mismo. ¿Lo intentamos otra vez?',
  'app.boot.settling': 'Abriendo ${appName}…',
  'app.boot.holding':
    'Esto está tardando más de lo habitual. ${appName} sigue intentándolo.',
  'app.fallback.line': 'Esto no llegó a abrirse.',
  'app.fallback.action': 'Volver a intentarlo',
  'app.fallback.action.a11y': 'Abrir esto de nuevo.',

  'nav.today': 'Hoy',
  'nav.journey': 'Diario',
  'nav.notice': 'Ecos',
  'nav.a11y': 'Secciones',

  'popup.action.close': 'Cerrar',
  'sheet.action.close': 'Cerrar',

  'greeting.morning': 'Buenos días.',
  'greeting.afternoon': 'Buenas tardes.',
  'greeting.evening': 'Buenas noches.',
  'greeting.night': 'Buenas noches.',
  'greeting.birthday.named': 'Feliz cumpleaños, ${name}.',
  'greeting.birthday': 'Feliz cumpleaños.',

  'today.held-eyebrow': 'Hoy se siente',
  'today.held.orb.a11y-hint': 'Abre lo que has guardado hoy para cambiarlo.',

  'today.first-run.unsaved': 'Tú escribes; Tides lee y conecta tus días.',
  'today.first-run.unsaved.no-word': 'Tú escribes; Tides lee y conecta tus días.',
  'today.line.first-day': 'Ya está. Eso es todo.',
  'today.line.yesterday': 'Ayer escribiste: «${quote}».',

  'today.dial.prompt.morning': 'hoy por la mañana se siente',
  'today.dial.prompt.afternoon': 'hoy se siente',
  'today.dial.prompt.evening': 'hoy por la tarde se siente',
  'today.dial.prompt.night': 'hoy por la noche se siente',
  'today.dial.hint-idle': '¿Cómo te sientes hoy?',
  'today.dial.hint-idle-first': 'Toca un punto y elige cómo te sientes',
  'today.dial.hint-chosen': 'Mantén pulsado para escribir sobre hoy',
  'today.dial.hint-holding': 'Sigue pulsando…',
  'today.dial.loading': 'cargando el día de hoy…',

  'today.reflection-modal.close': 'Cerrar lectura del cielo',

  'today.trial-welcome.title': 'Tides+',
  'today.trial-welcome.opening':
    'Tienes catorce días de Tides+ gratis, sin tarjeta ni configuración.',
  'today.trial-welcome.depth-sky': 'Un horóscopo semanal basado en tu carta natal.',
  'today.trial-welcome.depth-sky.layerOff': 'Una lectura más detenida de los días que has guardado.',
  'today.trial-welcome.depth-reflection': 'Una carta sobre tu semana.',
  'today.trial-welcome.depth-patterns': 'Patrones que aparecen al comparar tus días.',
  'today.trial-welcome.after':
    'Después de catorce días, puedes suscribirte para mantener Tides+. Los planes están en Ajustes. Tus entradas, el cielo del día y la lectura de cada entrada siguen siendo gratuitos en ${appName}.',
  'today.trial-welcome.close': 'Continuar',
  'today.trial-welcome.label': 'Prueba de Tides+',

  'today.trial-ending.fact': 'Han terminado tus catorce días gratis de Tides+.',
  'today.trial-ending.stays':
    'Tus entradas, el cielo del día y la lectura de cada entrada siguen siendo gratuitos.',
  'today.trial-ending.plus':
    'Las cartas semanales, las lecturas del cielo y las demás funciones de Tides+ requieren ahora una suscripción. Puedes ver los planes en Ajustes.',
  'today.trial-ending.cta': 'Ver los planes',
  'today.trial-ending.stay': 'Quedarme como estoy',
  'today.trial-ending.label': 'Tus catorce días con Tides+',

  'today.support.offer': 'Si hoy lo estás pasando mal, hay alguien con quien hablar.',
  'today.support.offer-a11y': 'Buscar una línea de ayuda para hablar con alguien',

  'today.mood.0': 'radiante',
  'today.mood.1': 'a gusto',
  'today.mood.2': 'bien',
  'today.mood.3': 'inquieto',
  'today.mood.4': 'triste',

  'entry.step0.dial-prompt': 'elige una palabra',
  'entry.step0.dial-hint-idle': 'Elige la que mejor te describa',
  'entry.step0.dial-hint-chosen': 'Mantén pulsado el círculo para seguir',
  'entry.step0.dial-hint-holding': 'Mantén pulsado…',
  'entry.note.placeholder': 'Escribe lo que quieras recordar de hoy…',
  'entry.note.a11y': 'Lo que llevas dentro hoy',
  'entry.prompt.body-01': '¿En qué parte del cuerpo notas hoy cómo estás?',
  'entry.prompt.body-02': '¿Cómo tienes los hombros ahora mismo?',
  'entry.prompt.body-03': '¿Cómo respiras ahora mismo?',
  'entry.prompt.body-04': '¿Cuánta energía tienes ahora mismo?',
  'entry.prompt.body-05': '¿En qué postura estás escribiendo esto?',
  'entry.prompt.body-06': '¿Hay alguna parte del cuerpo que notes tensa hoy?',
  'entry.prompt.body-07': '¿Qué parte del cuerpo notas más relajada?',
  'entry.prompt.body-08': '¿Qué tal dormiste anoche?',
  'entry.prompt.body-09': '¿Tienes las manos calientes o frías ahora mismo?',
  'entry.prompt.body-10': '¿Qué te pide el cuerpo ahora mismo?',
  'entry.prompt.body-11': 'Está lloviendo. ¿Cómo notas hoy el cuerpo?',
  'entry.prompt.body-12': 'Los días se van acortando. ¿Cómo andas de energía?',
  'entry.prompt.body-13': 'Los días se van alargando. ¿Qué tal descansas últimamente?',
  'entry.prompt.surroundings-01': '¿Qué oyes ahora mismo?',
  'entry.prompt.surroundings-02': '¿Qué luz hay ahí donde escribes?',
  'entry.prompt.surroundings-03': '¿Cómo está el aire por ahí?',
  'entry.prompt.surroundings-04': '¿Qué es lo primero que ves al levantar la vista?',
  'entry.prompt.surroundings-05': '¿Cómo se ve el cielo desde donde estás?',
  'entry.prompt.surroundings-06': '¿Cuál es el sonido más suave que oyes ahora?',
  'entry.prompt.surroundings-07': '¿Dónde estás mientras escribes esto?',
  'entry.prompt.surroundings-08': '¿A qué huele ahora mismo donde estás?',
  'entry.prompt.surroundings-09': 'Está lloviendo. ¿Cómo suena desde donde estás?',
  'entry.prompt.surroundings-10': 'Está lloviendo. ¿A qué huele el aire?',
  'entry.prompt.surroundings-11': 'Los días se van acortando. ¿Qué luz te rodea ahora?',
  'entry.prompt.surroundings-12': 'Los días se van alargando. ¿Qué luz te rodea ahora?',
  'entry.prompt.naming-01': '¿Hay alguna palabra más exacta para lo que sientes?',
  'entry.prompt.naming-02': 'Si hoy tuviera título, ¿cuál sería?',
  'entry.prompt.naming-03': '¿Sientes hoy más de una cosa a la vez?',
  'entry.prompt.naming-04': '¿Qué hay debajo de la palabra que has elegido hoy?',
  'entry.prompt.naming-05': 'Si lo que sientes fuera un lugar, ¿cuál sería?',
  'entry.prompt.naming-06': 'Si hoy fuera un cielo, ¿cómo sería?',
  'entry.prompt.naming-07': 'Lo que sientes hoy, ¿hace ruido o está callado?',
  'entry.prompt.naming-08': '¿Se ha movido hoy lo que sientes, aunque sea un poco?',
  'entry.prompt.naming-09': '¿Qué has sentido hoy de fondo?',
  'entry.prompt.naming-10': 'Está lloviendo. ¿Se parece el tiempo a lo que sientes?',
  'entry.prompt.naming-11': 'Un poco menos de luz cada día. ¿Qué palabra le pondrías a hoy?',
  'entry.prompt.naming-12': 'Cada día hay un poco más de luz. ¿Qué palabra le pondrías a hoy?',
  'entry.prompt.memory-01': '¿Hay algún momento de hoy que quieras guardar?',
  'entry.prompt.memory-02': '¿Qué es lo primero que recuerdas de hoy?',
  'entry.prompt.memory-03': '¿Qué estabas haciendo hace una hora?',
  'entry.prompt.memory-04': 'Hasta ahora, ¿qué se ha llevado la mayor parte del día?',
  'entry.prompt.memory-05': '¿Qué cosa pequeña ha pasado hoy?',
  'entry.prompt.memory-06': '¿Dónde has estado hoy, cerca o lejos?',
  'entry.prompt.memory-07': '¿En qué te has fijado hoy que otros días se te escapa?',
  'entry.prompt.memory-08': '¿Qué ha pasado hoy que no tenías previsto?',
  'entry.prompt.memory-09': 'Si hoy fuera una foto, ¿qué saldría?',
  'entry.prompt.memory-10': '¿Cuál ha sido el rato más lento de hoy?',
  'entry.prompt.memory-11': 'Los días se acortan. ¿Dónde has pasado hoy las horas de luz?',
  'entry.prompt.memory-12': 'Los días se alargan. ¿Dónde has pasado hoy las horas de luz?',
  'entry.prompt.contact-01': '¿Quién o qué te ha hecho compañía hoy?',
  'entry.prompt.contact-02': '¿Tienes hoy a alguien en la cabeza?',
  'entry.prompt.contact-03': '¿Te ha dicho hoy alguien algo que se te haya quedado?',
  'entry.prompt.contact-04': '¿A quién te gustaría contarle cómo ha ido hoy?',
  'entry.prompt.contact-05': '¿Qué te ha llegado hoy, aunque sea un instante?',
  'entry.prompt.contact-06': '¿Hay alguna conversación de hoy que todavía te acompañe?',
  'entry.prompt.contact-07': '¿A quién has visto hoy, aunque sea de pasada?',
  'entry.prompt.contact-08': '¿Qué has leído, visto o escuchado hoy?',
  'entry.prompt.contact-09': '¿Quién se te ha venido hoy a la cabeza?',
  'entry.prompt.contact-10': '¿Alguien te ha hecho hoy el día más llevadero, o más pesado?',
  'entry.prompt.contact-11': '¿Qué tipo de compañía te apetecía hoy?',
  'entry.note.nearing-limit': 'Queda poco espacio en esta página.',
  'entry.note.at-limit': 'Esta página está llena.',
  'entry.note.over-limit': 'No cabe todo en esta página. Puedes acortarlo un poco para guardarlo.',
  'entry.note.cap.haze': 'Has llegado al límite de caracteres. Acorta tu entrada para añadir más.',

  'entry.intensity.0': 'muy poco',
  'entry.intensity.1': 'un poco',
  'entry.intensity.2': 'algo',
  'entry.intensity.3': 'bastante',
  'entry.intensity.4': 'mucho',

  'entry.action.save': 'Guardar',
  'entry.action.saving': 'Guardando…',
  'entry.action.discard': 'Descartar',
  'entry.action.keep-draft': 'Guardar borrador',
  'entry.error.save': 'No se ha podido guardar ahora mismo. ¿Lo intentamos otra vez?',
  'entry.error.save.haze': 'No se ha podido guardar ahora mismo. ¿Lo intentamos otra vez?',
  'entry.kept.haze': 'Hay palabras guardadas solo en este teléfono, junto a la página de ese día.',
  'entry.day-closed.haze': 'Ese día ya ha terminado. Su página sigue como estaba.',
  'entry.dream.dial-prompt': 'este sueño, ahora',
  'entry.dream.title': 'El sueño, como lo recuerdas.',
  'entry.dream.placeholder': 'Lo que te haya quedado, aunque sea un trozo…',
  'entry.dream.a11y': 'Tu sueño',
  'entry.dream.saved.haze': 'Tu sueño queda guardado en tu Diario.',

  'entry.place.from': '${place}',
  'entry.place.from.a11y.device': 'El cielo de hoy, sobre ${place}.',
  'entry.place.from.a11y.saved': 'El cielo de hoy, sobre ${place}, el lugar que guardaste.',
  'entry.place.ask': 'Ubicación: ${place}',
  'entry.place.ask.a11y': 'Ubicación: ${place}. Cambiar.',
  'entry.place.ask.a11y-hint': 'Lee el cielo desde donde estás ahora.',
  'entry.place.ask.none': '¿Desde dónde escribes?',
  'entry.place.ask.none.a11y': 'El lugar desde donde escribes',
  'entry.place.ask.none.a11y-hint':
    'Tu teléfono te pedirá permiso para usar tu ubicación y añadir el lugar a este día.',

  'entry.intensity.title': '¿Con qué intensidad?',
  'entry.intensity.sub': 'Elige la que más se acerque.',
  'entry.compose.title': 'La entrada de hoy',
  'entry.compose.placeholder.first': '¿Qué tienes en mente?',
  'entry.compose.close': 'Cerrar',
  'entry.compose.draft': 'Borrador en este móvil',
  'entry.compose.discard': 'Borrar borrador',
  'entry.compose.discard.a11y': 'Borrar este texto',
  'entry.compose.discarded': 'Borrador borrado',
  'entry.compose.discard.undo': 'Deshacer',
  'entry.compose.discard.undo.a11y': 'Recuperar el borrador',
  'entry.compose.joined':
    'Hoy ya tiene una página. Al guardar, tus nuevas palabras se añadirán al final.',
  'entry.action.continue': 'Seguir',
  'entry.capsule.mood': '${mood}, ${intensity}',
  'entry.capsule.a11y': '${mood}, ${place}',
  'entry.capsule.mood.a11y-hint': 'Vuelve a la intensidad sin perder lo que has escrito.',
  'day.close': 'Cerrar',
  'day.back.a11y': 'Volver al Diario',
  'day.saved': 'Queda guardado.',
  'day.read-all': 'Leer todo lo que escribiste',
  'day.add-words': 'Añadir unas palabras',
  'day.edit': 'Editar la entrada de hoy',
  'day.edit.a11y-hint': 'Abre la entrada de hoy para escribir.',
  'day.reading.offline': 'Guardado en este teléfono. La lectura llegará cuando vuelva la conexión.',
  'day.kept.line':
    'Estas palabras están guardadas solo en este teléfono. No forman parte de esta página.',
  'day.kept.continue': 'Seguir escribiendo',
  'day.kept.discard': 'Borrarlas',
  'day.kept.discard.a11y': 'Borrar las palabras guardadas solo en este teléfono',

  'journey.heading': 'Diario',
  'journey.sub': 'Tus días, uno detrás de otro.',
  'journey.back.eyebrow.week': 'Hace una semana · ${weekday} ${day}',
  'journey.back.eyebrow.month': 'Hace un mes · ${weekday} ${day}',
  'journey.back.eyebrow.year': 'Hace un año · ${weekday} ${day}',
  'journey.day.open.a11y': 'Abrir el día del ${date}',
  'journey.night.last': 'Anoche',
  'journey.night.eyebrow': 'La noche del ${weekday}',
  'journey.night.door': 'Anotar un sueño',
  'journey.night.before': 'La noche antes',
  'journey.night.open.a11y': 'Abrir el sueño de la noche del ${date}',
  'journey.night.door.a11y': 'Anotar el sueño de la noche del ${date}',
  'journey.night.intro.title': 'Las noches, ahora también',
  'journey.night.intro.body': 'Si alguna mañana te acuerdas de un sueño, puedes anotarlo entre tus días.',
  'journey.night.intro.yes': 'Anotar sueños',
  'journey.night.intro.not-now': 'Ahora no',
  'dream.compose.eyebrow': 'Anoche',
  'dream.word-row.a11y': 'Palabra para este sueño',
  'dream.page.title': 'La noche del ${before} al ${after}',
  'dream.page.between.title': 'Entre dos días',
  'dream.page.between.sub': 'El día que viviste y el que empezaba.',
  'dream.page.before': 'El día de antes · ${date}',
  'dream.page.after': 'El día de después · ${date}',
  'dream.page.edit': 'Editar el sueño',
  'dream.kept.line': 'Estas palabras están guardadas solo en este teléfono. No forman parte de este sueño.',
  'dream.kept.removed': 'Soltadas',
  'dream.page.error': 'No se ha podido mostrar este sueño. ¿Lo intentamos otra vez?',
  'journey.empty.line1': 'Tus entradas aparecen aquí.',
  'journey.empty.body': 'Cada entrada conserva su fecha, tu palabra de ánimo y su lectura, si las lecturas están activadas.',
  'journey.empty.cta': 'Escribir la entrada de hoy',
  'journey.error': 'No se ha podido cargar tu diario.',
  'journey.loading': 'Cargando tus entradas…',
  'journey.date.today-suffix': 'Hoy',
  'journey.date.yesterday-suffix': 'Ayer',
  'journey.date.weekday.short.0': 'Dom',
  'journey.date.weekday.short.1': 'Lun',
  'journey.date.weekday.short.2': 'Mar',
  'journey.date.weekday.short.3': 'Mié',
  'journey.date.weekday.short.4': 'Jue',
  'journey.date.weekday.short.5': 'Vie',
  'journey.date.weekday.short.6': 'Sáb',
  'journey.date.weekday.long.0': 'domingo',
  'journey.date.weekday.long.1': 'lunes',
  'journey.date.weekday.long.2': 'martes',
  'journey.date.weekday.long.3': 'miércoles',
  'journey.date.weekday.long.4': 'jueves',
  'journey.date.weekday.long.5': 'viernes',
  'journey.date.weekday.long.6': 'sábado',
  'journey.sky.moon-in': 'Luna en ${sign}',
  'journey.sky.moon-phase-in-sign': '${phase} en ${sign}',
  'journey.section.thisWeek': 'esta semana',
  'journey.section.lastWeek': 'semana pasada',
  'journey.special.weekly.title': 'La carta de la semana',
  'journey.special.weekly.climate': 'cómo fueron esos días',
  'journey.special.weekly.range': 'del ${start} al ${end}',
  'journey.special.weekly.range.same-month': '${startDay}–${endDay} ${month}',
  'journey.special.weekly.range.cross-month': '${startDay} ${startMonth}–${endDay} ${endMonth}',
  'journey.special.weekly.range.cross-year': '${startDay} ${startMonth}–${endDay} ${endMonth} ${year}',
  'journey.special.weekly.seam-title': 'Leer la carta',
  'journey.special.weekly.a11y-hint': 'Abre la carta completa',
  'journey.special.anniversary.title.year': 'tu entrada de hace un año',
  'journey.special.anniversary.title.month': 'tu entrada de hace un mes',
  'journey.special.anniversary.title.week': 'tu entrada de hace una semana',
  'journey.special.anniversary.title.place.year': 'tu entrada de hace un año, en ${place}',
  'journey.special.anniversary.title.place.month': 'tu entrada de hace un mes, en ${place}',
  'journey.special.anniversary.title.place.week': 'tu entrada de hace una semana, en ${place}',
  'journey.special.anniversary.a11y-hint': 'Abre la entrada completa',
  'journey.special.anniversary.added-label.week': 'La semana pasada, añadiste…',
  'journey.special.anniversary.added-label.month': 'El mes pasado, añadiste…',
  'journey.special.anniversary.added-label.year': 'El año pasado, añadiste…',
  'journey.special.anniversary.added-label.place.week': 'La semana pasada, en ${place}, añadiste…',
  'journey.special.anniversary.added-label.place.month': 'El mes pasado, en ${place}, añadiste…',
  'journey.special.anniversary.added-label.place.year': 'El año pasado, en ${place}, añadiste…',
  'journey.special.anniversary.fallback': '${skyPhrase} — ese día se sentía ${mood}.',
  'journey.special.anniversary.fallback-no-sky': 'Ese día se sentía ${mood}.',
  'journey.entry.light-bucket.plain.full-light': 'de día',
  'journey.entry.light-bucket.plain.dark': 'de noche',
  'journey.dream.label': 'Un sueño',
  'journey.dream.a11y': 'Un sueño que trajiste este día',
  'journey.special.seam.hint.toAnniversary.year': 'toca para hace un año',
  'journey.special.seam.hint.toAnniversary.month': 'toca para hace un mes',
  'journey.special.seam.hint.toAnniversary.week': 'toca para hace una semana',
  'journey.special.seam.hint.toWeekly': 'toca para ver esta semana',
  'journey.special.seam.hint.open.memory': 'toca para leerla entera',
  'journey.special.seam.hint.open.weekly': 'Toca para leer la carta',
  'journey.special.echo.seam-title.moon': 'Como la luna de esta noche — escribiste…',
  'journey.special.echo.seam-title.weather': 'Un cielo como el de hoy — escribiste…',
  'journey.special.echo.seam-title.mood': 'Un día parecido a este — escribiste…',
  'journey.special.echo.seam-title.sky': 'Bajo un cielo así, escribiste…',
  'journey.special.echo.title': 'tu última entrada con un cielo parecido',
  'journey.special.echo.a11y-hint': 'Abre la entrada completa',
  'journey.special.seam.hint.toEcho': 'toca para un cielo parecido',
  'journey.special.thread.title': 'un tema sobre el que escribiste',
  'journey.special.thread.lead.week': 'Hace cosa de una semana, escribiste sobre ${label}.',
  'journey.special.thread.lead.two-weeks': 'Hace unas dos semanas, escribiste sobre ${label}.',
  'journey.special.thread.lead.weeks': 'Hace unas semanas, escribiste sobre ${label}.',
  'journey.special.thread.lead.month': 'Hace más de un mes, escribiste sobre ${label}.',
  'journey.special.thread.invite': 'Si todavía piensas en ello, puedes escribir sobre ello hoy.',
  'journey.special.seam.hint.toThread': 'toca para ver un tema anterior',
  'journey.special.seam.hint.open.thread': 'toca para leer ese día',
  'journey.special.thread.a11y-hint': 'Abre ese día en tu Diario',

  'journey.light.recap.heaviest-day':
    'Tu entrada más pesada de esta semana fue el ${weekday}.',
  'journey.light.recap.heaviest-today':
    'Tu entrada más pesada de esta semana fue la de hoy.',
  'journey.light.recap.lightest-day':
    'Tu entrada más ligera de esta semana fue el ${weekday}.',
  'journey.light.recap.lightest-today':
    'Tu entrada más ligera de esta semana fue la de hoy.',
  'journey.light.recap.steadiest-stretch':
    'Últimamente, tu ánimo se ha mantenido estable.',
  'journey.light.recap.calmer-range':
    'Últimamente, la mayoría de tus entradas han sido más ligeras.',
  'journey.light.recap.varied-week':
    'Esta semana, tus entradas han ido de ligeras a pesadas.',
  'journey.light.recap.carrying-more':
    'Tus entradas recientes han sido más pesadas que las anteriores.',
  'journey.light.invite.rain-run': 'Lleva días lloviendo. ¿Cómo te sienta?',
  'journey.light.invite.grey-still':
    'Llevamos varios días nublados. ¿Cómo te han sentado?',
  'journey.light.invite.first-warm':
    'Hoy hace más calor que en días anteriores. ¿Has notado algún cambio?',
  'journey.light.invite.wind': 'Hoy hace viento. ¿Cómo te sienta?',
  'journey.light.invite.heat':
    'El calor se ha instalado estos días. ¿Cómo lo llevas?',
  'journey.light.invite.moon-full':
    'Esta noche hay luna llena. ¿Has notado algo diferente hoy?',
  'journey.light.invite.moon-new':
    'Esta noche hay luna nueva. ¿Sientes que algo está empezando?',
  'journey.light.invite.moon-waxing':
    'La luna se va llenando, noche a noche. ¿Cómo lo vives estos días?',
  'journey.light.invite.moon-waning':
    'La luna está menguando. ¿Has notado algún cambio estos días?',

  'notice.title': 'Ecos',
  'notice.context.rubric': 'el tiempo y la luz a tu alrededor',
  'notice.sky.rubric': 'el cielo de hoy y tu carta natal',
  'notice.sky.date.until': 'hasta el ${day}',
  'notice.sky.date.until.far': 'hasta el ${day} ${month}',
  'notice.sky.date.on.far': '${day} ${month}',
  'notice.sky.eyebrow.aspect': 'ASPECTO',
  'notice.sky.eyebrow.passage': 'EN UN SIGNO',
  'notice.sky.eyebrow.turning': 'CAMBIO DE RUMBO',
  'notice.sky.eyebrow.meeting': 'ENCUENTRO',
  'notice.sky.contact.a11y.expand': 'Abre la lectura completa.',
  'notice.frame.closest': 'Más cerca el ${date}.',

  'notice.horoscope.rubric': 'Tu lectura semanal del cielo',
  'notice.horoscope.eyebrow': 'Esta semana · ${range}',
  'notice.horoscope.pending': 'Preparando tu lectura del cielo…',
  'notice.horoscope.read-whole': 'Leer la lectura del cielo',
  'notice.horoscope.a11y.expand': 'Abre la lectura completa del cielo.',
  'notice.horoscope.share': 'Compartir',
  'notice.horoscope.share.preparing': 'preparando…',
  'notice.horoscope.share.failed': 'no se ha compartido',
  'notice.horoscope.share.a11y':
    'Prepara una imagen de la lectura del cielo de esta semana para compartir.',
  'notice.horoscope.card.ai-marker':
    'Los datos del cielo se calculan. Esta lectura del cielo se ha escrito con IA.',
  'notice.horoscope.card.disclaimer':
    'Una lectura del cielo, sin predicciones ni consejos.',
  'notice.horoscope.share.disclosure':
    'Esta tarjeta solo incluye la lectura del cielo y el nombre de ${appName}. No incluye tu nombre, tus datos de nacimiento ni nada de lo que has escrito. Tú eliges dónde compartirla.',

  'notice.patterns.rubric': 'tus días',
  'notice.patterns.eyebrow': 'UN PATRÓN',
  'notice.patterns.eyebrow.plural': 'PATRONES',
  'notice.gathering.presence.zero.v1':
    'Puedes empezar a escribir cuando quieras. Esta noche la Luna está en ${sign}.',
  'notice.gathering.presence.zero.v2':
    'Todavía no has guardado ninguna entrada. Esta noche la Luna está en ${sign}.',
  'notice.gathering.presence.one.v1':
    'Ya has guardado tu primera entrada. Esta noche la Luna está en ${sign}.',
  'notice.gathering.presence.one.v2':
    'Ya has guardado tu primera entrada. Ahora la Luna está en ${sign}.',
  'notice.gathering.presence.zero.core.v1': 'Puedes empezar a escribir cuando quieras.',
  'notice.gathering.presence.zero.core.v2':
    'Todavía no has guardado ninguna entrada. Puedes empezar cuando quieras.',
  'notice.gathering.presence.one.core.v1':
    'Ya has guardado tu primera entrada.',
  'notice.gathering.presence.one.core.v2': 'La primera noche ya está guardada aquí.',
  'notice.gathering.presence.early.v1':
    'Ya has guardado entradas de ${count} noches.',
  'notice.gathering.presence.early.v2': 'Tienes entradas de ${count} noches.',
  'notice.gathering.presence.early.v3':
    'Has guardado ${count} noches con el cielo de cada una.',
  'notice.gathering.presence.held.signs.v1':
    'Has guardado ${count} noches. Desde entonces, la Luna ha pasado por ${signs} signos.',
  'notice.gathering.presence.held.moons.v1':
    'Has guardado ${count} noches. Desde la primera, la Luna se ha llenado ${moons}.',
  'notice.gathering.presence.held.around.v1':
    'Desde que empezaste a escribir, la Luna ha completado un ciclo. Has guardado ${count} noches.',
  'notice.gathering.presence.held.witness.v1':
    'Has escrito en ${count} noches, con ${phasePair} entre las fases que has visto.',

  'notice.gathering.noticing.heaviest-day.v1':
    'En el último mes, tu entrada más pesada fue un ${weekday}.',
  'notice.gathering.noticing.heaviest-today.v1':
    'En el último mes, tu entrada más pesada fue la de hoy.',
  'notice.gathering.noticing.lightest-day.v1':
    'En el último mes, tu entrada más ligera fue un ${weekday}.',
  'notice.gathering.noticing.lightest-today.v1':
    'En el último mes, tu entrada más ligera fue la de hoy.',

  'notice.gathering.phasepair.thin-half': 'una luna fina y una media luna',
  'notice.gathering.phasepair.thin-full': 'una luna fina y una luna llena',
  'notice.gathering.phasepair.thin-dark': 'una luna fina y un cielo oscuro',
  'notice.gathering.phasepair.half-full': 'una media luna y una luna llena',
  'notice.gathering.phasepair.half-dark': 'una media luna y un cielo oscuro',
  'notice.gathering.phasepair.full-dark': 'una luna llena y un cielo oscuro',

  'notice.gathering.count.2': 'dos',
  'notice.gathering.count.3': 'tres',
  'notice.gathering.count.4': 'cuatro',
  'notice.gathering.count.5': 'cinco',
  'notice.gathering.count.6': 'seis',
  'notice.gathering.count.7': 'siete',
  'notice.gathering.count.8': 'ocho',
  'notice.gathering.count.9': 'nueve',
  'notice.gathering.count.10': 'diez',
  'notice.gathering.count.11': 'once',
  'notice.gathering.count.12': 'doce',
  'notice.gathering.count.13': 'trece',
  'notice.gathering.count.14': 'catorce',
  'notice.gathering.count.15': 'quince',
  'notice.gathering.count.16': 'dieciséis',
  'notice.gathering.count.17': 'diecisiete',
  'notice.gathering.count.18': 'dieciocho',
  'notice.gathering.count.19': 'diecinueve',
  'notice.gathering.count.20': 'veinte',

  'notice.gathering.count.around.30': 'unas treinta',
  'notice.gathering.count.around.40': 'unas cuarenta',
  'notice.gathering.count.around.50': 'unas cincuenta',
  'notice.gathering.count.around.60': 'unas sesenta',
  'notice.gathering.count.around.70': 'unas setenta',
  'notice.gathering.count.around.80': 'unas ochenta',
  'notice.gathering.count.around.90': 'unas noventa',
  'notice.gathering.count.around.100': 'unas cien',

  'notice.gathering.count.band.20': 'más de veinte',
  'notice.gathering.count.band.50': 'más de cincuenta',
  'notice.gathering.count.band.100': 'más de cien',

  'notice.gathering.signs.3': 'tres',
  'notice.gathering.signs.4': 'cuatro',
  'notice.gathering.signs.5': 'cinco',
  'notice.gathering.signs.6': 'seis',
  'notice.gathering.signs.7': 'siete',
  'notice.gathering.signs.8': 'ocho',
  'notice.gathering.signs.9': 'nueve',
  'notice.gathering.signs.10': 'diez',
  'notice.gathering.signs.11': 'once',

  'notice.gathering.moons.1': 'una vez',
  'notice.gathering.moons.2': 'dos veces',
  'notice.gathering.moons.3': 'tres veces',
  'notice.gathering.moons.several': 'varias veces',

  'notice.noticing.recap.heaviest-day':
    'Esta semana, tu entrada más pesada fue el ${weekday}.',
  'notice.noticing.recap.heaviest-today':
    'Esta semana, tu entrada más pesada fue la de hoy.',
  'notice.noticing.recap.lightest-day':
    'Esta semana, tu entrada más ligera fue el ${weekday}.',
  'notice.noticing.recap.lightest-today':
    'Esta semana, tu entrada más ligera fue la de hoy.',
  'notice.noticing.recap.steadiest-stretch':
    'Este último mes, tu ánimo apenas ha cambiado.',
  'notice.noticing.recap.calmer-range':
    'En el último mes, la mayoría de tus entradas han sido más ligeras.',
  'notice.noticing.recap.varied-range':
    'Esta semana has tenido días muy diferentes: algunos más tranquilos y otros más difíciles.',
  'notice.noticing.recap.carrying-more':
    'En el último mes, tus entradas recientes han sido más pesadas que las anteriores.',













  'notice.sky.contact.aspect.conjunction.applying.v1':
    'La conjunción se acerca. Puede que notes una relación más clara entre dos aspectos de tu vida.',
  'notice.sky.contact.aspect.conjunction.separating.v1':
    'La conjunción ya ha pasado. Puede que estés asimilando lo que notaste durante el encuentro.',
  'notice.sky.contact.aspect.sextile.applying.v1':
    'El sextil se acerca. Puede que algo te resulte más fácil de lo habitual.',
  'notice.sky.contact.aspect.sextile.separating.v1':
    'El sextil ya ha pasado. Puede que todavía notes esa facilidad.',
  'notice.sky.contact.aspect.square.applying.v1':
    'La cuadratura se acerca. Puede que notes tensión entre dos necesidades distintas.',
  'notice.sky.contact.aspect.square.separating.v1':
    'La cuadratura ya ha pasado. Puede que la tensión empiece a bajar.',
  'notice.sky.contact.aspect.trine.applying.v1':
    'El trígono se acerca. Puede que algunas cosas fluyan con más facilidad.',
  'notice.sky.contact.aspect.trine.separating.v1':
    'El trígono ya ha pasado. Puede que esa facilidad aún se note.',
  'notice.sky.contact.aspect.opposition.applying.v1':
    'La oposición se acerca. Puede que te cueste conciliar dos necesidades distintas.',
  'notice.sky.contact.aspect.opposition.separating.v1':
    'La oposición ya ha pasado. Puede que ahora veas más claro lo que estaba en tensión.',

  'notice.sky.angle.asc': 'Ascendente',
  'notice.sky.angle.mc': 'Medio Cielo',
  'notice.sky.contact.lunation-word.new': 'Nueva',
  'notice.sky.contact.lunation-word.full': 'Llena',








  'notice.pressure.falling.v1': 'La presión del aire es menor que en tu última entrada. Hay quien nota el cambio.',
  'notice.pressure.falling.v2':
    'La presión ha bajado desde que escribiste. Hay quien nota la diferencia.',
  'notice.pressure.falling.v3': 'Desde tu última entrada, la presión del aire ha bajado. Puede que lo notes o puede que no.',
  'notice.pressure.rising.v1': 'La presión del aire es mayor que en tu última entrada. Hay quien nota el cambio.',
  'notice.pressure.rising.v2':
    'La presión ha subido desde que escribiste. Hay quien nota la diferencia.',
  'notice.pressure.rising.v3':
    'Desde tu última entrada, la presión del aire ha subido. Puede que lo notes o puede que no.',


  'you.done': 'Hecho',
  'settings.saved.haze': 'Guardado.',
  'settings.save.error.haze': 'No se ha podido guardar ahora mismo. ¿Lo intentamos otra vez?',
  'settings.save.unmet.haze': 'No se ha guardado ahora mismo. Vuelve cuando quieras.',
  'you.sign-out': 'Cerrar sesión',
  'you.sign-out.prompt': 'Tus entradas se quedan. Puedes volver cuando quieras.',
  'you.sign-out.confirm.arm': 'Cerrar sesión',
  'you.version': '${appName}',

  'you.account.header': 'Cuenta',
  'you.account.email.label': 'Correo',
  'you.account.name.label': 'Nombre',
  'you.account.name.prompt': '¿Cómo te llamamos?',
  'you.account.email.prompt': 'Así inicias sesión.',
  'you.account.email.aside': 'Todavía no puedes cambiar el correo de tu cuenta.',

  'you.appearance.header': 'Apariencia',
  'you.appearance.language.label': 'Idioma',
  'you.appearance.language.prompt': 'Elige un idioma.',
  'you.appearance.language.option.en': 'English',
  'you.appearance.language.option.es': 'Español',
  'you.appearance.language.option.pt-br': 'Português',
  'you.appearance.theme.label': "Tema",
  'you.appearance.theme.prompt': "Claro u oscuro.",
  'you.appearance.theme.option.dark': "Oscuro",
  'you.appearance.theme.option.light': "Claro",

  'you.reflection.header': 'Lectura',
  'you.reflection.lens.label': 'Tu lectura de ${appName}',
  'you.reflection.lens.prompt': 'Elige el enfoque de las nuevas lecturas.',
  'you.reflection.lens.prompt.off': 'Las lecturas están desactivadas. Este enfoque se aplicará si las activas.',
  'you.reflection.lens.option.gestalt': 'Lo que sientes ahora',
  'you.reflection.lens.option.psychoanalysis': 'Lo que se repite',
  'you.reflection.lens.option.cbt': 'El pensamiento de fondo',
  'you.reflection.lens.option.neo-spiritual': 'El día a tu lado',

  'you.sky.header': 'Cielo',
  'you.sky.location.label': 'Ubicación',
  'you.sky.location.prompt': '¿Dónde estás ahora mismo?',
  'you.sky.location.a11y': 'Dónde estás ahora',

  'you.birth.header': 'Datos de nacimiento',
  'you.birth.astrology.label': 'Astrología',
  'you.birth.astrology.aside.on':
    'Tu carta natal se usa para las lecturas del cielo en Ecos y la información de tu página Tú.',
  'you.birth.astrology.aside.off':
    'Con tu fecha, hora y lugar de nacimiento, podemos calcular tu carta natal.',
  'you.birth.astrology.incomplete.haze':
    'La astrología está desactivada hasta que completes tus datos de nacimiento.',
  'you.birth.date.label': 'Fecha',
  'you.birth.date.prompt': 'Tu fecha de nacimiento.',
  'you.birth.time.label': 'Hora',
  'you.birth.time.prompt': 'Tu hora de nacimiento.',
  'you.birth.place.label': 'Lugar',
  'you.birth.place.prompt': 'Tu lugar de nacimiento.',
  'you.birth.remove.label': 'Borrar datos natales',
  'you.birth.remove.prompt': 'Borra tu fecha, hora y lugar de nacimiento.',
  'you.birth.remove.aside': 'Esto no se puede deshacer.',
  'you.birth.remove.body':
    'Se borran tu fecha, hora y lugar de nacimiento, tu carta natal y tu historia natal. También se desactiva la astrología. Tus entradas, sus lecturas, tus cartas y las lecturas del cielo guardadas se conservan.',
  'you.birth.remove.hold': 'Mantener para borrar',
  'you.birth.remove.holding': 'Sigue pulsando…',
  'you.birth.remove.failed.haze':
    'No se han podido eliminar tus datos de nacimiento ahora mismo. Vuelve cuando quieras.',
  'you.birth.remove.done.haze': 'Tus datos de nacimiento ya no están.',
  'you.birth.remove.keep': 'Quedarme con mis datos de nacimiento',
  'you.birth.hint.off': 'La astrología se activa cuando están tu fecha, hora y lugar de nacimiento.',
  'you.birth.lock': 'Estos datos de nacimiento ya están fijados.',
  'you.birth.date.revisit': 'Revisar esta fecha',
  'you.birth.date.reanchor.prompt': 'Cámbiala solo si la fecha anterior era incorrecta.',
  'you.birth.date.reanchor.arm': 'Continuar',
  'you.birth.date.reanchor.confirm': '¿Usar esta fecha para tu carta natal?',
  'you.birth.date.reanchor.aside': 'La carta natal se volverá a calcular con esta fecha.',
  'you.birth.date.reanchor.commit': 'Guardar fecha',
  'you.birth.date.a11y.day': 'Día',
  'you.birth.date.a11y.month': 'Mes',
  'you.birth.date.a11y.year': 'Año',
  'you.birth.place.a11y': 'Dónde naciste',
  'you.birth.date.month.short.jan': 'Ene',
  'you.birth.date.month.short.feb': 'Feb',
  'you.birth.date.month.short.mar': 'Mar',
  'you.birth.date.month.short.apr': 'Abr',
  'you.birth.date.month.short.may': 'May',
  'you.birth.date.month.short.jun': 'Jun',
  'you.birth.date.month.short.jul': 'Jul',
  'you.birth.date.month.short.aug': 'Ago',
  'you.birth.date.month.short.sep': 'Sep',
  'you.birth.date.month.short.oct': 'Oct',
  'you.birth.date.month.short.nov': 'Nov',
  'you.birth.date.month.short.dec': 'Dic',

  'you.data.header': 'Tus datos',
  'you.data.export.label': 'Exportar mis datos',
  'you.data.export.prompt': 'Una copia de todo lo que has escrito.',
  'you.data.export.aside': 'Te prepararemos un JSON con todo lo que has escrito.',
  'you.data.export.failed.haze': 'No hemos podido exportar tus datos ahora mismo. Puedes volver a intentarlo cuando quieras.',
  'you.data.delete.label': 'Eliminar cuenta',
  'you.data.delete.prompt': 'Se eliminarán tu cuenta y todos sus datos.',
  'you.data.delete.aside': 'Esto borra todo. No podremos recuperarlo.',
  'you.data.delete.failed.haze': 'No se ha podido eliminar la cuenta ahora mismo. Vuelve cuando quieras.',
  'you.data.delete.subscription.aside':
    'Eliminar tu cuenta no cancela tu suscripción a Tides+ — seguirá renovándose a través de Google Play o del App Store hasta que la canceles allí. Conviene cancelarla primero, desde los ajustes de suscripción de tu tienda.',
  'you.data.delete.subscription.manage': 'Abrir los ajustes de suscripción',
  'you.data.delete.subscription.manage-hint':
    'Abre los ajustes de suscripción de tu tienda',

  // PLACEHOLDER (EN) — pending psychologist + legal-translator wave. These
  // carry Article 9(2)(a) / Art. 11 LGPD weight and must be natively authored,
  // not auto-translated. PT-BR additionally needs the separate Art. 33, VIII
  // international-transfer line.
  'you.data.ai.label': 'Lecturas con IA',
  'you.data.ai.prompt': 'Activadas de serie. Puedes desactivarlas cuando quieras.',
  'you.data.ai.prompt-ios': 'Tú eliges. Puedes cambiarlo cuando quieras.',
  'you.data.ai.aside':
    'Cuando están activadas, ${appName} envía lo que escribes — junto con tu ánimo y el cielo del día — a un proveedor de IA fuera de Europa, para escribir tu lectura del día y para revisarlo en busca de señales de que puedas estar en crisis. Cuando están desactivadas, no se envía nada de lo que escribes. La Política de privacidad dice quién es ese proveedor y qué guarda.',
  'you.data.ai.aside-ios':
    'Cuando están activadas, ${appName} envía a OpenAI en Estados Unidos lo que escribes, tu ánimo, el contexto del tiempo y de la luna, y datos breves de entradas anteriores para crear tu lectura diaria y hacer una comprobación de seguridad. Si están desactivadas, tus entradas se guardan y nada de esto se envía a OpenAI.',
  'you.data.ai.toast.on':
    'Activadas. Lo que escribes se envía a un proveedor de IA para escribir tu lectura del día.',
  'you.data.ai.toast.off': 'Desactivadas. No se envía nada de lo que escribes.',

  'you.data.resurfacing.label': 'Recordar entradas anteriores',
  'you.data.resurfacing.prompt': 'Algunos días pasados vuelven a aparecer en tu Diario.',
  'you.data.resurfacing.aside':
    'Pueden volver días de hace una semana, un mes o un año, y entradas que conectan con el presente. Si lo desactivas, dejan de aparecer estos recuerdos. Tus entradas siguen en el Diario.',
  'you.data.awareness.label': 'Lo que ${appName} va notando',
  'you.data.awareness.prompt': 'Impresiones que se van formando en tus días. Tú decides cuáles se quedan.',
  'you.data.awareness.toast.on': 'Activado. ${appName} va notando despacio, semana a semana.',
  'you.data.awareness.toast.off': 'Desactivado. Se ha borrado lo que ${appName} notó, con tus respuestas.',
  'awareness.consent.title':
    'Lo que tus entradas pueden mostrarte',
  'awareness.consent.purpose':
    'Con las semanas, ${appName} va notando cómo cambian tus días y qué temas suelen acompañar a tu ánimo. Y te muestra lo que va encontrando.',
  'awareness.consent.reads':
    'Lee el ánimo que eliges y cuándo, y los temas de tus entradas de los últimos seis meses — nunca tus palabras en sí.',
  'awareness.consent.private':
    'Solo lo ves tú.',
  'awareness.consent.off':
    'Puedes desactivarlo cuando quieras en Ajustes. Eso borra lo que haya ido notando.',
  'awareness.consent.accept':
    'Activarlo',
  'awareness.consent.accept.a11y':
    'Activa Lo que ${appName} va notando.',
  'awareness.consent.decline':
    'Omitir',
  'awareness.consent.decline.a11y':
    'Cierra esto. No cambia nada más, y puedes activarlo más adelante en Ajustes.',
  'awareness.consent.failed': 'No se pudo activar ahora. ¿Lo intentas de nuevo?',
  'you.data.dreams.label': 'Sueños',
  'you.data.dreams.prompt': 'Un sitio en el Diario para anotar los sueños, entre tus días.',
  'you.data.dreams.a11y-hint': 'Añade al Diario una puerta para anotar el sueño de anoche, entre dos días.',
  'you.data.dreams.toast.on': 'Activado. Puedes anotar el sueño de anoche desde el Diario.',
  'you.data.health.label': 'App Salud',
  'you.data.health.prompt': 'Guarda también en la app Salud tu ánimo de cada día — nunca lo que escribes.',
  'you.data.health.aside': 'Si lo activas, las entradas con una palabra de ánimo elegida pueden añadir un registro de estado de ánimo a Salud de Apple: lo agradable o desagradable que fue el día y, para algunos ánimos, un sentimiento. Lo que escribes no se añade a Salud de Apple. Al desactivarlo, los registros anteriores se conservan en Salud.',
  'you.data.health.a11y-hint': 'Guarda tu ánimo del día en Salud cada vez que lo registras.',
  'you.data.health.toast.on': 'Activado. Tu ánimo de cada día se guardará también en Salud.',
  'you.data.health.toast.off': 'Desactivado. Ya no se guarda nada nuevo en Salud.',
  'you.data.health.denied': '${appName} no tiene acceso a Salud. Si quieres activarlo, está en Ajustes › Privacidad y seguridad › Salud.',
  'you.data.health.denied.row': '${appName} no tiene acceso a Salud.',

  'today.insight.waiting': 'la lectura va tomando forma',
  'today.insight.waiting.slow': 'la lectura sigue tomando forma',
  'today.insight.waiting.long': 'la lectura estará aquí cuando esté lista',
  'today.insight.waiting.rest': 'Tu entrada está guardada. La lectura aparecerá aquí.',
  'today.insight.off': 'Tu entrada se ha guardado. Las lecturas están desactivadas.',
  'day.reading.off': 'Las lecturas están desactivadas.',
  'today.insight.cue': 'Léela',
  'today.arrival.open': 'Seguir leyendo',

  'today.insight.support.title': 'Si hoy pesa, no estás en esto a solas.',
  'today.insight.support.body':
    'Hay días más difíciles que otros. Si hoy es uno de ellos, hablar con alguien puede ayudar. Hay líneas de apoyo gratuitas y confidenciales si quieres hablar.',

  'today.insight.card.a11y-hint': 'Abre la lectura completa.',

  'you.support.header': 'Soporte',
  'you.support.resources.label': '¿Necesitas hablar con alguien?',
  'you.support.resources.prompt':
    'Si lo estás pasando mal, puedes hablar con alguien.',
  'you.support.resources.aside':
    'findahelpline.com reúne líneas de ayuda gratuitas y confidenciales de tu país, en tu idioma.',
  'you.support.resources.find-line': 'Buscar una línea de ayuda',
  'you.support.resources.emergency':
    'Si estás en peligro ahora mismo, llama a los servicios de emergencia de tu zona.',
  'you.support.resources.disclaimer':
    '${appName} no es un servicio de crisis y no puede contactar con los servicios de emergencia por ti.',
  'you.support.feedback.label': 'Enviar comentarios',
  'you.support.feedback.prompt': 'Cuéntanos lo que estés pensando. Leemos cada nota.',
  'you.support.feedback.arm': 'Toca para abrir el correo',
  'you.support.feedback.aside': 'Abriremos tu app de correo con una plantilla corta.',
  'you.support.feedback.fallback': 'Escríbenos a ${email} — lo veremos.',
  'you.support.feedback.mail.subject': '[${appName} Beta] Comentarios',
  'you.support.feedback.mail.body':
    '\n\n---\nApp: ${version}\nPlataforma: ${platform} ${osVersion}\nIdioma: ${locale}',

  'you.legal.header': 'Términos y privacidad',
  'you.legal.prompt': 'Consulta los términos y cómo tratamos tus datos.',
  'you.legal.terms.label': 'Términos de uso',
  'you.legal.privacy.label': 'Política de privacidad',
  'you.legal.open-hint': 'Se abre en tu navegador',
  'you.legal.aside': 'Los dos se abren en tu navegador.',
  'you.legal.failed':
    'No hemos podido abrirlo ahora mismo. Los dos están en tidesjournal.app.',

  'you.notifications.header': 'Notificaciones',
  'you.notifications.master.label': 'Permitir notificaciones',
  'you.notifications.master.prompt': 'Eliges qué llega y con qué frecuencia.',
  'you.notifications.master.aside':
    'Puedes activar cada tipo de aviso por separado. El recordatorio diario llegará a la hora que elijas.',
  'you.notifications.master.aside.disabled':
    'Las notificaciones están bloqueadas en el teléfono. Si quieres activarlas, cambia el permiso en sus ajustes.',
  'you.notifications.master.aside.open-settings': 'Abrir los ajustes del teléfono',
  'you.notifications.master.aside.open-settings-hint':
    'Abre los ajustes de tu teléfono',
  'you.notifications.master.aside.pending':
    '${appName} aún no ha pedido permiso para enviar notificaciones. Puedes decidirlo ahora y cambiarlo más adelante en los ajustes del teléfono.',
  'you.notifications.master.aside.allow': 'Pedir permiso',
  'you.notifications.master.aside.allow-hint':
    'El teléfono te preguntará si quieres permitir las notificaciones',
  'you.notifications.moon-phase.label': 'Fase lunar',
  'you.notifications.moon-phase.aside':
    'Un aviso cuando haya luna nueva, llena o cuarto creciente o menguante.',
  'you.notifications.moon-sign.label': 'Signo lunar',
  'you.notifications.moon-sign.prompt': 'Cuando la luna entra en un signo nuevo.',
  'you.notifications.moon-sign.aside':
    'Un aviso cuando la Luna cambie de signo, cada dos o tres días aproximadamente.',
  'you.notifications.new-insight.label': 'Novedades en Ecos',
  'you.notifications.new-insight.prompt': 'Cuando aparece un patrón nuevo en Ecos, o una lectura del cielo si has activado esa opción.',
  'you.notifications.new-insight.aside': 'Cuando aparece un patrón nuevo o una lectura del cielo en Ecos. Como máximo, dos avisos por semana entre Ecos y la fase lunar.',
  'you.notifications.new-insight.layerOff.aside': 'Cuando aparece en Ecos un nuevo patrón en tus días. Como máximo dos avisos por semana entre Ecos y la fase lunar.',
  'you.notifications.daily-reminder.label': 'Un momento para escribir',
  'you.notifications.daily-reminder.aside':
    'Un recordatorio a la hora que elijas, como máximo una vez al día. No llega si ya has guardado el día o hay otro aviso.',
  'you.notifications.daily-reminder.hour-value': 'a las ${hour}',
  'you.notifications.toggle.on': 'Sí',
  'you.notifications.toggle.off': 'No',
  'you.notifications.state.pending': 'pendiente de permiso',
  'you.notifications.state.blocked': 'bloqueadas en el teléfono',

  'notify.moon-phase.new.title': 'Luna nueva esta noche.',
  'notify.moon-phase.new.body': 'Empieza un ciclo lunar nuevo. Algunas personas se sienten más reservadas en esta fase. ${appName} está aquí si te apetece escribir.',
  'notify.moon-phase.first-quarter.title': 'Cuarto creciente esta noche.',
  'notify.moon-phase.first-quarter.body': 'La luna va a medio camino de llenarse. Hay quien nota que las cosas cogen ritmo estos días.',
  'notify.moon-phase.full.title': 'Luna llena esta noche.',
  'notify.moon-phase.full.body': 'Con la luna llena, algunas personas notan emociones más intensas o duermen peor. Sea cual sea tu día, ${appName} está aquí.',
  'notify.moon-phase.third-quarter.title': 'Cuarto menguante esta noche.',
  'notify.moon-phase.third-quarter.body': 'La luna mengua de vuelta hacia la nueva. Hay quien nota ganas de bajar el ritmo estos días.',

  'notify.moon-sign.aries.title': 'La luna ha entrado en Aries.',
  'notify.moon-sign.aries.body':
    'Durante un par de días, puede que tengas más impulso y menos paciencia. ¿Te apetece empezar algo?',
  'notify.moon-sign.taurus.title': 'La luna ha entrado en Tauro.',
  'notify.moon-sign.taurus.body':
    'Mientras la Luna está en Tauro, puede que prefieras ir despacio y disfrutar de cosas sencillas. ¿Qué te sentaría bien hoy?',
  'notify.moon-sign.gemini.title': 'La luna ha entrado en Géminis.',
  'notify.moon-sign.gemini.body':
    'Durante un par de días, puede que tengas ganas de hablar y muchas ideas a la vez. ¿Tienes hoy la cabeza más ocupada de lo normal?',
  'notify.moon-sign.cancer.title': 'La luna ha entrado en Cáncer.',
  'notify.moon-sign.cancer.body':
    'Mientras la Luna está en Cáncer, puede que prefieras estar en casa o con personas cercanas. ¿Lo has notado hoy?',
  'notify.moon-sign.leo.title': 'La luna ha entrado en Leo.',
  'notify.moon-sign.leo.body':
    'Durante un par de días, puede que te apetezca expresarte más. ¿Encaja con tu día?',
  'notify.moon-sign.virgo.title': 'La luna ha entrado en Virgo.',
  'notify.moon-sign.virgo.body':
    'Mientras la Luna está en Virgo, puede que te apetezca ordenar o resolver cosas pequeñas. ¿Te ha pasado hoy?',
  'notify.moon-sign.libra.title': 'La luna ha entrado en Libra.',
  'notify.moon-sign.libra.body':
    'Durante un par de días, puede que busques más compañía y equilibrio. ¿Has tenido espacio para tus necesidades y las de los demás?',
  'notify.moon-sign.scorpio.title': 'La luna ha entrado en Escorpio.',
  'notify.moon-sign.scorpio.body':
    'Mientras la Luna está en Escorpio, puede que sientas las cosas con más intensidad y prefieras hablar de lo importante. ¿Has notado algo así hoy?',
  'notify.moon-sign.sagittarius.title': 'La luna ha entrado en Sagitario.',
  'notify.moon-sign.sagittarius.body':
    'Durante un par de días, puede que tengas ganas de cambiar de planes o salir de la rutina. ¿Necesitas más espacio hoy?',
  'notify.moon-sign.capricorn.title': 'La luna ha entrado en Capricornio.',
  'notify.moon-sign.capricorn.body':
    'Mientras la Luna está en Capricornio, puede que prefieras centrarte en lo práctico y poner las cosas en orden. ¿Va con tu día?',
  'notify.moon-sign.aquarius.title': 'La luna ha entrado en Acuario.',
  'notify.moon-sign.aquarius.body':
    'Durante un par de días, puede que te resulte más fácil tomar distancia y ver otra perspectiva. ¿Lo has notado hoy?',
  'notify.moon-sign.pisces.title': 'La luna ha entrado en Piscis.',
  'notify.moon-sign.pisces.body':
    'Mientras la Luna está en Piscis, puede que estés más sensible o te cueste concentrarte. ¿Lo has notado hoy?',
  'notify.new-insight.title': "Algo nuevo en Ecos",
  'notify.new-insight.body': 'Hay un patrón nuevo o una lectura del cielo en Ecos. Puedes verlo cuando quieras.',
  'notify.new-insight.layerOff.title': "Un nuevo patrón en Ecos",
  'notify.new-insight.layerOff.body': "Hay un nuevo patrón a partir de tus registros. Puedes verlo en Ecos cuando quieras.",
  'notify.daily-reminder.title': '¿Cómo te sientes hoy?',
  'notify.daily-reminder.body': 'Puedes escribir una entrada, si te apetece.',

  'astro.planet.sun': 'Sol',
  'astro.planet.moon': 'Luna',
  'astro.planet.mercury': 'Mercurio',
  'astro.planet.venus': 'Venus',
  'astro.planet.mars': 'Marte',
  'astro.planet.jupiter': 'Júpiter',
  'astro.planet.saturn': 'Saturno',
  'astro.planet.uranus': 'Urano',
  'astro.planet.neptune': 'Neptuno',
  'astro.planet.pluto': 'Plutón',

  'astro.sign.aries': 'Aries',
  'astro.sign.taurus': 'Tauro',
  'astro.sign.gemini': 'Géminis',
  'astro.sign.cancer': 'Cáncer',
  'astro.sign.leo': 'Leo',
  'astro.sign.virgo': 'Virgo',
  'astro.sign.libra': 'Libra',
  'astro.sign.scorpio': 'Escorpio',
  'astro.sign.sagittarius': 'Sagitario',
  'astro.sign.capricorn': 'Capricornio',
  'astro.sign.aquarius': 'Acuario',
  'astro.sign.pisces': 'Piscis',

  'astro.aspect.conjunction': 'conjunción',
  'astro.aspect.opposition': 'oposición',
  'astro.aspect.trine': 'trígono',
  'astro.aspect.square': 'cuadratura',
  'astro.aspect.sextile': 'sextil',

  'astro.motion.retrograde': 'retrógrado',

  'moon.new': 'Luna nueva',
  'moon.waxing-crescent': 'Luna creciente',
  'moon.first-quarter': 'Cuarto creciente',
  'moon.waxing-gibbous': 'Gibosa creciente',
  'moon.full': 'Luna llena',
  'moon.waning-gibbous': 'Gibosa menguante',
  'moon.third-quarter': 'Cuarto menguante',
  'moon.waning-crescent': 'Luna menguante',

  'journey.mood.fallback': 'anotado',

  'weather.clear': 'despejado',
  'weather.partly-cloudy': 'parcialmente nublado',
  'weather.cloudy': 'nublado',
  'weather.fog': 'niebla',
  'weather.rain': 'lluvia',
  'weather.snow': 'nieve',
  'weather.storm': 'tormenta',

  'onboarding.continue': 'Seguir',
  'onboarding.not-now': 'Ahora no',

  'onboarding.name.title': '¿Cómo te llamamos?',
  'onboarding.welcome.promise': 'Un lugar para desenredar lo que llevas dentro.',
  'onboarding.welcome.sub':
    'Escribe como te salga. ${appName} lo ordena, lo une a lo que contaste otros días y te lo devuelve.',
  'onboarding.ai.title': 'Para devolverte lo que escribes',
  'onboarding.ai.benefit': 'Con IA, ${appName} lee lo que escribes y lo conecta con entradas anteriores.',
  'onboarding.orb.sub':
    'Elige una palabra y mantén pulsado el círculo. Luego, si quieres, lo cuentas.',
  'onboarding.ai-permission.body':
    'Tú eliges si permites las lecturas con IA.\n\nCon las lecturas con IA activadas, enviamos datos a OpenAI, en Estados Unidos, en llamadas separadas: lo que escribes, la palabra de ánimo y su intensidad, el momento en que escribes, el tiempo y la luna. También pueden ir pasajes de entradas anteriores, nombres de personas y lugares que hayas escrito, partes de lecturas anteriores y tus respuestas. Se usan para las lecturas del día y de la semana, el registro y las etiquetas de cada entrada, las contestaciones a tus respuestas, una comprobación de que cada contestación se apoya en tus palabras y una comprobación de seguridad que busca señales de autolesión. La Política de privacidad detalla qué lleva cada llamada.\n\nNo añadimos tu nombre, correo, identificador de cuenta, datos de nacimiento ni coordenadas. Esos datos pueden aparecer en tus palabras o en los pasajes y lecturas que las repiten. OpenAI no usa este contenido para entrenar sus modelos. Puedes desactivarlas en Ajustes → Tus datos → Lecturas con IA.\n\nSi sigues sin IA, tus entradas se guardan igualmente y no se envía a OpenAI nada de lo que escribas en entradas nuevas.',
  'onboarding.ai-permission.allow': 'Permitir lecturas con IA',
  'onboarding.ai-permission.decline': 'Seguir sin IA',
  'onboarding.ai-permission.save-failed':
    'No se pudo guardar tu elección. Comprueba la conexión e inténtalo de nuevo.',
  'onboarding.name.sub': 'Lo traemos de tu cuenta. Cámbialo si prefieres otro.',
  'onboarding.name.placeholder': 'Tu nombre',

  'onboarding.location.use-my-location': 'Usar mi ubicación',
  'onboarding.location.search-a-city': 'Buscar una ciudad',
  'onboarding.location.search-placeholder': 'Escribe una ciudad…',
  'onboarding.location.denied-note':
    'La ubicación está desactivada. Puedes buscar una ciudad.',

  'onboarding.birth-place.search-placeholder': 'Escribe una ciudad…',
  'onboarding.birth-place.born-here': 'Nací aquí',
  'onboarding.birth-place.search-a-city': 'Buscar un lugar de nacimiento',
  'onboarding.birth-place.denied-note':
    'La ubicación está desactivada. Puedes buscar un lugar de nacimiento.',


  'onboarding.ritual.title': 'Si quieres, un aviso',
  'onboarding.ritual.sub':
    'Elige solo los que te vengan bien. Puedes cambiarlos cuando quieras en Ajustes.',
  'onboarding.ritual.row.daily': 'Un momento para escribir',
  'onboarding.ritual.row.insight': 'Novedades en Ecos',
  'onboarding.ritual.row.phase': 'Fase lunar',
  'onboarding.ritual.moon-phase-cadence':
    'Con la luna nueva, llena o en cuarto, unas cuatro veces al mes. Como máximo dos avisos por semana entre la fase lunar y Ecos.',
  'onboarding.ritual.new-insight-cadence':
    'Cuando aparece en Ecos un nuevo patrón en tus días. Como máximo dos avisos por semana entre Ecos y la fase lunar.',
  'onboarding.ritual.daily-reminder-cadence':
    'Como máximo un aviso al día a las ${hour}, si aún no has guardado el día y no hay otro aviso.',
  'onboarding.ritual.enable': 'Guardar esto',

  'onboarding.dial-gesture.title': '¿Cómo te sientes hoy?',

  'you.settings.action.close': 'Cerrar',
  'you.settings.action.back': 'Volver',
  'you.settings.action.return': 'Volver',
  'you.settings.action.save': 'Guardar',

  'entry.edit.warning':
    'Aunque cambies el ánimo o lo que has escrito, la lectura de este día seguirá igual.',
  'entry.edit.draft-local': 'Tu entrada sigue igual. Puedes dejar este borrador para luego o guardarlo cuando quieras.',

  'fallback.daily.calm.title.0': 'Una sensación leve.',
  'fallback.daily.calm.body.0':
    'Has marcado que hoy has sentido esto con muy poca intensidad. Queda anotado tal como lo has vivido.',
  'fallback.daily.calm.title.1': 'Hoy, apenas.',
  'fallback.daily.calm.body.1':
    'La sensación que has elegido ha estado presente, aunque apenas. No hace falta darle más peso del que tiene para ti.',
  'fallback.daily.calm.title.2': 'Poca intensidad.',
  'fallback.daily.calm.body.2':
    'Hoy has marcado una intensidad muy baja para lo que sentías. Eso también forma parte de cómo ha sido tu día.',

  'fallback.daily.steady.title.0': 'Una lectura de hoy',
  'fallback.daily.steady.body.0':
    'Hoy has marcado una intensidad baja para esta sensación. Puede estar presente sin ocupar todo el día.',
  'fallback.daily.steady.title.1': 'La entrada de hoy',
  'fallback.daily.steady.body.1':
    'Esta entrada muestra cómo te sentías en un momento de hoy. No tiene que explicar el día entero.',
  'fallback.daily.steady.title.2': 'Una intensidad baja.',
  'fallback.daily.steady.body.2':
    'Lo que has sentido hoy ha tenido poca intensidad para ti. No hace falta buscarle otra explicación ahora mismo.',

  'fallback.daily.restless.title.0': 'Una intensidad intermedia.',
  'fallback.daily.restless.body.0':
    'Has marcado un punto intermedio para lo que has sentido hoy. Queda registrado sin exagerarlo ni restarle importancia.',
  'fallback.daily.restless.title.1': 'Lo has sentido.',
  'fallback.daily.restless.body.1':
    'Esta entrada guarda cómo te sentías. Puede quedarse así, sin una historia más grande.',
  'fallback.daily.restless.title.2': 'En un punto medio.',
  'fallback.daily.restless.body.2':
    'Has elegido una intensidad media para esta sensación. Es suficiente para recordar cómo te has sentido hoy.',

  'fallback.daily.heavy.title.0': 'Lo has sentido bastante.',
  'fallback.daily.heavy.body.0':
    'Has marcado que hoy esa sensación ha tenido bastante intensidad. Queda anotada sin suponer nada más sobre tu día.',
  'fallback.daily.heavy.title.1': 'Una sensación intensa.',
  'fallback.daily.heavy.body.1':
    'Lo que has elegido se ha sentido con fuerza hoy. No hace falta saber por qué para reconocer que ha sido así.',
  'fallback.daily.heavy.title.2': 'Bastante presente.',
  'fallback.daily.heavy.body.2':
    'Puede costar poner nombre a un sentimiento intenso. Tu entrada basta por ahora.',

  'fallback.daily.turbulent.title.0': 'Mucha intensidad.',
  'fallback.daily.turbulent.body.0':
    'Hoy has guardado un sentimiento intenso. Puedes dejar que esta entrada hable por sí sola.',
  'fallback.daily.turbulent.title.1': 'Lo has sentido mucho.',
  'fallback.daily.turbulent.body.1':
    'La sensación que has elegido ha tenido mucha intensidad para ti hoy. No hace falta añadir nada más para que cuente.',
  'fallback.daily.turbulent.title.2': 'Una sensación muy intensa.',
  'fallback.daily.turbulent.body.2':
    'Has marcado el nivel más alto de intensidad. Queda anotado tal como lo has sentido, sin asumir qué lo ha causado.',

  'fallback.weekly.title.0': 'Tu última semana.',
  'fallback.weekly.body.0':
    'Al mirar tus últimos siete días, puede que notes cambios en cómo te sentiste. No hace falta juzgar ninguno de ellos.',
  'fallback.weekly.title.1': 'Cómo fue tu semana.',
  'fallback.weekly.body.1':
    'Algunos días de esta semana pueden haberte costado más que otros. Puedes mirar lo que escribiste y ver si hay algo que se repite.',
  'fallback.weekly.title.2': 'La semana tal como fue.',
  'fallback.weekly.body.2':
    'Has anotado cómo fueron algunos de estos siete días. Quizá al leerlos juntos veas algo que no habías notado.',


  // === Tú / You page + Settings drawer keys — re-authored in peninsular
  // Spanish (tú) by tides-psychologist. Native authoring, not literal
  // translation; conditional softness and em-dash rhythm preserved. ===

  'you.avatar.a11y': 'Tú',
  'you.settings.title': 'Ajustes',

  'you.map.line.two': 'Sobre todo ${w1}. A menudo ${w2}.',
  'you.map.line.one': 'Sobre todo ${w1}.',
  'you.map.line.even': 'Un poco de todo.',
  'you.map.line.thin': 'Aquí se va reuniendo tu ánimo.',
  'you.map.line.first': 'Aquí está tu ánimo, en el mapa.',
  'you.map.a11y':
    'Un mapa de tu ánimo, hecho con los días que has guardado. Cada uno ocupa su lugar según cómo te sentiste.',
  'you.map.a11y.thin':
    'Un mapa de tu ánimo. Cada día que has guardado queda marcado en él según cómo te sentiste.',
  'you.map.a11y.zero':
    'Un mapa de tu ánimo, todavía vacío. Cada día que guardes quedará marcado en él según cómo te sientas.',
  'you.map.word.hint': 'Muestra solo estos días',
  'you.map.word.isolated': 'Solo los días que has guardado como ${word}',
  'you.map.word.restored': 'Otra vez todos los días que has guardado',
  'you.map.zero.primary': 'Tu ánimo irá apareciendo aquí, en este mapa.',

  'you.natal.door.sub': 'tu carta natal',
  'you.natal.door.a11y': 'Abre tu carta natal.',

  'you.essay.door.a11y': 'Abre este ensayo.',
  'you.essay.kept': 'Guardado',
  'you.essay.minutes': '${count} minutos de lectura',
  'you.essay.minutes.one': 'Un minuto de lectura',
  'you.natal.row': 'Tu carta natal',
  'you.header.fallback': 'Tú',
  'you.header.sub': 'Tu ánimo en palabras y lo que Tides observa.',
  'you.empty.title': 'Aquí aparecerá lo que ${appName} vaya conociendo de ti',
  'you.empty.body': 'Aquí aparecerán las palabras que elijas para tu estado de ánimo al guardar entradas.',
  'you.words.title': 'Tu ánimo en palabras',
  'you.words.lead': 'Lo que más elegiste: ${word}.',
  'you.words.foot': 'Las palabras que elegiste en los últimos 30 días.',
  'you.words.row': '${count} días',
  'you.words.row.one': '1 día',
  'you.words.row.a11y': '${word}, ${days}',
  'you.words.empty': 'Aquí irán apareciendo las palabras que se repiten entre tus días.',
  'you.words.unavailable': 'No se han podido cargar tus palabras ahora.',
  'you.noticed.all': 'Ver todo lo que ha notado',
  'you.noticed.invite.sub': '${appName} puede ir notando cosas en tus días y enseñarte de dónde las saca.',
  'you.noticed.invite.open': 'Saber más',
  'you.noticed.invite.dismiss': 'Ahora no',
  'you.data.awareness.off.confirm': '¿Lo desactivamos?',
  'you.data.awareness.off.body':
    'Al desactivarlo, se borra al instante todo lo que ${appName} ha notado, junto con tus respuestas y la lista de días en que se apoyaba. No se puede deshacer. Tus entradas y lecturas se conservan.',
  'you.data.awareness.off.commit': 'Desactivar y borrar',
  'you.data.awareness.off.cancel': 'Dejarlo como está',
  'awareness.evidence.since': 'A partir de lo que has registrado desde ${month}.',
  'awareness.evidence.since.year': 'A partir de lo que has registrado desde ${month} de ${year}.',
  'you.essay.action.keep': 'Guardar',
  'you.essay.action.keep.a11y': 'Mantiene este ensayo en tu página.',
  'you.essay.action.unkeep': 'Dejar de guardar',
  'you.essay.action.unkeep.a11y': 'Lo quita de tu página. Puede volver a aparecer.',
  'you.essay.action.decline': 'No es para mí',
  'you.essay.action.decline.a11y': 'No volverá a aparecer. Podrás recuperarlo justo después.',
  'you.essay.declined': 'No volverá a aparecer.',
  'you.essay.action.restore': 'Recuperarlo',
  'you.essay.action.restore.a11y': 'Devuelve este ensayo a tu página.',
  'you.essay.full': 'Para guardar este, deja de guardar otro.',
  'you.essay.announce.kept': 'Guardado en tu página.',
  'you.essay.announce.unkept': 'Ya no está guardado.',
  'you.essay.write-failed': 'No se ha podido guardar ahora.',
  'you.section.essays.title': 'Para leer sin prisa',
  'you.section.doors.title': 'Espejos',

  'you.natal.sky.moment': 'El cielo del ${day} ${month} de ${year}, a las ${time}, en ${place}.',
  'you.natal.sky.moment.no-time': 'El cielo del ${day} ${month} de ${year}, en ${place}.',
  'you.natal.sky.moment.no-place': 'El cielo del ${day} ${month} de ${year}, a las ${time}.',
  'you.natal.sky.moment.date-only': 'El cielo del ${day} ${month} de ${year}.',
  'you.natal.sky.month.0': 'de enero',
  'you.natal.sky.month.1': 'de febrero',
  'you.natal.sky.month.2': 'de marzo',
  'you.natal.sky.month.3': 'de abril',
  'you.natal.sky.month.4': 'de mayo',
  'you.natal.sky.month.5': 'de junio',
  'you.natal.sky.month.6': 'de julio',
  'you.natal.sky.month.7': 'de agosto',
  'you.natal.sky.month.8': 'de septiembre',
  'you.natal.sky.month.9': 'de octubre',
  'you.natal.sky.month.10': 'de noviembre',
  'you.natal.sky.month.11': 'de diciembre',
  'you.natal.sky.caption':
    'La posición de los planetas cuando naciste. No cambia con el tiempo.',
  'you.natal.sky.closing': 'Tu carta natal siempre muestra ese momento.',
  'you.natal.sky.wheel.a11y':
    'Tu carta natal: una rueda con los doce signos y los planetas donde estaban cuando llegaste.',
  'you.natal.sky.movement.sun': 'El Sol en ${sign}',
  'you.natal.sky.movement.moon': 'La Luna en ${sign}',
  'you.natal.sky.movement.asc': 'El ascendente en ${sign}',
  'you.natal.sky.movement.mercury': 'mercurio en ${sign}',
  'you.natal.sky.movement.venus': 'venus en ${sign}',
  'you.natal.sky.movement.mars': 'marte en ${sign}',
  'you.natal.sky.movement.jupiter': 'júpiter en ${sign}',
  'you.natal.sky.movement.saturn': 'saturno en ${sign}',
  'you.natal.sky.planets.personal': 'Los planetas personales',
  'you.natal.sky.planets.social': 'Los planetas sociales',
  'you.natal.sky.ruler.title': 'El regente de tu carta',
  'you.natal.sky.ruler.rubric':
    'ascendente en ${ascendantSign} · ${ruler} en ${rulerSign}',
  'you.natal.sky.ruler.outer.rubric':
    'ascendente en ${ascendantSign} · ${ruler}',
  'you.natal.sky.ruler.body':
    'En la astrología moderna, ${ruler} rige tu ascendente en ${ascendantSign}. Al estar en ${rulerSign}, puede aportar ${tone} a tu forma de relacionarte con el mundo.',
  'you.natal.sky.ruler.outer.body':
    'En la astrología moderna, ${ruler} rige tu ascendente en ${ascendantSign}.',
  'tu.natal.planet.mercury':
    'Mercurio en ${sign} puede influir en cómo piensas y te comunicas: ${tone}.',
  'tu.natal.planet.venus':
    'Venus en ${sign} puede influir en cómo expresas el afecto y en lo que valoras: ${tone}.',
  'tu.natal.planet.mars':
    'Marte en ${sign} puede influir en cómo pasas del deseo a la acción: ${tone}.',
  'tu.natal.planet.jupiter':
    'Júpiter en ${sign} puede influir en cómo buscas crecer y encontrar sentido: ${tone}.',
  'tu.natal.planet.saturn':
    'Saturno en ${sign} puede influir en cómo afrontas la responsabilidad y los límites: ${tone}.',
  'tu.natal.house-context':
    'Quizá notes este matiz con más claridad aquí — ${area}.',
  'tu.natal.sign-tone.aries':
    'comienzos audaces, respuestas rápidas y valor para nombrar lo que importa',
  'tu.natal.sign-tone.taurus':
    'estabilidad, conciencia sensorial y entrega paciente a lo que perdura',
  'tu.natal.sign-tone.gemini':
    'curiosidad, intercambio vivo y espacio para más de una posibilidad',
  'tu.natal.sign-tone.cancer':
    'memoria emocional, cuidado protector y atención a lo que ofrece seguridad',
  'tu.natal.sign-tone.leo':
    'calor creativo, expresión visible y valor para dejar que se vea el corazón',
  'tu.natal.sign-tone.virgo':
    'observación atenta, refinamiento práctico y cuidado por hacer las cosas más habitables',
  'tu.natal.sign-tone.libra':
    'reciprocidad, sensibilidad estética y atención al equilibrio dentro del intercambio',
  'tu.natal.sign-tone.scorpio':
    'profundidad emocional, intimidad elegida y disposición a encontrar lo que se mueve bajo la superficie',
  'tu.natal.sign-tone.sagittarius':
    'exploración franca, una mirada que se amplía y la búsqueda de sentido más allá de lo conocido',
  'tu.natal.sign-tone.capricorn':
    'ambición paciente, estructura cuidadosa y respeto por lo que puede sostenerse',
  'tu.natal.sign-tone.aquarius':
    'pensamiento independiente, conciencia colectiva y apertura a patrones poco convencionales',
  'tu.natal.sign-tone.pisces':
    'intuición, imaginación y receptividad a lo que queda sin decir',

  // Tú / You page — natal-sky content.
  // Interpolation slots in tu.natal.scene:
  //   ${weekday} ${month} ${year} ${sunVerb} ${sunSign} ${moonPhase} ${moonSign}
  // Interpolation slots in tu.natal.scene.cusp add ${moonSignB}.
  'tu.natal.eyebrow': 'Tu cielo natal',
  'tu.natal.unreadable':
    'No se ha podido calcular toda tu carta natal ahora mismo.',
  'tu.natal.scene':
    'Naciste un ${weekday} ${month} de ${year}. Esa noche el Sol ${sunVerb} ${sunSign} y la Luna, ${moonPhase}, cruzaba ${moonSign}.',
  'tu.natal.scene.cusp':
    'Naciste un ${weekday} ${month} de ${year}. El Sol ${sunVerb} ${sunSign} y la Luna, ${moonPhase}, estaba entre ${moonSign} y ${moonSignB}.',
  'tu.natal.scene.weekday.0': 'domingo',
  'tu.natal.scene.weekday.1': 'lunes',
  'tu.natal.scene.weekday.2': 'martes',
  'tu.natal.scene.weekday.3': 'miércoles',
  'tu.natal.scene.weekday.4': 'jueves',
  'tu.natal.scene.weekday.5': 'viernes',
  'tu.natal.scene.weekday.6': 'sábado',
  'tu.natal.scene.month.0': 'enero',
  'tu.natal.scene.month.1': 'febrero',
  'tu.natal.scene.month.2': 'marzo',
  'tu.natal.scene.month.3': 'abril',
  'tu.natal.scene.month.4': 'mayo',
  'tu.natal.scene.month.5': 'junio',
  'tu.natal.scene.month.6': 'julio',
  'tu.natal.scene.month.7': 'agosto',
  'tu.natal.scene.month.8': 'septiembre',
  'tu.natal.scene.month.9': 'octubre',
  'tu.natal.scene.month.10': 'noviembre',
  'tu.natal.scene.month.11': 'diciembre',
  'awareness.review.title': 'Lo que ${appName} ha ido notando',
  'awareness.door.title': 'Lo que ${appName} notó',
  'awareness.door.sub': 'en tus días',
  'awareness.door.a11y': 'Abre lo que ${appName} ha ido notando.',
  'awareness.review.intro': '${appName} usa tus entradas de los últimos seis meses: las palabras de ánimo que elegiste, su intensidad y los temas sobre los que escribiste. Estas observaciones se calculan con estadísticas. Tú decides cuáles encajan y cuáles apartar.',
  'awareness.review.empty': 'Aún no se ha asentado nada. ${appName} nota las cosas despacio, semana a semana.',
  'awareness.review.change.a11y': 'Abre esta impresión para cambiar tu respuesta.',
  'awareness.echoes.eyebrow': 'UNA IMPRESIÓN',
  'awareness.echoes.a11y': 'Abre esta impresión.',
  'awareness.set-aside.title': 'Lo que has dejado a un lado',
  'awareness.set-aside.empty': 'No has dejado nada a un lado.',
  'awareness.set-aside.a11y': 'Muestra u oculta lo que has dejado a un lado.',
  'awareness.action.confirm': 'Me reconozco',
  'awareness.action.confirm.a11y': 'Lo marca como algo en lo que te reconoces.',
  'awareness.action.reject': 'No del todo',
  'awareness.action.reject.a11y': 'Lo deja a un lado. No volverá por su cuenta.',
  'awareness.action.undo': 'Deshacer',
  'awareness.action.undo.a11y': 'Retira tu respuesta.',
  'awareness.action.restore': 'Recuperarlo',
  'awareness.action.restore.a11y': 'Lo devuelve a lo que ${appName} ha ido notando.',
  'awareness.state.confirmed': 'Te reconoces',
  'awareness.ack.confirmed': 'Entonces se queda.',
  'awareness.ack.rejected': 'Queda a un lado. No volverá por su cuenta.',
  'awareness.ack.restored': 'Ha vuelto.',
  'awareness.ack.undone': 'Como estaba.',
  'awareness.evidence.moons': 'en ${count} entradas, a lo largo de ${moons} lunas',
  'awareness.evidence.moons.one': 'en ${count} entradas, a lo largo de una luna',
  'awareness.evidence.moons.none': 'en ${count} entradas, sin llegar a una luna',
  'awareness.evidence.single': 'en una sola entrada',
  'awareness.shift.heavier': 'Estas últimas semanas, tus días parecen pesar más.',
  'awareness.shift.lighter': 'Estas últimas semanas, tus días parecen pesar menos.',
  'awareness.theme-shift.more': 'Últimamente, tus días parecen hablar más ${theme}.',
  'awareness.theme-shift.less': 'Últimamente, tus días parecen hablar menos ${theme}.',
  'awareness.word-shift.more': 'Últimamente, parece que vuelves más a menudo a la palabra ${word}.',
  'awareness.word-shift.less': 'Últimamente, parece que vuelves menos a menudo a la palabra ${word}.',
  'awareness.theme-mood.heavier': 'Los días que hablan ${theme} suelen pesar más.',
  'awareness.theme-mood.lighter': 'Los días que hablan ${theme} suelen pesar menos.',
  'awareness.theme.belonging': 'de pertenencia',
  'awareness.theme.closeness': 'de cercanía',
  'awareness.theme.conflict': 'de conflictos',
  'awareness.theme.care-of-others': 'de cuidar a los demás',
  'awareness.theme.being-seen': 'de reconocimiento',
  'awareness.theme.self-worth': 'de tu propio valor',
  'awareness.theme.self-expression': 'de expresarte',
  'awareness.theme.autonomy': 'de decidir por ti',
  'awareness.theme.body': 'de tu cuerpo',
  'awareness.theme.sleep': 'de cómo duermes',
  'awareness.theme.work': 'de trabajo',
  'awareness.theme.money': 'de dinero',
  'awareness.theme.home': 'de casa',
  'awareness.theme.time-and-pace': 'del tiempo y las prisas',
  'awareness.theme.responsibility': 'de responsabilidades',
  'awareness.theme.change': 'de cambios',
  'awareness.theme.endings': 'de lo que termina',
  'awareness.theme.beginnings': 'de lo que empieza',
  'awareness.theme.uncertainty': 'de incertidumbre',
  'awareness.theme.meaning': 'del sentido de las cosas',
  'awareness.theme.solitude': 'de soledad',
  'awareness.theme.pleasure': 'de disfrutar',
  'tu.natal.scene.moonphase.new': 'en fase nueva',
  'tu.natal.scene.moonphase.waxingCrescent': 'en fase creciente',
  'tu.natal.scene.moonphase.firstQuarter': 'en cuarto creciente',
  'tu.natal.scene.moonphase.waxingGibbous': 'casi llena',
  'tu.natal.scene.moonphase.full': 'llena',
  'tu.natal.scene.moonphase.waningGibbous': 'en fase menguante tras la llena',
  'tu.natal.scene.moonphase.thirdQuarter': 'en cuarto menguante',
  'tu.natal.scene.moonphase.waningCrescent': 'en fase menguante',
  'tu.natal.scene.sunverb.fire': 'estaba en',
  'tu.natal.scene.sunverb.earth': 'estaba en',
  'tu.natal.scene.sunverb.air': 'estaba en',
  'tu.natal.scene.sunverb.water': 'estaba en',

  'tu.natal.sun.aries.oneliner':
    'Con el Sol en Aries, puede que disfrutes empezando cosas y tomando la iniciativa.',
  'tu.natal.sun.taurus.oneliner':
    'Con el Sol en Tauro, puede que valores la estabilidad y los placeres sencillos.',
  'tu.natal.sun.gemini.oneliner':
    'Con el Sol en Géminis, puede que disfrutes aprendiendo y conversando.',
  'tu.natal.sun.cancer.oneliner':
    'Con el Sol en Cáncer, puede que el cuidado y los vínculos cercanos sean importantes para ti.',
  'tu.natal.sun.leo.oneliner':
    'Con el Sol en Leo, puede que disfrutes expresarte y compartir lo que haces.',
  'tu.natal.sun.virgo.oneliner':
    'Con el Sol en Virgo, puede que te satisfaga cuidar los detalles y hacer bien las cosas.',
  'tu.natal.sun.libra.oneliner':
    'Con el Sol en Libra, puede que las relaciones te ayuden a entenderte mejor.',
  'tu.natal.sun.scorpio.oneliner':
    'Con el Sol en Escorpio, puede que valores la honestidad y las conversaciones profundas.',
  'tu.natal.sun.sagittarius.oneliner':
    'Con el Sol en Sagitario, puede que busques explorar y encontrar sentido a lo que haces.',
  'tu.natal.sun.capricorn.oneliner':
    'Con el Sol en Capricornio, puede que valores el esfuerzo constante y lo que dura.',
  'tu.natal.sun.aquarius.oneliner':
    'Con el Sol en Acuario, puede que valores tu independencia y una mirada distinta sobre las cosas.',
  'tu.natal.sun.pisces.oneliner':
    'Con el Sol en Piscis, puede que seas sensible al ambiente y a lo que sienten los demás.',

  'tu.natal.moon.aries.oneliner':
    'Con la Luna en Aries, puede que sientas las cosas con rapidez y prefieras actuar antes de hablar.',
  'tu.natal.moon.taurus.oneliner':
    'Con la Luna en Tauro, puede que busques calma en lo conocido y en los placeres sencillos.',
  'tu.natal.moon.gemini.oneliner':
    'Con la Luna en Géminis, puede que hablar de lo que sientes te ayude a entenderlo.',
  'tu.natal.moon.cancer.oneliner':
    'Con la Luna en Cáncer, puede que los recuerdos te afecten y busques seguridad en lo familiar.',
  'tu.natal.moon.leo.oneliner':
    'Con la Luna en Leo, puede que te siente bien expresar lo que sientes y recibir afecto.',
  'tu.natal.moon.virgo.oneliner':
    'Con la Luna en Virgo, puede que ocuparte de algo concreto te ayude a calmarte.',
  'tu.natal.moon.libra.oneliner':
    'Con la Luna en Libra, puede que te afecten los conflictos y busques el equilibrio en tus relaciones.',
  'tu.natal.moon.scorpio.oneliner':
    'Con la Luna en Escorpio, puede que sientas las cosas con intensidad y tardes en contarlas.',
  'tu.natal.moon.sagittarius.oneliner':
    'Con la Luna en Sagitario, puede que necesites espacio y perspectiva para entender lo que sientes.',
  'tu.natal.moon.capricorn.oneliner':
    'Con la Luna en Capricornio, puede que prefieras procesar lo que sientes antes de compartirlo.',
  'tu.natal.moon.aquarius.oneliner':
    'Con la Luna en Acuario, puede que necesites cierta distancia para entender tus emociones.',
  'tu.natal.moon.pisces.oneliner':
    'Con la Luna en Piscis, puede que te afecte el ánimo de los demás y necesites momentos de calma.',

  'tu.natal.asc.aries.oneliner':
    'Con el Ascendente en Aries, puede que tomes la iniciativa al conocer a alguien.',
  'tu.natal.asc.taurus.oneliner':
    'Con el Ascendente en Tauro, puede que actúes con calma y constancia.',
  'tu.natal.asc.gemini.oneliner':
    'Con el Ascendente en Géminis, puede que hagas muchas preguntas por curiosidad.',
  'tu.natal.asc.cancer.oneliner':
    'Con el Ascendente en Cáncer, puede que prestes atención a los demás, aunque tardes en abrirte.',
  'tu.natal.asc.leo.oneliner':
    'Con el Ascendente en Leo, puede que transmitas calidez y seguridad.',
  'tu.natal.asc.virgo.oneliner':
    'Con el Ascendente en Virgo, puede que observes antes de participar.',
  'tu.natal.asc.libra.oneliner':
    'Con el Ascendente en Libra, puede que busques un trato justo y equilibrado.',
  'tu.natal.asc.scorpio.oneliner':
    'Con el Ascendente en Escorpio, puede que observes mucho antes de abrirte.',
  'tu.natal.asc.sagittarius.oneliner':
    'Con el Ascendente en Sagitario, puede que expreses con franqueza tus ganas de explorar.',
  'tu.natal.asc.capricorn.oneliner':
    'Con el Ascendente en Capricornio, puede que actúes con seriedad y responsabilidad.',
  'tu.natal.asc.aquarius.oneliner':
    'Con el Ascendente en Acuario, puede que muestres pronto tu independencia.',
  'tu.natal.asc.pisces.oneliner':
    'Con el Ascendente en Piscis, puede que escuches con atención y hagas sentir bien a otras personas.',

  'tu.natal.sun.aries.reading':
    'El Sol estaba en Aries cuando naciste. Puede que te sientas más tú al empezar algo nuevo y tomar la iniciativa. Los comienzos quizá te den más energía que las tareas que vienen después.',
  'tu.natal.sun.taurus.reading':
    'El Sol estaba en Tauro cuando naciste. Puede que prefieras ir despacio y dedicar tiempo a lo que puedes disfrutar con los sentidos. Quizá prefieras construir algo estable antes que empezar muchas cosas a la vez.',
  'tu.natal.sun.gemini.reading':
    'El Sol estaba en Géminis cuando naciste. Puede que la curiosidad y las conversaciones te den energía. Quizá disfrutes aprendiendo cosas nuevas y compartiendo ideas con otras personas.',
  'tu.natal.sun.cancer.reading':
    'El Sol estaba en Cáncer cuando naciste. Puede que el cuidado y los vínculos cercanos sean importantes para ti. Quizá te sientas más a gusto en lugares donde puedes mostrar lo que sientes.',
  'tu.natal.sun.leo.reading':
    'El Sol estaba en Leo, el signo que rige, cuando naciste. Puede que disfrutes expresarte y que valoren lo que haces. Quizá te sientas más tú cuando puedes mostrar tu creatividad.',
  'tu.natal.sun.virgo.reading':
    'El Sol estaba en Virgo cuando naciste. Puede que te guste prestar atención a los detalles y hacer las cosas con cuidado. Quizá te satisfaga mejorar algo concreto, aunque nadie más lo note.',
  'tu.natal.sun.libra.reading':
    'El Sol estaba en Libra cuando naciste. Puede que las relaciones te ayuden a conocerte mejor. Quizá suelas escuchar distintos puntos de vista antes de decidir.',
  'tu.natal.sun.scorpio.reading':
    'El Sol estaba en Escorpio cuando naciste. Puede que prefieras las conversaciones honestas y profundas. Quizá te interese entender lo que cambia en ti y en tus relaciones, incluso cuando es difícil.',
  'tu.natal.sun.sagittarius.reading':
    'El Sol estaba en Sagitario cuando naciste. Puede que necesites espacio para explorar ideas, lugares o formas de vivir. Quizá te animes cuando encuentras un sentido más amplio a lo que haces.',
  'tu.natal.sun.capricorn.reading':
    'El Sol estaba en Capricornio cuando naciste. Puede que valores construir algo duradero y asumir responsabilidades a tu ritmo. Quizá te satisfaga ver el resultado de un esfuerzo sostenido.',
  'tu.natal.sun.aquarius.reading':
    'El Sol estaba en Acuario cuando naciste. Puede que te guste pensar por tu cuenta y mirar las cosas desde otra perspectiva. Quizá valores formar parte de un grupo sin perder tu independencia.',
  'tu.natal.sun.pisces.reading':
    'El Sol estaba en Piscis cuando naciste. Puede que te afecte mucho lo que sientes a tu alrededor. Quizá la música, el arte o los momentos de calma te ayuden a conectar contigo.',

  'tu.natal.bridge.same-element':
    'Tu Sol y tu Luna están en signos del mismo elemento —',
  'tu.natal.bridge.same-sign':
    'Tu Sol y tu Luna están en el mismo signo —',
  'tu.natal.bridge.compatible':
    'Tu Sol y tu Luna están en signos que pueden complementarse —',
  'tu.natal.bridge.tension':
    'Tu Sol y tu Luna están en signos con necesidades distintas —',

  'tu.natal.moon.aries.reading':
    'y la Luna en Aries puede hacer que reacciones con rapidez a lo que sientes. Quizá prefieras actuar antes de hablarlo, y que la emoción pase tan deprisa como llegó.',
  'tu.natal.moon.taurus.reading':
    'y la Luna en Tauro puede hacer que busques calma en lo conocido y en los placeres sencillos. Quizá necesites tiempo para reconocer una emoción y también para dejarla ir.',
  'tu.natal.moon.gemini.reading':
    'y la Luna en Géminis puede ayudarte a entender lo que sientes al hablarlo o escribirlo. Quizá poner una emoción en palabras te dé más claridad.',
  'tu.natal.moon.cancer.reading':
    'y la Luna en Cáncer puede hacer que los recuerdos influyan mucho en cómo te sientes. Quizá busques consuelo en tu casa o en personas conocidas cuando necesitas seguridad.',
  'tu.natal.moon.leo.reading':
    'y la Luna en Leo puede hacer que te siente bien expresar lo que sientes y recibir una respuesta cálida. Quizá te duela más de lo habitual que no te presten atención en un momento importante.',
  'tu.natal.moon.virgo.reading':
    'y la Luna en Virgo puede hacer que te tranquilice ocuparte de algo concreto. Quizá ordenar un espacio o resolver una tarea pequeña te ayude cuando sientes inquietud.',
  'tu.natal.moon.libra.reading':
    'y la Luna en Libra puede hacer que notes enseguida la tensión con otras personas. Quizá busques un acuerdo antes de preguntarte qué necesitas tú.',
  'tu.natal.moon.scorpio.reading':
    'y la Luna en Escorpio puede hacer que sientas las cosas con intensidad y prefieras procesarlas en privado. Quizá necesites confiar mucho en alguien antes de contarle lo que te pasa.',
  'tu.natal.moon.sagittarius.reading':
    'y la Luna en Sagitario puede hacer que necesites espacio y perspectiva para entender lo que sientes. Quizá te ayude salir de la rutina o encontrar un sentido más amplio a lo ocurrido.',
  'tu.natal.moon.capricorn.reading':
    'y la Luna en Capricornio puede hacer que prefieras gestionar lo que sientes antes de compartirlo. Quizá te tome tiempo hablar de una emoción, aunque sea importante para ti.',
  'tu.natal.moon.aquarius.reading':
    'y la Luna en Acuario puede hacer que necesites tomar distancia para entender una emoción. Quizá te resulte difícil hablar de ella en el momento y prefieras hacerlo más tarde.',
  'tu.natal.moon.pisces.reading':
    'y la Luna en Piscis puede hacer que te afecte el ánimo de las personas cercanas. Quizá necesites momentos de calma para distinguir lo que sientes tú de lo que sienten los demás.',

  'tu.natal.asc.aries.reading':
    'Con el Ascendente en Aries puede que tomes la iniciativa al conocer a alguien o empezar algo. Quizá prefieras actuar pronto y ajustar el rumbo después.',
  'tu.natal.asc.taurus.reading':
    'Con el Ascendente en Tauro puede que actúes con calma y constancia al conocer a alguien. Quizá necesites tiempo para sentir confianza antes de comprometerte con algo nuevo.',
  'tu.natal.asc.gemini.reading':
    'Con el Ascendente en Géminis puede que hagas preguntas y busques conversación en situaciones nuevas. Quizá conectes ideas antes de decidir qué piensas.',
  'tu.natal.asc.cancer.reading':
    'Con el Ascendente en Cáncer puede que prestes atención a los demás, aunque tardes en abrirte. Quizá necesites sentir confianza en un lugar o con una persona antes de mostrar cómo eres.',
  'tu.natal.asc.leo.reading':
    'Con el Ascendente en Leo puede que transmitas calidez y seguridad en situaciones nuevas. Quizá disfrutes expresarte y que otras personas reciban bien tu presencia.',
  'tu.natal.asc.virgo.reading':
    'Con el Ascendente en Virgo puede que primero observes y después participes. Quizá te fijes en los detalles y busques una forma práctica de ayudar.',
  'tu.natal.asc.libra.reading':
    'Con el Ascendente en Libra puede que busques un trato justo al conocer a alguien. Quizá te fijes enseguida en el equilibrio de una conversación y trates de encontrar puntos en común.',
  'tu.natal.asc.scorpio.reading':
    'Con el Ascendente en Escorpio puede que observes mucho antes de mostrar lo que piensas. Quizá prefieras decidir en privado cuánto quieres contar de ti.',
  'tu.natal.asc.sagittarius.reading':
    'Con el Ascendente en Sagitario puede que expreses con franqueza tus ganas de explorar. Quizá te entusiasmen las posibilidades y necesites sentir que tienes espacio.',
  'tu.natal.asc.capricorn.reading':
    'Con el Ascendente en Capricornio puede que actúes con cautela y responsabilidad al principio. Quizá prefieras conocer bien una situación antes de implicarte y otros perciban esa cautela como seguridad.',
  'tu.natal.asc.aquarius.reading':
    'Con el Ascendente en Acuario puede que actúes con independencia, aunque otros esperen algo distinto. Quizá prefieras expresar tu punto de vista antes que encajar a toda costa.',
  'tu.natal.asc.pisces.reading':
    'Con el Ascendente en Piscis puede que escuches con atención y te adaptes al ambiente de un lugar. Quizá otras personas se sientan a gusto contigo, aunque los entornos tensos te afecten más.',

  'paywall.promise': 'Lecturas semanales del cielo basadas en tu carta natal.',
  'paywall.promise.layerOff': 'Más espacio para leer los días que has guardado.',
  'paywall.trial': 'Prueba Tides+ gratis durante 14 días, sin tarjeta.',
  'paywall.stanza.1': 'Una lectura diaria del cielo según tu carta natal.',
  'paywall.stanza.2': 'Una carta sobre tu semana.',
  'paywall.stanza.4': 'Patrones que aparecen al comparar tus días.',
  'paywall.stanza.5': 'Tides+ tiene en cuenta temas de los que ya has escrito.',
  'paywall.stanza.layerOff.1': 'Una carta sobre tu semana.',
  'paywall.stanza.layerOff.2':
    'Patrones que aparecen al comparar tus días.',
  'paywall.stanza.layerOff.3': 'Tides+ tiene en cuenta temas de los que ya has escrito.',
  'paywall.plan.yearly': 'Anual',
  'paywall.plan.monthly': 'Mensual',
  'paywall.plan.yearly.sub': '≈ ${price} al mes',
  'paywall.plan.yearly.sub.savings': '≈ ${price} al mes · ahorras un ${percent} %',
  'paywall.plan.yearly.caption': 'Un pago al año.',
  'paywall.plan.monthly.caption': 'Un pago al mes.',
  'paywall.cta': 'Empezar — 14 días gratis',
  'paywall.cta.plain': 'Empezar',
  'paywall.disclosure.trial.yearly': 'Gratis 14 días, luego ${price} al año. Cancela cuando quieras.',
  'paywall.disclosure.trial.monthly': 'Gratis 14 días, luego ${price} al mes. Cancela cuando quieras.',
  'paywall.restore': 'Restaurar compras',
  'paywall.restore.haze': 'Se ha restaurado tu suscripción a Tides+.',
  'paywall.restore.none': 'No hay ninguna suscripción anterior que restaurar.',
  'paywall.plans.unreachable': 'Ahora mismo no podemos conectar con la tienda.',
  'paywall.plans.retry': 'Probar otra vez',
  'paywall.error.store': 'No hemos podido conectar con la tienda ahora mismo. ¿Probamos otra vez?',
  'paywall.success.haze': 'Tu suscripción a Tides+ está activa.',
  'paywall.legal.footer':
    'Se renueva automáticamente al precio indicado tras la prueba gratuita de 14 días, hasta que la canceles en los ajustes de suscripción de Google Play o del App Store. Si la cancelas antes de que termine la prueba, no se te cobrará nada.',
  'paywall.legal.footer.plain':
    'Se renueva automáticamente al precio indicado, hasta que la canceles en los ajustes de suscripción de Google Play o del App Store.',
  'paywall.glimpse.note':
    'Esta era una lectura de Tides+. Puedes ver más cuando quieras.',
  'paywall.glimpse.cta': 'Ver Tides+',
  'eco.preview.horoscope.title': 'Tu lectura semanal del cielo',
  'eco.preview.horoscope.invitation':
    'Tides+ prepara una lectura de esta semana basada en tu carta natal.',
  'journey.preview.weekly.title': 'Tu carta semanal',
  'journey.preview.weekly.invitation':
    'Tides+ reúne las entradas de tu semana en una carta.',
  'you.tidesplus.header': 'Tides+',
  'you.tidesplus.hint': 'Lecturas y patrones adicionales.',
  'you.tidesplus.active': 'Activo',
  'you.tidesplus.trial': 'Prueba gratuita activa',
  'you.tidesplus.free': 'Entero y gratuito',
  'export.field-notes.safety-flag':
    'safetyFlag: true significa que una comprobación automática de seguridad ha encontrado posibles señales de autolesión en el texto de esta entrada. Tides usa esta marca únicamente para ofrecer recursos de apoyo y para que la entrada no vuelva a aparecer entre los recuerdos. No es un diagnóstico, no siempre acierta y nunca se comparte con nadie. false significa que la comprobación no ha marcado la entrada, o que no ha llegado a ejecutarse.',

  'widget.name': 'El cielo hoy',
  'widget.description': 'La luna, y una línea sobre el cielo de hoy.',
  'widget.a11y.label': '${phase}, luna en ${sign}. ${note}',
  'widget.a11y.illuminated': '${phase}, ${percent}% iluminada. ${note}',
  'widget.a11y.tap-hint': 'Abre Tides.',
  'widget.today.a11y.unheld': 'Sin registro de hoy.',

  'legal.notice.title': 'Qué ha cambiado',
  'legal.notice.lead': 'Hemos actualizado nuestra Política de privacidad y nuestros Términos de uso.',
  'legal.notice.privacy.label': 'Política de privacidad · versiones 1.1 a 1.16.1',
  'legal.notice.privacy.usage-page':
    'Contamos cómo se usa ${appName}, en una página privada que solo ve Tiago: altas, cuántas personas vuelven, registros y si llevan palabras, palabras de ánimo, qué funciones están activadas, cuánto cuesta la IA y qué versiones de la app se usan, con una lista de cuentas que muestra la actividad y nunca el contenido. Esa página existe desde junio de 2026, y nuestra Política de privacidad no lo decía hasta ahora. Para saber qué versiones siguen en uso, ahora también guardamos qué versión de la app ha usado tu cuenta. Nunca muestra nada de lo que has escrito, y puedes pedir que te dejemos fuera.',
  'legal.notice.privacy.health-consent':
    'Ahora tratamos tu diario como información sobre tu salud, por precaución: lo que escribes, y semanas de ánimos, pueden decir algo sobre cómo has estado. Aceptar estos documentos es tu consentimiento explícito para ello, para tu diario, para las lecturas con IA mientras estén activadas y para Lo que ${appName} va notando si lo activas. Puedes retirarlo: las lecturas con IA y Lo que ${appName} va notando tienen cada una un interruptor en Ajustes, en Tus datos, y Eliminar cuenta pone fin al diario.',
  'legal.notice.privacy.awareness':
    'Nuevo, y desactivado hasta que lo actives: Lo que ${appName} va notando. Con las semanas mira las palabras de ánimo que eliges, dónde quedan en el dial, cuándo hiciste el registro y los temas que ${appName} anotó de tus entradas, en los 180 días anteriores, y te ofrece frases sobre cómo cambian tus días. Nunca lee tus frases, no interviene ninguna IA y solo tú lo ves. Al desactivarlo se borra al instante lo que había notado.',
  'legal.notice.privacy.terms-record':
    'Ahora guardamos un registro de qué versión de estos documentos aceptaste y cuándo, y del día en que elegiste Ahora no, si lo hiciste. Está en tu exportación de datos.',
  'legal.notice.privacy.notifications':
    'Al empezar, las cuentas que cumplen los requisitos reciben una sola invitación a las notificaciones en la página de un día recién guardado, cuando ya está la lectura o el texto que la sustituye. Si sales antes o aparece la tarjeta de ayuda, la invitación espera a una entrada posterior. Tiene tres filas (Un momento para escribir, Novedades en Ecos, Fase lunar), y solo el momento diario empieza activado. Novedades en Ecos y Fase lunar comparten un límite de dos avisos por semana, nunca los dos el mismo día. El momento diario se planifica como mucho una vez al día y se omite en los días con un aviso lunar programado, o cuando el teléfono ya sabe que has escrito o que saltó otro aviso. Tus ajustes de notificación se mantienen tal como los dejaste.',
  'legal.notice.privacy.share':
    'La lectura semanal del cielo se puede compartir ahora como una tarjeta, dibujada en tu propio teléfono. No lleva nada de lo que has escrito, y nosotros no sabemos cuándo la compartes.',
  'legal.notice.privacy.location':
    'Si lo permites, ${appName} lee tu ubicación precisa, para nombrar la ciudad en la que estás de verdad; en Android esto es nuevo. Puedes elegir la aproximada. La lectura precisa se queda en tu teléfono, salvo la consulta del nombre de la ciudad que tu teléfono hace con Google o Apple. Lo que nos llega se redondea a una cuadrícula de unos 3 km.',
  'legal.notice.privacy.place':
    'Cada entrada nueva puede conservar más o menos dónde se escribió (la ciudad y una posición redondeada a unos 3 km) y la luz en que escribiste. La ciudad se guarda con la entrada y se exporta; las versiones anteriores de la app la muestran en la página de ese día, en el Diario, y las posteriores no. Lo demás se guarda y se exporta. Necesita permiso de ubicación; sin él, ninguna entrada conserva un lugar. Con el tiempo es un historial de lugares, visible solo para ti.',
  'legal.notice.privacy.sentry':
    'La sección de informes de fallos describe ahora también unas mediciones de tiempos anónimas, y qué recoge un informe de fallo — nunca lo que escribes.',
  'legal.notice.privacy.apple':
    'En iPhone ya puedes iniciar sesión con Apple, además de con Google. Explicamos qué nos da Apple, qué significa Hide My Email y la única credencial que guardamos para que eliminar tu cuenta ponga fin también al acceso de ${appName} en Apple.',
  'legal.notice.privacy.ios-journal':
    'La app para iPhone no pide tu fecha, hora ni lugar de nacimiento, ni ofrece lecturas del cielo basadas en el nacimiento. Las fases lunares y el tiempo siguen en el diario. Lo que facilitaste en Android permanece en tu cuenta hasta que lo elimines allí o nos pidas que lo hagamos.',
  'legal.notice.privacy.ai-choice':
    'En iPhone, antes de abrir el diario o sincronizar entradas guardadas, eliges si enviamos a OpenAI en Estados Unidos lo que escribes al registrar el día, tu ánimo, el contexto del tiempo y la luna, y pasajes breves de entradas anteriores para crear una lectura diaria, un registro breve con etiquetas, respuestas, una carta semanal y una comprobación de seguridad. Si sigues sin IA, las entradas se guardan igualmente. En Android se mantiene la activación inicial de la IA y el interruptor de Ajustes.',
  'legal.notice.privacy.dreams-essays-health':
    'Ahora puedes guardar sueños y ensayos. En iPhone, Apple Salud recibe una entrada de Estado de ánimo solo si activas su interruptor independiente; la app no vuelve a leerla.',
  'legal.notice.privacy.us-hosting':
    'El servidor y la base de datos de la app están actualmente en California, Estados Unidos. Nuestra indicación anterior de que el servidor estaba en la Unión Europea era incorrecta; la Política de privacidad ahora indica dónde está.',
  'legal.notice.privacy.astrology-choice':
    'El registro inicial ya no pregunta por la astrología ni por los datos de nacimiento. La capa de astrología la activas más adelante, en Ajustes, donde también introduces tus datos de nacimiento, o mediante una tarjeta de Ecos que lleva a esas mismas pantallas de Ajustes. No se muestra ni se lee nada astrológico hasta que la capa está activada.',
  'legal.notice.privacy.astrology-switch':
    'Ajustes incorpora ahora un interruptor Astrología. Desactivado, oculta todas las superficies astrológicas de ${appName} — no elimina tus datos de nacimiento, ni tu carta, ni la historia escrita a partir de ellos. Todo eso se queda hasta que lo elimines tú.',
  'legal.notice.privacy.birth-removal':
    'Ajustes tiene ahora Eliminar datos de nacimiento, que borra tu fecha, hora y lugar de nacimiento, la carta calculada a partir de ellos y la historia que cuenta, todo con un solo mantener pulsado. Hasta ahora nuestra Política de privacidad decía que podías vaciar esos campos, y no podías. El control existe ahora; la frase fue falsa durante todo el tiempo que estuvo publicada.',
  'legal.notice.privacy.room-sky':
    'Ecos llevaba una frase sobre el cielo de ${appName} en conjunto, por ejemplo que la mayor parte está bajo un cielo despejado. Las versiones actuales de la app ya no la muestran ni la piden; se sigue calculando para las versiones anteriores que sí, y tu lugar guardado sigue siendo uno de los lugares contados. Puedes pedirnos que te dejemos fuera.',
  'legal.notice.privacy.room-sky-limits':
    'Lee tu lugar guardado y nada más: ni tus entradas, ni tu ánimo, ni tus datos de nacimiento, ni si has hecho alguna vez un registro. La frase no nombra a nadie: ningún nombre, ninguna ciudad, ninguna coordenada, ningún recuento, ningún porcentaje. Es lo primero en ${appName} que se apoya en nuestro interés legítimo, y nuestra Política de privacidad explica qué significa eso.',
  'legal.notice.privacy.notifications-ios':
    'Al empezar, las cuentas que cumplen los requisitos reciben una sola invitación a las notificaciones en la página de un día recién guardado, cuando ya está la lectura o el texto que la sustituye. Si sales antes o aparece la tarjeta de ayuda, la invitación espera a una entrada posterior. Tiene tres filas (Un momento para escribir, Novedades en Ecos, Fase lunar), y solo el momento diario empieza activado. Novedades en Ecos y Fase lunar comparten un límite de dos avisos por semana, nunca los dos el mismo día. El momento diario se planifica como mucho una vez al día y se omite en los días con un aviso lunar programado, o cuando el teléfono ya sabe que has escrito o que saltó otro aviso. Tus ajustes de notificación se mantienen tal como los dejaste.',
  'legal.notice.privacy.location-ios':
    'En iPhone y en Android la lectura de la ubicación es precisa o aproximada según el permiso que des, y solo se lee mientras la app está abierta. Lo que nos llega se redondea a una cuadrícula de unos 3 km.',
  'legal.notice.privacy.room-sky-limits-ios':
    'Lee tu lugar guardado y nada más: ni tus entradas, ni tu ánimo, ni si has hecho alguna vez un registro. La frase no nombra a nadie: ningún nombre, ninguna ciudad, ninguna coordenada, ningún recuento, ningún porcentaje. Es lo primero en ${appName} que se apoya en nuestro interés legítimo, y nuestra Política de privacidad explica qué significa eso.',
  'legal.notice.privacy.birth-details-ios':
    'Si usaste ${appName} en Android y le diste tus datos de nacimiento, siguen en tu cuenta sin cambios, con todo lo que se calculó a partir de ellos. Esta app para iPhone no los muestra ni los pide. Para eliminarlos, usa Eliminar datos de nacimiento en la app para Android, o escribe a hello@example.com y lo haremos por ti.',
  'legal.notice.privacy.questions':
    'En la pantalla Tú, ${appName} puede ofrecerte seis preguntas breves sobre cómo te has sentido últimamente. Ahora mismo no están activadas, así que no se pregunta a nadie y nadie ha respondido nada: nuestra Política de privacidad las describe igualmente, para que puedas leer qué son antes del día en que aparezcan. Si alguna vez se ofrecen: responderlas sería cosa tuya, podrías pasar cualquier pregunta, y salir antes del final no guarda nada. No habría puntuación ni resultado. Las respuestas se quedarían en nuestro servidor en Estados Unidos, no llegarían a ninguna IA, y se eliminarían con tu cuenta o cuando nos pidieras que las elimináramos. Eliminar cuenta está siempre en Ajustes, en Tus datos.',
  'legal.notice.privacy.profiling':
    'Nuestra Política de privacidad decía que no elaboramos perfiles sobre ti. Leído sin más, era más amplio de lo que debía. El dibujo de la pantalla Tú se hace automáticamente con tus propios registros, y según el RGPD eso es elaboración de perfiles: así que ahora lo llamamos así y decimos exactamente qué es —hecho para ti, no mostrado a nadie más y sin decidir nada sobre ti.',
  'legal.notice.privacy.age':
    'La política decía que el campo de fecha de nacimiento era nuestra puerta de edad. No lo es: puedes dejar la fecha de nacimiento vacía, así que es algo que eliges darnos en Ajustes y no algo que comprobemos. No verificamos la edad; confirmas que tienes 16 años o más al iniciar sesión o al aceptar una actualización.',
  'legal.notice.privacy.memory-record':
    'Cuando ${appName} escribe tu lectura del día, guarda un registro breve de qué trataba esa entrada, hecho por una llamada aparte a OpenAI: unas palabras clave, una palabra de ánimo de una lista cerrada, hasta tres temas y, cuando algo quedó sin cerrar, una etiqueta breve con tus palabras. Desde esta versión también saca de cada entrada etiquetas de temas, personas y lugares, cada una con un fragmento breve, palabra por palabra, de lo que escribiste, y envía en una línea los nombres y lugares que usaste antes. Los nombres de otras personas de las que escribes pueden convertirse en etiquetas. Nadie en ${appName} las lee.',
  'legal.notice.privacy.free-while-small':
    'Tides+ está desactivado: toda cuenta lo tiene todo, sin coste. Eso ha ampliado a quién se le guarda el registro anterior. Antes solo ocurría en una cuenta con Tides+ y ahora ocurre en todas las cuentas en las que Lecturas con IA esté activado. No se envía nada nuevo a ninguna parte, y ninguna empresa nueva recibe nada. El interruptor Lecturas con IA, en Ajustes, dentro de Tus datos, lo detiene.',
  'legal.notice.privacy.email-auth':
    'Ya puedes iniciar sesión con una dirección de correo y una contraseña. Apple y Google siguen funcionando exactamente igual que antes. Si eliges una contraseña, guardamos un hash de una sola dirección de ella —nunca la contraseña— y te enviamos un código de seis dígitos para confirmar tu dirección, y otro si alguna vez necesitas poner una nueva. Esos códigos, y un aviso si alguien intenta registrarse en una dirección que ya tiene cuenta, son el único correo que ${appName} te va a enviar; los transporta una empresa llamada Resend, que no recibe más que tu dirección y el mensaje. Si no pones una contraseña, nada de tu cuenta cambia.',
  'legal.notice.privacy.daily-reading':
    'Tu lectura del día se escribe ahora a partir de lo que escribiste, la palabra de ánimo, la hora y el tiempo y la luna en palabras y, cuando una entrada anterior comparte un tema con ella, hasta dos pasajes breves de ella, palabra por palabra, con los títulos, los comienzos y las preguntas de tus últimas lecturas. La lectura puede ofrecer una interpretación tentativa apoyada en tus propias palabras; tú decides si encaja. OpenAI también puede recibir hasta seis etiquetas de la entrada de hoy y, cuando retomas un hilo mantenido, su etiqueta y una indicación aproximada de cuándo lo mantuviste. Ya no lleva la comparación con tu entrada anterior ni los hechos de tus entradas anteriores. El interruptor de Lecturas con IA, en Ajustes, dentro de Tus datos, sigue desactivándolo todo.',
  'legal.notice.privacy.day-page':
    'Cada día puede mostrar ahora etiquetas sacadas de tus propias palabras, que puedes quitar; ofrecerte mantener a la vista durante catorce días algo que quedó sin cerrar; y admitir hasta dos respuestas a tu lectura. La primera puede ser contestada por OpenAI, y antes de que veas esa contestación otra comprobación la compara con tus propias palabras; la segunda, siempre por una línea fija; las dos pasan antes por la comprobación de seguridad, y una respuesta marcada no recibe contestación. Ecos lista tus últimos temas, con las palabras en que se apoya cada uno, tus personas y lugares como nombres, y hasta dos hilos abiertos. Si empiezas una entrada desde un hilo que mantuviste, su etiqueta va a OpenAI con esa entrada. Las etiquetas se sacan en nuestro servidor de toda entrada, sea cual sea la versión de la app que uses; en las versiones antiguas se guardan pero no se muestran. Desactivar Lecturas con IA detiene las etiquetas y respuestas nuevas; lo que existe se queda.',
  'legal.notice.privacy.older-entries':
    'La revisión única asociada a la versión 1.14 de la Política de privacidad vuelve a enviar a OpenAI las entradas con texto de los noventa días anteriores que cumplen los requisitos, para crear etiquetas, en las cuentas que escribieron durante los cinco días previos a la revisión. Solo alcanza las entradas con texto que ya tienen un registro de memoria, mientras las lecturas con IA están activadas, sin las que la comprobación de seguridad marcó, y hasta un tope de gasto. Puedes pedirnos que eliminemos lo que cree, o desactivar Lecturas con IA en Ajustes, dentro de Tus datos, para detener todo lo posterior.',
  'legal.notice.privacy.unsaved-and-hard-day':
    'Si sales de la pantalla de escritura con palabras sin guardar, o la app pasa a segundo plano, ${appName} las conserva ahora en tu teléfono sin preguntar, y las borra cuando las guardas, las eliminas o cierras sesión. Una lectura escrita a partir de lo que escribiste guarda además una marca sí/no de si trató el día como uno muy difícil; nadie en ${appName} la lee.',
  'legal.notice.privacy.weekly-letter':
    'La carta semanal, que Tides escribe a partir de las entradas de tu semana mientras las lecturas con IA están activadas, se muestra ahora también en iPhone. No se envía nada nuevo.',
  'legal.notice.privacy.sky-image':
    'En Android, una vez a la semana ${appName} hace que OpenAI dibuje una ilustración del cielo nocturno a partir del cielo de esa semana. Es la misma para todo el mundo y nada sobre ti entra en la petición. Con la astrología activada, la app la descarga de nuestro servidor, que recibe la semana y la dirección de red de tu teléfono, como en cualquier petición de la app. Llegará a todas las cuentas cuando la activemos; hasta entonces la app muestra sus ilustraciones fijas. La tarjeta para compartir no la usa.',
  'legal.notice.privacy.voice': 'Puedes decir una entrada en voz alta. La grabación se envía a OpenAI para que la escriba. Tides no la almacena ni la registra en sus servidores, y la tabla de conservación publicada por OpenAI no indica conservación para supervisar abusos en ese servicio. Escribir en lugar de hablar, o desactivar las lecturas con IA, lo evita.',
  'legal.notice.terms.label':
    'Términos de uso · versiones 1.2 a 1.8.1',
  'legal.notice.terms.accept':
    'Ahora aceptas una versión nueva tocando Aceptar, no por seguir usando ${appName}. Si eliges Ahora no, puedes seguir leyendo tu diario, exportarlo o eliminar tu cuenta durante 30 días; después, se eliminan tu cuenta y todo lo que contiene. No hay correo ni recordatorio.',
  'legal.notice.terms.consent':
    'Los Términos dan ahora a ese consentimiento una sección propia, y dicen cómo retirarlo.',
  'legal.notice.terms.ai-uses':
    'Los Términos nombran ahora lo que ${appName} hace con lo que escribes mientras las lecturas con IA están activadas: la lectura del día y la carta semanal, el registro y las etiquetas de cada entrada, la contestación a una respuesta tuya y la comprobación de seguridad.',
  'legal.notice.terms.age':
    '${appName} es ahora para personas de 16 años o más. Antes era a partir de 13.',
  'legal.notice.terms.trial':
    'Los catorce días gratuitos de Tides+ los regalamos nosotros; no son una prueba de la tienda, y no hay nada que cancelar. Solo se conceden mientras Tides+ está activado; con Tides+ desactivado no hacen falta y no se dan.',
  'legal.notice.terms.withdrawal':
    'Una suscripción se cobra de inmediato, así que el derecho de desistimiento de 14 días —y el de arrepentimiento de 7 días en Brasil— recae sobre dinero que has pagado de verdad. El texto anterior lo minusvaloraba.',
  'legal.notice.terms.rename':
    'El documento cubre ahora las dos formas de iniciar sesión, y pasa a llamarse Términos de uso en lugar de Términos del servicio. El acuerdo no cambia.',
  'legal.notice.terms.questions':
    'Los términos dicen ahora sin rodeos que esas preguntas no son una prueba, ni un cribado, ni una evaluación, ni un diagnóstico, y que tus respuestas son contenido tuyo: nunca se usan para entrenar IA, nunca se envían a ninguna IA y se eliminan con tu cuenta. Si quieres que se eliminen antes, puedes pedírnoslo por correo.',
  'legal.notice.terms.free-while-small':
    'Tides+ está desactivado. No hay nada que comprar, nada que cancelar y no se regalan días gratuitos, porque una cuenta nueva lo tiene todo desde el principio. Las secciones sobre la suscripción se quedan en los Términos, en suspenso, para el día en que vuelva.',
  'legal.notice.terms.grandfather':
    'Si volvemos a activar Tides+, no empezaremos a cobrar a ninguna cuenta que ya existiera mientras estaba desactivado, por lo que esa cuenta ya tenía.',
  'legal.notice.terms.email-auth':
    'Si pones una contraseña, mantenerla a salvo te corresponde a ti. No podemos leértela de vuelta, y quien la tenga puede leer tu diario. Iniciar sesión con Apple o con Google funciona exactamente igual que antes.',
  'legal.notice.deletion':
    'Si prefieres no seguir, Eliminar cuenta está siempre en Ajustes, en Tus datos.',
  'legal.notice.a11y.announce':
    'Qué ha cambiado en nuestra Política de privacidad y en nuestros Términos de uso.',
  'legal.notice.accept':
    'Aceptar',
  'legal.notice.accept.a11y':
    'Acepta la Política de privacidad y los Términos de uso actualizados.',
  'legal.notice.decline':
    'Ahora no',
  'legal.notice.decline.a11y':
    'Cierra esto sin aceptar.',
  'legal.notice.declined.haze':
    'Puedes seguir leyendo tu diario durante treinta días. Después se borran tu cuenta y tu diario, salvo que aceptes desde el dial o en Ajustes.',
  'legal.notice.reopen.label':
    'Términos actualizados',
  'legal.notice.reopen.sub':
    'Leer y aceptar',
  'legal.notice.readonly.today':
    'Podrás volver a registrar el día cuando aceptes los Términos actualizados.',
  'legal.notice.readonly.dial.a11y':
    'Abre los Términos actualizados.',
  // settings-list (chunk 3) — 29 new keys, authored per settings-list-spec.md §12.2
  'you.account.name.aside': 'Solo se usa para saludarte. Hasta 80 caracteres, y puedes cambiarlo cuando quieras.',
  'you.account.name.chars': '${n} caracteres restantes',
  'you.appearance.language.aside': 'Cambiar el idioma también cambia el de las nuevas lecturas.',
  'you.reflection.lens.aside': 'Tus entradas se quedan tal como las escribiste. Esto solo cambia el enfoque de las nuevas lecturas.',
  'you.reflection.lens.aside.off': 'Tus entradas se quedan tal como las escribiste. Esta elección se usará en las nuevas lecturas si las activas.',
  'you.reflection.lens.note.gestalt': 'La lectura se centra en lo que sientes hoy, tal como está ahora.',
  'you.reflection.lens.note.psychoanalysis': 'La lectura busca lo que se repite entre tus entradas y lo nombra.',
  'you.reflection.lens.note.cbt': 'La lectura intenta poner en palabras el pensamiento que hay debajo de lo que sientes.',
  'you.reflection.lens.note.neo-spiritual': 'La lectura tiene en cuenta la hora, el cielo y la estación junto a cómo te sientes.',
  'you.notifications.moon-phase.sub': 'Con la luna nueva, llena o en cuarto, unas cuatro veces al mes. Como máximo dos avisos por semana entre la fase lunar y Ecos.',
  'you.notifications.moon-sign.sub': 'Cuando la luna entra en un signo nuevo: cada dos o tres días.',
  'you.notifications.moon-sign.hint.off': 'Se activa desde Datos de nacimiento, donde lees tu cielo.',
  'you.notifications.new-insight.sub': 'Cuando aparece un patrón nuevo o una lectura del cielo en Ecos. Como máximo, dos avisos por semana entre Ecos y la fase lunar.',
  'you.notifications.new-insight.layerOff.sub': 'Cuando aparece en Ecos un nuevo patrón en tus días. Como máximo dos avisos por semana entre Ecos y la fase lunar.',
  'you.notifications.daily-reminder.sub': 'Como máximo un aviso al día, a la hora que elijas. Se omite si ya has guardado el día o hay otro aviso.',
  'you.notifications.hour.label': 'Hora del recordatorio',
  'you.notifications.hour.sub': 'Tu hora de bajar el ritmo.',
  'you.notifications.hour.aside': 'Elige la hora en que el día empieza a cerrarse para ti. Se envía en punto, nunca antes.',
  'you.sky.location.aside': 'Se usa para el cielo que tienes encima y el tiempo que te rodea. Cada entrada guarda también el lugar aproximado donde la escribiste, para que ${appName} pueda recordarte la ciudad cuando reaparezca.',
  'you.sky.location.locating': 'Buscándote…',
  'you.birth.place.aside': 'El lugar fija el horizonte de tu carta. Si no es el correcto, puedes eliminar tus datos de nacimiento.',
  'you.birth.time.hour': 'Hora',
  'you.birth.time.minute': 'Minuto',
  'you.birth.time.clear': 'Borrar',
  'you.data.delete.body': 'Esto elimina tu cuenta, cada entrada que has escrito, tus datos de nacimiento, tus lecturas y tus cartas. No guardamos nada para después y nada se puede recuperar.',
  'you.data.delete.body.ios': 'Esto elimina tu cuenta y todo lo que se guarda con ella: cada entrada y cada sueño que has escrito, tus lecturas y tus cartas. No guardamos nada para después y nada se puede recuperar.',
  'you.data.delete.health': 'Lo que ${appName} añadió a la app Salud se queda allí. Puedes borrarlo en Salud.',
  'you.data.delete.hold': 'Mantén pulsado para eliminar',
  'you.data.delete.holding': 'Sigue pulsando…',
  'you.data.delete.keep': 'Quedarme con mi cuenta',
  'you.data.export.preparing': 'Preparando…',
  'you.settings.action.never-mind': 'Déjalo',
  'you.settings.action.close-hint': 'Desliza hacia abajo para cerrar, o pulsa Listo',
  'you.tidesplus.price': '${monthly} al mes, o ${yearly} al año',
  'you.tidesplus.price.monthly': '${monthly} al mes',
  'you.questions.offer.line':
    'Si quieres, responde unas preguntas para que el mapa de arriba refleje mejor cómo te has sentido.',
  'you.questions.offer.cadence':
    'Las preguntas van sobre las últimas semanas. Si respondes de nuevo, tus respuestas nuevas sustituirán a las anteriores.',
  'you.questions.offer.action': 'De qué van',
  'you.questions.offer.action.a11y': 'Leer de qué van estas preguntas, antes de contestar nada.',
  'you.questions.offer.accept': 'Adelante',
  'you.questions.offer.decline': 'Ahora no',
  'you.questions.intro.title': 'Unas preguntas sobre cómo te has sentido',
  'you.questions.intro.body.1':
    'Van sobre cómo te has sentido durante las últimas semanas, no solo hoy.',
  'you.questions.intro.body.2':
    'No recibirás una puntuación, una lectura ni un resultado. El mapa se basa en tus entradas; estas respuestas le dan más información para representarte mejor.',
  'you.questions.intro.body.3':
    'Puedes parar cuando quieras y saltarte cualquier pregunta.',
  'you.questions.terms.1':
    'Estas preguntas tratan de cómo te has sentido en una temporada reciente de tu vida.',
  'you.questions.terms.2':
    'Responder es opcional, puedes parar en cualquier momento y nada en ${appName} funciona de otra manera si dices que no.',
  'you.questions.terms.3':
    '${appName} crea un mapa visual a partir de tus entradas. Tus respuestas añaden detalle a ese mapa y no se usan para nada más.',
  'you.questions.terms.4':
    'No hay puntuación, ni diagnóstico, ni comparación con nadie: tus respuestas no se envían nunca a ninguna IA, no se usan nunca para decidir nada, no se comparten nunca con nadie y nunca se convierten en una notificación.',
  'you.questions.terms.5':
    'Tus respuestas se guardan en el servidor de ${appName}, en Estados Unidos, hasta que elimines tu cuenta, y responder de nuevo sustituye a las respuestas que diste antes. Eliminar cuenta está siempre en Ajustes, en Tus datos.',
  'you.questions.terms.6':
    'Las respuestas sobre cómo te has sentido son datos relativos a la salud según la ley europea, y aceptar aquí abajo es tu consentimiento explícito para que ${appName} las guarde. Si dices que no, anotamos esa decisión para respetarla. Al hacerlo, no se envía ninguna respuesta.',
  'you.questions.intro.accept': 'Sí, guardar mis respuestas',
  'you.questions.intro.decline': 'No, prefiero no hacerlo',
  'you.questions.leave.a11y': 'Salir de estas preguntas.',
  'you.questions.item.tempo.prompt': 'Estas últimas semanas, ¿a qué ritmo han ido tus días?',
  'you.questions.item.tempo.option.faster': 'Más deprisa de lo que podía seguirles.',
  'you.questions.item.tempo.option.full': 'Llenos, y yo iba con ellos.',
  'you.questions.item.tempo.option.slow-suited': 'Lentos, y me venía bien.',
  'you.questions.item.tempo.option.slow-dragged': 'Lentos, y se me hacían largos.',
  'you.questions.item.tempo.option.blurred': 'Se me han mezclado unos con otros.',
  'you.questions.item.weight.prompt':
    'Últimamente, ¿has vivido los días conforme llegaban o los has sentido como una carga?',
  'you.questions.item.weight.option.walking-into': 'Los iba viviendo conforme llegaban.',
  'you.questions.item.weight.option.carrying': 'Los sentía como una carga.',
  'you.questions.item.weight.option.both': 'Una cosa y luego la otra, según el día.',
  'you.questions.item.weight.option.neither': 'Ninguna de las dos cosas. Los días simplemente pasaban.',
  'you.questions.item.movement.prompt':
    'En las últimas semanas, ¿tu ánimo ha cambiado o se ha mantenido parecido?',
  'you.questions.item.movement.option.one-weather': 'Casi siempre me he sentido igual.',
  'you.questions.item.movement.option.slow-shift': 'Ha ido cambiando, pero despacio.',
  'you.questions.item.movement.option.with-surroundings': 'Cambiaba según lo que pasaba a mi alrededor.',
  'you.questions.item.movement.option.swung':
    'Ha dado bandazos — unos días no se parecían a otros.',
  'you.questions.item.movement.option.unfocused':
    'No sabría decirlo.',
  'you.questions.item.contact.prompt':
    'Cuando ha pasado algo bueno estos días, ¿hasta qué punto has podido sentirlo?',
  'you.questions.item.contact.option.all-the-way': 'Lo he sentido plenamente.',
  'you.questions.item.contact.option.partway': 'Lo he sentido un poco, pero se ha pasado pronto.',
  'you.questions.item.contact.option.at-the-edge': 'Apenas lo he sentido.',
  'you.questions.item.contact.option.nothing-recalled':
    'Ahora mismo no me viene nada a la cabeza.',
  'you.questions.item.agency.prompt':
    'En estas últimas semanas, ¿sentías que estabas viviendo tus días o que las cosas simplemente te pasaban?',
  'you.questions.item.agency.option.living': 'Sentía que vivía mis días.',
  'you.questions.item.agency.option.both': 'Algo de las dos cosas.',
  'you.questions.item.agency.option.happened': 'Sobre todo sentía que las cosas me pasaban.',
  'you.questions.item.agency.option.not-thought': 'No lo había pensado así.',
  'you.questions.item.legibility.prompt':
    'Cuando has intentado describir cómo te sentías, ¿has encontrado las palabras?',
  'you.questions.item.legibility.option.close-enough': 'Sí, más o menos.',
  'you.questions.item.legibility.option.near-not-it': 'Solo en parte.',
  'you.questions.item.legibility.option.not-reached': 'Algunos días ni lo he intentado.',
  'you.questions.pass': 'Esta la paso',
  'you.questions.back.a11y': 'Volver a lo anterior.',
  'you.questions.left.haze': 'No se han guardado tus respuestas.',
  'you.questions.closing.1': 'Ya están todas.',
  'you.questions.closing.2':
    'No recibirás una lectura ni un resultado. Si guardas tus respuestas, se usarán para el mapa, pero no aparecerán por separado en él.',
  'you.questions.closing.3':
    'Puede que al responder hayas notado algo sobre ti. ${appName} no sacará conclusiones por ti.',
  'you.questions.closing.keep': 'Guardarlas',
  'you.questions.closing.discard': 'No guardarlas',
  'you.questions.closing.note': 'Todavía no se ha guardado ninguna respuesta.',

  'email.confirm.subject': 'Tu código de ${appName}',
  'email.confirm.body':
    'Este es el código para confirmar tu dirección:\n\n${code}\n\nSirve durante los próximos ${minutes} minutos. En cuanto lo escribas en ${appName}, tu cuenta queda abierta.\n\nSi no lo has pedido tú, puedes dejarlo pasar. Sin el código no se abre nada.',

  'email.reset.subject': 'Una contraseña nueva para ${appName}',
  'email.reset.body':
    'Este es el código para poner una contraseña nueva:\n\n${code}\n\nSirve durante los próximos ${minutes} minutos.\n\nSi no lo has pedido tú, puedes dejarlo pasar. Tu contraseña no ha cambiado, y no cambiará sin el código.',

  'email.account-exists-provider.subject': 'Ya tienes una cuenta en ${appName}',
  'email.account-exists-provider.body':
    'Alguien acaba de intentar registrarse con esta dirección, y aquí ya hay una cuenta: una que inicia sesión con ${provider}.\n\nAbre ${appName} y elige continuar con ${provider}. Todo lo que has escrito sigue donde lo dejaste.\n\nNo se ha puesto ninguna contraseña, y nada ha cambiado.',

  'email.account-exists-password.subject': 'Ya tienes una cuenta en ${appName}',
  'email.account-exists-password.body':
    'Alguien acaba de intentar registrarse con esta dirección, y aquí ya hay una cuenta, con contraseña.\n\nSi has sido tú y no recuerdas la contraseña, abre ${appName}, inicia sesión con tu correo y elige la opción de contraseña olvidada. Te llegará un código a esta dirección.\n\nNo se ha cambiado ninguna contraseña, y no se ha añadido nada.',

  'auth.email.entry': 'Entrar con correo',
  'signin.promise.title':
    'Escribe lo que llevas dentro.',
  'signin.promise.sub': 'Tu diario emocional privado. Con las lecturas activadas, Tides conecta lo que escribes con entradas anteriores.',
  'signin.why':
    'Sobre tu cuenta',
  'signin.why.title':
    '¿Por qué tengo que entrar?',
  'signin.why.what.title':
    'Un lugar para tus días',
  'signin.why.what.body':
    'Escribe a tu manera. Con las lecturas activadas, una lectura puede conectar tu entrada con otros días, a partir de tus propias palabras.',
  'signin.why.account.title':
    'Para guardar tu diario',
  'signin.why.account.body':
    '${appName} guarda tus entradas para que puedas volver a ellas. Las demás personas que usan ${appName} no pueden ver lo que escribes.',
  'signin.why.see.title':
    'Qué recibimos al entrar',
  'signin.why.see.body':
    'Google nos da tu correo, un identificador de tu cuenta y, si lo facilita, tu nombre. Nunca recibimos tu contraseña de Google. Si entras con correo y contraseña, guardamos una versión protegida de la contraseña que no permite leer la original.',
  'signin.why.see.body.ios':
    'Apple o Google nos dan tu correo, un identificador de tu cuenta y, si lo facilitan, tu nombre. Nunca recibimos tu contraseña de Apple o Google. Si eliges Ocultar mi correo con Apple, recibimos una dirección de reenvío en lugar de tu correo real. Si entras con correo y contraseña, guardamos una versión protegida de la contraseña que no permite leer la original.',
  'signin.why.ai.title':
    'Tus palabras y la IA',
  'signin.why.ai.body':
    'En Android, las lecturas con IA están activadas al crear la cuenta.\n\nCon las lecturas con IA activadas, enviamos datos a OpenAI, en Estados Unidos, en llamadas separadas: lo que escribes, la palabra de ánimo y su intensidad, el momento en que escribes, el tiempo y la luna. También pueden ir pasajes de entradas anteriores, nombres de personas y lugares que hayas escrito, partes de lecturas anteriores y tus respuestas. Si activas la astrología, pueden ir también unas palabras sobre el cielo sacadas de tu carta. Se usan para las lecturas del día y de la semana, el registro y las etiquetas de cada entrada, las contestaciones a tus respuestas, una comprobación de que cada contestación se apoya en tus palabras y una comprobación de seguridad que busca señales de autolesión. La Política de privacidad detalla qué lleva cada llamada.\n\nNo añadimos tu nombre, correo, identificador de cuenta, datos de nacimiento ni coordenadas. Esos datos pueden aparecer en tus palabras o en los pasajes y lecturas que las repiten. OpenAI no usa este contenido para entrenar sus modelos. Puedes desactivarlas en Ajustes → Tus datos → Lecturas con IA.',
  'signin.why.ai.body.ios':
    'En iPhone decides si permites las lecturas con IA antes de abrir el diario.\n\nCon las lecturas con IA activadas, enviamos datos a OpenAI, en Estados Unidos, en llamadas separadas: lo que escribes, la palabra de ánimo y su intensidad, el momento en que escribes, el tiempo y la luna. También pueden ir pasajes de entradas anteriores, nombres de personas y lugares que hayas escrito, partes de lecturas anteriores y tus respuestas. Se usan para las lecturas del día y de la semana, el registro y las etiquetas de cada entrada, las contestaciones a tus respuestas, una comprobación de que cada contestación se apoya en tus palabras y una comprobación de seguridad que busca señales de autolesión. La Política de privacidad detalla qué lleva cada llamada.\n\nNo añadimos tu nombre, correo, identificador de cuenta, datos de nacimiento ni coordenadas. Esos datos pueden aparecer en tus palabras o en los pasajes y lecturas que las repiten. OpenAI no usa este contenido para entrenar sus modelos. Puedes desactivarlas en Ajustes → Tus datos → Lecturas con IA.',
  'signin.why.mail.title':
    'Sin anuncios ni boletines',
  'signin.why.mail.body':
    'No mostramos publicidad ni vendemos tus datos. Solo enviamos códigos para confirmar tu correo o cambiar tu contraseña, y un aviso si alguien intenta crear una cuenta con un correo que ya tiene una.',
  'signin.why.yours.title':
    'Tú decides',
  'signin.why.yours.body':
    'Puedes exportar tu diario o eliminar tu cuenta desde Ajustes cuando quieras.',
  'signin.why.note':
    'Si algo de esto te preocupa, escríbenos a hello@example.com. Te responde una persona.',
  'signin.why.copy':
    'Copiar dirección',
  'signin.why.copy.a11y':
    'Copiar la dirección de correo',
  'signin.why.copied':
    'Dirección copiada',
  'auth.email.entry.a11y': 'Usar un correo para iniciar sesión o crear una cuenta.',

  'auth.email.field.email.label': 'Correo',
  'auth.email.field.email.placeholder': 'tu@ejemplo.com',
  'auth.email.field.password.label': 'Contraseña',
  'auth.email.reveal.show': 'Mostrar',
  'auth.email.reveal.hide': 'Ocultar',
  'auth.email.reveal.show.a11y': 'Mostrar la contraseña',
  'auth.email.reveal.hide.a11y': 'Ocultar la contraseña',
  'auth.email.back.a11y': 'Volver',
  'auth.email.password.floor': 'Diez caracteres o más.',
  'auth.email.password.floor.appendix': 'No hace falta nada más.',
  'auth.email.error.password-is-email': 'Esa es tu dirección de correo. Mejor otra cosa.',
  'auth.email.error.password-too-common': 'Esa la adivinan mucho. Mejor otra cosa.',
  'auth.email.error.password-mismatch':
    'Esa no es la contraseña que elegiste al empezar. ¿Lo intentamos otra vez?',

  'auth.email.error.email-invalid': 'Eso todavía no parece una dirección de correo.',
  'auth.email.error.offline':
    'No hemos podido contactar con ${appName} ahora mismo. ¿Lo intentamos otra vez?',
  'auth.email.error.generic': 'Algo no ha ido del todo bien. ¿Lo intentamos otra vez?',
  'auth.email.error.too-many.haze':
    'Han sido muchos intentos en poco rato. Mejor esperar un minuto.',

  'auth.email.signin.title': 'Iniciar sesión',
  'auth.email.signin.cta': 'Entrar',
  'auth.email.signin.cta.loading': 'Entrando…',
  'auth.email.signin.forgot': 'He olvidado la contraseña',
  'auth.email.signin.create': 'Crear una cuenta',
  'auth.email.signin.error':
    'Con esos datos no se ha abierto la sesión. Puedes repasarlos, o crear una cuenta aquí abajo.',
  'auth.email.signin.ack.password-set': 'La contraseña ya está puesta.',
  'auth.email.signin.ack.password-set.detail':
    'Se ha cerrado la sesión en todos los dispositivos, también en este. Puedes entrar aquí abajo.',
  'auth.email.signin.pending.note': '${email} está pendiente de confirmar.',
  'auth.email.signin.pending.cta': 'Terminar de confirmar',

  'auth.email.create.title': 'Crear una cuenta',
  'auth.email.create.cta': 'Continuar',
  'auth.email.create.cta.loading': 'Enviando…',
  'auth.email.create.signin': 'Ya tengo una cuenta',

  'auth.email.confirm.title': 'Mira tu correo',
  'auth.email.confirm.sub': 'Hemos enviado un código de seis dígitos a ${email}.',
  'auth.email.confirm.note':
    'Si esa dirección ya tenía una cuenta, el correo te lo dirá en lugar del código.',
  'auth.email.field.code.label': 'Código de seis dígitos',
  'auth.email.confirm.cta': 'Confirmar',
  'auth.email.confirm.cta.loading': 'Comprobando…',
  'auth.email.confirm.password.hint':
    '${appName} nunca deja una contraseña esperando, así que aquí vuelve a pedírtela.',

  'auth.email.code.mismatch': 'Ese código no coincide. ¿Lo intentamos otra vez?',
  'auth.email.code.mismatch.last':
    'Ese código no coincide. Queda un intento, y luego te enviamos uno nuevo.',
  'auth.email.code.expired.title': 'Ese código ya se ha apagado',
  'auth.email.code.expired.body':
    'Los códigos se apagan a los quince minutos. Podemos enviarte uno nuevo.',
  'auth.email.code.resend': 'Enviar otro código',
  'auth.email.code.resend.sent':
    'Otro código va de camino. Si no llega, puedes volver a pedirlo dentro de unos minutos.',
  'auth.email.code.resend.cta': 'Enviar un código nuevo',
  'auth.email.code.resend.cta.loading': 'Enviando…',

  'auth.email.recover.title': 'Una contraseña olvidada',
  'auth.email.recover.sub': 'Nos dices el correo y el código llega después.',
  'auth.email.recover.cta': 'Enviar un código',
  'auth.email.recover.cta.loading': 'Enviando…',
  'auth.email.recover.confirm.title': 'Mira tu correo',
  'auth.email.recover.confirm.sub':
    'Si ${email} tiene una cuenta, un código de seis dígitos va de camino.',
  'auth.email.recover.confirm.sub.rejected':
    'Ese código no coincide, así que no ha cambiado nada. ¿Probamos otra vez con los seis dígitos?',
  'auth.email.recover.confirm.cta': 'Continuar',

  'auth.email.reset.title': 'Una contraseña nueva',
  'auth.email.reset.sub': 'Que sea algo que vayas a recordar.',
  'auth.email.reset.cta': 'Guardar la contraseña',
  'auth.email.reset.cta.loading': 'Guardando…',
  'auth.email.reset.warning':
    'Al guardarla se cierra la sesión en todos los dispositivos, también en este.',

  'sky.moon.new': 'luna nueva',
  'sky.moon.waxing-crescent': 'luna creciente',
  'sky.moon.first-quarter': 'cuarto creciente',
  'sky.moon.waxing-gibbous': 'luna gibosa creciente',
  'sky.moon.full': 'luna llena',
  'sky.moon.waning-gibbous': 'luna gibosa menguante',
  'sky.moon.last-quarter': 'cuarto menguante',
  'sky.moon.waning-crescent': 'luna menguante',
  'sky.condition.drizzle-light': 'llovizna ligera',
  'sky.condition.drizzle': 'llovizna',
  'sky.condition.drizzle-freezing': 'llovizna helada',
  'sky.condition.rain-light': 'lluvia ligera',
  'sky.condition.rain-heavy': 'lluvia fuerte',
  'sky.condition.rain-freezing': 'lluvia helada',
  'sky.condition.snow-light': 'nieve ligera',
  'sky.condition.snow-heavy': 'nieve intensa',
  'sky.condition.snow-grains': 'granos de nieve',
  'sky.condition.showers-light': 'chubascos ligeros',
  'sky.condition.showers': 'chubascos',
  'sky.condition.showers-heavy': 'chubascos fuertes',
  'sky.condition.snow-showers-light': 'chubascos de nieve ligeros',
  'sky.condition.snow-showers': 'chubascos de nieve',
  'sky.condition.storm-hail': 'tormenta con granizo',
  'sky.feels-like': 'sensación de ${temp}°C',
  'sky.wind.breezy': 'con brisa',
  'sky.wind.windy': 'ventoso',
  'sky.pressure.falling': 'presión bajando',
  'sky.pressure.rising': 'presión subiendo',
  'sky.moment.part.morning': 'por la mañana',
  'sky.moment.part.afternoon': 'por la tarde',
  'sky.moment.part.evening': 'al anochecer',
  'sky.moment.part.night': 'por la noche',
  'sky.moment.local-time': '${time} hora local',
  'sky.sun.just-after-sunset': 'justo después del atardecer',
  'sky.sun.shortly-before-sunset': 'poco antes del atardecer',
  'sky.sun.just-after-sunrise': 'justo después del amanecer',
  'sky.sun.shortly-before-sunrise': 'poco antes del amanecer',
  'sky.sun.hours-after-sunset': '${hours} h después del atardecer',
  'sky.sun.hours-before-sunset': '${hours} h antes del atardecer',
  'sky.sun.hours-after-sunrise': '${hours} h después del amanecer',
  'sky.sun.hours-before-sunrise': '${hours} h antes del amanecer',
  'sky.since.one-day-ago': 'hace 1 día',
  'sky.since.days-ago': 'hace ${days} días',
  'sky.since.two-weeks-ago': 'hace dos semanas',
  'sky.since.three-weeks-ago': 'hace tres semanas',
  'sky.since.a-month-ago': 'hace un mes',
  'sky.since.colder': '${delta} °C más frío que la última vez',
  'sky.since.warmer': '${delta} °C más cálido que la última vez',
  'sky.since.condition': 'ahora ${now}, ${then} la última vez',
  'sky.since.sunset-little-earlier': 'atardecer un poco antes que ${when}',
  'sky.since.sunset-noticeably-earlier': 'atardecer claramente antes que ${when}',
  'sky.since.sunset-little-later': 'atardecer un poco más tarde que ${when}',
  'sky.since.sunset-noticeably-later': 'atardecer claramente más tarde que ${when}',
  'sky.pattern.same-word': 'la última vez que eligió esta palabra fue ${when}',
  'sky.pattern.also-part.morning': 'también por la mañana',
  'sky.pattern.also-part.afternoon': 'también por la tarde',
  'sky.pattern.also-part.evening': 'también al anochecer',
  'sky.pattern.also-part.night': 'también por la noche',
  'sky.pattern.also-condition.rain': 'también con lluvia',
  'sky.pattern.also-condition.snow': 'también con nieve',
  'sky.pattern.trend.more': 'las tres últimas entradas se sintieron con más fuerza que esta',
  'sky.pattern.trend.less': 'las tres últimas entradas se sintieron con menos fuerza que esta',
  'sky.pattern.month-keyword': '${ordinal} entrada este mes sobre ${keyword}',
  'sky.ordinal.3': 'tercera',
  'sky.ordinal.4': 'cuarta',
  'sky.ordinal.5': 'quinta',
  'sky.ordinal.6': 'sexta',
  'sky.ordinal.7': 'séptima',
  'reply.fallback.1.a': 'Lo que has escrito queda guardado con lo de hoy.',
  'reply.fallback.1.b': 'Tus palabras también quedan guardadas aquí.',
  'reply.fallback.1.c': 'Esto queda guardado junto a lo que has escrito hoy.',
  'reply.close.2': 'Queda escrito.',
  'today.line.open': 'Lo que quedó abierto: «${thread}».',
  'today.line.kept': 'Para la próxima vez: «${thread}».',
  'today.line.open.drop': 'Soltar',
  'today.line.open.drop.a11y': 'Soltar lo que quedó abierto: ${thread}',
  'today.dial.hint-resume': 'Mantén pulsado para retomarlo',
  'today.thread.failed.haze': 'No se ha podido soltar ahora. ¿Lo intentamos otra vez?',
  'entry.compose.resuming': 'Retomando: ${thread}',
  'entry.compose.resuming.detach': 'Quitar',
  'entry.compose.resuming.detach.a11y': 'Quitar el hilo de esta página',
  'entry.compose.resuming.detach.a11y-hint':
    'Quita el hilo de esta página sin borrar lo que has escrito.',
  'day.reading.echo.a11y': 'Lo que escribiste el ${date}: ${quote}',
  'day.reading.echo.open': 'Abrir ese día',
  'day.echo.gone': 'Ese día ya no está aquí.',
  'day.load.failed': 'No se ha podido abrir ese día.',
  'day.reply.action': 'Responder',
  'day.reply.more': 'Añadir algo más',
  'day.reply.waiting': 'Leyendo lo que has respondido…',
  'day.reply.yours.a11y': 'Tu respuesta',
  'day.reply.tides.a11y': '${appName}',
  'reply.compose.send': 'Responder',
  'reply.compose.send.2': 'Guardar respuesta',
  'reply.compose.cancel': 'Cancelar',
  'reply.compose.placeholder': 'Lo que quieras añadir.',
  'reply.compose.cap.near': 'Queda poco espacio.',
  'reply.compose.cap.full': 'Ya no cabe más.',
  'reply.compose.offline': 'Para responder hace falta conexión. Lo que has escrito sigue aquí.',
  'reply.compose.failed.haze': 'No se ha podido enviar. Tu respuesta sigue aquí.',
  'day.labels.kind.theme': 'Temas',
  'day.labels.kind.person': 'Personas',
  'day.labels.kind.place': 'Lugares',
  'day.label.see': 'Ver los días de ${word}',
  'day.label.remove': 'No va de esto',
  'day.label.a11y-hint': 'Muestra las opciones para esta etiqueta.',
  'day.label.removed': 'Quitado de este día',
  'day.label.undo': 'Deshacer',
  'day.label.undo.a11y': 'Volver a poner ${word} en este día',
  'day.label.failed.haze': 'No se ha podido cambiar. ¿Lo intentamos otra vez?',
  'day.thread.ask': '¿Lo retomamos la próxima vez?',
  'day.thread.kept': 'Para la próxima vez.',
  'day.thread.failed.haze': 'No se ha podido guardar ahora. ¿Lo intentamos otra vez?',
  'day.text.title': 'Tu entrada',
  'day.loading': 'Cargando este día',
  'dream.loading': 'Cargando este sueño',
  'day.reading.title': 'La lectura de ${appName}',
  'day.reading.more': 'Ver la lectura entera',
  'day.reading.signature': '${appName}',
  'day.question.eyebrow': 'Para pensar',
  'day.text.more': 'Ver todo el texto',
  'day.glance.felt': 'Cómo te sentiste',
  'day.thread.keep': 'Sí, lo retomamos',
  'day.thread.drop': 'Dejarlo estar',
  'day.reply.title': 'Tu respuesta',
  'day.reply.signature': '${appName}',
  'letter.signature': '${appName} · ${range}',
  'theme.page.eyebrow.theme': 'Tema',
  'theme.page.eyebrow.person': 'Persona',
  'theme.page.eyebrow.place': 'Lugar',
  'theme.page.sub': 'Los días que hablan de esto, con tus palabras.',
  'theme.page.back': 'Volver',
  'theme.page.row.a11y': '${date}, ${mood}: ${quote}',
  'theme.page.row.a11y.no-mood': '${date}: ${quote}',
  'theme.page.empty': 'Ya no queda ningún día con esta etiqueta.',
  'theme.page.error': 'No se han podido mostrar estos días. ¿Lo intentamos otra vez?',
  'label.theme.conflict': 'los conflictos',
  'label.theme.care-of-others': 'cuidar de otros',
  'label.theme.body': 'el cuerpo',
  'label.theme.sleep': 'el sueño',
  'label.theme.work': 'el trabajo',
  'label.theme.money': 'el dinero',
  'label.theme.home': 'la casa',
  'label.theme.time-and-pace': 'el tiempo',
  'label.theme.responsibility': 'las responsabilidades',
  'label.theme.change': 'los cambios',
  'label.theme.endings': 'lo que termina',
  'label.theme.beginnings': 'los comienzos',
  'label.theme.uncertainty': 'las dudas',
  'label.theme.solitude': 'estar a solas',
  'label.theme.pleasure': 'disfrutar',
  'echoes.sub': 'Conexiones entre tus entradas.',
  'echoes.empty.title': 'Ecos conecta tus entradas',
  'echoes.empty.lead': 'Tras unas cuantas entradas, puedes encontrar aquí:',
  'echoes.empty.themes.title': 'Sobre lo que escribes',
  'echoes.empty.themes.body': 'Temas, personas y lugares de tus entradas.',
  'echoes.empty.threads.body': 'Algo de lo que escribiste a lo que quizá quieras volver.',
  'echoes.empty.letter.title': 'La carta de la semana',
  'echoes.empty.letter.body': 'Una carta que reúne tus entradas de la semana.',
  'echoes.talked.title': 'Sobre lo que escribes',
  'echoes.talked.sub': 'Temas, personas y lugares de tus entradas. Toca uno para ver sus días.',
  'echoes.talked.also': 'Personas y lugares',
  'echoes.talked.from-day': 'Del ${weekday} ${day}',
  'echoes.talked.first-hint': 'Lo que vayas contando irá apareciendo aquí.',
  'echoes.open.title': 'Lo que quedó abierto',
  'echoes.open.sub': 'Lo que dejaste a medias, por si quieres volver.',
  'echoes.open.take': 'Seguir escribiendo',
  'echoes.open.drop': 'Dejarlo ir',
  'echoes.open.dropped': 'Lo has dejado ir: ${label}',
  'echoes.open.undo': 'Deshacer',
  'echoes.open.undo.a11y': 'Recuperar ${label}',
  'echoes.noticed.title': 'Lo que Tides ha notado',
  'echoes.noticed.sub': '${appName} observa tus días y te cuenta lo que nota. Tú decides si te encaja.',
  'echoes.noticed.switch-on': 'Activar',
  'echoes.noticed.ask': '¿Te reconoces?',
  'echoes.letter.title': 'La carta de la semana',
  'echoes.letter.eyebrow': 'La carta de la semana · ${range}',
  'echoes.letter.sub': 'Tu semana, leída de una vez.',
  'echoes.letter.read': 'Leer la carta',
  'echoes.repeats.title': 'Patrones en tu ánimo',
  'echoes.repeats.sub': 'Cómo tienden a variar las palabras de ánimo que eliges en distintos días.',
  'echoes.repeats.caption': 'Cada punto es uno de tus días, de ${from} a ${to}.',
  'echoes.astro.title': 'Lecturas del cielo',
  'echoes.astro.body':
    'Si te interesa la astrología, tus datos de nacimiento permiten crear lecturas del cielo basadas en tu carta natal.',
  'echoes.astro.add': 'Añadir mis datos',
  'echoes.astro.not-now': 'Omitir',
  'echoes.astro.eyebrow': 'Si te interesa',
  'sky.today.title': 'Hoy en tu cielo',
  'you.natal.chapter.sun.eyebrow': 'Tu Sol',
  'you.natal.chapter.moon.eyebrow': 'Tu Luna',
  'you.natal.chapter.rising.eyebrow': 'Tu ascendente',
  'you.natal.chapter.open': 'Seguir leyendo',
  'you.natal.chapter.close': 'Ver menos',
  'you.natal.section.big3': 'Sol, Luna y ascendente',
  'you.birth.astrology.state.on': 'Activada',
  'you.birth.astrology.state.off': 'Desactivada',
  'echoes.sky.title': 'Tu cielo',
  'echoes.sky.sub': 'Una lectura del cielo para tu semana, basada en tu carta natal.',
  'echoes.loading': 'Reuniendo lo que vuelve…',
  'echoes.empty': 'Tus entradas se conectan aquí.',
  'echoes.empty.readings-settings': 'Ajustes de las lecturas',
  'echoes.empty.readings-off': 'Las lecturas están desactivadas.',
  'echoes.empty.noticed.body': 'Si lo activas, observaciones sobre cómo cambian tus días con el tiempo.',
  'echoes.error': 'No se ha podido mostrar ahora.',
  'echoes.retry': 'Probar de nuevo',
  'echoes.sky.horoscope': 'La lectura del cielo de esta semana',
  'echoes.sky.cold': 'Puedes abrirlo cuando quieras.',
  'sky.page.title': 'El cielo',
  'sky.page.sub': 'Tu carta, bajo el cielo de hoy.',
  'sky.page.back.a11y': 'Volver a Ecos',
  'sky.horoscope.read': 'Leer la lectura del cielo',
  'you.birth.not-added': 'Sin añadir',
  'you.birth.astrology.prompt':
    'Tu carta natal se usa para las lecturas del cielo en Ecos y tiene un lugar en tu página Tú.',
  'voice.mode.a11y': 'Cómo añadir palabras',
  'voice.mode.write': 'Escribir',
  'voice.mode.speak': 'Hablar',
  'voice.idle': 'Toca para hablar',
  'voice.asking': 'Preparando el micrófono…',
  'voice.listening': 'Escuchando… toca para parar',
  'voice.writing': 'Pasando a texto…',
  'voice.writing.slow': 'Aún se está pasando a texto…',
  'voice.done': 'Texto añadido a tu entrada.',
  'voice.done.hint': 'Toca el texto para editarlo o el círculo para hablar.',
  'voice.cap.hint': 'Límite de grabación. Toca para seguir hablando.',
  'voice.overflow': 'No ha cabido todo el texto en la página.',
  'voice.where.cloud': 'OpenAI lo pasa a texto. Tides no guarda la grabación en sus servidores.',
  'voice.denied.title': 'El micrófono está desactivado para Tides.',
  'voice.denied.body': 'Puedes activarlo en Ajustes. Lo escrito sigue aquí.',
  'voice.action.settings': 'Abrir Ajustes',
  'voice.action.write': 'Escribir',
  'voice.error.cloud': 'No se ha podido transcribir. Puedes reintentarlo.',
  'voice.error.final': 'No se ha podido transcribir. Habla o escribe.',
  'voice.error.daily': 'Puedes escribir o volver a usar la voz mañana.',
  'voice.error.retry': 'Reintentar',
  'voice.offline': 'Para usar la voz necesitas conexión. Puedes escribir.',
  'voice.orb.start': 'Empezar a hablar',
  'voice.orb.stop': 'Parar',
}
