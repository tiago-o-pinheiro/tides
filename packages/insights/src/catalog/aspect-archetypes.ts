import type { AspectArchetypeBody } from '../types'

const SUN_MERCURY_AXIS_APPLYING_EN =
  "The Sun is nearing a strong angle with your Mercury this week. There may be more overlap or contrast between how you present yourself and what you say. You may speak more plainly than intended. What's been waiting to be said this week?"

const SUN_MERCURY_AXIS_SEPARATING_EN =
  "The strong angle between the Sun and your Mercury has passed. You may still notice overlap or contrast between how you present yourself and what you say. You may notice where your words and your public self differed. What did you finally let yourself say this week?"

const SUN_MERCURY_TENSION_APPLYING_EN =
  "The Sun is approaching a tense angle with your Mercury this week. It may be harder to balance how you present yourself and what you say. Your words may not come as easily as usual. What have you found harder to put into words this week?"

const SUN_MERCURY_TENSION_SEPARATING_EN =
  "The tense angle between the Sun and your Mercury has passed. Any strain between how you present yourself and what you say may be easing. You may now find words for a recent mismatch. What feels clearer to you now than it did a few days ago?"

const SUN_MERCURY_FLOW_APPLYING_EN =
  "The Sun is approaching an easy angle with your Mercury this week. How you present yourself and what you say may work together more easily. Your thoughts may be easier to express openly. What have you found easy to say lately that usually takes more effort?"

const SUN_MERCURY_FLOW_SEPARATING_EN =
  "The easy angle between the Sun and your Mercury has passed. You may still notice that how you present yourself and what you say worked together. A recent conversation may still feel useful. What sentence from the last few days do you want to keep close?"

const SUN_MERCURY_AXIS_APPLYING_ES =
  'El Sol se acerca a un encuentro o una oposición con tu Mercurio. Puede que tu forma de mostrarte y lo que piensas o dices coincidan o contrasten más de lo habitual durante esta semana. ¿Hay algo que te gustaría decir esta semana?'

const SUN_MERCURY_AXIS_SEPARATING_ES =
  'El encuentro o la oposición entre el Sol y tu Mercurio ya pasó. Puede que aún notes cómo tu forma de mostrarte y lo que piensas o dices coincidieron o contrastaron esta semana. ¿Has podido decir algo que llevabas tiempo pensando?'

const SUN_MERCURY_TENSION_APPLYING_ES =
  'El Sol se acerca a una cuadratura con tu Mercurio. Puede que tu forma de mostrarte y lo que piensas o dices entren en tensión esta semana. ¿Qué te ha costado más poner en palabras esta semana?'

const SUN_MERCURY_TENSION_SEPARATING_ES =
  'La cuadratura entre el Sol y tu Mercurio ya pasó. Puede que la tensión entre cómo te muestras y lo que piensas o dices empiece a bajar esta semana. ¿Qué ves más claro ahora que hace unos días?'

const SUN_MERCURY_FLOW_APPLYING_ES =
  'El Sol se acerca a un ángulo fácil con tu Mercurio. Puede que tu forma de mostrarte y lo que piensas o dices se combinen con más facilidad esta semana. ¿Qué te ha resultado fácil decir últimamente, de eso que normalmente cuesta más?'

const SUN_MERCURY_FLOW_SEPARATING_ES =
  'El ángulo fácil entre el Sol y tu Mercurio ya pasó. Quizá te resulte más fácil combinar cómo te muestras y lo que piensas o dices esta semana. ¿Con qué frase de estos días te gustaría quedarte?'

const SUN_MERCURY_AXIS_APPLYING_CA =
  'L’ambient d’aquests dies porta el Sol entrant en contacte amb el teu Mercuri aquesta setmana — com et mostres i les paraules, la teva manera de pensar, potser s’estan trobant, o fent-se front, més del que és habitual. Potser et sents dir alguna cosa més clara del que pretenies. Es pot sentir com si la teva pròpia veu atrapés per fi el que ja estàs vivint. Què ha estat esperant per dir-se aquesta setmana?'

const SUN_MERCURY_AXIS_SEPARATING_CA =
  'L’ambient d’aquests dies encara porta el creuament del Sol amb el teu Mercuri de fa uns dies — com et mostres i les paraules, la teva manera de pensar, es van trobar o es van fer front llavors, i potser encara s’està assentant una mica d’això. Potser encara ressona en tu un eco d’alguna cosa que vas dir. Potser era una cosa que feia temps que volies deixar anar. Què et vas permetre dir per fi aquesta setmana?'

const SUN_MERCURY_TENSION_APPLYING_CA =
  'El cel diu que com et mostres i les paraules, la teva manera de pensar, potser estan estirant cadascun cap al seu costat aquesta setmana — el Sol s’acosta a una quadratura amb el teu Mercuri. Potser vols dir una cosa mentre el dia et demana una altra. De vegades la frase surt una mica torta abans de trobar la seva forma. Què t’ha costat més de posar en paraules aquesta setmana?'

const SUN_MERCURY_TENSION_SEPARATING_CA =
  'El silenci d’aquests dies sembla guardar el que queda d’una quadratura entre el Sol i el teu Mercuri — com et mostres i les paraules, la teva manera de pensar, estiraven cadascun cap al seu costat fa uns dies, i això es va afluixant ara. Potser encara sents un rastre d’aquest desajust, tot i que res no t’hi obligui ja. La frase justa potser arriba tard, però arriba certa. Què veus més clar ara que fa uns dies?'

const SUN_MERCURY_FLOW_APPLYING_CA =
  'Alguna cosa en l’aire d’avui apunta a una calma entre el Sol i el teu Mercuri aquesta setmana — com et mostres i les paraules, la teva manera de pensar, s’apropen cada cop més, tot i que aquesta calma encara no hagi acabat d’arribar. Potser notes menys distància entre el que penses i el que dius. Les converses potser flueixen amb menys voltes de les habituals. Què t’ha sortit fàcil de dir darrerament, d’allò que normalment costa més?'

const SUN_MERCURY_FLOW_SEPARATING_CA =
  'Alguna cosa en l’aire d’aquests últims dies apuntava a una calma entre el Sol i el teu Mercuri — com et mostres i les paraules, la teva manera de pensar, es van apropar durant un temps, tot i que aquesta calma ja s’estigui allunyant. Potser alguna cosa que vas dir sense esforç aquests últims dies continua sent veritat, en veu baixa. Amb quina frase d’aquests dies et voldries quedar?'

const SUN_MERCURY_AXIS_APPLYING_PT_BR =
  "O Sol se aproxima de um aspecto com seu Mercúrio. Talvez você perceba com mais clareza a relação entre sua forma de se mostrar e o que você diz. Nesta semana, o que você diz combina com a forma como se apresenta?"

const SUN_MERCURY_AXIS_SEPARATING_PT_BR =
  "O aspecto entre o Sol e seu Mercúrio já passou. Talvez você ainda perceba a relação entre sua forma de se mostrar e o que você diz. Nos últimos dias, você notou alguma diferença entre o que disse e o que mostrou?"

const SUN_MERCURY_TENSION_APPLYING_PT_BR =
  "O Sol se aproxima de uma quadratura com seu Mercúrio. Talvez seja mais difícil conciliar sua forma de se mostrar e o que você diz nesta semana. Há algo que você pensa, mas tem dificuldade de dizer do seu jeito?"

const SUN_MERCURY_TENSION_SEPARATING_PT_BR =
  "A quadratura entre o Sol e seu Mercúrio já passou. Talvez a tensão entre sua forma de se mostrar e o que você diz comece a diminuir nesta semana. Ficou mais fácil explicar algo que antes causava tensão?"

const SUN_MERCURY_FLOW_APPLYING_PT_BR =
  "O Sol se aproxima de um ângulo harmonioso com seu Mercúrio. Talvez seja mais fácil conciliar sua forma de se mostrar e o que você diz nesta semana. Há algo que talvez seja mais fácil de explicar nesta semana?"

const SUN_MERCURY_FLOW_SEPARATING_PT_BR =
  "O ângulo harmonioso entre o Sol e seu Mercúrio já passou. Talvez você ainda perceba mais facilidade entre sua forma de se mostrar e o que você diz nesta semana. Houve uma conversa em que conseguiu se expressar com mais facilidade?"

const SUN_VENUS_TENSION_APPLYING_EN =
  "The Sun is approaching a tense angle with your Venus this week. It may be harder to balance how you present yourself and what you enjoy. You may notice a gap between what is offered and what you like. Has anything felt harder to enjoy than usual these days?"

const SUN_VENUS_TENSION_SEPARATING_EN =
  "The tense angle between the Sun and your Venus has passed. Any strain between how you present yourself and what you enjoy may be easing. You may better understand why something felt less enjoyable. Has this difference left anything clearer about your own taste?"

const SUN_VENUS_TENSION_APPLYING_ES =
  'El Sol se acerca a una cuadratura con tu Venus. Puede que tu forma de mostrarte y lo que disfrutas entren en tensión esta semana. ¿Ha habido algo que te haya costado disfrutar más de lo normal estos días?'

const SUN_VENUS_TENSION_SEPARATING_ES =
  'La cuadratura entre el Sol y tu Venus ya pasó. Puede que la tensión entre cómo te muestras y lo que disfrutas empiece a bajar esta semana. ¿Esa diferencia te ha dejado algo más claro sobre tu propio gusto?'

const SUN_VENUS_TENSION_APPLYING_CA =
  'El cel diu que com et mostres i el que gaudeixes, el que valores, potser estan estirant cadascun cap al seu costat aquests dies — el Sol s’acosta a una quadratura amb la teva Venus. Potser el que aquests dies t’ofereixen i el que de debò t’agrada no acaben d’encaixar. És una mica com demanar el teu plat preferit i notar que aquesta nit sap diferent. Hi ha hagut alguna cosa que t’hagi costat gaudir més del que és normal aquests dies?'

const SUN_VENUS_TENSION_SEPARATING_CA =
  'El silenci d’aquests dies sembla guardar el que queda d’una quadratura entre el Sol i la teva Venus — com et mostres i el que gaudeixes, el que valores, estiraven cadascun cap al seu costat fa uns dies, i això es va afluixant ara. Potser notes com s’afluixa el desajust entre el que aquests dies oferien i el que de debò t’agrada. Alguna cosa que abans no acabaves de gaudir potser ara té més sentit. Aquesta diferència t’ha deixat alguna cosa més clara sobre el teu propi gust?'

const SUN_VENUS_TENSION_APPLYING_PT_BR =
  "O Sol se aproxima de uma quadratura com sua Vênus. Talvez seja mais difícil conciliar sua forma de se mostrar e o que você gosta nesta semana. Há algo de que você gosta, mas não se sente à vontade para mostrar?"

const SUN_VENUS_TENSION_SEPARATING_PT_BR =
  "A quadratura entre o Sol e sua Vênus já passou. Talvez a tensão entre sua forma de se mostrar e o que você gosta comece a diminuir nesta semana. Ficou mais claro o que você gosta de mostrar aos outros?"

const SUN_MARS_AXIS_APPLYING_EN =
  "The Sun is nearing a strong angle with your Mars this week. There may be more overlap or contrast between how you present yourself and your urge to act. You may feel ready to make a move. Is there something you feel ready to do this week?"

const SUN_MARS_AXIS_SEPARATING_EN =
  "The strong angle between the Sun and your Mars has passed. You may still notice overlap or contrast between how you present yourself and your urge to act. You may still feel the effect of a recent decision. Did you finally do anything this week that you'd been quietly ready to do for a while?"

const SUN_MARS_TENSION_APPLYING_EN =
  "The Sun is approaching a tense angle with your Mars this week. It may be harder to balance how you present yourself and your urge to act. You may want to act but feel held back. Where have you felt pulled to act and held back at once these days?"

const SUN_MARS_TENSION_SEPARATING_EN =
  "The tense angle between the Sun and your Mars has passed. Any strain between how you present yourself and your urge to act may be easing. You may feel less pressure to act. Has the pressure to act changed this week?"

const SUN_MARS_FLOW_APPLYING_EN =
  "The Sun is approaching an easy angle with your Mars this week. How you present yourself and your urge to act may work together more easily. It may be easier to follow through on an intention. Has something been easier to start than you expected?"

const SUN_MARS_FLOW_SEPARATING_EN =
  "The easy angle between the Sun and your Mars has passed. You may still notice that how you present yourself and your urge to act worked together. Something you started may continue with less effort. Did you do anything these past few days that didn't need talking yourself into?"

const SUN_MARS_AXIS_APPLYING_ES =
  'El Sol se acerca a un encuentro o una oposición con tu Marte. Puede que tu forma de mostrarte y tus ganas de actuar coincidan o contrasten más de lo habitual durante esta semana. ¿Hay algo que te apetezca empezar estos días?'

const SUN_MARS_AXIS_SEPARATING_ES =
  'El encuentro o la oposición entre el Sol y tu Marte ya pasó. Puede que aún notes cómo tu forma de mostrarte y tus ganas de actuar coincidieron o contrastaron esta semana. ¿Has hecho esta semana algo que llevabas tiempo pensando hacer?'

const SUN_MARS_TENSION_APPLYING_ES =
  'El Sol se acerca a una cuadratura con tu Marte. Puede que tu forma de mostrarte y tus ganas de actuar entren en tensión esta semana. ¿Dónde has sentido estos días esas ganas de actuar chocando con las de frenar?'

const SUN_MARS_TENSION_SEPARATING_ES =
  'La cuadratura entre el Sol y tu Marte ya pasó. Puede que la tensión entre cómo te muestras y tus ganas de actuar empiece a bajar esta semana. ¿Has notado alguna nueva intención esta semana?'

const SUN_MARS_FLOW_APPLYING_ES =
  'El Sol se acerca a un ángulo fácil con tu Marte. Puede que tu forma de mostrarte y tus ganas de actuar se combinen con más facilidad esta semana. ¿Se ha puesto en marcha algo en ti con menos esfuerzo del que esperabas estos días?'

const SUN_MARS_FLOW_SEPARATING_ES =
  'El ángulo fácil entre el Sol y tu Marte ya pasó. Quizá te resulte más fácil combinar cómo te muestras y tus ganas de actuar esta semana. ¿Has hecho algo estos últimos días sin tener que convencerte primero?'

const SUN_MARS_AXIS_APPLYING_CA =
  'L’ambient d’aquests dies porta el Sol entrant en contacte amb el teu Mart aquesta setmana — com et mostres i el teu impuls, com empenys endavant, potser s’estan trobant, o fent-se front, més del que és habitual. Potser et sents amb més ganes d’actuar del que és habitual, una mica més ràpid per llançar-te. És una mica com un motor al ralentí, a punt per arrencar en el moment que ho decideixis. Hi ha alguna cosa que sentis gairebé a punt per posar-se en marxa aquests dies?'

const SUN_MARS_AXIS_SEPARATING_CA =
  'L’ambient d’aquests dies encara porta el creuament del Sol amb el teu Mart de fa uns dies — com et mostres i el teu impuls, com empenys endavant, es van trobar o es van fer front llavors, i potser encara s’està assentant una mica d’això. Potser encara sents el que s’ha posat en marxa en tu, avançant amb el seu propi impuls, ara més a poc a poc. És una mica com una roda que continua girant després de deixar de pedalar. Has fet per fi alguna cosa aquesta setmana que feia temps que tenies a punt?'

const SUN_MARS_TENSION_APPLYING_CA =
  'El cel diu que com et mostres i el teu impuls, com empenys endavant, potser estan estirant cadascun cap al seu costat aquests dies — el Sol s’acosta a una quadratura amb el teu Mart. Potser sents dues estirades alhora, amb ganes de moure’t cap a una banda mentre el dia et demana una altra. És una mica com trepitjar l’accelerador i el fre alhora. On has sentit aquests dies aquestes ganes d’actuar xocant amb les de frenar?'

const SUN_MARS_TENSION_SEPARATING_CA =
  'El silenci d’aquests dies sembla guardar el que queda d’una quadratura entre el Sol i el teu Mart — com et mostres i el teu impuls, com empenys endavant, estiraven cadascun cap al seu costat fa uns dies, i això es va afluixant ara. Potser encara sents un rastre d’aquesta fricció, tot i que res no t’hi obligui ja. És una mica com deixar que un nus s’afluixi sol, en comptes d’estirar-lo. Què s’ha mogut en tu aquesta setmana que encara no necessita convertir-se en un pla clar?'

const SUN_MARS_FLOW_APPLYING_CA =
  'Alguna cosa en l’aire d’avui apunta a una calma entre el Sol i el teu Mart aquesta setmana — com et mostres i el teu impuls, com empenys endavant, s’apropen cada cop més, tot i que aquesta calma encara no hagi acabat d’arribar. Potser sents menys fricció de l’habitual entre voler moure’t i moure’t de debò. És una mica com caminar costa avall en comptes de costa amunt. S’ha posat en marxa alguna cosa en tu amb menys esforç del que esperaves aquests dies?'

