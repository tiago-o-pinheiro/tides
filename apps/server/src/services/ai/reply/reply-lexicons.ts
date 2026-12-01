import type { SupportedLocale } from '@tides/translations'

export type ReplyLexicon = {
  hedgeHypothetical: readonly string[]
  decisionPlan: readonly string[]
  benefitPurpose: readonly string[]
  statedDecision: readonly string[]
  invitation: readonly string[]
  bannedOpenings: readonly string[]
  contrastOpeners: readonly string[]
  saidPhrases: readonly string[]
  situationOpenings: Readonly<Record<string, readonly string[]>>
  functionWords: ReadonlySet<string>
  linkingWords: ReadonlySet<string>
  inflections: readonly (readonly string[])[]
  verbEndings: readonly string[]
}

const formsOf = (stems: readonly string[], endings: string): string[] =>
  stems.flatMap((stem) => endings.split(' ').map((ending) => `${stem}${ending}`))

export const ENGLISH_INFINITIVE_GOVERNORS: ReadonlySet<string> = new Set(
  'like liked likes would want wanted wants need needed needs have has had going used try tried dare dared able ready about ought'.split(' '),
)

export const SPANISH_PART_FORMS: ReadonlySet<string> = new Set('forma forman formo formado formaba formaban'.split(' '))

const SPANISH_AUXILIARIES = [
  ...formsOf(['tuv', 'pud', 'quis', 'hub', 'estuv'], 'e iste o imos isteis ieron'),
  ...formsOf(['tuv', 'pud', 'quis', 'hic', 'hub', 'estuv'], 'iera ieras ieramos ierais ieran iese ieses iesemos ieseis iesen iere ieres ieremos iereis ieren'),
  ...formsOf(['tendr', 'har', 'ir', 'podr', 'querr', 'deber'], 'e as a emos eis an ia ias iamos iais ian'),
  ...formsOf(['ten', 'hac', 'pod', 'quer', 'deb'], 'ia ias iamos iais ian'),
  ...formsOf(['teng', 'hag'], 'a as amos ais an'),
  ...formsOf(['pued', 'quier'], 'a as an'),
  ...formsOf(['pod', 'quer'], 'amos ais'),
  ...formsOf(['deb'], 'o es e emos eis en i iste io imos isteis ieron a as amos ais an iera ieras ieramos ierais ieran iese ieses iesemos ieseis iesen iere ieres ieremos iereis ieren ed iendo ido ida idos idas'),
  ...('tener tengo tienes tiene tenemos teneis tienen ten tened teniendo tenido tenida tenidos tenidas '
    + 'hacer hago haces hace hacemos haceis hacen hice hiciste hizo hicimos hicisteis hicieron haz haced haciendo hecho hecha hechos hechas '
    + 'poder puedo puedes puede podemos podeis pueden poded pudiendo podido '
    + 'querer quiero quieres quiere queremos quereis quieren quered queriendo querido querida queridos queridas '
    + 'deber ir voy vas va vamos vais van iba ibas ibamos ibais iban ire iras ira iremos ireis iran iria irias iriamos iriais irian vaya vayas vayamos vayais vayan ve id yendo ido '
    + 'fuere fueres fueremos fuereis fueren sed estad habed habido habida habidos habidas').split(' '),
]

const PORTUGUESE_AUXILIARIES = [
  ...formsOf(['tiv', 'estiv', 'fiz', 'pud', 'quis'], 'era eras eramos ereis eram esse esses essemos esseis essem er eres ermos erdes erem'),
  ...formsOf(['ter', 'far', 'poder', 'querer', 'dever', 'ir'], 'ei as a emos eis ao ia ias iamos ieis iam'),
  ...formsOf(['fac', 'poss', 'queir'], 'a as amos ais am'),
  ...formsOf(['faz', 'pod', 'quer'], 'ia ias iamos ieis iam'),
  ...formsOf(['dev'], 'er o es e emos eis em i este eu estes eram ia ias iamos ieis iam a as amos ais am era eras eramos ereis esse esses essemos esseis essem eres ermos erdes erem endo ido ida idos idas'),
  ...formsOf(['ser', 'estar', 'ter', 'ir', 'fazer', 'poder', 'querer'], 'es mos des em'),
  ...('faco fazes faz fazemos fazeis fazem fiz fizeste fez fizemos fizestes fizeram faze fazei fazendo feito feita feitos feitas '
    + 'posso podes pode podemos podeis podem pude pudeste pudemos pudestes puderam podendo podido '
    + 'quero queres quer queremos quereis querem quis quiseste quisemos quisestes quiseram quere querei querendo querido querida queridos queridas '
    + 'vais ides ia ias iamos ieis iam ide indo ido fora foras foramos foreis fossem ser estar ter ir fazer poder querer '
    + 'estai sede tende tido tida tidos tidas').split(' '),
]

