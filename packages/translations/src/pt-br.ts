
import { type TranslationKey } from './translation.types'

export const translations: Record<TranslationKey, string> = {
  'auth.terms.line': 'Ao continuar, você concorda com nossos ${terms} e nossa ${privacy}.',
  'auth.terms.terms-link': 'Termos de Uso',
  'auth.terms.privacy-link': 'Política de Privacidade',

  'onboarding.apple.cta': 'Continuar com a Apple',
  'onboarding.apple.cta.loading': 'Entrando…',
  'onboarding.apple.cta.a11y':
    'Continuar com a Apple. Inicia sua sessão no ${appName}.',
  'onboarding.apple.error.unreachable':
    'Não conseguimos falar com a Apple agora. Tentar de novo?',
  'onboarding.apple.error.cancelled': 'No seu ritmo.',
  'onboarding.apple.error.generic':
    'Alguma coisa não deu certo. Vamos tentar de novo?',

  'onboarding.google.cta': 'Continuar com o Google',
  'onboarding.google.cta.loading': 'Entrando…',
  'onboarding.google.cta.a11y':
    'Continuar com o Google. Inicia sua sessão no ${appName}.',
  'onboarding.google.error.unreachable':
    'Não conseguimos falar com o Google agora. Tentar de novo?',
  'onboarding.google.error.cancelled': 'No seu ritmo.',
  'onboarding.google.error.generic':
    'Alguma coisa não deu certo. Vamos tentar de novo?',
  'auth.signin.failed.haze': 'Não conseguimos entrar agora. Tentar de novo?',
  'app.boot.settling': 'Abrindo o ${appName}…',
  'app.boot.holding':
    'Isso está demorando mais que o normal — ${appName} continua tentando.',
  'app.fallback.line': 'Isto não chegou a abrir.',
  'app.fallback.action': 'Tentar de novo',
  'app.fallback.action.a11y': 'Abrir isto de novo.',

  'nav.today': 'Hoje',
  'nav.journey': 'Diário',
  'nav.notice': 'Ecos',
  'nav.a11y': 'Seções',

  'popup.action.close': 'Fechar',
  'sheet.action.close': 'Fechar',

  'greeting.morning': 'Bom dia.',
  'greeting.afternoon': 'Boa tarde.',
  'greeting.evening': 'Boa noite.',
  'greeting.night': 'Uma hora tranquila.',
  'greeting.birthday.named': 'Feliz aniversário, ${name}.',
  'greeting.birthday': 'Feliz aniversário.',

  'today.held-eyebrow': 'Hoje se sente',
  'today.held.orb.a11y-hint': 'Abre o que você guardou hoje para editar.',

  'today.first-run.unsaved': 'Você escreve; o Tides lê e conecta seus dias.',
  'today.first-run.unsaved.no-word': 'Você escreve; o Tides lê e conecta seus dias.',
  'today.line.first-day': 'Pronto. Só isso.',
  'today.line.yesterday': 'Ontem você escreveu: “${quote}”.',

  'today.dial.prompt.morning': 'hoje de manhã se sente',
  'today.dial.prompt.afternoon': 'hoje se sente',
  'today.dial.prompt.evening': 'hoje à noite se sente',
  'today.dial.prompt.night': 'já tarde da noite se sente',
  'today.dial.hint-idle': 'Como você se sente hoje?',
  'today.dial.hint-idle-first': 'Toque num ponto e escolha seu humor',
  'today.dial.hint-chosen': 'Segure para escrever sobre hoje',
  'today.dial.hint-holding': 'Continue segurando…',
  'today.dial.loading': 'carregando…',

  'today.reflection-modal.close': 'Fechar leitura do céu',

  'today.trial-welcome.title': 'Tides+',
  'today.trial-welcome.opening':
    'Você tem catorze dias de Tides+ grátis, sem cartão e sem precisar configurar nada.',
  'today.trial-welcome.depth-sky': 'Uma leitura semanal do céu com base no seu mapa natal.',
  'today.trial-welcome.depth-sky.layerOff': 'Uma leitura mais atenta dos dias que você registrou.',
  'today.trial-welcome.depth-reflection': 'Uma carta sobre sua semana.',
  'today.trial-welcome.depth-patterns':
    'Padrões que aparecem ao longo dos seus registros.',
  'today.trial-welcome.after':
    'Depois de catorze dias, você pode assinar para manter o Tides+. Os planos ficam nos Ajustes. Suas entradas, o céu do dia e a leitura de cada entrada continuam gratuitos no ${appName}.',
  'today.trial-welcome.close': 'Continuar',
  'today.trial-welcome.label': 'Teste do Tides+',

  'today.trial-ending.fact': 'Seu período grátis de catorze dias do Tides+ terminou.',
  'today.trial-ending.stays':
    'Suas entradas, o céu do dia e a leitura de cada entrada continuam gratuitos.',
  'today.trial-ending.plus':
    'As cartas semanais, as leituras do céu e os outros recursos do Tides+ agora precisam de uma assinatura. Veja os planos nos Ajustes.',
  'today.trial-ending.cta': 'Ver os planos',
  'today.trial-ending.stay': 'Ficar como estou',
  'today.trial-ending.label': 'Os seus catorze dias com o Tides+',

  'today.support.offer': 'Se hoje está difícil, você pode conversar com alguém.',
  'today.support.offer-a11y': 'Encontrar alguém para conversar se hoje está difícil',

  'today.mood.0': 'radiante',
  'today.mood.1': 'contente',
  'today.mood.2': 'bem',
  'today.mood.3': 'inquieto',
  'today.mood.4': 'triste',

  'entry.step0.dial-prompt': 'a palavra de hoje',
  'entry.step0.dial-hint-idle': 'A que chegar mais perto',
  'entry.step0.dial-hint-chosen': 'Segure o orbe para continuar',
  'entry.step0.dial-hint-holding': 'Continue segurando…',
  'entry.note.placeholder': 'Alguma coisa sobre hoje…',
  'entry.note.a11y': 'O que você carrega por dentro hoje',
  'entry.prompt.body-01': 'Em que parte do corpo você sente o dia de hoje?',
  'entry.prompt.body-02': 'Como estão seus ombros agora?',
  'entry.prompt.body-03': 'Como você está respirando agora?',
  'entry.prompt.body-04': 'Quanta energia você tem agora?',
  'entry.prompt.body-05': 'Em que posição você está escrevendo isso?',
  'entry.prompt.body-06': 'Tem alguma parte do corpo mais tensa hoje?',
  'entry.prompt.body-07': 'Qual parte do corpo está mais relaxada agora?',
  'entry.prompt.body-08': 'Como você dormiu ontem à noite?',
  'entry.prompt.body-09': 'Suas mãos estão quentes ou frias agora?',
  'entry.prompt.body-10': 'O que seu corpo está pedindo agora?',
  'entry.prompt.body-11': 'Está chovendo. Como está seu corpo hoje?',
  'entry.prompt.body-12': 'Os dias estão ficando mais curtos. Como está sua energia?',
  'entry.prompt.body-13': 'Os dias estão ficando mais longos. Como anda seu descanso?',
  'entry.prompt.surroundings-01': 'O que você está ouvindo agora?',
  'entry.prompt.surroundings-02': 'Que luz tem aí onde você está escrevendo?',
  'entry.prompt.surroundings-03': 'Como está o ar ao seu redor?',
  'entry.prompt.surroundings-04': 'Qual é a primeira coisa que você vê quando levanta os olhos?',
  'entry.prompt.surroundings-05': 'Como está o céu aí agora?',
  'entry.prompt.surroundings-06': 'Qual é o som mais suave ao seu redor?',
  'entry.prompt.surroundings-07': 'Onde você está enquanto escreve isso?',
  'entry.prompt.surroundings-08': 'Que cheiro você está sentindo agora?',
  'entry.prompt.surroundings-09': 'Está chovendo. Que som a chuva está fazendo aí?',
  'entry.prompt.surroundings-10': 'Está chovendo. Que cheiro tem o ar agora?',
  'entry.prompt.surroundings-11': 'Os dias estão ficando mais curtos. Como está a luz à sua volta?',
  'entry.prompt.surroundings-12': 'Os dias estão ficando mais longos. Como está a luz à sua volta?',
  'entry.prompt.naming-01': 'Que palavra descreve melhor o que você sente?',
  'entry.prompt.naming-02': 'Se hoje tivesse um título, qual seria?',
  'entry.prompt.naming-03': 'Você está sentindo mais de uma coisa ao mesmo tempo?',
  'entry.prompt.naming-04': 'O que tem por baixo da palavra que você escolheu hoje?',
  'entry.prompt.naming-05': 'Se o que você sente fosse um lugar, qual seria?',
  'entry.prompt.naming-06': 'Se hoje fosse um céu, como seria?',
  'entry.prompt.naming-07': 'O que você sente hoje faz barulho ou fica quieto?',
  'entry.prompt.naming-08': 'O que você sente mudou hoje, mesmo que só um pouco?',
  'entry.prompt.naming-09': 'Que sentimento foi o pano de fundo do dia?',
  'entry.prompt.naming-10': 'Está chovendo. O tempo combina com o que você sente?',
  'entry.prompt.naming-11': 'Um pouco menos de luz a cada dia. Que nome você daria para hoje?',
  'entry.prompt.naming-12': 'Um pouco mais de luz a cada dia. Que nome você daria para hoje?',
  'entry.prompt.memory-01': 'Tem algum momento de hoje que você queira guardar?',
  'entry.prompt.memory-02': 'Qual é a primeira coisa que você lembra de hoje?',
  'entry.prompt.memory-03': 'O que você estava fazendo uma hora atrás?',
  'entry.prompt.memory-04': 'O que ocupou a maior parte do seu dia até agora?',
  'entry.prompt.memory-05': 'Que coisa pequena aconteceu hoje?',
  'entry.prompt.memory-06': 'Por onde você andou hoje, perto ou longe?',
  'entry.prompt.memory-07': 'O que você notou hoje que costuma passar batido?',
  'entry.prompt.memory-08': 'O que aconteceu hoje que você não tinha planejado?',
  'entry.prompt.memory-09': 'Se hoje fosse uma foto, o que apareceria nela?',
  'entry.prompt.memory-10': 'Qual foi a parte mais lenta do seu dia?',
  'entry.prompt.memory-11': 'Os dias estão ficando mais curtos. Onde você estava enquanto era dia?',
  'entry.prompt.memory-12': 'Os dias estão ficando mais longos. Onde você estava enquanto era dia?',
  'entry.prompt.contact-01': 'Quem ou o que foi sua companhia hoje?',
  'entry.prompt.contact-02': 'Tem alguém na sua cabeça hoje?',
  'entry.prompt.contact-03': 'Alguém disse algo hoje que ficou ecoando em você?',
  'entry.prompt.contact-04': 'Para quem você gostaria de contar como foi hoje?',
  'entry.prompt.contact-05': 'O que mexeu com você hoje, nem que fosse por um instante?',
  'entry.prompt.contact-06': 'Você ainda está pensando em alguma conversa de hoje?',
  'entry.prompt.contact-07': 'Quem você viu hoje, mesmo de passagem?',
  'entry.prompt.contact-08': 'O que você leu, assistiu ou ouviu hoje?',
  'entry.prompt.contact-09': 'Em quem você pensou hoje sem querer?',
  'entry.prompt.contact-10': 'Alguém deixou seu dia mais leve, ou mais pesado?',
  'entry.prompt.contact-11': 'Que tipo de companhia você queria hoje?',
  'entry.note.nearing-limit': 'Resta pouco espaço nesta página.',
  'entry.note.at-limit': 'Esta página está cheia.',
  'entry.note.over-limit': 'Nem tudo cabe nesta página. Você pode encurtar um pouco para salvar.',
  'entry.note.cap.haze': 'Limite de caracteres atingido. Encurte sua entrada para acrescentar mais.',

  'entry.intensity.0': 'quase nada',
  'entry.intensity.1': 'um pouco',
  'entry.intensity.2': 'um tanto',
  'entry.intensity.3': 'bastante',
  'entry.intensity.4': 'totalmente',

  'entry.action.save': 'Salvar',
  'entry.action.saving': 'Salvando…',
  'entry.action.discard': 'Descartar',
  'entry.action.keep-draft': 'Guardar rascunho',
  'entry.error.save': 'Não conseguimos guardar agora. Tentar de novo?',
  'entry.error.save.haze': 'Não conseguimos guardar agora. Tentar de novo?',
  'entry.kept.haze': 'Há palavras guardadas só neste celular, junto da página daquele dia.',
  'entry.day-closed.haze': 'Esse dia já terminou. A página continua como estava.',
  'entry.dream.dial-prompt': 'este sonho, agora',
  'entry.dream.title': 'O sonho, do jeito que vier.',
  'entry.dream.placeholder': 'O que você lembrar, nem que seja um pedaço…',
  'entry.dream.a11y': 'Seu sonho',
  'entry.dream.saved.haze': 'Seu sonho fica salvo no seu Diário.',

  'entry.place.from': '${place}',
  'entry.place.from.a11y.device': 'O céu de hoje, sobre ${place}.',
  'entry.place.from.a11y.saved': 'O céu de hoje, sobre ${place} — o lugar que você guardou.',
  'entry.place.ask': 'Local: ${place}',
  'entry.place.ask.a11y': 'Local: ${place}. Alterar.',
  'entry.place.ask.a11y-hint': 'Lê o céu de onde você está agora.',
  'entry.place.ask.none': 'De onde você escreve?',
  'entry.place.ask.none.a11y': 'O lugar de onde você escreve',
  'entry.place.ask.none.a11y-hint':
    'Seu celular vai pedir permissão para usar sua localização e incluir o lugar neste dia.',

  'entry.intensity.title': 'Com que intensidade?',
  'entry.intensity.sub': 'Escolha a que mais se aproxime.',
  'entry.compose.title': 'O registro de hoje',
  'entry.compose.placeholder.first': 'O que está passando pela sua cabeça?',
  'entry.compose.close': 'Fechar',
  'entry.compose.draft': 'Rascunho neste celular',
  'entry.compose.discard': 'Apagar rascunho',
  'entry.compose.discard.a11y': 'Apagar este texto',
  'entry.compose.discarded': 'Rascunho apagado',
  'entry.compose.discard.undo': 'Desfazer',
  'entry.compose.discard.undo.a11y': 'Trazer o rascunho de volta',
  'entry.compose.joined': 'Hoje já tem uma página. Ao salvar, suas novas palavras entram no final.',
  'entry.action.continue': 'Continuar',
  'entry.capsule.mood': '${mood}, ${intensity}',
  'entry.capsule.a11y': '${mood}, ${place}',
  'entry.capsule.mood.a11y-hint': 'Volta à intensidade sem perder o que você escreveu.',
  'day.close': 'Fechar',
  'day.back.a11y': 'Voltar ao Diário',
  'day.saved': 'Guardado.',
  'day.read-all': 'Ler tudo',
  'day.add-words': 'Acrescentar palavras',
  'day.edit': 'Editar o registro de hoje',
  'day.edit.a11y-hint': 'Abre o registro de hoje para escrever.',
  'day.reading.offline': 'Guardado neste celular. A leitura chega quando a conexão voltar.',
  'day.kept.line': 'Estas palavras estão guardadas só neste celular. Não fazem parte desta página.',
  'day.kept.continue': 'Continuar escrevendo',
  'day.kept.discard': 'Apagar',
  'day.kept.discard.a11y': 'Apagar as palavras guardadas só neste celular',

  'journey.heading': 'Diário',
  'journey.sub': 'Seus dias, um depois do outro.',
  'journey.back.eyebrow.week': 'Há uma semana · ${weekday}, dia ${day}',
  'journey.back.eyebrow.month': 'Há um mês · ${weekday}, dia ${day}',
  'journey.back.eyebrow.year': 'Há um ano · ${weekday}, dia ${day}',
  'journey.day.open.a11y': 'Abrir o dia de ${date}',
  'journey.night.last': 'Ontem à noite',
  'journey.night.eyebrow': 'A noite de ${weekday}',
  'journey.night.door': 'Anotar um sonho',
  'journey.night.before': 'A noite anterior',
  'journey.night.open.a11y': 'Abrir o sonho da noite de ${date}',
  'journey.night.door.a11y': 'Anotar o sonho da noite de ${date}',
  'journey.night.intro.title': 'As noites, agora também',
  'journey.night.intro.body': 'Se lembrar de um sonho de manhã, você pode anotá-lo entre os seus dias.',
  'journey.night.intro.yes': 'Anotar sonhos',
  'journey.night.intro.not-now': 'Agora não',
  'dream.compose.eyebrow': 'Ontem à noite',
  'dream.word-row.a11y': 'Palavra para este sonho',
  'dream.page.title': 'A noite de ${before} para ${after}',
  'dream.page.between.title': 'Entre dois dias',
  'dream.page.between.sub': 'O dia que você viveu e o que começava.',
  'dream.page.before': 'O dia anterior · ${date}',
  'dream.page.after': 'O dia seguinte · ${date}',
  'dream.page.edit': 'Editar o sonho',
  'dream.kept.line': 'Estas palavras estão guardadas só neste celular. Não fazem parte deste sonho.',
  'dream.kept.removed': 'Deixadas ir',
  'dream.page.error': 'Não foi possível mostrar este sonho. Tentamos de novo?',
  'journey.empty.line1': 'Suas entradas aparecem aqui.',
  'journey.empty.body': 'Cada entrada guarda sua data, sua palavra de humor e sua leitura, quando as leituras estão ativadas.',
  'journey.empty.cta': 'Escrever a entrada de hoje',
  'journey.error': 'Não foi possível carregar seu diário.',
  'journey.loading': 'Carregando seus registros…',
  'journey.date.today-suffix': 'Hoje',
  'journey.date.yesterday-suffix': 'Ontem',
  'journey.date.weekday.short.0': 'Dom',
  'journey.date.weekday.short.1': 'Seg',
  'journey.date.weekday.short.2': 'Ter',
  'journey.date.weekday.short.3': 'Qua',
  'journey.date.weekday.short.4': 'Qui',
  'journey.date.weekday.short.5': 'Sex',
  'journey.date.weekday.short.6': 'Sáb',
  'journey.date.weekday.long.0': 'domingo',
  'journey.date.weekday.long.1': 'segunda-feira',
  'journey.date.weekday.long.2': 'terça-feira',
  'journey.date.weekday.long.3': 'quarta-feira',
  'journey.date.weekday.long.4': 'quinta-feira',
  'journey.date.weekday.long.5': 'sexta-feira',
  'journey.date.weekday.long.6': 'sábado',
  'journey.sky.moon-in': 'Lua em ${sign}',
  'journey.sky.moon-phase-in-sign': '${phase} em ${sign}',
  'journey.section.thisWeek': 'esta semana',
  'journey.section.lastWeek': 'semana passada',
  'journey.special.weekly.title': 'A carta da semana',
  'journey.special.weekly.climate': 'esta semana',
  'journey.special.weekly.range': 'de ${start} a ${end}',
  'journey.special.weekly.range.same-month': '${startDay}–${endDay} ${month}',
  'journey.special.weekly.range.cross-month': '${startDay} ${startMonth}–${endDay} ${endMonth}',
  'journey.special.weekly.range.cross-year': '${startDay} ${startMonth}–${endDay} ${endMonth} ${year}',
  'journey.special.weekly.seam-title': 'Ler a carta',
  'journey.special.weekly.a11y-hint': 'Abre a carta completa',
  'journey.special.anniversary.title.year': 'como se sentia, há um ano',
  'journey.special.anniversary.title.month': 'como se sentia, há um mês',
  'journey.special.anniversary.title.week': 'como se sentia, há uma semana',
  'journey.special.anniversary.title.place.year': 'como se sentia, há um ano — ${place}',
  'journey.special.anniversary.title.place.month': 'como se sentia, há um mês — ${place}',
  'journey.special.anniversary.title.place.week': 'como se sentia, há uma semana — ${place}',
  'journey.special.anniversary.a11y-hint': 'Abre a entrada completa',
  'journey.special.anniversary.added-label.week': 'Semana passada, você adicionou…',
  'journey.special.anniversary.added-label.month': 'Mês passado, você adicionou…',
  'journey.special.anniversary.added-label.year': 'Ano passado, você adicionou…',
  'journey.special.anniversary.added-label.place.week': '${place}, semana passada — você adicionou…',
  'journey.special.anniversary.added-label.place.month': '${place}, mês passado — você adicionou…',
  'journey.special.anniversary.added-label.place.year': '${place}, ano passado — você adicionou…',
  'journey.special.anniversary.fallback': '${skyPhrase} — você guardou aquele dia como ${mood}.',
  'journey.special.anniversary.fallback-no-sky': 'Você guardou aquele dia como ${mood}.',
  'journey.entry.light-bucket.plain.full-light': 'de dia',
  'journey.entry.light-bucket.plain.dark': 'de noite',
  'journey.dream.label': 'Um sonho',
  'journey.dream.a11y': 'Um sonho que você trouxe neste dia',
  'journey.special.seam.hint.toAnniversary.year': 'toque para ver há um ano',
  'journey.special.seam.hint.toAnniversary.month': 'toque para ver há um mês',
  'journey.special.seam.hint.toAnniversary.week': 'toque para ver há uma semana',
  'journey.special.seam.hint.toWeekly': 'toque para ver esta semana',
  'journey.special.seam.hint.open.memory': 'toque para ler inteira',
  'journey.special.seam.hint.open.weekly': 'Toque para ler a carta',
  'journey.special.echo.seam-title.moon': 'Como a lua desta noite — você escreveu…',
  'journey.special.echo.seam-title.weather': 'Um céu como o de hoje — você escreveu…',
  'journey.special.echo.seam-title.mood': 'Um dia parecido com este — você escreveu…',
  'journey.special.echo.seam-title.sky': 'Sob um céu assim, você escreveu…',
  'journey.special.echo.title': 'a última vez que o céu esteve assim',
  'journey.special.echo.a11y-hint': 'Abre a entrada completa',
  'journey.special.seam.hint.toEcho': 'toque para um céu parecido',
  'journey.special.thread.title': 'um tema que você escreveu antes',
  'journey.special.thread.lead.week': 'Faz mais ou menos uma semana, você escreveu sobre ${label}.',
  'journey.special.thread.lead.two-weeks': 'Faz umas duas semanas, você escreveu sobre ${label}.',
  'journey.special.thread.lead.weeks': 'Faz algumas semanas, você escreveu sobre ${label}.',
  'journey.special.thread.lead.month': 'Faz mais de um mês, você escreveu sobre ${label}.',
  'journey.special.thread.invite': 'Se esse tema ainda importa para você, ele tem lugar aqui.',
  'journey.special.seam.hint.toThread': 'toque para o que você carregava',
  'journey.special.seam.hint.open.thread': 'toque para ler esse dia',
  'journey.special.thread.a11y-hint': 'Abre esse dia no seu Diário',

  'journey.light.recap.heaviest-day':
    'Sua entrada mais pesada desta semana foi na ${weekday}.',
  'journey.light.recap.heaviest-today':
    'Sua entrada mais pesada desta semana foi a de hoje.',
  'journey.light.recap.lightest-day':
    'Sua entrada mais leve desta semana foi na ${weekday}.',
  'journey.light.recap.lightest-today':
    'Sua entrada mais leve desta semana foi a de hoje.',
  'journey.light.recap.steadiest-stretch':
    'Ultimamente, seu humor tem variado pouco.',
  'journey.light.recap.calmer-range':
    'Ultimamente, a maioria das suas entradas tem sido mais leve.',
  'journey.light.recap.varied-week':
    'Nesta semana, suas entradas variaram de leves a pesadas.',
  'journey.light.recap.carrying-more':
    'Suas entradas recentes têm sido mais pesadas que as anteriores.',
  'journey.light.invite.rain-run':
    'Faz dias que chove. Como isso tem sido pra você?',
  'journey.light.invite.grey-still':
    'Faz alguns dias que o céu está cinza. Como isso tem sido para você?',
  'journey.light.invite.first-warm':
    'Hoje está mais quente depois de vários dias. Você notou alguma diferença?',
  'journey.light.invite.wind':
    'Hoje está ventando. Você percebe isso no seu dia?',
  'journey.light.invite.heat':
    'Faz calor há alguns dias. Como isso tem sido para você?',
  'journey.light.invite.moon-full':
    'Hoje é lua cheia. Você percebe alguma diferença em si?',
  'journey.light.invite.moon-new':
    'Hoje a lua está nova, o céu no seu ponto mais escuro. Alguma coisa parece estar começando?',
  'journey.light.invite.moon-waxing':
    'A lua está ficando mais iluminada a cada noite. Você tem notado isso?',
  'journey.light.invite.moon-waning':
    'A parte iluminada da lua está diminuindo. Como você se sente hoje?',

  'notice.title': 'Ecos',
  'notice.context.rubric': 'o tempo e o céu ao seu redor',
  'notice.sky.rubric': 'os planetas no céu',
  'notice.sky.date.until': 'até o dia ${day}',
  'notice.sky.date.until.far': 'até ${day} ${month}',
  'notice.sky.date.on.far': '${day} ${month}',
  'notice.sky.eyebrow.aspect': 'UM CONTATO',
  'notice.sky.eyebrow.passage': 'UMA PASSAGEM',
  'notice.sky.eyebrow.turning': 'UMA VIRADA',
  'notice.sky.eyebrow.meeting': 'UM ENCONTRO',
  'notice.sky.contact.a11y.expand': 'Abre a leitura completa.',
  'notice.frame.closest': 'Mais perto em ${date}.',

  'notice.horoscope.rubric': 'Sua leitura semanal do céu',
  'notice.horoscope.eyebrow': 'Esta semana · ${range}',
  'notice.horoscope.pending': 'Preparando sua leitura do céu…',
  'notice.horoscope.read-whole': 'Ler a leitura do céu',
  'notice.horoscope.a11y.expand': 'Abre a leitura completa do céu.',
  'notice.horoscope.share': 'Compartilhar',
  'notice.horoscope.share.preparing': 'preparando…',
  'notice.horoscope.share.failed': 'agora não',
  'notice.horoscope.share.a11y':
    'Prepara uma imagem da leitura do céu desta semana para compartilhar.',
  'notice.horoscope.card.ai-marker':
    'Os dados do céu são calculados. Esta leitura do céu foi escrita com IA.',
  'notice.horoscope.card.disclaimer':
    'Uma leitura do céu, sem previsões nem conselhos.',
  'notice.horoscope.share.disclosure':
    'Este cartão inclui apenas a leitura do céu e o nome do ${appName}. Não inclui seu nome, seus dados de nascimento nem nada do que você escreveu. Você escolhe onde compartilhar.',

  'notice.patterns.rubric': 'seus dias',
  'notice.patterns.eyebrow': 'UM PADRÃO',
  'notice.patterns.eyebrow.plural': 'PADRÕES',
  'notice.gathering.presence.zero.v1':
    'Ainda não há registros aqui. Hoje à noite, a lua passa por ${sign}.',
  'notice.gathering.presence.zero.v2':
    'Este espaço fica disponível quando você quiser escrever. A lua passa por ${sign} hoje.',
  'notice.gathering.presence.one.v1':
    'Você já guardou uma noite aqui. Hoje, a lua passa por ${sign}.',
  'notice.gathering.presence.one.v2':
    'Seu primeiro registro já está aqui. Hoje à noite, a lua passa por ${sign}.',
  'notice.gathering.presence.zero.core.v1': 'Este espaço está disponível quando você quiser.',
  'notice.gathering.presence.zero.core.v2':
    'Você pode escrever aqui quando quiser.',
  'notice.gathering.presence.one.core.v1':
    'Você já guardou uma noite aqui.',
  'notice.gathering.presence.one.core.v2': 'Seu primeiro registro já está aqui.',
  'notice.gathering.presence.early.v1':
    'Você já guardou ${count} noites aqui.',
  'notice.gathering.presence.early.v2': 'Este espaço já reúne ${count} noites.',
  'notice.gathering.presence.early.v3':
    'Você já guardou ${count} noites, junto com o céu de cada uma.',
  'notice.gathering.presence.held.signs.v1':
    'Esse lugar guarda ${count} noites; a lua já cruzou ${signs} signos com você.',
  'notice.gathering.presence.held.moons.v1':
    'Você guardou ${count} noites aqui. Desde a primeira, a lua ficou cheia ${moons}.',
  'notice.gathering.presence.held.around.v1':
    'Um ciclo lunar se completou desde seu primeiro registro. Você já guardou ${count} noites.',
  'notice.gathering.presence.held.witness.v1':
    'Em seus ${count} registros, houve noites sob ${phasePair}.',

  'notice.gathering.noticing.heaviest-day.v1':
    'No último mês, sua entrada mais pesada foi numa ${weekday}.',
  'notice.gathering.noticing.heaviest-today.v1':
    'No último mês, sua entrada mais pesada foi a de hoje.',
  'notice.gathering.noticing.lightest-day.v1':
    'No último mês, sua entrada mais leve foi numa ${weekday}.',
  'notice.gathering.noticing.lightest-today.v1':
    'No último mês, sua entrada mais leve foi a de hoje.',

  'notice.gathering.phasepair.thin-half': 'uma lua fina e uma meia-lua',
  'notice.gathering.phasepair.thin-full': 'uma lua fina e uma lua cheia',
  'notice.gathering.phasepair.thin-dark': 'uma lua fina e um céu escuro',
  'notice.gathering.phasepair.half-full': 'uma meia-lua e uma lua cheia',
  'notice.gathering.phasepair.half-dark': 'uma meia-lua e um céu escuro',
  'notice.gathering.phasepair.full-dark': 'uma lua cheia e um céu escuro',

  'notice.gathering.count.2': 'duas',
  'notice.gathering.count.3': 'três',
  'notice.gathering.count.4': 'quatro',
  'notice.gathering.count.5': 'cinco',
  'notice.gathering.count.6': 'seis',
  'notice.gathering.count.7': 'sete',
  'notice.gathering.count.8': 'oito',
  'notice.gathering.count.9': 'nove',
  'notice.gathering.count.10': 'dez',
  'notice.gathering.count.11': 'onze',
  'notice.gathering.count.12': 'doze',
  'notice.gathering.count.13': 'treze',
  'notice.gathering.count.14': 'quatorze',
  'notice.gathering.count.15': 'quinze',
  'notice.gathering.count.16': 'dezesseis',
  'notice.gathering.count.17': 'dezessete',
  'notice.gathering.count.18': 'dezoito',
  'notice.gathering.count.19': 'dezenove',
  'notice.gathering.count.20': 'vinte',

  'notice.gathering.count.around.30': 'umas trinta',
  'notice.gathering.count.around.40': 'umas quarenta',
  'notice.gathering.count.around.50': 'umas cinquenta',
  'notice.gathering.count.around.60': 'umas sessenta',
  'notice.gathering.count.around.70': 'umas setenta',
  'notice.gathering.count.around.80': 'umas oitenta',
  'notice.gathering.count.around.90': 'umas noventa',
  'notice.gathering.count.around.100': 'umas cem',

  'notice.gathering.count.band.20': 'mais de vinte',
  'notice.gathering.count.band.50': 'mais de cinquenta',
  'notice.gathering.count.band.100': 'mais de cem',

  'notice.gathering.signs.3': 'três',
  'notice.gathering.signs.4': 'quatro',
  'notice.gathering.signs.5': 'cinco',
  'notice.gathering.signs.6': 'seis',
  'notice.gathering.signs.7': 'sete',
  'notice.gathering.signs.8': 'oito',
  'notice.gathering.signs.9': 'nove',
  'notice.gathering.signs.10': 'dez',
  'notice.gathering.signs.11': 'onze',

  'notice.gathering.moons.1': 'uma vez',
  'notice.gathering.moons.2': 'duas vezes',
  'notice.gathering.moons.3': 'três vezes',
  'notice.gathering.moons.several': 'algumas vezes',

  'notice.noticing.recap.heaviest-day':
    'Nesta semana, sua entrada mais pesada foi na ${weekday}.',
  'notice.noticing.recap.heaviest-today':
    'Nesta semana, sua entrada mais pesada foi a de hoje.',
  'notice.noticing.recap.lightest-day':
    'Nesta semana, sua entrada mais leve foi na ${weekday}.',
  'notice.noticing.recap.lightest-today':
    'Nesta semana, sua entrada mais leve foi a de hoje.',
  'notice.noticing.recap.steadiest-stretch':
    'No último mês, seu humor se manteve sem grandes variações.',
  'notice.noticing.recap.calmer-range':
    'No último mês, a maioria das suas entradas foi mais leve.',
  'notice.noticing.recap.varied-range':
    'Nesta semana, você registrou dias leves e também dias pesados.',
  'notice.noticing.recap.carrying-more':
    'No último mês, suas entradas recentes foram mais pesadas que as anteriores.',













  'notice.sky.contact.aspect.conjunction.applying.v1':
    'No céu, dois planetas se aproximam. Talvez dois temas se encontrem.',
  'notice.sky.contact.aspect.conjunction.separating.v1':
    'Dois planetas se afastam após o encontro. Talvez seus temas ainda pareçam ligados.',
  'notice.sky.contact.aspect.sextile.applying.v1':
    'Um ângulo de apoio se forma. Uma opção pode ficar mais clara.',
  'notice.sky.contact.aspect.sextile.separating.v1':
    'O ângulo de apoio já passou do ponto exato. Talvez uma opção siga aberta.',
  'notice.sky.contact.aspect.square.applying.v1':
    'Um ângulo tenso se forma. Talvez duas necessidades disputem espaço.',
  'notice.sky.contact.aspect.square.separating.v1':
    'O ângulo tenso já passou do ponto exato. Você ainda pode sentir ecos da tensão.',
  'notice.sky.contact.aspect.trine.applying.v1':
    'Um ângulo suave se forma entre dois planetas. Algo pode pedir menos esforço.',
  'notice.sky.contact.aspect.trine.separating.v1':
    'O ângulo suave já passou do ponto exato. Talvez a facilidade ainda se faça sentir.',
  'notice.sky.contact.aspect.opposition.applying.v1':
    'Dois planetas vão rumo a pontos opostos. Talvez duas necessidades entrem em tensão.',
  'notice.sky.contact.aspect.opposition.separating.v1':
    'Dois planetas se afastam de lados opostos. Você ainda pode ver os dois lados.',

  'notice.sky.angle.asc': 'Ascendente',
  'notice.sky.angle.mc': 'Meio-Céu',
  'notice.sky.contact.lunation-word.new': 'Nova',
  'notice.sky.contact.lunation-word.full': 'Cheia',








  'notice.pressure.falling.v1': 'A pressão do ar caiu desde seu último registro. Algumas pessoas percebem essa mudança.',
  'notice.pressure.falling.v2':
    'Desde seu último registro, a pressão do ar diminuiu. Algumas pessoas sentem essa mudança; para você, ela pode passar despercebida.',
  'notice.pressure.falling.v3':
    'A pressão atmosférica está mais baixa do que no seu último registro. Talvez você perceba alguma diferença, talvez não.',
  'notice.pressure.rising.v1': 'A pressão do ar subiu desde seu último registro. Algumas pessoas percebem essa mudança.',
  'notice.pressure.rising.v2':
    'Desde seu último registro, a pressão do ar aumentou. Há quem perceba a mudança; talvez você não note nada.',
  'notice.pressure.rising.v3':
    'A pressão atmosférica está mais alta do que no seu último registro. Você pode notar algo diferente — ou nem perceber.',


  'you.done': 'Pronto',
  'settings.saved.haze': 'Salvo.',
  'settings.save.error.haze': 'Não conseguimos guardar agora. Tentar de novo?',
  'settings.save.unmet.haze': 'Não deu para salvar agora. Volte quando quiser.',
  'you.sign-out': 'Sair',
  'you.sign-out.prompt': 'Suas entradas ficam guardadas. Você pode voltar quando quiser.',
  'you.sign-out.confirm.arm': 'Sair da conta',
  'you.version': '${appName}',

  'you.account.header': 'Conta',
  'you.account.email.label': 'Email',
  'you.account.name.label': 'Nome',
  'you.account.name.prompt': 'O nome que aparece nos cumprimentos.',
  'you.account.email.prompt': 'É assim que você entra.',
  'you.account.email.aside': 'Trocar o email vem em uma versão futura.',

  'you.appearance.header': 'Aparência',
  'you.appearance.language.label': 'Idioma',
  'you.appearance.language.prompt': 'Escolha um idioma.',
  'you.appearance.language.option.en': 'English',
  'you.appearance.language.option.es': 'Español',
  'you.appearance.language.option.pt-br': 'Português',
  'you.appearance.theme.label': "Tema",
  'you.appearance.theme.prompt': "Claro ou escuro.",
  'you.appearance.theme.option.dark': "Escuro",
  'you.appearance.theme.option.light': "Claro",

  'you.reflection.header': 'Leitura',
  'you.reflection.lens.label': 'Sua leitura do ${appName}',
  'you.reflection.lens.prompt': 'Escolha o foco das novas leituras.',
  'you.reflection.lens.prompt.off': 'As leituras estão desativadas. Este foco será usado se você ativá-las.',
  'you.reflection.lens.option.gestalt': 'O que você sente agora',
  'you.reflection.lens.option.psychoanalysis': 'O que se repete',
  'you.reflection.lens.option.cbt': 'O pensamento por trás',
  'you.reflection.lens.option.neo-spiritual': 'O dia ao seu lado',

  'you.sky.header': 'Céu',
  'you.sky.location.label': 'Localização',
  'you.sky.location.prompt': 'Onde você está agora?',
  'you.sky.location.a11y': 'Onde você está agora',

  'you.birth.header': 'Dados de nascimento',
  'you.birth.astrology.label': 'Astrologia',
  'you.birth.astrology.aside.on':
    'Seu mapa natal é usado nas leituras do céu em Ecos e nas informações da sua página Você.',
  'you.birth.astrology.aside.off':
    'Com sua data, hora e local de nascimento, o app calcula seu mapa natal.',
  'you.birth.astrology.incomplete.haze':
    'A astrologia fica desativada até você completar seus dados de nascimento.',
  'you.birth.date.label': 'Data',
  'you.birth.date.prompt': 'O dia em que você nasceu.',
  'you.birth.time.label': 'Hora',
  'you.birth.time.prompt': 'A hora em que você nasceu.',
  'you.birth.place.label': 'Local',
  'you.birth.place.prompt': 'O lugar onde você nasceu.',
  'you.birth.remove.label': 'Excluir dados natais',
  'you.birth.remove.prompt': 'Apaga sua data, hora e local de nascimento.',
  'you.birth.remove.aside': 'Isso não tem volta.',
  'you.birth.remove.body':
    'Sua data, hora e local de nascimento, seu mapa natal e sua história natal são apagados. A astrologia também é desativada. Suas entradas, as leituras delas, suas cartas e as leituras do céu guardadas ficam.',
  'you.birth.remove.hold': 'Segurar para excluir',
  'you.birth.remove.holding': 'Continue segurando…',
  'you.birth.remove.failed.haze':
    'Não deu para excluir seus dados de nascimento agora. Volte quando quiser.',
  'you.birth.remove.done.haze': 'Seus dados de nascimento foram excluídos.',
  'you.birth.remove.keep': 'Ficar com os meus dados de nascimento',
  'you.birth.hint.off': 'A astrologia é ativada quando sua data, hora e local de nascimento estão aqui.',
  'you.birth.lock': 'Seu mapa natal é calculado a partir desses dados.',
  'you.birth.date.revisit': 'Rever esta data',
  'you.birth.date.reanchor.prompt': 'Mude esta data se ela foi informada incorretamente.',
  'you.birth.date.reanchor.arm': 'Continuar',
  'you.birth.date.reanchor.confirm': 'Recalcular o mapa com esta data?',
  'you.birth.date.reanchor.aside': 'Seu mapa natal será recalculado com a nova data.',
  'you.birth.date.reanchor.commit': 'Confirmar data',
  'you.birth.date.a11y.day': 'Dia',
  'you.birth.date.a11y.month': 'Mês',
  'you.birth.date.a11y.year': 'Ano',
  'you.birth.place.a11y': 'Onde você nasceu',
  'you.birth.date.month.short.jan': 'Jan',
  'you.birth.date.month.short.feb': 'Fev',
  'you.birth.date.month.short.mar': 'Mar',
  'you.birth.date.month.short.apr': 'Abr',
  'you.birth.date.month.short.may': 'Mai',
  'you.birth.date.month.short.jun': 'Jun',
  'you.birth.date.month.short.jul': 'Jul',
  'you.birth.date.month.short.aug': 'Ago',
  'you.birth.date.month.short.sep': 'Set',
  'you.birth.date.month.short.oct': 'Out',
  'you.birth.date.month.short.nov': 'Nov',
  'you.birth.date.month.short.dec': 'Dez',

  'you.data.header': 'Seus dados',
  'you.data.export.label': 'Exportar meus dados',
  'you.data.export.prompt': 'Baixe uma cópia dos seus dados.',
  'you.data.export.aside': 'Vamos preparar um arquivo JSON com os dados da sua conta.',
  'you.data.export.failed.haze': 'Não deu para exportar seus dados agora. Tente de novo quando quiser.',
  'you.data.delete.label': 'Excluir conta',
  'you.data.delete.prompt': 'Exclui sua conta e todos os seus dados.',
  'you.data.delete.aside': 'A exclusão é permanente. Seus dados não poderão ser recuperados.',
  'you.data.delete.failed.haze': 'Não deu para excluir a conta agora. Volte quando quiser.',
  'you.data.delete.subscription.aside':
    'Excluir a sua conta não cancela a sua assinatura do Tides+ — ela continua sendo renovada pelo Google Play ou pela App Store até você cancelar por lá. Cancele primeiro, nas configurações de assinatura da sua loja.',
  'you.data.delete.subscription.manage': 'Abrir as configurações de assinatura',
  'you.data.delete.subscription.manage-hint':
    'Abre as configurações de assinatura da sua loja.',

  // PLACEHOLDER (EN) — pending psychologist + legal-translator wave. These
  // carry Article 9(2)(a) / Art. 11 LGPD weight and must be natively authored,
  // not auto-translated. PT-BR additionally needs the separate Art. 33, VIII
  // international-transfer line naming the US destination and its risks
  // (in-app-strings §1.5; DPIA §5.3) — not yet present in this placeholder.
  'you.data.ai.label': 'Leituras com IA',
  'you.data.ai.prompt': 'Já vêm ligadas. Você pode desligar quando quiser.',
  'you.data.ai.prompt-ios': 'Você escolhe. Pode mudar quando quiser.',
  'you.data.ai.aside':
    'Quando estão ligadas, o ${appName} envia o que você escreve — junto com o seu humor e o céu do dia — para um provedor de IA fora da Europa, para escrever a sua leitura do dia e para verificar se há sinais de que você pode estar em crise. Quando estão desligadas, nada do que você escreve é enviado. A Política de Privacidade diz quem é esse provedor e o que ele guarda.',
  'you.data.ai.aside-ios':
    'Quando estão ligadas, o ${appName} envia à OpenAI nos Estados Unidos o que você escreve, seu humor, o contexto do clima e da lua, e dados breves de registros anteriores para criar sua leitura diária e fazer uma verificação de segurança. Quando estão desligadas, seus registros continuam salvos e nada disso é enviado à OpenAI.',
  'you.data.ai.toast.on':
    'Ligadas. O que você escreve é enviado a um provedor de IA para escrever a sua leitura do dia.',
  'you.data.ai.toast.off': 'Desligadas. Nada do que você escreve é enviado.',

  'you.data.resurfacing.label': 'Entradas que voltam',
  'you.data.resurfacing.prompt': 'Alguns dias passados reaparecem no seu Diário.',
  'you.data.resurfacing.aside':
    'Podem voltar dias de uma semana, um mês ou um ano atrás, e registros que se conectam com o presente. Se você desligar, essas lembranças deixam de aparecer. Seus registros continuam no Diário.',
  'you.data.awareness.label': 'O que o ${appName} vai percebendo',
  'you.data.awareness.prompt': 'Impressões que vão se formando nos seus dias. Você decide o que fica.',
  'you.data.awareness.toast.on': 'Ligado. O ${appName} vai percebendo devagar, semana a semana.',
  'you.data.awareness.toast.off': 'Desligado. O que o ${appName} percebeu e as suas respostas foram apagados.',
  'awareness.consent.title':
    'O que os seus registros podem mostrar a você',
  'awareness.consent.purpose':
    'Com as semanas, o ${appName} vai percebendo como os seus dias mudam e quais temas costumam andar junto com o que você sente. E mostra a você o que vai encontrando.',
  'awareness.consent.reads':
    'Lê o humor que você escolhe e quando, e os temas dos seus registros dos últimos seis meses — nunca as suas palavras em si.',
  'awareness.consent.private':
    'Só você vê.',
  'awareness.consent.off':
    'Você pode desligar quando quiser, nos Ajustes. Isso apaga o que ele tiver percebido.',
  'awareness.consent.accept':
    'Ligar',
  'awareness.consent.accept.a11y':
    'Liga O que o ${appName} vai percebendo.',
  'awareness.consent.decline':
    'Pular',
  'awareness.consent.decline.a11y':
    'Fecha isto. Nada mais muda, e você pode ligar isso depois nos Ajustes.',
  'awareness.consent.failed': 'Não deu para ligar agora. Tentar de novo?',
  'you.data.dreams.label': 'Sonhos',
  'you.data.dreams.prompt': 'Um lugar no Diário para anotar seus sonhos, entre os seus dias.',
  'you.data.dreams.a11y-hint': 'Adiciona ao Diário uma porta para anotar o sonho de ontem à noite, entre dois dias.',
  'you.data.dreams.toast.on': 'Ativado. Você pode anotar o sonho de ontem à noite no Diário.',
  'you.data.health.label': 'App Saúde',
  'you.data.health.prompt': 'Guarda no app Saúde o seu humor de cada dia — nunca o que você escreve.',
  'you.data.health.aside': 'Quando isso está ativado, as entradas com uma palavra de humor escolhida podem adicionar um registro de Estado de Espírito ao app Saúde da Apple: como o dia pareceu agradável ou desagradável e, para alguns humores, um sentimento. O que você escreve não é adicionado ao app Saúde. Desativar mantém os registros anteriores no Saúde.',
  'you.data.health.a11y-hint': 'Guarda o seu humor do dia no app Saúde sempre que você registra.',
  'you.data.health.toast.on': 'Ligado. Seu humor de cada dia vai também para o app Saúde.',
  'you.data.health.toast.off': 'Desligado. Nada de novo vai para o app Saúde.',
  'you.data.health.denied': 'O ${appName} não tem acesso ao app Saúde. Se quiser ligar, fica em Ajustes › Privacidade e Segurança › Saúde.',
  'you.data.health.denied.row': 'O ${appName} não tem acesso ao app Saúde.',

  'today.insight.waiting': 'a leitura está tomando forma',
  'today.insight.waiting.slow': 'a leitura continua tomando forma',
  'today.insight.waiting.long': 'a leitura fica aqui quando estiver pronta',
  'today.insight.waiting.rest': 'Seu registro está salvo. A leitura vai aparecer aqui.',
  'today.insight.off': 'Sua entrada foi salva. As leituras estão desativadas.',
  'day.reading.off': 'As leituras estão desativadas.',
  'today.insight.cue': 'Pode ler',
  'today.arrival.open': 'Continuar lendo',

  'today.insight.support.title': 'Se hoje está difícil, há apoio disponível.',
  'today.insight.support.body':
    'Há dias mais difíceis que outros. Se hoje é um deles, conversar com alguém pode ajudar. Há linhas de apoio gratuitas e sigilosas se você quiser falar.',

  'today.insight.card.a11y-hint': 'Abre a leitura completa.',

  'you.support.header': 'Suporte',
  'you.support.resources.label': 'Precisa conversar com alguém?',
  'you.support.resources.prompt':
    'Se agora tudo está pesando, você não precisa segurar isso na solidão.',
  'you.support.resources.aside':
    'O findahelpline.com reúne linhas de apoio gratuitas e sigilosas do seu país, no seu idioma.',
  'you.support.resources.find-line': 'Encontre alguém perto de você',
  'you.support.resources.emergency':
    'Se você está em perigo agora, os serviços de emergência da sua região estão aí — chame agora.',
  'you.support.resources.disclaimer':
    'O ${appName} é um lugar tranquilo para você fazer uma pausa — não é um serviço de crise e não consegue falar com ninguém por você.',
  'you.support.feedback.label': 'Enviar comentários',
  'you.support.feedback.prompt': 'Conte o que estiver passando. A gente lê cada nota.',
  'you.support.feedback.arm': 'Toque para abrir o email',
  'you.support.feedback.aside': 'Vamos abrir seu app de email com um modelo curto.',
  'you.support.feedback.fallback': 'É só escrever pra gente em ${email} — a gente vê.',
  'you.support.feedback.mail.subject': '[${appName} Beta] Comentários',
  'you.support.feedback.mail.body':
    '\n\n---\nApp: ${version}\nPlataforma: ${platform} ${osVersion}\nIdioma: ${locale}',

  'you.legal.header': 'Termos e privacidade',
  'you.legal.prompt': 'O que você aceitou, e o que a gente guarda.',
  'you.legal.terms.label': 'Termos de Uso',
  'you.legal.privacy.label': 'Política de Privacidade',
  'you.legal.open-hint': 'Abre no seu navegador',
  'you.legal.aside': 'Os dois abrem no seu navegador.',
  'you.legal.failed':
    'Não conseguimos abrir agora. Os dois ficam em tidesjournal.app.',

  'you.notifications.header': 'Notificações',
  'you.notifications.master.label': 'Permitir notificações',
  'you.notifications.master.prompt': 'Você escolhe o que chega e a frequência.',
  'you.notifications.master.aside':
    'Cada aviso segue o próprio ritmo, com calma. E o seu momento diário, se você guardar um, chega na sua hora.',
  'you.notifications.master.aside.disabled':
    'As notificações estão bloqueadas no celular. Se quiser ativar, você pode mudar a permissão nos ajustes do celular.',
  'you.notifications.master.aside.open-settings': 'Abrir os ajustes do celular',
  'you.notifications.master.aside.open-settings-hint':
    'Abre os ajustes do seu celular.',
  'you.notifications.master.aside.pending':
    'O celular ainda não recebeu essa pergunta. ${appName} pode perguntar agora — você responde no próprio celular, e dá pra mudar depois.',
  'you.notifications.master.aside.allow': 'Perguntar ao celular',
  'you.notifications.master.aside.allow-hint':
    'Faz o celular perguntar se você permite as notificações',
  'you.notifications.moon-phase.label': 'Fase lunar',
  'you.notifications.moon-phase.aside':
    'Um aviso quando chega a lua nova, o quarto crescente, a lua cheia ou o quarto minguante.',
  'you.notifications.moon-sign.label': 'Signo da lua',
  'you.notifications.moon-sign.prompt': 'Quando a lua entra em um novo signo.',
  'you.notifications.moon-sign.aside':
    'Uma palavra tranquila quando a lua passa de um signo para o outro — mais ou menos a cada dois dias.',
  'you.notifications.new-insight.label': 'Novidades nos Ecos',
  'you.notifications.new-insight.prompt': 'Quando aparece um novo padrão em Ecos, ou uma leitura do céu se você ativou essa opção.',
  'you.notifications.new-insight.aside': 'Quando aparece um novo padrão ou uma leitura do céu em Ecos. No máximo dois avisos por semana, somando Ecos e a fase lunar.',
  'you.notifications.new-insight.layerOff.aside': 'Quando aparece nos Ecos um novo padrão nos seus dias. No máximo dois avisos por semana, somando Ecos e fase lunar.',
  'you.notifications.daily-reminder.label': 'Um momento para escrever',
  'you.notifications.daily-reminder.aside':
    'Um lembrete na hora que você escolher, no máximo uma vez por dia. Não chega se você já salvou o dia ou houver outro aviso.',
  'you.notifications.daily-reminder.hour-value': 'às ${hour}',
  'you.notifications.toggle.on': 'Sim',
  'you.notifications.toggle.off': 'Não',
  'you.notifications.state.pending': 'esperando no celular',
  'you.notifications.state.blocked': 'desligadas no celular',

  'notify.moon-phase.new.title': 'Lua nova esta noite.',
  'notify.moon-phase.new.body': 'Começa um novo ciclo lunar. Algumas pessoas sentem vontade de desacelerar nessa fase. O ${appName} está aqui quando você quiser.',
  'notify.moon-phase.first-quarter.title': 'Quarto crescente esta noite.',
  'notify.moon-phase.first-quarter.body': 'A parte iluminada da lua está crescendo. Algumas pessoas percebem mais disposição nessa fase.',
  'notify.moon-phase.full.title': 'Lua cheia esta noite.',
  'notify.moon-phase.full.body': 'Algumas pessoas percebem sentimentos mais intensos ou sono diferente na lua cheia. O ${appName} está aqui quando você quiser.',
  'notify.moon-phase.third-quarter.title': 'Quarto minguante esta noite.',
  'notify.moon-phase.third-quarter.body': 'A parte iluminada da lua está diminuindo. Algumas pessoas sentem vontade de desacelerar nessa fase.',

  'notify.moon-sign.aries.title': 'A lua entrou em Áries.',
  'notify.moon-sign.aries.body':
    'Enquanto a lua estiver em Áries, você pode perceber mais vontade de agir. Há algo que gostaria de começar?',
  'notify.moon-sign.taurus.title': 'A lua entrou em Touro.',
  'notify.moon-sign.taurus.body':
    'Enquanto a lua estiver em Touro, conforto e rotina podem parecer mais importantes. O que faria bem a você hoje?',
  'notify.moon-sign.gemini.title': 'A lua entrou em Gêmeos.',
  'notify.moon-sign.gemini.body':
    'Enquanto a lua estiver em Gêmeos, ideias e conversas podem chamar mais sua atenção. Sua cabeça está ocupada hoje?',
  'notify.moon-sign.cancer.title': 'A lua entrou em Câncer.',
  'notify.moon-sign.cancer.body':
    'Enquanto a lua estiver em Câncer, o lar e as pessoas próximas podem ganhar mais importância. Você percebe isso hoje?',
  'notify.moon-sign.leo.title': 'A lua entrou em Leão.',
  'notify.moon-sign.leo.body':
    'Enquanto a lua estiver em Leão, pode surgir mais vontade de se expressar e de receber atenção. Isso combina com seu dia?',
  'notify.moon-sign.virgo.title': 'A lua entrou em Virgem.',
  'notify.moon-sign.virgo.body':
    'Enquanto a lua estiver em Virgem, cuidar dos detalhes pode parecer mais importante. Isso combina com seu dia?',
  'notify.moon-sign.libra.title': 'A lua entrou em Libra.',
  'notify.moon-sign.libra.body':
    'Enquanto a lua estiver em Libra, suas relações podem chamar mais atenção. Como está o equilíbrio entre o que você quer e o que os outros pedem?',
  'notify.moon-sign.scorpio.title': 'A lua entrou em Escorpião.',
  'notify.moon-sign.scorpio.body':
    'Enquanto a lua estiver em Escorpião, você pode perceber mais intensidade no que sente. Algo pareceu mais forte hoje?',
  'notify.moon-sign.sagittarius.title': 'A lua entrou em Sagitário.',
  'notify.moon-sign.sagittarius.body':
    'Enquanto a lua estiver em Sagitário, pode surgir vontade de explorar algo novo. Você gostaria de mais espaço hoje?',
  'notify.moon-sign.capricorn.title': 'A lua entrou em Capricórnio.',
  'notify.moon-sign.capricorn.body':
    'Enquanto a lua estiver em Capricórnio, organizar tarefas pode parecer mais importante. Isso combina com seu dia?',
  'notify.moon-sign.aquarius.title': 'A lua entrou em Aquário.',
  'notify.moon-sign.aquarius.body':
    'Enquanto a lua estiver em Aquário, tomar distância pode ajudar a ver as coisas de outro jeito. Você percebe isso hoje?',
  'notify.moon-sign.pisces.title': 'A lua entrou em Peixes.',
  'notify.moon-sign.pisces.body':
    'Enquanto a lua estiver em Peixes, você pode perceber mais sensibilidade ou vontade de sonhar acordado. Foi assim hoje?',
  'notify.new-insight.title': "Algo novo nos Ecos",
  'notify.new-insight.body': 'Há um novo padrão ou uma leitura do céu em Ecos. Você pode ver quando quiser.',
  'notify.new-insight.layerOff.title': "Um novo padrão nos Ecos",
  'notify.new-insight.layerOff.body': "Tem um novo padrão a partir dos seus registros. Você pode ver nos Ecos quando quiser.",
  'notify.daily-reminder.title': 'Como hoje se sente?',
  'notify.daily-reminder.body': 'Você pode escrever uma entrada, se quiser.',

  'astro.planet.sun': 'Sol',
  'astro.planet.moon': 'Lua',
  'astro.planet.mercury': 'Mercúrio',
  'astro.planet.venus': 'Vênus',
  'astro.planet.mars': 'Marte',
  'astro.planet.jupiter': 'Júpiter',
  'astro.planet.saturn': 'Saturno',
  'astro.planet.uranus': 'Urano',
  'astro.planet.neptune': 'Netuno',
  'astro.planet.pluto': 'Plutão',

  'astro.sign.aries': 'Áries',
  'astro.sign.taurus': 'Touro',
  'astro.sign.gemini': 'Gêmeos',
  'astro.sign.cancer': 'Câncer',
  'astro.sign.leo': 'Leão',
  'astro.sign.virgo': 'Virgem',
  'astro.sign.libra': 'Libra',
  'astro.sign.scorpio': 'Escorpião',
  'astro.sign.sagittarius': 'Sagitário',
  'astro.sign.capricorn': 'Capricórnio',
  'astro.sign.aquarius': 'Aquário',
  'astro.sign.pisces': 'Peixes',

  'astro.aspect.conjunction': 'conjunção',
  'astro.aspect.opposition': 'oposição',
  'astro.aspect.trine': 'trígono',
  'astro.aspect.square': 'quadratura',
  'astro.aspect.sextile': 'sextil',

  'astro.motion.retrograde': 'retrógrado',

  'moon.new': 'Lua nova',
  'moon.waxing-crescent': 'Lua crescente',
  'moon.first-quarter': 'Quarto crescente',
  'moon.waxing-gibbous': 'Gibosa crescente',
  'moon.full': 'Lua cheia',
  'moon.waning-gibbous': 'Gibosa minguante',
  'moon.third-quarter': 'Quarto minguante',
  'moon.waning-crescent': 'Lua minguante',

  'journey.mood.fallback': 'anotado',

  'weather.clear': 'céu limpo',
  'weather.partly-cloudy': 'parcialmente nublado',
  'weather.cloudy': 'nublado',
  'weather.fog': 'névoa',
  'weather.rain': 'chuva',
  'weather.snow': 'neve',
  'weather.storm': 'tempestade',

  'onboarding.continue': 'Continuar',
  'onboarding.not-now': 'Agora não',

  'onboarding.name.title': 'Como te chamamos?',
  'onboarding.ai-permission.body':
    'Você escolhe se permite as leituras com IA.\n\nCom as leituras com IA ligadas, enviamos dados à OpenAI, nos Estados Unidos, em chamadas separadas: o que você escreve, a palavra de humor e sua intensidade, o momento em que escreve, o tempo e a lua. Também podem ir trechos de registros anteriores, nomes de pessoas e lugares que você escreveu, partes de leituras anteriores e suas respostas. Esses dados são usados para as leituras do dia e da semana, o registro e os rótulos de cada entrada, as respostas do app, uma verificação de que cada resposta se apoia nas suas palavras e uma verificação de segurança que busca sinais de autolesão. A Política de Privacidade detalha o que vai em cada chamada.\n\nNão acrescentamos seu nome, e-mail, identificador de conta, dados de nascimento nem coordenadas. Esses dados podem aparecer nas suas palavras ou nos trechos e leituras que as repetem. A OpenAI não usa esse conteúdo para treinar seus modelos. Você pode desligar em Ajustes → Seus dados → Leituras com IA.\n\nSe continuar sem IA, seus registros continuam guardados e nada do que você escrever em registros novos é enviado à OpenAI.',
  'onboarding.welcome.promise': 'Um lugar para desembolar o que você carrega por dentro.',
  'onboarding.welcome.sub':
    'Escreva do jeito que sair. O ${appName} organiza, liga ao que você contou em outros dias e devolve para você.',
  'onboarding.ai.title': 'Suas palavras, de volta para você',
  'onboarding.ai.benefit': 'Com IA, o ${appName} lê o que você escreve e relaciona esse texto a registros anteriores.',
  'onboarding.orb.sub': 'Escolha uma palavra e segure o orbe. Depois, se quiser, escreva.',
  'onboarding.ai-permission.allow': 'Permitir leituras com IA',
  'onboarding.ai-permission.decline': 'Continuar sem IA',
  'onboarding.ai-permission.save-failed':
    'Não foi possível salvar sua escolha. Verifique a conexão e tente novamente.',
  'onboarding.name.sub': 'É o nome da sua conta. Você pode usar outro, se quiser.',
  'onboarding.name.placeholder': 'Seu nome',

  'onboarding.location.use-my-location': 'Usar minha localização',
  'onboarding.location.search-a-city': 'Buscar uma cidade',
  'onboarding.location.search-placeholder': 'Digite uma cidade…',
  'onboarding.location.denied-note':
    'A localização está desligada. Você pode buscar uma cidade.',

  'onboarding.birth-place.search-placeholder': 'Digite uma cidade…',
  'onboarding.birth-place.born-here': 'Nasci aqui',
  'onboarding.birth-place.search-a-city': 'Buscar um local de nascimento',
  'onboarding.birth-place.denied-note':
    'A localização está desligada. Você pode buscar um local de nascimento.',


  'onboarding.ritual.title': 'Um aviso, se quiser',
  'onboarding.ritual.sub':
    'Escolha só os que fizerem sentido para você. Dá para mudar quando quiser nos Ajustes.',
  'onboarding.ritual.row.daily': 'Um momento para escrever',
  'onboarding.ritual.row.insight': 'Novidades nos Ecos',
  'onboarding.ritual.row.phase': 'Fase lunar',
  'onboarding.ritual.moon-phase-cadence':
    'Na lua nova, cheia, crescente ou minguante, cerca de quatro vezes por mês. No máximo dois avisos por semana, somando fase lunar e Ecos.',
  'onboarding.ritual.new-insight-cadence':
    'Quando aparece nos Ecos um novo padrão nos seus dias. No máximo dois avisos por semana, somando Ecos e fase lunar.',
  'onboarding.ritual.daily-reminder-cadence':
    'No máximo um aviso por dia às ${hour}, se você ainda não salvou o dia e não houver outro aviso.',
  'onboarding.ritual.enable': 'Salvar',

  'onboarding.dial-gesture.title': 'Como hoje se sente?',

  'you.settings.action.close': 'Fechar',
  'you.settings.action.back': 'Voltar',
  'you.settings.action.return': 'Voltar',
  'you.settings.action.save': 'Salvar',

  'entry.edit.warning':
    'Mesmo que você mude o humor ou o texto, a leitura deste dia continua como está.',
  'entry.edit.draft-local': 'Seu registro continua igual. Você pode deixar este rascunho para depois ou salvar quando quiser.',

  'fallback.daily.calm.title.0': 'Quase imperceptível.',
  'fallback.daily.calm.body.0':
    'O que você sentiu ficou bem leve neste registro. Pode guardar o momento assim, sem tentar aumentá-lo.',
  'fallback.daily.calm.title.1': 'Bem de leve.',
  'fallback.daily.calm.body.1':
    'Você escolheu a menor intensidade. Talvez seja exatamente o tamanho que este momento teve para você.',
  'fallback.daily.calm.title.2': 'Uma sensação discreta.',
  'fallback.daily.calm.body.2':
    'A intensidade foi pequena. Mesmo o que é sutil pode fazer parte da memória deste dia.',

  'fallback.daily.steady.title.0': 'Uma leitura de hoje',
  'fallback.daily.steady.body.0':
    'Você marcou uma intensidade leve. Talvez isso já diga o suficiente sobre o tamanho deste momento.',
  'fallback.daily.steady.title.1': 'A entrada de hoje',
  'fallback.daily.steady.body.1':
    'Esta entrada mostra como você se sentiu em um momento de hoje. Ela não precisa explicar o dia inteiro.',
  'fallback.daily.steady.title.2': 'Um sinal leve.',
  'fallback.daily.steady.body.2':
    'O que você sentiu aparece aqui com pouca força. Pode ficar registrado exatamente assim.',

  'fallback.daily.restless.title.0': 'No meio.',
  'fallback.daily.restless.body.0':
    'Você marcou uma intensidade intermediária. Há espaço para o que não parece nem pouco nem muito.',
  'fallback.daily.restless.title.1': 'Nem pouco nem muito.',
  'fallback.daily.restless.body.1':
    'Esta entrada guarda como você se sentiu. Ela pode ficar assim, sem uma história maior.',
  'fallback.daily.restless.title.2': 'Como veio para você.',
  'fallback.daily.restless.body.2':
    'Seu registro ficou no meio da escala. Esse detalhe pode ajudar você a lembrar como percebeu o momento.',

  'fallback.daily.heavy.title.0': 'Com força.',
  'fallback.daily.heavy.body.0':
    'Você marcou bastante intensidade. Seu registro guarda o quanto esse momento foi sentido.',
  'fallback.daily.heavy.title.1': 'Mais forte hoje.',
  'fallback.daily.heavy.body.1':
    'O que você registrou teve bastante força. Pode ficar assim, no tamanho que você escolheu.',
  'fallback.daily.heavy.title.2': 'Uma sensação intensa.',
  'fallback.daily.heavy.body.2':
    'Pode ser difícil dar nome a um sentimento intenso. Sua entrada basta por enquanto.',

  'fallback.daily.turbulent.title.0': 'Por inteiro.',
  'fallback.daily.turbulent.body.0':
    'Você guardou um sentimento intenso hoje. Pode deixar esta entrada falar por si.',
  'fallback.daily.turbulent.title.1': 'No máximo da escala.',
  'fallback.daily.turbulent.body.1':
    'Essa foi a intensidade mais alta neste momento. Ela pode significar coisas diferentes em dias diferentes.',
  'fallback.daily.turbulent.title.2': 'Com toda a força.',
  'fallback.daily.turbulent.body.2':
    'Seu registro mostra a intensidade máxima. Não precisa explicar mais do que aquilo que escolheu guardar.',

  'fallback.weekly.title.0': 'Olhando para a semana.',
  'fallback.weekly.body.0':
    'Ao olhar para os últimos dias, você pode perceber o que mudou e o que permaneceu. Não precisa tirar uma conclusão de tudo.',
  'fallback.weekly.title.1': 'Os últimos dias.',
  'fallback.weekly.body.1':
    'Cada dia pode ter tido um ritmo diferente. Se quiser, olhe para a semana como um conjunto e note o que chama sua atenção.',
  'fallback.weekly.title.2': 'A semana como ela foi.',
  'fallback.weekly.body.2':
    'Uma semana pode reunir momentos bem diferentes. Você pode voltar aos seus registros para lembrar como se sentiu em cada um.',


  // === You page and Settings drawer keys — Brazilian Portuguese copy. ===

  'you.avatar.a11y': 'Você',
  'you.settings.title': 'Ajustes',

  'you.map.line.two': 'Em geral, ${w1}. Muitas vezes, ${w2}.',
  'you.map.line.one': 'Em geral, ${w1}.',
  'you.map.line.even': 'Um pouco de cada.',
  'you.map.line.thin': 'Aqui o seu humor vai se juntando.',
  'you.map.line.first': 'Aqui está o seu humor, no mapa.',
  'you.map.a11y':
    'Um mapa do seu humor, feito com os dias que você guardou. Cada dia ocupa um lugar conforme você se sentiu.',
  'you.map.a11y.thin':
    'Um mapa do seu humor. Cada dia que você guardou fica marcado nele conforme você se sentiu.',
  'you.map.a11y.zero':
    'Um mapa do seu humor, ainda vazio. Cada dia que você guardar vai ficar marcado nele conforme você se sentir.',
  'you.map.word.hint': 'Mostra só esses dias',
  'you.map.word.isolated': 'Mostrando só os dias que você guardou como ${word}.',
  'you.map.word.restored': 'Mostrando de novo todos os dias que você guardou.',
  'you.map.zero.primary': 'Seu humor vai aparecendo aqui, neste mapa.',

  'you.natal.door.sub': 'seu mapa natal',
  'you.natal.door.a11y': 'Abre seu mapa natal.',

  'you.essay.door.a11y': 'Abre este ensaio.',
  'you.essay.kept': 'Guardado',
  'you.essay.minutes': '${count} minutos de leitura',
  'you.essay.minutes.one': 'Um minuto de leitura',
  'you.natal.row': 'Seu mapa natal',
  'you.header.fallback': 'Você',
  'you.header.sub': 'Seu humor em palavras e o que o Tides percebe.',
  'you.empty.title': 'Aqui vai aparecer o que o ${appName} aprender sobre você',
  'you.empty.body': 'As palavras que você escolhe para o seu humor aparecem aqui conforme você salva registros.',
  'you.words.title': 'Seu humor em palavras',
  'you.words.lead': 'A palavra que você mais escolheu: ${word}.',
  'you.words.foot': 'As palavras que você escolheu nos últimos 30 dias.',
  'you.words.row': '${count} dias',
  'you.words.row.one': '1 dia',
  'you.words.row.a11y': '${word}, ${days}',
  'you.words.empty': 'Aqui vão aparecer as palavras que se repetem entre seus dias.',
  'you.words.unavailable': 'Não foi possível carregar suas palavras agora.',
  'you.noticed.all': 'Ver tudo o que ele notou',
  'you.noticed.invite.sub': 'O ${appName} pode ir percebendo coisas nos seus dias e mostrar de onde elas vêm.',
  'you.noticed.invite.open': 'Saber mais',
  'you.noticed.invite.dismiss': 'Agora não',
  'you.data.awareness.off.confirm': 'Desligar?',
  'you.data.awareness.off.body':
    'Ao desligar, tudo o que o ${appName} percebeu é apagado na hora, junto com suas respostas e a lista de dias em que se apoiava. Isso não pode ser desfeito. Seus registros e leituras continuam guardados.',
  'you.data.awareness.off.commit': 'Desligar e apagar',
  'you.data.awareness.off.cancel': 'Manter como está',
  'awareness.evidence.since': 'A partir do que você registrou desde ${month}.',
  'awareness.evidence.since.year': 'A partir do que você registrou desde ${month} de ${year}.',
  'you.essay.action.keep': 'Guardar',
  'you.essay.action.keep.a11y': 'Mantém este ensaio na sua página.',
  'you.essay.action.unkeep': 'Deixar de guardar',
  'you.essay.action.unkeep.a11y': 'Tira da sua página. Ele pode aparecer de novo.',
  'you.essay.action.decline': 'Não é para mim',
  'you.essay.action.decline.a11y': 'Não vai aparecer de novo. Você pode trazer de volta logo em seguida.',
  'you.essay.declined': 'Não vai aparecer de novo.',
  'you.essay.action.restore': 'Trazer de volta',
  'you.essay.action.restore.a11y': 'Devolve este ensaio à sua página.',
  'you.essay.full': 'Para guardar este, deixe de guardar outro.',
  'you.essay.announce.kept': 'Guardado na sua página.',
  'you.essay.announce.unkept': 'Não está mais guardado.',
  'you.essay.write-failed': 'Não deu para salvar agora.',
  'you.section.essays.title': 'Para ler sem pressa',
  'you.section.doors.title': 'Espelhos',

  'you.natal.sky.moment': 'O céu de ${day} ${month} de ${year}, às ${time}, sobre ${place}.',
  'you.natal.sky.moment.no-time': 'O céu de ${day} ${month} de ${year}, sobre ${place}.',
  'you.natal.sky.moment.no-place': 'O céu de ${day} ${month} de ${year}, às ${time}.',
  'you.natal.sky.moment.date-only': 'O céu de ${day} ${month} de ${year}.',
  'you.natal.sky.month.0': 'de janeiro',
  'you.natal.sky.month.1': 'de fevereiro',
  'you.natal.sky.month.2': 'de março',
  'you.natal.sky.month.3': 'de abril',
  'you.natal.sky.month.4': 'de maio',
  'you.natal.sky.month.5': 'de junho',
  'you.natal.sky.month.6': 'de julho',
  'you.natal.sky.month.7': 'de agosto',
  'you.natal.sky.month.8': 'de setembro',
  'you.natal.sky.month.9': 'de outubro',
  'you.natal.sky.month.10': 'de novembro',
  'you.natal.sky.month.11': 'de dezembro',
  'you.natal.sky.caption':
    'Estas são as posições dos astros no momento do seu nascimento.',
  'you.natal.sky.closing': 'As posições deste mapa natal não mudam.',
  'you.natal.sky.wheel.a11y':
    'Seu mapa natal, com as posições dos astros no momento do seu nascimento.',
  'you.natal.sky.movement.sun': 'O Sol em ${sign}',
  'you.natal.sky.movement.moon': 'A Lua em ${sign}',
  'you.natal.sky.movement.asc': 'O ascendente em ${sign}',
  'you.natal.sky.movement.mercury': 'mercúrio em ${sign}',
  'you.natal.sky.movement.venus': 'vênus em ${sign}',
  'you.natal.sky.movement.mars': 'marte em ${sign}',
  'you.natal.sky.movement.jupiter': 'júpiter em ${sign}',
  'you.natal.sky.movement.saturn': 'saturno em ${sign}',
  'you.natal.sky.planets.personal': 'Os planetas pessoais',
  'you.natal.sky.planets.social': 'Os planetas sociais',
  'you.natal.sky.ruler.title': 'O regente do seu mapa',
  'you.natal.sky.ruler.rubric':
    'ascendente em ${ascendantSign} · ${ruler} em ${rulerSign}',
  'you.natal.sky.ruler.outer.rubric':
    'ascendente em ${ascendantSign} · ${ruler}',
  'you.natal.sky.ruler.body':
    'Na astrologia moderna, ${ruler} rege o ascendente em ${ascendantSign}. Em ${rulerSign}, pode trazer ${tone} ao modo como você se apresenta.',
  'you.natal.sky.ruler.outer.body':
    'Na astrologia moderna, ${ruler} rege o ascendente em ${ascendantSign}.',
  'tu.natal.planet.mercury':
    'Mercúrio natal em ${sign} pode trazer ${tone} ao modo como você pensa e se comunica.',
  'tu.natal.planet.venus':
    'Vênus natal em ${sign} pode trazer ${tone} ao modo como você demonstra afeto e expressa seus valores.',
  'tu.natal.planet.mars':
    'Marte natal em ${sign} pode trazer ${tone} ao jeito como você age.',
  'tu.natal.planet.jupiter':
    'Júpiter natal em ${sign} pode trazer ${tone} à sua busca por crescimento e sentido.',
  'tu.natal.planet.saturn':
    'Saturno natal em ${sign} pode trazer ${tone} ao modo como você lida com limites e responsabilidades.',
  'tu.natal.house-context':
    'Talvez você perceba isso com mais clareza nesta área da vida — ${area}.',
  'tu.natal.sign-tone.aries':
    'iniciativa, respostas rápidas e coragem para dizer o que importa',
  'tu.natal.sign-tone.taurus':
    'firmeza, atenção aos sentidos e paciência para construir algo duradouro',
  'tu.natal.sign-tone.gemini':
    'curiosidade, conversa e abertura a possibilidades diferentes',
  'tu.natal.sign-tone.cancer':
    'atenção às lembranças, cuidado e busca por segurança',
  'tu.natal.sign-tone.leo':
    'criatividade, expressão aberta e vontade de ter seu trabalho reconhecido',
  'tu.natal.sign-tone.virgo':
    'atenção aos detalhes, organização e vontade de melhorar o que está ao redor',
  'tu.natal.sign-tone.libra':
    'reciprocidade, senso estético e atenção ao equilíbrio nas relações',
  'tu.natal.sign-tone.scorpio':
    'sentimentos intensos, privacidade e interesse pelo que não aparece de imediato',
  'tu.natal.sign-tone.sagittarius':
    'franqueza, curiosidade por lugares novos e busca por sentido',
  'tu.natal.sign-tone.capricorn':
    'ambição, planejamento e paciência para construir algo duradouro',
  'tu.natal.sign-tone.aquarius':
    'pensamento independente, interesse pelo coletivo e abertura a ideias diferentes',
  'tu.natal.sign-tone.pisces':
    'intuição, imaginação e sensibilidade ao que as pessoas não dizem',

  // You page — natal-sky content.
  // Interpolation slots in tu.natal.scene:
  //   ${weekday} ${month} ${year} ${sunVerb} ${sunSign} ${moonPhase} ${moonSign}
  // Interpolation slots in tu.natal.scene.cusp add ${moonSignB}.
  'tu.natal.eyebrow': 'Seu céu natal',
  'tu.natal.unreadable':
    'Não conseguimos mostrar seu mapa natal agora.',
  'tu.natal.scene':
    'Você nasceu ${weekday} ${month} de ${year}. Naquele dia, o Sol ${sunVerb} ${sunSign} e a Lua estava ${moonPhase}, em ${moonSign}.',
  'tu.natal.scene.cusp':
    'Você nasceu ${weekday} ${month} de ${year}. Naquele dia, o Sol ${sunVerb} ${sunSign} e a Lua estava ${moonPhase}, perto da divisa entre ${moonSign} e ${moonSignB}.',
  'tu.natal.scene.weekday.0': 'num domingo',
  'tu.natal.scene.weekday.1': 'numa segunda',
  'tu.natal.scene.weekday.2': 'numa terça',
  'tu.natal.scene.weekday.3': 'numa quarta',
  'tu.natal.scene.weekday.4': 'numa quinta',
  'tu.natal.scene.weekday.5': 'numa sexta',
  'tu.natal.scene.weekday.6': 'num sábado',
  'tu.natal.scene.month.0': 'janeiro',
  'tu.natal.scene.month.1': 'fevereiro',
  'tu.natal.scene.month.2': 'março',
  'tu.natal.scene.month.3': 'abril',
  'tu.natal.scene.month.4': 'maio',
  'tu.natal.scene.month.5': 'junho',
  'tu.natal.scene.month.6': 'julho',
  'tu.natal.scene.month.7': 'agosto',
  'tu.natal.scene.month.8': 'setembro',
  'tu.natal.scene.month.9': 'outubro',
  'tu.natal.scene.month.10': 'novembro',
  'tu.natal.scene.month.11': 'dezembro',
  'awareness.review.title': 'O que o ${appName} foi percebendo',
  'awareness.door.title': 'O que ${appName} notou',
  'awareness.door.sub': 'nos seus dias',
  'awareness.door.a11y': 'Abre o que o ${appName} foi percebendo.',
  'awareness.review.intro': 'O ${appName} usa suas entradas dos últimos seis meses: as palavras de humor que você escolheu, a intensidade delas e os temas sobre os quais escreveu. Essas observações vêm de estatísticas. Você decide o que faz sentido e o que deixar de lado.',
  'awareness.review.empty': 'Nada se assentou ainda. O ${appName} vai percebendo devagar, semana a semana.',
  'awareness.review.change.a11y': 'Abre esta impressão para mudar a sua resposta.',
  'awareness.echoes.eyebrow': 'UMA IMPRESSÃO',
  'awareness.echoes.a11y': 'Abre esta impressão.',
  'awareness.set-aside.title': 'O que ficou de lado',
  'awareness.set-aside.empty': 'Nada ficou de lado.',
  'awareness.set-aside.a11y': 'Mostra ou oculta o que ficou de lado.',
  'awareness.action.confirm': 'Tem a ver comigo',
  'awareness.action.confirm.a11y': 'Marca isso como algo que tem a ver com você.',
  'awareness.action.reject': 'Nem tanto',
  'awareness.action.reject.a11y': 'Deixa isso de lado. Não vai voltar por conta própria.',
  'awareness.action.undo': 'Desfazer',
  'awareness.action.undo.a11y': 'Retira a sua resposta.',
  'awareness.action.restore': 'Trazer de volta',
  'awareness.action.restore.a11y': 'Devolve isso ao que o ${appName} foi percebendo.',
  'awareness.state.confirmed': 'Tem a ver com você',
  'awareness.ack.confirmed': 'Então fica.',
  'awareness.ack.rejected': 'Fica de lado. Não vai voltar por conta própria.',
  'awareness.ack.restored': 'Voltou.',
  'awareness.ack.undone': 'Como estava.',
  'awareness.evidence.moons': 'em ${count} registros, ao longo de ${moons} luas',
  'awareness.evidence.moons.one': 'em ${count} registros, ao longo de uma lua',
  'awareness.evidence.moons.none': 'em ${count} registros, em menos de uma lua',
  'awareness.evidence.single': 'em um único registro',
  'awareness.shift.heavier': 'Nas últimas semanas, seus dias parecem estar pesando mais.',
  'awareness.shift.lighter': 'Nas últimas semanas, seus dias parecem estar ficando mais leves.',
  'awareness.theme-shift.more': 'Ultimamente, seus dias parecem falar mais ${theme}.',
  'awareness.theme-shift.less': 'Ultimamente, seus dias parecem falar menos ${theme}.',
  'awareness.word-shift.more': 'Ultimamente, parece que você volta mais vezes à palavra ${word}.',
  'awareness.word-shift.less': 'Ultimamente, parece que você volta menos vezes à palavra ${word}.',
  'awareness.theme-mood.heavier': 'Os dias que falam ${theme} costumam pesar mais.',
  'awareness.theme-mood.lighter': 'Os dias que falam ${theme} costumam ser mais leves.',
  'awareness.theme.belonging': 'de pertencimento',
  'awareness.theme.closeness': 'de estar perto',
  'awareness.theme.conflict': 'de conflitos',
  'awareness.theme.care-of-others': 'de cuidar dos outros',
  'awareness.theme.being-seen': 'de reconhecimento',
  'awareness.theme.self-worth': 'do seu próprio valor',
  'awareness.theme.self-expression': 'de se expressar',
  'awareness.theme.autonomy': 'de decidir por conta própria',
  'awareness.theme.body': 'do corpo',
  'awareness.theme.sleep': 'do sono',
  'awareness.theme.work': 'de trabalho',
  'awareness.theme.money': 'de dinheiro',
  'awareness.theme.home': 'de casa',
  'awareness.theme.time-and-pace': 'do tempo e da correria',
  'awareness.theme.responsibility': 'de responsabilidades',
  'awareness.theme.change': 'de mudanças',
  'awareness.theme.endings': 'do que termina',
  'awareness.theme.beginnings': 'do que começa',
  'awareness.theme.uncertainty': 'de incerteza',
  'awareness.theme.meaning': 'do sentido das coisas',
  'awareness.theme.solitude': 'de estar só',
  'awareness.theme.pleasure': 'do que dá prazer',
  'tu.natal.scene.moonphase.new': 'na fase nova',
  'tu.natal.scene.moonphase.waxingCrescent': 'na fase crescente fina',
  'tu.natal.scene.moonphase.firstQuarter': 'no quarto crescente',
  'tu.natal.scene.moonphase.waxingGibbous': 'na fase gibosa crescente',
  'tu.natal.scene.moonphase.full': 'cheia',
  'tu.natal.scene.moonphase.waningGibbous': 'na fase gibosa minguante',
  'tu.natal.scene.moonphase.thirdQuarter': 'no quarto minguante',
  'tu.natal.scene.moonphase.waningCrescent': 'na fase minguante fina',
  'tu.natal.scene.sunverb.fire': 'estava em',
  'tu.natal.scene.sunverb.earth': 'estava em',
  'tu.natal.scene.sunverb.air': 'estava em',
  'tu.natal.scene.sunverb.water': 'estava em',

  'tu.natal.sun.aries.oneliner':
    'Com o Sol em Áries, você pode gostar de tomar a iniciativa e começar coisas novas.',
  'tu.natal.sun.taurus.oneliner':
    'Com o Sol em Touro, você pode valorizar estabilidade, conforto e tempo para fazer as coisas.',
  'tu.natal.sun.gemini.oneliner':
    'Com o Sol em Gêmeos, a curiosidade e a troca de ideias podem ser importantes para você.',
  'tu.natal.sun.cancer.oneliner':
    'Com o Sol em Câncer, o cuidado e a sensação de pertencer podem ter um lugar importante na sua vida.',
  'tu.natal.sun.leo.oneliner':
    'Com o Sol em Leão, você pode gostar de criar e de ver seu trabalho reconhecido.',
  'tu.natal.sun.virgo.oneliner':
    'Com o Sol em Virgem, você pode se identificar com o cuidado, os detalhes e o trabalho bem-feito.',
  'tu.natal.sun.libra.oneliner':
    'Com o Sol em Libra, as relações e o equilíbrio nas trocas podem ajudar você a se conhecer.',
  'tu.natal.sun.scorpio.oneliner':
    'Com o Sol em Escorpião, você pode preferir relações honestas e conversas que vão além da superfície.',
  'tu.natal.sun.sagittarius.oneliner':
    'Com o Sol em Sagitário, explorar novas ideias e encontrar sentido podem ser importantes para você.',
  'tu.natal.sun.capricorn.oneliner':
    'Com o Sol em Capricórnio, você pode valorizar metas de longo prazo e construir algo duradouro.',
  'tu.natal.sun.aquarius.oneliner':
    'Com o Sol em Aquário, você pode gostar de pensar por conta própria e observar o todo.',
  'tu.natal.sun.pisces.oneliner':
    'Com o Sol em Peixes, a imaginação e a sensibilidade podem ser importantes para você.',

  'tu.natal.moon.aries.oneliner':
    'Com a Lua em Áries, você pode sentir algo rapidamente e querer agir antes de explicar.',
  'tu.natal.moon.taurus.oneliner':
    'Com a Lua em Touro, rotina e conforto físico podem ajudar você a se sentir melhor.',
  'tu.natal.moon.gemini.oneliner':
    'Com a Lua em Gêmeos, conversar sobre o que sente pode ajudar você a entender isso.',
  'tu.natal.moon.cancer.oneliner':
    'Com a Lua em Câncer, o lar e as lembranças podem ser importantes para sua vida emocional.',
  'tu.natal.moon.leo.oneliner':
    'Com a Lua em Leão, você pode se sentir melhor quando recebe atenção e afeto.',
  'tu.natal.moon.virgo.oneliner':
    'Com a Lua em Virgem, cuidar dos detalhes pode ajudar você a lidar com o que sente.',
  'tu.natal.moon.libra.oneliner':
    'Com a Lua em Libra, o equilíbrio nas relações pode ajudar você a se sentir bem.',
  'tu.natal.moon.scorpio.oneliner':
    'Com a Lua em Escorpião, você pode sentir as coisas com intensidade e precisar de confiança para se abrir.',
  'tu.natal.moon.sagittarius.oneliner':
    'Com a Lua em Sagitário, espaço e perspectiva podem ajudar você a lidar com o que sente.',
  'tu.natal.moon.capricorn.oneliner':
    'Com a Lua em Capricórnio, você pode lidar com emoções de forma reservada e responsável.',
  'tu.natal.moon.aquarius.oneliner':
    'Com a Lua em Aquário, tomar distância pode ajudar você a entender o que sente.',
  'tu.natal.moon.pisces.oneliner':
    'Com a Lua em Peixes, o ambiente à sua volta pode influenciar seu estado emocional.',

  'tu.natal.asc.aries.oneliner':
    'Com o Ascendente em Áries, você pode passar uma impressão de iniciativa e ação.',
  'tu.natal.asc.taurus.oneliner':
    'Com o Ascendente em Touro, você pode passar uma impressão de calma e firmeza.',
  'tu.natal.asc.gemini.oneliner':
    'Com o Ascendente em Gêmeos, sua curiosidade pode aparecer logo nas conversas.',
  'tu.natal.asc.cancer.oneliner':
    'Com o Ascendente em Câncer, você pode se aproximar com cuidado antes de se abrir.',
  'tu.natal.asc.leo.oneliner':
    'Com o Ascendente em Leão, sua expressividade pode chamar a atenção ao chegar.',
  'tu.natal.asc.virgo.oneliner':
    'Com o Ascendente em Virgem, você pode observar os detalhes antes de falar.',
  'tu.natal.asc.libra.oneliner':
    'Com o Ascendente em Libra, você pode buscar equilíbrio nas primeiras interações.',
  'tu.natal.asc.scorpio.oneliner':
    'Com o Ascendente em Escorpião, você pode observar antes de mostrar o que sente.',
  'tu.natal.asc.sagittarius.oneliner':
    'Com o Ascendente em Sagitário, você pode mostrar franqueza e interesse pelo novo.',
  'tu.natal.asc.capricorn.oneliner':
    'Com o Ascendente em Capricórnio, você pode passar uma impressão de cautela e seriedade.',
  'tu.natal.asc.aquarius.oneliner':
    'Com o Ascendente em Aquário, seu jeito independente pode aparecer logo de início.',
  'tu.natal.asc.pisces.oneliner':
    'Com o Ascendente em Peixes, você pode passar uma impressão de sensibilidade e acolhimento.',

  'tu.natal.sun.aries.reading':
    'O Sol estava em Áries quando você nasceu. Na astrologia, isso pode aparecer como iniciativa e vontade de começar coisas novas. Talvez você goste mais do início de um projeto do que da rotina de levá-lo até o fim.',
  'tu.natal.sun.taurus.reading':
    'O Sol estava em Touro quando você nasceu. Você pode valorizar o que é estável, concreto e confortável. Talvez prefira dedicar tempo a uma coisa bem-feita em vez de assumir várias de uma vez.',
  'tu.natal.sun.gemini.reading':
    'O Sol estava em Gêmeos quando você nasceu. Conversas, perguntas e novas ideias podem ajudar você a se sentir presente. Talvez aprender algo novo seja uma forma importante de se renovar.',
  'tu.natal.sun.cancer.reading':
    'O Sol estava em Câncer quando você nasceu. Cuidar de pessoas e sentir que tem um lugar para voltar podem ser importantes para você. Talvez você se expresse melhor onde há confiança e acolhimento.',
  'tu.natal.sun.leo.reading':
    'O Sol estava em Leão quando você nasceu, o signo que rege na astrologia. Criar, se expressar e ter seu trabalho reconhecido podem fazer diferença para você. Talvez seja difícil quando seu esforço passa despercebido.',
  'tu.natal.sun.virgo.reading':
    'O Sol estava em Virgem quando você nasceu. Cuidar dos detalhes e melhorar o que está ao seu alcance podem dar sentido ao seu trabalho. Talvez você se reconheça mais nas pequenas coisas bem-feitas do que nos grandes gestos.',
  'tu.natal.sun.libra.reading':
    'O Sol estava em Libra quando você nasceu. As relações podem ajudar você a entender seus próprios pontos de vista. Talvez queira ouvir mais de um lado antes de decidir, porque valoriza uma troca justa.',
  'tu.natal.sun.scorpio.reading':
    'O Sol estava em Escorpião quando você nasceu. Conversas honestas e relações de confiança podem importar mais para você do que trocas superficiais. Talvez precise de tempo para se abrir e valorize a privacidade.',
  'tu.natal.sun.sagittarius.reading':
    'O Sol estava em Sagitário quando você nasceu. Explorar lugares, ideias e formas de ver a vida pode ser importante para você. Talvez precise de espaço e de um sentido mais amplo para o que faz.',
  'tu.natal.sun.capricorn.reading':
    'O Sol estava em Capricórnio quando você nasceu. Construir algo duradouro pode ter mais valor para você do que um resultado rápido. Talvez prefira avançar com cuidado e assumir o que consegue sustentar.',
  'tu.natal.sun.aquarius.reading':
    'O Sol estava em Aquário quando você nasceu. Você pode gostar de olhar para o conjunto e de questionar o que parece óbvio. Pertencer a um grupo talvez seja importante, desde que haja espaço para pensar por conta própria.',
  'tu.natal.sun.pisces.reading':
    'O Sol estava em Peixes quando você nasceu. Arte, imaginação e vínculos afetivos podem ter um papel importante na sua vida. Talvez você perceba com facilidade o clima das pessoas e dos lugares ao redor.',

  'tu.natal.bridge.same-element':
    'Seu Sol e sua Lua têm elementos parecidos —',
  'tu.natal.bridge.same-sign':
    'Seu Sol e sua Lua estão no mesmo signo —',
  'tu.natal.bridge.compatible':
    'Seu Sol e sua Lua podem se complementar —',
  'tu.natal.bridge.tension':
    'Seu Sol e sua Lua podem apontar para necessidades diferentes —',

  'tu.natal.moon.aries.reading':
    'e a Lua em Áries pode trazer respostas emocionais rápidas. Talvez você queira agir antes de encontrar as palavras para o que sente. Depois de um tempo, a intensidade pode passar tão depressa quanto chegou.',
  'tu.natal.moon.taurus.reading':
    'e a Lua em Touro pode ligar o bem-estar à rotina e ao conforto físico. Talvez lugares conhecidos, comida ou descanso ajudem você a se sentir melhor. Quando um sentimento chega, pode levar tempo para mudar.',
  'tu.natal.moon.gemini.reading':
    'e a Lua em Gêmeos pode ajudar você a entender sentimentos por meio das palavras. Talvez conversar ou escrever deixe mais claro o que está acontecendo. Uma ideia pode mudar quando você a diz em voz alta.',
  'tu.natal.moon.cancer.reading':
    'e a Lua em Câncer pode deixar lembranças e vínculos muito presentes na sua vida emocional. Um cheiro ou uma data talvez tragam de volta um momento antigo. Quando precisa de segurança, você pode procurar pessoas e lugares familiares.',
  'tu.natal.moon.leo.reading':
    'e a Lua em Leão pode fazer o afeto aberto ter um peso especial para você. Talvez se sinta melhor quando alguém percebe o que você sente e demonstra carinho. Dói quando ninguém nota um momento importante para você.',
  'tu.natal.moon.virgo.reading':
    'e a Lua em Virgem pode levar você a buscar ordem quando algo incomoda. Organizar um espaço ou resolver uma tarefa pequena talvez ajude a entender o que sente. Cuidar dos detalhes pode ser uma forma de se sentir melhor.',
  'tu.natal.moon.libra.reading':
    'e a Lua em Libra pode tornar as relações especialmente importantes para seu equilíbrio emocional. Você talvez perceba tensões entre pessoas antes de saber como falar sobre elas. Vale notar também o que você quer nessa troca.',
  'tu.natal.moon.scorpio.reading':
    'e a Lua em Escorpião pode trazer sentimentos intensos que você prefere guardar por um tempo. Talvez precise confiar em alguém antes de falar sobre eles. Sua privacidade pode ser uma forma de cuidar do que importa.',
  'tu.natal.moon.sagittarius.reading':
    'e a Lua em Sagitário pode fazer você buscar espaço e perspectiva quando algo pesa. Uma conversa, um passeio ou uma ideia nova talvez ajudem a ver o momento de outro jeito. Sentir que há opções pode fazer diferença.',
  'tu.natal.moon.capricorn.reading':
    'e a Lua em Capricórnio pode levar você a lidar com sentimentos com reserva. Talvez prefira entender o que está acontecendo antes de dividir com alguém. Isso não significa sentir menos; pode ser apenas o seu ritmo.',
  'tu.natal.moon.aquarius.reading':
    'e a Lua em Aquário pode fazer você precisar de distância para entender o que sente. Talvez um tempo sozinho ou uma perspectiva mais ampla ajude. Pressa para falar sobre emoções pode ter o efeito contrário.',
  'tu.natal.moon.pisces.reading':
    'e a Lua em Peixes pode tornar você sensível ao ambiente e ao humor de outras pessoas. Música, descanso ou um lugar tranquilo talvez ajudem a perceber o que é seu. Pode ser útil distinguir o que você sente do que está ao redor.',

  'tu.natal.asc.aries.reading':
    'Com o Ascendente em Áries, você pode tomar a iniciativa ao entrar em uma situação nova. Talvez as pessoas percebam sua disposição para agir antes de conhecer outros lados seus. Vale notar quando esse impulso ajuda e quando você prefere esperar.',
  'tu.natal.asc.taurus.reading':
    'Com o Ascendente em Touro, você pode preferir observar antes de se comprometer com algo novo. As pessoas talvez percebam calma e firmeza no seu jeito. Ter tempo para conhecer a situação pode ser importante para você.',
  'tu.natal.asc.gemini.reading':
    'Com o Ascendente em Gêmeos, você pode fazer perguntas ao entrar em um ambiente novo. Conversar e ligar ideias talvez seja seu modo de entender as pessoas e a situação. Sua curiosidade pode aparecer logo no primeiro contato.',
  'tu.natal.asc.cancer.reading':
    'Com o Ascendente em Câncer, você pode prestar atenção ao clima de um lugar antes de se abrir. Talvez as pessoas percebam seu cuidado, mesmo quando você ainda está se orientando. Sentir confiança pode tornar o contato mais fácil.',
  'tu.natal.asc.leo.reading':
    'Com o Ascendente em Leão, você pode se expressar de um jeito que chama atenção. As pessoas talvez percebam sua generosidade e sua presença logo de início. Ser recebido com interesse pode fazer diferença para você.',
  'tu.natal.asc.virgo.reading':
    'Com o Ascendente em Virgem, você pode notar detalhes antes de falar ou agir. Talvez prefira entender como ajudar em vez de chamar atenção ao chegar. As pessoas podem perceber esse cuidado no seu jeito.',
  'tu.natal.asc.libra.reading':
    'Com o Ascendente em Libra, você pode buscar uma troca equilibrada ao conhecer alguém. Talvez perceba rapidamente quando uma conversa fica desconfortável. Isso pode ajudar na convivência, mas também vale notar o que você quer dizer.',
  'tu.natal.asc.scorpio.reading':
    'Com o Ascendente em Escorpião, você pode observar bastante antes de falar sobre si. As pessoas talvez percebam sua reserva logo no primeiro contato. Você pode preferir decidir aos poucos em quem confiar.',
  'tu.natal.asc.sagittarius.reading':
    'Com o Ascendente em Sagitário, você pode mostrar franqueza e interesse por novas possibilidades. As pessoas talvez percebam primeiro seu desejo de explorar. Ter espaço para aprender e se mover pode ajudar você a se sentir à vontade.',
  'tu.natal.asc.capricorn.reading':
    'Com o Ascendente em Capricórnio, você pode avaliar uma situação antes de se abrir. As pessoas talvez vejam firmeza no que, para você, é cautela. É possível que seu jeito passe seriedade logo no primeiro contato.',
  'tu.natal.asc.aquarius.reading':
    'Com o Ascendente em Aquário, você pode se apresentar de um jeito próprio, sem seguir todas as expectativas do ambiente. As pessoas talvez percebam sua independência antes de conhecer seu lado mais próximo. Agir do seu jeito pode importar mais do que se encaixar de imediato.',
  'tu.natal.asc.pisces.reading':
    'Com o Ascendente em Peixes, você pode perceber com facilidade o clima de um lugar. As pessoas talvez se sintam acolhidas perto de você. Um ambiente ríspido pode afetar você mais do que espera.',

  'paywall.promise': 'Leituras semanais do céu com base no seu mapa natal.',
  'paywall.promise.layerOff': 'Mais espaço para ler os dias que você registrou.',
  'paywall.trial': 'Experimente o Tides+ por catorze dias grátis.',
  'paywall.stanza.1': 'Leituras do céu com base no seu mapa natal.',
  'paywall.stanza.2': 'Uma carta sobre sua semana.',
  'paywall.stanza.4': 'Padrões que aparecem ao longo dos seus registros.',
  'paywall.stanza.5': 'Temas sobre os quais você já escreveu.',
  'paywall.stanza.layerOff.1': 'Uma carta sobre sua semana.',
  'paywall.stanza.layerOff.2': 'Padrões que aparecem ao longo dos seus registros.',
  'paywall.stanza.layerOff.3': 'Temas sobre os quais você já escreveu.',
  'paywall.plan.yearly': 'Anual',
  'paywall.plan.monthly': 'Mensal',
  'paywall.plan.yearly.sub': '≈ ${price} por mês',
  'paywall.plan.yearly.sub.savings': '≈ ${price} por mês · você economiza ${percent}%',
  'paywall.plan.yearly.caption': 'Uma cobrança por ano. Cancele quando quiser.',
  'paywall.plan.monthly.caption': 'Uma cobrança por mês. Cancele quando quiser.',
  'paywall.cta': 'Começar — 14 dias grátis',
  'paywall.cta.plain': 'Começar',
  'paywall.disclosure.trial.yearly': 'Grátis por 14 dias, depois ${price} por ano. Cancele quando quiser.',
  'paywall.disclosure.trial.monthly': 'Grátis por 14 dias, depois ${price} por mês. Cancele quando quiser.',
  'paywall.restore': 'Restaurar compras',
  'paywall.restore.haze': 'Sua assinatura foi restaurada.',
  'paywall.restore.none': 'Nenhuma assinatura anterior para restaurar.',
  'paywall.plans.unreachable': 'Não conseguimos carregar os planos da loja agora.',
  'paywall.plans.retry': 'Tentar de novo',
  'paywall.error.store': 'Não conseguimos falar com a loja agora. Tentar de novo?',
  'paywall.success.haze': 'Seu Tides+ está ativo.',
  'paywall.legal.footer':
    'A assinatura é renovada automaticamente pelo preço exibido após o teste grátis de 14 dias, até que seja cancelada nas configurações de assinatura do Google Play ou da App Store. Cancele antes do fim do período de teste e nada será cobrado.',
  'paywall.legal.footer.plain':
    'A assinatura é renovada automaticamente pelo preço exibido, até que seja cancelada nas configurações de assinatura do Google Play ou da App Store.',
  'paywall.glimpse.note':
    'Essa leitura faz parte do Tides+. Você pode ver mais quando quiser.',
  'paywall.glimpse.cta': 'Ver o Tides+',
  'eco.preview.horoscope.title': 'Sua leitura semanal do céu',
  'eco.preview.horoscope.invitation':
    'O Tides+ compara o céu desta semana com seu mapa natal.',
  'journey.preview.weekly.title': 'Sua carta semanal',
  'journey.preview.weekly.invitation':
    'O Tides+ reúne as entradas da sua semana em uma carta.',
  'you.tidesplus.header': 'Tides+',
  'you.tidesplus.hint': 'Veja o que está incluído no Tides+.',
  'you.tidesplus.active': 'Ativo',
  'you.tidesplus.trial': 'Período grátis ativo',
  'you.tidesplus.free': 'Acesso gratuito',
  'export.field-notes.safety-flag':
    'safetyFlag: true significa que uma verificação automática de segurança notou possíveis sinais de automutilação no texto desta entrada. O Tides usa isso só para oferecer recursos de apoio e para evitar que o registro volte a aparecer nas lembranças. Não é um diagnóstico, nem sempre acerta e nunca é compartilhado com ninguém. false significa que a verificação não sinalizou o registro — ou não chegou a ser feita.',

  'widget.name': 'O céu hoje',
  'widget.description': 'A lua, e uma linha sobre o céu de hoje.',
  'widget.a11y.label': '${phase}, lua em ${sign}. ${note}',
  'widget.a11y.illuminated': '${phase}, ${percent}% iluminada. ${note}',
  'widget.a11y.tap-hint': 'Abre o Tides.',
  'widget.today.a11y.unheld': 'Sem registro de hoje.',

  'legal.notice.title': 'O que mudou',
  'legal.notice.lead':
    'Atualizamos a nossa Política de Privacidade e os nossos Termos de Uso.',
  'legal.notice.privacy.label': 'Política de Privacidade · versões 1.1 a 1.16.1',
  'legal.notice.privacy.usage-page':
    'Contamos como o ${appName} é usado, numa página privada que só o Tiago vê: cadastros, quantas pessoas voltam, registros e se eles têm palavras, palavras de humor, quais funções estão ligadas, quanto custa a IA e quais versões do app estão em uso, com uma lista de contas que mostra a atividade e nunca o conteúdo. Essa página existe desde junho de 2026, e a nossa Política de Privacidade não dizia isso até agora. Para saber quais versões continuam em uso, agora também guardamos qual versão do app a sua conta usou. Ela nunca mostra nada do que você escreveu, e você pode pedir para ficar de fora.',
  'legal.notice.privacy.health-consent':
    'Agora tratamos o seu diário como informação sobre a sua saúde, por precaução: o que você escreve, e semanas de humores, podem dizer algo sobre como você tem estado. Aceitar estes documentos é o seu consentimento explícito para isso, para o seu diário, para as leituras com IA enquanto estiverem ligadas e para O que o ${appName} vai percebendo, se você ligar. Você pode revogá-lo: as leituras com IA e O que o ${appName} vai percebendo têm cada uma um controle nos Ajustes, em Seus dados, e Excluir conta encerra o diário.',
  'legal.notice.privacy.awareness':
    'Novo, e desligado até você ligar: O que o ${appName} vai percebendo. Com as semanas, ele olha as palavras de humor que você escolhe, onde elas ficam no dial, quando você fez o registro e os temas que o ${appName} anotou das suas entradas, nos 180 dias anteriores, e oferece a você frases sobre como os seus dias mudam. Ele nunca lê as suas frases, nenhuma IA participa e só você vê. Ao desligar, o que ele tinha percebido é apagado na hora.',
  'legal.notice.privacy.terms-record':
    'Agora guardamos um registro de qual versão destes documentos você aceitou e quando, e do dia em que você escolheu Agora não, se escolheu. Ele está na sua exportação de dados.',
  'legal.notice.privacy.notifications':
    'Ao começar, as contas que atendem aos critérios recebem um único convite para as notificações na página de um dia recém-salvo, quando a leitura ou o texto que a substitui já está disponível. Se você sair antes ou a página mostrar o card de apoio, o convite fica para um registro posterior. Ele tem três linhas (Um momento para escrever, Novidades nos Ecos, Fase lunar), e só o momento diário começa ligado. Novidades nos Ecos e Fase lunar compartilham um limite de dois avisos por semana, nunca os dois no mesmo dia. O momento diário é planejado no máximo uma vez por dia e deixado de fora nos dias com um aviso lunar programado, ou quando o celular já sabe que você escreveu ou que outro aviso disparou. Suas configurações de notificação continuam como você as definiu.',
  'legal.notice.privacy.share':
    'A leitura semanal do céu agora pode ser compartilhada como um card, desenhado no seu celular. Ele não leva nada do que você escreveu, e não ficamos sabendo quando você compartilha.',
  'legal.notice.privacy.location':
    'Se você permitir, o ${appName} lê a sua localização exata, para dizer o nome da cidade onde você realmente está; no Android isso é novo. Você pode escolher a aproximada. A leitura exata fica no seu celular, exceto pela consulta do nome da cidade que o seu celular faz ao Google ou à Apple. O que chega até nós é arredondado para uma grade de cerca de 3 km.',
  'legal.notice.privacy.place':
    'Cada registro novo pode guardar mais ou menos onde foi escrito (a cidade e uma posição arredondada a uns 3 km) e a luz em que você escreveu. A cidade é guardada com o registro e exportada; as versões anteriores do app a mostram na página daquele dia, no Diário, e as posteriores não. O resto é guardado e exportado. Precisa de permissão de localização; sem ela, nenhum registro guarda um lugar. Com o tempo é um histórico de lugares, visível só para você.',
  'legal.notice.privacy.sentry':
    'A seção sobre relatórios de falha agora também descreve medições anônimas de tempo, e o que um relatório de falha registra — nunca o que você escreve.',
  'legal.notice.privacy.apple':
    'No iPhone, agora você pode entrar com a Apple além do Google. Explicamos o que a Apple nos passa, o que significa o Hide My Email e a única credencial que guardamos para que excluir a sua conta também encerre o acesso do ${appName} na Apple.',
  'legal.notice.privacy.ios-journal':
    'O app para iPhone não pede sua data, hora ou local de nascimento nem oferece leituras do céu com base no nascimento. As fases da lua e o clima continuam no diário. O que você informou no Android permanece na sua conta até apagar por lá ou pedir que façamos isso.',
  'legal.notice.privacy.ai-choice':
    'No iPhone, antes de abrir o diário ou sincronizar registros salvos, você escolhe se enviamos à OpenAI nos Estados Unidos o que escreveu no registro do dia, seu humor, o contexto do clima e da lua, e passagens curtas de registros anteriores para criar uma leitura diária, um registro curto com rótulos, respostas, uma carta semanal e uma verificação de segurança. Continuar sem IA ainda salva seus registros. No Android, continuam a ativação inicial da IA e o controle nos Ajustes.',
  'legal.notice.privacy.dreams-essays-health':
    'Agora você pode guardar sonhos e salvar ensaios. No iPhone, o Apple Saúde só recebe um registro de Estado Mental se você ativar o controle separado; o app não lê esses dados de volta.',
  'legal.notice.privacy.us-hosting':
    'O servidor e o banco de dados do app estão atualmente na Califórnia, Estados Unidos. A nossa informação anterior de que o servidor ficava na União Europeia estava errada; a Política de Privacidade agora informa onde ele está.',
  'legal.notice.privacy.astrology-choice':
    'O primeiro acesso não pergunta mais sobre astrologia nem sobre dados de nascimento. Você liga a camada de astrologia depois, nos Ajustes, onde também informa os seus dados de nascimento, ou por um cartão dos Ecos que leva às mesmas telas dos Ajustes. Nada astrológico é mostrado nem lido até a camada estar ligada.',
  'legal.notice.privacy.astrology-switch':
    'Agora há uma opção de Astrologia nos Ajustes. Ao desligá-la, as telas e leituras astrológicas do ${appName} deixam de aparecer. Seus dados de nascimento, mapa natal e história continuam salvos até você pedir a exclusão.',
  'legal.notice.privacy.birth-removal':
    'Os Ajustes agora têm Excluir dados de nascimento, que apaga a sua data, horário e local de nascimento, o mapa calculado a partir deles e a história que ele conta, tudo em um único pressionar e segurar. Até agora a nossa Política de Privacidade dizia que você podia limpar esses campos, e você não podia. O controle existe agora; a frase foi falsa durante todo o tempo em que esteve publicada.',
  'legal.notice.privacy.room-sky':
    'Os Ecos traziam uma frase sobre o céu do ${appName} como um todo, por exemplo que a maior parte está sob um céu limpo. As versões atuais do app já não a mostram nem a pedem; ela continua sendo calculada para as versões anteriores que a mostram, e o seu lugar salvo continua sendo um dos lugares contados. Você pode nos pedir que deixemos você de fora.',
  'legal.notice.privacy.room-sky-limits':
    'Ela lê o seu lugar salvo e nada mais: nem as suas entradas, nem o seu humor, nem os seus dados de nascimento, nem se você algum dia fez um registro. A frase não nomeia ninguém: nenhum nome, nenhuma cidade, nenhuma coordenada, nenhuma contagem, nenhuma porcentagem. É a primeira coisa no ${appName} que se apoia no nosso legítimo interesse, e a nossa Política de Privacidade explica o que isso quer dizer.',
  'legal.notice.privacy.notifications-ios':
    'Ao começar, as contas que atendem aos critérios recebem um único convite para as notificações na página de um dia recém-salvo, quando a leitura ou o texto que a substitui já está disponível. Se você sair antes ou a página mostrar o card de apoio, o convite fica para um registro posterior. Ele tem três linhas (Um momento para escrever, Novidades nos Ecos, Fase lunar), e só o momento diário começa ligado. Novidades nos Ecos e Fase lunar compartilham um limite de dois avisos por semana, nunca os dois no mesmo dia. O momento diário é planejado no máximo uma vez por dia e deixado de fora nos dias com um aviso lunar programado, ou quando o celular já sabe que você escreveu ou que outro aviso disparou. Suas configurações de notificação continuam como você as definiu.',
  'legal.notice.privacy.location-ios':
    'No iPhone e no Android a leitura de localização é precisa ou aproximada conforme a permissão que você der, e só é lida enquanto o app está aberto. O que chega até nós é arredondado para uma grade de cerca de 3 km.',
  'legal.notice.privacy.room-sky-limits-ios':
    'Ela lê o seu lugar salvo e nada mais: nem as suas entradas, nem o seu humor, nem se você algum dia fez um registro. A frase não nomeia ninguém: nenhum nome, nenhuma cidade, nenhuma coordenada, nenhuma contagem, nenhuma porcentagem. É a primeira coisa no ${appName} que se apoia no nosso legítimo interesse, e a nossa Política de Privacidade explica o que isso quer dizer.',
  'legal.notice.privacy.birth-details-ios':
    'Se você usou o ${appName} no Android e deu a ele os seus dados de nascimento, eles continuam na sua conta sem mudanças, com tudo o que foi calculado a partir deles. Este app para iPhone não os mostra nem os pede. Para removê-los, use Excluir dados de nascimento no app para Android, ou escreva para hello@example.com e faremos isso por você.',
  'legal.notice.privacy.questions':
    'Na tela Você, o ${appName} pode oferecer seis perguntas curtas sobre como você tem se sentido ultimamente. Elas não estão ligadas neste momento, então ninguém está sendo perguntado e nada foi respondido — a nossa Política de Privacidade as descreve mesmo assim, para que você possa ler o que elas são antes do dia em que aparecerem. Se um dia forem oferecidas: responder seria escolha sua, você poderia passar a pergunta que quisesse, e sair antes do fim não guardaria nada. Não haveria pontuação nem resultado. As respostas ficariam no nosso servidor nos Estados Unidos, nunca chegariam a nenhuma IA, e seriam excluídas junto com a sua conta ou quando você nos pedisse para excluí-las. Excluir conta está sempre nos Ajustes, em Seus dados.',
  'legal.notice.privacy.profiling':
    'Nossa Política de Privacidade dizia que não criamos perfis. Essa frase era ampla demais: o resumo visual da tela Você é criado automaticamente a partir dos seus registros e conta como perfil segundo a lei europeia. Atualizamos a política para explicar isso. O resumo é só seu, não é mostrado a outras pessoas nem usado para tomar decisões sobre você.',
  'legal.notice.privacy.age':
    'A política dizia que o campo da data de nascimento era a nossa barreira de idade. Não é: você pode deixar a data de nascimento em branco, então ela é algo que você escolhe nos dar nos Ajustes, e não algo que conferimos. Não verificamos a idade; você confirma que tem 16 anos ou mais ao entrar ou ao aceitar uma atualização.',
  'legal.notice.privacy.memory-record':
    'Quando o ${appName} escreve a sua leitura do dia, ele guarda um registro curto do que aquela entrada tratava, feito por uma chamada à parte à OpenAI: algumas palavras-chave, uma palavra de humor de uma lista fixa, até três temas e, quando algo ficou em aberto, um rótulo curto com as suas palavras. A partir desta versão ele também tira de cada entrada rótulos de temas, pessoas e lugares, cada um com um trecho curto, palavra por palavra, do que você escreveu, e envia numa linha os nomes e lugares que você usou antes. Os nomes de outras pessoas de quem você escreve podem virar rótulos. Ninguém no ${appName} os lê.',
  'legal.notice.privacy.free-while-small':
    'O Tides+ está desativado: toda conta tem tudo, sem cobrança nenhuma. Isso ampliou para quem o registro acima é guardado. Antes isso só acontecia em uma conta com Tides+, e agora acontece em toda conta em que Leituras com IA esteja ligado. Nada novo é enviado para lugar nenhum, e nenhuma empresa nova recebe nada. O controle Leituras com IA, nos Ajustes, em Seus dados, interrompe isso.',
  'legal.notice.privacy.email-auth':
    'Agora você pode entrar com um endereço de e-mail e uma senha. A Apple e o Google continuam funcionando exatamente como antes. Se você escolher uma senha, guardamos um hash de mão única dela — nunca a senha — e enviamos um código de seis dígitos para confirmar o seu endereço, e outro se você algum dia precisar definir uma nova. Esses códigos, e um aviso se alguém tentar criar conta em um endereço que já tem uma, são o único e-mail que o ${appName} vai enviar para você; uma empresa chamada Resend os transporta, e não recebe nada além do seu endereço e da mensagem. Se você não definir uma senha, nada na sua conta muda.',
  'legal.notice.privacy.daily-reading':
    'A sua leitura do dia agora é escrita a partir do que você escreveu, da palavra de humor, da hora e do clima e da lua em palavras e, quando uma entrada anterior compartilha um tema com ela, de até duas passagens curtas dela, palavra por palavra, com os títulos, as aberturas e as perguntas das suas últimas leituras. A leitura pode oferecer uma interpretação provisória apoiada nas suas próprias palavras; você decide se faz sentido. A OpenAI também pode receber até seis rótulos da entrada de hoje e, quando você retoma um fio mantido, o rótulo dele e uma indicação aproximada de quando o manteve. Ela não leva mais a comparação com a sua entrada anterior nem os fatos das suas entradas anteriores. O controle de Leituras com IA, nos Ajustes, em Seus dados, continua desligando tudo.',
  'legal.notice.privacy.day-page':
    'Cada dia agora pode mostrar rótulos tirados das suas próprias palavras, que você pode tirar; oferecer manter à vista por catorze dias algo que ficou em aberto; e aceitar até duas respostas à sua leitura. A primeira pode ser respondida pela OpenAI, e antes que você veja essa resposta outra verificação a compara com as suas próprias palavras; a segunda, sempre por uma linha fixa; as duas passam antes pela verificação de segurança, e uma resposta sinalizada não recebe resposta. Os Ecos listam os seus últimos temas, com as palavras em que cada um se apoia, as suas pessoas e lugares como nomes, e até dois fios em aberto. Se você começa um registro a partir de um fio que manteve, o rótulo dele vai à OpenAI com esse registro. Os rótulos são tirados no nosso servidor de toda entrada, seja qual for a versão do app que você use; nas versões antigas eles são guardados, mas não mostrados. Desligar Leituras com IA interrompe os rótulos e respostas novos; o que existe fica.',
  'legal.notice.privacy.older-entries':
    'A revisão única vinculada à versão 1.14 da Política de Privacidade envia novamente à OpenAI os registros com texto dos noventa dias anteriores que atendem aos critérios, para criar rótulos, nas contas que escreveram nos cinco dias anteriores à revisão. Ela só alcança as entradas com texto que já têm um registro de memória, enquanto as leituras com IA estão ligadas, sem as que a verificação de segurança sinalizou, e até um teto de gasto. Você pode nos pedir que excluamos o que ela criar, ou desligar Leituras com IA nos Ajustes, em Seus dados, para interromper tudo o que vier depois.',
  'legal.notice.privacy.unsaved-and-hard-day':
    'Se você sai da tela de escrita com palavras não salvas, ou o app vai para segundo plano, o ${appName} agora as guarda no seu celular sem perguntar, e as apaga quando você as salva, as exclui ou sai da conta. Uma leitura escrita a partir do que você escreveu também guarda uma marca sim/não de se ela tratou o dia como um dia muito difícil; ninguém no ${appName} a lê.',
  'legal.notice.privacy.weekly-letter':
    'A carta semanal, que o Tides escreve a partir das entradas da sua semana enquanto as leituras com IA estão ligadas, agora também aparece no iPhone. Nada de novo é enviado.',
  'legal.notice.privacy.sky-image':
    'No Android, uma vez por semana o ${appName} faz a OpenAI desenhar uma ilustração do céu noturno a partir do céu daquela semana. Ela é a mesma para todo mundo e nada sobre você entra no pedido. Com a astrologia ligada, o app a baixa do nosso servidor, que recebe a semana e o endereço de rede do seu celular, como em qualquer pedido do app. Ela chega a todas as contas quando a ligarmos; até lá o app mostra as suas ilustrações fixas. O card de compartilhar não a usa.',
  'legal.notice.privacy.voice': 'Você pode falar uma entrada. A gravação é enviada à OpenAI para ser escrita. O Tides não a armazena nem a registra nos seus servidores, e a tabela de retenção publicada pela OpenAI não indica retenção para monitoramento de abusos nesse serviço. Escrever em vez de falar, ou desligar as leituras com IA, evita isso.',
  'legal.notice.terms.label':
    'Termos de Uso · versões 1.2 a 1.8.1',
  'legal.notice.terms.accept':
    'Agora você aceita uma versão nova tocando em Aceitar, e não por continuar usando o ${appName}. Se você escolher Agora não, pode continuar lendo o seu diário, exportá-lo ou excluir a sua conta por 30 dias; depois disso, a sua conta e tudo o que ela contém são excluídos. Não há e-mail nem lembrete.',
  'legal.notice.terms.consent':
    'Os Termos agora dão a esse consentimento uma seção própria, e dizem como revogá-lo.',
  'legal.notice.terms.ai-uses':
    'Os Termos agora nomeiam o que o ${appName} faz com o que você escreve enquanto as leituras com IA estão ligadas: a leitura do dia e a carta semanal, o registro e os rótulos de cada entrada, a resposta a uma resposta sua e a verificação de segurança.',
  'legal.notice.terms.age':
    'O ${appName} agora é para pessoas a partir de 16 anos. Antes era a partir de 13.',
  'legal.notice.terms.trial':
    'Os catorze dias gratuitos de Tides+ são dados por nós, não são um teste da loja, e não há nada para cancelar. Eles só são concedidos enquanto o Tides+ está ativado; com ele desativado, não há necessidade deles e nenhum é dado.',
  'legal.notice.terms.withdrawal':
    'A assinatura é cobrada de imediato. Por isso, o direito de retratação de 14 dias na União Europeia e o direito de arrependimento de 7 dias no Brasil se aplicam ao valor pago. O texto anterior descrevia esses direitos de forma incompleta.',
  'legal.notice.terms.rename':
    'O documento agora cobre as duas formas de entrar, e passou a se chamar Termos de Uso, e não mais Termos de Serviço. O acordo não mudou.',
  'legal.notice.terms.questions':
    'Os termos agora dizem abertamente que essas perguntas não são um teste, uma triagem, uma avaliação nem um diagnóstico, e que as suas respostas são conteúdo seu: nunca usadas para treinar IA, nunca enviadas a nenhuma IA e guardadas por nós só até você excluir a sua conta ou pedir que as excluamos.',
  'legal.notice.terms.free-while-small':
    'O Tides+ está desativado. Contas novas têm acesso a tudo sem cobrança, sem assinatura e sem período de teste. As regras sobre assinatura continuam nos Termos para quando o Tides+ voltar.',
  'legal.notice.terms.grandfather':
    'Se reativarmos o Tides+, não vamos começar a cobrar de uma conta que já existia enquanto ele esteve desativado, pelo que aquela conta já tinha.',
  'legal.notice.terms.email-auth':
    'Se você definir uma senha, mantê-la em segurança é com você. Não conseguimos lê-la de volta para você, e quem a tiver consegue ler o seu diário. Entrar com a Apple ou com o Google funciona exatamente como antes.',
  'legal.notice.deletion':
    'Se você preferir não seguir, Excluir conta está sempre nos Ajustes, em Seus dados.',
  'legal.notice.a11y.announce':
    'O que mudou na nossa Política de Privacidade e nos nossos Termos de Uso.',
  'legal.notice.accept':
    'Aceitar',
  'legal.notice.accept.a11y':
    'Aceita a Política de Privacidade e os Termos de Uso atualizados.',
  'legal.notice.decline':
    'Agora não',
  'legal.notice.decline.a11y':
    'Fecha isto sem aceitar.',
  'legal.notice.declined.haze':
    'Você pode continuar lendo o seu diário por trinta dias. Depois, a sua conta e o seu diário são apagados, a menos que você aceite pelo dial ou nos Ajustes.',
  'legal.notice.reopen.label':
    'Termos atualizados',
  'legal.notice.reopen.sub':
    'Ler e aceitar',
  'legal.notice.readonly.today':
    'Você poderá registrar o dia de novo quando aceitar os Termos atualizados.',
  'legal.notice.readonly.dial.a11y':
    'Abre os Termos atualizados.',
  // settings-list (chunk 3) — 29 new keys, authored per settings-list-spec.md §12.2
  'you.account.name.aside': 'Só é usado para te cumprimentar. Até 80 caracteres, e você muda quando quiser.',
  'you.account.name.chars': '${n} caracteres restantes',
  'you.appearance.language.aside': 'Mudar o idioma também muda o idioma das novas leituras.',
  'you.reflection.lens.aside': 'Suas entradas ficam como você escreveu. Isso só muda o foco das novas leituras.',
  'you.reflection.lens.aside.off': 'Suas entradas ficam como você escreveu. Esta escolha valerá para as novas leituras se você ativá-las.',
  'you.reflection.lens.note.gestalt': 'A leitura fica com o que você sente hoje, do jeito que está agora.',
  'you.reflection.lens.note.psychoanalysis': 'A leitura procura o que se repete entre suas entradas e dá nome a isso.',
  'you.reflection.lens.note.cbt': 'A leitura tenta pôr em palavras o pensamento por trás do que você sente.',
  'you.reflection.lens.note.neo-spiritual': 'A leitura considera a hora, o céu e a estação junto com o que você sente.',
  'you.notifications.moon-phase.sub': 'Na lua nova, cheia, crescente ou minguante, cerca de quatro vezes por mês. No máximo dois avisos por semana, somando fase lunar e Ecos.',
  'you.notifications.moon-sign.sub': 'Quando a lua entra num signo novo: a cada dois ou três dias.',
  'you.notifications.moon-sign.hint.off': 'Ativa a partir de Dados de nascimento, onde você lê o seu céu.',
  'you.notifications.new-insight.sub': 'Quando aparece um novo padrão ou uma leitura do céu em Ecos. No máximo dois avisos por semana, somando Ecos e a fase lunar.',
  'you.notifications.new-insight.layerOff.sub': 'Quando aparece nos Ecos um novo padrão nos seus dias. No máximo dois avisos por semana, somando Ecos e fase lunar.',
  'you.notifications.daily-reminder.sub': 'No máximo um aviso por dia, na hora que você escolher. Sem aviso se você já salvou o dia ou houver outro aviso.',
  'you.notifications.hour.label': 'Hora do lembrete',
  'you.notifications.hour.sub': 'A sua hora de desacelerar.',
  'you.notifications.hour.aside': 'Escolha a hora em que o dia começa a fechar para você. É enviado na hora cheia, nunca antes.',
  'you.sky.location.aside': 'Usada para o céu sobre você e o tempo em volta. Cada registro também guarda o lugar aproximado onde foi escrito, para que a cidade possa aparecer junto quando ele voltar.',
  'you.sky.location.locating': 'Procurando você…',
  'you.birth.place.aside': 'O lugar fixa o horizonte do seu mapa. Se não for o certo, você pode excluir seus dados de nascimento.',
  'you.birth.time.hour': 'Hora',
  'you.birth.time.minute': 'Minuto',
  'you.birth.time.clear': 'Limpar',
  'you.data.delete.body': 'Isso apaga sua conta, cada entrada que você escreveu, seus dados de nascimento, suas leituras e suas cartas. Nada fica guardado para depois e nada pode ser recuperado.',
  'you.data.delete.body.ios': 'Isso apaga sua conta e tudo o que fica guardado com ela: cada entrada e cada sonho que você escreveu, suas leituras e suas cartas. Nada fica guardado para depois e nada pode ser recuperado.',
  'you.data.delete.health': 'O que o ${appName} adicionou ao app Saúde continua lá. Você pode apagar no app Saúde.',
  'you.data.delete.hold': 'Pressione e segure para excluir',
  'you.data.delete.holding': 'Continue segurando…',
  'you.data.delete.keep': 'Ficar com a minha conta',
  'you.data.export.preparing': 'Preparando…',
  'you.settings.action.never-mind': 'Deixa',
  'you.settings.action.close-hint': 'Arraste para baixo para fechar, ou toque em Pronto',
  'you.tidesplus.price': '${monthly} por mês, ou ${yearly} por ano',
  'you.tidesplus.price.monthly': '${monthly} por mês',
  'you.questions.offer.line':
    'Há algumas perguntas opcionais que podem complementar o resumo da sua página.',
  'you.questions.offer.cadence':
    'As perguntas são sobre as últimas semanas. Suas respostas mais recentes substituem as anteriores.',
  'you.questions.offer.action': 'Sobre as perguntas',
  'you.questions.offer.action.a11y':
    'Abre a descrição dessas perguntas, antes de responder qualquer coisa.',
  'you.questions.offer.accept': 'Pode ser',
  'you.questions.offer.decline': 'Agora não',
  'you.questions.intro.title': 'Algumas perguntas, se você quiser',
  'you.questions.intro.body.1':
    'As perguntas são sobre como você tem se sentido nas últimas semanas, não sobre o céu ou apenas hoje.',
  'you.questions.intro.body.2':
    'Não há pontuação, diagnóstico nem resultado no fim. Suas respostas ajudam a formar o resumo visual da sua página junto com os dias que você registrou.',
  'you.questions.intro.body.3':
    'Você pode parar a qualquer momento e pular qualquer pergunta.',
  'you.questions.terms.1':
    'Estas perguntas são sobre como você tem se sentido nos últimos tempos.',
  'you.questions.terms.2':
    'Responder é opcional, você pode parar a qualquer momento, e nada no ${appName} funciona diferente se você disser que não.',
  'you.questions.terms.3':
    'O ${appName} cria um mapa visual a partir das suas entradas. Suas respostas acrescentam detalhes a esse mapa e não são usadas para mais nada.',
  'you.questions.terms.4':
    'Não existe pontuação, nem diagnóstico, nem comparação com outras pessoas: suas respostas nunca vão para nenhuma IA, nunca são usadas para decidir nada, nunca são compartilhadas com ninguém e nunca viram notificação.',
  'you.questions.terms.5':
    'Elas ficam no servidor do ${appName}, nos Estados Unidos, até você excluir a sua conta, e responder de novo substitui as respostas que você deu antes. Excluir conta está sempre nos Ajustes, em Seus dados.',
  // Owner-reviewed wording. Whether this screen satisfies LGPD Art. 11's
  // consent requirements remains unresolved and needs legal review before
  // these dormant questions are enabled.
  'you.questions.terms.6':
    'Respostas sobre como você tem se sentido são dados pessoais sensíveis — pela LGPD e pela lei europeia — e concordar abaixo é o seu consentimento explícito, específico e destacado para o ${appName} guardar estas respostas. Se você disser que não, anotamos sua recusa para respeitar sua escolha. Nesse momento, nenhuma resposta é enviada.',
  'you.questions.intro.accept': 'Sim, pode guardar minhas respostas',
  'you.questions.intro.decline': 'Não, prefiro não responder',
  'you.questions.leave.a11y': 'Sair das perguntas.',
  'you.questions.item.tempo.prompt': 'Nestas últimas semanas, que ritmo os seus dias tiveram?',
  'you.questions.item.tempo.option.faster': 'Rápidos demais para o meu passo',
  'you.questions.item.tempo.option.full': 'Cheios, e eu estava junto',
  'you.questions.item.tempo.option.slow-suited': 'Lentos, e isso me caiu bem',
  'you.questions.item.tempo.option.slow-dragged': 'Lentos, e se arrastaram',
  'you.questions.item.tempo.option.blurred': 'Viraram um borrão',
  'you.questions.item.weight.prompt':
    'Ultimamente, parece que você vive os dias conforme chegam ou que precisa carregá-los?',
  'you.questions.item.weight.option.walking-into': 'Vou vivendo cada dia conforme chega',
  'you.questions.item.weight.option.carrying': 'Sinto que preciso carregar os dias',
  'you.questions.item.weight.option.both': 'Varia de um dia para outro',
  'you.questions.item.weight.option.neither': 'Nenhum dos dois. Os dias só passam.',
  'you.questions.item.movement.prompt':
    'Nos últimos tempos, o que você sente se manteve no mesmo lugar, ou andou se mexendo?',
  'you.questions.item.movement.option.one-weather': 'Quase sempre o mesmo clima',
  'you.questions.item.movement.option.slow-shift': 'Mudou, mas devagar',
  'you.questions.item.movement.option.with-surroundings':
    'Foi junto com o que estava acontecendo em volta',
  'you.questions.item.movement.option.swung': 'Balançou — teve dia que não parecia o dia anterior',
  'you.questions.item.movement.option.unfocused': 'Não saberia dizer. Não ficou nítido.',
  'you.questions.item.contact.prompt':
    'Quando algo bom aconteceu nos últimos dias, quanto você conseguiu sentir isso?',
  'you.questions.item.contact.option.all-the-way': 'Senti por inteiro',
  'you.questions.item.contact.option.partway': 'Senti um pouco, mas passou logo',
  'you.questions.item.contact.option.at-the-edge': 'Quase não senti',
  'you.questions.item.contact.option.nothing-recalled': 'Não me vem nada à cabeça',
  'you.questions.item.agency.prompt':
    'Nas últimas semanas, você sentiu que vivia seus dias ou que as coisas simplesmente aconteciam com você?',
  'you.questions.item.agency.option.living': 'Senti que vivia meus dias',
  'you.questions.item.agency.option.both': 'Um pouco de cada',
  'you.questions.item.agency.option.happened': 'As coisas mais aconteciam comigo',
  'you.questions.item.agency.option.not-thought': 'Não tinha pensado nisso',
  'you.questions.item.legibility.prompt':
    'Quando você procurou uma palavra para o que estava sentindo, o quanto ela chegou perto?',
  'you.questions.item.legibility.option.close-enough': 'Perto o bastante',
  'you.questions.item.legibility.option.near-not-it': 'Perto, mas não era ela',
  'you.questions.item.legibility.option.not-reached': 'Alguns dias eu nem cheguei a procurar',
  'you.questions.pass': 'Passar esta pergunta',
  'you.questions.back.a11y': 'Voltar para o que veio antes.',
  'you.questions.left.haze': 'Nada foi guardado.',
  'you.questions.closing.1': 'Essas eram as perguntas.',
  'you.questions.closing.2':
    'Você não receberá pontuação nem resultado. Se guardar as respostas, elas vão ajudar a formar o resumo visual da sua página, sem aparecer separadamente.',
  'you.questions.closing.3':
    'Talvez responder tenha ajudado você a perceber algo sobre seus dias. Essa percepção é sua, independentemente do ${appName}.',
  'you.questions.closing.keep': 'Guardar estas respostas',
  'you.questions.closing.discard': 'Não guardar estas respostas',
  'you.questions.closing.note': 'De um jeito ou de outro, nada foi guardado ainda.',

  'email.confirm.subject': 'Seu código do ${appName}',
  'email.confirm.body':
    'Use este código para confirmar seu email:\n\n${code}\n\nEle vale por ${minutes} minutos. Digite o código no ${appName} para confirmar sua conta.\n\nSe você não pediu esse código, ignore esta mensagem. Sua conta não será confirmada sem ele.',

  'email.reset.subject': 'Uma nova senha para o ${appName}',
  'email.reset.body':
    'Use este código para criar uma nova senha:\n\n${code}\n\nEle vale por ${minutes} minutos.\n\nSe você não pediu esse código, ignore esta mensagem. Sua senha não muda sem ele.',

  'email.account-exists-provider.subject': 'Você já tem uma conta no ${appName}',
  'email.account-exists-provider.body':
    'Alguém tentou criar uma conta com este email, mas já existe uma conta que entra com ${provider}.\n\nSe foi você, abra o ${appName} e escolha continuar com ${provider}. Seus registros continuam na conta.\n\nNenhuma senha foi criada e nada mudou.',

  'email.account-exists-password.subject': 'Você já tem uma conta no ${appName}',
  'email.account-exists-password.body':
    'Alguém tentou criar uma conta com este email, mas já existe uma conta com senha.\n\nSe foi você e não lembra a senha, abra o ${appName}, informe seu email e escolha a opção de recuperar senha. O código será enviado para este endereço.\n\nSua senha não foi alterada e nenhuma conta nova foi criada.',

  'auth.email.entry': 'Entrar com e-mail',
  'signin.promise.title':
    'Escreva o que você sente.',
  'signin.promise.sub': 'Seu diário de humor privado. Com as leituras ativadas, o Tides conecta o que você escreve a entradas anteriores.',
  'signin.why':
    'Sobre a sua conta',
  'signin.why.title':
    'Por que preciso entrar?',
  'signin.why.what.title':
    'Um lugar para os seus dias',
  'signin.why.what.body':
    'Escreva do seu jeito. Com as leituras ativadas, uma leitura pode conectar sua entrada a outros dias, a partir das suas próprias palavras.',
  'signin.why.account.title':
    'Para guardar seu diário',
  'signin.why.account.body':
    'O ${appName} guarda seus registros para você voltar a eles. Outras pessoas que usam o ${appName} não podem ver o que você escreve.',
  'signin.why.see.title':
    'O que recebemos ao entrar',
  'signin.why.see.body':
    'O Google nos informa seu e-mail, um identificador da sua conta e, se disponível, seu nome. Nunca recebemos sua senha do Google. Se você entra com e-mail e senha, guardamos uma versão protegida da senha que não permite ler a original.',
  'signin.why.see.body.ios':
    'A Apple ou o Google nos informam seu e-mail, um identificador da sua conta e, se disponível, seu nome. Nunca recebemos sua senha da Apple ou do Google. Se você usa Ocultar Meu E-mail da Apple, recebemos um endereço de encaminhamento em vez do seu e-mail real. Se você entra com e-mail e senha, guardamos uma versão protegida da senha que não permite ler a original.',
  'signin.why.ai.title':
    'Suas palavras e a IA',
  'signin.why.ai.body':
    'No Android, as leituras com IA vêm ligadas numa conta nova.\n\nCom as leituras com IA ligadas, enviamos dados à OpenAI, nos Estados Unidos, em chamadas separadas: o que você escreve, a palavra de humor e sua intensidade, o momento em que escreve, o tempo e a lua. Também podem ir trechos de registros anteriores, nomes de pessoas e lugares que você escreveu, partes de leituras anteriores e suas respostas. Se você ligar a astrologia, também podem ir algumas palavras sobre o céu tiradas do seu mapa. Esses dados são usados para as leituras do dia e da semana, o registro e os rótulos de cada entrada, as respostas do app, uma verificação de que cada resposta se apoia nas suas palavras e uma verificação de segurança que busca sinais de autolesão. A Política de Privacidade detalha o que vai em cada chamada.\n\nNão acrescentamos seu nome, e-mail, identificador de conta, dados de nascimento nem coordenadas. Esses dados podem aparecer nas suas palavras ou nos trechos e leituras que as repetem. A OpenAI não usa esse conteúdo para treinar seus modelos. Você pode desligar em Ajustes → Seus dados → Leituras com IA.',
  'signin.why.ai.body.ios':
    'No iPhone, você decide se permite as leituras com IA antes de abrir o diário.\n\nCom as leituras com IA ligadas, enviamos dados à OpenAI, nos Estados Unidos, em chamadas separadas: o que você escreve, a palavra de humor e sua intensidade, o momento em que escreve, o tempo e a lua. Também podem ir trechos de registros anteriores, nomes de pessoas e lugares que você escreveu, partes de leituras anteriores e suas respostas. Esses dados são usados para as leituras do dia e da semana, o registro e os rótulos de cada entrada, as respostas do app, uma verificação de que cada resposta se apoia nas suas palavras e uma verificação de segurança que busca sinais de autolesão. A Política de Privacidade detalha o que vai em cada chamada.\n\nNão acrescentamos seu nome, e-mail, identificador de conta, dados de nascimento nem coordenadas. Esses dados podem aparecer nas suas palavras ou nos trechos e leituras que as repetem. A OpenAI não usa esse conteúdo para treinar seus modelos. Você pode desligar em Ajustes → Seus dados → Leituras com IA.',
  'signin.why.mail.title':
    'Sem anúncios nem newsletters',
  'signin.why.mail.body':
    'Não mostramos anúncios nem vendemos seus dados. Só enviamos códigos para confirmar seu e-mail ou mudar sua senha, e um aviso se alguém tentar criar uma conta com um e-mail que já tem uma.',
  'signin.why.yours.title':
    'Você decide',
  'signin.why.yours.body':
    'Você pode exportar seu diário ou excluir sua conta em Ajustes quando quiser.',
  'signin.why.note':
    'Se algo aqui preocupa você, escreva para hello@example.com. Uma pessoa vai responder.',
  'signin.why.copy':
    'Copiar endereço',
  'signin.why.copy.a11y':
    'Copiar o endereço de email',
  'signin.why.copied':
    'Endereço copiado',
  'auth.email.entry.a11y': 'Usar um email para entrar ou criar uma conta.',

  'auth.email.field.email.label': 'Email',
  'auth.email.field.email.placeholder': 'voce@exemplo.com',
  'auth.email.field.password.label': 'Senha',
  'auth.email.reveal.show': 'Mostrar',
  'auth.email.reveal.hide': 'Ocultar',
  'auth.email.reveal.show.a11y': 'Mostrar a senha',
  'auth.email.reveal.hide.a11y': 'Ocultar a senha',
  'auth.email.back.a11y': 'Voltar',
  'auth.email.password.floor': 'Dez caracteres ou mais.',
  'auth.email.password.floor.appendix': 'Não há outros requisitos para a senha.',
  'auth.email.error.password-is-email':
    'A senha não pode ser igual ao seu email. Escolha outra.',
  'auth.email.error.password-too-common':
    'Essa senha é muito comum. Escolha outra.',
  'auth.email.error.password-mismatch':
    'Essa não é a senha que você escolheu lá no começo. Vamos tentar de novo?',

  'auth.email.error.email-invalid': 'Isso ainda não parece um email.',
  'auth.email.error.offline':
    'Não conseguimos falar com o ${appName} agora. Tentar de novo?',
  'auth.email.error.generic': 'Alguma coisa não funcionou direito. Vamos tentar de novo?',
  'auth.email.error.too-many.haze':
    'Muitas tentativas em pouco tempo. Em um minuto dá para tentar de novo.',

  'auth.email.signin.title': 'Entrar',
  'auth.email.signin.cta': 'Entrar',
  'auth.email.signin.cta.loading': 'Entrando…',
  'auth.email.signin.forgot': 'Esqueci minha senha',
  'auth.email.signin.create': 'Criar uma conta',
  'auth.email.signin.error':
    'Com esses dados não deu para entrar. Vale conferir, ou criar uma conta aqui embaixo.',
  'auth.email.signin.ack.password-set': 'Sua senha está guardada.',
  'auth.email.signin.ack.password-set.detail':
    'A sessão foi encerrada em todos os aparelhos, inclusive neste. É só entrar aqui embaixo.',
  'auth.email.signin.pending.note': '${email} ainda precisa ser confirmado.',
  'auth.email.signin.pending.cta': 'Terminar de confirmar',

  'auth.email.create.title': 'Criar uma conta',
  'auth.email.create.cta': 'Continuar',
  'auth.email.create.cta.loading': 'Enviando…',
  'auth.email.create.signin': 'Já tenho uma conta',

  'auth.email.confirm.title': 'Confira seu email',
  'auth.email.confirm.sub': 'Enviamos um código de seis dígitos para ${email}.',
  'auth.email.confirm.note':
    'Se esse email já tiver uma conta, chegou um aviso dizendo isso, em vez do código.',
  'auth.email.field.code.label': 'Código de seis dígitos',
  'auth.email.confirm.cta': 'Confirmar',
  'auth.email.confirm.cta.loading': 'Conferindo…',
  'auth.email.confirm.password.hint':
    'Por segurança, digite sua senha mais uma vez para confirmar a conta no ${appName}.',

  'auth.email.code.mismatch': 'Esse código não bateu. Vamos tentar de novo?',
  'auth.email.code.mismatch.last':
    'Esse código não bateu. Cabe mais uma tentativa, depois a gente manda um novo.',
  'auth.email.code.expired.title': 'Código expirado',
  'auth.email.code.expired.body':
    'O código vale por quinze minutos. Você pode pedir outro.',
  'auth.email.code.resend': 'Enviar outro código',
  'auth.email.code.resend.sent':
    'Enviamos outro código. Se ele não chegar, tente de novo em alguns minutos.',
  'auth.email.code.resend.cta': 'Enviar um novo código',
  'auth.email.code.resend.cta.loading': 'Enviando…',

  'auth.email.recover.title': 'Esqueci minha senha',
  'auth.email.recover.sub': 'Informe seu email para receber um código.',
  'auth.email.recover.cta': 'Enviar um código',
  'auth.email.recover.cta.loading': 'Enviando…',
  'auth.email.recover.confirm.title': 'Dá uma olhada no seu email',
  'auth.email.recover.confirm.sub':
    'Se houver uma conta com ${email}, enviaremos um código de seis dígitos.',
  'auth.email.recover.confirm.sub.rejected':
    'Esse código não bateu, então nada mudou. Vamos tentar os seis dígitos de novo?',
  'auth.email.recover.confirm.cta': 'Continuar',

  'auth.email.reset.title': 'Uma nova senha',
  'auth.email.reset.sub': 'Escolha uma senha com pelo menos dez caracteres.',
  'auth.email.reset.cta': 'Guardar a senha',
  'auth.email.reset.cta.loading': 'Guardando…',
  'auth.email.reset.warning':
    'Guardar esta senha encerra a sessão em todos os aparelhos, inclusive neste.',

  'sky.moon.new': 'lua nova',
  'sky.moon.waxing-crescent': 'lua crescente',
  'sky.moon.first-quarter': 'quarto crescente',
  'sky.moon.waxing-gibbous': 'lua gibosa crescente',
  'sky.moon.full': 'lua cheia',
  'sky.moon.waning-gibbous': 'lua gibosa minguante',
  'sky.moon.last-quarter': 'quarto minguante',
  'sky.moon.waning-crescent': 'lua minguante',
  'sky.condition.drizzle-light': 'garoa leve',
  'sky.condition.drizzle': 'garoa',
  'sky.condition.drizzle-freezing': 'garoa congelante',
  'sky.condition.rain-light': 'chuva fraca',
  'sky.condition.rain-heavy': 'chuva forte',
  'sky.condition.rain-freezing': 'chuva congelante',
  'sky.condition.snow-light': 'neve fraca',
  'sky.condition.snow-heavy': 'neve forte',
  'sky.condition.snow-grains': 'grãos de neve',
  'sky.condition.showers-light': 'pancadas de chuva leves',
  'sky.condition.showers': 'pancadas de chuva',
  'sky.condition.showers-heavy': 'pancadas de chuva fortes',
  'sky.condition.snow-showers-light': 'pancadas de neve leves',
  'sky.condition.snow-showers': 'pancadas de neve',
  'sky.condition.storm-hail': 'tempestade com granizo',
  'sky.feels-like': 'sensação de ${temp}°C',
  'sky.wind.breezy': 'com brisa',
  'sky.wind.windy': 'ventoso',
  'sky.pressure.falling': 'pressão caindo',
  'sky.pressure.rising': 'pressão subindo',
  'sky.moment.part.morning': 'de manhã',
  'sky.moment.part.afternoon': 'à tarde',
  'sky.moment.part.evening': 'ao anoitecer',
  'sky.moment.part.night': 'à noite',
  'sky.moment.local-time': '${time} hora local',
  'sky.sun.just-after-sunset': 'logo depois do pôr do sol',
  'sky.sun.shortly-before-sunset': 'pouco antes do pôr do sol',
  'sky.sun.just-after-sunrise': 'logo depois do nascer do sol',
  'sky.sun.shortly-before-sunrise': 'pouco antes do nascer do sol',
  'sky.sun.hours-after-sunset': '${hours} h depois do pôr do sol',
  'sky.sun.hours-before-sunset': '${hours} h antes do pôr do sol',
  'sky.sun.hours-after-sunrise': '${hours} h depois do nascer do sol',
  'sky.sun.hours-before-sunrise': '${hours} h antes do nascer do sol',
  'sky.since.one-day-ago': 'há 1 dia',
  'sky.since.days-ago': 'há ${days} dias',
  'sky.since.two-weeks-ago': 'duas semanas atrás',
  'sky.since.three-weeks-ago': 'três semanas atrás',
  'sky.since.a-month-ago': 'um mês atrás',
  'sky.since.colder': '${delta} °C mais frio do que da última vez',
  'sky.since.warmer': '${delta} °C mais quente do que da última vez',
  'sky.since.condition': 'agora ${now}, ${then} da última vez',
  'sky.since.sunset-little-earlier': 'pôr do sol um pouco mais cedo do que ${when}',
  'sky.since.sunset-noticeably-earlier': 'pôr do sol bem mais cedo do que ${when}',
  'sky.since.sunset-little-later': 'pôr do sol um pouco mais tarde do que ${when}',
  'sky.since.sunset-noticeably-later': 'pôr do sol bem mais tarde do que ${when}',
  'sky.pattern.same-word': 'a última vez que escolheu esta palavra foi ${when}',
  'sky.pattern.also-part.morning': 'também de manhã',
  'sky.pattern.also-part.afternoon': 'também à tarde',
  'sky.pattern.also-part.evening': 'também ao anoitecer',
  'sky.pattern.also-part.night': 'também à noite',
  'sky.pattern.also-condition.rain': 'também com chuva',
  'sky.pattern.also-condition.snow': 'também com neve',
  'sky.pattern.trend.more': 'as três últimas entradas foram sentidas com mais força do que esta',
  'sky.pattern.trend.less': 'as três últimas entradas foram sentidas com menos força do que esta',
  'sky.pattern.month-keyword': '${ordinal} entrada este mês sobre ${keyword}',
  'sky.ordinal.3': 'terceira',
  'sky.ordinal.4': 'quarta',
  'sky.ordinal.5': 'quinta',
  'sky.ordinal.6': 'sexta',
  'sky.ordinal.7': 'sétima',
  'reply.fallback.1.a': 'O que você escreveu fica guardado aqui.',
  'reply.fallback.1.b': 'Suas palavras ficam salvas com o que você escreveu hoje.',
  'reply.fallback.1.c': 'Essas palavras também ficam guardadas por aqui.',
  'reply.close.2': 'Fica registrado.',
  'today.line.open': 'O que ficou aberto: “${thread}”.',
  'today.line.kept': 'Para a próxima vez: “${thread}”.',
  'today.line.open.drop': 'Soltar',
  'today.line.open.drop.a11y': 'Soltar o que ficou aberto: ${thread}',
  'today.dial.hint-resume': 'Segure para retomar',
  'today.thread.failed.haze': 'Não deu para soltar agora. Tentar de novo?',
  'entry.compose.resuming': 'Retomando: ${thread}',
  'entry.compose.resuming.detach': 'Tirar',
  'entry.compose.resuming.detach.a11y': 'Tirar o fio desta página',
  'entry.compose.resuming.detach.a11y-hint':
    'Tira o fio desta página sem apagar o que você escreveu.',
  'day.reading.echo.a11y': 'O que você escreveu em ${date}: ${quote}',
  'day.reading.echo.open': 'Abrir esse dia',
  'day.echo.gone': 'Esse dia não está mais aqui.',
  'day.load.failed': 'Não foi possível abrir esse dia.',
  'day.reply.action': 'Responder',
  'day.reply.more': 'Acrescentar algo mais',
  'day.reply.waiting': 'Lendo o que você respondeu…',
  'day.reply.yours.a11y': 'Sua resposta',
  'day.reply.tides.a11y': '${appName}',
  'reply.compose.send': 'Responder',
  'reply.compose.send.2': 'Salvar resposta',
  'reply.compose.cancel': 'Cancelar',
  'reply.compose.placeholder': 'O que você quiser acrescentar.',
  'reply.compose.cap.near': 'Resta pouco espaço.',
  'reply.compose.cap.full': 'Não cabe mais.',
  'reply.compose.offline':
    'Para responder, é preciso ter conexão. O que você escreveu continua aqui.',
  'reply.compose.failed.haze': 'Não deu para enviar. Sua resposta continua aqui.',
  'day.labels.kind.theme': 'Temas',
  'day.labels.kind.person': 'Pessoas',
  'day.labels.kind.place': 'Lugares',
  'day.label.see': 'Ver os dias de ${word}',
  'day.label.remove': 'Não é sobre isso',
  'day.label.a11y-hint': 'Mostra as opções desta etiqueta.',
  'day.label.removed': 'Tirado deste dia',
  'day.label.undo': 'Desfazer',
  'day.label.undo.a11y': 'Colocar ${word} de volta neste dia',
  'day.label.failed.haze': 'Não deu para mudar. Tentar de novo?',
  'day.thread.ask': 'Vamos retomar na próxima vez?',
  'day.thread.kept': 'Para a próxima vez.',
  'day.thread.failed.haze': 'Não deu para guardar agora. Tentar de novo?',
  'day.text.title': 'Seu registro',
  'day.loading': 'Carregando este dia',
  'dream.loading': 'Carregando este sonho',
  'day.reading.title': 'A leitura do ${appName}',
  'day.reading.more': 'Ver a leitura completa',
  'day.reading.signature': '${appName}',
  'day.question.eyebrow': 'Para pensar',
  'day.text.more': 'Ver o texto completo',
  'day.glance.felt': 'Como você se sentiu',
  'day.thread.keep': 'Sim, quero retomar',
  'day.thread.drop': 'Deixar de lado',
  'day.reply.title': 'Sua resposta',
  'day.reply.signature': '${appName}',
  'letter.signature': '${appName} · ${range}',
  'theme.page.eyebrow.theme': 'Tema',
  'theme.page.eyebrow.person': 'Pessoa',
  'theme.page.eyebrow.place': 'Lugar',
  'theme.page.sub': 'Os dias que falam disso, com suas palavras.',
  'theme.page.back': 'Voltar',
  'theme.page.row.a11y': '${date}, ${mood}: ${quote}',
  'theme.page.row.a11y.no-mood': '${date}: ${quote}',
  'theme.page.empty': 'Não há mais dias com esta etiqueta.',
  'theme.page.error': 'Não deu para mostrar estes dias. Tentar de novo?',
  'label.theme.conflict': 'os conflitos',
  'label.theme.care-of-others': 'cuidar dos outros',
  'label.theme.body': 'o corpo',
  'label.theme.sleep': 'o sono',
  'label.theme.work': 'o trabalho',
  'label.theme.money': 'o dinheiro',
  'label.theme.home': 'a casa',
  'label.theme.time-and-pace': 'o tempo',
  'label.theme.responsibility': 'as responsabilidades',
  'label.theme.change': 'as mudanças',
  'label.theme.endings': 'o que termina',
  'label.theme.beginnings': 'os começos',
  'label.theme.uncertainty': 'as dúvidas',
  'label.theme.solitude': 'estar sem companhia',
  'label.theme.pleasure': 'aproveitar',
  'echoes.sub': 'Conexões entre seus registros.',
  'echoes.empty.title': 'Ecos conecta suas entradas',
  'echoes.empty.lead': 'Depois de algumas entradas, você pode encontrar aqui:',
  'echoes.empty.themes.title': 'Sobre o que você escreve',
  'echoes.empty.themes.body': 'Temas, pessoas e lugares das suas entradas.',
  'echoes.empty.threads.body': 'Algo que você escreveu e talvez queira retomar.',
  'echoes.empty.letter.title': 'A carta da semana',
  'echoes.empty.letter.body': 'Uma carta que reúne suas entradas da semana.',
  'echoes.talked.title': 'Sobre o que você escreve',
  'echoes.talked.sub': 'Temas, pessoas e lugares das suas entradas. Toque em um para ver seus dias.',
  'echoes.talked.also': 'Pessoas e lugares',
  'echoes.talked.from-day': 'De ${weekday}, dia ${day}',
  'echoes.talked.first-hint': 'O que você conta vai ganhando lugar aqui.',
  'echoes.open.title': 'O que ficou em aberto',
  'echoes.open.sub': 'O que ficou pela metade, caso você queira voltar.',
  'echoes.open.take': 'Continuar escrevendo',
  'echoes.open.drop': 'Deixar pra lá',
  'echoes.open.dropped': 'Você deixou pra lá: ${label}',
  'echoes.open.undo': 'Desfazer',
  'echoes.open.undo.a11y': 'Trazer de volta ${label}',
  'echoes.noticed.title': 'O que o Tides percebeu',
  'echoes.noticed.sub': 'O ${appName} observa seus dias e conta o que percebe. Você decide se faz sentido.',
  'echoes.noticed.switch-on': 'Ativar',
  'echoes.noticed.ask': 'Você se reconhece?',
  'echoes.letter.title': 'A carta da semana',
  'echoes.letter.eyebrow': 'A carta da semana · ${range}',
  'echoes.letter.sub': 'Sua semana numa só leitura.',
  'echoes.letter.read': 'Ler a carta',
  'echoes.repeats.title': 'Padrões no seu humor',
  'echoes.repeats.sub': 'Como as palavras de humor que você escolhe tendem a variar em dias diferentes.',
  'echoes.repeats.caption': 'Cada ponto é um dos seus dias, de ${from} a ${to}.',
  'echoes.astro.title': 'Leituras do céu',
  'echoes.astro.body':
    'Se você se interessa por astrologia, seus dados de nascimento permitem criar leituras do céu com base no seu mapa natal.',
  'echoes.astro.add': 'Adicionar meus dados',
  'echoes.astro.not-now': 'Pular',
  'echoes.astro.eyebrow': 'Se você quiser',
  'sky.today.title': 'Hoje no seu céu',
  'you.natal.chapter.sun.eyebrow': 'Seu Sol',
  'you.natal.chapter.moon.eyebrow': 'Sua Lua',
  'you.natal.chapter.rising.eyebrow': 'Seu ascendente',
  'you.natal.chapter.open': 'Continuar lendo',
  'you.natal.chapter.close': 'Mostrar menos',
  'you.natal.section.big3': 'Sol, Lua e ascendente',
  'you.birth.astrology.state.on': 'Ligada',
  'you.birth.astrology.state.off': 'Desligada',
  'echoes.sky.title': 'Seu céu',
  'echoes.sky.sub': 'Uma leitura do céu para sua semana, com base no seu mapa natal.',
  'echoes.loading': 'Reunindo o que volta…',
  'echoes.empty': 'Suas entradas se conectam aqui.',
  'echoes.empty.readings-settings': 'Ajustes das leituras',
  'echoes.empty.readings-off': 'As leituras estão desativadas.',
  'echoes.empty.noticed.body': 'Se você ativar, observações sobre como seus dias mudam com o tempo.',
  'echoes.error': 'Não foi possível mostrar agora.',
  'echoes.retry': 'Tentar de novo',
  'echoes.sky.horoscope': 'A leitura do céu desta semana',
  'echoes.sky.cold': 'Você pode abrir quando quiser.',
  'sky.page.title': 'O céu',
  'sky.page.sub': 'Seu mapa, sob o céu de hoje.',
  'sky.page.back.a11y': 'Voltar a Ecos',
  'sky.horoscope.read': 'Ler a leitura do céu',
  'you.birth.not-added': 'Ainda sem dados',
  'you.birth.astrology.prompt':
    'Seu mapa natal é usado nas leituras do céu em Ecos e tem um lugar na sua página Você.',
  'voice.mode.a11y': 'Como adicionar palavras',
  'voice.mode.write': 'Escrever',
  'voice.mode.speak': 'Falar',
  'voice.idle': 'Toque para falar',
  'voice.asking': 'Preparando o microfone…',
  'voice.listening': 'Ouvindo… toque para parar',
  'voice.writing': 'Passando para texto…',
  'voice.writing.slow': 'Ainda passando para texto…',
  'voice.done': 'Texto adicionado ao registro.',
  'voice.done.hint': 'Toque no texto para editar ou no orbe para falar de novo.',
  'voice.cap.hint': 'Limite da gravação. Toque para continuar falando.',
  'voice.overflow': 'Nem todo o texto coube na página.',
  'voice.where.cloud': 'A OpenAI transcreve. O Tides não guarda a gravação em seus servidores.',
  'voice.denied.title': 'O microfone está desativado para o Tides.',
  'voice.denied.body': 'Você pode ativá-lo nos Ajustes. O que você escreveu continua aqui.',
  'voice.action.settings': 'Abrir Ajustes',
  'voice.action.write': 'Escrever',
  'voice.error.cloud': 'Não deu para transcrever. Tente de novo.',
  'voice.error.final': 'Não deu para transcrever. Fale ou escreva.',
  'voice.error.daily': 'Você pode escrever ou voltar a usar a voz amanhã.',
  'voice.error.retry': 'Tentar de novo',
  'voice.offline': 'A voz precisa de conexão. Você pode escrever.',
  'voice.orb.start': 'Começar a falar',
  'voice.orb.stop': 'Parar',
}