const SUN_MARS_FLOW_SEPARATING_CA =
  'Alguna cosa en l’aire d’aquests últims dies apuntava a una calma entre el Sol i el teu Mart — com et mostres i el teu impuls, com empenys endavant, es van apropar durant un temps, tot i que aquesta calma ja s’estigui allunyant. Potser encara sents el que es va posar en marxa llavors, avançant en veu baixa. És una mica com una ona que continua movent-se després de l’impuls que la va començar. Has fet alguna cosa aquests últims dies sense haver-te de convèncer primer?'

const SUN_MARS_AXIS_APPLYING_PT_BR =
  "O Sol se aproxima de um aspecto com seu Marte. Talvez você perceba com mais clareza a relação entre sua forma de se mostrar e sua vontade de agir. Sua vontade de agir combina com a forma como quer aparecer?"

const SUN_MARS_AXIS_SEPARATING_PT_BR =
  "O aspecto entre o Sol e seu Marte já passou. Talvez você ainda perceba a relação entre sua forma de se mostrar e sua vontade de agir. Houve alguma situação em que seu impulso e sua imagem se encontraram ou divergiram?"

const SUN_MARS_TENSION_APPLYING_PT_BR =
  "O Sol se aproxima de uma quadratura com seu Marte. Talvez seja mais difícil conciliar sua forma de se mostrar e sua vontade de agir nesta semana. Há alguma ação que você quer fazer, mas ainda não sabe como apresentar?"

const SUN_MARS_TENSION_SEPARATING_PT_BR =
  "A quadratura entre o Sol e seu Marte já passou. Talvez a tensão entre sua forma de se mostrar e sua vontade de agir comece a diminuir nesta semana. A tensão entre agir e se mostrar diminuiu em alguma situação?"

const SUN_MARS_FLOW_APPLYING_PT_BR =
  "O Sol se aproxima de um ângulo harmonioso com seu Marte. Talvez seja mais fácil conciliar sua forma de se mostrar e sua vontade de agir nesta semana. Há algo que você pode começar com mais confiança nesta semana?"

const SUN_MARS_FLOW_SEPARATING_PT_BR =
  "O ângulo harmonioso entre o Sol e seu Marte já passou. Talvez você ainda perceba mais facilidade entre sua forma de se mostrar e sua vontade de agir nesta semana. Você notou algum passo que ficou mais fácil de dar?"

const SUN_ASC_AXIS_APPLYING_EN =
  "The Sun is nearing a strong angle with your Ascendant this week. There may be more overlap or contrast between how you present yourself and the first impression you give. You may notice how people respond when you meet them. Has anyone responded to you differently than you expected this week?"

const SUN_ASC_AXIS_SEPARATING_EN =
  "The strong angle between the Sun and your Ascendant has passed. You may still notice overlap or contrast between how you present yourself and the first impression you give. A recent first impression may still be on your mind. Did someone respond to you differently than you expected when you met?"

const SUN_ASC_TENSION_APPLYING_EN =
  "The Sun is approaching a tense angle with your Ascendant this week. It may be harder to balance how you present yourself and the first impression you give. You may feel out of step with how others see you. Has it been harder to present yourself naturally this week?"

const SUN_ASC_TENSION_SEPARATING_EN =
  "The tense angle between the Sun and your Ascendant has passed. Any strain between how you present yourself and the first impression you give may be easing. You may understand a recent awkward encounter better. Do you understand what felt awkward about a recent meeting?"

const SUN_ASC_FLOW_APPLYING_EN =
  "The Sun is approaching an easy angle with your Ascendant this week. How you present yourself and the first impression you give may work together more easily. It may feel easier to present yourself naturally. Has it felt easier to be yourself when meeting people this week?"

const SUN_ASC_FLOW_SEPARATING_EN =
  "The easy angle between the Sun and your Ascendant has passed. You may still notice that how you present yourself and the first impression you give worked together. You may remember a recent meeting where you felt at ease. What helped you feel comfortable?"

const SUN_ASC_AXIS_APPLYING_ES =
  'El Sol se acerca a un encuentro o una oposición con tu Ascendente. Puede que tu forma de mostrarte y la primera impresión que das coincidan o contrasten más de lo habitual durante esta semana. ¿Has notado que tu forma de llegar, o quien te recibe, esté llamando más la atención últimamente?'

const SUN_ASC_AXIS_SEPARATING_ES =
  'El encuentro o la oposición entre el Sol y tu Ascendente ya pasó. Puede que aún notes cómo tu forma de mostrarte y la primera impresión que das coincidieron o contrastaron esta semana. ¿Has notado que alguien respondía a algo en tu llegada que tú no pretendías mostrar?'

const SUN_ASC_TENSION_APPLYING_ES =
  'El Sol se acerca a una cuadratura con tu Ascendente. Puede que tu forma de mostrarte y la primera impresión que das entren en tensión esta semana. ¿Te ha costado más de lo normal presentarte con naturalidad esta semana?'

const SUN_ASC_TENSION_SEPARATING_ES =
  'La cuadratura entre el Sol y tu Ascendente ya pasó. Puede que la tensión entre cómo te muestras y la primera impresión que das empiece a bajar esta semana. ¿Te ha dejado ese desajuste algo más claro sobre cómo te gusta que te reciban?'

const SUN_ASC_FLOW_APPLYING_ES =
  'El Sol se acerca a un ángulo fácil con tu Ascendente. Puede que tu forma de mostrarte y la primera impresión que das se combinen con más facilidad esta semana. ¿Te ha resultado tu llegada más sencilla de lo normal últimamente?'

const SUN_ASC_FLOW_SEPARATING_ES =
  'El ángulo fácil entre el Sol y tu Ascendente ya pasó. Quizá te resulte más fácil combinar cómo te muestras y la primera impresión que das esta semana. ¿Te ha resultado fácil presentarte en algún lugar últimamente?'

const SUN_ASC_AXIS_APPLYING_CA =
  'L’ambient d’aquests dies porta el Sol movent-se al llarg de la línia entre el teu Ascendent, la teva manera d’arribar, i qui et rep — el contacte allà pot estar més present del que és habitual aquesta setmana. Potser com et mostres porta més de l’ànim del dia del que és normal, o la gent et rep amb més presència de la que esperaves. És una mica com entrar ja vestit pel temps que fa fora. Has notat que la teva manera d’arribar, o qui et rep, crida més l’atenció darrerament?'

const SUN_ASC_AXIS_SEPARATING_CA =
  'L’ambient d’aquests dies encara porta el creuament del Sol amb aquella línia de fa uns dies — el teu Ascendent, la teva manera d’arribar, i qui et rep, es van trobar o es van fer front llavors, i potser encara s’està assentant una mica d’això. Potser encara notes una mica d’aquella atenció en com et mostres aquests dies. És una mica com una sala que encara guarda l’escalfor de qui hi acaba d’estar. Has notat que algú responia a alguna cosa de la teva arribada que tu no pretenies mostrar?'

const SUN_ASC_TENSION_APPLYING_CA =
  'El cel diu que com et mostres potser estira en contra del teu Ascendent, la teva manera d’arribar, aquesta setmana — el Sol s’acosta a un angle tens amb aquesta línia. Potser la teva manera habitual d’arribar no encaixa del tot amb el que demana el dia. És una mica com portar un abric que no va amb el temps que fa. T’ha costat més del normal fer aterrar la teva arribada aquesta setmana?'

const SUN_ASC_TENSION_SEPARATING_CA =
  'El silenci d’aquests dies sembla guardar el que queda d’un angle tens entre el Sol i el teu Ascendent, la teva manera d’arribar — com et mostres i aquesta línia estiraven cadascun cap al seu costat fa uns dies, i això es va afluixant ara. Potser ara veus amb més claredat què no encaixava en la teva manera d’arribar. És una mica com entendre, ja passat, per què una sala se sentia una mica estranya. T’ha deixat aquest desajust alguna cosa més clara sobre com t’agrada que et rebin?'

const SUN_ASC_FLOW_APPLYING_CA =
  'Alguna cosa en l’aire d’avui apunta a una calma entre el Sol i el teu Ascendent, la teva manera d’arribar, aquesta setmana — aquesta línia va cada cop més a l’una amb com et mostres, tot i que aquesta calma encara no hagi acabat d’arribar. Presentar-te et pot costar menys esforç de l’habitual. És una mica com baixar un pendent en lloc de pujar-lo. T’ha resultat la teva arribada més senzilla del normal darrerament?'

const SUN_ASC_FLOW_SEPARATING_CA =
  'Alguna cosa en l’aire d’aquests últims dies apuntava a una calma entre el Sol i el teu Ascendent, la teva manera d’arribar — aquesta línia i com et mostres es van apropar durant un temps, tot i que aquesta calma ja s’estigui allunyant. Potser alguna cosa del que et sortia sense esforç en arribar continua sent certa, en veu baixa. Has portat alguna cosa a un lloc darrerament sense haver-la preparat gens?'

const SUN_ASC_AXIS_APPLYING_PT_BR =
  "O Sol se aproxima de um aspecto com seu Ascendente. Talvez você perceba com mais clareza a relação entre sua forma de se mostrar e o jeito como chega aos lugares. O jeito como você chega combina com a forma como quer se mostrar?"

const SUN_ASC_AXIS_SEPARATING_PT_BR =
  "O aspecto entre o Sol e seu Ascendente já passou. Talvez você ainda perceba a relação entre sua forma de se mostrar e o jeito como chega aos lugares. Alguém percebeu você de um jeito diferente do que esperava?"

const SUN_ASC_TENSION_APPLYING_PT_BR =
  "O Sol se aproxima de uma quadratura com seu Ascendente. Talvez seja mais difícil conciliar sua forma de se mostrar e o jeito como chega aos lugares nesta semana. Há alguma situação em que sua primeira impressão não mostra bem quem você é?"

const SUN_ASC_TENSION_SEPARATING_PT_BR =
  "A quadratura entre o Sol e seu Ascendente já passou. Talvez a tensão entre sua forma de se mostrar e o jeito como chega aos lugares comece a diminuir nesta semana. Ficou mais fácil se apresentar do seu jeito?"

const SUN_ASC_FLOW_APPLYING_PT_BR =
  "O Sol se aproxima de um ângulo harmonioso com seu Ascendente. Talvez seja mais fácil conciliar sua forma de se mostrar e o jeito como chega aos lugares nesta semana. Em que lugar você se sente mais à vontade para chegar do seu jeito?"

const SUN_ASC_FLOW_SEPARATING_PT_BR =
  "O ângulo harmonioso entre o Sol e seu Ascendente já passou. Talvez você ainda perceba mais facilidade entre sua forma de se mostrar e o jeito como chega aos lugares nesta semana. Houve algum encontro em que você se apresentou com mais facilidade?"

const SUN_MC_AXIS_APPLYING_EN =
  "The Sun is nearing a strong angle with your Midheaven this week. There may be more overlap or contrast between how you present yourself and your work or public role. Your direction may draw more attention. Has anything about your direction, or what's grounding you, been getting more notice than usual lately?"

const SUN_MC_AXIS_SEPARATING_EN =
  "The strong angle between the Sun and your Midheaven has passed. You may still notice overlap or contrast between how you present yourself and your work or public role. You may still be thinking about how others saw your work. Has your direction become clearer in the last few days?"

const SUN_MC_TENSION_APPLYING_EN =
  "The Sun is approaching a tense angle with your Midheaven this week. It may be harder to balance how you present yourself and your work or public role. Your public role may not match what you want. Has your sense of direction felt harder to hold steady this week?"

const SUN_MC_TENSION_SEPARATING_EN =
  "The tense angle between the Sun and your Midheaven has passed. Any strain between how you present yourself and your work or public role may be easing. A recent mismatch at work may be easier to understand. Has anything become clearer about what you actually want your work to mean?"

const SUN_MC_FLOW_APPLYING_EN =
  "The Sun is approaching an easy angle with your Midheaven this week. How you present yourself and your work or public role may work together more easily. Your work may feel more in line with your goals. Has your work felt closer to what you want lately?"

const SUN_MC_FLOW_SEPARATING_EN =
  "The easy angle between the Sun and your Midheaven has passed. You may still notice that how you present yourself and your work or public role worked together. A recent choice at work may still feel right. Has your work, these last few days, felt any closer to what you actually want it to be?"

const SUN_MC_AXIS_APPLYING_ES =
  'El Sol se acerca a un encuentro o una oposición con tu Medio Cielo. Puede que tu forma de mostrarte y el rumbo de tu trabajo coincidan o contrasten más de lo habitual durante esta semana. ¿Has notado que tu rumbo, o lo que te sostiene, esté llamando más la atención últimamente?'

const SUN_MC_AXIS_SEPARATING_ES =
  'El encuentro o la oposición entre el Sol y tu Medio Cielo ya pasó. Puede que aún notes cómo tu forma de mostrarte y el rumbo de tu trabajo coincidieron o contrastaron esta semana. ¿Se ha aclarado algo de tu rumbo estos días, aunque no lo hayas dicho en voz alta?'

const SUN_MC_TENSION_APPLYING_ES =
  'El Sol se acerca a una cuadratura con tu Medio Cielo. Puede que tu forma de mostrarte y el rumbo de tu trabajo entren en tensión esta semana. ¿Te ha costado sostener tu rumbo con firmeza esta semana?'

const SUN_MC_TENSION_SEPARATING_ES =
  'La cuadratura entre el Sol y tu Medio Cielo ya pasó. Puede que la tensión entre cómo te muestras y el rumbo de tu trabajo empiece a bajar esta semana. ¿Se ha aclarado algo sobre lo que de verdad quieres que signifique tu trabajo?'

const SUN_MC_FLOW_APPLYING_ES =
  'El Sol se acerca a un ángulo fácil con tu Medio Cielo. Puede que tu forma de mostrarte y el rumbo de tu trabajo se combinen con más facilidad esta semana. ¿Te ha resultado tu rumbo más fácil de sostener últimamente?'

const SUN_MC_FLOW_SEPARATING_ES =
  'El ángulo fácil entre el Sol y tu Medio Cielo ya pasó. Quizá te resulte más fácil combinar cómo te muestras y el rumbo de tu trabajo esta semana. ¿Ha estado tu trabajo, estos últimos días, más cerca de lo que de verdad quieres que sea?'

const SUN_MC_AXIS_APPLYING_CA =
  'L’ambient d’aquests dies porta el Sol movent-se al llarg de la línia entre el teu Mig Cel, el teu rumb, i el terreny on tornes a casa — el contacte allà pot estar més present del que és habitual aquesta setmana. Potser com et mostres en el que fas comença a notar-se més del que és habitual, allà on els altres ho veuen, o alguna cosa a casa demana una mica més d’atenció. És una mica com un llum encès que es veu des del carrer. Has notat que el teu rumb, o el que et sosté, crida més l’atenció darrerament?'

const SUN_MC_AXIS_SEPARATING_CA =
  'L’ambient d’aquests dies encara porta el creuament del Sol amb aquella línia de fa uns dies — el teu Mig Cel, el teu rumb, i el terreny on tornes a casa, es van trobar o es van fer front llavors, i potser encara s’està assentant una mica d’això. Potser encara notes com et mostres en la teva feina quedant a la vista dels altres, o alguna cosa a casa sostenint-se en silenci. S’ha aclarit alguna cosa del teu rumb aquests dies, encara que no ho hagis dit en veu alta?'

const SUN_MC_TENSION_APPLYING_CA =
  'El cel diu que com et mostres potser estira en contra del teu Mig Cel, el teu rumb, aquesta setmana — el Sol s’acosta a un angle tens amb aquest rumb. Potser el que demanen els dies no encaixa del tot amb cap on apunta la teva feina. És una mica com apuntar cap a un punt de referència que acaba de moure’s. T’ha costat sostenir el teu rumb amb fermesa aquesta setmana?'

const SUN_MC_TENSION_SEPARATING_CA =
  'El silenci d’aquests dies sembla guardar el que queda d’un angle tens entre el Sol i el teu Mig Cel, el teu rumb — com et mostres i aquest rumb estiraven cadascun cap al seu costat fa uns dies, i això es va afluixant ara. Sense que res t’hi obligui ja, potser veus amb més claredat què no encaixava. S’ha aclarit alguna cosa sobre el que de debò vols que signifiqui la teva feina?'

const SUN_MC_FLOW_APPLYING_CA =
  'Alguna cosa en l’aire d’avui apunta a una calma entre el Sol i el teu Mig Cel, el teu rumb, aquesta setmana — aquest rumb va cada cop més a l’una amb com et mostres, tot i que aquesta calma encara no hagi acabat d’arribar. Sostenir la teva direcció et pot costar menys de l’habitual. És una mica com un camí que es confirma sol, pas a pas. T’ha resultat el teu rumb més fàcil de sostenir darrerament?'