const VERB_ENDINGS = {
  es: ('ariamos eriamos iriamos abamos ibamos asteis isteis ieramos iesemos ierais ieseis ieron ando iendo ados adas idos idas '
    + 'amos emos imos aron aban abas aba aste aron ara aras aran ase ases asen are ares aren iera ieras ieran iese ieses iesen iere ieres ieren '
    + 'arias erias irias aria eria iria areis ereis ireis aran eran iran are ere ire ais eis es as an en ia ias ian ar er ir ad ed id ado ada ido ida o a e i').split(' '),
  'pt-br': ('ariamos eriamos iriamos asseis esseis isseis assemos essemos issemos avamos iamos ieis '
    + 'ando endo indo ados adas idos idas amos emos imos ais eis is aram eram iram avam ava avas aveis '
    + 'aste asteis este estes iste istes ou eu iu ara aras aramos areis arao era eras eramos ereis erao ira iras iramos ireis irao '
    + 'asse asses assem esse esses essem isse isses issem armos ermos irmos ardes erdes irdes arem erem irem '
    + 'aria arias ariam eria erias eriam iria irias iriam arei erei irei ia ias iam ar er ir ado ada ido ida ei o a e i as es am em').split(' '),
  en: ['ing', 'ied', 'ies', 'ed', 'es', 's'],
} as const