const SUN_MC_FLOW_SEPARATING_CA =
  'Alguna cosa en l’aire d’aquests últims dies apuntava a una calma entre el Sol i el teu Mig Cel, el teu rumb — aquest rumb i com et mostres es van apropar durant un temps, tot i que aquesta calma ja s’estigui allunyant. Potser alguna cosa que va fluir sense esforç en el teu rumb continua sent certa, en veu baixa. Ha estat la teva feina, aquests últims dies, més a prop del que de debò vols que sigui?'

const SUN_MC_AXIS_APPLYING_PT_BR =
  "O Sol se aproxima de um aspecto com seu Meio-Céu. Talvez você perceba com mais clareza a relação entre sua forma de se mostrar e seu rumo no trabalho ou no mundo. A forma como você se mostra combina com o rumo que quer seguir?"

const SUN_MC_AXIS_SEPARATING_PT_BR =
  "O aspecto entre o Sol e seu Meio-Céu já passou. Talvez você ainda perceba a relação entre sua forma de se mostrar e seu rumo no trabalho ou no mundo. Nos últimos dias, seu trabalho mostrou a direção que você quer tomar?"

const SUN_MC_TENSION_APPLYING_PT_BR =
  "O Sol se aproxima de uma quadratura com seu Meio-Céu. Talvez seja mais difícil conciliar sua forma de se mostrar e seu rumo no trabalho ou no mundo nesta semana. Há alguma diferença entre a imagem que passa e o trabalho que quer fazer?"

const SUN_MC_TENSION_SEPARATING_PT_BR =
  "A quadratura entre o Sol e seu Meio-Céu já passou. Talvez a tensão entre sua forma de se mostrar e seu rumo no trabalho ou no mundo comece a diminuir nesta semana. O que ficou mais claro sobre seu rumo no trabalho?"

const SUN_MC_FLOW_APPLYING_PT_BR =
  "O Sol se aproxima de um ângulo harmonioso com seu Meio-Céu. Talvez seja mais fácil conciliar sua forma de se mostrar e seu rumo no trabalho ou no mundo nesta semana. Há algo no trabalho que você pode mostrar com mais facilidade?"

const SUN_MC_FLOW_SEPARATING_PT_BR =
  "O ângulo harmonioso entre o Sol e seu Meio-Céu já passou. Talvez você ainda perceba mais facilidade entre sua forma de se mostrar e seu rumo no trabalho ou no mundo nesta semana. Houve algum momento em que seu esforço foi visto como gostaria?"

const MOON_SUN_TENSION_APPLYING_EN =
  "The Moon is approaching a tense angle with your Sun today. It may be harder to balance how you feel and how you present yourself. Your feelings may not match how you appear. What have you found a little harder to settle into today?"

const MOON_SUN_TENSION_SEPARATING_EN =
  "The tense angle between the Moon and your Sun has passed. Any strain between how you feel and how you present yourself may be easing. You may understand a recent mismatch better. What did you catch about yourself today that you weren't expecting?"

const MOON_SUN_TENSION_APPLYING_ES =
  'La Luna se acerca a una cuadratura con tu Sol. Puede que lo que sientes y cómo te muestras entren en tensión hoy. ¿Qué te ha costado hoy acomodar un poco más de lo normal?'

const MOON_SUN_TENSION_SEPARATING_ES =
  'La cuadratura entre la Luna y tu Sol ya pasó. Puede que la tensión entre lo que sientes y cómo te muestras empiece a bajar hoy. ¿Has descubierto algo sobre ti hoy sin buscarlo?'

const MOON_SUN_TENSION_APPLYING_CA =
  'El cel diu que avui com et sents, el teu clima interior, potser està estirant en contra de com et mostres — la Lluna s’acosta a una quadratura amb el teu Sol. Potser notes un petit desacord al pit, sense que calgui donar la raó a cap de les dues parts. De vegades se sent menys com una baralla i més com un desajust que no saps ben bé on situar. Què t’ha costat avui acomodar una mica més del normal?'

const MOON_SUN_TENSION_SEPARATING_CA =
  'El silenci d’avui sembla guardar el que queda d’una quadratura entre la Lluna i el teu Sol — com et sents, el teu clima interior, estirava en contra de com et mostres, i això ja s’està calmant. Potser encara en notes un rastre al pit. Alguna cosa d’avui no ha acabat d’encaixar amb el teu costat més ferm, i està bé adonar-se’n. Què has descobert avui de tu mateix sense buscar-ho?'

const MOON_SUN_TENSION_APPLYING_PT_BR =
  "A Lua se aproxima de uma quadratura com seu Sol. Talvez seja mais difícil conciliar o que você sente e a forma como se mostra hoje. Hoje há alguma diferença entre o que você sente e o que mostra?"

const MOON_SUN_TENSION_SEPARATING_PT_BR =
  "A quadratura entre a Lua e seu Sol já passou. Talvez a tensão entre o que você sente e a forma como se mostra comece a diminuir hoje. A diferença entre o que sentiu e o que mostrou ficou mais clara?"

const MOON_MERCURY_AXIS_APPLYING_EN =
  "The Moon is nearing a strong angle with your Mercury today. There may be more overlap or contrast between how you feel and what you say. You may say how you feel before planning to. Is there a feeling you want to put into words today?"

const MOON_MERCURY_AXIS_SEPARATING_EN =
  "The strong angle between the Moon and your Mercury has passed. You may still notice overlap or contrast between how you feel and what you say. A recent comment may tell you something about your mood. What did you catch yourself saying earlier today?"

const MOON_MERCURY_TENSION_APPLYING_EN =
  "The Moon is approaching a tense angle with your Mercury today. It may be harder to balance how you feel and what you say. You may need more time to find the right words. What's felt harder to put into words today?"

const MOON_MERCURY_TENSION_SEPARATING_EN =
  "The tense angle between the Moon and your Mercury has passed. Any strain between how you feel and what you say may be easing. You may now find better words for a feeling. What feels clearer to you now than it did earlier today?"

const MOON_MERCURY_FLOW_APPLYING_EN =
  "The Moon is approaching an easy angle with your Mercury today. How you feel and what you say may work together more easily. You may find the words for a feeling quickly. What's come easily to say today that usually takes more effort?"

const MOON_MERCURY_FLOW_SEPARATING_EN =
  "The easy angle between the Moon and your Mercury has passed. You may still notice that how you feel and what you say worked together. Something you said earlier may still ring true. Is there something you said earlier that still feels true?"

const MOON_MERCURY_AXIS_APPLYING_ES =
  'La Luna se acerca a un encuentro o una oposición con tu Mercurio. Puede que lo que sientes y lo que dices coincidan o contrasten más de lo habitual hoy. ¿Hay algo que quieras decir hoy?'

const MOON_MERCURY_AXIS_SEPARATING_ES =
  'El encuentro o la oposición entre la Luna y tu Mercurio ya pasó. Puede que aún notes cómo lo que sientes y lo que dices coincidieron o contrastaron hoy. ¿Has dicho hoy algo que te haya sorprendido?'

const MOON_MERCURY_TENSION_APPLYING_ES =
  'La Luna se acerca a una cuadratura con tu Mercurio. Puede que lo que sientes y lo que dices entren en tensión hoy. ¿Qué te ha costado hoy poner en palabras?'

const MOON_MERCURY_TENSION_SEPARATING_ES =
  'La cuadratura entre la Luna y tu Mercurio ya pasó. Puede que la tensión entre lo que sientes y lo que dices empiece a bajar hoy. ¿Qué ves más claro ahora que hace un rato?'

const MOON_MERCURY_FLOW_APPLYING_ES =
  'La Luna se acerca a un ángulo fácil con tu Mercurio. Puede que lo que sientes y lo que dices se combinen con más facilidad hoy. ¿Qué te ha salido fácil decir hoy, de eso que normalmente cuesta más?'

const MOON_MERCURY_FLOW_SEPARATING_ES =
  'El ángulo fácil entre la Luna y tu Mercurio ya pasó. Quizá te resulte más fácil combinar lo que sientes y lo que dices hoy. ¿Con qué frase de hace un rato te gustaría quedarte?'

const MOON_MERCURY_AXIS_APPLYING_CA =
  'L’ambient d’avui porta la Lluna entrant en contacte amb el teu Mercuri — com et sents, el teu clima interior, i les paraules, la teva manera de pensar, potser s’estan trobant, o fent-se front, més del que és habitual. Potser et sents dir alguna cosa més a prop de com et sents que de com ho dius normalment. Es pot sentir com si el teu ànim agafés la ploma abans que els teus hàbits hi diguin la seva. Què fa avui una estona que vol sortir de la teva boca?'

const MOON_MERCURY_AXIS_SEPARATING_CA =
  'L’ambient d’avui encara porta el creuament de la Lluna amb el teu Mercuri de fa una estona — com et sents, el teu clima interior, i les paraules, la teva manera de pensar, es van trobar o es van fer front llavors, i potser encara s’està assentant una mica d’això. Potser encara ressona en tu l’eco d’alguna cosa que vas dir, una mica més sincera del que tenies previst. Es pot sentir com una frase que es queda a la sala tot i que tu ja hagis seguit endavant. Què t’has trobat dient avui, sense buscar-ho?'

const MOON_MERCURY_TENSION_APPLYING_CA =
  'El cel diu que com et sents, el teu clima interior, i les paraules, la teva manera de pensar, potser estan estirant cadascun cap al seu costat avui — la Lluna s’acosta a una quadratura amb el teu Mercuri. Potser vols dir una cosa mentre sents alguna cosa ben diferent. De vegades la frase surt una mica torta abans de trobar la seva forma. Què t’ha costat avui de posar en paraules?'

const MOON_MERCURY_TENSION_SEPARATING_CA =
  'El silenci d’avui sembla guardar el que queda d’una quadratura entre la Lluna i el teu Mercuri — com et sents, el teu clima interior, i les paraules, la teva manera de pensar, estiraven cadascun cap al seu costat fa una estona, i això es va afluixant ara. Potser encara en notes un rastre en alguna cosa que vas dir. Es pot sentir com una frase que surt millor al segon intent que al primer. Què veus més clar ara que fa una estona?'

const MOON_MERCURY_FLOW_APPLYING_CA =
  'Alguna cosa en l’aire d’avui apunta a una calma entre la Lluna i el teu Mercuri — com et sents, el teu clima interior, i les paraules, la teva manera de pensar, van cada cop més a l’una, tot i que aquesta calma encara no hagi acabat d’arribar. Potser notes menys distància entre el que sents i el que dius. Es pot sentir com si les teves paraules seguissin el ritme del teu ànim en comptes d’anar-hi al darrere. Què t’ha sortit fàcil de dir avui, d’allò que normalment costa més?'

const MOON_MERCURY_FLOW_SEPARATING_CA =
  'Alguna cosa en l’aire de fa una estona apuntava a una calma entre la Lluna i el teu Mercuri — com et sents, el teu clima interior, i les paraules, la teva manera de pensar, anaven a l’una durant una estona, tot i que aquesta calma ja s’estigui allunyant. Potser alguna cosa que vas dir sense esforç fa una estona continua sent certa, en veu baixa. Es pot sentir com una nota que encara ressona tot i que el so ja s’hagi apagat. Amb quina frase de fa una estona et voldries quedar?'

const MOON_MERCURY_AXIS_APPLYING_PT_BR =
  "A Lua se aproxima de um aspecto com seu Mercúrio. Talvez você perceba com mais clareza a relação entre o que você sente e o que consegue dizer. O que você sente está perto ou longe do que consegue dizer hoje?"

const MOON_MERCURY_AXIS_SEPARATING_PT_BR =
  "O aspecto entre a Lua e seu Mercúrio já passou. Talvez você ainda perceba a relação entre o que você sente e o que consegue dizer. Houve algo que sentiu e conseguiu pôr em palavras?"

const MOON_MERCURY_TENSION_APPLYING_PT_BR =
  "A Lua se aproxima de uma quadratura com seu Mercúrio. Talvez seja mais difícil conciliar o que você sente e o que consegue dizer hoje. Há algum sentimento que é difícil explicar hoje?"

const MOON_MERCURY_TENSION_SEPARATING_PT_BR =
  "A quadratura entre a Lua e seu Mercúrio já passou. Talvez a tensão entre o que você sente e o que consegue dizer comece a diminuir hoje. Agora é mais fácil falar do que sentiu?"

const MOON_MERCURY_FLOW_APPLYING_PT_BR =
  "A Lua se aproxima de um ângulo harmonioso com seu Mercúrio. Talvez seja mais fácil conciliar o que você sente e o que consegue dizer hoje. Há algo que você pode dizer sobre o que sente hoje?"

const MOON_MERCURY_FLOW_SEPARATING_PT_BR =
  "O ângulo harmonioso entre a Lua e seu Mercúrio já passou. Talvez você ainda perceba mais facilidade entre o que você sente e o que consegue dizer hoje. Houve uma conversa que ajudou você a entender um sentimento?"

const MOON_VENUS_AXIS_APPLYING_EN =
  "The Moon is nearing a strong angle with your Venus today. There may be more overlap or contrast between how you feel and what you enjoy. You may notice what appeals to you emotionally. What's caught your eye today that you weren't quite expecting?"

const MOON_VENUS_AXIS_SEPARATING_EN =
  "The strong angle between the Moon and your Venus has passed. You may still notice overlap or contrast between how you feel and what you enjoy. A small pleasure may still be on your mind. What did you notice as pleasing that you might otherwise have walked past?"

const MOON_VENUS_TENSION_APPLYING_EN =
  "The Moon is approaching a tense angle with your Venus today. It may be harder to balance how you feel and what you enjoy. What feels comforting may not be what you want. What's felt harder to enjoy today?"

const MOON_VENUS_TENSION_SEPARATING_EN =
  "The tense angle between the Moon and your Venus has passed. Any strain between how you feel and what you enjoy may be easing. You may now know better what you wanted to enjoy. What feels clearer now about what you actually wanted to enjoy today?"

const MOON_VENUS_AXIS_APPLYING_ES =
  'La Luna se acerca a un encuentro o una oposición con tu Venus. Puede que lo que sientes y lo que disfrutas coincidan o contrasten más de lo habitual hoy. ¿Qué te ha llamado la atención hoy sin que lo esperaras?'

const MOON_VENUS_AXIS_SEPARATING_ES =
  'El encuentro o la oposición entre la Luna y tu Venus ya pasó. Puede que aún notes cómo lo que sientes y lo que disfrutas coincidieron o contrastaron hoy. ¿En qué te has fijado hoy que otro día habrías pasado de largo?'

const MOON_VENUS_TENSION_APPLYING_ES =
  'La Luna se acerca a una cuadratura con tu Venus. Puede que lo que sientes y lo que disfrutas entren en tensión hoy. ¿Qué te ha costado hoy disfrutar un poco más de lo normal?'

const MOON_VENUS_TENSION_SEPARATING_ES =
  'La cuadratura entre la Luna y tu Venus ya pasó. Puede que la tensión entre lo que sientes y lo que disfrutas empiece a bajar hoy. ¿Qué ves más claro ahora sobre lo que de verdad querías disfrutar hoy?'

const MOON_VENUS_AXIS_APPLYING_CA =
  'L’ambient d’avui porta la Lluna entrant en contacte amb la teva Venus — com et sents, el teu clima interior, i el que gaudeixes, el que valores, potser s’estan trobant, o fent-se front, més del que és habitual. Les coses petites poden semblar avui més dolces, i el dia, una mica més agradable de mirar. Es pot sentir com si el teu ànim i el teu gust es posessin d’acord abans que te n’adonis. Què t’ha cridat l’atenció avui sense que t’ho esperessis?'

const MOON_VENUS_AXIS_SEPARATING_CA =
  'L’ambient d’avui encara porta el creuament de la Lluna amb la teva Venus de fa una estona — com et sents, el teu clima interior, i el que gaudeixes, el que valores, es van trobar o es van fer front llavors, i potser encara s’està assentant una mica d’això. Alguna cosa que et va semblar més dolça de passada potser t’acompanya la resta del dia. Es pot sentir com un gust que es queda després d’acabar de menjar. En què t’has fixat avui que un altre dia hauries passat de llarg?'

const MOON_VENUS_TENSION_APPLYING_CA =
  'El cel diu que com et sents, el teu clima interior, i el que gaudeixes, el que valores, potser estan estirant cadascun cap al seu costat avui — la Lluna s’acosta a una quadratura amb la teva Venus. El que porta el dia potser no és exactament el que ara mateix et vindria de gust. Es pot sentir com buscar el teu plaer de sempre i notar que avui no acaba d’encaixar. Què t’ha costat avui de gaudir una mica més del normal?'

const MOON_VENUS_TENSION_SEPARATING_CA =
  'El silenci d’avui sembla guardar el que queda d’una quadratura entre la Lluna i la teva Venus — com et sents, el teu clima interior, i el que gaudeixes, el que valores, estiraven cadascun cap al seu costat fa una estona, i això es va afluixant ara. Alguna cosa que abans no t’acabava d’agradar potser té ara més sentit, justament per no haver-la forçat. Es pot sentir com acomodar-te per fi en el que de debò volies, sense que res et demani gaudir d’una altra cosa. Què veus més clar ara sobre el que de debò volies gaudir avui?'

const MOON_VENUS_AXIS_APPLYING_PT_BR =
  "A Lua se aproxima de um aspecto com sua Vênus. Talvez você perceba com mais clareza a relação entre o que você sente e o que gosta ou valoriza. Hoje, o que você quer combina com o que está sentindo?"

const MOON_VENUS_AXIS_SEPARATING_PT_BR =
  "O aspecto entre a Lua e sua Vênus já passou. Talvez você ainda perceba a relação entre o que você sente e o que gosta ou valoriza. Você notou alguma diferença entre um desejo e um sentimento?"

const MOON_VENUS_TENSION_APPLYING_PT_BR =
  "A Lua se aproxima de uma quadratura com sua Vênus. Talvez seja mais difícil conciliar o que você sente e o que gosta ou valoriza hoje. Há algo de que você gosta, mas que não combina com o que sente hoje?"

const MOON_VENUS_TENSION_SEPARATING_PT_BR =
  "A quadratura entre a Lua e sua Vênus já passou. Talvez a tensão entre o que você sente e o que gosta ou valoriza comece a diminuir hoje. Algo que parecia difícil de aproveitar ficou mais simples?"

const MOON_MARS_AXIS_APPLYING_EN =
  "The Moon is nearing a strong angle with your Mars today. There may be more overlap or contrast between how you feel and your urge to act. A feeling may make you want to do something. Is there something you want to do today?"

const MOON_MARS_AXIS_SEPARATING_EN =
  "The strong angle between the Moon and your Mars has passed. You may still notice overlap or contrast between how you feel and your urge to act. A recent action may still affect your mood. Did you do anything earlier today that you'd been quietly ready to do?"

const MOON_MARS_TENSION_APPLYING_EN =
  "The Moon is approaching a tense angle with your Mars today. It may be harder to balance how you feel and your urge to act. You may feel restless without knowing what to do. Do you feel like acting without knowing where to start?"

const MOON_MARS_TENSION_SEPARATING_EN =
  "The tense angle between the Moon and your Mars has passed. Any strain between how you feel and your urge to act may be easing. The urge to act may be settling. What has shifted in you today that doesn't need to become a plan right away?"

const MOON_MARS_FLOW_APPLYING_EN =
  "The Moon is approaching an easy angle with your Mars today. How you feel and your urge to act may work together more easily. Acting on a feeling may take less effort. What's moved today with less push than you expected?"

const MOON_MARS_FLOW_SEPARATING_EN =
  "The easy angle between the Moon and your Mars has passed. You may still notice that how you feel and your urge to act worked together. Something you did earlier may still feel worthwhile. Did you do anything earlier today that didn't need talking yourself into?"

const MOON_MARS_AXIS_APPLYING_ES =
  'La Luna se acerca a un encuentro o una oposición con tu Marte. Puede que lo que sientes y tus ganas de actuar coincidan o contrasten más de lo habitual hoy. ¿Hay algo que te gustaría empezar hoy?'

const MOON_MARS_AXIS_SEPARATING_ES =
  'El encuentro o la oposición entre la Luna y tu Marte ya pasó. Puede que aún notes cómo lo que sientes y tus ganas de actuar coincidieron o contrastaron hoy. ¿Has hecho hoy algo que llevabas un rato pensando hacer?'

const MOON_MARS_TENSION_APPLYING_ES =
  'La Luna se acerca a una cuadratura con tu Marte. Puede que lo que sientes y tus ganas de actuar entren en tensión hoy. ¿Hay algo que te apetezca hacer hoy?'

const MOON_MARS_TENSION_SEPARATING_ES =
  'La cuadratura entre la Luna y tu Marte ya pasó. Puede que la tensión entre lo que sientes y tus ganas de actuar empiece a bajar hoy. ¿Has notado alguna nueva intención hoy?'

const MOON_MARS_FLOW_APPLYING_ES =
  'La Luna se acerca a un ángulo fácil con tu Marte. Puede que lo que sientes y tus ganas de actuar se combinen con más facilidad hoy. ¿Qué se ha movido hoy con menos empuje del que esperabas?'

const MOON_MARS_FLOW_SEPARATING_ES =
  'El ángulo fácil entre la Luna y tu Marte ya pasó. Quizá te resulte más fácil combinar lo que sientes y tus ganas de actuar hoy. ¿Has hecho hoy algo sin tener que convencerte primero?'

const MOON_MARS_AXIS_APPLYING_CA =
  'L’ambient d’avui porta la Lluna entrant en contacte amb el teu Mart — com et sents, el teu clima interior, i el teu impuls, com empenys endavant, potser s’estan trobant, o fent-se front, més del que és habitual. Potser sents més ganes de moure’t del que és habitual, amb l’energia més a flor de pell. És una mica com un múscul que ja està en tensió abans de decidir moure’s. Què portes esperant fer avui, que només et falta començar?'

const MOON_MARS_AXIS_SEPARATING_CA =
  'L’ambient d’avui encara porta el creuament de la Lluna amb el teu Mart de fa una estona — com et sents, el teu clima interior, i el teu impuls, com empenys endavant, es van trobar o es van fer front llavors, i potser encara s’està assentant una mica d’això. Potser encara sents el que es va posar en marxa en tu, amb el seu propi impuls, ara més tranquil. És una mica com una roda que continua girant després de deixar de pedalar. Has fet avui alguna cosa que feia una estona que tenies a punt?'

const MOON_MARS_TENSION_APPLYING_CA =
  'El cel diu que com et sents, el teu clima interior, i el teu impuls, com empenys endavant, potser estan estirant cadascun cap al seu costat avui — la Lluna s’acosta a una quadratura amb el teu Mart. Potser notes inquietud a les cames, amb ganes de moure’t sense saber gaire cap a on. Què t’empeny avui a fer alguna cosa, encara que no tingui rumb?'

const MOON_MARS_TENSION_SEPARATING_CA =
  'El silenci d’avui sembla guardar el que queda d’una quadratura entre la Lluna i el teu Mart — com et sents, el teu clima interior, i el teu impuls, com empenys endavant, estiraven cadascun cap al seu costat fa una estona, i això es va afluixant ara. Potser encara sents un rastre d’aquesta fricció, tot i que res no t’hi obligui ja. És una mica com deixar que un nus s’afluixi sol, en comptes d’estirar-lo. Què s’ha mogut avui en tu que encara no necessita convertir-se en un pla clar?'

const MOON_MARS_FLOW_APPLYING_CA =
  'Alguna cosa en l’aire d’avui apunta a una calma entre la Lluna i el teu Mart — com et sents, el teu clima interior, i el teu impuls, com empenys endavant, s’apropen cada cop més, tot i que aquesta calma encara no hagi acabat d’arribar. Potser sents menys fricció de l’habitual entre voler moure’t i moure’t de debò. És una mica com caminar costa avall en comptes de costa amunt. Què s’ha mogut avui amb menys empenta de la que esperaves?'

const MOON_MARS_FLOW_SEPARATING_CA =
  'Alguna cosa en l’aire de fa una estona apuntava a una calma entre la Lluna i el teu Mart — com et sents, el teu clima interior, i el teu impuls, com empenys endavant, es van apropar durant una estona, tot i que aquesta calma ja s’estigui allunyant. Potser encara sents el que es va posar en marxa llavors, avançant en veu baixa. És una mica com una ona que continua movent-se després de l’impuls que la va començar. Has fet avui alguna cosa sense haver-te de convèncer primer?'

const MOON_MARS_AXIS_APPLYING_PT_BR =
  "A Lua se aproxima de um aspecto com seu Marte. Talvez você perceba com mais clareza a relação entre o que você sente e sua vontade de agir. Sua vontade de agir combina com o que sente hoje?"

const MOON_MARS_AXIS_SEPARATING_PT_BR =
  "O aspecto entre a Lua e seu Marte já passou. Talvez você ainda perceba a relação entre o que você sente e sua vontade de agir. Houve algum impulso que fez mais sentido depois que você parou para sentir?"

const MOON_MARS_TENSION_APPLYING_PT_BR =
  "A Lua se aproxima de uma quadratura com seu Marte. Talvez seja mais difícil conciliar o que você sente e sua vontade de agir hoje. Você quer agir, mas precisa de mais tempo para entender o que sente?"

const MOON_MARS_TENSION_SEPARATING_PT_BR =
  "A quadratura entre a Lua e seu Marte já passou. Talvez a tensão entre o que você sente e sua vontade de agir comece a diminuir hoje. A vontade de agir e o que você sente estão mais fáceis de conciliar?"

const MOON_MARS_FLOW_APPLYING_PT_BR =
  "A Lua se aproxima de um ângulo harmonioso com seu Marte. Talvez seja mais fácil conciliar o que você sente e sua vontade de agir hoje. Há algo que você pode fazer sem deixar de ouvir o que sente?"

const MOON_MARS_FLOW_SEPARATING_PT_BR =
  "O ângulo harmonioso entre a Lua e seu Marte já passou. Talvez você ainda perceba mais facilidade entre o que você sente e sua vontade de agir hoje. Alguma ação pareceu mais natural depois que você percebeu o que sentia?"

const MOON_ASC_AXIS_APPLYING_EN =
  "The Moon is nearing a strong angle with your Ascendant today. There may be more overlap or contrast between how you feel and the first impression you give. Your mood may show when you meet people. Has your mood been visible to others today?"

const MOON_ASC_AXIS_SEPARATING_EN =
  "The strong angle between the Moon and your Ascendant has passed. You may still notice overlap or contrast between how you feel and the first impression you give. A recent encounter may still tell you something about your mood. Did someone's reaction show you how your mood came across earlier today?"

const MOON_ASC_TENSION_APPLYING_EN =
  "The Moon is approaching a tense angle with your Ascendant today. It may be harder to balance how you feel and the first impression you give. You may not feel the way you appear to others. Has it been hard to show how you feel today?"

const MOON_ASC_TENSION_SEPARATING_EN =
  "The tense angle between the Moon and your Ascendant has passed. Any strain between how you feel and the first impression you give may be easing. A recent awkward encounter may make more sense now. Do you understand a recent awkward interaction better now?"

const MOON_ASC_FLOW_APPLYING_EN =
  "The Moon is approaching an easy angle with your Ascendant today. How you feel and the first impression you give may work together more easily. Others may understand your mood without much explanation. Has it felt easier to show how you feel when meeting people today?"

const MOON_ASC_FLOW_SEPARATING_EN =
  "The easy angle between the Moon and your Ascendant has passed. You may still notice that how you feel and the first impression you give worked together. A recent interaction may have felt natural. Was there an interaction today where you felt at ease?"

const MOON_ASC_AXIS_APPLYING_ES =
  'La Luna se acerca a un encuentro o una oposición con tu Ascendente. Puede que lo que sientes y la primera impresión que das coincidan o contrasten más de lo habitual hoy. ¿Has notado cómo te has mostrado hoy sin hablar?'

const MOON_ASC_AXIS_SEPARATING_ES =
  'El encuentro o la oposición entre la Luna y tu Ascendente ya pasó. Puede que aún notes cómo lo que sientes y la primera impresión que das coincidieron o contrastaron hoy. ¿Has notado que alguien respondía a algo en tu llegada que tú no pretendías mostrar?'

const MOON_ASC_TENSION_APPLYING_ES =
  'La Luna se acerca a una cuadratura con tu Ascendente. Puede que lo que sientes y la primera impresión que das entren en tensión hoy. ¿Te ha costado más de lo normal presentarte con naturalidad hoy?'

const MOON_ASC_TENSION_SEPARATING_ES =
  'La cuadratura entre la Luna y tu Ascendente ya pasó. Puede que la tensión entre lo que sientes y la primera impresión que das empiece a bajar hoy. ¿Qué has aprendido hoy sobre cómo prefieres que te reciban?'

const MOON_ASC_FLOW_APPLYING_ES =
  'La Luna se acerca a un ángulo fácil con tu Ascendente. Puede que lo que sientes y la primera impresión que das se combinen con más facilidad hoy. ¿Te ha resultado tu llegada más sencilla de lo normal hoy?'

const MOON_ASC_FLOW_SEPARATING_ES =
  'El ángulo fácil entre la Luna y tu Ascendente ya pasó. Quizá te resulte más fácil combinar lo que sientes y la primera impresión que das hoy. ¿Te ha resultado fácil presentarte en algún lugar hoy?'

const MOON_ASC_AXIS_APPLYING_CA =
  'L’ambient d’avui porta la Lluna movent-se al llarg de la línia entre el teu Ascendent, la teva manera d’arribar, i qui et rep — el contacte allà pot estar més present del que és habitual avui. Potser notes com et sents, el teu clima interior, mostrant-se més en la teva manera d’arribar, o en com et rep la gent avui. És una mica com si l’ànim de la sala i el teu llegissin la mateixa pàgina. Què ha estat avui el més visible de tu, sense dir cap paraula?'

const MOON_ASC_AXIS_SEPARATING_CA =
  'L’ambient d’avui encara porta el creuament de la Lluna amb aquella línia de fa una estona — el teu Ascendent, la teva manera d’arribar, i qui et rep, es van trobar o es van fer front llavors, i potser encara s’està assentant una mica d’això. Potser encara notes un rastre de com et sents, el teu clima interior, en la teva manera d’arribar ara mateix. És una mica com una sala que encara guarda l’escalfor de qui hi acaba d’estar. Has notat que algú responia a alguna cosa de la teva arribada que tu no pretenies mostrar?'

const MOON_ASC_TENSION_APPLYING_CA =
  'El cel diu que com et sents, el teu clima interior, potser estira en contra del teu Ascendent, la teva manera d’arribar, avui — un angle tens creixent entre la Lluna i aquesta línia. Potser la teva manera habitual d’arribar no encaixa del tot amb el que sents ara mateix. És una mica com portar un abric que no va amb el temps que fa. T’ha costat més del normal fer aterrar la teva arribada avui?'

const MOON_ASC_TENSION_SEPARATING_CA =
  'El silenci d’avui sembla guardar el que queda d’un angle tens entre la Lluna i el teu Ascendent, la teva manera d’arribar — com et sents, el teu clima interior, i aquesta línia estiraven cadascun cap al seu costat fa una estona, i això es va afluixant ara. Potser ara veus amb més claredat què no encaixava en la teva manera d’arribar. És una mica com entendre, ja passat, per què una sala se sentia una mica estranya. Què has après avui sobre com prefereixes que et rebin?'

const MOON_ASC_FLOW_APPLYING_CA =
  'Alguna cosa en l’aire d’avui apunta a una calma entre la Lluna i el teu Ascendent, la teva manera d’arribar — aquesta línia va cada cop més a l’una amb com et sents, el teu clima interior, tot i que aquesta calma encara no hagi acabat d’arribar. Presentar-te et pot costar menys esforç de l’habitual. És una mica com baixar un pendent en lloc de pujar-lo. T’ha resultat la teva arribada més senzilla del normal avui?'

const MOON_ASC_FLOW_SEPARATING_CA =
  'Alguna cosa en l’aire de fa una estona apuntava a una calma entre la Lluna i el teu Ascendent, la teva manera d’arribar — aquesta línia i com et sents, el teu clima interior, es van apropar durant una estona, tot i que aquesta calma ja s’estigui allunyant. Potser alguna cosa del que et sortia sense esforç en arribar continua sent certa, en veu baixa. Què has portat avui a un lloc sense haver-ho preparat gens?'

const MOON_ASC_AXIS_APPLYING_PT_BR =
  "A Lua se aproxima de um aspecto com seu Ascendente. Talvez você perceba com mais clareza a relação entre o que você sente e o jeito como chega aos lugares. O jeito como você chega aos lugares mostra o que sente hoje?"

const MOON_ASC_AXIS_SEPARATING_PT_BR =
  "O aspecto entre a Lua e seu Ascendente já passou. Talvez você ainda perceba a relação entre o que você sente e o jeito como chega aos lugares. Você notou alguma diferença entre sua primeira impressão e o que sentia?"

const MOON_ASC_TENSION_APPLYING_PT_BR =
  "A Lua se aproxima de uma quadratura com seu Ascendente. Talvez seja mais difícil conciliar o que você sente e o jeito como chega aos lugares hoje. Há algum lugar em que você sente uma coisa e mostra outra?"