export const REPLY_LEXICONS: Record<SupportedLocale, ReplyLexicon> = {
  es: {
    functionWords: new Set([...SPANISH_AUXILIARIES, ...('a al ante bajo cabe con contra de del desde durante en entre hacia hasta mediante para por segun sin sobre tras '
      + 'el la los las un una unos unas lo yo tu usted ustedes vos vosotros vosotras nosotros nosotras el ella ellos ellas '
      + 'me te se nos os le les mi mis tu tus su sus nuestro nuestra nuestros nuestras vuestro vuestra vuestros vuestras '
      + 'mio mia mios mias tuyo tuya tuyos tuyas suyo suya suyos suyas ti si consigo conmigo contigo esto eso aquello este esta estos estas ese esa esos esas aquel aquella aquellos aquellas '
      + 'que quien quienes cual cuales cuyo cuya cuyos cuyas donde cuando como cuanto cuanta cuantos cuantas '
      + 'y e ni o u pero mas sino aunque porque pues si mientras no tampoco nunca jamas siquiera nada algo todo toda todos todas algun ningun '
      + 'antes despues acerca alrededor detras delante dentro fuera encima debajo junto respecto pese salvo excepto '
      + 'he has ha hemos habeis han habia habias habiamos habiais habian hubo hube hubiste hubimos hubieron '
      + 'habre habras habra habremos habreis habran habria habrias habriamos habriais habrian haya hayas hayamos hayais hayan hubiera hubieras hubieramos hubierais hubieran hubiese hubieses hubiesemos hubieseis hubiesen haber habiendo habido hay '
      + 'soy eres es somos sois son era eras eramos erais eran fui fuiste fue fuimos fuisteis fueron sere seras sera seremos sereis seran seria serias seriamos seriais serian sea seas seamos seais sean fuera fueras fueramos fuerais fueran fuese fueses fuesemos fueseis fuesen ser siendo sido '
      + 'estoy estas esta estamos estais estan estaba estabas estabamos estabais estaban estuve estuviste estuvo estuvimos estuvisteis estuvieron estare estaras estara estaremos estareis estaran estaria estarias estariamos estariais estarian este estes estemos esteis esten estuviera estuvieras estuvieramos estuvierais estuvieran estar estando estado mucho mucha muchos muchas poco poca pocos pocas bastante bastantes demasiado demasiada demasiados demasiadas alguno alguna algunos algunas ninguno ninguna ningunos ningunas alguien nadie cualquier cualquiera cualesquiera ambos ambas cada otro otra otros otras tal tales tanto tanta tantos tantas mas menos muy tan cuando mientras adonde dondequiera').split(' ')]),
    linkingWords: new Set('asi ya todavia aun sigue quiza quizas tambien solo ahora hoy ademas tampoco incluso parte entonces luego pues igual'.split(' ')),
    verbEndings: VERB_ENDINGS.es,
    inflections: [
      ['encuentro', 'encuentras', 'encuentra', 'encuentran', 'encontrar', 'encontrado'],
      ['se', 'sabes', 'sabe', 'sabemos', 'saben', 'saber'],
      ['dije', 'dijiste', 'dijo', 'dicho', 'decir', 'decirle'],
      ['vender', 'vendo', 'vende', 'venden', 'venda', 'vendas', 'vendio', 'vendida', 'vendido', 'venta', 'ventas'],
      ['siento', 'sientes', 'siente', 'sentimos', 'sienten', 'sentir', 'sentido', 'sentia'],
      ['vi', 'viste', 'vio', 'visto', 'ver'],
      ['devuelvo', 'devuelves', 'devuelve', 'devuelven', 'devuelto', 'devuelta', 'devolver', 'devolverla', 'devolverlo', 'devolverle', 'devolvi'],
      ['riego', 'riegas', 'riega', 'riegan', 'regar', 'regarlo', 'regarla', 'regado'],
      ['cuento', 'cuentas', 'cuenta', 'cuentan', 'conte', 'contaste', 'conto', 'contado', 'contar', 'contarle', 'contarlo'],
    ],
    hedgeHypothetical: [
      'creo que',
      'quiza',
      'quizas',
      'tal vez',
      'si me atrevo',
      'si pudiera',
      'me habria gustado',
      'habria dicho',
    ],
    decisionPlan: ['has decidido', 'decidiste', 'has elegido', 'has optado por', 'planeas', 'tu plan es'],
    benefitPurpose: [
      'puede ayudarte',
      'te ayudara',
      'te permitira',
      'para aclarar',
      'para prepararte',
      'para entender',
    ],
    statedDecision: ['decidi', 'he decidido'],
    invitation: ['cuentame', 'dime', 'me cuentas', 'cuentamelo'],
    bannedOpenings: ['dices', 'has dicho', 'has escrito', 'hablas de', 'mencionas', 'mencionaste', 'a veces', 'un dia'],
    contrastOpeners: ['no es que', 'no que', 'en vez de', 'en lugar de'],
    saidPhrases: ['dijiste', 'dijo', 'contaste'],
    situationOpenings: { dijiste: ['dije'], 'has dicho': ['he dicho'] },
  },
  'pt-br': {
    functionWords: new Set([...PORTUGUESE_AUXILIARIES, ...('a as o os um uma uns umas ao aos aonde com contra de da das do dos desde durante em entre na nas no nos para pela pelas pelo pelos por pra pro pros pras sem sob sobre tras ate perante '
      + 'eu voce voces tu ele ela eles elas nos vos me te se lhe lhes mim ti si comigo contigo consigo meu minha meus minhas teu tua teus tuas seu sua seus suas nosso nossa nossos nossas vosso vossa vossos vossas '
      + 'dele dela deles delas nele nela neles nelas nisso '
      + 'este esta estes estas esse essa esses essas isto isso aquele aquela aqueles aquelas aquilo que quem qual quais cujo cuja cujos cujas onde quando como quanto quanta quantos quantas '
      + 'e nem ou mas porem senao porque pois embora enquanto se nao tampouco nunca jamais sequer nada algo tudo todo toda todos todas disso disto daquilo neste nesse naquele nesta nessa naquela '
      + 'antes depois apos atraves diante dentre junto '
      + 'tenho tem tens temos tendes tem tinha tinhas tinhamos tinheis tinham tive tiveste teve tivemos tivestes tiveram terei teras tera teremos tereis terao teria terias teriamos terieis teriam tenha tenhas tenhamos tenhais tenham tivesse tivesses tivessemos tivesseis tivessem tiver tiveres tivermos tiverdes tiverem ter tendo tido '
      + 'sou es e somos sois sao era eras eramos ereis eram fui foste foi fomos fostes foram serei seras sera seremos sereis serao seria serias seriamos serieis seriam seja sejas sejamos sejais sejam fosse fosses fossemos fosseis fossem for fores formos fordes forem ser sendo sido '
      + 'estou estas esta estamos estais estao estava estavas estavamos estaveis estavam estive estiveste esteve estivemos estivestes estiveram estarei estaras estara estaremos estareis estarao estaria estarias estariamos estarieis estariam esteja estejas estejamos estejais estejam estivesse estivesses estivessemos estivesseis estivessem estiver estiveres estivermos estiverdes estiverem estar estando estado '
      + 'hei has ha havemos haveis hao havia havias haviamos havieis haviam haver havendo havido vou vai vamos vao va vas vamos vades vao iria irias iriamos iriam ir indo ido muito muita muitos muitas pouco pouca poucos poucas bastante bastantes demais algum alguma alguns algumas nenhum nenhuma nenhuns nenhumas alguem ninguem qualquer quaisquer ambos ambas cada outro outra outros outras tal tais tanto tanta tantos tantas mais menos tao aquele deste desta destes destas desse dessa desses dessas daquele daquela daqueles daquelas consigo conosco convosco num numa nuns numas').split(' ')]),
    linkingWords: new Set('assim ja ainda talvez tambem so agora hoje alem tampouco inclusive parte mesmo sim entao logo'.split(' ')),
    verbEndings: VERB_ENDINGS['pt-br'],
    inflections: [
      ['vender', 'vendo', 'vende', 'vendem', 'venda', 'vendeu', 'vendida', 'vendido'],
      ['sinto', 'sente', 'sentes', 'sentimos', 'sentem', 'sentir', 'sentido', 'sentia'],
      ['sei', 'sabe', 'sabem', 'saber'],
      ['disse', 'dito', 'dizer', 'diz', 'falei', 'falou', 'falar', 'fala'],
      ['vi', 'viu', 'visto', 'ver'],
      ['sai', 'saio', 'saiu', 'sair', 'saia', 'saimos', 'saem'],
      ['escrevi', 'escreve', 'escreveu', 'escrever', 'escrevo', 'escreva', 'escrito', 'escrita'],
    ],
    hedgeHypothetical: [
      'acho que',
      'talvez',
      'quem sabe',
      'se eu conseguir',
      'se eu tiver coragem',
      'gostaria de ter dito',
      'teria gostado',
      'teria dito',
    ],
    decisionPlan: ['voce decidiu', 'decidiu que', 'voce escolheu', 'voce optou por', 'voce planeja', 'seu plano e'],
    benefitPurpose: [
      'isso pode ajudar',
      'pode te ajudar',
      'vai te ajudar',
      'para esclarecer',
      'para se preparar',
      'para entender',
    ],
    statedDecision: ['decidi', 'resolvi'],
    invitation: ['me conta', 'conte me', 'me fala', 'me diz'],
    bannedOpenings: [
      'voce disse',
      'voce escreveu',
      'voce mencionou',
      'voce fala de',
      'voce contou',
      'as vezes',
      'um dia',
    ],
    contrastOpeners: ['nao e que', 'nao que', 'nao exatamente', 'em vez de', 'ao inves de'],
    saidPhrases: ['disse', 'falou', 'contou'],
    situationOpenings: { 'voce falou': ['falei', 'disse'], 'voce disse': ['disse', 'falei'] },
  },
  en: {
    functionWords: new Set(('a an the about above across after against along among around as at before behind below beneath beside between beyond by despite down during except for from in inside into near of off on onto out outside over past since through throughout till to toward towards under underneath until up upon via with within without '
      + 'i you he she it we they me him her us them my your his its our their mine yours hers ours theirs myself yourself yourselves himself herself itself ourselves themselves '
      + 'this that these those who whom whose which what where when how whether and but or nor yet so if because although though while than '
      + 'no not never neither either nothing something everything all both each every any some such there '
      + "am is are was were be been being have has had having do does did done doing will would shall should can could may might must "
      + "i'm you're he's she's it's we're they're i've you've we've they've i'll you'll he'll she'll it'll we'll they'll i'd you'd he'd she'd it'd we'd they'd "
      + "isn't aren't wasn't weren't haven't hasn't hadn't don't doesn't didn't won't wouldn't shouldn't can't couldn't mustn't cannot shan't mightn't needn't ought oughtn't "
      + "would've could've should've might've must've there's there're there'd there'll that's that'll that'd who's who'll who'd what's what'll what'd which's which'll which'd "
      + "much many more most few fewer less least little enough several another other others none nobody anybody somebody everybody anyone someone everyone anything whichever whatever whoever whenever wherever however once unless since through per either elsewhere").split(' ')),
    linkingWords: new Set('still maybe perhaps already also only now today too besides either even part then yet instead'.split(' ')),
    verbEndings: VERB_ENDINGS.en,
    inflections: [
      ['sell', 'sells', 'selling', 'sold', 'sale', 'sales'],
      ['get', 'gets', 'getting', 'got'],
      ['say', 'says', 'said', 'saying'],
      ['tell', 'tells', 'told', 'telling'],
      ['know', 'knows', 'knew', 'known', 'knowing'],
      ['find', 'finds', 'found', 'finding'],
      ['see', 'sees', 'saw', 'seen', 'seeing'],
      ['bring', 'brings', 'brought', 'bringing'],
      ['go', 'goes', 'went', 'gone', 'going'],
      ['take', 'takes', 'took', 'taken', 'taking'],
      ['give', 'gives', 'gave', 'given', 'giving'],
      ['write', 'writes', 'wrote', 'written', 'writing'],
      ['speak', 'speaks', 'spoke', 'spoken', 'speaking'],
      ['leave', 'leaves', 'left', 'leaving'],
      ['think', 'thinks', 'thought', 'thinking'],
      ['feel', 'feels', 'felt', 'feeling'],
      ['make', 'makes', 'made', 'making'],
      ['sell', 'sells', 'sold', 'selling'],
      ['lose', 'loses', 'lost', 'losing'],
      ['buy', 'buys', 'bought', 'buying'],
      ['sleep', 'sleeps', 'slept', 'sleeping'],
    ],
    hedgeHypothetical: [
      "i think i'll",
      'i think i will',
      'maybe',
      'might',
      'if i dare',
      'if i can',
      'would have liked',
      'would have said',
      'would have told',
    ],
    decisionPlan: ['you decided', "you've decided", 'you have decided', 'you chose', 'you plan to', 'your plan is'],
    benefitPurpose: [
      'will help you',
      'can help you',
      'could help you',
      'will let you',
      'so you can',
      'in order to',
    ],
    statedDecision: ['i decided', "i've decided", 'i have decided'],
    invitation: ['tell me', 'let me know', 'say more'],
    bannedOpenings: [
      'you said',
      'you say',
      'you wrote',
      'you shared',
      'you mentioned',
      'you talk about',
      'sometimes',
      'a day',
    ],
    contrastOpeners: ["it's not that", 'it is not that', 'not that', 'rather than', 'instead of'],
    saidPhrases: ['told', 'said'],
    situationOpenings: { 'you said': ['i said'] },
  },
}

export const NEGATION_WORDS: ReadonlySet<string> = new Set([
  'no', 'nao', 'not', 'never', 'nunca', 'jamas', "didn't", "don't", "haven't", "hadn't", "couldn't", "wasn't",
])

export const QUARREL_WORDS: readonly string[] = [
  'discusion', 'discutir', 'discutimos', 'pelea', 'pelear',
  'discussao', 'briga', 'brigar',
  'argument', 'argue', 'argued', 'fight', 'row',
]