const MOON_ASC_TENSION_SEPARATING_PT_BR =
  "A quadratura entre a Lua e seu Ascendente já passou. Talvez a tensão entre o que você sente e o jeito como chega aos lugares comece a diminuir hoje. Ficou mais fácil chegar aos lugares sem esconder o que sente?"

const MOON_ASC_FLOW_APPLYING_PT_BR =
  "A Lua se aproxima de um ângulo harmonioso com seu Ascendente. Talvez seja mais fácil conciliar o que você sente e o jeito como chega aos lugares hoje. Em que situação você pode chegar do seu jeito hoje?"

const MOON_ASC_FLOW_SEPARATING_PT_BR =
  "O ângulo harmonioso entre a Lua e seu Ascendente já passou. Talvez você ainda perceba mais facilidade entre o que você sente e o jeito como chega aos lugares hoje. Houve algum encontro em que sua presença combinou com seu estado de espírito?"

const MERCURY_SUN_AXIS_APPLYING_EN =
  "Mercury is nearing a strong angle with your Sun today. There may be more overlap or contrast between what you say and how you present yourself. You may say something revealing about yourself. What have you been wanting to say about yourself today?"

const MERCURY_SUN_AXIS_SEPARATING_EN =
  "The strong angle between Mercury and your Sun has passed. You may still notice overlap or contrast between what you say and how you present yourself. A recent comment about yourself may still matter. What did you finally let yourself say about yourself today?"

const MERCURY_SUN_TENSION_APPLYING_EN =
  "Mercury is approaching a tense angle with your Sun today. It may be harder to balance what you say and how you present yourself. It may be hard to speak honestly about yourself. What's felt harder to say honestly about yourself today?"

const MERCURY_SUN_TENSION_SEPARATING_EN =
  "The tense angle between Mercury and your Sun has passed. Any strain between what you say and how you present yourself may be easing. You may better understand something you said earlier. What feels clearer to you now than it did earlier today?"

const MERCURY_SUN_FLOW_APPLYING_EN =
  "Mercury is approaching an easy angle with your Sun today. What you say and how you present yourself may work together more easily. It may be easier to describe yourself honestly. What's felt easy to say about yourself today that usually takes more effort?"

const MERCURY_SUN_FLOW_SEPARATING_EN =
  "The easy angle between Mercury and your Sun has passed. You may still notice that what you say and how you present yourself worked together. Something you said about yourself may still feel true. What sentence about yourself from earlier today do you want to keep close?"

const MERCURY_SUN_AXIS_APPLYING_ES =
  'Mercurio se acerca a un encuentro o una oposición con tu Sol. Puede que lo que piensas o dices y cómo te muestras coincidan o contrasten más de lo habitual durante esta semana. ¿Qué has estado queriendo decir sobre ti hoy?'

const MERCURY_SUN_AXIS_SEPARATING_ES =
  'El encuentro o la oposición entre Mercurio y tu Sol ya pasó. Puede que aún notes cómo lo que piensas o dices y cómo te muestras coincidieron o contrastaron esta semana. ¿Qué te permitiste decir por fin sobre ti hoy?'

const MERCURY_SUN_TENSION_APPLYING_ES =
  'Mercurio se acerca a una cuadratura con tu Sol. Puede que lo que piensas o dices y cómo te muestras entren en tensión esta semana. ¿Qué te ha costado hoy decir con honestidad sobre ti?'

const MERCURY_SUN_TENSION_SEPARATING_ES =
  'La cuadratura entre Mercurio y tu Sol ya pasó. Puede que la tensión entre lo que piensas o dices y cómo te muestras empiece a bajar esta semana. ¿Qué ves más claro ahora que hace un rato?'

const MERCURY_SUN_FLOW_APPLYING_ES =
  'Mercurio se acerca a un ángulo fácil con tu Sol. Puede que lo que piensas o dices y cómo te muestras se combinen con más facilidad esta semana. ¿Qué te ha resultado fácil decir hoy sobre ti, de eso que normalmente cuesta más?'

const MERCURY_SUN_FLOW_SEPARATING_ES =
  'El ángulo fácil entre Mercurio y tu Sol ya pasó. Quizá te resulte más fácil combinar lo que piensas o dices y cómo te muestras esta semana. ¿Con qué frase sobre ti de hoy te gustaría quedarte?'

const MERCURY_SUN_AXIS_APPLYING_CA =
  'L’ambient d’avui porta Mercuri entrant en contacte amb el teu Sol — les paraules, la teva manera de pensar, i com et mostres, la teva vitalitat, potser s’estan trobant, o fent-se front, més del que és habitual. Potser et sents parlant de tu més clar del que pretenies. Es pot sentir com sentir-te dir alguna cosa abans de saber que ho senties així. Què has estat volent dir sobre tu avui?'

const MERCURY_SUN_AXIS_SEPARATING_CA =
  'L’ambient d’avui encara porta el creuament de Mercuri amb el teu Sol de fa una estona — les paraules, la teva manera de pensar, i com et mostres, la teva vitalitat, es van trobar o es van fer front llavors, i potser encara s’està assentant una mica d’això. Potser encara et ressona alguna cosa que vas dir sobre tu. Es pot sentir com si la teva manera de veure’t atrapés per fi alguna cosa que ja havies dit. Què et vas permetre dir per fi sobre tu avui?'

const MERCURY_SUN_TENSION_APPLYING_CA =
  'El cel diu que les paraules, la teva manera de pensar, i com et mostres, la teva vitalitat, potser estan estirant cadascun cap al seu costat avui — Mercuri s’acosta a una quadratura amb el teu Sol. Potser vols dir una cosa sobre tu mentre sents que una altra és més certa. De vegades la frase surt una mica torta abans de trobar la seva forma. Què t’ha costat dir amb honestedat sobre tu avui?'

const MERCURY_SUN_TENSION_SEPARATING_CA =
  'El silenci d’avui sembla guardar el que queda d’una quadratura entre Mercuri i el teu Sol — les paraules, la teva manera de pensar, i com et mostres, la teva vitalitat, estiraven cadascun cap al seu costat fa una estona, i això es va afluixant ara. Potser encara sents un rastre d’aquest desajust en alguna cosa que vas dir sobre tu. La frase justa potser va arribar tard, però certa. Què veus més clar ara que fa una estona?'

const MERCURY_SUN_FLOW_APPLYING_CA =
  'Alguna cosa en l’aire d’avui apunta a una calma entre Mercuri i el teu Sol — les paraules, la teva manera de pensar, i com et mostres, la teva vitalitat, s’apropen cada cop més, tot i que aquesta calma encara no hagi acabat d’arribar. Potser notes menys distància entre el que penses de tu i el que dius. Alguna cosa honesta sobre tu podria sortir sense que l’hagis de preparar abans. Què t’ha sortit fàcil de dir avui sobre tu, d’allò que normalment costa més?'

const MERCURY_SUN_FLOW_SEPARATING_CA =
  'Alguna cosa en l’aire de fa una estona apuntava a una calma entre Mercuri i el teu Sol — les paraules, la teva manera de pensar, i com et mostres, la teva vitalitat, es van apropar durant un temps, tot i que aquesta calma ja s’estigui allunyant. Alguna cosa que vas dir sobre tu sense esforç fa una estona pot continuar sent veritat, en veu baixa. Amb quina frase sobre tu d’avui et voldries quedar?'

const MERCURY_SUN_AXIS_APPLYING_PT_BR =
  "Mercúrio se aproxima de um aspecto com seu Sol. Talvez você perceba com mais clareza a relação entre o que você pensa ou diz e a forma como se mostra. O que você diz combina com a imagem que quer passar hoje?"

const MERCURY_SUN_AXIS_SEPARATING_PT_BR =
  "O aspecto entre Mercúrio e seu Sol já passou. Talvez você ainda perceba a relação entre o que você pensa ou diz e a forma como se mostra. Você notou alguma diferença entre a forma como falou e como foi visto?"

const MERCURY_SUN_TENSION_APPLYING_PT_BR =
  "Mercúrio se aproxima de uma quadratura com seu Sol. Talvez seja mais difícil conciliar o que você pensa ou diz e a forma como se mostra hoje. Há algo sobre você que está difícil de explicar hoje?"

const MERCURY_SUN_TENSION_SEPARATING_PT_BR =
  "A quadratura entre Mercúrio e seu Sol já passou. Talvez a tensão entre o que você pensa ou diz e a forma como se mostra comece a diminuir hoje. Ficou mais fácil falar sobre si depois desses dias?"

const MERCURY_SUN_FLOW_APPLYING_PT_BR =
  "Mercúrio se aproxima de um ângulo harmonioso com seu Sol. Talvez seja mais fácil conciliar o que você pensa ou diz e a forma como se mostra hoje. Há algo sobre você que pode ser mais fácil de contar hoje?"

const MERCURY_SUN_FLOW_SEPARATING_PT_BR =
  "O ângulo harmonioso entre Mercúrio e seu Sol já passou. Talvez você ainda perceba mais facilidade entre o que você pensa ou diz e a forma como se mostra hoje. Houve uma conversa em que você sentiu compreensão?"

const MERCURY_MOON_AXIS_APPLYING_EN =
  "Mercury is nearing a strong angle with your Moon today. There may be more overlap or contrast between what you say and how you feel. You may find words for a feeling as it happens. What have you found yourself saying today before you knew exactly why?"

const MERCURY_MOON_AXIS_SEPARATING_EN =
  "The strong angle between Mercury and your Moon has passed. You may still notice overlap or contrast between what you say and how you feel. A recent comment may make more sense once you notice the feeling behind it. What are you feeling now about something you said earlier today?"

const MERCURY_MOON_TENSION_APPLYING_EN =
  "Mercury is approaching a tense angle with your Moon today. It may be harder to balance what you say and how you feel. Your words may not match how you feel. What's felt harder to match to how you actually feel today?"

const MERCURY_MOON_TENSION_SEPARATING_EN =
  "The tense angle between Mercury and your Moon has passed. Any strain between what you say and how you feel may be easing. You may now understand the feeling behind something you said. What do you feel now about something you said earlier today?"

const MERCURY_MOON_FLOW_APPLYING_EN =
  "Mercury is approaching an easy angle with your Moon today. What you say and how you feel may work together more easily. It may be easier to say what you feel. What's come easily to say today that turned out to be exactly how you felt?"

const MERCURY_MOON_FLOW_SEPARATING_EN =
  "The easy angle between Mercury and your Moon has passed. You may still notice that what you say and how you feel worked together. A recent comment may still describe your mood well. What sentence from earlier today still feels true?"

const MERCURY_MOON_AXIS_APPLYING_ES =
  'Mercurio se acerca a un encuentro o una oposición con tu Luna. Puede que lo que piensas o dices y lo que sientes coincidan o contrasten más de lo habitual durante esta semana. ¿Qué te has encontrado diciendo hoy antes de saber bien por qué?'

const MERCURY_MOON_AXIS_SEPARATING_ES =
  'El encuentro o la oposición entre Mercurio y tu Luna ya pasó. Puede que aún notes cómo lo que piensas o dices y lo que sientes coincidieron o contrastaron esta semana. ¿Qué sientes ahora sobre algo que dijiste hace un rato?'

const MERCURY_MOON_TENSION_APPLYING_ES =
  'Mercurio se acerca a una cuadratura con tu Luna. Puede que lo que piensas o dices y lo que sientes entren en tensión esta semana. ¿Qué te ha costado hoy hacer coincidir con lo que de verdad sientes?'

const MERCURY_MOON_TENSION_SEPARATING_ES =
  'La cuadratura entre Mercurio y tu Luna ya pasó. Puede que la tensión entre lo que piensas o dices y lo que sientes empiece a bajar esta semana. ¿Qué sientes ahora sobre algo que dijiste hace un rato?'

const MERCURY_MOON_FLOW_APPLYING_ES =
  'Mercurio se acerca a un ángulo fácil con tu Luna. Puede que lo que piensas o dices y lo que sientes se combinen con más facilidad esta semana. ¿Qué te ha salido fácil decir hoy que resultó ser justo lo que sentías?'

const MERCURY_MOON_FLOW_SEPARATING_ES =
  'El ángulo fácil entre Mercurio y tu Luna ya pasó. Quizá te resulte más fácil combinar lo que piensas o dices y lo que sientes esta semana. ¿Qué frase de hoy sigue pareciéndote verdadera?'

const MERCURY_MOON_AXIS_APPLYING_CA =
  'L’ambient d’avui porta Mercuri entrant en contacte amb la teva Lluna — les paraules, la teva manera de pensar, i com et sents, el teu clima interior, potser s’estan trobant, o fent-se front, més del que és habitual. Potser dius alguna cosa abans d’haver-la sentit del tot, i després la sents arribar. Es pot sentir com si la frase s’avancés a l’ànim al qual apuntava. Què t’has trobat dient avui abans de saber ben bé per què?'

const MERCURY_MOON_AXIS_SEPARATING_CA =
  'L’ambient d’avui encara porta el creuament de Mercuri amb la teva Lluna de fa una estona — les paraules, la teva manera de pensar, i com et sents, el teu clima interior, es van trobar o es van fer front llavors, i potser encara s’està assentant una mica d’això. Potser només ara sents el pes d’alguna cosa que vas dir, ara que el sentiment l’ha atrapat. Es pot sentir com una frase que cobra sentit quan per fi arriba l’ànim que la sostenia. Què sents ara sobre alguna cosa que vas dir fa una estona?'

const MERCURY_MOON_TENSION_APPLYING_CA =
  'El cel diu que les paraules, la teva manera de pensar, i com et sents, el teu clima interior, potser estan estirant cadascun cap al seu costat avui — Mercuri s’acosta a una quadratura amb la teva Lluna. Potser busques alguna cosa a dir abans que el sentiment de sota t’atrapi. De vegades la frase surt una mica per davant del que realment sents. Què t’ha costat avui de fer coincidir amb el que de debò sents?'

const MERCURY_MOON_TENSION_SEPARATING_CA =
  'El silenci d’avui sembla guardar el que queda d’una quadratura entre Mercuri i la teva Lluna — les paraules, la teva manera de pensar, i com et sents, el teu clima interior, estiraven cadascun cap al seu costat fa una estona, i això es va afluixant ara. Potser notes un sentiment que només ara s’assenta al voltant d’alguna cosa que vas dir massa aviat. Es pot sentir com l’ànim arribant un instant després de la frase que ja l’assenyalava. Què sents ara sobre alguna cosa que vas dir fa una estona?'

const MERCURY_MOON_FLOW_APPLYING_CA =
  'Alguna cosa en l’aire d’avui apunta a una calma entre Mercuri i la teva Lluna — les paraules, la teva manera de pensar, i com et sents, el teu clima interior, van cada cop més a l’una, tot i que aquesta calma encara no hagi acabat d’arribar. Potser el que dius cau just on de debò hi ha el sentiment. Es pot sentir com si el teu ànim seguís el ritme de les teves paraules en comptes d’anar-hi al darrere. Què t’ha sortit fàcil de dir avui que va resultar ser just el que senties?'

const MERCURY_MOON_FLOW_SEPARATING_CA =
  'Alguna cosa en l’aire de fa una estona apuntava a una calma entre Mercuri i la teva Lluna — les paraules, la teva manera de pensar, i com et sents, el teu clima interior, anaven a l’una durant una estona, tot i que aquesta calma ja s’estigui allunyant. Alguna cosa que vas dir fa una estona pot continuar coincidint, en veu baixa, amb el que sents ara. Quina frase d’avui encara et sembla veritat?'

const MERCURY_MOON_AXIS_APPLYING_PT_BR =
  "Mercúrio se aproxima de um aspecto com sua Lua. Talvez você perceba com mais clareza a relação entre o que você pensa ou diz e o que sente. As palavras que você escolhe combinam com o que sente hoje?"

const MERCURY_MOON_AXIS_SEPARATING_PT_BR =
  "O aspecto entre Mercúrio e sua Lua já passou. Talvez você ainda perceba a relação entre o que você pensa ou diz e o que sente. Houve algum sentimento que você conseguiu nomear?"

const MERCURY_MOON_TENSION_APPLYING_PT_BR =
  "Mercúrio se aproxima de uma quadratura com sua Lua. Talvez seja mais difícil conciliar o que você pensa ou diz e o que sente hoje. Há algo que você sente e ainda não consegue explicar?"

const MERCURY_MOON_TENSION_SEPARATING_PT_BR =
  "A quadratura entre Mercúrio e sua Lua já passou. Talvez a tensão entre o que você pensa ou diz e o que sente comece a diminuir hoje. Alguma palavra ajudou você a entender melhor um sentimento?"

const MERCURY_MOON_FLOW_APPLYING_PT_BR =
  "Mercúrio se aproxima de um ângulo harmonioso com sua Lua. Talvez seja mais fácil conciliar o que você pensa ou diz e o que sente hoje. Há algo que você sente e pode dizer com mais clareza hoje?"

const MERCURY_MOON_FLOW_SEPARATING_PT_BR =
  "O ângulo harmonioso entre Mercúrio e sua Lua já passou. Talvez você ainda perceba mais facilidade entre o que você pensa ou diz e o que sente hoje. Houve uma conversa que ajudou você a falar do que sentia?"

const MERCURY_VENUS_AXIS_APPLYING_EN =
  "Mercury is nearing a strong angle with your Venus today. There may be more overlap or contrast between what you say and what you value. You may want to tell someone what you appreciate. Is there something you appreciate and want to say aloud?"

const MERCURY_VENUS_AXIS_SEPARATING_EN =
  "The strong angle between Mercury and your Venus has passed. You may still notice overlap or contrast between what you say and what you value. A recent compliment may still feel true. What did you catch yourself calling beautiful today, without meaning to say it out loud?"

const MERCURY_VENUS_TENSION_APPLYING_EN =
  "Mercury is approaching a tense angle with your Venus today. It may be harder to balance what you say and what you value. It may be hard to say what you genuinely like. What's felt harder to praise honestly today than it usually does?"

const MERCURY_VENUS_TENSION_SEPARATING_EN =
  "The tense angle between Mercury and your Venus has passed. Any strain between what you say and what you value may be easing. You may now understand a recent difference in taste. What feels clearer to you now about what you actually like than it did earlier today?"

const MERCURY_VENUS_FLOW_APPLYING_EN =
  "Mercury is approaching an easy angle with your Venus today. What you say and what you value may work together more easily. It may be easier to express appreciation. Has it been easier to tell someone what you like today?"

const MERCURY_VENUS_FLOW_SEPARATING_EN =
  "The easy angle between Mercury and your Venus has passed. You may still notice that what you say and what you value worked together. A recent compliment may still matter. What sentence about something beautiful from earlier today do you want to keep close?"

const MERCURY_VENUS_AXIS_APPLYING_ES =
  'Mercurio se acerca a un encuentro o una oposición con tu Venus. Puede que lo que piensas o dices y lo que valoras coincidan o contrasten más de lo habitual durante esta semana. ¿Qué ha merecido la pena decir en voz alta hoy sobre lo que encuentras bonito?'

const MERCURY_VENUS_AXIS_SEPARATING_ES =
  'El encuentro o la oposición entre Mercurio y tu Venus ya pasó. Puede que aún notes cómo lo que piensas o dices y lo que valoras coincidieron o contrastaron esta semana. ¿Qué te sorprendiste llamando bonito hoy, sin querer decirlo en voz alta?'

const MERCURY_VENUS_TENSION_APPLYING_ES =
  'Mercurio se acerca a una cuadratura con tu Venus. Puede que lo que piensas o dices y lo que valoras entren en tensión esta semana. ¿Qué se te ha hecho más difícil elogiar con sinceridad hoy de lo habitual?'

const MERCURY_VENUS_TENSION_SEPARATING_ES =
  'La cuadratura entre Mercurio y tu Venus ya pasó. Puede que la tensión entre lo que piensas o dices y lo que valoras empiece a bajar esta semana. ¿Qué ves más claro ahora sobre lo que realmente te gusta, comparado con hace un rato?'

const MERCURY_VENUS_FLOW_APPLYING_ES =
  'Mercurio se acerca a un ángulo fácil con tu Venus. Puede que lo que piensas o dices y lo que valoras se combinen con más facilidad esta semana. ¿Qué te ha resultado fácil llamar bonito hoy, de eso que normalmente cuesta más?'

const MERCURY_VENUS_FLOW_SEPARATING_ES =
  'El ángulo fácil entre Mercurio y tu Venus ya pasó. Quizá te resulte más fácil combinar lo que piensas o dices y lo que valoras esta semana. ¿Con qué frase sobre algo bonito de hoy te gustaría quedarte?'

const MERCURY_VENUS_AXIS_APPLYING_CA =
  'L’ambient d’avui porta Mercuri entrant en contacte amb la teva Venus — les paraules, la teva manera de pensar, i el que gaudeixes, el que valores, potser s’estan trobant, o fent-se front, més del que és habitual. Potser anomenes el que t’agrada més directament que de costum, dient-ho en veu alta en lloc de només notar-ho. Un compliment potser se t’escapa abans de planejar-lo. Què ha valgut la pena dir en veu alta avui sobre el que trobes bonic?'

const MERCURY_VENUS_AXIS_SEPARATING_CA =
  'L’ambient d’avui encara porta el creuament de Mercuri amb la teva Venus de fa una estona — les paraules, la teva manera de pensar, i el que gaudeixes, el que valores, es van trobar o es van fer front llavors, i potser encara s’està assentant una mica d’això. Potser encara et sents repetint alguna cosa que vas anomenar bonica fa una estona. Un compliment que vas deixar anar sense planejar-lo pot seguir sent veritat ara. Què t’has sorprès anomenant bonic avui, sense voler dir-ho en veu alta?'

const MERCURY_VENUS_TENSION_APPLYING_CA =
  'El cel diu que les paraules, la teva manera de pensar, i el que gaudeixes, el que valores, potser estan estirant cadascun cap al seu costat avui — Mercuri s’acosta a una quadratura amb la teva Venus. Potser et costa més del normal elogiar alguna cosa amb sinceritat, o dir el que realment t’agrada. La paraula justa potser arriba una mica tard. Què se t’ha fet més difícil elogiar amb sinceritat avui del que és habitual?'

const MERCURY_VENUS_TENSION_SEPARATING_CA =
  'El silenci d’avui sembla guardar el que queda d’una quadratura entre Mercuri i la teva Venus — les paraules, la teva manera de pensar, i el que gaudeixes, el que valores, estiraven cadascun cap al seu costat fa una estona, i això es va afluixant ara. Potser ara entens millor alguna cosa que no aconseguies elogiar amb sinceritat fa una estona. La paraula justa potser va arribar tard, però certa. Què veus més clar ara sobre el que realment t’agrada, comparat amb fa una estona?'

const MERCURY_VENUS_FLOW_APPLYING_CA =
  'Alguna cosa en l’aire d’avui apunta a una calma entre Mercuri i la teva Venus — les paraules, la teva manera de pensar, i el que gaudeixes, el que valores, s’apropen cada cop més, tot i que aquesta calma encara no hagi acabat d’arribar. Potser els compliments et surten sense donar-hi tantes voltes, i l’elogi sona sincer. Alguna cosa bonica pot quedar anomenada just quan la notes. Què t’ha sortit fàcil d’anomenar bonic avui, d’allò que normalment costa més?'

const MERCURY_VENUS_FLOW_SEPARATING_CA =
  'Alguna cosa en l’aire de fa una estona apuntava a una calma entre Mercuri i la teva Venus — les paraules, la teva manera de pensar, i el que gaudeixes, el que valores, es van apropar durant un temps, tot i que aquesta calma ja s’estigui allunyant. Alguna cosa que vas anomenar bonica sense esforç fa una estona pot continuar sent veritat, en veu baixa. Amb quina frase sobre alguna cosa bonica d’avui et voldries quedar?'

const MERCURY_VENUS_AXIS_APPLYING_PT_BR =
  "Mercúrio se aproxima de um aspecto com sua Vênus. Talvez você perceba com mais clareza a relação entre o que você diz e o que gosta ou valoriza. O que você diz combina com o que valoriza hoje?"

const MERCURY_VENUS_AXIS_SEPARATING_PT_BR =
  "O aspecto entre Mercúrio e sua Vênus já passou. Talvez você ainda perceba a relação entre o que você diz e o que gosta ou valoriza. Você notou alguma diferença entre suas palavras e o que importa para você?"

const MERCURY_VENUS_TENSION_APPLYING_PT_BR =
  "Mercúrio se aproxima de uma quadratura com sua Vênus. Talvez seja mais difícil conciliar o que você diz e o que gosta ou valoriza hoje. Há algo que você valoriza, mas tem dificuldade de dizer?"

const MERCURY_VENUS_TENSION_SEPARATING_PT_BR =
  "A quadratura entre Mercúrio e sua Vênus já passou. Talvez a tensão entre o que você diz e o que gosta ou valoriza comece a diminuir hoje. Ficou mais fácil falar do que é importante para você?"

const MERCURY_VENUS_FLOW_APPLYING_PT_BR =
  "Mercúrio se aproxima de um ângulo harmonioso com sua Vênus. Talvez seja mais fácil conciliar o que você diz e o que gosta ou valoriza hoje. Há algo importante que você pode dizer com menos esforço hoje?"

const MERCURY_VENUS_FLOW_SEPARATING_PT_BR =
  "O ângulo harmonioso entre Mercúrio e sua Vênus já passou. Talvez você ainda perceba mais facilidade entre o que você diz e o que gosta ou valoriza hoje. Houve uma conversa em que seus valores ficaram claros?"

const MERCURY_MARS_AXIS_APPLYING_EN =
  "Mercury is nearing a strong angle with your Mars today. There may be more overlap or contrast between what you say and what you want to do. You may speak up about an intention. What's been wanting to be said about something you're about to do today?"

const MERCURY_MARS_AXIS_SEPARATING_EN =
  "The strong angle between Mercury and your Mars has passed. You may still notice overlap or contrast between what you say and what you want to do. A recent conversation may still shape what you do next. Did you say something earlier that you are now ready to do?"

const MERCURY_MARS_TENSION_APPLYING_EN =
  "Mercury is approaching a tense angle with your Mars today. It may be harder to balance what you say and what you want to do. Your words and readiness to act may not line up. What's felt harder to line up with what you actually want to do today?"

const MERCURY_MARS_TENSION_SEPARATING_EN =
  "The tense angle between Mercury and your Mars has passed. Any strain between what you say and what you want to do may be easing. You may now know what you are ready to do. What feels easier to act on now than it did earlier today?"

const MERCURY_MARS_FLOW_APPLYING_EN =
  "Mercury is approaching an easy angle with your Mars today. What you say and what you want to do may work together more easily. It may be easier to say what you intend to do. What's felt easy to decide out loud today that usually takes more thought?"

const MERCURY_MARS_FLOW_SEPARATING_EN =
  "The easy angle between Mercury and your Mars has passed. You may still notice that what you say and what you want to do worked together. A recent decision you voiced may already be underway. What did you say out loud earlier today that you'd already started to do?"

const MERCURY_MARS_AXIS_APPLYING_ES =
  'Mercurio se acerca a un encuentro o una oposición con tu Marte. Puede que lo que piensas o dices y tus ganas de actuar coincidan o contrasten más de lo habitual durante esta semana. ¿Hay algo que quieras decir antes de dar un paso hoy?'

const MERCURY_MARS_AXIS_SEPARATING_ES =
  'El encuentro o la oposición entre Mercurio y tu Marte ya pasó. Puede que aún notes cómo lo que piensas o dices y tus ganas de actuar coincidieron o contrastaron esta semana. ¿Has podido decir algo que llevabas tiempo pensando hacer?'

const MERCURY_MARS_TENSION_APPLYING_ES =
  'Mercurio se acerca a una cuadratura con tu Marte. Puede que lo que piensas o dices y tus ganas de actuar entren en tensión esta semana. ¿Qué te ha costado hoy hacer coincidir con lo que realmente quieres hacer?'

const MERCURY_MARS_TENSION_SEPARATING_ES =
  'La cuadratura entre Mercurio y tu Marte ya pasó. Puede que la tensión entre lo que piensas o dices y tus ganas de actuar empiece a bajar esta semana. ¿Qué te resulta más fácil hacer ahora que hace un rato?'

const MERCURY_MARS_FLOW_APPLYING_ES =
  'Mercurio se acerca a un ángulo fácil con tu Marte. Puede que lo que piensas o dices y tus ganas de actuar se combinen con más facilidad esta semana. ¿Qué te ha resultado fácil decidir en voz alta hoy, de eso que normalmente pide más vueltas?'

const MERCURY_MARS_FLOW_SEPARATING_ES =
  'El ángulo fácil entre Mercurio y tu Marte ya pasó. Quizá te resulte más fácil combinar lo que piensas o dices y tus ganas de actuar esta semana. ¿Qué dijiste en voz alta hoy que ya habías empezado a hacer?'

const MERCURY_MARS_AXIS_APPLYING_CA =
  'L’ambient d’avui porta Mercuri entrant en contacte amb el teu Mart — les paraules, la teva manera de pensar, i el teu impuls, com empenys endavant, potser s’estan trobant, o fent-se front, més del que és habitual. Potser anomenes el que estàs a punt de fer més clar del que tenies previst. Es pot sentir com si el pla s’anunciés abans que decidissis dir-lo en veu alta. Què ha estat esperant per dir-se avui sobre alguna cosa que estàs a punt de fer?'

const MERCURY_MARS_AXIS_SEPARATING_CA =
  'L’ambient d’avui encara porta el creuament de Mercuri amb el teu Mart de fa una estona — les paraules, la teva manera de pensar, i el teu impuls, com empenys endavant, es van trobar o es van fer front llavors, i potser encara s’està assentant una mica d’això. Potser encara sents l’estirada d’alguna cosa que vas dir sobre el que estàs a punt de fer. Es pot sentir com si el teu pla atrapés per fi alguna cosa que ja havies dit en veu alta. Què et vas permetre dir per fi avui sobre el que estàs a punt de fer?'

const MERCURY_MARS_TENSION_APPLYING_CA =
  'El cel diu que les paraules, la teva manera de pensar, i el teu impuls, com empenys endavant, potser estan estirant cadascun cap al seu costat avui — Mercuri s’acosta a una quadratura amb el teu Mart. Potser vols dir una cosa mentre una part de tu ja té ganes de fer-ne una altra. La frase potser surt un pas per davant del que de debò estàs a punt de fer. Què t’ha costat avui de fer coincidir amb el que realment vols fer?'

const MERCURY_MARS_TENSION_SEPARATING_CA =
  'El silenci d’avui sembla guardar el que queda d’una quadratura entre Mercuri i el teu Mart — les paraules, la teva manera de pensar, i el teu impuls, com empenys endavant, estiraven cadascun cap al seu costat fa una estona, i això es va afluixant ara. Potser encara sents un rastre d’aquest desajust en alguna cosa que vas dir abans d’estar a punt de fer-la. Les paraules justes potser van arribar una mica tard, però a punt. Què et resulta més fàcil fer ara que fa una estona?'

const MERCURY_MARS_FLOW_APPLYING_CA =
  'Alguna cosa en l’aire d’avui apunta a una calma entre Mercuri i el teu Mart — les paraules, la teva manera de pensar, i el teu impuls, com empenys endavant, s’apropen cada cop més, tot i que aquesta calma encara no hagi acabat d’arribar. Potser les decisions es diuen gairebé soles, amb menys voltes de les habituals. Alguna cosa que decideixes en veu alta pot estar ja en marxa. Què t’ha sortit fàcil de decidir en veu alta avui, d’allò que normalment demana més voltes?'

const MERCURY_MARS_FLOW_SEPARATING_CA =
  'Alguna cosa en l’aire de fa una estona apuntava a una calma entre Mercuri i el teu Mart — les paraules, la teva manera de pensar, i el teu impuls, com empenys endavant, es van apropar durant un temps, tot i que aquesta calma ja s’estigui allunyant. Alguna cosa que vas decidir en veu alta sense esforç fa una estona pot continuar avançant en tu, en veu baixa. Què vas dir en veu alta avui que ja havies començat a fer?'

const MERCURY_MARS_AXIS_APPLYING_PT_BR =
  "Mercúrio se aproxima de um aspecto com seu Marte. Talvez você perceba com mais clareza a relação entre o que você diz e sua vontade de agir. Sua fala combina com o que quer fazer hoje?"

const MERCURY_MARS_AXIS_SEPARATING_PT_BR =
  "O aspecto entre Mercúrio e seu Marte já passou. Talvez você ainda perceba a relação entre o que você diz e sua vontade de agir. Você notou alguma diferença entre o que disse e o que fez?"

const MERCURY_MARS_TENSION_APPLYING_PT_BR =
  "Mercúrio se aproxima de uma quadratura com seu Marte. Talvez seja mais difícil conciliar o que você diz e sua vontade de agir hoje. Há algo que você quer fazer, mas ainda não consegue explicar?"

const MERCURY_MARS_TENSION_SEPARATING_PT_BR =
  "A quadratura entre Mercúrio e seu Marte já passou. Talvez a tensão entre o que você diz e sua vontade de agir comece a diminuir hoje. Ficou mais fácil alinhar suas palavras e suas ações?"

const MERCURY_MARS_FLOW_APPLYING_PT_BR =
  "Mercúrio se aproxima de um ângulo harmonioso com seu Marte. Talvez seja mais fácil conciliar o que você diz e sua vontade de agir hoje. Há um plano que você consegue explicar e começar hoje?"

const MERCURY_MARS_FLOW_SEPARATING_PT_BR =
  "O ângulo harmonioso entre Mercúrio e seu Marte já passou. Talvez você ainda perceba mais facilidade entre o que você diz e sua vontade de agir hoje. Houve uma conversa que facilitou um próximo passo?"

const VENUS_SUN_AXIS_APPLYING_EN =
  "Venus is nearing a strong angle with your Sun this week. There may be more overlap or contrast between what you enjoy and how you see yourself. You may find it easier to appreciate something about yourself. Is there something about yourself you have enjoyed lately?"

const VENUS_SUN_AXIS_SEPARATING_EN =
  "The strong angle between Venus and your Sun has passed. You may still notice overlap or contrast between what you enjoy and how you see yourself. A recent moment of self-acceptance may stay with you. Have you let yourself like something about you these last few days that you'd usually brush past?"

const VENUS_SUN_TENSION_APPLYING_EN =
  "Venus is approaching a tense angle with your Sun this week. It may be harder to balance what you enjoy and how you see yourself. A familiar source of pleasure may feel less satisfying. Has it been harder to appreciate yourself this week?"

const VENUS_SUN_TENSION_SEPARATING_EN =
  "The tense angle between Venus and your Sun has passed. Any strain between what you enjoy and how you see yourself may be easing. You may now see more clearly what you value about yourself. Has anything become clearer about what you actually want to like?"

const VENUS_SUN_AXIS_APPLYING_ES =
  'Venus se acerca a un encuentro o una oposición con tu Sol. Puede que lo que valoras y cómo te muestras coincidan o contrasten más de lo habitual durante esta semana. ¿Hay algo de ti que te resulte más fácil valorar estos días?'

const VENUS_SUN_AXIS_SEPARATING_ES =
  'El encuentro o la oposición entre Venus y tu Sol ya pasó. Puede que aún notes cómo lo que valoras y cómo te muestras coincidieron o contrastaron esta semana. ¿Te has permitido que te gustara algo de ti estos días que normalmente dejas pasar?'

const VENUS_SUN_TENSION_APPLYING_ES =
  'Venus se acerca a una cuadratura con tu Sol. Puede que lo que valoras y cómo te muestras entren en tensión esta semana. ¿Te ha costado más de lo normal disfrutar de ser tú esta semana?'

const VENUS_SUN_TENSION_SEPARATING_ES =
  'La cuadratura entre Venus y tu Sol ya pasó. Puede que la tensión entre lo que valoras y cómo te muestras empiece a bajar esta semana. ¿Se ha aclarado algo sobre lo que de verdad quieres que te guste?'

const VENUS_SUN_AXIS_APPLYING_CA =
  'L’ambient d’aquests dies porta Venus entrant en contacte amb el teu Sol aquesta setmana — el que gaudeixes, el que valores, i com et mostres, potser s’estan trobant, o fent-se front, més del que és habitual. Gaudir i ser tu mateix poden començar a sentir-se com la mateixa cosa. És una mica com agradar-te en mirar-te al mirall sense haver-t’hi d’esforçar. Hi ha alguna cosa de tu que darrerament demani que en gaudeixis?'

const VENUS_SUN_AXIS_SEPARATING_CA =
  'L’ambient d’aquests dies encara porta el creuament de Venus amb el teu Sol de fa uns dies — el que gaudeixes, el que valores, i com et mostres, es van trobar o es van fer front llavors, i potser encara s’està assentant una mica d’això. Potser et tractes amb una mica més de tendresa de l’habitual. T’has permès que t’agradés alguna cosa de tu aquests dies que normalment deixes passar?'

const VENUS_SUN_TENSION_APPLYING_CA =
  'El cel diu que el que gaudeixes, el que valores, i com et mostres potser estan estirant cadascun cap al seu costat aquesta setmana — Venus s’acosta a un angle tens amb el teu Sol. Alguna cosa que de debò t’agrada potser no se sent del tot benvinguda en qui ets avui. És una mica com portar a casa alguna cosa que t’encanta i preguntar-te si hi encaixa. T’ha costat més del normal gaudir de ser tu aquesta setmana?'

const VENUS_SUN_TENSION_SEPARATING_CA =
  'El silenci d’aquests dies sembla guardar el que queda d’un angle tens entre Venus i el teu Sol — el que gaudeixes, el que valores, i com et mostres estiraven cadascun cap al seu costat fa uns dies, i això es va afluixant ara. Potser veus amb més claredat què no acabava de sentir-se benvingut sent tu. Alguna cosa que llavors se sentia una mica fora de lloc potser hi encaixa millor ara. S’ha aclarit alguna cosa sobre el que de debò vols que t’agradi?'

const VENUS_SUN_AXIS_APPLYING_PT_BR =
  "Vênus se aproxima de um aspecto com seu Sol. Talvez você perceba com mais clareza a relação entre o que você gosta e a forma como se mostra. O que você gosta combina com a forma como se apresenta?"

const VENUS_SUN_AXIS_SEPARATING_PT_BR =
  "O aspecto entre Vênus e seu Sol já passou. Talvez você ainda perceba a relação entre o que você gosta e a forma como se mostra. Você notou alguma diferença entre seus gostos e a imagem que passou?"

const VENUS_SUN_TENSION_APPLYING_PT_BR =
  "Vênus se aproxima de uma quadratura com seu Sol. Talvez seja mais difícil conciliar o que você gosta e a forma como se mostra nesta semana. Há algo de que gosta, mas não quer mostrar a todos?"

const VENUS_SUN_TENSION_SEPARATING_PT_BR =
  "A quadratura entre Vênus e seu Sol já passou. Talvez a tensão entre o que você gosta e a forma como se mostra comece a diminuir nesta semana. Ficou mais fácil mostrar aquilo de que você gosta?"

const VENUS_MOON_AXIS_APPLYING_EN =
  "Venus is nearing a strong angle with your Moon this week. There may be more overlap or contrast between what you enjoy and how you feel. You may notice what comforts you. Has anything in your day felt comforting?"

const VENUS_MOON_AXIS_SEPARATING_EN =
  "The strong angle between Venus and your Moon has passed. You may still notice overlap or contrast between what you enjoy and how you feel. A small moment of comfort may stay with you. Have you noticed anything gentle recently that you might not have named at the time?"

const VENUS_MOON_TENSION_APPLYING_EN =
  "Venus is approaching a tense angle with your Moon this week. It may be harder to balance what you enjoy and how you feel. What you enjoy may not match what you need. Has something you usually enjoy felt less comforting this week?"

const VENUS_MOON_TENSION_SEPARATING_EN =
  "The tense angle between Venus and your Moon has passed. Any strain between what you enjoy and how you feel may be easing. You may now understand what kind of comfort you wanted. Has anything become clearer about what you actually wanted to feel?"

const VENUS_MOON_FLOW_APPLYING_EN =
  "Venus is approaching an easy angle with your Moon this week. What you enjoy and how you feel may work together more easily. It may be easier to receive something kind. Has anything in how you're feeling been easier to enjoy this week than it usually is?"

const VENUS_MOON_FLOW_SEPARATING_EN =
  "The easy angle between Venus and your Moon has passed. You may still notice that what you enjoy and how you feel worked together. A recent moment of care may still matter. Have you let yourself receive something this week that you might otherwise have held off?"

const VENUS_MOON_AXIS_APPLYING_ES =
  'Venus se acerca a un encuentro o una oposición con tu Luna. Puede que lo que valoras y lo que sientes coincidan o contrasten más de lo habitual durante esta semana. ¿Has notado algo agradable en cómo te sientes estos días?'

const VENUS_MOON_AXIS_SEPARATING_ES =
  'El encuentro o la oposición entre Venus y tu Luna ya pasó. Puede que aún notes cómo lo que valoras y lo que sientes coincidieron o contrastaron esta semana. ¿Has notado algo amable recientemente que quizás no nombraste en el momento?'

const VENUS_MOON_TENSION_APPLYING_ES =
  'Venus se acerca a una cuadratura con tu Luna. Puede que lo que valoras y lo que sientes entren en tensión esta semana. ¿Te ha costado más de lo normal disfrutar de cómo te sientes esta semana?'

const VENUS_MOON_TENSION_SEPARATING_ES =
  'La cuadratura entre Venus y tu Luna ya pasó. Puede que la tensión entre lo que valoras y lo que sientes empiece a bajar esta semana. ¿Se ha aclarado algo sobre lo que de verdad querías sentir?'

const VENUS_MOON_FLOW_APPLYING_ES =
  'Venus se acerca a un ángulo fácil con tu Luna. Puede que lo que valoras y lo que sientes se combinen con más facilidad esta semana. ¿Te ha resultado más fácil disfrutar de tus sentimientos esta semana de lo que suele serlo?'

const VENUS_MOON_FLOW_SEPARATING_ES =
  'El ángulo fácil entre Venus y tu Luna ya pasó. Quizá te resulte más fácil combinar lo que valoras y lo que sientes esta semana. ¿Te has permitido recibir algo esta semana que otro día habrías dejado pasar?'

const VENUS_MOON_AXIS_APPLYING_CA =
  'L’ambient d’aquests dies porta Venus entrant en contacte amb la teva Lluna aquesta setmana — el que gaudeixes, el que valores, i com et sents, el teu clima interior, potser s’estan trobant, o fent-se front, més del que és habitual. Els dies poden anar una mica més dolços del normal. És una mica com un gest amable que arriba just quan el necessitaves. Hi ha alguna cosa en com et sents que darrerament demani que en gaudeixis?'

const VENUS_MOON_AXIS_SEPARATING_CA =
  'L’ambient d’aquests dies encara porta el creuament de Venus amb la teva Lluna de fa uns dies — el que gaudeixes, el que valores, i com et sents, el teu clima interior, es van trobar o es van fer front llavors, i potser encara s’està assentant una mica d’això. Aquests últims dies poden haver estat més suaus del que esperaves. Has notat alguna cosa amable darrerament que potser no vas anomenar en el moment?'

const VENUS_MOON_TENSION_APPLYING_CA =
  'El cel diu que el que gaudeixes, el que valores, i com et sents, el teu clima interior, potser estan estirant cadascun cap al seu costat aquesta setmana — Venus s’acosta a un angle tens amb la teva Lluna. El que suavitzaria el dia potser no és exactament el que sents per dins. És una mica com que t’ofereixin postres quan el que necessitaves era silenci. T’ha costat més del normal gaudir de com et sents aquesta setmana?'

const VENUS_MOON_TENSION_SEPARATING_CA =
  'El silenci d’aquests dies sembla guardar el que queda d’un angle tens entre Venus i la teva Lluna — el que gaudeixes, el que valores, i com et sents, el teu clima interior, estiraven cadascun cap al seu costat fa uns dies, i això es va afluixant ara. Potser veus amb més claredat què no acabava d’encaixar per dins. Alguna cosa que llavors se sentia una mica fora de lloc potser té ara més sentit. S’ha aclarit alguna cosa sobre el que de debò volies sentir?'

const VENUS_MOON_FLOW_APPLYING_CA =
  'Alguna cosa en l’aire d’avui apunta a una calma entre Venus i la teva Lluna aquesta setmana — el que gaudeixes, el que valores, i com et sents, el teu clima interior, s’apropen cada cop més, tot i que aquesta calma encara no hagi acabat d’arribar. Gaudir de com et sents et pot costar menys esforç de l’habitual. És una mica com si el dia t’oferís just el que et faria bé. T’ha resultat més fàcil gaudir dels teus sentiments aquesta setmana del que sol ser-ho?'

const VENUS_MOON_FLOW_SEPARATING_CA =
  'Alguna cosa en l’aire d’aquests últims dies apuntava a una calma entre Venus i la teva Lluna — el que gaudeixes, el que valores, i com et sents, el teu clima interior, es van apropar durant un temps, tot i que aquesta calma ja s’estigui allunyant. Potser alguna cosa que va arribar amb suavitat a com et senties continua sent certa, en veu baixa. T’has permès rebre alguna cosa aquesta setmana que un altre dia hauries deixat passar?'

const VENUS_MOON_AXIS_APPLYING_PT_BR =
  "Vênus se aproxima de um aspecto com sua Lua. Talvez você perceba com mais clareza a relação entre o que você gosta e o que sente. Nesta semana, seus gostos combinam com o que sente?"

const VENUS_MOON_AXIS_SEPARATING_PT_BR =
  "O aspecto entre Vênus e sua Lua já passou. Talvez você ainda perceba a relação entre o que você gosta e o que sente. Você notou alguma diferença entre o que queria e o que sentia?"

const VENUS_MOON_TENSION_APPLYING_PT_BR =
  "Vênus se aproxima de uma quadratura com sua Lua. Talvez seja mais difícil conciliar o que você gosta e o que sente nesta semana. Há algo de que você gosta, mas não lhe faz bem agora?"

const VENUS_MOON_TENSION_SEPARATING_PT_BR =
  "A quadratura entre Vênus e sua Lua já passou. Talvez a tensão entre o que você gosta e o que sente comece a diminuir nesta semana. Você entende melhor a diferença entre gostar de algo e precisar disso?"

const VENUS_MOON_FLOW_APPLYING_PT_BR =
  "Vênus se aproxima de um ângulo harmonioso com sua Lua. Talvez seja mais fácil conciliar o que você gosta e o que sente nesta semana. Há algo simples que pode fazer bem a você nesta semana?"

const VENUS_MOON_FLOW_SEPARATING_PT_BR =
  "O ângulo harmonioso entre Vênus e sua Lua já passou. Talvez você ainda perceba mais facilidade entre o que você gosta e o que sente nesta semana. Houve algum momento em que aproveitou algo sem esforço?"

export const aspectArchetypes: AspectArchetypeBody = {
  sun__mercury: {
    axis: {
      applying: { en: SUN_MERCURY_AXIS_APPLYING_EN, es: SUN_MERCURY_AXIS_APPLYING_ES, 'pt-br': SUN_MERCURY_AXIS_APPLYING_PT_BR },
      separating: { en: SUN_MERCURY_AXIS_SEPARATING_EN, es: SUN_MERCURY_AXIS_SEPARATING_ES, 'pt-br': SUN_MERCURY_AXIS_SEPARATING_PT_BR },
    },
    tension: {
      applying: { en: SUN_MERCURY_TENSION_APPLYING_EN, es: SUN_MERCURY_TENSION_APPLYING_ES, 'pt-br': SUN_MERCURY_TENSION_APPLYING_PT_BR },
      separating: { en: SUN_MERCURY_TENSION_SEPARATING_EN, es: SUN_MERCURY_TENSION_SEPARATING_ES, 'pt-br': SUN_MERCURY_TENSION_SEPARATING_PT_BR },
    },
    flow: {
      applying: { en: SUN_MERCURY_FLOW_APPLYING_EN, es: SUN_MERCURY_FLOW_APPLYING_ES, 'pt-br': SUN_MERCURY_FLOW_APPLYING_PT_BR },
      separating: { en: SUN_MERCURY_FLOW_SEPARATING_EN, es: SUN_MERCURY_FLOW_SEPARATING_ES, 'pt-br': SUN_MERCURY_FLOW_SEPARATING_PT_BR },
    },
  },
  sun__venus: {
    tension: {
      applying: { en: SUN_VENUS_TENSION_APPLYING_EN, es: SUN_VENUS_TENSION_APPLYING_ES, 'pt-br': SUN_VENUS_TENSION_APPLYING_PT_BR },
      separating: { en: SUN_VENUS_TENSION_SEPARATING_EN, es: SUN_VENUS_TENSION_SEPARATING_ES, 'pt-br': SUN_VENUS_TENSION_SEPARATING_PT_BR },
    },
  },
  sun__mars: {
    axis: {
      applying: { en: SUN_MARS_AXIS_APPLYING_EN, es: SUN_MARS_AXIS_APPLYING_ES, 'pt-br': SUN_MARS_AXIS_APPLYING_PT_BR },
      separating: { en: SUN_MARS_AXIS_SEPARATING_EN, es: SUN_MARS_AXIS_SEPARATING_ES, 'pt-br': SUN_MARS_AXIS_SEPARATING_PT_BR },
    },
    tension: {
      applying: { en: SUN_MARS_TENSION_APPLYING_EN, es: SUN_MARS_TENSION_APPLYING_ES, 'pt-br': SUN_MARS_TENSION_APPLYING_PT_BR },
      separating: { en: SUN_MARS_TENSION_SEPARATING_EN, es: SUN_MARS_TENSION_SEPARATING_ES, 'pt-br': SUN_MARS_TENSION_SEPARATING_PT_BR },
    },
    flow: {
      applying: { en: SUN_MARS_FLOW_APPLYING_EN, es: SUN_MARS_FLOW_APPLYING_ES, 'pt-br': SUN_MARS_FLOW_APPLYING_PT_BR },
      separating: { en: SUN_MARS_FLOW_SEPARATING_EN, es: SUN_MARS_FLOW_SEPARATING_ES, 'pt-br': SUN_MARS_FLOW_SEPARATING_PT_BR },
    },
  },
  sun__asc: {
    axis: {
      applying: { en: SUN_ASC_AXIS_APPLYING_EN, es: SUN_ASC_AXIS_APPLYING_ES, 'pt-br': SUN_ASC_AXIS_APPLYING_PT_BR },
      separating: { en: SUN_ASC_AXIS_SEPARATING_EN, es: SUN_ASC_AXIS_SEPARATING_ES, 'pt-br': SUN_ASC_AXIS_SEPARATING_PT_BR },
    },
    tension: {
      applying: { en: SUN_ASC_TENSION_APPLYING_EN, es: SUN_ASC_TENSION_APPLYING_ES, 'pt-br': SUN_ASC_TENSION_APPLYING_PT_BR },
      separating: { en: SUN_ASC_TENSION_SEPARATING_EN, es: SUN_ASC_TENSION_SEPARATING_ES, 'pt-br': SUN_ASC_TENSION_SEPARATING_PT_BR },
    },
    flow: {
      applying: { en: SUN_ASC_FLOW_APPLYING_EN, es: SUN_ASC_FLOW_APPLYING_ES, 'pt-br': SUN_ASC_FLOW_APPLYING_PT_BR },
      separating: { en: SUN_ASC_FLOW_SEPARATING_EN, es: SUN_ASC_FLOW_SEPARATING_ES, 'pt-br': SUN_ASC_FLOW_SEPARATING_PT_BR },
    },
  },
  sun__mc: {
    axis: {
      applying: { en: SUN_MC_AXIS_APPLYING_EN, es: SUN_MC_AXIS_APPLYING_ES, 'pt-br': SUN_MC_AXIS_APPLYING_PT_BR },
      separating: { en: SUN_MC_AXIS_SEPARATING_EN, es: SUN_MC_AXIS_SEPARATING_ES, 'pt-br': SUN_MC_AXIS_SEPARATING_PT_BR },
    },
    tension: {
      applying: { en: SUN_MC_TENSION_APPLYING_EN, es: SUN_MC_TENSION_APPLYING_ES, 'pt-br': SUN_MC_TENSION_APPLYING_PT_BR },
      separating: { en: SUN_MC_TENSION_SEPARATING_EN, es: SUN_MC_TENSION_SEPARATING_ES, 'pt-br': SUN_MC_TENSION_SEPARATING_PT_BR },
    },
    flow: {
      applying: { en: SUN_MC_FLOW_APPLYING_EN, es: SUN_MC_FLOW_APPLYING_ES, 'pt-br': SUN_MC_FLOW_APPLYING_PT_BR },
      separating: { en: SUN_MC_FLOW_SEPARATING_EN, es: SUN_MC_FLOW_SEPARATING_ES, 'pt-br': SUN_MC_FLOW_SEPARATING_PT_BR },
    },
  },
  moon__sun: {
    tension: {
      applying: { en: MOON_SUN_TENSION_APPLYING_EN, es: MOON_SUN_TENSION_APPLYING_ES, 'pt-br': MOON_SUN_TENSION_APPLYING_PT_BR },
      separating: { en: MOON_SUN_TENSION_SEPARATING_EN, es: MOON_SUN_TENSION_SEPARATING_ES, 'pt-br': MOON_SUN_TENSION_SEPARATING_PT_BR },
    },
  },
  moon__mercury: {
    axis: {
      applying: { en: MOON_MERCURY_AXIS_APPLYING_EN, es: MOON_MERCURY_AXIS_APPLYING_ES, 'pt-br': MOON_MERCURY_AXIS_APPLYING_PT_BR },
      separating: { en: MOON_MERCURY_AXIS_SEPARATING_EN, es: MOON_MERCURY_AXIS_SEPARATING_ES, 'pt-br': MOON_MERCURY_AXIS_SEPARATING_PT_BR },
    },
    tension: {
      applying: { en: MOON_MERCURY_TENSION_APPLYING_EN, es: MOON_MERCURY_TENSION_APPLYING_ES, 'pt-br': MOON_MERCURY_TENSION_APPLYING_PT_BR },
      separating: { en: MOON_MERCURY_TENSION_SEPARATING_EN, es: MOON_MERCURY_TENSION_SEPARATING_ES, 'pt-br': MOON_MERCURY_TENSION_SEPARATING_PT_BR },
    },
    flow: {
      applying: { en: MOON_MERCURY_FLOW_APPLYING_EN, es: MOON_MERCURY_FLOW_APPLYING_ES, 'pt-br': MOON_MERCURY_FLOW_APPLYING_PT_BR },
      separating: { en: MOON_MERCURY_FLOW_SEPARATING_EN, es: MOON_MERCURY_FLOW_SEPARATING_ES, 'pt-br': MOON_MERCURY_FLOW_SEPARATING_PT_BR },
    },
  },
  moon__venus: {
    axis: {
      applying: { en: MOON_VENUS_AXIS_APPLYING_EN, es: MOON_VENUS_AXIS_APPLYING_ES, 'pt-br': MOON_VENUS_AXIS_APPLYING_PT_BR },
      separating: { en: MOON_VENUS_AXIS_SEPARATING_EN, es: MOON_VENUS_AXIS_SEPARATING_ES, 'pt-br': MOON_VENUS_AXIS_SEPARATING_PT_BR },
    },
    tension: {
      applying: { en: MOON_VENUS_TENSION_APPLYING_EN, es: MOON_VENUS_TENSION_APPLYING_ES, 'pt-br': MOON_VENUS_TENSION_APPLYING_PT_BR },
      separating: { en: MOON_VENUS_TENSION_SEPARATING_EN, es: MOON_VENUS_TENSION_SEPARATING_ES, 'pt-br': MOON_VENUS_TENSION_SEPARATING_PT_BR },
    },
  },
  moon__mars: {
    axis: {
      applying: { en: MOON_MARS_AXIS_APPLYING_EN, es: MOON_MARS_AXIS_APPLYING_ES, 'pt-br': MOON_MARS_AXIS_APPLYING_PT_BR },
      separating: { en: MOON_MARS_AXIS_SEPARATING_EN, es: MOON_MARS_AXIS_SEPARATING_ES, 'pt-br': MOON_MARS_AXIS_SEPARATING_PT_BR },
    },
    tension: {
      applying: { en: MOON_MARS_TENSION_APPLYING_EN, es: MOON_MARS_TENSION_APPLYING_ES, 'pt-br': MOON_MARS_TENSION_APPLYING_PT_BR },
      separating: { en: MOON_MARS_TENSION_SEPARATING_EN, es: MOON_MARS_TENSION_SEPARATING_ES, 'pt-br': MOON_MARS_TENSION_SEPARATING_PT_BR },
    },
    flow: {
      applying: { en: MOON_MARS_FLOW_APPLYING_EN, es: MOON_MARS_FLOW_APPLYING_ES, 'pt-br': MOON_MARS_FLOW_APPLYING_PT_BR },
      separating: { en: MOON_MARS_FLOW_SEPARATING_EN, es: MOON_MARS_FLOW_SEPARATING_ES, 'pt-br': MOON_MARS_FLOW_SEPARATING_PT_BR },
    },
  },
  moon__asc: {
    axis: {
      applying: { en: MOON_ASC_AXIS_APPLYING_EN, es: MOON_ASC_AXIS_APPLYING_ES, 'pt-br': MOON_ASC_AXIS_APPLYING_PT_BR },
      separating: { en: MOON_ASC_AXIS_SEPARATING_EN, es: MOON_ASC_AXIS_SEPARATING_ES, 'pt-br': MOON_ASC_AXIS_SEPARATING_PT_BR },
    },
    tension: {
      applying: { en: MOON_ASC_TENSION_APPLYING_EN, es: MOON_ASC_TENSION_APPLYING_ES, 'pt-br': MOON_ASC_TENSION_APPLYING_PT_BR },
      separating: { en: MOON_ASC_TENSION_SEPARATING_EN, es: MOON_ASC_TENSION_SEPARATING_ES, 'pt-br': MOON_ASC_TENSION_SEPARATING_PT_BR },
    },
    flow: {
      applying: { en: MOON_ASC_FLOW_APPLYING_EN, es: MOON_ASC_FLOW_APPLYING_ES, 'pt-br': MOON_ASC_FLOW_APPLYING_PT_BR },
      separating: { en: MOON_ASC_FLOW_SEPARATING_EN, es: MOON_ASC_FLOW_SEPARATING_ES, 'pt-br': MOON_ASC_FLOW_SEPARATING_PT_BR },
    },
  },
  mercury__sun: {
    axis: {
      applying: { en: MERCURY_SUN_AXIS_APPLYING_EN, es: MERCURY_SUN_AXIS_APPLYING_ES, 'pt-br': MERCURY_SUN_AXIS_APPLYING_PT_BR },
      separating: { en: MERCURY_SUN_AXIS_SEPARATING_EN, es: MERCURY_SUN_AXIS_SEPARATING_ES, 'pt-br': MERCURY_SUN_AXIS_SEPARATING_PT_BR },
    },
    tension: {
      applying: { en: MERCURY_SUN_TENSION_APPLYING_EN, es: MERCURY_SUN_TENSION_APPLYING_ES, 'pt-br': MERCURY_SUN_TENSION_APPLYING_PT_BR },
      separating: { en: MERCURY_SUN_TENSION_SEPARATING_EN, es: MERCURY_SUN_TENSION_SEPARATING_ES, 'pt-br': MERCURY_SUN_TENSION_SEPARATING_PT_BR },
    },
    flow: {
      applying: { en: MERCURY_SUN_FLOW_APPLYING_EN, es: MERCURY_SUN_FLOW_APPLYING_ES, 'pt-br': MERCURY_SUN_FLOW_APPLYING_PT_BR },
      separating: { en: MERCURY_SUN_FLOW_SEPARATING_EN, es: MERCURY_SUN_FLOW_SEPARATING_ES, 'pt-br': MERCURY_SUN_FLOW_SEPARATING_PT_BR },
    },
  },
  mercury__moon: {
    axis: {
      applying: { en: MERCURY_MOON_AXIS_APPLYING_EN, es: MERCURY_MOON_AXIS_APPLYING_ES, 'pt-br': MERCURY_MOON_AXIS_APPLYING_PT_BR },
      separating: { en: MERCURY_MOON_AXIS_SEPARATING_EN, es: MERCURY_MOON_AXIS_SEPARATING_ES, 'pt-br': MERCURY_MOON_AXIS_SEPARATING_PT_BR },
    },
    tension: {
      applying: { en: MERCURY_MOON_TENSION_APPLYING_EN, es: MERCURY_MOON_TENSION_APPLYING_ES, 'pt-br': MERCURY_MOON_TENSION_APPLYING_PT_BR },
      separating: { en: MERCURY_MOON_TENSION_SEPARATING_EN, es: MERCURY_MOON_TENSION_SEPARATING_ES, 'pt-br': MERCURY_MOON_TENSION_SEPARATING_PT_BR },
    },
    flow: {
      applying: { en: MERCURY_MOON_FLOW_APPLYING_EN, es: MERCURY_MOON_FLOW_APPLYING_ES, 'pt-br': MERCURY_MOON_FLOW_APPLYING_PT_BR },
      separating: { en: MERCURY_MOON_FLOW_SEPARATING_EN, es: MERCURY_MOON_FLOW_SEPARATING_ES, 'pt-br': MERCURY_MOON_FLOW_SEPARATING_PT_BR },
    },
  },
  mercury__venus: {
    axis: {
      applying: { en: MERCURY_VENUS_AXIS_APPLYING_EN, es: MERCURY_VENUS_AXIS_APPLYING_ES, 'pt-br': MERCURY_VENUS_AXIS_APPLYING_PT_BR },
      separating: { en: MERCURY_VENUS_AXIS_SEPARATING_EN, es: MERCURY_VENUS_AXIS_SEPARATING_ES, 'pt-br': MERCURY_VENUS_AXIS_SEPARATING_PT_BR },
    },
    tension: {
      applying: { en: MERCURY_VENUS_TENSION_APPLYING_EN, es: MERCURY_VENUS_TENSION_APPLYING_ES, 'pt-br': MERCURY_VENUS_TENSION_APPLYING_PT_BR },
      separating: { en: MERCURY_VENUS_TENSION_SEPARATING_EN, es: MERCURY_VENUS_TENSION_SEPARATING_ES, 'pt-br': MERCURY_VENUS_TENSION_SEPARATING_PT_BR },
    },
    flow: {
      applying: { en: MERCURY_VENUS_FLOW_APPLYING_EN, es: MERCURY_VENUS_FLOW_APPLYING_ES, 'pt-br': MERCURY_VENUS_FLOW_APPLYING_PT_BR },
      separating: { en: MERCURY_VENUS_FLOW_SEPARATING_EN, es: MERCURY_VENUS_FLOW_SEPARATING_ES, 'pt-br': MERCURY_VENUS_FLOW_SEPARATING_PT_BR },
    },
  },
  mercury__mars: {
    axis: {
      applying: { en: MERCURY_MARS_AXIS_APPLYING_EN, es: MERCURY_MARS_AXIS_APPLYING_ES, 'pt-br': MERCURY_MARS_AXIS_APPLYING_PT_BR },
      separating: { en: MERCURY_MARS_AXIS_SEPARATING_EN, es: MERCURY_MARS_AXIS_SEPARATING_ES, 'pt-br': MERCURY_MARS_AXIS_SEPARATING_PT_BR },
    },
    tension: {
      applying: { en: MERCURY_MARS_TENSION_APPLYING_EN, es: MERCURY_MARS_TENSION_APPLYING_ES, 'pt-br': MERCURY_MARS_TENSION_APPLYING_PT_BR },
      separating: { en: MERCURY_MARS_TENSION_SEPARATING_EN, es: MERCURY_MARS_TENSION_SEPARATING_ES, 'pt-br': MERCURY_MARS_TENSION_SEPARATING_PT_BR },
    },
    flow: {
      applying: { en: MERCURY_MARS_FLOW_APPLYING_EN, es: MERCURY_MARS_FLOW_APPLYING_ES, 'pt-br': MERCURY_MARS_FLOW_APPLYING_PT_BR },
      separating: { en: MERCURY_MARS_FLOW_SEPARATING_EN, es: MERCURY_MARS_FLOW_SEPARATING_ES, 'pt-br': MERCURY_MARS_FLOW_SEPARATING_PT_BR },
    },
  },
  venus__sun: {
    axis: {
      applying: { en: VENUS_SUN_AXIS_APPLYING_EN, es: VENUS_SUN_AXIS_APPLYING_ES, 'pt-br': VENUS_SUN_AXIS_APPLYING_PT_BR },
      separating: { en: VENUS_SUN_AXIS_SEPARATING_EN, es: VENUS_SUN_AXIS_SEPARATING_ES, 'pt-br': VENUS_SUN_AXIS_SEPARATING_PT_BR },
    },
    tension: {
      applying: { en: VENUS_SUN_TENSION_APPLYING_EN, es: VENUS_SUN_TENSION_APPLYING_ES, 'pt-br': VENUS_SUN_TENSION_APPLYING_PT_BR },
      separating: { en: VENUS_SUN_TENSION_SEPARATING_EN, es: VENUS_SUN_TENSION_SEPARATING_ES, 'pt-br': VENUS_SUN_TENSION_SEPARATING_PT_BR },
    },
  },
  venus__moon: {
    axis: {
      applying: { en: VENUS_MOON_AXIS_APPLYING_EN, es: VENUS_MOON_AXIS_APPLYING_ES, 'pt-br': VENUS_MOON_AXIS_APPLYING_PT_BR },
      separating: { en: VENUS_MOON_AXIS_SEPARATING_EN, es: VENUS_MOON_AXIS_SEPARATING_ES, 'pt-br': VENUS_MOON_AXIS_SEPARATING_PT_BR },
    },
    tension: {
      applying: { en: VENUS_MOON_TENSION_APPLYING_EN, es: VENUS_MOON_TENSION_APPLYING_ES, 'pt-br': VENUS_MOON_TENSION_APPLYING_PT_BR },
      separating: { en: VENUS_MOON_TENSION_SEPARATING_EN, es: VENUS_MOON_TENSION_SEPARATING_ES, 'pt-br': VENUS_MOON_TENSION_SEPARATING_PT_BR },
    },
    flow: {
      applying: { en: VENUS_MOON_FLOW_APPLYING_EN, es: VENUS_MOON_FLOW_APPLYING_ES, 'pt-br': VENUS_MOON_FLOW_APPLYING_PT_BR },
      separating: { en: VENUS_MOON_FLOW_SEPARATING_EN, es: VENUS_MOON_FLOW_SEPARATING_ES, 'pt-br': VENUS_MOON_FLOW_SEPARATING_PT_BR },
    },
  },
}
