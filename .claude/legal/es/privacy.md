# Tides — Política de privacidad

**Última actualización:** 2026-11-19
**Versión:** 1.16.1
**Contacto:** hello@example.com

---

## En resumen

Hemos intentado escribir esto de forma que puedas leerlo de verdad. Aquí tienes los puntos principales:

- Tides guarda tus registros de ánimo, lo que escribes y la fecha y el lugar aproximado asociados a un registro cuando permites la ubicación. Solo en Android puedes elegir una capa astrológica y dar fecha, hora y lugar de nacimiento; iPhone no los pide ni los muestra. La ubicación se lee solo mientras la app está abierta. Cualquiera de los dos teléfonos puede dar una lectura precisa para buscar el nombre de un lugar con Apple o el proveedor de ubicación del dispositivo Android. Las coordenadas enviadas a Tides y guardadas desde este cambio se redondean a una cuadrícula de 0,03 grados. Con el tiempo, las entradas con lugar forman un historial aproximado de dónde escribiste. La Sección 3.4 explica la elección, los destinatarios, los lugares guardados y cómo pedirnos que los borremos. También usamos el lugar guardado en tu cuenta para el recuento anónimo del cielo colectivo descrito allí.
- **Aceptas lo que describe esta política cuando aceptas nuestros Términos
  de uso y esta política, y esa aceptación incluye información sobre tu
  salud.** Lo que escribes en Tides puede tratar de tu salud, y semanas de
  registros de ánimo pueden decir algo sobre cómo has estado, así que
  tratamos tu diario como información sobre tu salud, por precaución. La
  condición en la que nos basamos es tu consentimiento explícito. Una cuenta
  nueva lo da al iniciar sesión. Una cuenta creada antes de la versión que
  estás leyendo lo da al tocar **Aceptar** en la pantalla de la app que
  muestra lo que ha cambiado. Cubre tu diario, las lecturas con IA mientras estén
  activadas y *Lo que Tides va notando* si lo activas. Si eliges **Ahora
  no**, puedes seguir leyendo tu diario durante 30 días, y después
  eliminamos tu cuenta. Tides es para personas de 16 años o más. La
  **Sección 2-bis** lo explica todo, también cómo retirarlo.
- Hay tres formas de iniciar sesión, y una de ellas es nueva. En Android
  puedes usar **Iniciar sesión con Google** o una **dirección de correo y una
  contraseña**. En iPhone puedes usar **Iniciar sesión con Apple**, Iniciar
  sesión con Google o una dirección de correo y una contraseña —Apple se sigue
  ofreciendo primero—. Con Apple o con Google recibimos tu dirección de
  correo, un identificador de la cuenta con la que has entrado y, cuando el
  proveedor nos lo da, tu nombre; **nunca vemos tu contraseña de Apple ni la
  de Google**, y si usas **Hide My Email** de Apple tampoco llegamos a saber
  nunca tu dirección real. Con una dirección de correo y una contraseña no hay
  ningún proveedor en medio: escribes las dos y **la contraseña la guardamos
  nosotros** —no la contraseña, sino un hash de una sola dirección hecho con
  scrypt, del que la contraseña no se puede volver a leer, ni por nosotros ni
  por nadie que se llevara la base de datos—. Es el primer secreto de inicio
  de sesión tuyo que Tides ha guardado nunca, y preferimos decirlo con
  claridad antes que dejar que llegue sin avisar. La Sección 3.1 expone las
  tres, incluida la única credencial de Apple que guardamos y que no es un
  identificador.
- **Así que Tides ahora te envía correos, cosa que antes no hacía nunca.**
  Tres cosas y ninguna más: un código de seis dígitos para confirmar tu
  dirección; un código de seis dígitos para poner una contraseña nueva cuando
  has perdido la tuya; y, cuando alguien intenta crear una cuenta nueva en una
  dirección que ya tiene una, un aviso breve a esa dirección diciéndolo y
  explicando cómo entrar. Cada uno de los códigos es un número que vuelves a
  escribir en la app: sin enlaces que pulsar, sin página web, sin ninguna
  imagen que nos informe de que lo has abierto. No hay correo de bienvenida,
  ni boletín, ni resumen, ni recordatorio por correo, ni nada que
  llamaríamos marketing, y la Sección 4 lo convierte en una promesa y no en
  una descripción. El correo lo transporta por encargo nuestro **Resend**, que
  es nuevo en este documento y se describe en la Sección 6.6-bis; recibe la
  dirección y el mensaje, y nada más de ti.
- Cuando las lecturas con IA están activadas (de serie en Android; en iPhone primero decides), enviamos lo que escribes en una entrada a OpenAI, en Estados Unidos, en llamadas separadas, para cuatro cosas: escribir tu lectura del día; sacar de la entrada un registro breve de qué trataba, con los nombres de las personas y los lugares que aparecen en ella y fragmentos breves de lo que escribiste, palabra por palabra; responder a una respuesta tuya debajo de la lectura, si la escribes; y hacer una comprobación de seguridad en busca de señales de autolesión. La **Sección 6.4** enumera lo que envía cada llamada. Con las lecturas con IA activadas, una lectura puede ofrecer una interpretación tentativa de una relación o una duda en lo que has escrito hoy o antes; tú decides si encaja. En resumen: la lectura del día recibe lo que escribiste; la palabra de ánimo que elegiste y con cuánta fuerza se aplicaba; el día de la semana y la hora local en que escribiste, y cuánto antes o después del amanecer o del atardecer fue; el tiempo medido a tu alrededor, en palabras, y la fase de la luna; y, cuando una entrada anterior de los últimos sesenta días comparte un tema con la de hoy, hasta dos pasajes breves de ella, palabra por palabra, junto con los títulos, los comienzos y las preguntas de tus últimas lecturas. La lectura del día también puede recibir hasta seis etiquetas de temas, personas y lugares sacadas de la entrada de hoy. Si retomas un hilo que habías mantenido, van también su etiqueta y una indicación aproximada de cuándo lo mantuviste; un pasaje de la entrada de origen puede tener más de sesenta días. La llamada que hace el registro recibe la entrada, la palabra de ánimo y con cuánta fuerza se aplicaba, y, en una sola línea, los nombres de personas y lugares que has usado en entradas anteriores. La llamada que responde a una respuesta recibe tu entrada, la lectura que se te mostró y tu respuesta. Cada respuesta se envía además a la comprobación de seguridad. Cuando OpenAI escribe una contestación, otra llamada, hecha hasta dos veces, la comprueba con tus propias palabras antes de que la veas; recibe tu entrada, tu respuesta, la contestación y, si la lectura hacía una, su pregunta. Hasta la versión 1.14 la lectura del día llevaba, en lugar de esos pasajes, una comparación con tu entrada anterior y unos pocos hechos de tus entradas anteriores; la **Sección 12** dice qué ha cambiado y por qué. Solo en Android, cuando dejas el texto vacío y la astrología está activada, va también una línea corta de contexto del cielo; con texto escrito no va. Con las lecturas con IA activadas, la carta semanal, en Android y en iPhone, envía juntas las entradas de la semana. **No añadimos a ninguna de estas llamadas tu nombre, tu correo, el identificador de tu cuenta, tus datos de nacimiento ni tus coordenadas.** Lo que escribes tú, o lo que repita de tus escritos anteriores un pasaje o una lectura que nosotros aportamos, sí puede llegar a OpenAI. Hasta la versión 1.5.1 este punto decía que el texto de tu entrada era lo único que enviábamos; no lo era, y la **Sección 12** dice desde cuándo. OpenAI no entrena sus modelos con nada de esto. Puedes desactivar las lecturas con IA cuando quieras en Ajustes, en **Tus datos** → **Lecturas con IA**; cuando están desactivadas, no se envía a OpenAI nada de lo que escribes. En Android, tu horóscopo semanal y tu historia natal también los escribe OpenAI, pero a partir de tu carta y no de tus entradas: a esos los gobierna el interruptor de **Astrología**, no este.
- **Puedes decir una entrada en voz alta en lugar de teclearla.** Novedad de la versión 1.16. Cuando pulsas Hablar, tu teléfono graba hasta cinco minutos y envía la grabación, a través de nuestro servidor, a **OpenAI** en Estados Unidos para que la escriba. **La grabación sale siempre de tu teléfono**, y requiere que las lecturas con IA estén activadas: con las lecturas con IA desactivadas, Hablar no se ofrece. Tides no almacena ni registra la grabación en sus servidores, y la tabla de conservación publicada por OpenAI indica que el servicio de transcripción que usamos no conserva contenido para supervisar abusos. Las palabras vuelven al cuadro de la entrada para que las leas y las cambies, y se convierten en una entrada guardada solo cuando guardas; las palabras sin guardar pueden conservarse en tu teléfono como explica la Sección 3.2. Para evitarlo, escribe en lugar de hablar o desactiva las lecturas con IA. La Sección 3.2-quinquies lo detalla, con el permiso del micrófono y el límite diario de 15 minutos.
- **Cada día puede mostrar de qué trataba y admitir hasta dos respuestas breves.** Novedad de la versión 1.14. Después de escribir, la página de ese día puede mostrar unas pocas etiquetas sacadas de tus propias palabras (un tema como *trabajo*, una persona, un lugar), y puedes quitar cualquiera de ellas. Cada etiqueta se guarda con las palabras de las que salió; la página del día muestra las etiquetas, y Ecos muestra las palabras junto a un tema. Puede ofrecerte mantener a la vista, durante catorce días, algo que quedó sin cerrar. Y puedes contestar a tu lectura, hasta dos veces: cada respuesta pasa por la comprobación de seguridad de OpenAI; la primera respuesta puede escribirla OpenAI, y entonces devuelve lo que dijiste y no lleva ninguna pregunta; se usa en su lugar una línea fija cuando el proveedor falla o Tides no tiene capacidad en ese momento, y una respuesta marcada no recibe contestación; la segunda es siempre una línea fija que no escribe ninguna IA. Las etiquetas se sacan en nuestro servidor de toda entrada que escribas con las lecturas con IA activadas, sea cual sea la versión de la app que uses. En las versiones de la app publicadas antes de esta se guardan y están en tu exportación, pero no se muestran, y allí no hay nada que quitar. Las respuestas y las etiquetas se guardan con la entrada y no las lee nadie en Tides; una respuesta nunca se usa para hacer el registro de memoria ni una etiqueta. Lo que escribes sobre otras personas, un nombre o *mi hermana*, puede convertirse en una etiqueta, que se te muestra a ti y a nadie más; el nombre también permanece en tu propio texto y puede aparecer en las lecturas y respuestas que se describen más abajo. Desactivar las lecturas con IA detiene las etiquetas nuevas y las respuestas nuevas; lo que ya existe se queda. Las **Secciones 3.7-quater y 6.4** lo detallan.
- **En Android, con la astrología activada, Tides muestra una ilustración semanal del cielo nocturno dibujada por una IA a partir del cielo de esa semana.** Es la misma para todo el mundo y nada sobre ti entra en ella: una vez a la semana nuestro servidor pide a OpenAI que la dibuje a partir de la fecha y de las posiciones del cielo, y una segunda llamada comprueba la imagen. Tu teléfono la descarga de nuestro servidor, que recibe la semana y la dirección de red de tu teléfono, como en cualquier petición. La **Sección 3.6-bis** lo explica. Se introduce por etapas; hasta que llegue a tu cuenta, la app muestra cuatro ilustraciones fijas. La tarjeta para compartir el horóscopo semanal no la usa.
- **Tides puede notar cómo cambian tus días, si lo activas.** Está
  desactivado hasta que lo actives: Tides te lo ofrece una vez, en una breve
  presentación después de que hayas hecho algún registro, y puedes activarlo
  o desactivarlo cuando quieras en **Ajustes → Tus datos → Lo que Tides va
  notando**. Con las semanas puede ver que tus días se han vuelto más
  pesados o más ligeros, que un asunto o una palabra de ánimo aparece más o
  menos a menudo, o que un asunto suele llegar en días más pesados o más
  ligeros. Te lo devuelve como una frase con la que puedes reconocerte o que
  puedes dejar a un lado. Se calcula en nuestro servidor, **sin IA**, a
  partir de las palabras de ánimo que eliges, dónde quedan en el dial, cuándo
  hiciste el registro y los temas de tus registros de memoria, mirando los
  180 días anteriores. Nunca lee tus frases, y solo tú ves lo que encuentra.
  **Al desactivarlo se borra al instante lo que había notado.** La
  **Sección 3.7-ter** lo explica.
- En Tides no hay ninguna librería de analítica: ni Mixpanel, ni Amplitude,
  ni PostHog, ni Firebase Analytics, ni seguimiento de eventos. **Sí contamos
  cómo se usa Tides**, en nuestro servidor, a partir de los registros que ya
  guarda, en una página privada que solo ve Tiago: altas, cuántas personas
  vuelven semana tras semana, cuántos registros hay y cuántos llevan
  palabras, con qué frecuencia se elige cada palabra de ánimo, qué funciones
  están activadas, cuánto cuesta la IA y qué versiones de la app se usan.
  También enumera las cuentas una a una, con su actividad y nunca con su
  contenido. Los recuentos sobre sueños, registros de memoria, las preguntas
  opcionales y *Lo que Tides va notando* no se muestran cuando describirían
  a entre una y cuatro personas. Nunca muestra una frase que hayas escrito, y nunca lee
  una marca de seguridad. La **Sección 3.15** lo explica. Lo único nuevo que
  se guarda para ella es qué versión de la app usa tu teléfono (**Sección
  3.8-ter**). Hasta la versión 1.13 este punto decía que los únicos
  recuentos que hacíamos eran dos sobre *Lo que Tides va notando*. No era
  cierto, y la **Sección 12** dice desde cuándo.
  El dibujo de tu pantalla
  **Tú** se calcula en tu teléfono a partir de tus entradas cada vez que lo
  ves; no guardamos el dibujo en sí. Sí guardamos el registro de memoria de
  la **Sección 3.7-bis**; las etiquetas, los nombres, los fragmentos breves
  palabra por palabra, el hilo mantenido y las respuestas de cada día
  (**Sección 3.7-quater**); los hechos que acompañan a las lecturas del día
  escritas antes de la versión 1.14 (**Sección 3.7**); y, si lo activas, lo que
  Tides ha ido notando sobre tus días (**Sección 3.7-ter**). Cada uno se hace
  para ti y no se le muestra a nadie más. La versión 1.11 decía por error que
  guardábamos el dibujo y que no guardábamos esos hechos; la **Sección 12**
  explica ambas correcciones. Hasta la versión 1.8 este
  punto decía «ningún perfil sobre ti», sin más, y eso era más ancho que la
  verdad. No mostramos publicidad. No vendemos tus datos, ni los cedemos con
  fines publicitarios; quién los recibe, y para qué, está en la **Sección
  6**. No te seguimos entre apps ni entre webs, y Tides nunca te muestra la
  solicitud de permiso de seguimiento de Apple, porque no tiene ningún
  seguimiento que pedirte que permitas. La etiqueta de la App Store de Apple
  clasifica dos cosas bajo una finalidad que Apple llama *Analytics*
  (*Análisis*): la telemetría de fallos y rendimiento del punto siguiente, y
  los recuentos de la **Sección 3.15**. La palabra no significa nada más
  ahí.
- Tides+ (nuestra suscripción de pago opcional) **está desactivado ahora
  mismo**: toda cuenta tiene la profundidad que Tides+ guarda, sin coste, no
  hay nada que comprar y no se conceden días gratuitos de prueba porque no
  hacen falta. Eso no es solo un hecho comercial: cambió a quién le ocurren
  dos tratamientos, y la **Sección 3.11-bis** dice exactamente cuáles. Cuando
  Tides+ está activado se compra a través de la App Store en iPhone o de
  Google Play en Android, y usamos un servicio llamado
  RevenueCat para confirmar que una compra es real y para mantener tu
  suscripción activa en todos tus dispositivos. RevenueCat recibe un
  identificador de cuenta aleatorio y tu historial de compras en Tides; nunca
  tu nombre, tu correo ni nada de lo que hayas escrito. Nadie en Tides ve
  jamás el número de tu tarjeta: del pago se encargan Apple o Google.
- Recogemos informes de fallos anónimos a través de Sentry para saber cuándo
  se rompe la app, y la app está configurada además para enviar mediciones
  anónimas de cuánto tardan sus peticiones, conservando alrededor de una de
  cada cinco. No asociamos tu identidad a ninguna de las dos cosas, y el
  ajuste que de otro modo adjuntaría tu dirección IP está desactivado en el
  código de la app. Un informe de fallo sí lleva la lista de peticiones que
  la app hizo justo antes de fallar, y algunas de esas direcciones web pueden
  contener el identificador de un registro guardado, nunca su contenido. La Sección 3.10 lo
  expone al completo.
- En la pantalla **Tú**, Tides **puede** ofrecerte un conjunto breve de
  preguntas —seis— sobre cómo te has sentido últimamente. **Ahora mismo no
  están activadas: no se pregunta a nadie y nadie ha respondido nada**, y la
  **Sección 3.2-bis** las describe igualmente en lugar de esperar al día en
  que lo estén. Responderlas sería cosa tuya,
  puedes saltarte cualquiera de ellas y, si sales antes del final, no guardamos
  nada. No hay puntuación ni resultado; las respuestas solo le dan al dibujo de
  esa pantalla un poco más de material. No llegan nunca a OpenAI ni a ningún
  otro proveedor de IA, y eliminar tu cuenta las elimina. Si dices que no,
  anotamos que dijiste que no —y nada más— para no volver a preguntártelo; la
  **Sección 3.2-bis** lo explica entero.
- Puedes exportar tus datos de cuenta y diario en un archivo JSON desde
  Ajustes. Para otros datos personales que conservemos, puedes escribirnos
  (**Sección 8**).
- Puedes eliminar tu cuenta desde Ajustes. Cuando lo haces, tus datos se
  suprimen de forma permanente en un plazo de 30 días.
- Si algo de este documento te parece mal, escribe a
  `hello@example.com`. Contesta una persona de verdad.

El resto de este documento es la versión larga de esos once puntos, en el
lenguaje que espera una autoridad de control o quien lee con atención.

---

## 1. Quiénes somos

Tides lo construye y lo opera **Tiago Oliver Pinheiro Oliveira** como
desarrollador individual, con base en España. A los efectos del **Reglamento
General de Protección de Datos (Reglamento (UE) 2016/679, «RGPD»)** y de la
**Ley Orgánica 3/2018 (LOPDGDD)** de España, Tiago Oliver Pinheiro Oliveira
es el **responsable del tratamiento** de todos los datos personales tratados
a través de la aplicación móvil Tides.

**Contacto:**

- Correo: `hello@example.com`
- Dirección postal: Carrer Provença 60, 08901 Hospitalet de Llobregat, Barcelona, España
- País de establecimiento: España
- Autoridad de control: **Agencia Española de Protección de Datos (AEPD)**,
  C/ Jorge Juan, 6, 28001 Madrid, España — [www.aepd.es](https://www.aepd.es)

No existe obligación legal de designar un delegado de protección de datos
(DPD) conforme al artículo 37 del RGPD para una operación del tamaño y el
alcance de Tides. Las direcciones de contacto de arriba son el canal para
cualquier cuestión de protección de datos.

---

## 2. Qué cubre esta política

Esta política describe cómo tratamos los datos personales cuando usas la
**aplicación móvil Tides** en Android o en iPhone. Se aplica a la app de
Tides, al servidor de Tides (alojado en Railway) y a los subencargados del
tratamiento nombrados en la **Sección 6**.

Las plataformas comparten cuenta y la mayor parte del tratamiento en el servidor, pero no todas las funciones. La astrología, los datos de nacimiento, las cartas, las lecturas natales, los horóscopos semanales, la ilustración semanal del cielo (Sección 3.6-bis) y la tarjeta para compartirlos solo están en Android. La carta semanal se escribe y se muestra en ambas, salvo que iPhone solo muestra una escrita sin la capa de astrología. La app de iPhone no los muestra ni los pide en sus pantallas, aunque los hayas usado antes en Android. Una exportación que solicites desde iPhone conserva los mismos campos para ambas plataformas y puede incluir datos históricos de nacimiento y cartas de Android; la Sección 8 explica el archivo JSON y la hoja de compartir del sistema. Android tiene dos widgets de inicio; la app actual para iPhone no incluye widgets (Sección 3.2). Los sueños y los ensayos se describen en las Secciones 3.2-ter y 3.14. En iPhone con iOS 18 o posterior, escribir en la app Salud es opcional y se explica en la Sección 3.2-quater. En iPhone, la decisión inicial sobre compartir datos con IA aparece antes de cualquier pantalla del diario; en Android las lecturas con IA siguen activadas en una cuenta nueva salvo que las desactives. La Sección 6.4 explica qué se envía a OpenAI cuando están activadas.

No cubre los servicios de terceros a los que llegas siguiendo un enlace que
sale de Tides, ni las pantallas de ajustes que tu propio teléfono te ofrece
para la cuenta con la que has iniciado sesión (los ajustes de tu Apple ID, o
la pantalla de tu cuenta de Google, donde puedes cambiar el correo asociado a
tu inicio de sesión o retirar del todo el acceso de Tides). Esos servicios
tienen sus propias políticas de privacidad, que se aplican cuando estás
dentro de ellos.

---

## 2-bis. Aceptar esta política, y la información sobre tu salud que hay en tu diario

Aceptas el tratamiento que describe esta política cuando aceptas los
**Términos de uso** y esta **Política de privacidad**. Para la información de
tu diario que puede referirse a tu salud, esa aceptación es también tu
**consentimiento explícito**. Esta sección dice cuándo lo das, qué cubre, por
qué te lo pedimos, cómo retirarlo y qué ocurre si prefieres no aceptar una
versión nueva.

**Cuándo aceptas.**

- **Una cuenta nueva** acepta los dos documentos al iniciar sesión. Lo dice
  la línea que hay bajo los botones de inicio de sesión —*«Al continuar,
  aceptas nuestros Términos de uso y nuestra Política de privacidad»*— y
  abre cada uno de ellos.
- **A una cuenta creada antes de la versión que estás leyendo** se le
  muestra, en la app, una pantalla que explica lo que ha cambiado, con
  **Aceptar** y **Ahora no**. Tocar **Aceptar** es tu aceptación. Si cierras
  la pantalla sin elegir ninguna de las dos, no se registra nada, y la
  pantalla vuelve la próxima vez que abras Tides. Hasta que elijas, tu
  cuenta funciona como antes de esta versión, con los documentos que
  aceptaste entonces.
- **Una versión de Tides publicada antes de la que estás leyendo no puede
  pedirte que la aceptes.** Si es la versión que usas, tu cuenta sigue
  funcionando como hasta ahora, que no se te pregunte no elimina nada, y se
  te pregunta la primera vez que abras una versión que sí pueda hacerlo. Una
  versión publicada para una versión anterior de estos documentos todavía puede
  mostrarte la pantalla de aquella versión si aún no la has respondido; lo que
  elijas ahí vale para esa versión, y sobre esta se te pregunta más adelante,
  en una versión que pueda mostrarla.

**Qué cubre tu aceptación.** El tratamiento que esta política describe para
tres cosas:

1. **Tu diario**: tus registros de ánimo, lo que escribes, tus sueños si los
   guardas, y lo que Tides calcula a partir de ellos para que lo veas
   (**Secciones 3.2, 3.2-ter, 3.7, 3.7-bis y 3.7-quater**) (incluidas las
   etiquetas, los nombres de personas y lugares, el hilo mantenido y las
   respuestas de cada día), y los totales de todo Tides que contamos a partir
   de ellos (**Sección 3.15**).
2. **Las lecturas con IA**, mientras estén activadas (**Secciones 6.4 y
   6.4-bis**): la lectura del día, el registro y las etiquetas que se sacan de
   cada entrada, la respuesta a una respuesta tuya, la carta semanal y la comprobación de seguridad. Cuando eliges Hablar, tu grabación también se envía a través de nuestro servidor a OpenAI para transcribirla antes de que guardes una entrada, como describe la Sección 3.2-quinquies.
3. ***Lo que Tides va notando***, si lo activas (**Sección 3.7-ter**).

No sustituye a las elecciones separadas que Tides te pide sobre el permiso
de ubicación, las notificaciones, la astrología y los datos de nacimiento,
la app Salud de Apple y las preguntas opcionales. Cada una conserva su
propia elección y su propia base, descritas en su sección.

**Por qué tratamos tu diario como información sobre tu salud.** Lo que escribes puede decir cualquier cosa, también cómo está tu cuerpo o tu
mente. La comprobación de seguridad de la **Sección 6.4-bis** lo lee en busca
de señales de autolesión, y el registro de memoria de la **Sección 3.7-bis**
puede anotar un tema como *el sueño* o *cómo se siente tu cuerpo*. Eso puede
referirse claramente a tu salud. Si semanas de palabras de ánimo, por sí
solas, son información sobre la salud está menos claro: una palabra de ánimo
es algo corriente, pero un patrón a lo largo de semanas puede sugerir cómo
ha estado alguien. No esperamos a que esa cuestión se resuelva. **Por
precaución, tratamos todo tu diario —lo que escribes y los ánimos que
registras— y lo que Tides calcula a partir de él sobre ti como datos
relativos a la salud** conforme al **artículo 9 del RGPD**, y como datos
personales sensibles conforme al **artículo 5, II, de la LGPD**. Es una
decisión nuestra para protegerlo más. No es una conclusión sobre ti, ni la
afirmación de que un tribunal haya dicho esto de todo diario de ánimo.

**La base jurídica.** Cada sección de esta política indica la base jurídica
del **artículo 6 del RGPD** para su propio tratamiento. Para la información
que puede referirse a tu salud, la condición en la que nos basamos es tu
**consentimiento explícito conforme al artículo 9.2.a) del RGPD**, dado al
aceptar los Términos de uso y esta política. Para las personas en Brasil, es
tu consentimiento conforme al **artículo 11, I, de la LGPD**, dado de la
misma forma. Los Términos de uso exponen este consentimiento en una sección
propia (la **Sección 1-bis** de los Términos). Nada de esta sección cambia lo
que dicen las **Secciones 6.2, 6.4-bis, 7.1 y 11** sobre las transferencias
fuera del EEE y de Brasil.

**Guardar tu diario es el servicio.** Guardar tu diario es lo que hace
Tides, así que este consentimiento es una condición para usar Tides en lo
que se refiere al propio diario. Las lecturas con IA y *Lo que Tides va
notando* no son condiciones: cada una tiene su propio interruptor, y Tides
funciona sin ninguna de las dos.

**Retirar tu consentimiento** (**artículo 7.3 del RGPD**; **artículo 8, §5,
de la LGPD**). Retirarlo está tan a tu alcance como darlo. No convierte en
ilícito lo que hicimos antes de que lo retiraras.

- **Lecturas con IA**: desactívalas en **Ajustes → Tus datos →
  Lecturas con IA**. No se envía a OpenAI nada más de lo que escribas, y
  no se escribe ningún registro de memoria nuevo (**Sección 3.7-bis**).
- **Lo que Tides va notando**: desactívalo en **Ajustes → Tus datos**. Lo
  que había notado se borra al instante (**Sección 3.7-ter**).
- **Tu diario**: usa **Eliminar cuenta** en **Ajustes → Tus datos**, o
  escribe a `hello@example.com` y di que retiras tu consentimiento. En
  los dos casos eliminamos tu cuenta y todo lo que contiene, como hace
  **Eliminar cuenta**. Si quieres una copia, usa antes **Exportar mis datos**
  (**Sección 8**).

**Si eliges Ahora no.** Esto se aplica solo a una cuenta creada antes de la
versión 1.12, o antes de una versión posterior que vuelva a preguntar.

- Puedes seguir leyendo tu diario, exportarlo y eliminar tu cuenta. En una
  versión de Tides que muestra la pantalla, no puedes escribir una entrada
  nueva hasta que aceptes: si tocas el lugar donde escribirías, la pantalla
  vuelve, y también lo hace desde una línea en **Términos y privacidad**, en
  **Ajustes**.
- Registramos la fecha en que elegiste **Ahora no**. **30 días después de
  esa fecha**, salvo que hayas aceptado antes, eliminamos tu cuenta y todo lo
  que esta política describe como guardado con ella, igual que hace
  **Eliminar cuenta**: de la base de datos en uso al instante (**Sección 5**). La app te lo
  dice una vez, cuando eliges **Ahora no**. No te enviamos ningún correo ni
  ningún recordatorio, y no se muestra ninguna fecha ni cuenta atrás.
- Si eliges **Ahora no** más de una vez, los 30 días se siguen contando desde
  la primera.
- Si aceptas dentro de esos 30 días, no se elimina nada y la fecha se borra.
- Una versión de Tides publicada antes de aquella en la que elegiste
  **Ahora no**, en otro teléfono, no puede mostrar esa pantalla, y puede que
  te siga dejando guardar entradas nuevas. Todo lo que hay en la cuenta,
  también lo guardado de esa forma, se elimina al terminar los 30 días.

**El registro que guardamos de tu respuesta.**

- **Qué.** Tres campos de tu cuenta: la versión de estos documentos que
  aceptaste (`termsAcceptedVersion`), cuándo la aceptaste
  (`termsAcceptedAt`) y, si elegiste **Ahora no**, la fecha en que lo
  hiciste (`termsDeclinedAt`). En una cuenta nueva, los dos primeros se
  escriben al crear la cuenta, con la versión vigente en ese momento.
- **Para qué.** Para poder demostrar qué aceptaste y cuándo, y para que los
  30 días anteriores tengan una fecha desde la que contarse.
- **Base jurídica.** Para la aceptación, el **artículo 6.1.c) del RGPD**, en
  relación con el **artículo 7.1**, que nos obliga a poder demostrar que
  diste tu consentimiento. Para la fecha en que elegiste **Ahora no**, el
  **artículo 6.1.b)**, porque es la fecha desde la que los Términos de uso
  cuentan los 30 días.
- **Dónde se guarda.** En tu cuenta, en la base de datos Postgres de Railway
  (**Sección 6.2**).
- **Cuánto tiempo.** Mientras exista tu cuenta. Se elimina con ella.
- **En tu exportación.** Los tres campos están en tu exportación de datos
  (**Sección 8**).

**Edad.** Tides es para personas de 16 años o más (**Sección 10**).

---

## 3. Los datos que recogemos, para qué, y la base jurídica

Usamos la estructura que exige el artículo 13 del RGPD: para cada categoría
de datos personales indicamos *qué* recogemos, *por qué* lo necesitamos, la
*base jurídica* del artículo 6 del RGPD, *dónde* se almacena y *cuánto
tiempo* lo conservamos.

### 3.1 Identidad de la cuenta

**Qué.** Tu dirección de correo, un identificador de la cuenta con la que has
iniciado sesión, tu nombre visible cuando nos lo dan, el idioma en que
está Tides (tomado de tu teléfono cuando se crea la cuenta, y que puedes
cambiar en **Ajustes**), el tema que eliges en **Ajustes**, y cuál de los
cuatro estilos de lectura has escogido para tu lectura diaria (**Ajustes →
Lectura**).

Qué identificador guardamos depende de cómo hayas iniciado sesión, y con qué
puedes iniciar sesión depende de tu teléfono:

- **Iniciar sesión con Google** — disponible en Android y en iPhone.
  Recibimos tu dirección de correo, tu nombre y el identificador de tu cuenta
  de Google (el *claim* `sub` del token de identidad de Google verificado).
- **Iniciar sesión con Apple** — disponible solo en iPhone. Recibimos el
  identificador de tu cuenta de Apple (el *claim* `sub` del token de
  identidad de Apple verificado, almacenado como `appleId`), una dirección de
  correo y tu nombre **una sola vez**, en la primerísima autorización. Cuando
  Apple nos lo da, guardamos además un **token de revocación**, que se
  describe más abajo y que es lo único de esta sección que no es simplemente
  un identificador.
- **Una dirección de correo y una contraseña** — disponible en las dos. Aquí
  no hay proveedor y nadie nos dice que eres tú: escribes una dirección,
  eliges una contraseña, y nosotros guardamos **un hash de una sola dirección
  de esa contraseña, hecho con scrypt** (`passwordHash`), la hora en que se
  puso por última vez (`passwordUpdatedAt`) y la hora en que confirmaste la
  dirección (`emailVerifiedAt`). La contraseña no la guardamos. Un hash de
  scrypt es deliberadamente lento y exigente en memoria, que es lo que hace
  que adivinarlo resulte caro en lugar de instantáneo, y no se puede convertir
  de vuelta en lo que escribiste: ni por nosotros, ni por nadie que se llevara
  una copia de nuestra base de datos. La confirmación y la recuperación de esa
  contraseña funcionan con un código de seis dígitos, descrito en su propio
  apartado más abajo y en la **Sección 3.8-bis**.

Iniciar sesión con Apple no está disponible en Android. Las normas de la App
Store de Apple exigen que una app que ofrezca un inicio de sesión de un
tercero ofrezca junto a él Iniciar sesión con Apple, así que en iPhone está
ahí y se presenta primero. Cuál de las tres uses es cosa tuya, y ninguna de
ellas cambia nada más de este documento: el mismo diario, los mismos datos,
los mismos derechos.

**Por qué.** Para crear y mantener tu cuenta, para autenticarte en las
sesiones siguientes, para devolver tus datos al dispositivo desde el que
inicias sesión, para poner la app en el idioma que elegiste y para escribir
tu lectura diaria en el estilo de lectura que escogiste.

**Base jurídica.** Artículo 6.1.b) del RGPD — *ejecución de un contrato* (nos
pediste que alojáramos tu diario y necesitamos una cuenta para hacerlo). Para
el idioma, el tema y el estilo de lectura, también el artículo 6.1.a) —
*consentimiento*, porque puedes cambiar cualquiera de ellos en cualquier
momento y sin consecuencias. El token de revocación de Apple se apoya en una
base distinta, indicada donde se describe más abajo.

**Qué no recibimos nunca de Apple ni de Google.** Tu contraseña de allí. Y
nada más de la cuenta tampoco: ni tus contactos, ni tu calendario, ni tus
fotos, ni tus archivos, ni tus otras apps, ni tu actividad en ningún sitio
fuera de Tides. Tides pide a cada proveedor identidad y nada más —una
dirección de correo, un nombre, un identificador— y no puede leer tu cuenta
de Apple o de Google ni actuar sobre ella. La tercera forma de iniciar sesión
no cambia eso: una contraseña de Tides es una contraseña de Tides, no tiene
relación con la de Apple ni con la de Google, y si has usado la misma en los
dos sitios no tendríamos manera de saberlo.

**El único correo que Tides te envía.** Hasta la versión 1.9 de este
documento, la respuesta honesta aquí era *ninguno*: Tides no tenía
contraseña, así que no tenía nada que confirmar ni nada que restablecer, y
una dirección en tu cuenta era un nombre para ella y no una vía para
llegar a ti. Eso ha cambiado, y este párrafo es el cambio. Hay exactamente
tres cosas que Tides puede enviarte ahora, y todas ellas responden a algo
que pasó en la app un momento antes:

- **Un código para confirmar tu dirección**, cuando creas una cuenta con una
  dirección de correo y una contraseña.
- **Un código para poner una contraseña nueva**, cuando nos dices que has
  perdido la tuya.
- **Un aviso de que ya tienes una cuenta**, enviado solo cuando alguien
  intenta crear una cuenta nueva en tu dirección. Dice que la cuenta ya está
  ahí y cómo entrar en ella —con Apple o con Google si así fue como iniciaste
  sesión, o por la vía de la contraseña olvidada si tienes contraseña—. Nunca
  contiene una contraseña, y nada de tu cuenta cambia por haberse enviado.
  Este existe por una razón que preferimos enunciar antes que esconder:
  cuando alguien escribe tu dirección en la pantalla de registro, la pantalla
  no le dice absolutamente nada (ver más abajo), así que el único sitio
  honesto donde decir *«aquí ya hay una cuenta»* es el buzón que la posee.

Esa es toda la lista. No hay correo de bienvenida, ni boletín, ni resumen, ni
recordatorio, ni anuncio, ni nada promocional: la **Sección 4** lo enuncia
como compromiso y no como descripción de hoy, y la lista de arriba solo puede
crecer si antes cambiamos este documento. Cada mensaje lleva un número de seis
dígitos y la explicación más sencilla posible de para qué sirve. No lleva
ningún enlace que pulsar, ningún adjunto, ninguna imagen y nada que nos
informe de si lo has abierto.

**Dos cosas sobre el correo en sí que preferimos que te digamos nosotros
antes que las deduzcas.** Primera: el correo no es privado como lo es el
resto de Tides; el mensaje pasa por quien gestione tu buzón, y esa persona
puede leerlo, igual que cualquiera que pueda abrir tu bandeja de entrada.
Segunda: no lo enviamos nosotros —lo envía por nosotros, siguiendo nuestras
instrucciones, una empresa llamada **Resend**, que recibe tu dirección y el
mensaje para poder hacerlo—. La **Sección 6.6-bis** describe exactamente qué
recibe, dónde está y qué puede hacer con ello.

**Qué queda del párrafo que había aquí.** Una dirección en tu cuenta sigue
siendo, para la mayoría de la gente, un nombre para la cuenta y no un canal:
si inicias sesión con Apple o con Google y nunca pones una contraseña, Tides
sigue sin enviarte absolutamente nada.

**Dónde se almacena.** Base de datos Postgres en Railway. Consulta la
**Sección 6** para la región de alojamiento y el mecanismo de transferencia
internacional.

**Cuánto tiempo.** Hasta que elimines tu cuenta. Consulta la **Sección 8**
para la mecánica de la supresión.

#### Si inicias sesión con una dirección de correo y una contraseña

**Qué guardamos, y en qué estado.** Tu dirección; un **hash de scrypt** de tu
contraseña, con una sal aleatoria única para ti y una marca de versión para
que podamos reforzar el hasheo más adelante sin dejar a nadie fuera; la hora
en que se puso la contraseña por última vez; y la hora en que confirmaste la
dirección. La contraseña en sí no se escribe nunca en nuestra base de datos,
no se escribe nunca en un registro y no se queda en la memoria de nuestro
servidor más que el instante que tarda en comprobarse.

**Confirmar tu dirección.** Cuando creas una cuenta por esta vía enviamos un
código de seis dígitos a la dirección que escribiste, y tú lo vuelves a
escribir en la app. Hasta que lo hagas, la cuenta está sin confirmar. El
código dura poco —deja de funcionar en cuestión de minutos— y solo se puede
intentar unas pocas veces antes de que se rechace, que es lo que impide que
alguien entre a base de adivinar. La **Sección 3.8-bis** describe qué
guardamos mientras un código está vivo y con qué rapidez desaparece.

**Si olvidas tu contraseña.** El mismo mecanismo al revés: pides un código,
te lo enviamos, lo vuelves a escribir y eliges una contraseña nueva. No
podemos decirte la anterior, porque no la tenemos.

**No le decimos a nadie si una dirección tiene cuenta en Tides, ni siquiera a
quien lo pregunta.** Cuando nos pides crear una cuenta o enviar un código de
recuperación, la respuesta de la app es la misma tanto si esa dirección ya nos
consta como si no, y también lo es el tiempo que tarda en llegar. Es
deliberado y merece una explicación en lugar de quedarse como una curiosidad
de la interfaz. Tides es un diario sobre cómo se siente la gente; *si una
persona concreta lo usa* es en sí mismo algo privado suyo, y una respuesta que
variara permitiría a cualquiera con una dirección de correo averiguarlo. Así
que la respuesta no varía. La consecuencia práctica para ti es pequeña pero
real: si pides un código de recuperación y no llega ninguno, lo más probable
es que la cuenta esté en otra dirección, o que hayas iniciado sesión con Apple
o con Google y no tengas contraseña que recuperar. Escribe a
`hello@example.com` y te atenderá una persona.

**Qué pasa si ya tienes una cuenta con esa dirección.** Tides mantiene una
cuenta por persona, no una por forma de entrar. Si ya iniciaste sesión con
Apple o con Google en esa dirección y pides poner una contraseña en ella, no
creamos en silencio un segundo diario, y no asociamos una contraseña por la
mera fuerza de un formulario que podría haber rellenado cualquiera. El correo
que llega te dice que la cuenta existe y cómo entrar en ella; la respuesta de
la app en pantalla es la misma que recibe todo el mundo.

**Y al contrario, que tiene una consecuencia que preferimos enunciar.** Si
alguien escribió tu dirección en Tides, eligió una contraseña y no la
confirmó nunca, y después inicias sesión tú con Apple o con Google en esa
misma dirección, **el registro pendiente se descarta y la contraseña que
estaba esperando en él no llega a ser nada** —los códigos que quedaran
pendientes se van en el mismo momento— y la cuenta es tuya. No queda nada de
esa persona y no puede entrar. Si fuiste tú quien lo empezó, el efecto es que
una contraseña que elegiste pero no confirmaste nunca llegó a tener efecto, y
tendrías que poner otra. Preferimos que lo leas aquí antes que lo descubras.

#### Si usas Hide My Email de Apple

Cuando inicias sesión con Apple puedes optar por guardarte tu dirección. Apple
entrega entonces a Tides una **dirección de reenvío privado** terminada en
`@privaterelay.appleid.com`, generada solo para Tides, y **nunca llegamos a
saber tu dirección de correo real**. La dirección de reenvío es lo que
almacenamos, lo que aparece en Ajustes y lo que figura en tu cuenta allí donde
esta política dice «correo».

El correo enviado a una dirección de reenvío te lo remite Apple, lo que
significa que Apple puede ver que se ha remitido. En la práctica nosotros no
le enviamos nada: los mensajes descritos arriba existen solo para una cuenta
con contraseña, y una cuenta a la que llegas con Iniciar sesión con Apple no
necesita ninguna. El reenvío es, a nuestros efectos, un identificador y no un
canal, y sigue siéndolo salvo que decidas poner una contraseña, momento en el
que los códigos de la **Sección 3.8-bis** te llegarían a través del
reenviador de Apple como cualquier otro correo.

Merece la pena conocer dos consecuencias:

- **Si más adelante desactivas el reenvío**, o quitas Tides del todo desde
  *Ajustes → tu nombre → Inicio de sesión con Apple*, tu cuenta de Tides no se
  ve afectada y sigue funcionando. Tides te reconoce por el identificador de
  Apple, no por la dirección, y no vuelve a leer tu correo en Apple después de
  crear tu cuenta, así que la dirección de reenvío se queda en tu cuenta,
  exactamente como estaba, hasta que elimines la cuenta. Lo que se detiene es
  el correo a esa dirección, que es correo que nosotros no enviamos.
- **Hace que nos resulte más difícil reconocerte por el correo.** La **Sección
  8** dice que, cuando no podemos convencernos de que una solicitud viene del
  titular de la cuenta, podemos pedirte que la confirmes desde la dirección
  que figura en tu cuenta. Una dirección de reenvío lo complica. Si nos
  escribes desde una dirección que no tenemos, dilo; te pediremos algo que
  solo el titular de la cuenta pueda saber —la fecha de tu primera entrada,
  por ejemplo— en lugar de negarte un derecho por cómo elegiste iniciar
  sesión.

#### El nombre que Apple da una sola vez, y cómo cambiarlo

Apple devuelve tu nombre **solo en la primerísima autorización**, y nada en
cada inicio de sesión posterior. Así que: si compartiste tu nombre en aquel
primer inicio de sesión, Tides lo guardó entonces. Si te negaste, Tides no guarda ningún nombre ni te pide uno; puedes añadirlo cuando quieras en Ajustes → Cuenta → Nombre. Hasta la versión 1.15 esta frase decía que el registro inicial pedía un nombre a todo el mundo; esa pantalla ya no existe.

Como Apple no lo envía nunca dos veces, la app toma una precaución que merece
nombrarse: en esa primera autorización escribe el nombre en el almacenamiento
seguro cifrado del propio teléfono *antes* de enviarlo a nuestro servidor, y
lo borra de allí en cuanto el servidor lo tiene. Si el inicio de sesión falla
a medio camino —sin cobertura, servidor inalcanzable—, el nombre sobrevive en
tu dispositivo para el reintento en lugar de perderse para siempre. Se
conserva solo para eso, solo hasta el siguiente inicio de sesión correcto, y
no sale nunca de tu teléfono salvo como parte del inicio de sesión para el que
se capturó.

Después de eso, Apple no puede volver a dárnoslo, y Tides nunca sobrescribe un
nombre que ya tiene con nada que un proveedor envíe más tarde. Eso tiene una
consecuencia para tu **derecho de rectificación (artículo 16 del RGPD)** que
preferimos decir antes que dejar que la deduzcas: **tu propia edición es la
vía, y es la única vía.** Ajustes → Cuenta → Nombre. Un nombre que pongas ahí
siempre gana, y nada que venga de Apple o de Google puede desplazarlo.

#### Tu identificador de Apple está acotado a Tides

El identificador que Apple nos da es estable —el mismo valor cada vez, que es
como reconocemos tu cuenta— pero es **específico de las apps de este
desarrollador**. No es un identificador entre apps ni entre empresas: otro
desarrollador que te identifique con Apple recibe un valor distinto, y el
nuestro no sirve para localizarte en ningún otro sitio. Tampoco es tu Apple
ID: no contiene ni tu nombre ni tu correo, y no puede usarse para iniciar
sesión en nada.

#### El token de revocación: una credencial que guardamos, no un identificador

Este merece su propio párrafo cuidadoso, porque es lo único en la base de
datos de Tides que tiene *poder* y no solo significado.

Apple exige que una app que ofrezca Iniciar sesión con Apple y eliminación de
cuenta dentro de la app deba, cuando eliminas tu cuenta, decirle a Apple que
revoque la autorización que le diste. Hacerlo requiere un token que solo puede
obtenerse en el momento en que inicias sesión. Así que, en tu primer inicio de
sesión con Apple, nuestro servidor canjea el código de autorización de un solo
uso que Apple entrega a la app por un **token de actualización** (*refresh
token*), y lo guarda en tu cuenta (`appleRefreshToken`).

- **Qué puede hacer.** Junto con una clave de firma que solo tiene nuestro
  servidor, puede llamar a Apple y revocar la autorización de Tides para tu
  cuenta de Apple. **Es lo único para lo que lo usamos.**
- **Qué no puede hacer.** No se usa nunca para iniciar tu sesión, nunca para
  leer nada de tu cuenta de Apple, nunca se envía a tu teléfono y nunca se
  comparte con nadie. Tides acuña sus propias sesiones (**Sección 3.8**) y no
  vuelve a Apple después de la primera comprobación.
- **Dónde se almacena, y en qué estado.** En tu fila de nuestra base de datos
  Postgres en Railway. **Se almacena tal como Apple lo emitió: en texto plano
  en esa columna, sin cifrado adicional por nuestra parte y sin ningún hash.**
  No puede aplicársele un hash: el sentido mismo es poder reproducirlo ante
  Apple más tarde, y un hash de una sola dirección no puede reproducirse. Lo
  que lo protege es el cifrado en reposo de la propia base de datos
  (**Sección 6.2**), el TLS en tránsito y los límites de acceso de la
  **Sección 9** — y nada más. Preferimos decirlo con claridad antes que dejar
  que la palabra «token» dé a entender una protección que no tiene.
- **Base jurídica.** Artículo 6.1.f) del RGPD — *interés legítimo*. El interés
  es doble: que se nos permita distribuir Tides en la App Store, cosa que
  exige esto, y hacer que tu supresión sea efectiva también en Apple y no solo
  aquí. Es necesario y no meramente cómodo, porque Apple no ofrece otra vía y
  el token solo puede obtenerse al iniciar sesión. Frente a eso, la intromisión
  es una única cadena opaca que nunca se usa para autenticarte, nunca se usa
  para saber nada de ti y nunca la ve nadie fuera de nuestra base de datos.
  Consideramos que la ponderación favorece el tratamiento. Tienes **derecho de
  oposición** conforme a la **Sección 7**, aunque oponerte significa que no
  podríamos llevar a cabo la revocación por ti, y quitar Tides en *Ajustes →
  tu nombre → Inicio de sesión con Apple* quedaría de tu mano.
- **Cuánto tiempo, y qué pasa al final.** Hasta que elimines tu cuenta. En ese
  momento se usa una vez —para decirle a Apple que revoque— y después se
  destruye con la fila. **Si la llamada de revocación a Apple falla, tu
  supresión sigue adelante igualmente.** No dejaremos tu supresión en manos de
  que Apple esté disponible. Cuando eso ocurre registramos el fallo en nuestro
  propio log del servidor, contra el identificador de tu cuenta, para saber que
  ha pasado; el token se va con la fila, así que la llamada no puede
  reintentarse, y retirar la autorización de Tides queda entonces de tu mano en
  *Ajustes → tu nombre → Inicio de sesión con Apple*.

#### Qué se queda en tu teléfono, y la comprobación que cierra tu sesión

Dos cosas pequeñas relacionadas con el inicio de sesión con Apple se guardan
**solo en tu dispositivo**, en el mismo almacenamiento seguro cifrado que la
app usa para tus tokens de sesión —el Llavero en iPhone— y **ninguna de las
dos se envía nunca a nuestro servidor**:

- **Tu identificador de Apple**, para que la app pueda preguntar a iOS si la
  autorización que diste a Tides sigue siendo válida. Ya tenemos este
  identificador también en el servidor; la copia del teléfono existe porque la
  pregunta hay que hacerla en el teléfono.
- **El nombre que Apple dio una sola vez**, brevemente, por el motivo descrito
  justo arriba, y borrado en cuanto nuestro servidor lo tiene.

Las dos se eliminan cuando cierras sesión, y las dos se van cuando
desinstalas Tides.

**Para qué sirve la comprobación.** Si quitas Tides en *Ajustes → tu nombre →
Inicio de sesión con Apple*, iOS se lo dice a la app: de inmediato si Tides
está abierta, y en el siguiente arranque si estaba cerrada. Cuando eso ocurre,
**Tides cierra tu sesión en el dispositivo** en lugar de dejarte en una sesión
que se apoya en una autorización que has retirado. Eso es un cierre de sesión,
no una supresión: tu cuenta y todo lo que hay en ella se quedan exactamente
donde están, y eliminarlos es un acto aparte que haces en Ajustes (**Sección
8**). La comprobación se hace contra el propio sistema de Apple en tu
teléfono; no nos envía nada a nosotros ni nada a los servidores de Apple.

#### Si inicias sesión de más de una forma

Tides mantiene **una cuenta por persona**, no una por método de inicio de
sesión. Si te registraste con Google y más adelante inicias sesión con Apple
usando la misma dirección de correo —y Apple nos dice que esa dirección está
verificada—, vinculamos el identificador de Apple a la cuenta que ya tienes.
El mismo diario, las mismas entradas, nada duplicado. Funciona igual en el
sentido contrario, y el apartado de arriba describe qué ocurre cuando una
contraseña y un proveedor se encuentran en la misma dirección.

Esa coincidencia se comprueba comparando la dirección que nos da el proveedor
con la dirección que ya figura en tu cuenta. Es un pequeño paso de
tratamiento, y lo nombramos en lugar de dejar que lo descubras: la comparación
es todo lo que hacemos con la dirección, y produce o bien una coincidencia o
bien una cuenta nueva.

Dos límites, los dos dignos de conocer antes de confiar en ello:

- **Un reenvío de Hide My Email no va a coincidir.** Una dirección de reenvío
  no es la dirección de tu cuenta de Google, así que no encontrará una cuenta
  que ya tengas, y Tides creará una **segunda cuenta, separada**, con su
  propio diario. Si eso pasa y querías tener una sola, escribe a
  `hello@example.com`.
- **Si Apple nos dice que la dirección no está verificada, rechazamos el
  inicio de sesión** en lugar de unir dos cuentas sobre una afirmación no
  verificada. Ves un error de inicio de sesión, no una fusión.

### 3.2 Las entradas de tu diario

**Qué.** Cada registro de ánimo guarda: un valor de intensidad (1-5), una
palabra descriptora que eliges de una lista cerrada, un texto libre con tus propias palabras (hasta 5.000 caracteres) y la marca de tiempo en
que se creó la entrada. Hasta la versión 1.14 esto decía que el texto de la entrada era una
frase breve; donde esta política dice «texto de la entrada» se entiende lo que
hayas escrito en ese campo, sea cual sea su extensión.

**Por qué.** Esto *es* el producto. Las entradas de ánimo son el diario que
Tides está diseñado para guardarte. Sin ellas, la app no tiene nada que
mostrarte en la pantalla Diario.

**Base jurídica.** Artículo 6.1.b) del RGPD — *ejecución de un contrato*.
Para la información de tu diario que puede referirse a tu salud, que
tratamos como si fuera toda, también el **artículo 9.2.a) del RGPD — tu
consentimiento explícito**, dado al aceptar los Términos de uso y esta
política (**Sección 2-bis**).

**Categorías especiales de datos (artículo 9 del RGPD).** El campo de texto libre de una entrada puede contener lo que quien lo usa decida escribir
en él, incluidas afirmaciones que tocan la salud física o mental, las
creencias religiosas o filosóficas o la sexualidad. **No elaboramos perfiles
sobre ti con fines analíticos ni publicitarios, y no construimos ninguna
imagen de ti para venderla ni para decidir nada con ella.** Hasta la versión
1.11.1 esta frase seguía diciendo que no extraemos inferencias de salud más
allá de la comprobación de seguridad de la **Sección 6.4-bis**. No era
exacto. Parte de lo que Tides calcula a partir de tus propias entradas dice
algo de cómo has estado a lo largo de semanas: una de las líneas breves de
las pantallas **Diario** y **Ecos** compara las palabras de ánimo de tus
registros recientes con las de los anteriores, y el registro de memoria de
la **Sección 3.7-bis** anota un ánimo y hasta tres temas por entrada, como
*sleep* (sueño). Según la lectura cautelar del artículo 9 que se expone más
abajo, tratamos esos datos como información sobre tu salud, sea cual sea
nuestra intención. Cada una de esas cosas se hace para ti, no se le muestra
a nadie más y no decide nada. Hay, eso sí, una imagen de ti que sí
construimos, y preferimos nombrarla a dejar que la frase en negrita de
arriba se lea más ancha de lo que debe: el dibujo de la pantalla **Tú** se
hace automáticamente con tus propios registros de ánimo y —si las diste— con
las respuestas opcionales que se describen en la **Sección 3.2-bis**.
Conforme al **artículo 4.4) del RGPD** eso es elaboración de perfiles, así
que lo llamamos elaboración de perfiles en vez de buscar una palabra más
suave. Se hace para ti, se te muestra a ti y no se le muestra a nadie más.
No decide nada: no te concede nada, no te retiene nada, no pone precio a
nada y no te ordena frente a nadie —de modo que **no** es una decisión
automatizada del **artículo 22 del RGPD**.

Hay una segunda cosa que derivamos de tus entradas y guardamos, y esta
versión de la política es la primera que la describe: un registro breve de
sobre qué iba cada entrada, para que tu lectura diaria pueda conservar algo
de memoria de las entradas anteriores. Como el dibujo, es elaboración de
perfiles conforme al **artículo 4.4) del RGPD**, y así lo llamamos; como el
dibujo, se hace para ti, no se le muestra a nadie más y no decide nada. La
**Sección 3.7-bis** lo expone entero: qué contiene, en qué cuentas ocurre,
cómo lo tratamos bajo el artículo 9 y las tres formas distintas de detenerlo
o de que lo eliminemos. Hasta la versión 1.8 ninguna parte de este documento lo
mencionaba, y la **Sección 12** dice durante cuánto tiempo.

Hay una tercera cosa que calculamos a partir de tus entradas cuando se
escribe una lectura del día a partir del texto de tu entrada y que —como el registro
de memoria— se guarda: unos pocos hechos sencillos sobre tus entradas
recientes, como cuándo elegiste por última vez la misma palabra de ánimo, si
tus últimas entradas se sintieron con más o con menos fuerza que la de hoy,
y un asunto que ha aparecido en varias entradas este mes. Se calculan en
nuestro servidor con entradas que ya habías guardado y se envían, en una
sola línea, al modelo que escribe tu lectura (**Sección 6.4**, *Junto a tu
entrada*); existen para que la lectura pueda poner uno de esos hechos al
lado de lo que escribiste, en vez de encontrarte nueva cada día. No
guardamos la línea tal como se envió, pero los hechos que contiene se
guardan con la lectura para la que se calcularon, como parte del contexto
que se conserva con ella (**Sección 3.7**). Están en tu exportación y se
conservan mientras se conserve esa lectura: hasta que elimines tu cuenta o
hasta que nos pidas que eliminemos la entrada (**Sección 8**). Hasta la
versión 1.11.1 este párrafo decía que no se guardaban ni se almacenaban como
nada propio, y la **Sección 12** lo cuenta. Es una mirada automática a tu
propio comportamiento a lo largo de las entradas, así que conforme al
**artículo 4.4) del RGPD** también es elaboración de perfiles, y así lo
llamamos, por la misma razón que las otras dos. Como ellas, se hace para ti,
no se le muestra a nadie más y no decide nada. Y no cuenta nada en tu
contra: no hay en ella ninguna racha, ninguna serie de días, ningún recuento
de los días en que no escribiste y ninguna línea que diga que no lo has
hecho.

Desde la versión 1.14, una lectura del día escrita a partir del texto de tu entrada ya
no lleva esa línea de hechos ni una comparación con tu entrada anterior. En su
lugar recibe hasta dos pasajes breves de tus entradas anteriores (**Sección
6.4**). Los hechos ya guardados con las lecturas escritas antes de la 1.14
siguen con ellas, mientras esas lecturas se conserven.

Una cuarta cosa se calcula a partir de tus registros, **solo si la
activas**: *Lo que Tides va notando*, que mira semanas de tus registros en
busca de unos pocos tipos de cambio y te devuelve cada uno como una frase con
la que puedes reconocerte o que puedes dejar a un lado. Se calcula en
nuestro servidor sin IA, a partir de las palabras de ánimo que eliges, dónde
quedan en el dial, cuándo hiciste el registro y los temas de tus registros de
memoria; nunca lee el texto de tu entrada. Es elaboración de perfiles conforme al
**artículo 4.4) del RGPD**, como las otras tres, se conserva mientras está
activada, y al desactivarla se borra. La **Sección 3.7-ter** la describe
entera.

Una quinta cosa se calcula a partir de tus entradas, novedad de la versión
1.14: cuando una entrada tiene texto, Tides saca de él unas pocas etiquetas
(hasta tres temas de la lista cerrada de veintidós de la **Sección 3.7-bis**,
hasta cuatro personas y hasta tres lugares), cada una con el fragmento breve
de tus propias palabras en el que se apoya, y te las muestra en ese día. Es un
tratamiento automatizado de tus propias entradas para decir de qué tratan, así
que conforme al **artículo 4.4) del RGPD** es elaboración de perfiles, y así lo
llamamos. Como los demás, se hace para ti, no se le muestra a nadie más y no
decide nada: no es una puntuación, nunca recibe un nombre para tu ánimo, y
puedes quitar cualquier etiqueta. La **Sección 3.7-quater** lo expone entero.

**Otras personas en lo que escribes.** Lo que escribes puede nombrar a otras
personas —un amigo, una madre, un compañero, *mi hermana*— y decir cosas sobre
ellas, también sobre su salud o su vida privada. Forma parte de tu diario y lo
tratamos como esta política trata el resto de tu diario (**Sección 2-bis**). No
nos ponemos en contacto con las personas de las que escribes ni les pedimos
nada. Cuando las etiquetas están activadas (**Sección 3.7-quater**), Tides
guarda además cada nombre o relación que reconoce como una etiqueta de tu
cuenta, con las palabras que usaste, para poder mostrártelo de nuevo. Una
etiqueta se muestra solo a ti. Las etiquetas pertenecen a tu cuenta: no se
cruzan con otras cuentas ni con nadie fuera de Tides, y no las usamos para
construir un perfil de esa persona. Los nombres de otras personas pueden
permanecer en el texto de tu diario y en las etiquetas, los hilos, las lecturas
y las respuestas que describe esta política. Un nombre va a OpenAI donde lo dice
la **Sección 6.4**. No podemos avisar a las
personas de las que escribes de que aparecen en un diario que conservamos,
porque no sabemos quiénes son ni cómo localizarlas, e intentarlo sería
desproporcionado (**artículo 14.5.b) del RGPD**); este párrafo es la
información que podemos darles. Si crees que se te nombra en un diario que
conserva Tides, escribe a `hello@example.com`: contestaremos conforme a los
**artículos 15 a 17** en la medida en que podamos hacerlo sin revelar el diario
de otra persona, y diremos por qué cuando no podamos.

Somos conscientes de
que, bajo la lectura
amplia que el Tribunal de Justicia de la Unión Europea hace de los «datos
relativos a la salud» en los asuntos **C-184/20 *OT* (1 de agosto de 2022)** y
**C-21/23 *Lindenapotheke* (4 de octubre de 2024)**, los datos de los que
puede *inferirse* información sobre la salud son datos de categoría especial
del artículo 9 — basta con cierta probabilidad de la inferencia, no con su
certeza absoluta, y la intención del responsable del tratamiento y la exactitud
de la inferencia son irrelevantes para esa calificación. La comprobación de
seguridad de la **Sección 6.4-bis** es el único lugar donde Tides lee el
texto de tu entrada en busca de señales de riesgo; allí se tratan como datos del
artículo 9 tanto el texto de la entrada *como* la señal de autolesión
derivada. Esa señal no es lo único que se deriva del texto de tu entrada: el registro
de memoria de la **Sección 3.7-bis** también sale de ella, y ese registro
también lo tratamos como datos del artículo 9. Hasta la versión 1.11.1 este
pasaje llamaba a la comprobación de seguridad el único lugar donde derivamos
del texto de tu entrada una señal relevante para la salud.

En Android las lecturas con IA están activadas en una cuenta nueva salvo que las desactives. En iPhone, la pantalla del primer uso te pregunta si quieres permitirlas antes de abrir el diario, y luego puedes cambiar la decisión en Ajustes. Hasta la versión 1.12 este párrafo decía que ninguna de las dos elecciones resolvía por sí sola la condición distinta del artículo 9 para el texto de categorías especiales y la marca de seguridad, y las **Secciones 3.7-bis y 6.4-bis** llamaban a esa condición no resuelta. Desde la versión 1.12, la condición en la que nos basamos, para tu diario, la comprobación de seguridad y el registro de memoria por igual, es tu consentimiento explícito conforme al **artículo 9.2.a) del RGPD**, dado al aceptar los Términos de uso y esta política (**Sección 2-bis**). Desactivar las lecturas con IA lo retira para lo que escribas a partir de entonces.

Además de esa comprobación de seguridad, usamos el texto de tu entrada para escribir
la lectura y crear el registro de memoria (**Secciones 6.4 y 3.7-bis**).
También comparamos palabras de entradas anteriores con sus palabras clave
guardadas para encontrar el asunto recurrente descrito arriba, y guardamos
el contexto con la lectura (**Sección 3.7**). Si llegas a introducir
contenido sensible, tu **derecho de supresión** de la **Sección 7** es
incondicional e inmediato, y exportar y eliminar tu cuenta retira ese
contenido de nuestra base de datos en un plazo de 30 días.

**Dónde se almacena.** Base de datos Postgres en Railway, en la tabla `MoodEntry`. **También pueden quedar copias en tu teléfono.** La app conserva cifradas las entradas ya cargadas para que Hoy, el Diario y Ecos se abran sin esperar a la red. Las entradas se conservan con las lecturas, las etiquetas y los hilos que se muestran junto a ellas. Una entrada guardada sin conexión espera en una cola cifrada hasta poder enviarse. Estas copias se borran al cerrar sesión, eliminar tu cuenta desde la app o desinstalarla.

**También pueden quedar en tu teléfono palabras sin guardar, de cuatro maneras.** Las cuatro son copias cifradas del mismo tipo, con una clave del almacenamiento seguro (**Sección 9**). Estas copias se guardan en local y no se suben como borradores, y Tides no las lee para nada más que para devolvértelas. Las palabras que se guardan tras un conflicto de la bandeja de salida (la tercera manera) pueden haberse enviado ya a nuestro servidor en el intento de guardado; las ediciones hechas mientras ese guardado estaba pendiente pueden no haberse enviado.

1. Si cierras la pantalla de escritura en una entrada nueva, o en una edición de una entrada ya guardada, Tides te ofrece **dejarla para luego**. Solo si lo eliges quedan guardados el ánimo, la intensidad y las palabras sin guardar. Si estabas retomando un hilo mantenido (**Sección 3.7-quater**), su identificador y su etiqueta se guardan con ellos.
2. Si la app pasa a segundo plano mientras aún hay palabras sin guardar en la pantalla de escritura, Tides las conserva sin preguntar, porque el sistema puede cerrar la app en segundo plano y las palabras se perderían.
3. Si una entrada que esperaba en la cola se envía y el servidor ya tiene otra entrada de ese día, Tides guarda tus palabras sin guardar en el teléfono, ligadas a ese día, para que puedas seguir escribiéndolas o borrarlas.
4. Si dejas sin terminar la edición de un día anterior y ese día ya ha acabado, Tides aparta las palabras sin guardar de la misma manera.

**Los sueños tienen una reserva propia.** Si un sueño que escribiste sin conexión llega a nuestro servidor y ya hay guardado un sueño distinto para esa noche, Tides guarda las palabras sin guardar de ese sueño en el teléfono, en un almacén cifrado aparte del mismo tipo, ligadas a esa noche. Se muestran en la página del sueño de esa noche hasta que sigas escribiéndolas o las dejes ir. Nunca se añaden a una entrada, no se suben como borrador y nunca se envían a OpenAI. Las palabras del intento de guardado viajaron a nuestro servidor, que lo rechazó porque esa noche ya tenía un sueño y no guarda nada de un guardado rechazado; las palabras escritas después de esa petición, mientras el guardado estaba en cola, pueden no haberse enviado nunca. Se borran cuando sigues y guardas, las dejas ir, cierras sesión o eliminas tu cuenta desde la app. No hay otro plazo, y desinstalar Tides las elimina. Fuera de este caso, un sueño no tiene borrador: si cierras la página del sueño sin guardar, no se conserva nada (**Sección 3.2-ter**).

Una copia así de las palabras de una entrada se borra cuando la guardas, la borras, cierras sesión o eliminas tu cuenta desde la app. La tercera y la cuarta permanecen hasta que sigas escribiéndolas o las borres; no hay otro plazo, y desinstalar Tides las elimina. Hasta la versión 1.14 este párrafo decía que un borrador sin guardar solo se conservaba si elegías dejarlo para luego, y solo para la edición de una entrada ya guardada. Hasta que guardes, el servidor conserva la última entrada guardada, o ninguna.

**Cuánto tiempo.** Hasta que elimines tu cuenta o, si elegiste **Ahora no**
ante una versión nueva de los Términos de uso y de esta política, hasta 30
días después, salvo que aceptes antes (**Sección 2-bis**). La app no ofrece
por ahora la eliminación de entradas concretas; **Eliminar cuenta**, en
Ajustes, lo retira todo, y puedes pedirnos por correo (**Sección 8**) que
eliminemos entradas concretas cuando quieras.

**Widgets de la pantalla de inicio (solo Android).** Android ofrece un widget del cielo y otro del ánimo de Hoy; la app actual para iPhone no incluye widgets. El de Hoy usa el ánimo y la intensidad elegidos. Ninguno muestra tu frase ni hace peticiones de red propias. Leen un archivo pequeño del dispositivo preparado por la app y borrado al cerrar sesión. Solo aparecen si los colocas en la pantalla de inicio, donde otra persona que mire tu teléfono puede verlos; quitarlos elimina esa superficie.

### 3.2-bis Las pocas preguntas que podemos ofrecerte (opcional)

**Ahora mismo esto no está activado.** Las preguntas descritas en esta sección
están construidas pero no se ofrecen: no se pregunta a nadie, nadie ha
respondido nada, y en ninguna cuenta existe un registro de los que se
describen más abajo. Las describimos aquí igualmente, en lugar de esperar,
porque el día en que se activen deberías poder leer ya qué son, y no
enterarte después. Todo lo que viene a continuación está escrito en presente
porque es lo que será cierto cuando se ofrezcan, y las bases jurídicas que se
nombran en él —incluido el **consentimiento explícito del artículo 9.2.a)**—
se aplican si y cuando se ofrezcan, y no antes. **Si las activamos,
cambiaremos este párrafo antes de hacerlo**, con un número de versión nuevo y
el aviso descrito en la **Sección 12**.

**Qué.** En la pantalla **Tú**, Tides puede ofrecerte un conjunto breve de
preguntas —**seis**— sobre cómo te has sentido durante un tramo reciente de tu
vida. Tú decides si las respondes. Puedes saltarte cualquier pregunta y seguir,
y puedes salir en cualquier momento. Si sales antes del final, no se guarda
nada: tus respuestas se anotan únicamente cuando llegas a la última tarjeta y
confirmas ahí que quieres que las guardemos. Mandar la app a segundo plano a
mitad de camino también las descarta.

**Si dices que no, anotamos que dijiste que no —y nada más.** Lo nombramos en
lugar de dejarlo a la deducción, porque el párrafo anterior habla de tus
respuestas y no deberías tener que preguntarte si una negativa recibe otro
trato. Negarte no registra ninguna respuesta: no las hay, y nunca se envía
ninguna. Lo que sí registra es la decisión en sí, en tu cuenta: **que te lo
preguntamos y contestaste, cuándo, qué versión del texto del permiso viste y
cuál de las dos respuestas diste.** Tres campos, y ningún cuarto. Nada sobre
cómo te sientes está entre ellos.

**Por qué lo conservamos.** Para poder respetarlo. Una negativa que no
anotáramos sería una negativa que no podríamos cumplir: el ofrecimiento
volvería la próxima vez que abrieras la pantalla **Tú** en otro teléfono, o en
el mismo tras reinstalar, y tendrías que decir que no otra vez. Anotar la
decisión es lo que detiene la pregunta. Cuando la respuesta fue que sí, esos
mismos tres campos son además cómo podemos demostrar que te lo pedimos
correctamente y qué texto aceptaste, tal como nos exige el **artículo 7.1 del
RGPD**.

**Base jurídica de ese registro.** **Artículo 6.1.f) del RGPD — interés
legítimo.** El interés es nuestro y tuyo a la vez, y es estrecho: no volver a
pedirte algo que ya has rechazado. Lo ponderamos frente a tu privacidad antes
de conservarlo. El registro dice que decidiste y qué decidiste; no dice nada
sobre tu salud ni sobre cómo te sientes, así que **no** es un dato del
artículo 9 —negarse a responder preguntas sobre cómo has estado no revela nada
sobre cómo has estado.

**Tu derecho de oposición (artículo 21).** Como este registro se apoya en un
interés legítimo, puedes oponerte a él escribiendo a
`hello@example.com`. Lo eliminaremos. Preferimos decirte lo que ocurre
después a que lo descubras: una vez eliminado, ya no queda nada que nos diga
que no hagamos el ofrecimiento, así que el ofrecimiento puede volver a
aparecer. Si lo que quieres es que no se te moleste más con esto, el registro
es justamente lo que lo consigue.

**Cuánto lo conservamos, y dónde puedes verlo.** Mientras exista tu cuenta.
**Eliminar tu cuenta lo elimina**, de la base de datos activa de inmediato (**Sección 5**). Está en la
exportación de tus datos (**Sección 8**), como `questionsConsentStanding`,
`questionsConsentAt` y `questionsConsentVersion`.

Más allá de ese registro, no cambia nada. Nada en Tides funciona de otra
manera tras una negativa, no le sigue ningún mensaje, no se le cuenta a nadie
que dijiste que no, y nada de lo que respondieras o dejaras de responder pasa
a terceros. El registro se cuenta junto con los de todos los demás en la
página descrita en la **Sección 3.15**: cuántas cuentas dijeron que sí,
dijeron que no o nunca recibieron la pregunta. Ahí no se muestra ninguna
cifra que describa a entre una y cuatro personas.

**Para qué.** El dibujo de la pantalla **Tú** se hace con tus propios registros
de ánimo. Tus respuestas le dan un poco más de material, de modo que se asiente
antes en algo más fiel. Es lo único para lo que sirven.

**Base jurídica.** **Artículo 6.1.a) del RGPD — consentimiento**, junto con el
**artículo 9.2.a) del RGPD — consentimiento explícito**, porque las respuestas
sobre cómo te has sentido son datos relativos a la salud del artículo 9. Te
pedimos ese permiso en una pantalla propia, antes de la primera pregunta, y no
lo damos por dado a partir de ninguna otra cosa que hayas aceptado: ni de
iniciar sesión, ni de aceptar esta política, ni de los términos de uso. Si no lo
das, nada en Tides funciona de otra manera y no te lo volvemos a pedir.

**Cómo se retiraría ese consentimiento, dicho con exactitud.** **Dentro de la
app no hay ningún control** para ello, y preferimos nombrar la ausencia antes
que dejar que la palabra *retirar* dé a entender un botón. Dos vías hacen todo
el trabajo: escribir a `hello@example.com` y eliminamos las respuestas
—sin preguntar por qué y sin tocar nada más— o usar **Eliminar cuenta** en
Ajustes, que las elimina junto con todo lo demás que Tides tiene de ti.
Retirarlo es tan fácil como darlo, en el sentido que exige el **artículo 7.3
del RGPD**: un mensaje, sin motivos, sin formularios, y lo atendemos
nosotros.

**Qué no son estas preguntas.** No son una prueba, ni un cribado, ni una
evaluación, ni un diagnóstico. No están tomadas de ningún instrumento clínico o
de investigación publicado, ni son una versión de ninguno: las escribimos
nosotros, por separado en cada uno de los tres idiomas que Tides admite ahora,
y no afirmamos que midan nada. **No hay puntuación.** No sumamos tus respuestas, no las
promediamos, no las ponderamos y no las comparamos con ningún umbral. No hay
nivel de bienestar, ni franja, ni categoría, ni línea de tendencia: ni mostrada
a ti, ni calculada por dentro.

**El único número, dicho en vez de esquivado.** Al dibujo se le dice *cuántas*
de las seis respondiste en lugar de saltártelas. Nunca se le dice qué opciones
elegiste. Ese número es un recuento de cuánto hiciste, no una medida de cómo
estás: responde a las seis, de la manera que sea, y el número es el mismo. No se
te muestra nunca, no se escribe nunca en una lectura y no sale nunca de tu
cuenta.

Nada de lo que respondas aquí cambia lo que Tides te ofrece. Ninguna respuesta,
ni ninguna combinación de respuestas, hará jamás que Tides te muestre una
tarjeta con un teléfono de ayuda, te envíe un mensaje o contacte con nadie. La
comprobación de seguridad descrita en la **Sección 6.4-bis** lee las frases que
escribes, y solo esas.

**Dónde se guardan.** En nuestro servidor de Railway en Estados Unidos (`us-west2`, California), en tu cuenta,
junto a una nota de qué versión de las preguntas viste y qué versión del texto
del permiso aceptaste, y cuándo. **No se envían nunca a OpenAI ni a ningún otro
proveedor de IA**, por ninguna vía: ni con tu lectura diaria, ni con la semanal,
ni con el resumen de memoria de Tides+ descrito en la **Sección 6.4**, ni con
nada más. No se comparten con nadie. No los lee *Lo que Tides va notando*
(**Sección 3.7-ter**). No están en ningún widget ni en la tarjeta
para compartir. La página descrita en la **Sección 3.15** cuenta cuántos
conjuntos de respuestas se han guardado en todo Tides en un periodo; nunca
lee una respuesta, y no muestra ninguna cifra que describa a entre una y
cuatro personas. Sí están en la exportación de tus datos (**Sección 8**), porque
son tuyas.

**Cómo se comporta el ofrecimiento.** Aparece solo en la pantalla **Tú**, y
solo cuando ya hay un dibujo que afinar. Tres cosas lo detienen, y lo detienen
por plazos distintos. *Abrir* las preguntas hace que el ofrecimiento no vuelva
a hacerse **en ese teléfono** durante un tiempo, hagas después lo que hagas
dentro; eso se guarda en el propio teléfono y desaparece al desinstalar Tides.
*Responderlas* hace que no vuelva a hacerse **en ninguna parte** hasta que lo
que nos contaste deje de ser reciente, y entonces puede aparecer de nuevo: es
algo deliberado y no una forma de preguntar dos veces, porque tus respuestas
describían cómo habías estado durante un tramo concreto de tu vida, y un tramo
de vida pasa. *Decir que no* lo detiene **en todas partes y para siempre**:
para eso está el registro descrito más arriba, y es el único que sobrevive a
un teléfono nuevo y a una reinstalación. Nunca tienes que responder, no hay
ninguna cuenta atrás, y al dibujo no se le quita nada si no lo haces. No
hay recordatorio, ni notificación, ni distintivo, ni contador: las cuatro
notificaciones nombradas en la **Sección 4** siguen siendo las únicas cuatro que
Tides puede enviar. Y cuando tu cuenta ya lleva una fecha de nacimiento que te
situaría por debajo de los 16 años, no hacemos el ofrecimiento en absoluto.
**Eso es una comprobación contra una fecha que tú
elegiste darnos, no una verificación de edad**: no puede alcanzar a quien nunca
nos dio ninguna, y no verificamos la edad de nadie (**Sección 10**).

**Cuánto tiempo.** Mientras exista tu cuenta, o hasta que vuelvas a responder
las preguntas: se conserva un solo conjunto a la vez y siempre es el más
reciente, así que responder de nuevo destruye el anterior. No tienen un control
propio dentro de la app: **eliminar tu cuenta las elimina**, junto con todo lo demás
que Tides tiene de ti —fuera de la base de datos activa de inmediato (**Sección 5**)—. También
puedes pedirnos que las eliminemos por su cuenta, cuando quieras y sin dar
ninguna razón, escribiendo a `hello@example.com` (**Sección 8**); las
eliminamos en lugar de ocultarlas, y te avisamos cuando está hecho. Cuando ya
no están, el dibujo vuelve simplemente a hacerse solo con tus registros, y no
te decimos qué cambió.

### 3.2-ter Tus sueños (opcional)

**Esta sección solo se aplica si activas el diario de sueños.** Está
desactivado salvo que lo actives tú: en **Ajustes**, dentro de **Tus datos** →
**Sueños** (llamado **Diario de sueños** antes de la versión 1.14), o tocando
**Anotar sueños** en la breve introducción que el Diario muestra una sola vez en
tu teléfono, después de tu tercera entrada. Mientras esté desactivado, la app no
ofrece ninguna forma de escribir un sueño; los sueños que guardaste antes se
quedan (consulta *Cuánto tiempo*). Si tu versión de Tides no muestra ese
interruptor, nada de esta sección se aplica a ti.

**En este documento, un sueño no es una entrada.** Cuando esta política habla
de tus *entradas* o de tus *registros de ánimo*, se refiere a los momentos
descritos en la **Sección 3.2**, y nada de lo que dice sobre las entradas se
aplica a un sueño salvo que esta sección lo diga. Lo dejamos claro porque casi
todo lo que le ocurre a una entrada —la lectura del día, la comprobación de
seguridad, el registro de memoria, los patrones— no le ocurre a un sueño.

**Qué.** De cada sueño que guardas, almacenamos:

- el sueño en sí, con tus palabras, hasta 5.000 caracteres (eran 500 hasta la versión 1.14; las versiones de la app publicadas antes siguen cortando un sueño a los 500, y nuestro servidor conserva un sueño más largo que ya habías guardado cuando una de esas versiones envía su copia acortada);
- una palabra de ánimo que eliges para él en el dial, de la misma lista
  cerrada que un registro de ánimo, y su posición en el dial. **No hay
  intensidad**;
- el día en que lo trajiste a Tides, el momento en que lo guardaste y cuándo
  se modificó por última vez.

Como máximo, un sueño al día. Un sueño **no lleva lugar, ni tiempo, ni
cielo**: no se consulta ninguno para él y no se guarda ninguno con él.

También guardamos en tu cuenta si el diario de sueños está activado, para que
tu elección te acompañe a otro teléfono.

**Por qué.** Para que puedas guardar un sueño junto a tus días, en tu **Diario**,
entre los dos días entre los que cae, y volver a encontrarlo allí. Es lo único
para lo que sirve. Lo único más que
toca tus sueños, y si tienes el diario de sueños activado, es el recuento de
todo Tides que se describe más abajo.

**Base jurídica.** Artículo 6.1.b) del RGPD — *ejecución de un contrato*.
Guardar lo que escribes en el diario de sueños y mostrártelo es, precisamente,
el diario de sueños. La misma base cubre el registro de si el interruptor está
activado.

**Lo que no le ocurre a un sueño.** Cada punto de esta lista es una decisión
sobre cómo está construido Tides:

- **No se envía nunca a OpenAI ni a ningún otro proveedor de IA.** Ni para una
  lectura, ni para la carta semanal, ni como parte de lo que acompaña a tu
  lectura del día, ni para elaborar el registro de memoria de la **Sección
  3.7-bis**. Es así tanto si las **Lecturas con IA** están activadas como
  si no.
- **No se revisa en busca de nada.** La comprobación de seguridad de la
  **Sección 6.4-bis** no lo lee, así que nada de lo que escribas en un sueño
  hará aparecer la tarjeta de apoyo. Si algo de lo que llevas dentro te
  preocupa, no confíes en que Tides lo note; consulta los Términos de uso,
  **Sección 2**.
- **No se deriva nada de él.** Ni lectura, ni registro de memoria, ni marca de
  seguridad, ni puntuación. La palabra de ánimo de un sueño no cuenta en el
  dibujo de tu pantalla **Tú**, ni en los patrones de **Eco**, ni en *Lo
  que Tides va notando* (**Sección 3.7-ter**), ni en tu carta semanal,
  ni en los datos que acompañan a tu lectura del día.
- **No vuelve a ti por sí solo.** Un sueño no reaparece nunca como
  aniversario, como eco del cielo ni como un hilo que vuelve, y no aparece
  nunca en una tarjeta para compartir ni en un widget de la pantalla de inicio.
  Se muestra donde lo pusiste: en el Diario, entre sus dos días, tras la puerta
  a la noche anterior en la página de un día, y en su propia página. Es tu
  diario mostrándote tu propio sueño, no Tides trayéndolo de vuelta.
- **Dónde va el texto.** Salvo en una exportación que decidas hacer (**Sección 8**), las palabras de un sueño solo van a nuestro servidor y a Railway, que aloja su base de datos (**Sección 6.2**). No se envían a OpenAI, Sentry ni a la app Salud de Apple, y no se escriben en los logs del servidor. Una petición para cambiar un sueño existente incluye su identificador opaco en la URL; esa URL puede aparecer en un rastro HTTP de Sentry o en el log de peticiones del servidor, sin el texto del sueño. Consulta la Sección 3.10.
- **Nadie en Tides lo lee.** Ninguna pantalla de administración, informe ni
  consulta muestra un sueño. La página descrita en la **Sección 3.15** cuenta
  cuántos sueños se guardaron cada semana en todo Tides, y cuántas cuentas
  tienen el diario de sueños activado. Para ello lee el día en que se guardó
  cada sueño y de quién es, y el de quién solo sirve para contar a cuántas
  personas abarca una cifra. Nunca lee las palabras ni la palabra de ánimo.
  La cifra de una semana no se muestra cuando describiría a entre una y
  cuatro personas.

**Categorías especiales de datos personales (artículo 9 del RGPD).** Un sueño
puede contener cualquier cosa: el cuerpo, la enfermedad, la muerte, el sexo,
la fe. Lo que escribas sobre él puede revelar algo sobre tu salud, tu vida
sexual u orientación sexual, o tus convicciones religiosas o filosóficas.
Cuando lo hace, es un dato del artículo 9, igual que pueden serlo las palabras de una entrada
(**Sección 3.2**). Eso es así sea cual sea nuestra intención y miremos o no el
texto: así lo entiende el Tribunal de Justicia en **C-184/20 *OT*** y
**C-21/23 *Lindenapotheke***, y no fingimos lo contrario. Lo que sí podemos
decirte es qué hacemos con él, y es menos que con las palabras de una entrada. Lo guardamos
y te lo mostramos, y el recuento semanal de arriba lee el día en que se
guardó; nada más. No se extrae de él ninguna inferencia, y no se entrega a
nadie que pudiera extraerla.

**Base para categorías especiales.** Activar el diario de sueños es una decisión de usar esa función; no presentamos el interruptor como consentimiento explícito según el artículo 9.2.a) del RGPD. Hasta la versión 1.12 este párrafo decía que no habíamos resuelto qué condición del artículo 9.2 se aplica cuando un sueño o una entrada contienen datos de categorías especiales, y que tampoco estaba resuelta la condición brasileña del artículo 11. Desde la versión 1.12, tus sueños forman parte del diario que cubre tu aceptación de los Términos de uso y de esta política, y la condición en la que nos basamos es el consentimiento explícito que das entonces: el **artículo 9.2.a) del RGPD** y, si estás en Brasil, el **artículo 11, I, de la LGPD** (**Sección 2-bis**). La base contractual del artículo 6 indicada arriba no cambia. Desactivar la función deja en tu cuenta los sueños ya guardados, como se explica abajo.

**Dónde se almacena.** Base de datos Postgres en Railway, en Estados Unidos (`us-west2`, California), en la tabla `DreamEntry`. El interruptor es un campo de tu
cuenta. **También pueden quedar copias en tu teléfono**, cifradas con una
clave guardada en el almacenamiento seguro de tu propio teléfono (**Sección
9**). La app conserva los sueños que ya ha cargado, para que tu Diario se abra
sin esperar a la red. Un sueño que guardas sin conexión se queda en tu
teléfono hasta que puede enviárnoslo, y entonces sale de esa cola. Salvo el caso descrito en la **Sección 3.2**, en el que las palabras sin guardar de un sueño que choca con otro ya guardado se conservan en el teléfono, un sueño no
tiene borrador sin guardar: si cierras la página del sueño sin guardar, no se
conserva nada. Todas las copias de tu teléfono se borran cuando cierras sesión
o eliminas tu cuenta desde la app, y desinstalar Tides las elimina.

**Cuánto tiempo.** Hasta que elimines tu cuenta. **Desactivar el diario de
sueños no elimina nada.** Los sueños que ya guardaste siguen en tu Diario y en
tu exportación, y la app deja de ofrecerte la elección.
Si cambias un sueño el mismo
día en que lo escribiste, el texto nuevo sustituye al anterior.
La app no ofrece eliminar un sueño suelto. **Eliminar cuenta** los elimina
todos, de la base de datos activa de inmediato. También puedes pedirnos en `hello@example.com` que eliminemos cualquier sueño, o todos, en cualquier momento y sin cerrar tu
cuenta (**Sección 8**).

**En tu exportación.** Tu archivo de exportación (**Sección 8**) contiene todos
los sueños que guardamos de ti, y si el diario de sueños está activado.

### 3.2-quater La app Salud de Apple (opcional, en iPhone)

**Esta sección solo se aplica a la app de Tides para iPhone, con iOS 18 o
posterior, y solo si la activas.** En la app para iPhone, **Ajustes → Tus
datos → App Salud** está desactivado salvo que lo actives tú. Cuando lo haces,
iOS te pregunta, en su propia pantalla, si permites que Tides añada datos de
*estado de ánimo* a la app Salud de tu teléfono. Tides no añade nada salvo que
también lo permitas allí, y si no lo permites, el interruptor vuelve a
desactivarse. La app para Android no tiene este interruptor, y Tides no añade
nada a Health Connect ni a ninguna otra app de salud en Android.

**Qué añade Tides.** Por cada registro de ánimo que guardas en ese iPhone con el
interruptor activado, Tides añade a Salud un registro del tipo que Apple llama
*ánimo del día*, con la fecha y la hora de tu registro. Contiene tres cosas:

- **Lo agradable o desagradable que ha sido el día**, como un número en la
  escala de Apple, de −1 a +1. Tides lo calcula a partir de la palabra de ánimo
  que elegiste y de con cuánta fuerza la sentiste, con una tabla fija. Solo se
  escriben siete valores: 0, ±0,29, ±0,57 y ±0,86. Tides nunca escribe ninguno
  de los extremos de la escala. Salud lo muestra como una de sus siete franjas,
  de «Muy desagradable» a «Muy agradable».
- **Para tres de las cinco palabras de ánimo, una de las palabras de Apple para
  un sentimiento**: la de alegría (*Happy*) para *radiante*, la de satisfacción
  (*Content*) para *a gusto* y la de tristeza (*Sad*) para *triste*. *Bien* e
  *inquieto* se añaden sin ninguna palabra. Ninguna de las palabras de Apple es
  fiel a ellas en los tres idiomas en los que está escrito Tides, y preferimos
  no añadir nada a añadir un sentimiento que no elegiste.
- **Una etiqueta técnica**: el identificador de tu entrada en nuestra base de
  datos y un número de versión. Sirven para que, si cambias una entrada, su
  registro en Salud se sustituya en lugar de añadirse otro. El identificador es
  una cadena aleatoria que no significa nada fuera de nuestra base de datos.

Eso es todo.

**Lo que Tides nunca añade.** Lo que escribes y tus sueños (**Sección
3.2-ter**) no se añaden nunca. Tampoco nada de lo que Tides deduce de tus
entradas: ni lecturas, ni el registro de memoria (**Sección 3.7-bis**), ni la
marca de seguridad (**Sección 6.4-bis**), ni el tiempo, la luz, la luna o el
lugar, ni lo que Apple llama *asociaciones*. No se añade nada por un registro
que guardaste antes de activar el interruptor, en la app para Android o con el
interruptor desactivado. No se recuperan días pasados.

**Tides no lee registros de la app Salud.** Pide a iOS permiso para *añadir* datos de estado de ánimo y comprueba ese permiso en el dispositivo. No puede leer ningún registro de estado de ánimo, tampoco los que añadió, ni otros datos de salud. Ninguna muestra de Salud vuelve a Tides ni a nuestro servidor. Si falla una escritura, podemos enviar a Sentry un mensaje técnico de error y el nombre de la operación (Sección 3.10), sin tu texto ni la muestra de Salud.

**Adónde va y quién decide después.** El registro lo escribe la app de Tides de
tu teléfono en la app Salud de tu teléfono. No pasa por nuestro servidor: este no recibe copia ni informe de éxito; la app solo comprueba el permiso y el resultado de la escritura en el dispositivo. Una vez en Salud,
forma parte de tus propios datos de salud, y eres tú quien decide qué pasa con
él. Puedes verlo, cambiarlo o borrarlo en la app Salud. Cualquier otra app a la
que hayas permitido leer el estado de ánimo en Salud puede leerlo, pero ese
permiso lo das tú, en Salud, no nosotros. Que tus datos de Salud se guarden
también en iCloud es un ajuste tuyo con Apple, bajo las condiciones de Apple.
Tides no guarda nada en iCloud.

**Cuando lo desactivas o te vas.** Desactivar el interruptor hace que Tides deje
de añadir nada a partir de ese momento, y también retirar el permiso de Tides en
los Ajustes del iPhone o en la app Salud. Ninguna de las dos cosas quita lo que
ya está allí. **Tides no borra registros de la app Salud**: ni cuando desactivas
el interruptor, ni cuando retiras el permiso, ni cuando eliminas tu cuenta de
Tides. Desinstalar Tides tampoco los quita. Se quedan en Salud hasta que los
borres allí. Si cambias un registro de ánimo con el interruptor activado, su
registro en Salud se sustituye por el ánimo nuevo. Si el interruptor está
desactivado cuando lo cambias, el registro en Salud conserva el ánimo anterior.

**Base jurídica.** Para esta escritura opcional en Salud, nos basamos en el
artículo 6.1.a) del RGPD — *consentimiento* — y solicitamos el **consentimiento
explícito del artículo 9.2.a) del RGPD**. Tratamos lo que Tides
añade como datos relativos a la salud. Escrito en un registro de salud como
medida de cómo te sentiste, es un dato de salud, sea cual sea la palabra de la
que partió. Das ese consentimiento con dos actos: activar el interruptor y
permitirlo después en la pantalla de permisos de iOS. Lo retiras con uno:
desactivar el interruptor (o retirar el permiso en iOS). Es tan fácil como
darlo, y surte efecto para todos los registros posteriores. Retirarlo no hace
ilícito nada de lo ya añadido y, como se explica arriba, no lo borra. **Si
estás en Brasil:** solicitamos el *consentimento específico e destacado* del
**artículo 11, I, de la LGPD** mediante esos mismos dos actos. Sigue pendiente
de revisión interna si este proceso cumple las condiciones distintas del
artículo 9 del RGPD y del artículo 11 de la LGPD; no presentamos esa cuestión
jurídica como resuelta.

**Lo que nunca haremos con ello.** Tides añade tu ánimo a la app Salud para que
puedas verlo junto al resto de tus datos de salud, y por ninguna otra razón. No
usaremos nada de lo que Tides añade a Salud, ni nada sobre cómo usas Salud, para
publicidad, marketing ni minería de datos. No lo venderemos ni se lo daremos a
nadie. Tides no pide leer la app Salud. Si eso cambiara algún día, esta sección
y la **Sección 12** cambiarían antes, con el aviso en la app.

**Dónde se guarda y cuánto tiempo.** No lo guardamos nosotros. Está en la app
Salud de tu teléfono, y allí donde hayas decidido guardar tus datos de Salud,
mientras lo conserves. El registro de ánimo del que procede se guarda
exactamente como describe la **Sección 3.2**. Si el interruptor está activado se
guarda solo en tu teléfono.

### 3.2-quinquies Decir una entrada en voz alta en lugar de escribirla (opcional)

**En palabras sencillas.** Al escribir un registro puedes hablar en lugar de teclear. Tu teléfono graba lo que dices, nuestro servidor pasa la grabación a OpenAI para que la escriba, y las palabras vuelven al cuadro de la entrada. Tú las lees y las cambias si quieres. Las palabras se convierten en una entrada guardada del diario solo cuando guardas. Las palabras sin guardar pueden conservarse en tu teléfono como explica la **Sección 3.2**; nuestro servidor también guarda temporalmente en caché el texto devuelto, como se explica abajo. No se graba nada si no lo inicias tú. **La grabación sale siempre de tu teléfono:** en Tides no hay ninguna forma de decir una entrada que mantenga el audio en el teléfono, y Tides no usa el reconocimiento de voz de Apple ni de Google en el teléfono.

**Cómo se escribe.** Hablar se ofrece solo mientras las lecturas con IA están activadas y la función se ha activado para tu cuenta (llega a las cuentas por etapas). Funciona así:

- Tu teléfono graba un archivo de audio (m4a) de hasta cinco minutos y lo envía por una conexión cifrada a nuestro servidor, que lo envía al servicio de voz a texto de OpenAI en Estados Unidos (**Sección 6.4**). Lo único más que se envía es el idioma que usas, como pista. No enviamos tu nombre, correo electrónico, identificador de cuenta, coordenadas ni datos de nacimiento. El modelo es hoy `gpt-transcribe` de OpenAI.
- **Tides no almacena ni registra la grabación en sus servidores.** Nuestro servidor la tiene solo en memoria mientras se escribe, y si el proceso necesita un archivo temporal, ese archivo se borra al instante.
- Nuestro servidor guarda las palabras devueltas en memoria, con una clave de petición, durante un máximo de diez minutos desde el inicio de la petición. Una petición repetida puede reutilizarlas mientras esa entrada de caché siga disponible; de lo contrario, la grabación puede enviarse otra vez a OpenAI, y se cuenta de nuevo para el límite diario. Después se eliminan. Este paso nunca escribe las palabras en nuestra base de datos.
- La app intenta borrar la grabación tras completar la transcripción, cancelar, salir de la pantalla o producirse un fallo definitivo. Tras un fallo que permite reintentar, la conserva para un intento más. Si el borrado falla o la app se cierra antes, el archivo puede permanecer en el almacenamiento privado de la app hasta que se elimine.
- **OpenAI es el encargado ya descrito en la Sección 6.4, bajo las mismas condiciones de API.** La tabla de conservación publicada por OpenAI indica que el servicio de transcripción que usamos no conserva contenido para supervisar abusos ni como estado de la aplicación. El contenido de la API no se usa para entrenar modelos. Nos apoyamos en esa tabla publicada; si cambia, actualizaremos esta política y te avisaremos antes de que el cambio surta efecto. La afirmación de 30 días de la Sección 6.4 se aplica a las llamadas de texto, no a esta.
- La grabación no pasa por nuestra comprobación de seguridad sobre señales de autolesión, porque esa comprobación lee texto. Las palabras se comprueban, y se usan para una lectura, solo después de que guardes la entrada, por los mismos pasos que cualquier entrada que teclees (**Secciones 3.7 y 6.4-bis**). No se envía nada para leerlo como entrada antes de que guardes.
- Hablar está desactivado mientras las lecturas con IA estén desactivadas: con ellas desactivadas, el control Hablar no se ofrece y no se graba nada.

**Lo que no hacemos.** No usamos la grabación para identificarte, para analizar tu voz ni para nada distinto de escribir las palabras. No creamos una huella de voz ni otra plantilla biométrica. No la usamos para publicidad y no entrenamos modelos de IA con ella (**Sección 4**). Tides no registra qué palabras de una entrada se dijeron y cuáles se teclearon. Hablar se ofrece al escribir las palabras de un registro; no se ofrece para los sueños (**Sección 3.2-ter**).

**Permisos.** La primera vez que pulsas Hablar, tu teléfono te pide permiso para usar el micrófono. En Android el permiso es `RECORD_AUDIO`. Tides no pide el permiso de reconocimiento de voz de iPhone. El micrófono se usa solo mientras grabas, algo que inicias y detienes tú, y durante no más de cinco minutos. Si lo rechazas, Hablar no funciona y escribir no se ve afectado; puedes cambiar de idea en los ajustes del teléfono.

**Un límite diario, y qué guarda.** Para limitar el coste y los abusos, Hablar escribe como máximo **15 minutos de voz al día** por cuenta. El límite se cuenta sobre la duración que nuestro servidor mide en la grabación antes de enviarla (la mayor entre la duración que declara tu teléfono y la leída del archivo), y se corrige después con la duración que informa OpenAI. Es un límite sobre tiempo contado, no una garantía sobre la duración real de cada grabación. Para aplicarlo, nuestro servidor guarda, por cuenta y día (contado en UTC), **un número de segundos**, la hora del último cambio de la fila y, mientras se escribe una grabación, la hora a la que nuestro servidor aceptó esa petición (una sola lectura del reloj, tomada cuando se admite la petición). Borra esa hora cuando termina el recuento de esa grabación; si no se borra, permanece hasta que se elimina la fila, y en cualquier caso se ignora pasados diez minutos. No contiene audio ni palabras. Aparte, por cada grabación que nuestro servidor acepta enviar a OpenAI, incluida una que luego no llega a OpenAI, guarda un registro breve **sin tu identificador de cuenta**: el día, los segundos reservados para ella, la hora en que se aceptó (la misma lectura del reloj de arriba) y, cuando nuestro servidor ha terminado el recuento, la hora en que lo hizo. Esa última hora queda vacía si el recuento nunca termina, por ejemplo porque el servidor se detiene a mitad de la llamada. El registro se usa solo para limitar cuántas grabaciones se escriben a la vez en todo Tides y para contar cada una una sola vez. La hora de aceptación está también en la fila de tu cuenta, y esa fila registra cuándo cambió por última vez, lo que ocurre cuando termina el recuento, de modo que el registro puede asociarse a tu cuenta comparando esas horas; lo tratamos como dato personal y no lo usamos para buscar las grabaciones de nadie. Las filas de ambos tipos de días anteriores se borran cuando entra la siguiente petición y en un barrido cada seis horas, de modo que cada una desaparece a los dos días de su fecha como máximo. La fila de tu cuenta se borra con tu cuenta si eso ocurre antes. **El registro sin identificador no se borra con tu cuenta**; se borra por la regla de los dos días. Ninguno contiene palabras tuyas ni audio. **Ninguno forma parte de tu exportación**, porque cada uno contiene solo segundos y horas, no nada que hayas escrito o grabado, y ambos desaparecen en dos días como máximo; puedes preguntarnos por cualquiera de ellos por correo en ese plazo (**Sección 8**). Aparte, la página descrita en la **Sección 3.15** anota, por día y sin ningún identificador de cuenta, el número de llamadas, cuántas fallaron, los minutos escritos y lo que costaron.

**Base jurídica.** Escribir lo que dices es la función que pides al pulsar Hablar, así que, para la cuenta y la entrada, es el **artículo 6.1.b) del RGPD, ejecución de un contrato**. Lo que dices puede tratar de tu salud, y lo tratamos como el diario: **artículo 9.2.a), tu consentimiento explícito**, que das al aceptar los Términos de uso y esta política (**Sección 2-bis**). **Para quienes lean desde Brasil**, se aplica el **artículo 11, I de la LGPD** sobre la misma base. Lo retiras como el diario. Hablar es opcional: puedes escribir en cualquier momento, o desactivar las lecturas con IA para que no se envíen grabaciones.

**Cómo evitarlo.** Escribe en lugar de hablar; o desactiva las lecturas con IA en **Ajustes → Tus datos → Lecturas con IA**, y a partir de entonces no se envía ninguna grabación a OpenAI; o rechaza el permiso del micrófono.

**Dónde se guarda y cuánto tiempo.** Tides no almacena la grabación en sus servidores; arriba se indica qué hace tu teléfono y la conservación publicada por OpenAI. Las palabras son una entrada guardada del diario solo si guardas, y entonces exactamente como dice la **Sección 3.2**; antes de eso, véase lo dicho arriba sobre las palabras sin guardar. El recuento diario se conserva como se ha indicado.


### 3.3 Datos de nacimiento (opcional)
**Solo Android.** La app para iPhone no pide datos de nacimiento ni usa los guardados para crear nuevas lecturas de cartas.


**Qué.** Tu fecha de nacimiento, tu hora de nacimiento (en formato HH:MM, 24
horas) y la latitud, la longitud y la etiqueta de tu lugar de nacimiento.

**Por qué.** Tides usa tus datos de nacimiento para calcular una carta natal y
para generar lecturas de tinte astrológico sobre cómo se relaciona el cielo
actual con tu carta. Los datos de nacimiento son *opcionales*, y lo son de dos
maneras distintas.

La lectura natal que se muestra en la app puede describir el Sol, la Luna y el
ascendente, los planetas personales (Mercurio, Venus y Marte), los planetas
sociales (Júpiter y Saturno) y —cuando la hora y el lugar de nacimiento hacen
fiables las casas— el regente astrológico moderno del ascendente. Son lecturas
distintas de la misma carta natal derivada. No añaden una nueva categoría de
datos personales, un nuevo destinatario, un nuevo plazo de conservación ni una
finalidad nueva para los datos de nacimiento.

**Primero, Tides solo los lee si dices que sí.** El registro inicial ya no
pide datos de nacimiento. En **Ajustes** puedes introducirlos y guardarlos con
la astrología desactivada, también mientras completas lo que hace falta para
activarla. La astrología solo pasa a ser efectiva cuando la activas con datos
de nacimiento completos y válidos; guardar datos de nacimiento completos y válidos calcula y guarda tu carta natal aunque la astrología esté desactivada; el interruptor controla si la capa de astrología está activa, y no se muestra ni se lee nada astrológico hasta que lo está. Nada
más en la app depende de esta elección: tus registros de estado de ánimo, lo
que escribes, tu lectura del día y el tiempo y la luna que se guardan con cada
entrada funcionan exactamente igual en ambos casos. Hasta la versión 1.14 este párrafo decía que el registro inicial te
preguntaba «¿Quieres que te leamos el cielo?», con las respuestas **«Leer mi
cielo»** y **«Astrología, por ahora no»**, y que después mostraba las pantallas
de fecha, hora y lugar de nacimiento, seguidas de una pantalla para tu
ubicación actual. El registro inicial ya no tiene ninguna de esas pantallas; los
datos y la elección están en Ajustes.

**Una segunda vía a las mismas pantallas de Ajustes, en Android.** Una tarjeta de Ecos también lleva a ellas. Se muestra como mucho una vez en un teléfono, a una cuenta que lleva un tiempo en uso y tiene la astrología desactivada, y tiene dos botones: uno abre las pantallas de Ajustes y el otro la descarta. No recoge nada ni activa nada; los datos de nacimiento y el interruptor se introducen y se activan en Ajustes, como se explica arriba. La app recuerda en el teléfono, en el almacenamiento seguro, que la tarjeta se mostró y que la abriste o la descartaste, y no vuelve a mostrarla. La app para iPhone no tiene esa tarjeta.

**Si dices que sí, la capa necesita tres cosas antes de poder leer nada: una
fecha de nacimiento, una hora de nacimiento y un lugar de nacimiento que
podamos situar en un mapa.** Si falta cualquiera de las tres, la capa está
apagada en la práctica aunque el interruptor esté puesto: conservamos lo que
nos diste, sin leerlo, y no se calcula ni se muestra nada astrológico. Esto es
más estrecho de lo que describían versiones anteriores de esta política: hasta
la versión 1.9 este párrafo decía que Tides *«calcula lo que puede con lo que
le has dado»*, lo cual era cierto cuando se escribió y dejó de serlo el **10
de septiembre de 2026**, cuando se retiraron las lecturas de carta parcial.
Rellenar el campo que falta activa la capa; no hay que volver a introducir
nada.

**Así que aquí hay tres cosas distintas que una persona puede hacer, y solo
una de ellas es una retirada del consentimiento.** Un **interruptor**
desactivado oculta las superficies astrológicas y deja los datos donde están.
Un **campo obligatorio que se vacía** —borrar la hora de nacimiento, por
ejemplo— no oculta por sí mismo ninguna superficie ni retira nada, pero sí
detiene el tratamiento, porque la capa no puede leer una carta incompleta.
**Eliminar tus datos de nacimiento**, que se describe a continuación, es la
retirada: elimina los datos y desactiva el interruptor en el mismo acto. Las
exponemos por separado porque es fácil confundirlas y no tienen el mismo
efecto.

**Segundo, más adelante puedes desactivar toda la capa sin eliminar
nada.** **Ajustes → Datos de nacimiento** tiene un interruptor
**Astrología**, tengas o no datos de nacimiento guardados.
Desactivarlo oculta todas las superficies de tinte astrológico de la
app — la página El cielo, a la que se llega desde Ecos, con sus filas de carta y
el horóscopo semanal, y la historia natal de tu página — desde el momento en que lo desactivas.
**Desactivar este interruptor no elimina tu fecha, hora ni lugar de
nacimiento, ni la carta calculada a partir de ellos.** Todo eso
permanece en nuestra base de datos, sin que la app lo lea, hasta que
vuelvas a activar el interruptor (no hace falta volver a introducir
nada) o elimines los datos tú mismo, como se explica a continuación. Un
interruptor que oculta una superficie no es el mismo acto que retirar el
consentimiento que nos permitió recoger los datos que hay detrás, y no
lo describimos como si lo fuera.

**Base jurídica.** Artículo 6.1.a) del RGPD — *consentimiento*.
Das este consentimiento introduciendo tus datos de nacimiento en Ajustes y
activando allí el interruptor **Astrología**. En Android, la tarjeta de Ecos solo
lleva a esas pantallas; el consentimiento es el interruptor. Introducirlos y guardarlos con el
interruptor desactivado es un acto tuyo y deliberado, y guardar datos completos y válidos calcula y
guarda tu carta natal aunque el interruptor esté desactivado; el interruptor
controla si la capa de astrología está activa. Hasta la versión 1.14 la pantalla del registro inicial descrita arriba
era una segunda forma de darlo; esa pantalla ya no existe. **Retirar ese consentimiento es una acción separada y deliberada,
y esto es exactamente lo que hace.**

**Ajustes → Datos de nacimiento → Eliminar datos de nacimiento** es un
control de mantener pulsado — hay que mantenerlo pulsado a propósito,
para que no se pueda activar con un toque accidental — y completarlo
hace cuatro cosas, todas en la misma solicitud: borra tu fecha, hora y
lugar de nacimiento, y sus coordenadas, de nuestra base de datos; elimina
la carta natal calculada a partir de ellos; elimina el texto de la
historia natal de tu página, porque ese texto se escribió a partir de una
carta que ya no existe; y desactiva el interruptor **Astrología**, para
que la app deje de intentar leer una carta que ya no está. Esto se
ejecuta en el momento en que completas el gesto de mantener pulsado: los
valores se eliminan de la base de datos activa de inmediato, en los mismos términos que describe el resto de la **Sección 5**. **No se puede deshacer.** Volver a escribir la misma fecha,
hora y lugar después crea un registro nuevo y calcula una carta nueva a
partir de él; no restaura lo que se borró, y no se conserva en ningún
sitio ninguna versión del texto de la historia natal eliminado para que
puedas volver a él.

**Qué no toca la eliminación de tus datos de nacimiento.** La eliminación también borra los textos generales del cielo de cada día guardados en caché que no están vinculados a ninguna entrada. Se vuelven a generar cuando la app los solicita. Todo lo demás de tu cuenta se conserva. Tus entradas no se ven afectadas. Cualquier horóscopo semanal ya generado y guardado en
tu cuenta antes de que eliminaras tus datos de nacimiento (**Sección
3.7**) no se elimina ni se reescribe por esta acción — se generó a
partir de la carta tal como existía en ese momento, permanece en tu
historial de Diario y Ecos, y se incluye si exportas tus datos, hasta
que lo elimines tú mismo o elimines la cuenta. El contexto celeste
guardado en cada una de tus entradas pasadas (**Sección 3.6**) — las
posiciones del Sol, la Luna y los planetas en el momento en que las
escribiste — no proviene en absoluto de tus datos de nacimiento, y
eliminar tus datos de nacimiento no lo afecta.

**Cómo se encuentra el lugar, y qué envía eso hacia fuera.** Hay dos formas de
darle a Tides tu lugar de nacimiento, y cada una envía algo fuera de la app. Si
lo **escribes**, el texto que escribes se envía —cada vez que haces una pausa,
en cuanto has escrito al menos dos caracteres— a la **búsqueda de nombres de
lugar de Open-Meteo** (**Sección 6.5**), junto con el idioma de tu interfaz,
para que la app pueda ofrecerte lugares coincidentes entre los que elegir. Ese
texto es una búsqueda del pueblo en el que naciste, que es un dato de nacimiento
por derecho propio, y preferimos nombrarlo antes que dejar que se esconda
dentro de la frase «buscamos el lugar». Si en cambio tocas **Usar mi
ubicación**, el sistema operativo de tu teléfono convierte tu coordenada actual
en el nombre de un lugar enviando esa coordenada a Apple o a Google,
exactamente como describe la **Sección 3.4**.

**Dónde se almacena.** Base de datos Postgres en Railway, en la tabla `User`.
La carta natal derivada, cuando existe, se almacena junto a ellos, como un
bloque JSON, para que no haya que recalcularla en cada actualización.

**Cuánto tiempo.** Hasta que la elimines como se ha descrito arriba, o
hasta que elimines tu cuenta. Desactivar el interruptor **Astrología** no
acorta esto — ver arriba.

**Nota sobre la astrología.** Tides trata la astrología como una lente
reflexiva, no como un sistema predictivo ni como un sustituto del consejo
profesional. Consulta los **Términos de uso**, Sección 4, para la advertencia
completa sobre la astrología. No usamos tus datos de nacimiento para ninguna
finalidad más allá de calcular tu carta natal y las lecturas que ves en la app.

### 3.4 Ubicación actual (para el tiempo)

**Qué.** Tides puede leer tu latitud y longitud actuales mientras la app está abierta. También puedes escribir un lugar y cambiar o borrar el lugar guardado desde Ajustes. Nunca pedimos ubicación en segundo plano.

**Para qué y base jurídica.** Usamos el lugar para el tiempo local, la luz del día, el contexto lunar y el lugar y la luz asociados a un registro. La base del artículo 6.1.b) del RGPD es la ejecución del servicio de diario que solicitaste. El recuento colectivo del cielo, descrito abajo, usa el artículo 6.1.f), con el derecho de oposición allí explicado.

**Precisión y destinatarios.** Android y iPhone pueden pedir ubicación precisa en primer plano. El sistema te permite negarla o elegir una ubicación aproximada; también puedes escribir un lugar. Una lectura precisa puede servir en el teléfono para encontrar la ciudad correcta. El geocodificador del teléfono envía esa lectura a Apple en iPhone o al servicio de ubicación que incluya el dispositivo Android (Google en los teléfonos con Google Play Services). La solicitud sale del sistema operativo, no de nuestro servidor. No incluye tu nombre, cuenta, ánimo, texto de entrada ni datos de nacimiento. Apple o Google pueden recibir la dirección de red del teléfono según sus propias condiciones. Puedes evitar la consulta denegando el permiso de ubicación y escribiendo un lugar.

**Coordenadas enviadas a Tides.** La app redondea cada coordenada que envía a nuestro servidor a una cuadrícula fija de 0,03 grados, de unos pocos kilómetros por casilla. Nuestro servidor también redondea las coordenadas que recibe. El lugar guardado en la cuenta, el punto de consulta del tiempo y el punto de una entrada nueva usan esa cuadrícula. La lectura precisa se usa en la memoria del teléfono para consultar el nombre del lugar; Tides no guarda esa lectura sin redondear. Las coordenadas almacenadas antes del cambio pueden seguir siendo más exactas hasta que concluya la migración de producción. Por eso, la ficha de privacidad de la App Store sigue declarando ubicación precisa y aproximada.

**Lugar conservado con una entrada.** Al guardar un registro con una lectura de ubicación de como máximo 30 minutos, la entrada puede conservar la ciudad, el punto redondeado y una categoría de luz calculada a partir de la hora y el punto. Si el nombre llega justo después de guardar, puede añadirse entonces. Sin una lectura reciente, la entrada no conserva esos datos ni los toma del lugar guardado en tu cuenta. Las entradas anteriores no se completan retroactivamente. Con el tiempo, estos lugares forman un historial aproximado de dónde escribiste. El nombre de la ciudad se conserva con la entrada, y todo ello está en tu exportación como `placeLabel`, `placeLat`, `placeLng` y `lightBucket`. Las versiones de la app publicadas antes de la versión 1.15 de esta política también muestran la ciudad en la página de ese día, en el Diario; las posteriores no la muestran. Cuando se envía una entrada a la app, nuestro servidor calcula además, a partir de su lugar guardado y su hora, la hora local a la que se escribió, solo para que la app elija la imagen decorativa de la entrada; esa hora no se guarda, no está en tu exportación y no se envía a nadie. No se envía a OpenAI ni se usa para publicidad. La app no tiene un control para quitar el lugar de una sola entrada; puedes pedir a `hello@example.com` que lo borremos de una o de todas, o eliminar tu cuenta.

**Dónde y cuánto tiempo.** El lugar de la cuenta está en la tabla `User` de Postgres de Railway en el oeste de Estados Unidos hasta que lo cambies, borres o elimines la cuenta. El lugar de una entrada está en su fila `MoodEntry` mientras exista la entrada, salvo que nos pidas borrarlo. La app también guarda una lista corta de nombres de lugares recientes en el teléfono, que se borra al cerrar sesión o desinstalar. La Sección 3.2 describe las copias locales de entradas.

**Un segundo uso de esa coordenada: contar dónde está la gente que usa
Tides.** Cada media hora, y solo cuando la app lo pide, nuestro servidor
calcula una sola frase sobre el cielo que hay sobre Tides en conjunto —algo
como *«la mayor parte de Tides está bajo un cielo despejado»*—. Tu ubicación
guardada es una de las ubicaciones que se cuentan para producirla. Esto es
nuevo en la versión 1.5 y es lo primero en Tides construido con datos de más
de una persona, así que describimos el mecanismo entero en lugar de resumirlo.

**Quién la ve, y en qué versiones.** Las versiones de la app publicadas antes de la versión 1.14 de esta política muestran esa frase en Ecos. Las versiones posteriores no la muestran en ninguna parte y ya no la piden: la página del cielo es ahora la página de astrología, y las tarjetas de la luna, la luz, el calor y la sala que la llevaban han desaparecido. Nuestro servidor sigue respondiendo a las versiones anteriores y calcula la frase cuando una app se la pide; no sabe, y no registra, si esa app la muestra después. El recuento de cuentas con lugar guardado en que se basa la frase incluye a toda cuenta con un lugar guardado, sea cual sea la versión que use. Cómo funciona el cálculo, sus umbrales y tu vía para oponerte son los mismos para todas las versiones, y se describen a continuación.

**Cómo se construye.** Cada cuenta que tiene una ubicación guardada se sitúa
en una casilla de medio grado de lado —unos 55 kilómetros: una ciudad, no una
calle—. Contamos cuántas cuentas caen en cada casilla, tomamos las
**cuarenta** casillas con más cuentas y preguntamos a Open-Meteo qué tiempo
hace en **el punto central de cada una de esas casillas**. Ese punto central
es una posición fija de una cuadrícula: no es tu coordenada, y no es la de
nadie. El tiempo de cada casilla cuenta entonces por tantas cuentas como haya
en ella, y la condición con más peso entre todas se convierte en la frase. Lo
que sale es una palabra de condición —despejado, nublado, lluvia, niebla,
nieve, o *disperso* cuando ninguna domina—, un cuantificador —*la mayor parte*
o *alrededor de la mitad*— y la hora a la que se calculó. Ese es el resultado
entero, y es el mismo para todo el mundo.

**Lo que nunca contiene.** Ningún nombre. Ninguna ciudad. Ningún país. Ninguna
coordenada. Ningún recuento de personas, ningún porcentaje, ningún mapa,
ninguna comparación con ayer, y nada sobre ti en particular: la frase nunca
dice *tu*, y se lee igual estés dentro o fuera de las casillas contadas. Nada
de lo que escribiste interviene. Lee tu lugar guardado y nada más: ni tus
entradas, ni tu ánimo, ni el texto de tu entrada, ni tus datos de nacimiento, ni tus
lecturas, ni si has hecho alguna vez un registro. No puede decirle a nadie que
usas Tides, porque no nombra a nadie.

**Cuándo callamos en lugar de hablar.** La frase se retiene por completo —la
app muestra sencillamente otra cosa en su lugar, y tú no ves ningún hueco—
salvo que se cumpla todo esto: que al menos **30** cuentas tengan una
ubicación guardada (las cuentas que se hayan opuesto, más abajo, no se
cuentan); que esas ubicaciones caigan en al menos **tres** casillas distintas;
y que las casillas muestreadas reúnan al menos el **70 %** de todas las
cuentas con ubicación. El umbral de las tres casillas es el que más importa:
con todo el mundo en una sola ciudad, *«la mayor parte de Tides está bajo un
cielo despejado»* querría decir *«en Barcelona está despejado»* con un disfraz
puesto. Cada umbral se comprueba dos veces —una antes de hacer ninguna
consulta del tiempo y otra sobre las casillas que efectivamente respondieron—,
de modo que una consulta fallida no pueda dejar que la frase hable de menos
gente de la que los umbrales exigen. Si se queda corta, no decimos nada en
absoluto antes que decir algo más pequeño con voz segura.

**Base jurídica.** **Artículo 6.1.f) del RGPD — interés legítimo.** El interés
es nuestro y tuyo a la vez: dar a quien abre una versión de Tides que la muestra la sensación verdadera, y
sin nombres, de que no es la única persona bajo el cielo, que es lo único que
un diario privado no puede ofrecer por sí solo. Sopesamos ese interés frente a
tus derechos antes de construirlo, en una evaluación de interés legítimo
escrita. Su forma breve es que la entrada es una coordenada gruesa que ya nos
habías dado para un fin expuesto en esta misma sección, que el resultado no
identifica a nadie y no se puede hacer que identifique, y que de él no se
puede recuperar a ninguna persona. Puedes pedirnos esa evaluación escribiendo
a `hello@example.com`, y te la enviaremos.

**Tu derecho de oposición, y cómo ejercerlo.** Como esto se apoya en el
interés legítimo, el **artículo 21.1 del RGPD** te da derecho a oponerte, y
hay una vía. Escribe a `hello@example.com` y pide que te dejemos fuera de
ese recuento. Marcamos tu cuenta y, desde el siguiente cálculo de media hora,
ya no se te cuenta: ni en ninguna casilla ni en el total sobre el que se mide
ese 70 %. **No hay ningún interruptor para esto en Ajustes.** Preferimos
decírtelo con claridad antes que describir un control que no existe: una
versión anterior de este documento hizo lo segundo con otro control, y no lo
vamos a repetir. Quedarte fuera no cambia nada más: el tiempo bajo tus propias
entradas, la luna, tus lecturas y todo lo demás siguen exactamente igual.

**Qué añade este recuento a lo que guardamos: nada, con una excepción.** La
frase se sostiene en la memoria de trabajo de nuestro servidor y no se escribe
nunca en la base de datos; dura como mucho treinta minutos y después se
recalcula o se descarta. No guardamos ningún histórico de ella, ni ningún
registro de cuál fue en un día pasado. La única excepción es la marca que deja
constancia de que te opusiste: existe solo si la pediste, vive en la fila de
tu cuenta y desaparece cuando eliminas tu cuenta.

**Dónde se almacena.** Base de datos Postgres en Railway, en la tabla `User`.

**Cuánto tiempo.** Hasta que la cambies, la borres o elimines tu cuenta.

### 3.5 Instantáneas del tiempo

**Qué.** Cuando guardas una entrada de ánimo, el tiempo que hace en ese momento
en tu ubicación —temperatura, sensación térmica, nubosidad, precipitación,
humedad, presión, viento, día/noche, índice UV, horas de salida y puesta del
sol— se consulta en Open-Meteo y se almacena junto a la entrada.

**Por qué.** El tiempo se guarda con la entrada para que la lectura del día pueda recibir el tiempo en palabras (**Sección 6.4**) y para que Ecos busque pautas en cómo se relaciona el tiempo con cómo te sientes. Las versiones de la app publicadas antes de la 1.14 también lo mostraban en la pantalla Diario; la versión actual no lo muestra allí. Está en tu exportación.

**Base jurídica.** Artículo 6.1.b) del RGPD — *ejecución de un contrato*.

**Nota sobre la coordenada utilizada.** La consulta del tiempo usa el punto redondeado descrito en la Sección 3.4 y no una lectura sin redondear. La instantánea del tiempo contiene valores meteorológicos, pero no latitud, longitud ni nombre de lugar. Una entrada nueva puede conservar por separado el lugar aproximado y la luz descritos en la Sección 3.4.

**Dónde se almacena.** Base de datos Postgres en Railway, en la tabla
`WeatherSnapshot`.

**Cuánto tiempo.** Junto con la entrada a la que pertenece.

### 3.6 Contexto del cielo (tránsitos, fase lunar)

**Qué.** En el momento de cada entrada, Tides captura la posición del Sol, la
Luna, Mercurio, Venus, Marte, Júpiter y Saturno (signo + grado), además de la
fase lunar y la iluminación. Cuando has facilitado datos de nacimiento, la carta
natal se almacena también en tu cuenta.

**Por qué.** Lo mismo que arriba: contexto guardado con cada entrada, para la lectura del día, para las pautas de Ecos y, si activaste la capa de astrología, para las lecturas astrológicas. Las versiones anteriores a la 1.14 también lo mostraban en la pantalla Diario.

**Base jurídica.** Artículo 6.1.b) del RGPD — *ejecución de un contrato*.

**Dónde se almacena.** Base de datos Postgres en Railway, en las tablas
`MoodEntry` e `InsightItem`.

**Cuánto tiempo.** Junto con la entrada a la que pertenece.

### 3.6-bis La ilustración semanal del cielo

**Solo Android, y solo donde la capa de astrología está activada.** La app para iPhone no la pide ni la muestra.

**En lenguaje llano.** Una vez a la semana, Tides hace que un modelo de IA pinte una ilustración del cielo nocturno a partir del cielo de esa semana. Es la misma para todo el mundo y nada sobre ti entra en ella. En Android, con la capa de astrología activada, la app la descarga de nuestro servidor y la muestra en la tarjeta del horóscopo semanal en Ecos, en la página del horóscopo y en la fila del cielo. En todos los demás casos, y siempre que la ilustración semanal falte o no haya terminado de cargar, la app muestra una de las cuatro ilustraciones fijas que lleva dentro. La tarjeta para compartir (**Sección 3.13**) usa siempre las fijas.

**Qué va a OpenAI.** Una vez a la semana, nuestro servidor envía al servicio de imágenes de OpenAI una descripción escrita hecha solo con la fecha de la semana y el cielo de esa semana: el signo en el que está el Sol, si la semana trae luna nueva, luna llena o un eclipse, un aspecto fuerte entre planetas y un punto de giro de Mercurio, cuando lo hay. Con ella van dos ilustraciones fijas nuestras como referencia de estilo. Ninguna cuenta, nombre, correo, entrada, estado de ánimo, carta, coordenada ni dato de nacimiento forma parte de ella, y la petición es la misma seas quien seas. Una segunda llamada envía la imagen terminada, y nada más, a un modelo de OpenAI que puede ver imágenes, para comprobar que no lleva nada que no queremos (texto, personas, una luna, un sol) antes de guardarla; una imagen que no pasa la comprobación no se usa. El modelo de imágenes de OpenAI puede cambiar bajo las mismas condiciones de API, con los datos, la finalidad y las garantías descritos aquí. Como en estas dos llamadas no entra ningún dato personal, ni el interruptor de **Lecturas con IA** ni el de **Astrología** deciden si la ilustración se hace; el de **Astrología** decide si tu teléfono la muestra.

**Qué conserva nuestro servidor.** La imagen (unos 200 KB), la descripción enviada y las posiciones del cielo con las que se construyó, guardadas con la fecha de la semana y no con ninguna cuenta. No se borran cuando eliminas tu cuenta, porque no tratan de ti.

**Qué nos envía la descarga.** La app pide la imagen en una dirección web que termina con la fecha del lunes de la semana. Como toda petición de la app, llega a nuestro servidor (**Sección 6.2**) con la dirección de red de tu teléfono, y la app le adjunta el token de acceso de tu sesión iniciada. Cuando la ilustración esté activada para todas las cuentas, nuestro servidor no lee ese token en esta petición; el registro de peticiones anota el método, la dirección pedida, la dirección de red y el puerto del teléfono, y ningún identificador de cuenta. Mientras esté activada solo para pruebas, nuestro servidor lee el token para ver si la petición viene de un administrador y responde a todos los demás como si no hubiera imagen. Tu teléfono puede guardar una copia en su caché de imágenes, que vacía cuando necesita espacio y cuando desinstalas Tides.

**Base jurídica.** Hacer la ilustración no implica datos personales, así que el artículo 6 del RGPD no entra en juego. Enviarla a tu teléfono, con la dirección de red y el token que lleva toda petición, se apoya en el **artículo 6.1.b) del RGPD — ejecución de un contrato**: forma parte de la capa de astrología que activaste. La línea que la petición deja en el registro de peticiones de nuestro servidor se apoya en el **artículo 6.1.f)**, nuestro interés en mantener el servicio seguro y en funcionamiento; puedes oponerte (**Sección 7**). Para quien lee desde Brasil: artículo 7, V (contrato) y artículo 7, IX (interés legítimo) de la LGPD.

**Si es de IA y si lleva etiqueta.** Es de IA, y esta sección es donde lo decimos. La imagen no lleva ningún pie en la app: es una ilustración abstracta del cielo nocturno, no una fotografía, y no pretende mostrar ninguna persona, lugar ni hecho reales.

**Dónde se guarda.** En la base de datos Postgres de Railway, en la tabla `WeeklySkyImage` (**Sección 6.2**).

**Cuánto tiempo.** No hemos fijado un plazo tras el cual se borren; cada una pesa unos 200 KB.

**Hasta que llegue a tu cuenta.** La ilustración se introduce con esta versión y se activa por etapas con un ajuste del servidor. Hasta que se active para todas las cuentas, lo que puede ocurrir unos días después de publicarse esta versión, solo ves las ilustraciones fijas.

### 3.7 Lecturas generadas

**Qué.** El título y el cuerpo de cada lectura diaria, semanal y de la
historia natal, el contexto que la produjo (un bloque JSON que contiene tu
ánimo, tu descriptor y el texto de tu entrada más el contexto del cielo de ese día —
o, en el caso de la historia natal, tu carta en su lugar), el idioma en el
que se escribió y si vino del modelo de IA o de la lista de alternativas ya
escritas. Para la lectura diaria de algo que escribiste, ese contexto
guardado incluye además el momento en que escribiste (la parte del día y,
cuando se conocen, el día de la semana, la hora local y cuánto antes o
después del amanecer o del atardecer) y, cuando los hubo, la comparación con
una entrada anterior con datos meteorológicos utilizables que describe la
**Sección 6.4** y los hechos sacados de tus propias entradas anteriores que
se ponen junto a tu lectura (**Sección 6.4**, *Junto a tu entrada*): cuántos
días hace que elegiste por última vez la misma palabra de ánimo, y si
aquello fue también en la misma franja del día o con el mismo tipo de
tiempo; si tus últimas tres entradas se sintieron con más o con menos fuerza
que la de hoy; y la palabra clave breve de un asunto que ha aparecido en las
entradas de este mes, y en cuántas de ellas. Se guarda igual cuando no se
pudo contactar con el modelo y tu lectura salió de la lista de alternativas ya
escritas. Todo ello está en tu exportación. Hasta la versión 1.11.1 este
párrafo no lo nombraba, y la **Sección 6.4** decía que esos hechos no se
guardaban; la **Sección 12** lo cuenta.

**La carta semanal.** Se guarda como las demás, con un título y un cuerpo. Su contexto guarda además las fechas de la semana, cuántas entradas y días abarcó, la intensidad media y un valor sí/no (`astrologyLayer`) que indica si se escribió con la capa de astrología activada. iPhone solo muestra una carta semanal cuando ese valor es no; la **Sección 6.4** dice qué se envía para escribirla. Está en tu exportación.

**Lecturas escritas desde la versión 1.14.** Una lectura escrita en la forma actual se guarda por partes: un título; normalmente de uno a tres párrafos breves (se admiten hasta cinco); cuando procedía, **una frase
copiada palabra por palabra de una entrada anterior tuya**, con el día en que
se escribió, el identificador técnico de esa entrada y la frase que la
introduce; una pregunta, si la hay; y un valor sí/no que indica si la lectura
trató el día como uno muy difícil, en cuyo caso no lleva ninguna frase anterior
ni pregunta. Ese valor no se usa para nada más, nadie en Tides lo lee y no se
escribe en nuestros registros del servidor; como todo lo de aquí, se trata como
información sobre tu salud. El contexto guardado con la lectura contiene tu
palabra de ánimo, tu intensidad y el texto de tu entrada, una palabra sobre cuánto
escribiste (poco, medio o mucho), hasta seis nombres de etiquetas enviados al modelo, el tiempo, la luna y el momento en que
escribiste y, por cada pasaje anterior que se ofreció al modelo, el
identificador de la entrada de la que salió y cuántas de sus frases se
ofrecieron; el texto de esos pasajes no se guarda en él. Una lectura que sale de nuestra lista de alternativas, o que el modelo devuelve en la forma antigua de título y cuerpo, se guarda como un título y un cuerpo, sin esas partes separadas ni el valor sí/no. Todo está en tu exportación de datos. La comparación con tu entrada anterior y los hechos de
entradas anteriores descritos arriba pertenecen a las lecturas escritas antes de
la 1.14 y no forman parte de estas.

Si dejas el texto vacío, la lectura diaria sigue otro camino: guardamos
los campos de la parte del día y de los temas de la lectura, el momento y
las palabras sobre el cielo, sin el texto de la entrada, comparación con entradas
anteriores ni los hechos que acompañan a una entrada escrita. Ese contexto
también se exporta, tanto si la lectura vino del modelo como de las
alternativas ya escritas.

**Por qué.** Las lecturas se guardan para que puedas volver a verlas —una lectura del día en la página de su día, la carta semanal y las pautas en Ecos— y para que la misma lectura no se regenere cuando una pantalla se recarga.

**Base jurídica.** Artículo 6.1.b) del RGPD — *ejecución de un contrato*.

**Dónde se almacena.** Base de datos Postgres en Railway, en la tabla
`InsightItem`.

**Cuánto tiempo.** Una lectura diaria y su contexto también se eliminan si
nos pides que eliminemos la entrada a la que pertenecen (**Sección 8**); y
entonces también quitamos la frase que la lectura de otro día cita de esa entrada, cuando la lectura la vincula a la entrada; el texto generado que reutiliza palabras suyas sin ese vínculo no se reescribe de forma sistemática. En
los demás casos, las lecturas se conservan con la cuenta — **excepto la
historia natal**, que solo existe si tienes datos de nacimiento y se elimina
en el momento en que los quitas, descrito en la **Sección 3.3**. Quitar tus
datos de nacimiento no elimina las lecturas diarias ni semanales; la
historia natal es el único tipo de lectura que no sobrevive a la carta a
partir de la cual se escribió.

### 3.7-bis El registro de memoria que guardamos de cada entrada

**Qué.** Cuando se escribe tu lectura diaria guardamos además un registro
breve y estructurado de sobre qué iba esa entrada. Contiene cinco cosas, una
marca de qué versión de la extracción lo escribió y una huella de un solo sentido (un hash MD5) del texto de la entrada del que salió, que permite a Tides saber si has editado la entrada desde entonces, y ninguna más. La marca y la huella están donde se fijaron: un registro antiguo puede no tener ninguna, y la pasada única de la versión 1.14 no fija la huella.

- **Palabras clave** — hasta cinco expresiones cortas que nombran de qué iba
  la entrada. Se guardan en inglés hayas escrito en el idioma que hayas
  escrito, porque se comparan como texto plano con las palabras clave
  guardadas de tus otras entradas, y una palabra en otro idioma no
  coincidiría con ninguna.
- **Una señal de ánimo** — un valor de una lista fija de catorce expresiones
  corrientes (*heavy-and-holding*, *tender-and-open*, *steady-and-quiet*, y
  once más). No puede guardarse nada fuera de esa lista, y en ella no hay
  ningún término clínico.
- **Temas** — hasta tres valores de una lista fija de veintidós (*work*,
  *sleep*, *closeness*, *endings*, *uncertainty*, y así). Tampoco aquí puede
  guardarse nada fuera de la lista.
- **Un hilo abierto** — solo cuando la entrada dejó algo sin cerrar: una
  etiqueta de dos a seis palabras que nombra la cosa, en el idioma en que
  escribiste y, cuando diste tú las palabras, con tus palabras, junto con una
  sola palabra corriente para el sentimiento. Es el único de los cinco campos
  que puede llevar tu propia forma de decirlo, y es el que la app puede
  volver a mostrarte más adelante, en la página del día como oferta para
  mantenerlo a la vista y en Ecos (**Sección 3.7-quater**). Las
  etiquetas de la **Sección 3.7-quater** también llevan palabras tuyas; se
  guardan junto a este registro, no dentro de él.
- **Qué estilo de lectura estaba activo** cuando se escribió el registro: la
  elección que haces en **Ajustes → Lectura**.

Como mucho un registro por entrada. Si guardaste una entrada sin escribir
nada, se conservan la señal de ánimo y el estilo de lectura, y las palabras clave, los temas y el hilo abierto quedan
vacíos: de una palabra de ánimo y un número no se puede leer nada más, y
preferimos no guardar nada a inventarlo. El registro lo produce una llamada
a OpenAI propia, hecha junto a la que escribe tu lectura diaria y que no forma
parte de ella. Hasta la versión 1.14 esta frase decía que lo producía la misma llamada que escribe tu lectura diaria; no es lo que hace el código, y la
**Sección 12** lo cuenta. La **Sección 6.4** describe qué envía cada llamada, y
esta sección describe qué guardamos de lo que vuelve.

**Dos cosas que no es.** No es una copia de tu entrada: el texto de tu entrada no está
dentro, y tampoco tu palabra de ánimo, tu intensidad, tu tiempo meteorológico
ni tu contexto del cielo, que viven en la entrada misma (**Sección 3.2**). Las
palabras clave y la etiqueta del hilo abierto son palabras tuyas condensadas, y
las etiquetas que se guardan junto al registro (**Sección 3.7-quater**) contienen
fragmentos breves del texto de tu entrada, palabra por palabra. Y no es un diagnóstico, ni una puntuación, ni una
valoración de riesgo, ni un juicio sobre ti. Nada de lo que contiene limita
una funcionalidad, cambia un precio ni decide nada.

**Para qué.** Para que tu lectura diaria pueda conservar algo de memoria de
tus propias entradas anteriores en lugar de encontrarte nueva cada día, y
para que algo que dejaste sin cerrar pueda volver a ti en vez de perderse en
la línea de tiempo. En concreto, desde la versión 1.14: cuando se escribe tu
lectura, las palabras clave y las etiquetas de hilo abierto de tus registros se
comparan con la entrada de hoy para elegir hasta dos pasajes anteriores tuyos
que poner junto a ella (**Sección 6.4**, *Tu lectura del día*); en las versiones de la app publicadas antes de la 1.14, un hilo abierto
del que escribiste por última vez hace entre una semana y dos meses se te ofrece de nuevo
en el Diario como una tarjeta breve que lleva la etiqueta de
arriba, mientras que desde la 1.14 los hilos abiertos de los últimos catorce días (hasta dos) se listan en Ecos, puedes dejar ir cualquiera y un hilo que mantienes se muestra en Hoy; el hilo abierto de una entrada es lo que la página del día puede
ofrecer mantener a la vista (**Sección 3.7-quater**); y, cuando quitas un tema
de un día, la retirada edita los temas de ese registro. Hasta la versión 1.14 la
lectura recibía en cambio una frase que nombraba un asunto que tus registros
mostraban apareciendo en tres o más entradas este mes —con la palabra clave
breve, en inglés, que guarda el registro, y solo cuando esa misma palabra
aparecía en lo que escribiste (**Sección 6.4**, *Junto a tu entrada*)—; las
lecturas escritas entonces la conservan. Hasta la versión 1.10, con cada
lectura del día viajaba a OpenAI un resumen más largo construido con los
registros de tus últimos treinta días: si tu semana se leía más pesada o más
ligera, asuntos recurrentes en palabras clave en inglés, cosas sin cerrar con
tus palabras. Ya no viaja. Desde la versión 1.12 hay otro uso, y solo si lo
activas: *Lo que Tides va notando* lee los **temas** de los registros de los
180 días anteriores, para ver qué asuntos aparecen en tus días y cómo se
relacionan con cómo te sientes (**Sección 3.7-ter**). Lee los temas y nada más
del registro: nunca las palabras clave, la señal de ánimo ni el hilo abierto. El
registro se sigue escribiendo, porque la elección de pasajes anteriores, esa
tarjeta, la oferta de mantener un hilo y, donde está activado, *Lo que Tides va
notando* leen de él; si alguno de ellos deja de ser cierto, esta sección
cambia, porque las razones para guardar el registro son las únicas razones por
las que se guarda.

**En qué cuentas ocurre, y qué cambió el 6 de septiembre de 2026.** Las dos
cosas son profundidades de Tides+. Hasta el **6 de septiembre de 2026** este
registro solo se escribía en una cuenta que tuviera Tides+: una suscripción,
o los catorce días gratuitos que entonces recibía toda cuenta nueva al
registrarse. **Desde el 6 de septiembre de 2026 Tides+ está desactivado y
toda cuenta tiene su profundidad (Sección 3.11-bis), así que este registro se
escribe ahora en todas las cuentas** en las que el interruptor **Lecturas
con IA** esté activado. Nada de lo que el registro contiene, ni de quién lo
recibe, cambió ese día. Lo que cambió es a quién le ocurre. Si prefieres que
no te ocurra a ti, el interruptor **Lecturas con IA** lo termina;
consulta *Cómo impedirlo*, más abajo.

**Base jurídica.** Artículo 6.1.b) del RGPD — *ejecución de un contrato*. Es
la misma base que la de la lectura a la que sirve (**Sección 3.7**): el
registro no es una capa puesta encima de esa lectura, es el mecanismo por el
que la lectura recuerda, y el contrato entre nosotros es Tides tal como lo
recibes de verdad. Preferimos nombrar el punto en que ese razonamiento es más
débil a dejar que lo encuentres tú. Para una cuenta que no tuviera Tides+
antes del 6 de septiembre de 2026, el motivo por el que este tratamiento
empezó fue una decisión nuestra sobre el precio, y un motivo comercial no es
por sí solo una necesidad. En contra de eso está que el resultado no se le
muestra a nadie más que a ti, que con él no llegó ningún destinatario nuevo,
ningún campo nuevo ni ningún país nuevo, y que puedes terminarlo con un solo
toque. Esta cuestión sigue sin resolverse en nuestra revisión interna, y preferimos decirlo a presentar una
respuesta cerrada que no tenemos.

**Categorías especiales de datos (artículo 9 del RGPD).** Tratamos este
registro en el mismo plano que el texto de la entrada del que salió (**Sección
3.2**). Dos de los cinco campos son texto libre derivado de tu texto libre
—las palabras clave y la etiqueta del hilo abierto—, y los registros de
etiqueta que se guardan junto al registro (**Sección 3.7-quater**) llevan
nombres y fragmentos palabra por palabra, así que lo que hayas escrito sobre tu
salud, tus creencias o tu vida privada puede llegar hasta ellos, condensado o
literal; y bajo la lectura amplia que hace el Tribunal de
Justicia en **C-184/20 *OT*** y **C-21/23 *Lindenapotheke***, nuestra
intención y la exactitud de una inferencia son irrelevantes para determinar
si lo que resulta son datos del artículo 9.

Hay una diferencia honesta con la Sección 3.2 que preferimos decir a que la
descubras. El texto de tu entrada es algo que elegiste escribir; este registro es algo
que derivamos *nosotros*. Ser quien hace una inferencia no la vuelve menos
protegida: hace que los límites de abajo nos toque justificarlos a nosotros y
no aceptarlos a ti. Esos límites son hechos sobre cómo está construida la
app, no intenciones:

- **Dos de los cinco campos no pueden ser texto libre.** La señal de ánimo y
  los temas salen de listas cerradas fijadas en el código —catorce valores y
  veintidós—. Un valor que no esté en la lista se descarta en lugar de
  guardarse, y en ninguna de las dos hay un diagnóstico, un término clínico
  ni una gravedad.
- **A la extracción se le indica que registre solo lo que hay en la
  entrada**: nunca inferir tu vida, nunca diagnosticar, nunca aventurar una
  causa. Una instrucción a un modelo no es una garantía, y no te la ofrecemos
  como tal.
- **Una entrada marcada por la comprobación de seguridad no produce ningún
  registro.** Como describe la **Sección 6.4-bis**, cuando la comprobación
  advierte posibles señales de autolesión en una entrada, no se genera
  lectura para ella; tampoco se escribe registro, por ninguno de los dos
  caminos descritos en esta sección, ni etiqueta alguna (**Sección 3.7-quater**). Las entradas con más probabilidad de
  contener datos de salud del artículo 9 son justamente aquellas de las que
  no se deriva ni se guarda nada.
- **Nadie en Tides lee estos registros.** No hay ninguna pantalla de
  administración, informe ni consulta que los muestre, ni que muestre los
  registros de etiqueta, las elecciones sobre hilos y las respuestas de la
  **Sección 3.7-quater**. Los únicos sitios
  donde llegan a verse son tu propia app y tu propia exportación. La página
  descrita en la **Sección 3.15** cuenta cuántos registros se escribieron
  cada semana en todo Tides. Lee el día en que se escribió cada uno y de
  quién es, y el de quién solo sirve para contar a cuántas personas abarca
  una cifra. Nunca lee una palabra clave, la señal de ánimo, un tema ni un
  hilo abierto, y la cifra de una semana no se muestra cuando describiría a
  entre una y cuatro personas. El recuento no es un motivo para guardar ningún registro:
  cuenta lo que los motivos de arriba ya guardan. Un informe que solo ejecuta
  Tiago desde la línea de comandos cuenta, en todo Tides, cuántas respuestas,
  hilos mantenidos, retomados y soltados y cuántas etiquetas existen. Cuenta
  filas, no lee ningún contenido y no lista cuentas para esto.

**La condición del artículo 9.** Hasta la versión 1.12 este párrafo decía que la cuestión del artículo 9 que la **Sección 6.4-bis** dejaba abierta también se aplicaba aquí, que ni la desactivación voluntaria de Android ni la elección de iPhone la resolvían, y que desde el 6 de septiembre de 2026 afectaba a todas las cuentas. Desde la versión 1.12, la condición en la que nos basamos para este registro es tu consentimiento explícito conforme al **artículo 9.2.a) del RGPD**, dado al aceptar los Términos de uso y esta política, que nombran este registro (**Sección 2-bis**). En Android las lecturas con IA siguen viniendo activadas salvo que las desactives; en iPhone sigues eligiendo antes de abrir el diario, y puedes continuar sin ellas. Desactivar **Lecturas con IA** retira el consentimiento para lo que escribas a partir de entonces: no se escribe ningún registro nuevo.

**Una pasada llega más atrás, y es más estrecha de lo que suena.** Nuestro
servidor pone en cola una única pasada lenta sobre las entradas ya existentes
de una cuenta en dos momentos y en ningún otro: cuando una cuenta se suscribe
a Tides+, y una vez en el momento en que se crea una cuenta nueva —donde la
pasada no encuentra nada, porque todavía no se ha escrito nada—. Escribe
registros para hasta **cuarenta** entradas, de los **sesenta días**
anteriores. Esos son los dos únicos disparadores de esta pasada. Nadie se ha suscrito nunca
a Tides+, y mientras Tides+ está desactivado (**Sección 3.11-bis**) nadie
puede, así que **ninguna cuenta que ya existiera el 6 de septiembre de 2026
ha tenido esa pasada sobre su archivo, y mientras Tides+ esté desactivado
ninguna puede tenerla**. Si tu cuenta se creó antes de esa fecha, tus
entradas más antiguas no se han leído por esta pasada; salvo la pasada única de
la versión 1.14 que se describe a continuación, solo las entradas que escribas a
partir de ahora producen un registro, de una en una, según las vas escribiendo. Merece la pena nombrar dos límites de la pasada para el día en
que alguna llegue a ejecutarse: se saltan las entradas en las que casi no
escribiste nada, y **nunca se toca una entrada escrita mientras las
lecturas con IA estaban desactivadas** —esa entrada nunca fue a OpenAI,
este documento te prometió que nunca iría, y una pasada que ignorase la
promesa la rompería hacia atrás—. La pasada se ejecuta una vez, en segundo
plano, y se detiene.

**Una segunda pasada, una vez, en la versión 1.14.** Poco después de publicarse la
versión 1.14 ejecutamos una pasada, una sola vez, sobre las entradas con texto
de los **noventa días** anteriores que ya tienen un registro, y solo para una cuenta que escribió una entrada en los cinco días anteriores a la ejecución. Envía cada una a
OpenAI como lo hace la llamada del registro (**Sección 6.4**), crea sus etiquetas
(**Sección 3.7-quater**) y puede reescribir su registro con el resultado. Se
detiene cuando ha gastado diez dólares estadounidenses, así que puede llegar a
menos entradas que esas. Antes de enviar cada entrada comprueba que tu cuenta tiene las
lecturas con IA activadas en ese momento y que la comprobación de seguridad no
la marcó; una entrada que no pasa cualquiera de las dos comprobaciones se salta.
Un registro no indica qué ajuste estaba activo cuando se escribió la entrada, así
que no afirmamos que la pasada llegue solo a entradas escritas con las
lecturas con IA activadas. No se vuelve a ejecutar. Es una
relectura aparte, única, de esas entradas para crear etiquetas y, posiblemente,
reescribir sus registros; la pasada activada por una suscripción, descrita
arriba, sigue siendo distinta. Se ejecuta el día en que se publica esta versión, antes de que la
actualización que muestra el aviso de la **Sección 12** llegue a la mayoría de los
teléfonos, así que no hay un momento en que puedas desactivar **Lecturas con
IA** antes de ella. Lo que puedes hacer después es pedirnos que eliminemos lo que
creó (**Sección 3.7-quater**), o desactivar **Lecturas con IA**, lo que detiene
todo lo posterior.

**Cómo impedirlo, y cómo eliminar lo que existe.** Son cuatro cosas distintas y
no son intercambiables:

- **Para impedir que se escriban registros nuevos**: desactiva **Lecturas
  con IA** en **Ajustes**, dentro de **Tus datos**. Cuando está desactivado
  no se envía nada a OpenAI, así que no vuelve ningún registro, ninguna etiqueta
  ni ninguna contestación a una respuesta que guardar. Es el único
  interruptor que detiene el registro en sí, y surte efecto de inmediato para
  las entradas nuevas.
- **Para que los días pasados dejen de volver**, conservando tu lectura diaria:
  desactiva **Entradas que vuelven** en **Ajustes**, dentro de **Tus datos**. En
  la app actual esto detiene los aniversarios y las demás entradas pasadas que el
  Diario trae de vuelta; en las versiones publicadas antes de la 1.14 detiene
  también la tarjeta del hilo abierto. No oculta los hilos abiertos que Ecos
  lista para los últimos catorce días ni la oferta de mantener uno en la página
  del día, que puedes dejar ir uno a uno. El registro se sigue escribiendo,
  porque sigue alimentando la lectura; preferimos decirlo a dejar que un
  interruptor parezca dos.
- **Para que *Lo que Tides va notando* deje de leer los temas**, conservando
  tu lectura y tus hilos: desactiva **Lo que Tides va notando** en
  **Ajustes**, dentro de **Tus datos** (**Sección 3.7-ter**). Desactivar
  **Lecturas con IA** no es lo mismo: impide que se escriban registros
  nuevos, pero mientras *Lo que Tides va notando* esté activado sigue leyendo
  los temas de los registros ya escritos en los últimos 180 días. Solo su
  propio interruptor lo detiene.
- **Para eliminar los registros**: escribe a `hello@example.com` y
  pídelo. La app no tiene un botón para esto, y preferimos decirlo a
  describir un control que no existe. Eliminar tu cuenta los elimina sin
  necesidad de pedir nada, y eliminar la entrada a la que pertenece un
  registro también. Los registros de etiqueta, las elecciones sobre hilos y las
  respuestas de la **Sección 3.7-quater** se eliminan de la misma manera.

**Dónde se almacena.** Base de datos Postgres en Railway, en la tabla
`UserMemoryFact`, una fila por entrada; los registros de etiqueta, las elecciones
sobre hilos y las respuestas están en tablas propias (**Sección 3.7-quater**). Junto a ella guardamos como mucho dos
pequeñas filas de control por cuenta (`MemoryBackfillRun`), que anotan que la
pasada descrita arriba se puso en cola para ti, cuándo se ejecutó, cuántas
entradas miró y cuántos registros escribió. Esas filas no contienen nada de
tu contenido —ni palabras, ni ánimo, ni temas: solo contadores y marcas de
tiempo— y se eliminan con tu cuenta. **No** están incluidas en tu
exportación; si las quieres, pídenoslas en `hello@example.com` y te las
enviamos.

**Cuánto tiempo.** Lo que dure la entrada de la que salió. El registro está
ligado a esa entrada y no a ninguna suscripción: si eliminas la entrada, el
registro se va con ella; si eliminas tu cuenta, se van todos, igual que todo lo demás en la **Sección 5**. Si Tides+ vuelve a
activarse y tu cuenta no lo tiene, no se escribe nada más, pero los registros
ya escritos **no** se eliminan, y volverían a leerse si tu cuenta tuviera
Tides+ otra vez. Lo decimos porque «la profundidad de Tides+» se lee con
facilidad como «se va cuando se va Tides+», y no es lo que pasa. Cómo
eliminarlos está más arriba.

**Está en tu exportación.** Tu archivo de exportación (**Sección 8**)
contiene un bloque `memoryFacts` con todos los registros que tenemos de ti y
la entrada a la que pertenece cada uno. Si exportaste tus datos antes de la
versión 1.8, ese bloque ya estaba ahí. Lo que faltaba era esta sección, que lo
explica. Desde la versión 1.14 la exportación también contiene las etiquetas, las
elecciones sobre hilos y las respuestas (**Sección 8**).

### 3.7-quater La página del día: etiquetas, un hilo mantenido y respuestas

**En lenguaje llano.** Desde la versión 1.14, después de escribir, la página de
ese día puede mostrar de qué parece tratar el día, con tus propias palabras:
unas pocas etiquetas (un tema como *trabajo*, una persona, un lugar). Cada una
se guarda con las palabras que escribiste y de las que salió; la página del día
muestra las etiquetas, y Ecos muestra las palabras junto a un tema. Puedes quitar
cualquier etiqueta. Tides también puede ofrecerte mantener a la vista, durante dos
semanas, algo que quedó sin cerrar, y puedes contestar a tu lectura, hasta dos
veces. Nada de esto se le muestra a nadie más que a ti, y nadie en Tides lo
lee. Las etiquetas y las respuestas se hacen solo mientras las lecturas con IA estén activadas; desactivarlas detiene las nuevas y no elimina lo que ya existe.

**Qué.** Cuatro clases de registro, todas en tu cuenta:

- **Etiquetas.** Para una entrada con texto, hasta tres temas, cuatro personas
  y tres lugares. Un registro de etiqueta contiene: su clase (*tema*,
  *persona* o *lugar*); para un tema, un valor de la lista cerrada de
  veintidós de la **Sección 3.7-bis**; para una persona o un lugar, el nombre
  o la relación tal como los escribiste (*Marta*, *mi hermana*, *la oficina*),
  que guardamos una sola vez en una lista de tu cuenta para que la misma
  persona o el mismo lugar se reconozcan con un solo nombre en otros días; el
  fragmento breve del texto de tu entrada (de 60 caracteres como máximo), copiado
  palabra por palabra, en el que se apoya la etiqueta, y un extracto del
  texto de tu entrada que lo rodea, de hasta 240 caracteres, normalmente la frase en que
  está el fragmento; la hora de la entrada; y la hora en que quitaste la
  etiqueta de esa entrada, si la quitaste. Los dos textos permanecen con el
  registro de la etiqueta, también cuando quitas la etiqueta o deja de
  mostrarse. El modelo elige las etiquetas a partir de tus
  palabras, y una etiqueta puede ser errónea. Se le indica que registre solo lo
  que hay en la entrada y que nunca dé nombre a tu ánimo.
- **Elecciones sobre hilos.** Cuando una entrada dejó algo sin cerrar (el hilo
  abierto de la **Sección 3.7-bis**), la página del día puede ofrecerte
  mantenerlo a la vista. Guardamos su etiqueta (de dos a seis palabras) y lo
  que hiciste con la oferta: mantenerlo, rechazarlo, dejarlo ir (también una oferta que nunca mantuviste, desde Hoy o
  desde Ecos) o volver a él en una entrada posterior (qué entrada, y cuándo).
- **Respuestas.** Las palabras que escribes debajo de una lectura, hasta dos por
  entrada; la contestación que se muestra debajo de cada una (su texto, y si la
  escribió OpenAI o es la línea fija); si la comprobación de seguridad marcó tu
  respuesta; qué turno era; el idioma del intercambio y un identificador de la
  petición generado por la app, que sirve para evitar un envío duplicado y se
  conserva mientras dure la respuesta; y las horas.
- **Retiradas.** Cuando quitas una etiqueta de una entrada, su registro sigue en
  esa entrada marcado como *retirado*, con la hora, para que no vuelva a
  ponerse cuando se vuelva a leer la entrada; si es un tema, el tema también
  se quita del registro de memoria de esa entrada (**Sección 3.7-bis**).
  Restaurar la etiqueta deshace ambas cosas. Si luego editas la entrada de modo
  que las palabras en las que se apoya una etiqueta desaparezcan, la etiqueta
  deja de mostrarse, y su registro, con su fragmento, se conserva oculto
  mientras se conserve la entrada.

**Para qué.** Para mostrarte, en la página del día, en una página de cada
etiqueta que lista los días que la comparten y en Ecos (tus últimos temas, con las palabras en que se apoya cada uno,
tus personas y lugares como nombres, y hasta dos hilos
abiertos), de qué trataban tus propias palabras; para conectar días (los nombres y lugares que has usado se envían,
en una sola línea, con tu siguiente entrada, para que la misma persona o el
mismo lugar se reconozcan con el mismo nombre: **Sección 6.4**); para mantener
delante de ti, en Hoy, durante catorce días, algo que quedó sin cerrar si así
lo eliges y, si empiezas tu siguiente entrada desde ahí, para decirle al
modelo, con la etiqueta, que elegiste volver a ello, de modo que tu lectura
pueda decir si las palabras de hoy tratan de lo mismo (**Sección 6.4**); y
para contestarte cuando respondes a tu lectura y para comprobar esa contestación con tus propias palabras antes de que la veas. Nada de esto te clasifica, te
puntúa, abre o cierra una funcionalidad ni decide nada sobre ti.

**Base jurídica.** **Artículo 6.1.b) del RGPD** — *ejecución de un contrato*: la
página del día y sus respuestas forman parte del diario tal como lo describen
los Términos de uso. Para la información que contienen y que puede referirse a
tu salud, que tratamos como toda ella, también el **artículo 9.2.a) del RGPD —
tu consentimiento explícito**, dado al aceptar los Términos de uso y esta
política (**Sección 2-bis**), y para quien esté en Brasil el **artículo 11, I,
de la LGPD**. Decimos dónde es más débil, como hacemos con el registro de
memoria: las etiquetas no hacen falta para guardar un diario. Lo que juega a su
favor es que las aceptas en los documentos de arriba, que nada de ellas sale de
Tides salvo hacia OpenAI como enumera la **Sección 6.4**, que nadie más que tú
las ve y que puedes terminarlas con el interruptor **Lecturas con IA**.

**Categorías especiales de datos (artículo 9 del RGPD).** Las etiquetas, los
fragmentos, los nombres, las etiquetas de hilo y las respuestas son palabras
tuyas, o una condensación breve de ellas, y las tratamos en el mismo plano que
el texto de la entrada (**Sección 3.2**). Pueden nombrar a otras personas (**Sección
3.2**, *Otras personas en lo que escribes*). Estos límites son hechos sobre
cómo está construida la app, no intenciones: un tema solo puede ser uno de los
veintidós valores; todo fragmento debe encontrarse, palabra por palabra, en el
texto de tu entrada, o se descarta; no hay etiqueta para un ánimo ni para un
sentimiento; **una entrada marcada por la comprobación de seguridad no recibe
etiquetas**, y una respuesta que la comprobación marca no la contesta nadie
(**Sección 6.4-bis**); y una respuesta nunca se usa para hacer un registro ni
una etiqueta. Al modelo se le indica que registre solo lo que hay en la
entrada. Una instrucción a un modelo no es una garantía, y no te la ofrecemos
como tal.

**Nadie en Tides las lee.** No hay ninguna pantalla de administración, informe
ni consulta que muestre una etiqueta, un fragmento, una elección sobre un hilo
o una respuesta. Solo se muestran en tu propia app y en tu propia exportación.
Un informe que solo ejecuta Tiago desde la línea de comandos cuenta, en todo
Tides, cuántas respuestas, hilos mantenidos, retomados y soltados y cuántas
etiquetas existen; cuenta filas y no lee ningún contenido.

**Cualquiera que sea la versión de Tides que uses.** Las etiquetas se sacan en
nuestro servidor de cada entrada que escribes con las lecturas con IA
activadas, sea cual sea la versión de la app que la escribió, incluidas las
versiones publicadas antes de que existieran las etiquetas. En las
versiones de la app publicadas antes de la que lleva la página del día, las
etiquetas se siguen creando a partir de tus entradas con texto y se conservan y
se exportan, pero no se muestran, y allí no hay nada que quitar. Las respuestas,
el hilo mantenido y quitar una etiqueta requieren la versión de la app que lleva
la página del día.

**Cómo impedirlo, y cómo eliminar lo que existe.**

- **Para impedir nuevas etiquetas y respuestas:** desactiva **Lecturas con
  IA** en **Ajustes**, dentro de **Tus datos**. A partir de
  entonces no se saca ninguna etiqueta nueva, no se escribe ninguna lectura nueva
  y no se admite ninguna respuesta nueva. Las etiquetas, las elecciones sobre
  hilos y las respuestas ya escritas permanecen, y todavía puedes quitar una
  etiqueta o gestionar un hilo que mantuviste. Una llamada que ya está en curso
  cuando lo desactivas no se cancela.
- **Para quitar una etiqueta de un día:** usa el control correspondiente en la
  página de ese día (**No va de esto**). Deja de mostrarse y de usarse, como se
  describe arriba; el registro y su fragmento siguen guardados, marcados como
  retirados.
- **Para que se eliminen:** escribe a `hello@example.com` y pídelo. La app
  no tiene un botón para eliminar una etiqueta, una elección sobre un hilo o una
  respuesta, y preferimos decirlo a describir un control que no existe. Las
  eliminamos a petición, junto con cualquier etiqueta que ninguna otra entrada
  tuya mencione; la **Sección 8** enumera lo que se elimina cuando nos pides
  eliminar una entrada entera. Eliminar tu cuenta las elimina sin que pidas nada. Si nos pides
  eliminar una entrada, sus etiquetas, su elección sobre un hilo y sus
  respuestas se van con ella.

**Dónde se almacena.** Base de datos Postgres en Railway, en cuatro tablas:
`UserLabel` (tu lista de nombres y temas), `LabelMention` (una fila por cada
etiqueta de cada entrada, con el fragmento), `ThreadChoice` y `EntryReply`.

**Cuánto tiempo.** Etiquetas, elecciones sobre hilos y respuestas: mientras
dure la entrada a la que pertenecen, y todas se van cuando eliminas tu cuenta,
en las mismas condiciones que todo lo demás en la **Sección 5**. Un nombre
permanece en la lista de tu cuenta hasta que elimines tu cuenta o nos pidas
quitarlo, aunque lo hayas quitado de todos los días. Un hilo mantenido deja de
mostrarse en Hoy pasados catorce días; eso termina su exhibición y no elimina
el registro. Desactivar **Lecturas con IA** no elimina nada de esto.

**Está en tu exportación.** Las etiquetas con sus fragmentos y si las quitaste,
las elecciones sobre hilos, y las respuestas con sus contestaciones (**Sección
8**).

**Una pasada sobre entradas anteriores.** Una vez, poco después de publicarse
la versión 1.14, creamos etiquetas para las entradas con texto de tus noventa
días anteriores que tienen un registro, si escribiste una entrada en los cinco días anteriores a la ejecución. La **Sección 3.7-bis** describe la
pasada y sus límites.

### 3.7-ter Lo que Tides va notando (opcional)

**Casi toda esta sección se aplica solo mientras *Lo que Tides va notando*
está activado.** Está desactivado hasta que lo actives. Tides te lo ofrece
una vez, en una breve presentación que aparece cuando ya has hecho al menos
un registro, con la opción de activarlo o de omitirlo; en una cuenta creada
antes de la versión 1.12, la presentación llega después de que aceptes los
Términos de uso y esta política actualizados (**Sección 2-bis**). También
puedes activarlo, y desactivarlo, cuando quieras en **Ajustes → Tus datos →
Lo que Tides va notando**. Si una fecha de nacimiento que nos diste indica
que tienes menos de 16 años, Tides no te lo ofrece. Si omites la
presentación, o tu versión de Tides no la muestra, no ocurre ninguno de los
tratamientos aquí descritos, con dos pequeñas excepciones que se explican
abajo: la fecha en que Tides te mostró la presentación, si lo hizo, y el
recuento de cuántas cuentas tienen la función activada, la han desactivado o
nunca la han activado.

**Qué es.** Con las semanas, Tides mira tus propios registros en busca de
cuatro tipos de cambio y, cuando uno se mantiene, te lo devuelve como una
frase breve. Hay cuatro tipos y ninguno más:

- que tus días se hayan vuelto **más pesados o más ligeros** estas últimas
  semanas que antes, según dónde quedan tus palabras de ánimo en el dial;
- que un **asunto** aparezca en más, o en menos, de tus días últimamente;
- que una **palabra de ánimo** la elijas más, o menos, a menudo
  últimamente;
- que un asunto suela llegar en **días más pesados o más ligeros**, como
  *«Los días que tocan el sueño tienden a sentirse más pesados»*.

Cada frase lleva una línea breve que dice en cuántos de tus registros se
apoya y desde cuándo.

**Qué lee, y qué no lee nunca.** De cada registro que guardaste en los
**180 días** anteriores al día en que se ejecuta: la palabra de ánimo que
elegiste, dónde queda en el dial y cuándo lo guardaste. Cuando existe un
registro de memoria de ese registro de ánimo (**Sección 3.7-bis**), lee
también sus **temas**: hasta tres valores de una lista cerrada de veintidós,
como *el trabajo*, *el sueño*, *cómo se siente tu cuerpo* o *tu propio
valor*. Nada más. Cada vez que se ejecuta mira los 180 días anteriores, así
que también lee los registros que guardaste antes de activarlo. **Nunca lee el texto de tu entrada**, ni las palabras clave, la señal de ánimo o el
hilo abierto del registro de memoria. No lee la intensidad con la que dijiste
que se aplicaba una palabra de ánimo, ni tu tiempo, tu lugar, tu cielo, tus
datos de nacimiento, tus sueños (**Sección 3.2-ter**) ni tus respuestas a
las preguntas opcionales (**Sección 3.2-bis**). **Un registro marcado por la
comprobación de seguridad (Sección 6.4-bis) queda fuera del todo**: no se lee
ni se cuenta. Solo hay temas en los registros con texto escrito
guardados mientras **Lecturas con IA** estaba activado; con las
lecturas con IA desactivadas no se escriben temas nuevos, y *Lo que Tides
va notando* trabaja con tus palabras de ánimo y con los temas ya guardados
dentro de esos 180 días.

**Cómo se forma una conclusión.** En nuestro servidor, con estadística
sencilla escrita en Tides, cuando guardas un registro. **No interviene ningún
modelo de IA, y no se envía nada a OpenAI ni a nadie más para formar una
conclusión ni para mostrarla.** Nada de *Lo que Tides va notando* entra en tu
lectura diaria ni en ninguna otra lectura. Las conclusiones se forman
despacio, y una frase solo se ofrece cuando tus registros la sostienen hasta
un nivel fijado. Cada conclusión lleva una medida interna de cuánto la
sostienen tus registros. Esa medida se refiere al patrón, no a ti; nunca se
muestra en la app, y está en tu exportación. Una conclusión se cierra, y sale
de la página, cuando tus registros dejan de sostenerla.

**Dónde la ves.** Solo en dos sitios: una página en **Tú** llamada *Lo que
Tides ha ido notando* y, en **Ecos**, como mucho una frase al día desde la versión 1.3.1. Las anteriores muestran hasta dos a la vez de la lista más amplia que devuelve nuestro servidor. Registramos nuestra elección diaria, no cuántas muestran realmente.
No aparece nunca en **Hoy**, en una notificación, en un correo, en un widget
ni en una tarjeta para compartir, y nadie más puede verla.

**Qué puedes hacer con una frase.** **Me reconozco** la conserva, marcada
como tuya. **No del todo** la deja a un lado: pasa a *Lo que has dejado a un
lado* y no vuelve por sí sola. **Deshacer** retira una respuesta, y
**Recuperarlo** devuelve a la página una frase que habías dejado a un lado.
Guardamos cada respuesta que das, con el momento en que la diste, para que tu
respuesta se mantenga mientras se conserve la conclusión a la que responde.

**Qué no es.** No es un diagnóstico, ni una prueba, ni una puntuación de ti,
ni un juicio. Es una evaluación automatizada de aspectos personales tuyos,
así que conforme al **artículo 4.4) del RGPD** es elaboración de perfiles, y
así la llamamos. Se te muestra a ti y a nadie más. No decide nada: no te
concede nada, no te niega nada, no fija ningún precio, no cambia nada más de
lo que Tides te ofrece y no te compara con nadie, así que no es una decisión
automatizada del **artículo 22 del RGPD**. Nadie en Tides lee estas
conclusiones. No hay ninguna pantalla de administración, informe ni consulta
que las muestre para ninguna cuenta; los únicos sitios donde se muestran son
tu app y tu exportación. Los recuentos del final de esta sección leen solo
que se formó una conclusión, que se dio una respuesta o que se mostró una
frase, y nunca lo que decía ninguna de ellas.

**Para qué.** Para que Tides pueda decirte algo sobre tus propios días que un
solo día no puede mostrar, y para que seas tú, y no Tides, quien decida si es
verdad de ti.

**Base jurídica.** **Artículo 6.1.a) del RGPD — consentimiento**, junto con
el **artículo 9.2.a) del RGPD — consentimiento explícito**, porque algunas de
estas frases pueden decir algo sobre tu salud. *«Los días que tocan cómo se
siente tu cuerpo tienden a sentirse más pesados»* es una; y también lo es,
leída a lo largo de semanas, una frase que diga que tus días se han vuelto más
pesados. Por precaución, tratamos cada conclusión, tus respuestas y la nota
de qué frases se te mostraron como información sobre tu salud (**Sección
2-bis**). Tu consentimiento se da en los términos que fija esta sección, que
también describen los Términos de uso, y surte efecto cuando activas la
función, en la presentación o en Ajustes. Registramos la última vez que la
activaste, el idioma en que estaba Tides y una etiqueta del texto que se te
mostró al hacerlo; si la desactivas, registramos la última vez que lo
hiciste. Desactivarla retira tu consentimiento (**artículo 7.3 del RGPD**).
Nada más en Tides depende de ella. Para las personas en Brasil, la base es el
consentimiento conforme al **artículo 11, I, de la LGPD**, que puedes revocar
de la misma forma (**artículo 8, §5**; **Sección 7.1**).

**La presentación.** Tanto si activas la función como si la omites,
registramos la fecha en que Tides te mostró la presentación
(`awarenessIntroShownAt`), para que no se te vuelva a mostrar, ni en este
teléfono ni en otro. Esa fecha es lo único que se registra al omitirla. Su
base es el **artículo 6.1.b) del RGPD**: mostrar la presentación una vez, y
solo una, es como se te describe la app. Se conserva mientras exista tu
cuenta y se elimina con ella.

**Desactivarla.** **Ajustes → Tus datos → Lo que Tides va notando.** Al
desactivarla, **todo lo que había notado se borra al instante**: cada
conclusión, la lista de registros en los que se apoyaba cada una, cada
respuesta que diste, la nota de qué frases se te mostraron y cuándo, y la
elección del día para **Ecos**. No se puede deshacer. Si vuelves a activarla
más adelante, empieza de cero a partir de tus registros, y las conclusiones
vuelven a formarse despacio. Desactivarla no elimina tus registros de ánimo,
tus registros de memoria (**Sección 3.7-bis**) ni tus lecturas. Lo que queda es el registro de la última vez que la activaste y la
desactivaste, y la fecha de la presentación, descritos arriba, hasta que
elimines tu cuenta.

**Dónde se almacena.** En la base de datos Postgres de Railway, en las
tablas `AwarenessHypothesis` (las conclusiones), `AwarenessEvidence` (en qué
registros se apoya cada una), `AwarenessClaim` (tus respuestas),
`AwarenessOpportunity` (qué frase se te mostró en **Ecos**, qué día y si la
respondiste) y `AwarenessState` (la elección del día para **Ecos** y cuándo
se hizo por última vez una comprobación periódica). El registro de cuándo la
activaste o desactivaste, y la fecha de la presentación, son campos de tu
cuenta. La ubicación de esa base de datos, y la situación de las
transferencias, son las que indican las **Secciones 6.2 y 11**. La app no
guarda estas frases en tu teléfono; las carga cuando las muestra.

**Cuánto tiempo.**

- Una conclusión que sigue en pie: se conserva mientras se mantenga.
- Una conclusión que se ha cerrado: se elimina cuando han pasado 180 días
  desde que se cerró, junto con la lista de registros en los que se apoyaba.
- Una conclusión que dejaste a un lado: se conserva en *Lo que has dejado a
  un lado* hasta que la recuperes, desactives la función o elimines tu
  cuenta. No caduca por sí sola.
- Tus respuestas: se conservan mientras se conserve la conclusión a la que
  responden, y se eliminan después.
- La nota de qué frase se te mostró en **Ecos**, y cuándo: se elimina cuando
  han pasado 180 días.
- La elección del día para **Ecos**: una sola entrada, que se sustituye cada
  día.
- Las dos eliminaciones de 180 días se ejecutan la siguiente vez que Tides
  actualiza o carga lo que ha notado para ti, lo que ocurre cuando guardas un
  registro o abres la página. Si no vuelves nunca, esperan a ese momento, y
  todo se va cuando eliminas tu cuenta.
- Todo se borra al instante cuando desactivas la función, y cuando eliminas
  tu cuenta.
- Si nos pides que eliminemos un único registro (**Sección 8**), eliminamos
  el registro. Todavía no tenemos forma de retirar un único registro, por
  separado, de las conclusiones que se apoyan en él: una conclusión puede
  conservar el identificador interno de ese registro y su día —nunca sus
  palabras ni su ánimo— en la lista en la que se apoya. Desactivar *Lo que
  Tides va notando* lo retira todo de una vez.

**En tu exportación.** Tu archivo de exportación (**Sección 8**) contiene
`awarenessHypotheses`, `awarenessClaims`, `awarenessOpportunities` y
`awarenessState` y, en los datos de tu cuenta, `awarenessConsent` (si la
función está activada, cuándo la activaste y desactivaste, el idioma y la
etiqueta del texto) y `awarenessIntroShownAt`. Cada conclusión aparece con
nuestros nombres internos y no como la frase que viste: su tipo, el tema o la
posición en el dial, su dirección, su estado, su medida interna, cuándo se
formó y se cerró, y los registros o días en los que se apoya. Si algo no está
claro, escríbenos y te lo explicamos.

**Recuentos de todo Tides.** Para ver si estas frases se muestran demasiado
a menudo, y si la función merece la pena, contamos lo siguiente en la página
descrita en la **Sección 3.15**. Cada recuento es una sola cifra para todo
Tides junto, nunca una por persona, y no se muestra cuando describiría a
entre una y cuatro personas:

- **Cuántas conclusiones se formaron** en un periodo. Lee solo que se creó
  una conclusión, y cuándo.
- **Cuántas respuestas de cada tipo se dieron**: *Me reconozco*, *No del
  todo* y *Deshacer*. Lee cuál de las tres tocaste, y cuándo, y nunca a qué
  frase respondías.
- **Cuántas frases se mostraron en Ecos, y cuántas de ellas se
  respondieron.** Lee si cada frase mostrada se respondió, y cuándo, y nunca
  qué frase era.

Estos tres leen registros que tratamos como información sobre la salud, así
que se basan en el mismo consentimiento que el resto de esta sección. Al
desactivar la función se borran esos registros, y con ellos tu parte en los
tres recuentos.

- **Cuántas cuentas tienen la función activada, la han desactivado o nunca
  la han activado.** Lee las fechas de tu cuenta que registran cuándo la
  activaste y cuándo la desactivaste. Su base es el **artículo 6.1.f) del
  RGPD — nuestro interés legítimo** en saber si una función se usa antes de
  seguir construyéndola, ponderado frente al tuyo: no le muestra a nadie
  nada sobre ti y no deja ningún rastro en tu cuenta. Puedes oponerte
  (**Sección 7**), y dejaremos tu cuenta fuera.

Para ocultar una cifra pequeña, cada recuento calcula también a cuántas
personas distintas abarca; es el único uso que hace de a quién pertenece un
registro. No se guarda nada por cuenta para hacer ninguno de estos
recuentos, y no se envía nada desde tu teléfono para ellos.

**Si estás en Brasil**, la **Sección 7.1** explica cómo se sostiene esto
conforme a la LGPD, incluido tu derecho, según su artículo 20, a pedir una
revisión.

### 3.8 Estado de autenticación

**Qué.** Un token de actualización con hash, la hora a la que se creó la
sesión, la hora en que se usó por última vez, la hora en que caduca y (si
procede) la hora en que se revocó. La tabla tiene además un hueco para una
cadena de identificación del navegador o cliente (*user-agent*); Tides nunca
lo ha rellenado.

**Por qué.** Para mantenerte con la sesión iniciada en el dispositivo desde el
que entraste, y para permitirte cerrar sesión (revocando el token de
actualización) desde Ajustes. La página descrita en la **Sección 3.15** lee
además uno de estos campos, con la base que allí se indica: la hora en que
se usó por última vez una sesión, para contar cuántas cuentas usaron Tides
en el último día, la última semana y el último mes, para guardar esos
totales de cada día y para contar cuántas cuentas activas hace poco usan una
app que no informa de su versión (**Sección 3.8-ter**).

**Hay dos cosas distintas que se llaman token de actualización, y no son la
misma.** Este es el propio de Tides: lo acuña nuestro servidor, se guarda en tu
dispositivo, aquí se almacena solo como un hash de una sola dirección y no sirve
para nada salvo mantenerte con la sesión iniciada en Tides. El otro, descrito en
la **Sección 3.1**, es el de Apple, y existe solo para que eliminar tu cuenta
pueda además poner fin a la autorización de Tides en Apple. Ninguno puede hacer
el trabajo del otro.

**Base jurídica.** Artículo 6.1.b) del RGPD — *ejecución de un contrato*.

**Dónde se almacena.** Base de datos Postgres en Railway, en la tabla `Session`.

**Cuánto tiempo.** Hasta que cierres sesión, hasta que la sesión caduque o hasta
que elimines tu cuenta.

### 3.8-bis Los códigos que enviamos para confirmar una dirección o restablecer una contraseña

Esta sección trata de un registro pequeño y de vida corta que existe solo si
usas una dirección de correo y una contraseña. Es fontanería más que algo
sobre ti, y lo describimos porque la **Sección 3** se propone nombrar todas
las categorías de datos personales que Tides tiene, y una categoría dejada
fuera de una lista exhaustiva es un defecto y no una omisión.

**Qué.** Mientras un código de seis dígitos está vivo, guardamos una fila con:
la dirección a la que se envió, para qué sirve (confirmar una dirección o
poner una contraseña nueva), **un hash de una sola dirección del código con
clave, en lugar del código en sí**, cuántas veces se ha intentado y el momento
en que deja de funcionar. Cuando el código está confirmando una cuenta nueva,
la fila guarda además el hash de la contraseña que está esperando esa
confirmación, no la contraseña. El código no lo guardamos. El mensaje no lo
guardamos.

**Para qué.** Para que el número que vuelves a escribir pueda comprobarse
contra el número que enviamos, y para que quien vaya adivinándolo se quede sin
intentos.

**Base jurídica.** Artículo 6.1.b) del RGPD — *ejecución de un contrato*.
Demostrar que controlas la dirección es como se crea la cuenta que pediste, y
como vuelves a entrar en ella si pierdes la contraseña. No hay forma menos
intrusiva de establecerlo.

**Dónde se almacena.** Base de datos Postgres en Railway, en la tabla
`EmailAuthToken`, junto a todo lo demás de la **Sección 3**.

**Cuánto tiempo.** Casi nada, y preferimos enunciar la regla antes que un
número que pueda quedarse obsoleto:

- **Un código que funciona se destruye en el momento en que se usa.** Lo que
  sobrevive es una fecha en tu cuenta diciendo que la dirección se confirmó, o
  que la contraseña se cambió; no el código, y no un registro del intento.
- **Pedir un código nuevo destruye el anterior.** Solo hay un código vivo por
  dirección y finalidad a la vez.
- **Un código que no se usa deja de funcionar en cuestión de minutos**, y la
  fila que lo contiene se elimina en el plazo de un día desde entonces,
  mediante un proceso que se ejecuta cada hora.
- **Aquí nada sobrevive a tu cuenta.** Si la dirección llegó a ser una cuenta,
  estas filas se eliminan con ella (**Sección 5**). Si no llegó a serlo
  —escribiste una dirección y nunca la confirmaste, o alguien escribió la
  tuya—, la fila se va igualmente según el mismo calendario, y no queda nada
  del código ni de la contraseña que estaba esperando en él.

### 3.8-ter Qué versión de la app usas

**Qué.** Cada petición que la app hace a nuestro servidor lleva dos
etiquetas breves: en qué plataforma funciona (`ios` o `android`) y el número
de versión de la app, por ejemplo `1.2.0`. Desde la versión 1.13 de esta
política las guardamos, en tu cuenta: una fila por cada plataforma y versión
de la app que ha usado tu cuenta, con la primera vez que la vimos y la
última. Una fila se actualiza, como mucho, más o menos una vez por hora. No
se guarda nada más de la petición junto a ellas: ni el modelo del
dispositivo, ni la versión del sistema operativo, ni ningún identificador de
tu teléfono, ni la dirección IP. Una versión de la app que no envía estas
etiquetas no deja nada que guardar.

**Por qué.** Para saber cuándo una versión antigua de Tides ha dejado de
usarse. Las versiones antiguas siguen funcionando con nuestro servidor, y
solo cambiamos el servidor de formas que todavía puedan leer; este registro
es lo que nos dice qué versiones siguen en uso antes de retirar algo que
alguna de ellas necesita. La página descrita en la **Sección 3.15** muestra
cuántas cuentas usaron por última vez cada versión y, en su lista de
cuentas, la última versión que usó cada una.

**Base jurídica.** **Artículo 6.1.f) del RGPD — nuestro interés legítimo**
en no estropear Tides a quien no lo ha actualizado, ponderado frente al
tuyo: el registro son dos etiquetas y dos fechas, no dice nada de lo que
haces en Tides, y no lo ve nadie más que nosotros. Puedes oponerte
(**Sección 7**), y lo eliminaremos y dejaremos de guardarlo para tu cuenta.
Para las personas en Brasil, la base es el interés legítimo del **artículo
7, IX, de la LGPD**, ponderado conforme a su **artículo 10**.

**Dónde se almacena.** Base de datos Postgres en Railway, en la tabla
`ClientSighting` (**Sección 6.2**).

**Cuánto tiempo.** Hasta que elimines tu cuenta. Se elimina con ella.

**En tu exportación.** Tu archivo de exportación (**Sección 8**) contiene
todas las filas, como `clientSightings`.

### 3.8-quater El registro de peticiones del servidor

Cada petición a nuestro servidor deja un registro técnico: cuándo llegó, su identificador, el método y la dirección web solicitada, la cabecera de versión que lleva, el servidor de destino, la dirección de red y el puerto de origen, y el estado y el tiempo de respuesta. Se ocultan los identificadores de registros privados que aparecen en la dirección y los cursores de paginación. El registro de peticiones no incluye el cuerpo de la petición, el texto de tu entrada ni una grabación de voz. Lo usamos para diagnosticar fallos y mantener el servicio seguro y en funcionamiento. Lo conserva Railway (**Sección 6.2**). Railway publica un plazo de conservación de registros de siete días para nuestro plan Hobby, pero dice que cambiar a un plan superior puede recuperar registros anteriores. Por eso no prometemos su borrado definitivo a los siete días; no hemos verificado el plazo de borrado definitivo más allá de ese periodo. Eliminar tu cuenta no borra por sí mismo estos registros. La base es el **artículo 6(1)(f) del RGPD**, nuestro interés legítimo en operar y proteger el servicio; puedes oponerte (**Sección 7**). Para las personas en Brasil, la base es el **artículo 7, IX de la LGPD**.

### 3.9 Preferencias de notificación

**Qué.** Tus ajustes de notificación. Son: un interruptor general; un
interruptor independiente de encendido y apagado para cada una de las cuatro
cosas sobre las que Tides puede avisarte —una fase lunar nueva, la luna
cambiando de signo del zodiaco, algo nuevo que aparece en Ecos y un recordatorio
diario—; y **la hora del día que eliges para ese recordatorio diario** (las
20:00 salvo que la cambies). Junto a estas, la app guarda la pequeña
contabilidad que necesita para respetar sus propios límites de frecuencia:
cuándo saltó la última notificación, cuántas han saltado en lo que va de semana,
cuándo se reinició por última vez ese contador semanal, las horas de los avisos de fase lunar que ya ha programado y los identificadores de
las lecturas de las que ya te ha avisado, para que la misma no se anuncie dos
veces.

Señalamos la hora del recordatorio expresamente, porque es una clase de
información distinta de un interruptor de encendido y apagado: la hora que
eliges suele ser una hora que tienes para ti, y eso merece nombrarse en lugar de
enterrarse en la palabra «preferencias».

**Por qué.** Para respetar lo que elegiste en la invitación a las notificaciones de la página de un día recién guardado y lo que cambias en Ajustes, para enviar el recordatorio diario a la hora que pediste y no a una que hayamos elegido nosotros, y para mantener a Tides dentro de sus propios límites. Lo que hace cada una de las cuatro se describe aquí a partir de lo que hace la app, no de las palabras de las pantallas que las activan:

- **Novedades en Ecos** salta en tu teléfono, con la app abierta, cuando la lista de elementos que Tides prepara para Ecos contiene alguno del que el teléfono todavía no te ha avisado. Esa lista contiene las pautas que se sacan de tus entradas (**Sección 3.2**) y, si la capa de astrología está activada, elementos sobre el cielo. *Lo que Tides va notando* (**Sección 3.7-ter**) se carga aparte y nunca dispara un aviso. Un elemento tentativo que rota cada semana no se anuncia nunca. El aviso nombra Ecos y no lleva el texto del elemento: con la capa de astrología activada dice que hay algo nuevo en Ecos, y con ella desactivada, que hay un patrón nuevo a partir de tus entradas. No es la lectura del día que recibes después de guardar una entrada, que aparece en pantalla y no envía ninguna notificación.
- **Fase lunar** salta con la luna nueva, los cuartos y la luna llena, unas cuatro veces al mes, programada de antemano en tu teléfono.
- **Signo lunar** (solo se ofrece en Ajustes) salta cuando la luna entra en un signo nuevo, más o menos cada dos o tres días.
- **Un momento para escribir**, el recordatorio diario, llega a la hora que fijes (las 20:00 salvo que la cambies), sea la que sea, porque esa es tuya para elegirla. La app lo programa para los próximos días. Al planificarlos omite un día en el que hay programado un aviso de fase lunar o de signo lunar y, para hoy, un día en el que ya se sabe que saltó otro aviso o en el que su propia copia de la entrada de hoy muestra que has guardado. Es una comprobación de planificación hecha en tu teléfono con lo que sabe en ese momento, sin decirnos nada; no se repite cuando se entrega un aviso.

Los límites: Novedades en Ecos y Fase lunar comparten un único presupuesto, **como mucho dos entre los dos en una semana natural (contada desde el lunes), y nunca los dos el mismo día local**, tanto si el aviso se envía en el momento como si se programó de antemano (el aviso de signo lunar y el recordatorio diario no cuentan en ese presupuesto); y ninguna notificación de cielo se envía fuera del horario de 8:00 a 22:00. La línea bajo cada interruptor de la app dice con sus propias palabras qué lo dispara y con qué frecuencia; esas palabras pueden reformularse, y esta sección describe lo que hace el código. Hasta la versión 1.14 este párrafo llamaba al segundo aviso «una lectura nueva lista» y decía «como mucho dos notificaciones de fase lunar o de lectura nueva por semana» sin decir que las dos comparten el límite.

**Si desactivas la capa de Astrología (Sección 3.3), la notificación de
signo lunar deja de saltar aunque su propio interruptor siga activado**;
volver a activar la capa la reanuda sin que tengas que reactivar el
interruptor. Tu preferencia de signo lunar no cambia por esto — se queda
exactamente como la dejaste, en tu dispositivo, tal como se ha descrito
arriba — solo cambia si Tides actúa sobre ella.

**Base jurídica.** Artículo 6.1.a) del RGPD — *consentimiento*. Las notificaciones se ofrecen una sola vez, al final de la página del día de una entrada que guardas después de abrir Tides por primera vez, cuando ya está la lectura o el texto que se muestra en su lugar. Si sales de esa página antes, o muestra la tarjeta de apoyo, la oferta espera a una entrada posterior. Esa invitación muestra tres filas: **Un momento para
escribir** (el recordatorio diario, a las 20:00), **Novedades en Ecos** y **Fase
lunar**. Cada una tiene su propio interruptor y su propia línea que dice qué
la dispara y con qué frecuencia. La línea de cada una dice qué la dispara y con qué frecuencia, con las palabras de la app y de acuerdo con el apartado **Por qué** de arriba: la de *Novedades en Ecos* nombra Ecos y el límite de dos avisos a la semana que comparte con la fase lunar; la de *Un momento para escribir* nombra la hora y que se planifica como mucho una vez al día y se omite cuando la app sabe que has guardado el día o que ya saltó otro aviso; la de *Fase lunar* nombra luna nueva, cuartos y luna llena, unas cuatro veces al mes, y el límite compartido.
Solo *un momento para escribir* empieza activada, y solo en la propia invitación:
el ajuste guardado de cada una de las cuatro notificaciones está desactivado
hasta que tocas **Guardar esto** con al menos una fila activada y el permiso de
notificaciones del propio dispositivo se ha concedido. El aviso de signo lunar no se ofrece en la invitación; existe en Ajustes, donde está desactivado hasta
que lo actives, y salta más o menos cada dos o tres días, el más frecuente de los
cuatro. Muestren lo que muestren las filas, no salta nada en realidad si no
concedes además el permiso de notificaciones del propio dispositivo: recházalo,
o no llegues a verlo nunca porque tu dispositivo no lo muestre, y las cuatro
preferencias quedan registradas como desactivadas con independencia de cómo
dejaras los interruptores en pantalla. Esa es la forma del consentimiento: el
estado de los interruptores es aquello a lo que consientes, el toque en
**Guardar esto** es el acto afirmativo, y el permiso del sistema operativo es la
puerta independiente que tiene que abrirse antes de que una sola notificación
pueda llegarte. **Ahora no** no activa nada y solo deja anotado que la invitación ya se vio. La invitación aparece una sola vez: la app recuerda en el teléfono que se mostró y no vuelve a mostrarla, elijas o no. Solo se ofrece a una cuenta que no había terminado el registro inicial anterior cuando abrió Tides por primera vez con la versión de la app publicada con esta política o una posterior, lo que incluye a toda cuenta nueva, y solo en un teléfono donde no hay ninguna notificación activada y donde antes no se ha tomado una decisión en la invitación; una cuenta creada antes que terminó el registro inicial anterior no la ve. En Ajustes, cada uno de los cuatro interruptores lleva su propia línea que dice lo mismo. Puedes cambiar
cualquiera de los cuatro, uno a uno, en Ajustes, cuando quieras, y el cambio surte efecto de
inmediato. Hasta la versión 1.14 este párrafo decía que la pantalla mostraba los
cuatro interruptores —el de signo lunar incluido— ya activados, cada uno con su
propia línea; muestra tres filas, y una de ellas empieza activada. Hasta la versión 1.15 este párrafo describía un paso de Notificaciones en el registro inicial con estas mismas tres filas; ese paso ya no existe y la misma elección se ofrece en la página del primer día.

**Este valor por defecto se aplica solo a las cuentas nuevas.** Si tu cuenta
existía antes de que este valor por defecto se publicara, nada de tus ajustes de
notificación cambió por su causa: un interruptor que ya estaba apagado siguió
apagado, uno que ya estaba encendido siguió encendido, y un interruptor que
hubieras apagado en Ajustes no se volvió a encender nunca. No reponemos una elección que hiciste solo porque haya cambiado el valor por defecto de las cuentas nuevas. Una cuenta creada con una versión anterior que no llegó a terminar el registro inicial anterior también está empezando: se le ofrece la invitación una vez, en las mismas condiciones. La invitación no activa nada hasta que guardas tus elecciones y el sistema operativo permite las notificaciones.

**Dónde se almacena.** **Solo en tu dispositivo.** Todo lo anterior se escribe
en el almacenamiento seguro cifrado de tu propio dispositivo —el Llavero en
iPhone, el Android Keystore en Android, a los que se accede mediante
`expo-secure-store`— y **nunca se envía al servidor de Tides**. No hay ninguna
columna de notificaciones en tu cuenta, ni rastro de nada de esto en nuestra
base de datos. Tides tampoco tiene ningún token de notificaciones push de tu
dispositivo y no envía nada desde nuestro servidor a tu teléfono: cada
notificación que recibes la programa por adelantado la app y la entrega el
sistema operativo, en el dispositivo, a partir de datos que nunca salieron de
él. Esto significa que no podemos ver si tienes las notificaciones activadas,
cuáles, ni a qué hora — y ningún subencargado del tratamiento de la **Sección
6** puede tampoco.

**Cuánto tiempo.** Hasta que los cambies, o hasta que cierres sesión en la app o elimines tu cuenta desde la app, lo que borra los ajustes y los avisos programados de ese teléfono. Como estos ajustes no se nos envían nunca, no hay nada que borrar de nuestro lado, y una petición a nosotros no puede alcanzar una copia en otro teléfono; allí se borra cerrando sesión o eliminando la cuenta desde esa instalación. Desinstalar Tides en Android normalmente los elimina; en iPhone un valor del Llavero puede sobrevivir a una reinstalación, y es una razón más para cerrar sesión antes.

**Qué guarda en el teléfono la invitación.** Tres marcas de una sola palabra en el mismo almacenamiento seguro, ninguna enviada a nuestro servidor: que tu cuenta podía recibir la invitación (se escribe una vez, y solo cuando el propio registro de tu cuenta en el servidor mostraba que no habías terminado el registro inicial anterior), que la invitación se mostró y que se tomó una decisión en ella. Cerrar sesión no las elimina, así que la invitación no vuelve cuando inicias sesión de nuevo; desinstalar Tides en Android normalmente sí las elimina, y en iPhone pueden sobrevivir a una reinstalación.

### 3.10 Informes de fallos y mediciones de rendimiento (Sentry)

Sentry está configurado para recibir dos clases de cosas desde Tides, no una.
Las separamos aquí porque se disparan de forma distinta, y porque a quien
conociera solo la primera le sorprendería la segunda.

**Qué — informes de fallos y errores.** Cuando la app se cierra
inesperadamente o lanza un error no controlado, Sentry recibe una traza de la
pila, el modelo del dispositivo, la versión del sistema operativo, la versión
de la app y un *rastro de breadcrumbs*: un registro breve de lo que la app hizo
en los momentos previos al fallo. Un número reducido de fallos controlados se
notifica del mismo modo, etiquetados con la operación que falló (por ejemplo,
`widget-sync`), para que nos enteremos de averías que no tumban la app.

**Qué contiene un rastro de breadcrumbs — la parte que merece leerse con
atención.** Preferimos ser exactos antes que tranquilizadores, así que: el
rastro está hecho de las peticiones de red que la app envió y de los mensajes de
diagnóstico que se anotó a sí misma. Un breadcrumb de red registra el método, la
URL y el estado de respuesta de una llamada al servidor de Tides — **no su
contenido**. La mayoría de esas URL son rutas fijas que revelan únicamente qué
estabas haciendo (`/api/mood-entries/today`, `/api/insights/current`,
`/api/me`). Algunas llevan más que una ruta: editar una entrada que ya habías
guardado usa una URL que contiene **el identificador de esa entrada en la base
de datos**, y retroceder por tu Diario usa una URL que contiene el identificador
de la entrada por la que empieza la página. Una petición para cambiar un sueño
existente también puede incluir el identificador del sueño en la URL
(**Sección 3.2-ter**). Esos identificadores son cadenas aleatorias que no
significan nada fuera de nuestra base de datos; identifican *un registro
guardado*, no a ti, y no viajan con el identificador de tu cuenta. Cuando la app recorre tus sueños o los días que comparten una etiqueta, envía un cursor de paginación en la URL; el informador de fallos y nuestros registros de peticiones borran el valor de todo parámetro `cursor`, de modo que ese cursor no se envía a Sentry ni se escribe en los registros. Recuperar
la entrada de hoy lleva además las marcas de tiempo de inicio y fin de tu día
local, de las que puede deducirse tu zona horaria aproximada. Cargar o
responder a *Lo que Tides ha ido notando* (**Sección 3.7-ter**) lleva tu
fecha local en su URL de la misma forma, nunca una frase ni una respuesta.
Los breadcrumbs de
diagnóstico son mensajes breves nuestros sobre operaciones internas (por
ejemplo, que un cambio en cola se descartó) y no llevan ningún contenido del
diario. **Los cuerpos de las peticiones y de las respuestas no se adjuntan
nunca**, así que las palabras que escribiste no viajan por esta vía.

**Qué — medición de rendimiento.** La app está configurada con
`tracesSampleRate: 0.2`. Eso activa el trazado de rendimiento de Sentry y le
dice que conserve aproximadamente **una medición de cada cinco**. Un trazado de
esta clase mide cuánto tardan las operaciones —cuánto tardó en volver una
petición al servidor de Tides, cuánto tardó la app en arrancar— y, igual que un
breadcrumb, la medición de una llamada de red lleva la URL de esa llamada y
ningún cuerpo.

Dos matizaciones, porque que un ajuste esté activado no es lo mismo que que
fluyan datos. La tasa de muestreo deliberadamente no se traslada a las capas de
iOS y de Android de la biblioteca de Sentry, así que el lado del sistema
operativo no recoge ninguna medición de tiempos de pantalla. Y tal como Tides
está construido ahora mismo, no hay registrada ninguna de las instrumentaciones
que *iniciarían* una medición así: no hay trazado de navegación entre pantallas,
no hay trazado de toques y la app no inicia mediciones propias. El ajuste está,
por tanto, vivo pero en gran medida inactivo. Lo describimos aquí de todos
modos, en los términos de arriba, porque el ajuste está activado, porque la
etiqueta de la App Store de Apple declara datos de rendimiento sobre esa base, y
porque preferimos revelar una capacidad que apenas usamos antes que dejar que la
descubras por tu cuenta.

**Qué no se adjunta nunca a nada de esto.** **No** adjuntamos tu identificador
de usuario, tu correo, tu nombre ni ningún campo de tu cuenta. La configuración
de Sentry en `apps/mobile/index.ts` no llama a `Sentry.setUser`, y fija
**`sendDefaultPii: false`** de forma explícita en lugar de confiar en que ese sea
el valor por defecto de la biblioteca — lo que ordena a Sentry no adjuntar nunca
tu dirección IP, tus cookies ni los cuerpos de tus peticiones a ningún evento,
sea de fallo o de tiempos. Está fijado en el código precisamente para que una
futura actualización de la biblioteca no pueda activarlo en silencio. Las
palabras de lo que escribes, el contenido de tus entradas de ánimo y de tus
sueños, tus datos de nacimiento y tu ubicación no se envían nunca a Sentry.

**Por qué.** Para los fallos: para que cuando algo se rompa para una persona
podamos arreglarlo para todas antes de que se rompa para la siguiente. Para los
tiempos: para poder saber cuándo la app se ha vuelto lenta, y dónde. Ninguna
otra cosa mide cómo se comporta la app en tu teléfono: no lleva ninguna
biblioteca de analítica (**Sección 3.12**). Los recuentos de la **Sección
3.15** se hacen en nuestro servidor, a partir de los datos que ya guarda y de
la versión que tu app ya comunica en cada petición (**Sección 3.8-ter**).

**Base jurídica.** Artículo 6.1.f) del RGPD — *interés legítimo*, para las dos
clases, sobre el mismo juicio de ponderación. Tenemos un interés legítimo en
mantener la app funcionando y utilizable; las trazas de fallo y las mediciones
de tiempos son lo mínimo necesario para diagnosticar esos dos modos de fallo; no
adjuntamos ninguna identidad a ninguna de las dos; el muestreo descarta cuatro
mediciones de cada cinco antes de que salgan de tu teléfono; y aunque los
breadcrumbs y las URL de medición pueden contener el identificador de una
entrada, nunca contienen el contenido de una entrada. Frente a eso, la
intromisión en tu privacidad es pequeña y no alcanza nada de lo que escribiste.
Consideramos que la ponderación favorece el tratamiento. Tienes derecho de
oposición conforme a la **Sección 7**. La app no incluye un interruptor propio
para ninguna de las dos; para excluirte, escribe a `hello@example.com` y
excluiremos tu dispositivo de los informes de fallos y de la medición de
rendimiento.

**Una nota sobre cómo lo clasifica Apple.** En la etiqueta de privacidad de la
App Store, Tides declara datos de fallos y datos de rendimiento con las
finalidades *App Functionality* (*Funcionalidad de la app*) y *Analytics*
(*Análisis*), ambas marcadas como no vinculadas a tu identidad y no usadas para
seguimiento. *Analytics* es el nombre que la propia Apple da a ese apartado y es
el correcto que hay que elegir. No significa que Tides lleve una biblioteca de
analítica (**Sección 3.12**); la etiqueta usa la misma palabra para los
recuentos de la **Sección 3.15**.

**Dónde se almacena.** Sentry, región de la UE (`o*.ingest.de.sentry.io`,
Fráncfort). Subencargado del tratamiento nombrado en la **Sección 6**.

**Cuánto tiempo.** El plazo de conservación por defecto de Sentry (actualmente
90 días para el plan gratuito en el que estamos).

### 3.11 Datos de suscripción y facturación (Tides+)

**Versión actual:** Tides+ está desactivado. La app para iPhone no tiene compra ni pantalla de pago; la profundidad astrológica de Android descrita abajo no aparece en iPhone. Lo siguiente describe la gestión inactiva de suscripciones y posibles compras anteriores.


**Tides+ está desactivado ahora mismo, así que nada de lo que hay en esta
sección se está recogiendo de nadie: no hay compra que hacer ni suscripción
que registrar.** La **Sección 3.11-bis** describe ese estado y las dos cosas
que sí cambia sobre tus datos. Esta sección describe Tides+ tal como funciona
cuando está activado, y vuelve a aplicarse, sin cambios, en cuanto lo esté.

**Qué.** Tides ofrece una suscripción de pago opcional, **Tides+**, que se vende
como suscripción de renovación automática mensual o anual a través de la **App
Store** en iPhone y de **Google Play** en Android. En cada plataforma es la
tienda, y no Tides, el vendedor oficial: Apple te la vende en iPhone, Google te
la vende en Android, y a nosotros nos pagan ellos después.
(Aparte de eso, cuando Tides+ está activado, a cada cuenta nueva le
regalamos catorce días gratuitos de Tides+ al registrarse. Ese periodo
gratuito no es una compra —ni tienda, ni método de pago, ni dato de
facturación de ninguna clase— y se describe en los Términos de uso, **Sección
3-bis.4**. **Mientras Tides+ está desactivado (Sección 3.11-bis) esa
concesión no se hace, y una cuenta nueva no lleva ninguna fecha de prueba**,
porque no hay nada que una prueba pueda abrir: la profundidad está ahí desde
el principio.) Si te suscribes, tratamos:

- El **estado de tu derecho de acceso**: una única marca en tu cuenta que
  registra si Tides+ está activo en este momento.
- Un **registro de eventos de suscripción**: un asiento por cada evento de
  suscripción del que RevenueCat (**Sección 6.6**) avisa a nuestro servidor.
  Cada asiento guarda el tipo de evento (compra, renovación, cancelación,
  problema de facturación, expiración), el identificador del producto (qué
  plan), **de qué tienda vino la compra** (la App Store o Google Play), el tipo
  de periodo que comunica la tienda (Tides+ se vende sin prueba gratuita de la
  tienda, así que este es un periodo de pago), la fecha de expiración del
  periodo en curso y la hora en que recibimos el evento. Los asientos están
  vinculados a tu cuenta.
- Un **registro de vistas previas**. Si usas Tides en la versión gratuita, la
  app muestra de vez en cuando una vista previa puntual («glimpse») de una
  superficie de Tides+. Registramos qué superficie se previsualizó y cuándo,
  vinculado a tu cuenta, únicamente para que la app no te muestre vistas previas
  con demasiada frecuencia. Nada más: ni toques, ni pantallas vistas, ni
  comportamiento de lectura. Mientras Tides+ está desactivado (**Sección
  3.11-bis**) no hay versión gratuita a la que ofrecer una vista previa, así
  que no se muestra ninguna y no se escribe ningún registro de estos para
  nadie.

**Qué no vemos nunca.** Tu tarjeta de pago o tus datos bancarios. El cobro lo
realiza íntegramente la tienda en la que compraste — Apple en iPhone, Google en
Android. Ni Tides ni RevenueCat reciben el número de tu tarjeta.

**Por qué.** Para saber si desbloquear Tides+ en tu cuenta, para mantener tu
acceso correcto entre dispositivos y reinstalaciones, y para poder reconstruir
qué pasó si impugnas un cargo o el estado de tu suscripción parece equivocado.

**Base jurídica.** Artículo 6.1.b) del RGPD — *ejecución de un contrato* (la
suscripción es el contrato). El registro de eventos de suscripción se apoya
además en el artículo 6.1.f) — *interés legítimo* en resolver disputas de
facturación y prevenir el fraude sobre los derechos de acceso; el juicio de
ponderación favorece el tratamiento porque el registro no contiene ningún
contenido del diario y solo recoge eventos que tú iniciaste a través de la
tienda.

**Dónde se almacena.** Base de datos Postgres en Railway (la tabla
`SubscriptionAudit`, la marca `isPremium` de la tabla `User` y la tabla
`GlimpseEvent`). La validación de la compra ocurre en RevenueCat — consulta la
**Sección 6.6**.

**Cuánto tiempo.** Hasta que elimines tu cuenta; los tres registros anteriores
se eliminan con la cuenta. La tienda en la que compraste —Apple o Google—
conserva su propio registro de tus compras conforme a sus propias políticas, que
no controlamos; el plazo de conservación de RevenueCat se describe en su
política de privacidad (**Sección 6.6**).

### 3.11-bis Mientras Tides+ está desactivado

**En lenguaje llano.** Tides+ está desactivado. No retirado: desactivado.
Toda cuenta puede usar gratuitamente todas las funciones disponibles en su plataforma, y no hay nada que comprar. La profundidad astrológica de Android no aparece en iPhone. Cuando esta política describe un tratamiento *en una cuenta con Tides+*, el derecho de acceso está abierto mientras Tides+ está desactivado, pero la disponibilidad de cada plataforma y la elección sobre IA siguen determinando lo que ocurre.

**Qué cambia eso sobre tus datos, que no es poco.** Dos cosas que antes solo
ocurrían en una cuenta con Tides+ ocurren ahora en todas las cuentas en las
que el interruptor **Lecturas con IA** esté activado:

- el registro breve que guardamos de sobre qué iba cada una de tus entradas
  —qué contiene, y las tres formas de detenerlo o de que lo eliminemos, están
  en la **Sección 3.7-bis**—; y
- el resumen construido a partir de ese registro, que se enviaba a OpenAI
  con tu lectura del día hasta la versión 1.10 y ya no se envía. Lo que va
  ahora junto a tu lectura se describe en la **Sección 6.4**, y una frase de
  eso todavía puede leerse de ese registro.

Nada de *qué* son esas dos cosas, ni de *quién* las recibe, ha cambiado. Lo
que ha cambiado es a quién le ocurren. Si prefieres que no te ocurran a ti,
el interruptor **Lecturas con IA** de **Ajustes**, en **Tus datos**,
detiene las dos en adelante, junto con todo lo demás descrito en la **Sección
6.4**.

**Qué no cambia.** No se te pide ningún campo nuevo. Ninguna empresa nueva
recibe nada, en ningún país nuevo. No se cobra nada, y no existen datos de
pago que cobrar. Nada de tus entradas, de tus datos de nacimiento, de tu
ubicación o de tus notificaciones se ha movido. Y tener la profundidad de
Tides+ no es lo mismo que tener los datos de nacimiento con los que se
calcula parte de esa profundidad: solo en Android, el horóscopo semanal y la historia natal se
siguen escribiendo a partir de tu carta, así que solo existen si nos has dado
una fecha y un lugar de nacimiento y has dejado activado el interruptor
**Astrología** (**Sección 3.3**). Una cuenta sin eso no recibe horóscopo
semanal, y no le preparamos ninguno.

**Mientras esto dure no se conceden días gratuitos.** A cada cuenta nueva se
le regalaban catorce días gratuitos de Tides+ al registrarse. Mientras Tides+
está desactivado esa concesión no se hace, y una cuenta nueva no lleva
ninguna fecha de prueba: no hay nada que una prueba pueda abrir, porque la
profundidad está ahí desde el principio. La **Sección 3.11** y los Términos
de uso, **Sección 3-bis.4**, describen la concesión tal como funciona cuando
Tides+ está activado.

**Cuándo empezó.** El 6 de septiembre de 2026, en nuestro servidor. Esta
sección se publicó el 7 de septiembre de 2026, un día después. La **Sección
12** dice qué nos parece ese orden, en los términos que este documento usa
para sus propios errores.

**Cuándo termina.** No lo sabemos. Termina cuando Tides deje de ser pequeño,
y cuando llegue ese momento cambiaremos esta sección, y las secciones a las
que apunta, **antes** de que cambie nada, con un número de versión nuevo y el
aviso descrito en la **Sección 12**.

### 3.12 Qué no recogemos

Esta lista forma parte de la política. Si añadimos algo a esta lista,
actualizaremos la política y la fecha de **última actualización** de la
cabecera.

- **Ningún SDK de analítica de producto.** Ni Mixpanel, ni Amplitude, ni
  PostHog, ni Segment, ni Firebase Analytics, ni Google Analytics, ni Adjust,
  ni Bugsnag. No hemos integrado ninguna biblioteca de analítica de producto en
  ninguna de las dos plataformas; lo que envía el sistema de informes de
  fallos se explica en la **Sección 3.10**. **Sí contamos cómo se usa
  Tides**, en nuestro servidor, a partir de los registros que ya guarda:
  altas y hasta dónde llegan las cuentas nuevas, si la gente vuelve semana
  tras semana, registros, palabras de ánimo, qué funciones están activadas,
  cuánto cuesta la IA y qué versiones de la app se usan, en una página que
  solo ve Tiago, junto con una lista de cuentas que muestra su actividad. La
  **Sección 3.15** explica qué cuenta, qué oculta cuando las cifras son
  pequeñas y qué no lee nunca. Hasta la versión 1.13 este párrafo decía que
  no medimos la retención ni el uso de funciones y que no construimos
  embudos ni cohortes. Esa página cuenta las vueltas y las cohortes semanales
  desde junio de 2026, y las funciones activadas y los primeros registros
  desde septiembre de 2026; la **Sección 12** lo dice. Play Console nos
  muestra recuentos agregados de instalaciones, App Store Connect nos muestra lo
  mismo en iPhone, y RevenueCat nos muestra recuentos agregados de suscripciones
  (cuántas están activas); ninguno de los tres nos dice qué hace una persona
  concreta dentro de la app.

  **La palabra *Análisis* en la etiqueta de la App Store, dicha con
  claridad.** La etiqueta de privacidad de la App Store de Apple tiene una
  finalidad que Apple llama *Analytics* (*Análisis* en la ficha en español),
  y la marcamos para dos cosas: los informes de fallos y las mediciones de
  tiempos de la **Sección 3.10**, y los recuentos de la **Sección 3.15**. Si
  lees la etiqueta verás la palabra junto a Tides. Se refiere a esas dos
  cosas y a nada más: ni a una biblioteca de analítica, ni a seguimiento, ni
  a publicidad.
- **Ningún dato de tarjeta de pago.** La App Store o Google Play procesan el
  pago de Tides+. Nunca recibimos ni almacenamos el número de tu tarjeta, tu
  cuenta bancaria ni tu dirección de facturación.
- **Ningún identificador publicitario, y ningún seguimiento.** En Android no
  leemos el ID de publicidad y no solicitamos el permiso `AD_ID`. En iPhone no
  solicitamos el IDFA, y **Tides nunca te muestra el aviso de App Tracking
  Transparency** (Transparencia de seguimiento de apps): la app declara
  `NSPrivacyTracking: false` con una lista vacía de dominios de seguimiento, y no
  hay dentro ninguna biblioteca de seguimiento en cuyo nombre preguntar. Tides no
  tiene socios publicitarios en ninguna de las dos plataformas, y nada de Tides
  te sigue a otra app o a otra web.
- **Ninguna ubicación en segundo plano.** Consulta la **Sección 3.4**.
- **Ningún dato biométrico.** Tides en sí no usa nada biométrico: no hay bloqueo
  por huella o por rostro en la app, no hay ninguna puerta biométrica ante tu
  diario, y ninguna información biométrica de ninguna clase nos llega ni la
  almacenamos.

  **Iniciar sesión con Apple se completa a menudo con Face ID o Touch ID, y eso
  merece una frase exacta antes que una tranquilizadora.** Cuando ocurre, ocurre
  **enteramente en tu teléfono**, entre tú e iOS, contra el propio sistema de
  Apple — Apple afirma que la plantilla biométrica no sale nunca del hardware
  seguro de tu dispositivo. Esa comprobación no envía nada biométrico a los
  servidores de Apple, y no se envía nada biométrico a Tides. Lo que llega a
  Tides es solo el *resultado*: un token firmado que dice que una cuenta de
  Apple autorizó este inicio de sesión. Ni pedimos el paso biométrico ni podemos
  saber si se produjo; igual podrías haber tecleado la contraseña de tu Apple
  ID. En Android puedes iniciar sesión con Google o con un correo electrónico y una contraseña; en iPhone también puedes usar Iniciar sesión con Apple (**Sección 3.1**). Ninguna de estas formas de iniciar sesión entrega datos biométricos a Tides.

  Tides no invoca Face ID por sí mismo ni recoge datos biométricos. La compilación para iPhone desactiva el aviso de Face ID de la biblioteca de almacenamiento seguro.
- **Ningún acceso a contactos, calendario, fotos o cámara.** Tides no los solicita ni los lee. **El micrófono se usa solo si decides decir una entrada en voz alta** (**Sección 3.2-quinquies**): Tides no lo solicita en ningún otro momento y no graba en segundo plano. Hasta la versión 1.16 este punto decía que Tides no solicita ni lee el micrófono; la **Sección 12** explica por qué cambió. iPhone puede pedir ubicación en primer plano y, solo en iOS 18 o posterior si activas por separado la opción de Salud, permiso para escribir un registro de Estado de ánimo. No solicita permiso para leer Salud (Sección 3.2-quater). Android puede pedir ubicación precisa o aproximada en primer plano, notificaciones y los permisos ordinarios de widgets y recordatorios. No pide ubicación en segundo plano.
- **Ningún dato de grafo social.** Tides no tiene lista de amigos, ni
  seguidores, ni perfiles públicos. En la app Android, lo único que puedes enviar hacia fuera, a
  otra persona, desde Tides es la tarjeta del horóscopo semanal descrita en la
  **Sección 3.13**, y solo si eliges tocar compartir: no lleva nada de tu propia
  escritura, y nada de esa acción de compartir nos llega. Fuera de esa única
  acción, iniciada por ti, nada sale de tu cuenta sin que tú lo pidas. Los
  nombres de otras personas de las que escribes permanecen en el texto de tu
  propio diario y en las etiquetas, los hilos, las lecturas y las respuestas que
  describen las **Secciones 3.2 y 3.7-quater**; pertenecen a tu cuenta y nunca se
  cruzan con otra cuenta ni con nadie fuera de Tides.
- **Ninguna venta de datos ni publicidad conductual entre contextos.** No
  vendemos, alquilamos ni cedemos tus datos personales a terceros para sus
  propias finalidades comerciales. Los subencargados del tratamiento de la
  **Sección 6** tratan tus datos únicamente por cuenta nuestra y únicamente para
  las finalidades indicadas.
- **Ninguna decisión automatizada con efectos jurídicos o significativos sobre
  ti (artículo 22 del RGPD).** Tides te muestra lecturas de tinte astrológico
  y, si lo activas, frases sobre cómo cambian tus días (**Sección 3.7-ter**), etiquetas en cada día
  (**Sección 3.7-quater**) y una contestación a una respuesta; no decide nada
  *sobre* ti, no te puntúa, no concede ni deniega nada en
  función de unas ni de otras y no modifica el estado de tu cuenta sin
  intervención tuya.

### 3.13 Compartir la tarjeta de tu horóscopo semanal
**Solo Android.** La app para iPhone no tiene tarjeta de horóscopo ni opción para compartir astrología.


**Qué.** Si tienes un horóscopo semanal y lo estás mirando en la app, Tides te
permite generar una imagen que puedes compartir: una tarjeta con una ilustración del cielo nocturno elegida según la semana (la misma para todo el mundo esa semana, nunca sacada de tu propia carta; un fondo de estrellas si no se puede mostrar la ilustración incluida en la app), el rango de fechas de la semana, el título del horóscopo y sus líneas de apertura, una línea que recuerda que es para reflexionar, no una predicción ni un consejo, y el nombre y la dirección web de Tides. La ilustración es una de las cuatro ilustraciones fijas que lleva la app dentro, elegida según la semana; no es la ilustración semanal de la **Sección 3.6-bis**, que la tarjeta nunca usa, y para hacer la tarjeta no se descarga nada. **La tarjeta no lleva nombre, ni datos de nacimiento, ni ciudad ni
ubicación, ni ánimo, ni descriptor, ni una sola palabra escrita por ti.** Está
construida únicamente a partir del texto del horóscopo que ya está almacenado en
tu cuenta y que ya te resulta visible en la app (**Sección 3.7**).

**Cómo se hace, y adónde va.** La tarjeta se dibuja enteramente en tu
dispositivo. No se sube nada para construirla: no hay ida y vuelta al servidor
para representarla, ni copia alojada, ni enlace, ni enlace corto. Una vez que la
imagen existe en tu dispositivo, se entrega a la pantalla de compartir de tu
propio dispositivo —la misma hoja del sistema que cualquier app usa para
compartir una foto o un archivo— y, a partir de ahí, adónde vaya depende
enteramente de ti. **No vemos, ni registramos, ni anotamos que la hayas
compartido, ni con quién, ni dónde ha acabado.** Tides no tiene telemetría del
botón de compartir: no podemos saber si la pantalla de compartir se abrió, se
cerró sin compartir o se completó.

**Base jurídica.** Artículo 6.1.b) del RGPD — *ejecución de un contrato*— para
generar la imagen, sobre la misma base que el almacenamiento de la propia
lectura (**Sección 3.7**). Esta función no activa ninguna base jurídica nueva ni
ningún subencargado del tratamiento nuevo; no cambia nada de lo que se envía a
OpenAI (**Sección 6.4**) ni de lo que se almacena en nuestro servidor.

**Dónde termina la responsabilidad de Tides.** Termina en la pantalla de
compartir. Componer la tarjeta, en tu dispositivo, a partir de tu propio
horóscopo, es algo que hacemos nosotros. Elegir enviar esa tarjeta a una
persona, a un chat de grupo o a una publicación pública es algo que haces tú:
Tides no tiene voz en a quién elijas, ni visibilidad sobre ello, ni forma de
retirarla una vez que ha salido de tu dispositivo. Si publicas la tarjeta en
algún sitio público, lo que le ocurra allí es cosa tuya y del sitio donde la
hayas publicado.

**Dónde se almacena.** El archivo de imagen vive brevemente en una carpeta
temporal de tu dispositivo mientras la pantalla de compartir está abierta. Tides
no lo elimina en el instante en que termina de compartir: puede quedarse en la
caché del dispositivo hasta que se haga la siguiente tarjeta o el sistema limpie
la caché, y se elimina si compartir no está disponible o falla. No se guarda
ninguna copia en nuestro servidor.

**Cuánto tiempo.** Tides no sube ni conserva la imagen en ninguna parte salvo en esa
caché del dispositivo, como se ha dicho. El horóscopo del que está dibujada se conserva
exactamente como describen la **Sección 3.7** y la **Sección 5**.

---

### 3.14 Ensayos en tu pantalla Tú

**Esta sección solo se aplica a una versión de Tides que muestre ensayos en tu
pantalla Tú.** Si la tuya no los muestra, nada de lo que se describe aquí te
afecta.

**Qué son.** Ensayos breves, escritos por nosotros y no generados para ti: cada
uno es el mismo texto para todas las personas a las que se ofrece, y ninguna IA
lo escribe ni lo cambia para ti. Tu pantalla **Tú** te ofrece uno cada vez y
muestra los que hayas decidido guardar.

**Cómo se elige el ensayo que se te ofrece: en tu teléfono, a partir de tus
propios registros.** La app hace la elección en tu teléfono. Usa la misma
lectura de tus registros de ánimo recientes que dibuja tu pantalla **Tú**
(**Sección 3.2**): si, en tus últimos treinta registros, una de las cinco
palabras de ánimo destaca con claridad. Solo lee esas palabras de ánimo: no lo
que escribiste, ni tus sueños, ni tus respuestas a las preguntas opcionales
(**Sección 3.2-bis**). También puede tener en cuenta si los días se alargan o
se acortan donde estás, algo que la app calcula a partir de la latitud de tu
ubicación. Con menos de cinco registros, o si ninguna palabra destaca, te
ofrece un ensayo pensado para cualquiera. La elección se mantiene durante una
semana, para que el ensayo no cambie cada vez que miras.

Nuestro servidor no hace esa elección y no se le informa de ella. Envía a todos
los teléfonos la misma lista de ensayos y no sabe cuál es la lectura, qué
ensayo te ofreció tu teléfono ni por qué. No se guarda nada sobre la elección,
ni en nuestro servidor ni en tu teléfono. La app nunca te dice por qué se te
ofrece un ensayo y nunca nombra cómo te has sentido.

Conforme al **artículo 4.4) del RGPD**, esto es elaboración de perfiles —la
misma lectura que el dibujo de tu pantalla **Tú**, usada para una segunda
cosa— y lo llamamos así, igual que al dibujo. Que ocurra en tu teléfono no
cambia lo que es: el código que hace la elección lo escribimos nosotros, así
que respondemos de ella. Como el dibujo, se hace para ti y no se le muestra a
nadie más. No es una decisión en el sentido del **artículo 22 del RGPD**: elige
cuál de unos pocos ensayos ves esta semana, y nada más en Tides depende de
ello. No te concede nada, no pone precio a nada y no te ordena frente a nadie.
Mientras se muestre la tarjeta de apoyo descrita en la **Sección 6.4-bis**, no
se te ofrece ningún ensayo en su lugar.

**Qué guardamos, y solo si haces algo.** No se guarda nada por el hecho de que
se te ofrezca un ensayo. Si tocas **Guardar**, guardamos qué ensayo y cuándo.
Si tocas **No es para mí**, guardamos qué ensayo y cuándo, para no volver a
ofrecértelo. Si tocas **Dejar de guardar** en un ensayo que guardaste en otra
semana, guardamos cuándo lo hiciste, para que no vuelva enseguida como el
ensayo de esta semana. Nuestra base de datos anota además, en cada una de estas
decisiones, cuándo se creó y cuándo cambió por última vez. Nada más: no
registramos que se te haya ofrecido, abierto o leído un ensayo, ni hasta dónde
ni durante cuánto tiempo has leído, y nada en la app marca un ensayo como
leído.

**Lo que esas decisiones pueden decir de ti.** Cada ensayo está escrito en
torno a un tema, y algunos en torno a un estado de ánimo. Como el ensayo que se
te ofrece se elige a partir de tus registros, que hayas guardado o rechazado
uno puede dar una pista de hacia dónde se inclinaban tus registros en ese
momento. Nosotros no lo leemos así. Usamos esas decisiones solo para mostrarte
los ensayos que guardas y para dejar de ofrecerte los que rechazaste, y, junto
con las de todos los demás, para contar cuántos ensayos se guardaron, se
rechazaron y se dejaron de guardar en todo Tides en un periodo (**Sección
3.15**). Ese recuento lee cuándo decidiste y nunca qué ensayo. No se
envían a OpenAI ni a ningún otro proveedor de IA, y no intervienen en tu
lectura diaria, en el registro de memoria (**Sección 3.7-bis**), en tus
patrones ni en tu carta semanal. Nunca aparecen en una tarjeta para
compartir ni en un widget de la pantalla de inicio. No añaden nada que no
tuviéramos ya: los registros sobre los que podrían dar una pista ya están en tu
cuenta (**Sección 3.2**).

**Por qué.** Para que lo que guardas siga guardado y lo que rechazas no vuelva,
en cualquier teléfono en el que inicies sesión y después de reinstalar la app.

**Base jurídica.** Artículo 6.1.b) del RGPD — *ejecución de un contrato*.
Ofrecerte un ensayo que encaje con tus últimas semanas, y respetar lo que
decidas sobre él, es en lo que consiste esta función.

**Dónde se guarda.** En la base de datos Postgres de Railway, en Estados Unidos (`us-west2`, California), en la tabla `EssayState`. **También hay copias en tu
teléfono**, cifradas del mismo modo que las copias de tus entradas (**Sección
3.2**): los propios ensayos y lo que hayas decidido guardar o rechazar, para
que tu pantalla **Tú** se abra sin esperar a la red. Se borran cuando cierras
sesión o eliminas tu cuenta desde la app, y desinstalar Tides las elimina.

**Cuánto tiempo.** Un ensayo guardado sigue así hasta que dejes de guardarlo. Un rechazo dura hasta que elimines tu cuenta, salvo que lo deshagas. Si dejas de guardar un ensayo y pides que no se vuelva a ofrecer esa semana, conservamos ese momento durante ocho días; se borra la siguiente vez que la app pide tus decisiones sobre ensayos después de ese plazo. Cuando una anotación ya no tiene fecha de guardado, rechazo ni retirada, se elimina. **Eliminar cuenta** lo borra todo: de
la base de datos activa de inmediato. También puedes pedirnos en `hello@example.com` que borremos cualquiera de estas decisiones sin cerrar tu cuenta; si borramos un rechazo,
ese ensayo podrá volver a ofrecérsete.

**En tu exportación.** Tu archivo de exportación (**Sección 8**) contiene todas
las decisiones sobre ensayos que tenemos de ti: qué ensayo y cuándo lo
guardaste, lo rechazaste o dejaste de guardarlo.

### 3.15 La página en la que contamos cómo se usa Tides

**Qué es.** Una página web privada que solo usa Tiago Oliver Pinheiro
Oliveira. Solo se abre con una cuenta de Google que figure en una lista
guardada en la configuración de nuestro servidor, y entrar en ella no crea
ninguna cuenta de Tides. Lee los datos que Tides ya guarda para los fines
descritos en el resto de la **Sección 3** y calcula totales a partir de ellos
cada vez que se abre. Para ella se guardan tres cosas: qué versión de la app
usa tu teléfono (**Sección 3.8-ter**) y dos tablas de totales diarios, una de
llamadas a la IA y otra de cuentas activas, que no contienen ninguna cuenta ni
dicen nada de nadie. Las cuentas que figuran en esa lista de la propia página
quedan fuera de ella, salvo en los totales diarios de llamadas a la IA, que no
registran ninguna cuenta y por eso no pueden dejar fuera ninguna. Existe, en
una forma más reducida, desde junio de 2026, y hasta la versión 1.13 esta
política no la describía (**Sección 12**).

**Qué cuenta, siempre para todo Tides junto y nunca por persona.**

- **Cuentas.** Cuántas se crean cada día y cada semana; con cuál de las tres
  formas de iniciar sesión entra cada una (Apple, Google, o una dirección de
  correo y una contraseña); su idioma y su estilo de lectura; hasta dónde
  llegan las cuentas nuevas en sus dos primeras semanas (terminar la
  configuración inicial, hacer un primer registro, cuántos registros y en
  cuántos días) y cuánto se tardó en hacer el primero; y, de las cuentas
  creadas cada semana, cuántas volvieron en cada una de las semanas
  siguientes, y el segundo, el séptimo y el trigésimo día.
- **Actividad.** Cuántas cuentas han usado Tides, y cuántas han hecho un
  registro, en el último día, la última semana y el último mes. Los totales
  de cuentas que usaron Tides se guardan para cada día.
- **Registros.** Cuántos hay cada día y cada semana, cuántas personas los
  hicieron, en cuántos días de una semana hizo registros cada persona, cuánto
  tiempo pasa entre un registro y el siguiente de una misma persona, y cuántos
  llevan texto escrito. Esto último es un sí o un no que se calcula
  dentro de la base de datos; el texto de la entrada en sí nunca sale de ella.
- **Estados de ánimo.** Con qué frecuencia se elige cada palabra de ánimo y
  cada intensidad, en conjunto y día a día, y la intensidad media de cada día.
  En las cuentas con la capa de astrología en funcionamiento, cómo se reparten
  las palabras de ánimo entre los signos solares.
- **Astrología.** Cuántas cuentas han dado sus datos de nacimiento o una hora
  de nacimiento, tienen una carta completa o parcial, tienen la capa en
  funcionamiento o la activaron con datos que faltan, y cuántas corresponden a
  cada signo solar.
- **Funciones y documentos.** Cuántas cuentas tienen activadas las
  **Lecturas con IA**, **Recordar entradas anteriores** y el diario de
  sueños; cuántas constan como cuentas que llegaron mientras Tides+ estaba
  desactivado; cuántos ensayos se guardaron, se rechazaron y se dejaron de
  guardar (**Sección 3.14**); y cuántas cuentas aceptaron los Términos de uso
  vigentes y esta política, eligieron **Ahora no** o todavía no han respondido
  (**Sección 2-bis**).
- **IA.** Cuántas llamadas a la IA hizo cada parte de Tides cada día, cuántas
  fallaron, cuántos tokens consumieron y con qué frecuencia una lectura tuvo
  que recurrir a un texto que teníamos preparado de antemano.
- **Versiones de la app.** Cuántas cuentas usaron por última vez cada
  versión, en cada plataforma (**Sección 3.8-ter**).
- **Sueños, registros de memoria, las preguntas y *Lo que Tides va
  notando*.** Cuántos sueños se guardaron cada semana (**Sección 3.2-ter**);
  cuántos registros de memoria se escribieron cada semana (**Sección
  3.7-bis**); cuántos conjuntos de respuestas a las preguntas opcionales se
  guardaron, y cuántas cuentas dijeron que sí a ellas, dijeron que no o nunca
  recibieron la pregunta (**Sección 3.2-bis**); y los recuentos sobre *Lo que
  Tides va notando* (**Sección 3.7-ter**). El servidor no muestra ninguna de
  estas cifras cuando describiría a entre una y cuatro personas. Un cero, que
  no describe a nadie, sí se muestra.

**Las cifras pequeñas.** Aparte del último punto de la lista, solo se oculta
cuando es pequeño el reparto de las palabras de ánimo entre los signos
solares: el de cualquier signo que tengan menos de diez personas. Todo lo
demás se muestra tal cual, y mientras Tides sea pequeño una cifra puede ser
muy pequeña. Un día en que solo una persona hizo un registro muestra un
registro, la palabra de ánimo de esa persona y su intensidad como media del
día. Solo lo ve Tiago, y nunca se publica.

**La lista de cuentas.** La página también enumera las cuentas una a una,
para que Tiago pueda atender una petición de ayuda y ver quién tiene la app
sin actualizar. De cada cuenta muestra la dirección de correo; cuándo se
creó, cuándo terminó la configuración inicial y cuándo inició sesión por
última vez; cuándo estuvo activa por última vez y cuándo hizo su último
registro; cuántos registros tiene, en total y en los últimos 30 días; el
idioma de la app; su signo solar, cuando la capa de astrología lo ha
calculado; y la última versión de la app que usó. Se puede buscar por
dirección de correo, y ordenar y filtrar por esas columnas. No muestra nada
de lo que hay dentro de una entrada.

**Lo que nunca lee.** El texto de una entrada; las palabras de un sueño; una respuesta
a las preguntas opcionales; las palabras clave, los temas o el hilo abierto
de un registro de memoria; en qué se apoya o qué dice una conclusión de *Lo
que Tides va notando*; el texto o el contexto de una lectura; tu ubicación o
los lugares de tus entradas; ni la marca de seguridad de la **Sección
6.4-bis**, así que la promesa que se hace allí, que ninguna pantalla de
administración muestra marcas, sigue en pie. Nunca muestra una fecha, una
hora ni un lugar de nacimiento: lee esos datos solo para comprobar si la
astrología de una cuenta está completa, y para el signo solar lee el signo de
la carta. Una prueba de nuestro código falla si algún archivo de
los que hay detrás de la página nombra alguno de los campos de este párrafo,
salvo esas dos lecturas de los datos de nacimiento y de la carta.

**Base jurídica.** Para la mayor parte de la página, el **artículo 6.1.f) del
RGPD — nuestro interés legítimo** en saber si Tides funciona y si se usa: si
la gente vuelve, qué partes usa, cuánto cuesta la IA y qué versiones de la app
siguen en uso, para construir lo que ayuda y no estropear nada. Lo hemos
ponderado frente al tuyo. Los totales no dicen nada de ninguna persona
concreta; los recuentos sobre sueños, registros de memoria, las preguntas y
*Lo que Tides va notando* no se muestran cuando describirían a entre una y
cuatro personas; la lista de cuentas muestra actividad y nunca contenido; solo
Tiago ve la página; nada de lo que hay en ella se comparte con nadie; y no se
recoge nada para ella aparte de lo descrito en la **Sección 3.8-ter**. Dos
partes se basan, en cambio, en tu consentimiento, como dicen sus propias
secciones: tres de los recuentos sobre *Lo que Tides va notando* (**Sección
3.7-ter**) y el recuento de conjuntos de respuestas guardados, que se apoya en
el permiso que diste para las preguntas (**Sección 3.2-bis**). Cuando un
recuento lee lo que tratamos como información sobre tu salud (tus registros y
tus estados de ánimo, tus sueños, tus registros de memoria, tus conjuntos de
respuestas a las preguntas, *Lo que Tides va notando*), la condición es tu
**consentimiento explícito conforme al artículo 9.2.a) del RGPD**: para tu
diario, el que das al aceptar los Términos de uso y esta política (**Sección
2-bis**); para las preguntas, el que das en su propia pantalla; y para *Lo
que Tides va notando*, el que das al activarlo. Para las personas en Brasil,
las bases son el interés legítimo del **artículo 7, IX, de la LGPD**,
ponderado conforme a su **artículo 10**, y, para los recuentos sobre
información de salud, el consentimiento del **artículo 11, I, de la LGPD**.

**Tu derecho a oponerte, y a quedar fuera.** Puedes oponerte a la página
(**artículo 21 del RGPD**; **artículo 18, §2, de la LGPD**) escribiendo a
`hello@example.com`, y dejaremos tu cuenta fuera de ella: fuera de todos
los recuentos y fuera de la lista. Si lo que quieres es retirar tu
consentimiento solo para los recuentos que leen información de salud,
escríbenos y dínoslo; dejaremos tu cuenta fuera de ellos, y nada más cambia
en Tides.

**Dónde.** La página se sirve desde Railway y lee allí nuestra base de datos
(**Sección 6.2**). Nada de lo que muestra se envía a nadie más.

**Cuánto tiempo.** Los totales se calculan al abrir la página, se mantienen en
la memoria del servidor un minuto como mucho y no se guardan. Las dos tablas
de totales diarios sí se guardan, y no contienen ninguna cuenta. La lista de
cuentas se lee en directo de las propias cuentas, así que tu fila desaparece
cuando desaparece tu cuenta.

## 4. Qué no vamos a hacer

Algunas de las cosas que no hacemos no están simplemente ausentes: están
descartadas por cómo está construido Tides. Las enumeramos aquí porque lo que
*no* haremos es tanta promesa de privacidad como lo que *sí* hacemos.

- **No haremos notificaciones conductuales.** Tides nunca te enviará «hoy no has
  escrito», «no pierdas tu racha», «tus amigos están escribiendo» ni ningún
  mensaje diseñado para arrastrarte de vuelta a la app. Solo hay **cuatro**
  notificaciones que Tides pueda enviarte jamás — las nombramos todas aquí a
  propósito, para que esta lista no pueda criar una quinta en silencio. Tres
  siguen al cielo o a la app, no a ti: la luna entrando en una fase nueva, la
  luna pasando a un signo nuevo del zodiaco (que ocurre cada dos o tres días y es
  la más frecuente de las tres) y algo nuevo que aparece en Ecos. La cuarta es un
  **recordatorio diario a una hora que eliges tú**: no es un acontecimiento del
  entorno, y no lo describimos como tal; es una invitación permanente que llega a
  la hora que fijaste, no un mensaje que cronometramos contra tu conducta. Al empezar en Tides, las notificaciones se te ofrecen una sola vez, al final de la página de un día recién guardado: tres de ellas, cada una con su propia línea explicando qué hace, y solo el recordatorio diario empieza activado; puedes desactivar cualquiera allí mismo, o tocar **Ahora no** y no activar nada en absoluto — y puedes cambiar cualquiera de ellas, una a una, en Ajustes,
  cuando quieras después (la **Sección 3.9** lo describe al completo, incluido
  que el aviso de signo lunar se ofrece solo en Ajustes, que los avisos de fase
  lunar y de algo nuevo en Ecos comparten un límite de dos por semana y nunca caen el mismo día, que
  ninguna de las cuatro salta si no concedes además el permiso de notificaciones
  del propio dispositivo, y que esto solo se aplica en adelante, a las cuentas
  nuevas: no se tocó nada de los ajustes de una cuenta existente).
  Ninguna de las cuatro mencionará jamás Tides+, un precio ni nada promocional:
  en el momento en que una notificación intente venderte algo, habrá dejado de
  ser una de estas cuatro, y esta política tendría que cambiar antes de que
  pudiera publicarse. La redacción del recordatorio diario no cambia nunca según
  lo que hayas escrito o dejado de escribir: siempre abre con *«¿Cómo se siente
  hoy?»* y sigue o bien con una invitación sencilla —*«Un momento tranquilo para
  fijarte, cuando te venga bien.»*— o bien con una línea sobre el cielo de ese
  día. Lo que no hará nunca es comentar tu ausencia. Y si ya has escrito una
  entrada ese día, el recordatorio de ese día se cancela sin ruido en lugar de
  enviarse. Esa es la única forma en que tu escritura afecta a una notificación:
  puede anular una, nunca provocarla. Esto está fijado en la filosofía del
  producto, no es una decisión de política que pudiéramos revertir sin reescribir
  la app.
- **No convertiremos el texto de tu entrada en un juego.** Ni rachas, ni insignias, ni
  barras de progreso, ni niveles, ni clasificaciones, ni comparaciones con otras
  personas usuarias.
- **Tides no tiene funciones sociales, y nada sale de tu cuenta sin que tú lo
  elijas.** No hay perfil público. No hay lista de seguidores, ni lista de
  amigos, y nada de tus entradas —ni nada que pudiera identificar tu cuenta— es
  visible para nadie más que use Tides. Tides sí te deja enviar una cosa hacia fuera, si eliges hacerlo: una
  tarjeta del horóscopo semanal, generada en tu dispositivo y compartida a través
  de la pantalla de compartir de tu propio dispositivo, descrita al completo en
  la **Sección 3.13**. Esa tarjeta no lleva nada de tu propia escritura, ni tu
  nombre, ni tus datos de nacimiento, ni tu ubicación, ni tu ánimo: está
  construida únicamente con el texto del horóscopo que ya puedes ver en la app, y
  no va a ninguna parte salvo que toques compartir y elijas tú un destino. Hay
  un lugar en el que Tides habla de más de una persona, y lo nombramos aquí
  para que la frase de arriba conserve su sentido: la app puede decirte qué
  tiempo hace donde está la gente que usa Tides —*«la mayor parte de Tides está
  bajo un cielo despejado»*, y nada más concreto que eso—. Tu lugar guardado se
  cuenta en esa frase junto con el de todas las demás personas. A nadie se le
  muestra un recuento, ni un lugar, ni un mapa, ni una persona; la frase es
  idéntica para quien la lea, y es la misma tanto si has escrito alguna entrada
  como si no. La **Sección 3.4** describe cómo se construye y cómo quedarte
  fuera. Nada de lo que escribiste forma parte de ella, y **sigue sin haber
  forma de que otra persona usuaria vea lo que escribiste.**
- **No introduciremos publicidad ni emplazamiento de pago en el contenido del
  diario.** Tides tiene un nivel de pago —**Tides+**, una suscripción de
  renovación automática comprada a través de la App Store o de Google Play
  (**Sección 3.11**)—. Ahora mismo está desactivado (**Sección 3.11-bis**), y
  no hay publicidad en ninguno de los dos niveles. Quedaría más limpio decir
  que pagar cambia solo lo que puedes ver y nada de lo que recogemos sobre
  ti, y hasta la versión 1.8 eso es lo que decíamos. No es exacto, y no lo fue
  nunca. La profundidad de Tides+ incluye un registro breve de sobre qué iba
  cada entrada (**Sección 3.7-bis**) y, hasta la versión 1.10, un resumen
  construido a partir de ese registro viajaba con tu lectura del día
  (**Sección 6.4**), así que tener la profundidad sí cambia lo que guardamos,
  y cambió lo que se enviaba a OpenAI. Lo que pagar no ha cambiado nunca es
  **quién recibe tus datos** —ningún anunciante, ningún intermediario,
  ninguna empresa nueva, ningún país nuevo—, y ese es el compromiso que asume
  este punto. Nunca habrá emplazamiento de pago dentro de tus entradas.
- **No te enviaremos correo comercial, y no dejaremos que esta lista crezca en
  silencio.** Hasta la versión 1.9 de esta política, Tides no enviaba ningún
  correo, y ese hecho llevaba dentro una promesa: una dirección en tu cuenta
  era un nombre para ella, no una vía para que nosotros llegáramos a ti. Ahora
  Tides puede llegar a ti, así que la promesa hay que enunciarla en voz alta
  en lugar de heredarla de un accidente de cómo se construyó la app. Hay
  **tres** mensajes que Tides puede enviarte, todos nombrados en la **Sección
  3.1**: un código para confirmar tu dirección, un código para poner una
  contraseña nueva y un aviso de que ya existe una cuenta en tu dirección
  cuando alguien intenta crear una segunda. Todos ellos responden a algo que
  ocurrió en la app segundos antes. No te enviaremos un mensaje de bienvenida,
  ni un boletín, ni un resumen de tus entradas, ni un balance de tu mes, ni un
  aviso sobre una función, ni un precio, ni una oferta, ni una encuesta, ni un
  mensaje calculado según si has escrito últimamente. **El correo no es una
  quinta notificación**: las cuatro del punto anterior son lo único que Tides
  te envía sin que lo pidas, y poner una de ellas en una bandeja de entrada en
  lugar de en una pantalla de bloqueo no la convertiría en otra cosa. Si esta
  lista tuviera que crecer alguna vez, primero cambia este documento y verás
  un aviso en la app antes de que ocurra.
- **No entrenaremos modelos de IA con tus entradas.** La política de la API de
  OpenAI (a la fecha de última actualización de este documento) es que las
  entradas enviadas a la API no se usan para entrenar sus modelos, y nos apoyamos
  en esa política. No facilitaremos tus entradas a ningún tercero para el
  entrenamiento de modelos. Si la política de OpenAI cambia, o bien cambiaremos
  de proveedor o bien actualizaremos este documento y te avisaremos antes de que
  el cambio surta efecto.

- **No te vamos a puntuar.** Las seis preguntas opcionales de la **Sección
  3.2-bis** no producen ningún número sobre ti. No vamos a sumar tus
  respuestas, ni a promediarlas, ni a ponderarlas, ni a compararlas con ningún
  umbral: ni para mostrártelo, ni por dentro. No hay nivel de bienestar, ni
  franja, ni categoría, ni línea de tendencia. El único número que existe es un
  recuento de cuántas de las seis respondiste en lugar de saltártelas, que no
  puede depender de qué opciones elegiste; la **Sección 3.2-bis** lo explica
  entero. No vamos a usar tus respuestas para decidir nada, para condicionar
  nada, para cambiar lo que Tides te ofrece ni para disparar ningún mensaje. No
  vamos a enviarlas a OpenAI ni a ningún otro proveedor de IA, y no vamos a
  ponerlas en una notificación: las cuatro notificaciones nombradas arriba
  siguen siendo las únicas cuatro que Tides puede enviar. No vamos a comparar
  tus respuestas con las de nadie, y ninguna otra persona las verá jamás.
  **Estas preguntas son nuestras, no una adaptación de ningún instrumento
  clínico o de investigación publicado**, y no afirmamos que midan nada.

La palabra «nunca» se usa en esta sección con cuidado. Significa: *no haremos
esto en ninguna versión de Tides sin actualizar antes esta política, pedirte en
la app que aceptes el cambio y darte la oportunidad de eliminar tu cuenta antes
de que el cambio surta efecto para ti* (**Sección 12**).

---

## 5. Cuánto tiempo conservamos tus datos

En resumen: hasta que elimines tu cuenta.

Hay otra forma en que termina tu cuenta, nueva en la versión 1.12. Si eliges
**Ahora no** ante una versión nueva de los Términos de uso y de esta política,
y no la aceptas en 30 días, eliminamos tu cuenta al terminar esos 30 días,
exactamente como si hubieras usado **Eliminar cuenta** (**Sección 2-bis**).
Allí donde esta política dice *«hasta que elimines tu cuenta»*, esa
eliminación también cuenta.

En detalle:

- **Cuenta, entradas del diario, ubicación, instantáneas del tiempo,
  contexto del cielo, lecturas** — se conservan mientras tu cuenta esté
  activa. Se retiran en un plazo de 30 días desde una solicitud de
  eliminación de cuenta. La ventana de 30 días es el máximo operativo; en la práctica la supresión se ejecuta de inmediato en la base de datos.
- **Una grabación hecha con Hablar (Sección 3.2-quinquies)** — Tides no la
  almacena ni la registra en sus servidores. Nuestro servidor la tiene solo en
  memoria mientras se escribe; cualquier archivo temporal se borra al instante.
  La app intenta borrarla en tu teléfono tras completar la transcripción,
  cancelar, salir de la pantalla o producirse un fallo definitivo, y tras un
  fallo que permite reintentar la conserva para un intento más; si el borrado
  falla o la app se cierra antes, el archivo puede permanecer en el
  almacenamiento privado de la app hasta que se elimine. La tabla de
  conservación publicada por OpenAI indica que el servicio de transcripción no
  conserva contenido para supervisar abusos ni como estado de la aplicación
  (**Sección 6.4**). Las palabras devueltas permanecen en la memoria de nuestro
  servidor hasta diez minutos desde el inicio de la petición. Se conservan como
  entrada solo si la guardas.
- **El recuento diario de voz (Sección 3.2-quinquies)** — un número de segundos asociado a tu cuenta y a una fecha, la hora del último cambio de esa fila y, mientras se escribe una grabación, la hora a la que nuestro servidor la aceptó; se borra a los dos días de esa fecha como máximo, o con tu cuenta si eso ocurre antes. Un registro breve de cada grabación que nuestro servidor acepta enviar a OpenAI, sin tu identificador de cuenta (día, segundos reservados, hora de aceptación y, cuando termina el recuento, hora de fin), se borra por la misma regla de los dos días, pero no con tu cuenta.
- **El registro de memoria que se guarda de cada entrada (Sección
  3.7-bis)** — se conserva lo que dure la entrada de la que salió. Está
  ligado a esa entrada y no a ninguna suscripción: el registro se elimina
  cuando se elimina la entrada, y todos se van cuando eliminas tu cuenta. **Perder la profundidad
  de Tides+ no eliminaría los registros ya escritos**: solo detendría la
  escritura de registros nuevos. Si quieres que desaparezcan los que existen
  sin cerrar tu cuenta, escribe a `hello@example.com` y los eliminamos;
  en la app no hay ningún botón para esto. Las una o dos filas de control que
  anotan que se puso en cola una pasada sobre tus entradas anteriores
  (**Sección 3.7-bis**) no contienen nada de tu contenido y se eliminan con
  tu cuenta.
- **Etiquetas, elecciones sobre hilos y respuestas (Sección 3.7-quater)** — se
  conservan lo que dure la entrada a la que pertenecen, y se eliminan con ella y
  con tu cuenta. Una etiqueta retirada conserva su registro, marcado como
  retirado, mientras dure la entrada. Un nombre permanece en la lista de tu
  cuenta hasta que elimines tu cuenta o nos pidas quitarlo. Un hilo mantenido
  deja de mostrarse en Hoy pasados catorce días; eso no elimina su registro. Las
  respuestas se guardan con la entrada. Si quieres que desaparezcan sin cerrar
  tu cuenta, escribe a `hello@example.com` y las eliminamos; en la app no
  hay ningún botón para esto. Desactivar **Lecturas con IA** no elimina nada
  de esto.
- **Lo que Tides ha ido notando (Sección 3.7-ter)** — una conclusión se
  conserva mientras se mantenga; una que se ha cerrado se elimina cuando han
  pasado 180 días desde que se cerró; una que dejaste a un lado se queda en
  *Lo que has dejado a un lado* hasta que la recuperes; tus respuestas se
  conservan mientras se conserve la conclusión a la que responden; y la nota
  de qué frase se te mostró en **Ecos** se elimina a los 180 días. Esas
  eliminaciones de 180 días se ejecutan la siguiente vez que Tides actualiza
  o carga lo que ha notado para ti. **Desactivar la función lo borra todo al
  instante**, y también eliminar tu cuenta. El registro de cuándo la
  activaste y desactivaste, y la fecha en que Tides te mostró su
  presentación, se conservan con tu cuenta y se eliminan con ella.
- **El registro de los Términos de uso y de esta política que aceptaste
  (Sección 2-bis)** — la versión, cuándo la aceptaste y, si la hubo, la
  fecha en que elegiste **Ahora no**. Se conserva mientras exista tu cuenta,
  y se elimina con ella.
- **Datos de nacimiento, la carta natal derivada de ellos y el texto de
  la historia natal generado a partir de esa carta** — se conservan
  mientras tu cuenta esté activa, salvo que los elimines tú antes.
  **Ajustes → Datos de nacimiento → Eliminar datos de nacimiento** los borra los tres de inmediato (**Sección 3.3**). Desactivar el
  interruptor **Astrología** no elimina ninguno de ellos: solo hace que
  la app deje de leerlos; consulta la **Sección 3.3** para esa
  distinción. En cualquier caso, nada de esto sobrevive a la eliminación
  de la cuenta.
- **Ajustes de notificación** — se guardan solo en tu dispositivo, nunca en
  nuestro servidor (**Sección 3.9**). Duran hasta que los cambies, o hasta que cierres sesión o elimines tu cuenta desde la app, lo que los borra en ese teléfono (**Sección 3.9**). Una petición a nosotros no puede alcanzarlos, porque nunca los tuvimos.
- **Unas pocas cosas pequeñas en tu dispositivo, nunca en nuestro servidor** —
  la lista corta de como mucho ocho nombres de lugar recientes descrita en la
  **Sección 3.4**; la copia que el widget guarda del ánimo de hoy y del texto de
  la luna de los próximos días, descrita en la **Sección 3.2**; palabras sin
  guardar de una entrada, conservadas en tu teléfono de las cuatro maneras que
  describe la **Sección 3.2** y borradas cuando las guardas o las borras, cierras
  sesión o eliminas tu cuenta desde la app o, en las dos últimas maneras,
  mantenidas hasta que lo hagas; las palabras sin guardar de un sueño en conflicto, en un
  almacén aparte con las mismas condiciones (**Sección 3.2**); y, si iniciaste sesión con Apple, tu identificador de Apple y
  (brevemente) el nombre que Apple dio una sola vez, ambos descritos en la
  **Sección 3.1**. La lista de lugares se
  va reemplazando conforme te mueves; todas ellas se borran cuando cierras
  sesión, y todas desaparecen cuando desinstalas Tides. Igual que con tus ajustes
  de notificación, una eliminación que nos pides a nosotros no llega hasta ellas, porque nunca las
  tuvimos; eliminar tu cuenta desde la app en ese teléfono las borra allí, junto con el resto de la sesión local. Marcas de una sola palabra en el almacenamiento seguro —que indican que se mostraron la tarjeta de astrología de Ecos y la introducción a los sueños, y las tres que pertenecen a la invitación a las notificaciones (que podía ofrecerse, que se mostró, que se tomó una decisión en ella; **Sección 3.9**)— son la excepción al borrado al cerrar sesión: cerrar sesión no las elimina. Desinstalar Tides en Android normalmente sí; en iPhone, las marcas, guardadas en el Llavero, pueden sobrevivir a una reinstalación.
- **Tus respuestas a las preguntas opcionales (Sección 3.2-bis)** — se
  conservan mientras tu cuenta esté activa. Eliminar tu cuenta las retira junto con todo lo demás. Si quieres que se vayan por su cuenta, escríbenos
  (**Sección 8**) y las eliminamos: tu consentimiento era la única razón por la
  que podíamos tenerlas, así que no te pedimos ninguna razón y no las ocultamos
  en lugar de eliminarlas.
- **El registro de tu decisión sobre las preguntas opcionales (Sección
  3.2-bis)** — tres campos en tu cuenta: cuál de las dos respuestas diste,
  cuándo, y qué versión del texto del permiso viste. Se conservan mientras
  exista tu cuenta, porque son lo que impide que el ofrecimiento vuelva a
  hacerte; eliminar tu cuenta los retira junto con todo lo demás. Se apoyan en un interés
  legítimo y no en tu consentimiento, así que además puedes oponerte a ellos
  por separado (**Secciones 3.2-bis y 7**).
- **Sesiones de autenticación** — se conservan hasta que cierres sesión, hasta
  que la sesión caduque o hasta que elimines tu cuenta (lo que ocurra primero).
- **Tu contraseña y lo que confirma tu dirección** — el hash de scrypt de tu
  contraseña y las dos fechas que van a su lado (**Sección 3.1**) se conservan
  mientras exista tu cuenta y se van con ella. Hay dos formas de que
  terminen antes: poner una contraseña nueva sustituye el hash, y del anterior
  no se conserva nada; y un registro **pendiente y sin confirmar** en una
  dirección que después toma un inicio de sesión de Google o de Apple se
  descarta en ese momento, de modo que la contraseña que estaba esperando en
  él no llega a ser nada (**Sección 3.1**).
- **Los códigos que confirman una dirección o restablecen una contraseña** —
  minutos, no meses. Un código usado se destruye al usarse, uno nuevo destruye
  el anterior, y uno sin usar deja de funcionar en cuestión de minutos y se
  elimina en el plazo de un día desde entonces. La **Sección 3.8-bis** expone
  la regla entera.
- **Una dirección que se escribió en la pantalla de registro y nunca se
  confirmó** — y este es un límite que preferimos revelar antes que redondear.
  Crear una cuenta con una dirección de correo escribe la fila de la cuenta
  antes de que el código se confirme, así que la dirección está en nuestra base
  de datos desde el momento en que se teclea. **Todavía no tenemos una purga
  automática de esas filas sin confirmar**, lo que significa que una dirección
  escrita y abandonada —por ti, o por alguien escribiendo una dirección que no
  era suya— se conserva hasta que la eliminemos nosotros. Nunca se le envía
  nada más allá del único código de confirmación, no se construye nada sobre
  ella y no existe ningún diario debajo. Si hay una dirección tuya ahí y
  quieres que desaparezca, escribe a `hello@example.com` y la
  eliminaremos; y estamos construyendo la purga, momento en el que este punto
  indicará un plazo en lugar de una petición.
- **El token de revocación de Apple, si iniciaste sesión con Apple** — se
  conserva mientras exista tu cuenta, porque ese es el único momento en que puede
  obtenerse y el único momento en que se necesitará (**Sección 3.1**). Su
  conservación tiene una forma que ninguna de las demás tiene: al eliminar la
  cuenta se *usa* una vez, para decirle a Apple que revoque la autorización de
  Tides, y después se destruye con la fila en la misma operación. Si esa llamada
  a Apple falla, la supresión se completa igualmente y el token se destruye
  igualmente, de modo que la llamada no puede reintentarse después, y el fallo
  queda registrado en el log de nuestro servidor contra el identificador de tu
  cuenta.
- **Registros de suscripción (Tides+)** — la marca del derecho de acceso, el
  registro de eventos de suscripción y el registro de vistas previas (**Sección
  3.11**) se conservan mientras tu cuenta esté activa y se retiran con la cuenta. La tienda en la que compraste —Apple o
  Google— conserva su propio registro de tus compras con independencia de Tides,
  conforme a sus propias políticas; RevenueCat conserva su copia del historial de
  compras conforme a la suya (**Sección 6.6**).
- **El cielo compartido (Sección 3.4)** — no se conserva nada. La única frase
  que nuestro servidor calcula sobre el cielo que hay sobre Tides vive en la
  memoria de trabajo del servidor durante treinta minutos como mucho y después
  se recalcula o se descarta; no hay histórico de ella ni registro de cuál fue
  en ningún día pasado, y no se escribe nunca en la base de datos. Lo único que
  se guarda es la marca que deja constancia de que pediste quedar fuera del
  recuento: existe solo si la pediste, y se elimina con tu cuenta.
- **La ilustración semanal del cielo (Sección 3.6-bis)** — una imagen por semana, con su descripción, guardada con la fecha de la semana y no con ninguna cuenta. Eliminar tu cuenta no la borra, porque no contiene nada sobre ti. No hemos fijado un plazo tras el cual se borren.
- **Informes de fallos y mediciones de rendimiento (Sentry)** — se conservan
  durante el plazo por defecto de Sentry en el plan gratuito en el que estamos,
  actualmente 90 días, y después rotan automáticamente. Ninguno de los dos tipos
  contiene identificadores de cuenta, así que no quedan ligados a ti a
  posteriori.


---

## 6. Quién más trata tus datos (subencargados del tratamiento)

Esta sección nombra a todos los que están fuera de Tides y reciben tus datos, y
dice de cada uno qué hace con ellos.

La mayoría son **subencargados del tratamiento** en sentido estricto: partes que
tratan tus datos por cuenta nuestra, siguiendo nuestras instrucciones, solo para
la finalidad indicada y solo en la medida en que esa finalidad lo exija.
**Railway (6.2)**, **Sentry (6.3)**, **OpenAI (6.4)**, **RevenueCat (6.6)** y
**Resend (6.6-bis)** son esos.

Cuatro entradas no son subencargados del tratamiento, y esta sección las
mantiene de todos modos, porque quien busca *quién recibe mis datos* mira aquí y
no en una nota al pie:

- **Los dos proveedores de inicio de sesión, 6.1 y 6.1-bis.** Google y Apple te
  autentican bajo la relación que cada uno ya tiene contigo. No les damos
  instrucciones, no podemos decirle a ninguno qué hacer con el hecho de que hayas
  iniciado sesión, y no tenemos con ninguno un contrato de encargo del
  tratamiento para ello. En la mejor lectura, actúan como **responsables del
  tratamiento por derecho propio** en el paso de autenticación, y como
  **destinatarios** del hecho de que lo hayas usado para llegar a Tides. Nosotros
  somos el responsable del tratamiento de todo lo que almacenamos después
  (**Sección 3.1**).
- **Open-Meteo, 6.5**, que usamos sin cuenta, sin clave y sin contrato de
  ninguna clase.
- **Los dos destinatarios de la geocodificación, 6.7**, donde la petición la hace
  el propio sistema operativo de tu teléfono y no nosotros.

**Una corrección, hecha abiertamente.** Versiones anteriores de esta política
llamaban a Iniciar sesión con Google un subencargado del tratamiento. Esa era la
palabra más cómoda y la menos exacta: afirmaba una relación contractual que no
tenemos, que es precisamente la razón por la que la **Sección 6.7** ya rechaza
esa misma palabra para la geocodificación. Añadir a Apple como segundo proveedor
de inicio de sesión hizo imposible dejar la incoherencia en pie —dos relaciones
idénticas no pueden llevar etiquetas distintas en subsecciones contiguas—, así
que hemos corregido la descripción en lugar de repetirla. **Nada de lo que
recibe Google ha cambiado.** Solo el nombre que le damos a la relación, y es el
nombre que menos se atribuye en tu favor.

### 6.1 Google LLC (Iniciar sesión con Google)

- **Función.** Te autentica, en Android y en iPhone. Recibimos tu correo, tu
  nombre y un identificador de cuenta de Google cuando inicias sesión. No
  recibimos tu contraseña de Google, y no recibimos nada más de tu cuenta de
  Google.
- **Qué es Google en este paso.** Un **destinatario**, y un responsable del
  tratamiento por derecho propio de la autenticación que realiza — no un
  subencargado nuestro, por los motivos expuestos al principio de esta sección.
- **Lugar del tratamiento.** Estados Unidos.
- **Mecanismo de transferencia.** Google LLC está certificada bajo el **Marco de
  Privacidad de Datos UE-EE. UU.** desde 2023. Esa decisión de adecuación es la
  base por la que los datos personales de la UE llegan aquí a Google, y cumple
  esa función tanto si a Google se la califica de encargado del tratamiento como
  de responsable del tratamiento por derecho propio.
- **Su política de privacidad.** [policies.google.com/privacy](https://policies.google.com/privacy)

### 6.1-bis Apple Inc. (Iniciar sesión con Apple)

- **Función.** Te autentica en iPhone, si eliges Apple en lugar de Google. La
  autenticación en sí ocurre entre tú y Apple, en tu dispositivo; Apple entrega
  después a la app un token firmado, que nuestro servidor comprueba. Recibimos un
  identificador de cuenta de Apple, una dirección de correo (la tuya, o una
  dirección de reenvío privado si elegiste **Hide My Email**) y tu nombre solo en
  la primera autorización. La **Sección 3.1** expone cada uno de estos elementos
  al completo, junto con el token de revocación que guardamos y por qué.
- **Qué enviamos a Apple, y cuándo.** Tres cosas, todas desde nuestro servidor, y
  nada en absoluto de tu diario. En cada inicio de sesión recuperamos las **claves
  públicas de firma de Apple** para comprobar la firma del token; esa petición no
  lleva nada sobre ti. En tu primer inicio de sesión enviamos de vuelta a Apple el
  **código de autorización** de un solo uso, para canjearlo por el token de
  revocación. Cuando eliminas tu cuenta enviamos de vuelta a Apple ese **token de
  revocación**, para poner fin a la autorización de Tides. Los dos últimos
  identifican, ante Apple, una cuenta de Apple que Apple ya conoce. Tus entradas,
  tu ánimo, tus datos de nacimiento y tu ubicación no se envían nunca a Apple por
  nuestra parte, en ninguna de las tres.
- **Qué es Apple en este paso.** Un **destinatario**, y un responsable del
  tratamiento por derecho propio de la autenticación que realiza — no un
  subencargado nuestro. No tenemos con Apple ningún contrato de encargo del
  tratamiento que cubra Iniciar sesión con Apple; las condiciones que rigen
  nuestra relación con Apple son aquellas bajo las que se distribuye Tides, y no
  designan a Apple como encargado del tratamiento nuestro. No podemos dar
  instrucciones a Apple sobre estos datos, ni auditarlos, ni exigir su supresión.
  Lo que sí podemos hacer es decirte que ocurre, y qué contiene.
- **Lugar del tratamiento.** Estados Unidos (Apple Inc.). Apple opera además
  infraestructura dentro de la UE; cuál de ella responde a una petición
  determinada no es algo que podamos ver.
- **Mecanismo de transferencia.** **No podemos ofrecer ninguno, y no daremos a
  entender lo contrario.** No tenemos Cláusulas Contractuales Tipo con Apple para
  el inicio de sesión, y no hemos confirmado de forma independiente si Apple Inc.
  es participante certificada en el Marco de Privacidad de Datos UE-EE. UU., así
  que no afirmamos aquí ningún marco, exactamente igual que no afirmamos ninguno
  para Apple en la **Sección 6.7**. La **Sección 11** expone la situación y qué
  puedes hacer al respecto.
- **Su política de privacidad.** [apple.com/legal/privacy](https://www.apple.com/legal/privacy)

### 6.2 Railway Corp (alojamiento del servidor y de la base de datos)

- **Función.** Aloja el servidor de la API en Fastify y la base de datos
  Postgres que almacena tu cuenta, tus entradas y todo lo demás enumerado en la
  **Sección 3**.
- **Lugar del tratamiento.** Estados Unidos (`us-west2`, California), según el manifiesto actual de producción.
- **Mecanismo de transferencia.** Es una transferencia fuera del EEE. Seguimos verificando qué garantía contractual se aplica al despliegue de Railway y no afirmamos haber suscrito Cláusulas Contractuales Tipo ni contar con un mecanismo del artículo 33 de la LGPD sin pruebas. El cifrado en tránsito y en reposo y el acceso limitado reducen la exposición, pero no sustituyen una garantía de transferencia.
- **Su política de privacidad.** [railway.com/legal/privacy](https://railway.com/legal/privacy)

### 6.3 Functional Software, Inc. («Sentry»)

- **Función.** Dos cosas, ambas anónimas: informes de fallos y de errores, y
  medición muestreada del rendimiento (cuánto tardan las peticiones de la app,
  conservando aproximadamente una medición de cada cinco). Consulta la **Sección
  3.10** para saber exactamente qué lleva cada una —incluidas las URL de las
  peticiones en el rastro de breadcrumbs de un informe de fallo— y qué no lleva
  ninguna. No se envía a Sentry ningún identificador de usuario, ninguna
  dirección IP, ningún cuerpo de petición o de respuesta, ni nada de lo que
  escribiste.
- **Lugar del tratamiento.** Unión Europea (Fráncfort). El DSN apunta a
  `o*.ingest.de.sentry.io`.
- **Mecanismo de transferencia.** No se requiere ninguno: el tratamiento se
  queda en la UE.
- **Su política de privacidad.** [sentry.io/privacy](https://sentry.io/privacy)

### 6.4 OpenAI API

- **Función.** Los modelos de lenguaje de OpenAI escriben tu lectura del día y tu carta semanal, extraen el registro breve y las etiquetas de cada entrada y contestan a tus respuestas debajo de la lectura. La lectura del día puede ofrecer una interpretación tentativa de una relación o una duda en tus propias palabras, de hoy o de días anteriores; tú decides si encaja. Otras llamadas comprueban las contestaciones propuestas con tus propias palabras. OpenAI también realiza la comprobación de seguridad descrita en la **Sección 6.4-bis**. Cuando decides decir una entrada en voz alta, su servicio de voz a texto escribe la grabación (**Sección 3.2-quinquies**). En Android, sus modelos de lenguaje escriben tu horóscopo semanal y tu historia natal. Su servicio de imágenes crea una ilustración semanal del cielo nocturno, compartida y basada solo en el cielo, sin datos personales; la app de Android la muestra (**Sección 3.6-bis**). Podemos cambiar el modelo de OpenAI que realiza cada tarea bajo las mismas condiciones de API, con los datos, las finalidades y las garantías descritos aquí. Los cambios de proveedor, de datos enviados o de finalidades requieren actualizar la información y mostrar el aviso descrito en la **Sección 12**. Son varias
  llamadas distintas y no envían lo mismo,
  así que las enumeramos una a una en lugar de resumirlas en una sola frase.
  En todas ellas no añadimos, como campos propios, cinco cosas: tu
  **nombre**, tu **correo**, tu **identificador de cuenta de Google o de
  Apple**, tus **coordenadas de ubicación** y tu **fecha, hora y lugar de
  nacimiento**. Sí cruzan valores *derivados* de tu ubicación y de tus datos
  de nacimiento —una temperatura, cuánto antes o después del atardecer
  escribiste, el nombre de un signo, un tema de casa—, pero las coordenadas y
  los datos de nacimiento en sí no se envían como tales. Lo que escribes tú, o lo
  que repita de tus escritos anteriores un pasaje o una lectura que nosotros
  aportamos, puede contener igualmente un nombre, una dirección, un lugar o
  cualquier otro dato, y va a OpenAI tal cual.

  - **Tu lectura del día.** El día de la semana y la hora local en que
    escribiste, y cuánto antes o después del amanecer o del atardecer fue; la
    palabra de ánimo que escogiste, entre comillas, y con cuánta fuerza se
    aplicaba, en expresión y en número (`felt a lot (4 of 5)`); y lo que
    escribiste, literal. Cuando lo tenemos, añadimos el tiempo que se midió a tu
    alrededor, en palabras y no en cifras —qué hacía el cielo, la temperatura y,
    cuando difiere, la sensación térmica, el viento cuando era fuerte, si la
    presión subía o bajaba respecto a tu entrada anterior— y la fase de la luna,
    **sin nombre de ciudad y sin coordenadas**. Añadimos una palabra sobre
    cuánto escribiste (poco, medio o mucho), que nuestro servidor calcula por su
    extensión. Y, **cuando una entrada tuya de los sesenta días anteriores comparte
    un tema con la de hoy, hasta dos pasajes breves de entradas anteriores**:
    cada uno formado por hasta cuatro frases de la entrada, unos cuatrocientos
    caracteres en total, palabra por palabra; una frase larga puede quedar fuera,
    así que las frases elegidas no tienen por qué ser seguidas. Cada pasaje se
    marca solo con una letra y un *cuándo* aproximado en palabras (*hace unas dos
    semanas*), nunca con una fecha. Nuestro servidor elige y ordena los pasajes candidatos usando las palabras clave y las etiquetas de hilo abierto de tus registros (**Sección 3.7-bis**), y la identidad y las palabras de las etiquetas de temas, personas y lugares de tus entradas (**Sección 3.7-quater**), comparadas con las de hoy. Esto no establece que dos entradas traten del mismo asunto; eso se lo pedimos al modelo. Nunca se elige una
    entrada que la comprobación de seguridad marcó. Un pasaje se toma del texto de la entrada tal como está ahora; no se comprueba el ajuste de IA vigente cuando la escribiste o editaste, así que pueden ofrecerse palabras escritas o editadas con las lecturas con IA desactivadas. La llamada lleva también
    instrucciones fijas que indican el idioma en que se escribe la lectura, tomado
    del idioma que tienes en Ajustes, y, cuando procede, instrucciones que corresponden al estilo
    de lectura que elegiste en **Ajustes → Lectura**. La
    lectura puede citarte de vuelta una frase de ellos, y Tides entonces la
    muestra exactamente como la escribiste, de tu propia entrada (**Sección
    3.7**). Si empezaste esta entrada desde un hilo que habías mantenido
    (**Sección 3.7-quater**), la etiqueta de ese hilo, de dos a seis palabras,
    también va, con una indicación aproximada de cuándo lo mantuviste. Puede ofrecerse un pasaje de la entrada de origen de ese hilo aunque tenga más de sesenta días. También van hasta seis nombres de etiquetas de temas, personas y lugares sacadas de la entrada de hoy; sus identificadores técnicos no van. Y para que la lectura no abra, titule ni pregunte como lo
    hicieron las últimas, **van los títulos, las primeras palabras y las
    preguntas de hasta tus seis lecturas más recientes de los treinta días
    anteriores**: texto que escribimos para ti y que puede repetir palabras tuyas.
    Hasta la versión 1.14 la lectura llevaba en cambio una línea de comparación
    con tu entrada anterior (cuántos días hace, cuánto más cálido o más frío, si
    el cielo cambió, cuánto antes o después se puso el sol) y los hechos de tus
    propias entradas anteriores descritos más abajo en *Junto a tu entrada*; ya no
    los lleva. La línea corta de contexto del cielo sacada de tu carta y de los
    tránsitos del día —un área de la vida, una cualidad de signo, un tono de fase
    lunar— iba aquí en versiones anteriores cuando la astrología estaba activada,
    y no va con una lectura escrita. Hasta la versión 1.10 iba la fecha de la
    entrada, el tiempo iba en cifras y con un código numérico, y la intensidad
    iba como un adjetivo de ánimo (`heavy (4)`); la **Sección 12** lo dice.
  - **Tu lectura del día cuando dejas el texto vacío.** La palabra de
    ánimo y con cuánta fuerza se aplicaba, el día de la semana, la hora
    local y su distancia al amanecer o al atardecer, el tiempo en esas
    mismas palabras, la fase de la luna y las mismas palabras de contexto
    del cielo cuando las hay. No se envía ningún texto de entrada, porque no lo hay. Desde la versión 1.14 van también los títulos de hasta tus seis lecturas
    más recientes de esta clase (las escritas sin palabras), para que la nueva no
    los repita. Por este camino no van ni una comparación con tu entrada
    anterior ni hechos o pasajes de tus entradas anteriores.
  - **Tu carta semanal (Android y iPhone).** Las fechas de lunes a domingo, cuántos de los
    siete días tienen entrada y, después, cada una de esas entradas: su
    fecha, su intensidad, su palabra de ánimo, **el texto de la entrada, tal como lo escribiste pero acortado con puntos suspensivos donde haga falta para caber en un límite compartido de 3.500 caracteres para la semana**, sus cifras de tiempo y su línea de contexto del cielo. Una
    semana de lo que escribiste va en una sola llamada. Se escribe para toda cuenta que tenga las lecturas con IA activadas, en cualquiera de los dos teléfonos, y a partir de las entradas de la semana que ya tienen una lectura del día. Una entrada que editas con las lecturas con IA desactivadas conserva su lectura, así que una carta semanal posterior puede incluir palabras editadas mientras estaban desactivadas. Donde la astrología está activada en la cuenta (solo se puede configurar en Android), la línea de contexto del cielo lleva palabras astrológicas derivadas, y iPhone entonces no muestra esa carta; la llamada se hace igualmente. Hasta la versión 1.14 este punto decía solo Android, lo que describía dónde se mostraba la carta, no dónde se escribía; la **Sección 12** lo dice.
  - **Junto a tu entrada — hechos sacados de tus propias entradas anteriores
    (lecturas escritas antes de la versión 1.14).** Desde la versión 1.14 una
    lectura del día ya no lleva esta línea y los hechos no se calculan para las
    lecturas nuevas; el resto de este punto describe lo que iba con las lecturas
    escritas antes y lo que se conserva de ellas. Como mucho tres, cada uno un hecho sencillo calculado en
    nuestro servidor con entradas que ya habías guardado, enviados en una
    sola línea: cuándo elegiste por última vez la misma palabra de ánimo,
    en días, y si aquello fue también una tarde o también un día de lluvia;
    si tus últimas tres entradas se sintieron con más o con menos fuerza que
    esta; y un asunto que ha aparecido en tres o más entradas este mes,
    nombrado con la palabra clave breve, en inglés, que guarda el registro
    que describe la **Sección 3.7-bis**, y solo cuando esa misma palabra
    aparece en lo que escribiste hoy y en esas entradas. La línea se construye de nuevo cada vez con tus sesenta
    días anteriores. No guardamos la línea tal como se envió, pero **los
    hechos que contiene sí se guardan** con la lectura para la que se
    escribieron, como parte del contexto que se conserva con ella
    (**Sección 3.7**) —también cuando no se pudo contactar con el modelo y
    tu lectura salió de nuestra reserva enlatada—, y están en tu
    exportación. Se conservan mientras se conserve esa lectura: hasta que
    elimines tu cuenta o hasta que nos pidas que eliminemos la entrada
    (**Sección 8**). Hasta la versión 1.11.1 este párrafo decía que la línea
    no se guardaba, lo que dejaba fuera los hechos que contiene, y la
    **Sección 12** lo cuenta. Nunca cuenta nada en tu contra: ninguna
    racha, ninguna serie de días, ningún recuento de los días en que no
    escribiste y ninguna línea que diga que no lo has hecho. Hasta la
    versión 1.10 aquí iba un resumen: si tu semana se leía más pesada, más ligera
    o pareja; hasta tres asuntos recurrentes en palabras clave cortas en
    inglés; y como mucho dos cosas sin cerrar con tus palabras. **Ya no
    va.** El registro con el que se construía se sigue guardando, por las
    razones de la **Sección 3.7-bis**.
  - **La nota que se convierte en el registro de memoria, y las etiquetas —
    toda cuenta con las lecturas con IA activadas (Sección 3.11-bis).** Para
    producir el registro que describe la **Sección 3.7-bis** y las etiquetas que
    describe la **Sección 3.7-quater**, la palabra de ánimo de una entrada, con
    cuánta fuerza se aplicaba y el texto de la entrada, literales, se envían a OpenAI en
    **una llamada propia**, separada de la que escribe tu lectura del día, y
    vuelven convertidas en una nota estructurada pequeña que no se te muestra tal
    cual; las **Secciones 3.7-bis y 3.7-quater** describen qué guardamos de lo que
    vuelve. Esa llamada recibe además el idioma de tu cuenta, cuando es uno que
    admitimos. Tras una lectura con IA lograda para una entrada **sin texto**,
    una llamada del mismo tipo puede producir la señal de ánimo de esa entrada;
    recibe la palabra de ánimo que elegiste, con cuánta fuerza se aplicaba, el
    idioma de la cuenta y la indicación de que no se escribió ningún texto; esa llamada no lleva ni la línea de nombres ni la petición de etiquetas que se describen a continuación. Para una entrada con texto, desde la versión 1.14 la llamada lleva también **una línea de
    nombres**: como máximo los cuarenta nombres de personas y lugares que usaste más
    recientemente en entradas anteriores, en la forma en que los escribiste
    (*Marta; mi hermana; la oficina*), para que la misma persona o el mismo lugar
    se reconozcan con el mismo nombre. La línea contiene solo nombres con al
    menos una mención que no has quitado, cuyas palabras siguen en tu entrada, en
    una entrada que la comprobación de seguridad no marcó; un nombre que supera
    los cuarenta más recientes también queda fuera. La llamada pide las etiquetas con sus
    fragmentos palabra por palabra, hasta tres temas, cuatro personas y tres
    lugares. Se ejecuta **una vez por cada entrada nueva con texto**, en toda
    cuenta con las lecturas con IA activadas, sea cual sea la versión de la app
    que escribió la entrada. También se ejecuta una vez en bloque, con hasta 40
    entradas de tus 60 días anteriores, pero solo en dos momentos: cuando una
    cuenta se suscribe a Tides+, y una vez cuando se crea una cuenta nueva, donde
    el bloque no encuentra nada porque todavía no se ha escrito nada. **Ninguna
    cuenta que ya existiera el 6 de septiembre de 2026 ha tenido un bloque sobre
    su archivo, y mientras Tides+ esté desactivado ninguna puede tenerlo** — con
    una excepción: **una única pasada, una vez, poco después de publicarse la
    versión 1.14, sobre las entradas con texto de los noventa días anteriores que
    ya tienen un registro, de las cuentas que escribieron en los cinco días anteriores a la ejecución** (**Sección 3.7-bis**). Hasta la versión 1.8 este punto
    decía que el bloque se ejecutaba también «cuando inicias sesión y ese bloque
    aún no se ha hecho», que decía más de lo que ocurre; la **Sección 12** lo
    dice.
  - **La contestación a una respuesta tuya (versión 1.14).** Solo la primera de
    las hasta dos respuestas de una entrada recibe una contestación generada por
    OpenAI. Lo que va: **tu entrada, literal; la lectura que se te mostró en ella
    (sus párrafos y su pregunta, si la tenía); tu respuesta, literal;** y el
    idioma en que se escribió la entrada, con instrucciones fijas y tres ejemplos
    que son nuestros. Ninguna palabra de ánimo, ningún tiempo meteorológico,
    ninguna entrada anterior, ninguna etiqueta y ningún campo con tu nombre; lo
    que escribiste en la entrada, en la lectura o en la respuesta va tal cual. Lo
    que vuelve son una o dos frases breves que devuelven lo que dijiste, sin
    ninguna pregunta. La segunda respuesta la contesta una línea fija, igual para
    todos en cada idioma, y no se pide a ningún modelo que escriba esa
    contestación; pero **las dos respuestas van a la comprobación de seguridad de
    OpenAI** (**Sección 6.4-bis**), y la comprobación de seguridad es lo único
    para lo que se envía la segunda. Solo se ofrece mientras las lecturas con
    IA estén activadas y solo en una entrada que la comprobación no marcó. Si no
    se puede contactar con OpenAI, o se están contestando demasiadas respuestas a
    la vez, la primera contestación es también la línea fija. Una respuesta no se usa para hacer un registro ni una etiqueta y de ella no se aprende nada. **Antes de mostrar la primera contestación, otra llamada a OpenAI la comprueba con tus propias palabras.** Recibe tu entrada, tu respuesta, la contestación y el idioma, y la pregunta de la lectura si tenía una, con instrucciones fijas y ejemplos nuestros —nada más de la lectura, ni palabra de ánimo, ni tiempo meteorológico, ni entradas anteriores, ni etiquetas—. Una contestación que la comprobación no ve respaldada se escribe de nuevo, una vez, de modo que una contestación puede suponer hasta dos llamadas de escritura y hasta dos de comprobación. Si la comprobación no puede completarse, deciden nuestras propias comprobaciones por reglas, y si ninguna contestación las supera se usa la línea fija. Nada de la llamada de comprobación se conserva con tu entrada.

  - **Tu horóscopo semanal y tu historia natal (solo Android).** Nombres de signos, de
    planetas y de ángulos, nombres de aspectos y orbes, calculados a partir
    de tu carta y del cielo de la semana. Ninguna entrada, ninguna palabra de ánimo, ningún texto de entrada —y tampoco tu fecha, hora o lugar de
    nacimiento, solo las posiciones del cielo deducidas de ellos.
  - **La ilustración semanal del cielo (Android; sin datos personales tuyos).** Una vez a la semana, una descripción escrita hecha con la fecha y las posiciones del cielo, con dos ilustraciones fijas nuestras como referencia de estilo, va al servicio de imágenes de OpenAI; la imagen terminada va después, sola, a un modelo de OpenAI que la comprueba. Ninguna de las dos llamadas lleva nada de ninguna cuenta, y se hacen tengas o no activadas las lecturas con IA, porque nada sobre ti entra en ellas. La **Sección 3.6-bis** lo explica.
  - **Una entrada dicha en voz alta (versión 1.16).** Solo cuando pulsas Hablar, con las lecturas con IA activadas: **la grabación que acabas de hacer** (un archivo de audio de hasta cinco minutos, en formato m4a) y una pista del idioma que usas (inglés, español o portugués). Nada más: ni nombre, ni correo electrónico, ni identificador de cuenta, ni coordenadas, ni datos de nacimiento, ni texto. Lo que vuelve son las palabras. El modelo es hoy `gpt-transcribe` de OpenAI, y podemos cambiarlo bajo las condiciones del principio de esta sección. **Si escribes en lugar de hablar, nada de esto ocurre y el hecho de hablar no envía nada a OpenAI.** Cuando guardas la entrada, las palabras son una entrada corriente y se tratan como cualquier texto que teclees: se les aplican las llamadas anteriores si las lecturas con IA están activadas. La **Sección 3.2-quinquies** indica cuánto tiempo conserva cada parte la grabación.
  - **La comprobación de seguridad.** El texto de tu entrada, o una respuesta tuya debajo
    de una lectura, y nada más. Véase la **Sección 6.4-bis**.

  Hasta la versión 1.5.1, este punto decía que el texto de la entrada era lo
  único que enviamos, y nombraba tu palabra de ánimo, tu intensidad y tu
  contexto del cielo entre las cosas que no enviamos. Era falso, y la
  **Sección 12** dice desde cuándo.
- **Lugar del tratamiento.** Estados Unidos.
- **Mecanismo de transferencia.** El Acuerdo de Servicios público de OpenAI incorpora su anexo de tratamiento de datos, incluidas las Cláusulas Contractuales Tipo de la UE para transferencias restringidas. El DPA público señala a OpenAI Ireland Ltd. como parte contratante de clientes del EEE; estas peticiones de API pueden tratarse en Estados Unidos. No hemos verificado en los registros de esta versión una evaluación de impacto de la transferencia terminada y no afirmamos que exista. Limitamos los campos enviados y ciframos la transmisión, pero un texto libre puede identificar a quien lo escribió. La base separada para las transferencias internacionales desde Brasil sigue pendiente de revisión interna (Sección 7.1).
- **Qué hace OpenAI con estos datos.** Conforme a las condiciones de la
  plataforma de API de OpenAI (a la fecha de última actualización de este
  documento), las entradas y las salidas de la API *no* se usan para entrenar los
  modelos de OpenAI. **Para las llamadas de texto descritas arriba (modelos de lenguaje y generación de imágenes),** OpenAI puede
  conservar los datos de petición y de respuesta de la API hasta **30 días para
  supervisión de abusos** antes de eliminarlos. **No** activamos una conservación
  más larga, **no** optamos por el entrenamiento de modelos y **no** activamos el
  registro de llamadas a la API del lado de la organización. No tenemos con
  OpenAI un acuerdo de retención cero de datos (*Zero Data Retention*, ZDR); para
  esas llamadas de texto, la ventana de 30 días de supervisión de abusos se
  aplica, por tanto, a nuestro tráfico. **El servicio de voz a texto que se usa
  para una entrada dicha en voz alta es distinto:** la tabla de conservación
  publicada por OpenAI no indica para él conservación para supervisar abusos ni
  como estado de la aplicación (**Sección 3.2-quinquies**). La misma tabla no
  indica conservación para supervisión de abusos ni de estado de la aplicación
  para `/v1/moderations`, la comprobación de seguridad (**Sección 6.4-bis**).
  Nos apoyamos en esta política. Si la política de OpenAI cambia de una forma que afecte de manera
  significativa a esta información, o bien cambiaremos de proveedor o bien
  actualizaremos esta política y te avisaremos antes de que el cambio surta
  efecto.
- **Su política de privacidad.** [openai.com/policies/privacy-policy](https://openai.com/policies/privacy-policy)

**Si no quieres que OpenAI trate lo que escribes**, tienes dos controles. (Una grabación hecha con Hablar también se envía a OpenAI; la **Sección 3.2-quinquies** explica cómo evitarlo.) El
primero —y es el más limpio— es desactivar las lecturas con IA por completo
con el interruptor **Lecturas con IA** de **Ajustes**, en **Tus datos**. En Android las lecturas con IA vienen activadas en una cuenta nueva salvo que las desactives. En iPhone eliges en el primer uso antes de entrar en el diario. Desactivar el interruptor detiene
en adelante la lectura, el registro y las etiquetas, las contestaciones a
respuestas y la comprobación de seguridad descrita en la **Sección 6.4-bis**, y a partir de ese momento no se
envía a OpenAI nada de lo que escribas. No afecta al tratamiento que ya se produjo, y una llamada que ya está en curso cuando lo desactivas no se cancela. El segundo, como medida entrada a entrada, es dejar vacío el campo de texto en cualquier entrada que no quieras enviar. Somos conscientes de que
la vía del campo vacío no es un control de precisión; el interruptor de Ajustes
es el mecanismo principal.

### 6.4-bis Cribado de seguridad de lo que escribes

**En lenguaje llano.** Un diario en el que la gente escribe cómo se siente es,
de vez en cuando, un sitio donde alguien que sufre de verdad lo escribe.
Preferimos darnos cuenta y ponerte delante un número de teléfono a mirar hacia
otro lado. Así que, cuando las lecturas con IA están activadas, Tides hace
una única comprobación de seguridad acotada sobre el texto de la entrada que escribes, y
sobre cada respuesta que escribes debajo de una lectura —buscando únicamente señales de que puedas estar pensando en hacerte daño— y, si
ve esas señales, te muestra una tarjeta discreta con una forma de llegar a una
persona real que pueda ayudarte. Nadie en Tides lee el texto de tu entrada. La
comprobación deja en la entrada una única anotación de sí o no —nada más— para
que la app pueda ofrecer recursos de apoyo y para que esa entrada no vuelva a
aparecer nunca más adelante como un recuerdo. Puedes desactivar las lecturas
con IA cuando quieras en Ajustes, lo que desactiva también esta comprobación.

**Cómo funciona la comprobación.** Cuando las lecturas con IA están activadas
el texto de tu entrada ya se está enviando a **OpenAI**
para generar tu lectura del día (**Sección 6.4**). En ese mismo paso, ese mismo
texto de la entrada se pasa al ***endpoint* de seguridad `/v1/moderations` de
OpenAI** para leerlo en busca de indicios de autolesión. **Con una entrada, la comprobación de
seguridad no añade ninguna transferencia de datos nueva:** lo único que se envía
a OpenAI es el texto de la entrada —una parte de lo que ya envía la llamada de
la lectura— y nada más (ni nombre, ni correo, ni identificador de cuenta, ni
datos de nacimiento, ni ubicación). No hay ningún prefiltro aparte en el
dispositivo ni ninguna segunda transferencia condicional; la lectura de
moderación ocurre sobre el texto que ya iba a ir a OpenAI para la lectura.

**Respuestas.** Desde la versión 1.14 puedes escribir una respuesta debajo de tu
lectura (**Sección 3.7-quater**). Toda respuesta se envía al *endpoint* de
seguridad, sola y antes de hacer con ella ninguna otra cosa; no va nada más que el
texto de la respuesta. Si la comprobación la marca, no se escribe ninguna
contestación para ella, ni OpenAI ni la línea fija; la respuesta se queda con su
entrada, marcada con el único valor de sí o no; se muestra la misma tarjeta de
apoyo; y no se acepta ninguna respuesta más en esa entrada. La marca de una
respuesta no se pone en la entrada, no cambia lo que se hace con la entrada y no
se usa para nada más. Como la marca de la entrada, está en tu exportación.

**Cuando la comprobación no puede terminar.** Si la comprobación no puede
completarse —sin conexión, un tiempo de espera agotado, el servicio que rechaza la
petición— una entrada nueva o una respuesta sigue, por lo general, sin un hallazgo de
seguridad positivo: su marca almacenada es falsa, y eso no distingue una
comprobación fallida de un resultado negativo. Cuando editas una entrada que ya
existe, una comprobación fallida deja su marca de seguridad anterior como
estaba. Es una
comprobación que se hace lo mejor posible, no una garantía de que siempre se
advierta a alguien que sufre. Hasta la versión 1.14 esta sección no lo decía.

**Qué hacemos con el resultado.** La comprobación de moderación devuelve una
señal de sí o no y unas puntuaciones por categoría. Si indica riesgo de
autolesión, la app te muestra una tarjeta serena dentro de la app que te dirige
a **[findahelpline.com](https://findahelpline.com)** —un buscador sensible a la
ubicación que enumera líneas de ayuda gratuitas y confidenciales en tu propio
país y en tu idioma— y que te invita a contactar tú mismo con los servicios de
emergencia de tu zona si estás en peligro inmediato, en lugar de la lectura con
IA de esa entrada.

**Almacenamos el resultado de sí o no —y solo eso— en la entrada.** La marca
(`safetyFlag`) es un único valor verdadero/falso escrito en la fila de
`MoodEntry`. Las puntuaciones por categoría **nunca** se almacenan. La marca
almacenada se usa exactamente para dos fines:

1. Para mostrarte la tarjeta de recursos de apoyo descrita arriba.
2. Para **excluir permanentemente esa entrada de volver a aparecer**: una
   entrada marcada no te la devuelven nunca las funciones de aniversario ni de
   eco del cielo. Un momento difícil debería ser tuyo para volver a él, nunca
   algo que la app te suelte de golpe.

No se usa para nada más: ni para publicidad, ni para elaborar perfiles, ni para
condicionar o cambiar ninguna funcionalidad, y no se comparte nunca con nadie.
La marca no es un diagnóstico y no siempre acierta: la comprobación es un
clasificador automático probabilístico, y puede equivocarse en los dos sentidos.
**Si crees que una entrada se marcó por error, escribe a
`hello@example.com` (con «Privacy request» en el asunto) y quitaremos la
marca**; este es tu derecho de rectificación conforme al artículo 16 del RGPD.

**No mostramos ningún número de emergencias fijado en el código.** Una versión
anterior de esta tarjeta nombraba un número de emergencias concreto en función
del idioma de tu app (por ejemplo, el 112 o el 192). Lo hemos **eliminado**.
Tides se usa en muchos países, donde el número de emergencias correcto es
distinto y no puede deducirse de forma fiable solo a partir del idioma de tu
app: tu idioma no es tu ubicación. Antes que arriesgarnos a mostrarte un número
equivocado para donde estás, la tarjeta se apoya en el buscador
findahelpline.com, sensible a la ubicación (que se adapta a tu país), y te pide
que contactes con los servicios de emergencia de tu propia zona. Como se indica
más abajo y en los Términos de uso, **Tides no es un servicio de crisis y no
puede contactar con los servicios de emergencia, con una línea de ayuda ni con
nadie más en tu nombre.**

**Las garantías.** Para la comprobación de seguridad:

- **Nadie en Tides ve nunca el texto de tu entrada ni el resultado.** La comprobación está
  totalmente automatizada. No hay consola, ni panel, ni informe de marcas:
  ninguna superficie de administración las muestra.
- **Solo se almacena la marca de sí o no, nunca las puntuaciones.** El único
  `safetyFlag` verdadero/falso de la entrada es todo lo que conservamos. Las
  puntuaciones por categoría y cualquier otra salida de la comprobación de
  moderación se descartan y no se escriben en ninguna parte.
- **El texto de la entrada y el resultado de la comprobación no se escriben nunca en los
  logs de nuestro servidor.**
- **Nunca se envía a Sentry** ni a ninguna otra telemetría. Nuestro sistema de
  informes de fallos (**Sección 3.10**) no lo recibe.
- **No lo agregamos ni construimos un perfil a partir de ello.** No recopilamos
  ningún registro de quién ha sido marcado, con qué frecuencia ni cuándo; la
  marca vive solo en su propia entrada, y no ejecutamos ninguna consulta,
  informe ni análisis sobre ella. No se usa nunca para publicidad, y no
  condiciona ni cambia nunca lo que Tides te ofrece.

Esto **no** es una decisión automatizada con efectos jurídicos o similarmente
significativos sobre ti conforme al artículo 22 del RGPD. En el asunto
**C-634/21 *SCHUFA* (7 de diciembre de 2023)** el Tribunal de Justicia sostuvo
que el artículo 22 entra en juego cuando un valor automatizado desempeña un
*papel determinante* en una decisión que produce efectos jurídicos o afecta
significativamente de modo similar a la persona (en aquel caso, una puntuación
crediticia que determinaba si se concedía el crédito). Aquí no hay tal decisión
desfavorable: un resultado positivo no te deniega ningún servicio, no resuelve
ningún contrato, no restringe ningún uso de Tides y no contacta con nadie. Sus
tres únicas consecuencias son mostrarte una tarjeta de apoyo con una línea de
ayuda, saltarse la lectura con IA de esa única entrada y evitar sin ruido que
esa entrada vuelva a aparecer como recuerdo. Ninguna es desfavorable, y ninguna
«afecta significativamente de modo similar» en el sentido de *SCHUFA*: la
exclusión de la reaparición retiene una sugerencia de recuerdo opcional, no te
retira el acceso a la entrada en sí, que sigue plenamente visible en tu línea de
tiempo de Diario y en tu exportación. **Tides no es un servicio de crisis y no
puede contactar con los servicios de emergencia en tu nombre**; consulta los
Términos de uso, Sección 2.

**Categorías especiales de datos (artículo 9 del RGPD), y la condición en la
que nos basamos.** Aquí hay dos cosas de categoría especial, no una: el texto
de la entrada en sí y la señal de autolesión derivada de él. Bajo la lectura
amplia que el Tribunal de Justicia hace de los «datos relativos a la salud» en
los asuntos **C-184/20 *OT* (1 de agosto de 2022)** y **C-21/23 *Lindenapotheke*
(4 de octubre de 2024)**, los datos de los que puede *inferirse* información
sobre la salud son datos del artículo 9 — basta con cierta probabilidad de la
inferencia, no con su certeza, y nuestra intención y la exactitud de la
inferencia son irrelevantes para esa calificación. Según ese análisis, la
condición adecuada para esta comprobación es el **artículo 9.2.a) del RGPD —
consentimiento explícito**, y desde la versión 1.12 es la condición en la que
nos basamos: el consentimiento que das al aceptar los Términos de uso y esta
política, que describen esta comprobación (**Sección 2-bis**).

En Android, las lecturas con IA y la comprobación de seguridad asociada están activadas en una cuenta nueva salvo que las desactives. En iPhone, antes de cualquier pantalla del diario o sincronización de entradas, Tides te pide que permitas las lecturas con IA o continúes sin ellas. La app espera a guardar esa decisión de la cuenta antes de abrir el diario. Después puedes cambiarla en Ajustes. La pantalla de iPhone identifica a OpenAI y Estados Unidos y explica qué se comparte. Hasta la versión 1.12 este párrafo decía que no afirmábamos que esta elección, ni la desactivación en Android, establecieran por sí solas una condición del artículo 9.2 para textos de categorías especiales o la marca de seguridad derivada, y que esa condición seguía sin resolverse en nuestra revisión interna. Desde la versión 1.12 la condición es el consentimiento explícito descrito en la **Sección 2-bis**; el interruptor, en cualquiera de los dos teléfonos, es la forma de retirarlo para lo que escribas a partir de entonces. No nos apoyamos en los intereses vitales del artículo 9.2.c). Tus entradas siguen en el diario cuando la IA está desactivada; el texto de entradas nuevas no se envía a OpenAI.

**Cómo desactivarlo.** Puedes desactivar las lecturas con IA —y con ellas
esta comprobación de seguridad— cuando quieras con el interruptor **Lecturas
con IA** de **Ajustes**, en **Tus datos**. Surte efecto de inmediato para las
entradas nuevas. Las marcas ya almacenadas en entradas pasadas no las retira el
interruptor: se quedan con esas entradas hasta que elimines tu cuenta, y puedes
pedirnos por correo que quitemos cualquiera de ellas cuando quieras (la vía del
artículo 16 de arriba). Desactivar el interruptor no hace que usar Tides sea más
difícil y no conlleva ninguna penalización. Cuando está desactivado, no se envía ningún texto de entrada a OpenAI, la comprobación de seguridad no se ejecuta y Tides
no te mostrará la tarjeta de la línea de ayuda a partir de lo que escribes.

- **Función.** Detectar, en el momento, indicios de autolesión o de crisis
  suicida en el texto de la entrada que escribes o en una respuesta a una lectura, para que
  la app pueda ofrecer una línea de ayuda. Comprobar una entrada puede marcar
  su entrada y evitar que esa entrada vuelva a aparecer como recuerdo. Comprobar
  una respuesta puede mostrar la tarjeta de apoyo y detener nuevas respuestas en
  esa entrada; no marca la entrada ni cambia si puede volver a aparecer.
- **Proveedor.** OpenAI, L.L.C. (el *endpoint* `/v1/moderations`). Con una entrada, el *endpoint* de moderación lee el texto como parte del mismo
  paso que la llamada que genera la lectura, y la comprobación no transfiere
  ningún dato más allá de lo que ya envía la llamada de la lectura. Una respuesta
  se envía al *endpoint* por sí sola, y la segunda respuesta de una entrada se
  envía a OpenAI para esta comprobación y para nada más.
- **Lugar del tratamiento.** Estados Unidos.
- **Mecanismo de transferencia (UE → EE. UU.).** El DPA de OpenAI descrito en la Sección 6.4 incluye Cláusulas Contractuales Tipo de la UE. Esta comprobación usa el mismo proveedor y la misma ruta de transferencia que la lectura diaria. Su condición del artículo 9 es el consentimiento explícito de la **Sección 2-bis**; la cuestión separada del artículo 33 de Brasil sigue en revisión interna. No hemos verificado una evaluación de impacto de la transferencia terminada en los registros de esta versión.
- **Mecanismo de transferencia (Brasil → EE. UU., para usuarios en PT-BR).**
  Enviar el texto de la entrada de una persona usuaria brasileña a OpenAI en Estados
  Unidos es también una transferencia internacional conforme a los **artículos
  33 a 36 de la LGPD**. Desde que el periodo de gracia de la ANPD previsto en la
  **Resolução CD/ANPD nº 19/2024** terminó el **23 de agosto de 2025**, esta
  transferencia necesita un mecanismo válido: o bien las cláusulas contractuales
  tipo de la ANPD (*cláusulas-padrão*) incorporadas al contrato de OpenAI, o
  bien un **consentimiento específico y destacado para la transferencia
  internacional conforme al artículo 33, VIII, de la LGPD**, prestado por
  separado y nombrando expresamente la transferencia a Estados Unidos y sus
  riesgos. Desde la versión 1.12, el propio tratamiento de datos personales
  sensibles se basa en tu consentimiento conforme al **artículo 11, I, de la
  LGPD**, dado al aceptar los Términos de uso y esta política (**Sección
  2-bis**). Esa aceptación no se da por separado de él, así que no la
  presentamos como el consentimiento de transferencia separado del artículo
  33, VIII, ni afirmamos tenerlo; el mecanismo de transferencia sigue en
  revisión interna. La **Sección 7.1** describe tus derechos conforme a la
  LGPD, y desactivar el interruptor **Lecturas con IA** detiene cualquier
  transferencia posterior de lo que escribes.
- **Conservación en OpenAI.** **No** tenemos un acuerdo de retención cero de datos. La tabla de conservación publicada por OpenAI no indica conservación para supervisión de abusos ni de estado de la aplicación para `/v1/moderations`, y nos apoyamos en esa política publicada. OpenAI **no** usa las entradas de la API para
  entrenar sus modelos. No activamos una conservación más larga ni el registro
  del lado de la organización.
- **Conservación en Tides.** El único `safetyFlag` de sí o no se conserva con la
  entrada a la que pertenece, hasta que esa entrada se elimine o elimines tu
  cuenta (la cascada de supresión retira la marca con la fila). La app no ofrece
  por ahora la eliminación de entradas concretas; puedes pedirnos por correo que
  eliminemos una entrada, o que quitemos su marca, cuando quieras (**Sección
  8**). Las puntuaciones por categoría no se conservan nunca. El mismo valor de sí o no
  en una respuesta se conserva con la respuesta. La marca se
  incluye en tu exportación de datos (**Sección 8**).

### 6.5 Open-Meteo

Open-Meteo hace dos cosas distintas para Tides, y no envían los mismos datos.
Versiones anteriores de este documento describían solo la primera y decían que
Open-Meteo recibe «únicamente latitud y longitud». Aquello era una afirmación de
exhaustividad, y no era exhaustiva.

- **Función uno — la consulta del tiempo.** Cuando guardas una entrada, **nuestro
  servidor** pide a Open-Meteo el tiempo en tu coordenada. Esa petición la hace
  el servidor, no tu teléfono, y lleva una latitud y una longitud y nada más: ni
  identificador, ni cuenta, ni clave, ni ninguna cabecera que pudiera vincular la
  petición contigo, y tampoco la dirección de internet de tu dispositivo. Para
  este flujo, la descripción antigua era correcta.
- **Función uno, segunda clase de petición — el cielo compartido.** Desde la
  versión 1.5 nuestro servidor hace una segunda clase de consulta del tiempo,
  hasta cuarenta veces por media hora, descrita al completo en la **Sección
  3.4**. Cada una de esas peticiones lleva **el punto central de una casilla**
  de unos 55 kilómetros de lado: una posición fija de una cuadrícula, ni tu
  coordenada ni la de ninguna persona usuaria. No lleva nada más, por la misma
  razón y en los mismos términos que arriba. Lo que hacemos con las respuestas
  es contarlas; a Open-Meteo no se le dice cuántas cuentas hay en una casilla,
  ni quiénes son.
- **Función dos — la búsqueda de nombres de lugar.** El mismo servicio ejecuta
  además una búsqueda de nombres de lugar, que Tides usa siempre que buscas un
  lugar escribiéndolo, en Ajustes, tanto para tu **ubicación actual** como para
  tu **lugar de nacimiento**. (Hasta la versión 1.14 esto decía «en el registro
  inicial y en Ajustes»; el registro inicial ya no pide ninguno de los dos.) Esta petición la
  hace **la app de tu teléfono**, y lleva más que una coordenada. Envía **el
  texto que has escrito** (cada vez que haces una pausa, en cuanto has escrito al
  menos dos caracteres) y **el idioma de tu interfaz**; y, al ser una petición
  web corriente desde tu dispositivo, llega a Open-Meteo desde la propia conexión
  a internet de tu dispositivo. No envía nada de tu cuenta: ni identificador, ni
  nombre, ni correo.
- **Por qué la segunda merece nombrarse.** Cuando buscas el lugar en el que
  naciste, el texto que escribes *es* un dato de nacimiento por otra vía: el
  nombre de tu pueblo natal, antes de que hayas seleccionado nada (la **Sección
  3.3** describe qué almacenamos después). Es más sensible que la coordenada en
  la que acaba convirtiéndose, y no se reveló hasta la versión 1.2.
- **Si Open-Meteo es o no un subencargado del tratamiento.** Versiones
  anteriores decían «puede que no, porque no sale de nosotros ningún dato
  personal». Ese razonamiento se sostiene para la consulta del tiempo y no se
  sostiene para la búsqueda de lugares. No tenemos con Open-Meteo ningún contrato
  de encargo del tratamiento —es una API pública y gratuita que se usa sin cuenta
  y sin clave—, así que la enumeramos aquí, describimos los dos flujos con
  exactitud y no afirmamos ninguna garantía contractual que no hayamos obtenido.
- **Lugar del tratamiento.** Unión Europea (Alemania).
- **Su política de privacidad.** [open-meteo.com/en/privacy](https://open-meteo.com/en/privacy)

### 6.6 RevenueCat, Inc.

- **Función.** Gestión de los derechos de acceso de la suscripción a **Tides+**
  (**Sección 3.11**). Cuando compras, restauras o renuevas una suscripción a
  Tides+, el SDK de RevenueCat que hay dentro de la app valida la compra con la
  tienda en la que la hiciste —la App Store en iPhone, Google Play en Android—,
  lleva el control de si tu derecho de acceso está activo (incluso entre
  reinstalaciones y dispositivos nuevos) y avisa a nuestro servidor mediante un
  webhook para que tu cuenta refleje el estado correcto. RevenueCat se usa del
  mismo modo en las dos plataformas, y el webhook nos dice de qué tienda vino la
  compra.
- **Qué recibe RevenueCat.** Un **identificador de usuario de la app
  seudonimizado**: el ID de tu cuenta de Tides, una cadena aleatoria, que
  fijamos como «app user ID» de RevenueCat. No es tu nombre ni tu correo, y no
  enviamos ninguno de los dos. Además: tu **historial de compras y de derechos
  de acceso** en Tides (qué plan, el tipo de periodo, las horas de renovación y
  de expiración), el **token de compra o recibo de la tienda** necesario para
  validar la compra (un recibo de la App Store en iPhone, un token de compra de
  Google Play en Android) y los **metadatos del dispositivo y de la app** que el
  SDK envía por defecto (modelo del dispositivo, versión del sistema operativo,
  versión de la app, plataforma, configuración regional). **No** enviamos
  contenido del diario, ni datos de nacimiento, ni ubicación, ni datos de ánimo,
  ni nombre, ni correo, y **no** activamos la recogida opcional de
  identificadores de dispositivo del SDK: no se lee ni se envía ningún ID de
  publicidad ni ningún IDFA, en ninguna de las dos plataformas.
- **Lugar del tratamiento.** Estados Unidos.
- **Mecanismo de transferencia.** **Cláusulas Contractuales Tipo (CCT)** al
  amparo de la Decisión de Ejecución (UE) 2021/914 de la Comisión. RevenueCat
  pone las CCT a disposición como garantía de transferencia de datos a través de
  su contrato de encargo del tratamiento, que por sus propios términos forma
  parte automáticamente del contrato de cliente de RevenueCat: no requiere una
  firma aparte. Los documentos publicados por la propia RevenueCat no reclaman
  certificación bajo el Marco de Privacidad de Datos UE-EE. UU., así que no nos
  apoyamos en ese marco para esta transferencia. Para usuarios en Brasil, esta es
  una transferencia internacional conforme a los **artículos 33 a 36 de la
  LGPD**; los datos implicados no son datos personales sensibles conforme al
  artículo 5, II, de la LGPD, y la transferencia se apoya en las garantías
  contractuales del contrato de encargo del tratamiento de RevenueCat.
- **Su política de privacidad.** [www.revenuecat.com/privacy](https://www.revenuecat.com/privacy)

### 6.6-bis Resend, Inc. — la empresa que transporta nuestro correo

- **Función.** Envía los tres mensajes nombrados en la **Sección 3.1**: un
  código para confirmar tu dirección, un código para poner una contraseña
  nueva y un aviso de que ya existe una cuenta en esa dirección. Eso es todo
  lo que hace por nosotros. No es fontanería opcional que pudiéramos apagar
  conservando la función: un inicio de sesión por correo sin transportista de
  correo no funcionaría en absoluto.
- **Qué recibe.** La dirección a la que va el mensaje, la línea de asunto y el
  cuerpo con el código de seis dígitos. **Nada más.** Ni tu nombre, ni tus
  entradas, ni una palabra escrita por ti, ni tu ánimo, ni tus datos de
  nacimiento, ni tu ubicación, ni el identificador de tu cuenta, ni nada sobre
  cómo usas Tides. No se le dice si has escrito alguna entrada, y no tiene
  forma de preguntarlo.
- **Qué es.** Un **subencargado del tratamiento**: actúa bajo nuestras
  instrucciones para transportar los mensajes que le pedimos enviar. Las
  condiciones públicas de Resend incorporan un acuerdo de tratamiento de
  datos conforme al **artículo 28 del RGPD**; no afirmamos haber firmado un
  acuerdo aparte.
- **Lugar del tratamiento.** Resend está constituida en **Estados Unidos**.
  Su servicio ofrece una región de datos europea, pero no hemos verificado de
  forma independiente en los registros de esta versión qué región está elegida
  para esta cuenta. Por ello no prometemos que la dirección y el mensaje
  reposen solo en el EEE. Es posible el acceso de su personal desde Estados
  Unidos.
- **Mecanismo de transferencia.** Las condiciones públicas de Resend incorporan su DPA y las Cláusulas Contractuales Tipo de la UE para las transferencias restringidas pertinentes. No hemos verificado una evaluación de impacto de la transferencia terminada en los registros de esta versión y no afirmamos que exista. La posición sobre el artículo 33 de Brasil sigue en revisión interna (Sección 7.1).
- **Cuánto tiempo conserva un mensaje.** Un servicio de envío conserva una
  copia de lo que envió, durante un plazo fijado por su propia política, y
  puede además llevar una nota de las direcciones que rebotaron para no
  seguir escribiéndoles. Mientras esa copia existe, el código que lleva dentro
  también existe, que es una de las razones por las que los códigos dejan de
  funcionar en cuestión de minutos y no de horas.
- **Su política de privacidad.** [resend.com/legal/privacy-policy](https://resend.com/legal/privacy-policy)

### 6.7 Apple Inc. y Google LLC — geocodificación, y por qué quedan fuera de la lista anterior

**Railway (6.2)**, **Sentry (6.3)**, **OpenAI (6.4)**, **RevenueCat (6.6)** y
**Resend (6.6-bis)** son subencargados del tratamiento: partes que tratan tus
datos por cuenta nuestra, siguiendo nuestras instrucciones, bajo un contrato
que así lo dice.
Esta última entrada no es una de esas — y tampoco lo son, por los motivos
expuestos al principio de esta sección, los dos proveedores de inicio de sesión
(**6.1** y **6.1-bis**) ni Open-Meteo (**6.5**). La hemos mantenido dentro de la
Sección 6 en lugar de guardarla en otro sitio, porque quien busca *quién recibe
mis datos* mira aquí.

- **Qué ocurre.** Cuando Tides necesita el nombre de una ciudad para una
  coordenada, el sistema operativo de tu teléfono realiza la consulta y envía la
  coordenada a **Apple** (en iPhone, a través de CoreLocation) o a **Google** (en
  teléfonos Android que llevan Google Play Services, que suministra el
  geocodificador que la propia plataforma no incluye). La **Sección 3.4** expone
  exactamente qué se envía, qué vuelve, qué guardamos de ello, con qué poca
  frecuencia ocurre y cómo evitarlo por completo.
- **Por qué se enumeran aparte.** No tenemos con Apple ni con Google ningún
  acuerdo que cubra la geocodificación. No damos instrucciones, no podemos
  auditarlo y no podemos exigir la supresión. La petición la hace el propio
  software de tu teléfono, conforme a las condiciones que Apple o Google ya
  tienen contigo. Llamar a cualquiera de los dos subencargado del tratamiento
  afirmaría una relación contractual que no existe, así que en su lugar te
  decimos que reciben los datos, y te decimos con claridad que no podemos
  responder de lo que ocurra con ellos después.
- **El argumento en contra, dicho en lugar de escondido.** Tides elige hacer la
  llamada y se beneficia de la respuesta, y una lectura más estricta podría
  situarnos a nosotros y al fabricante del sistema operativo en una
  corresponsabilidad por ese paso. Somos, como mínimo, el responsable del
  tratamiento de la *decisión de preguntar*, que es la razón por la que la
  información y su base jurídica están en la **Sección 3.4** bajo nuestro propio
  nombre en lugar de dejarse a los documentos de Apple y de Google. Lo que no
  reclamamos es un control que no tenemos.
- **Lugar del tratamiento.** No podemos verificarlo. Apple Inc. y Google LLC son
  empresas estadounidenses, y las dos operan además infraestructura dentro de la
  UE; cuál de ella responde a una petición de geocodificación concreta no es algo
  que la app pueda ver.
- **Mecanismo de transferencia.** No podemos ofrecer ninguno para esto, y no
  fingiremos lo contrario. Consulta la **Sección 11**.
- **Sus políticas de privacidad.** [apple.com/legal/privacy](https://www.apple.com/legal/privacy) ·
  [policies.google.com/privacy](https://policies.google.com/privacy)

### 6.8 Apple aparece cuatro veces en este documento, en cuatro papeles sin relación entre sí

Apple sale en más sitios de este documento que ninguna otra empresa, y los
papeles no tienen casi nada que ver entre sí. Los mantenemos separados a
propósito, porque lo que Apple puede ver —y quién responde de ello— es distinto
en cada uno:

1. **Distribuidora.** Apple gestiona la App Store, que es como Tides llega a un
   iPhone siquiera. Nada de tu diario interviene en eso.
2. **Vendedor oficial de una compra de Tides+.** Si te suscribes en iPhone,
   compras a Apple y no a nosotros; Apple guarda tus datos de pago y nosotros no
   los vemos nunca (**Secciones 3.11 y 6.6**).
3. **Destinataria de una coordenada**, cuando tu teléfono la convierte en el
   nombre de un lugar (**Secciones 3.4 y 6.7**). Esa petición la hace el propio
   sistema operativo de tu teléfono, no nosotros.
4. **Proveedora de identidad**, si usas Iniciar sesión con Apple (**Secciones
   3.1 y 6.1-bis**).

Apple **no es subencargada del tratamiento de tus datos de Tides en ninguno de
los cuatro**, y en ninguno de ellos recibe una sola palabra de lo que
escribiste. Los dos únicos en los que Apple llega a saber algo sobre tu uso de
Tides son el cuarto —que una cuenta de Apple inició sesión— y el segundo, que se
compró una suscripción.

Aparte de las partes nombradas en esta sección, nadie más recibe tus datos
personales. Si eso cambia, actualizaremos este documento y la fecha de **última
actualización**.

---

## 7. Tus derechos

Conforme al RGPD, tienes los siguientes derechos respecto de tus datos
personales. Los atendemos sin coste, en cualquiera de los tres idiomas que
Tides admite (ES, PT-BR, EN), en el plazo de un mes desde tu solicitud
(artículo 12.3 del RGPD).

- **Derecho de acceso (artículo 15)** — a preguntarnos qué datos tenemos sobre
  ti y a recibir una copia.
- **Derecho de rectificación (artículo 16)** — a pedirnos que corrijamos datos
  inexactos. Tu nombre es el único campo en el que esto merece una frase: si
  iniciaste sesión con Apple, Apple nos da tu nombre una sola vez y no puede
  volver a dárnoslo nunca, así que **tu propia edición en Ajustes → Cuenta →
  Nombre es la vía**, y un nombre que pongas ahí no lo sobrescribe nunca un
  proveedor (**Sección 3.1**).
- **Derecho de supresión (artículo 17, «derecho al olvido»)** — a pedirnos que
  eliminemos tus datos. Usar **Eliminar cuenta** en Ajustes ejerce este derecho
  directamente.
- **Derecho a la limitación del tratamiento (artículo 18)** — a pedirnos que
  dejemos de tratar tus datos mientras se resuelve una controversia.
- **Derecho a la portabilidad de los datos (artículo 20)** — a recibir tus datos
  en un formato estructurado, de uso común y lectura mecánica. **Exportar mis
  datos**, en Ajustes, ejerce este derecho directamente; el formato es JSON.
- **Derecho de oposición (artículo 21)** — a oponerte al tratamiento basado en
  el interés legítimo. En el caso de Tides hay seis: los flujos de informes
  de fallos y de medición de rendimiento de Sentry descritos en la **Sección
  3.10**, el recuento del cielo compartido descrito en la **Sección 3.4**, el
  registro de tu decisión sobre las preguntas opcionales descrito en la
  **Sección 3.2-bis**, el recuento de si *Lo que Tides va notando* está
  activado, descrito en la **Sección 3.7-ter**, el registro de qué versión de
  la app usas, descrito en la **Sección 3.8-ter**, y la página en la que
  contamos cómo se usa Tides, descrita en la **Sección 3.15**. No hay
  interruptor de exclusión dentro de la app para ninguno de ellos; puedes
  oponerte por correo, y excluiremos tu dispositivo de los flujos de fallos y
  de rendimiento, excluiremos tu cuenta del recuento del cielo compartido, de
  ese recuento y de la página, eliminaremos el registro de tu versión de la
  app y dejaremos de guardarlo, y eliminaremos el registro de la decisión. La **Sección
  3.2-bis** nombra la única consecuencia que conviene conocer antes de
  oponerte a este último: sin el registro, el ofrecimiento de las preguntas
  puede volver a aparecer.
- **Derecho a no ser objeto de decisiones automatizadas (artículo 22)** — Tides
  no toma ninguna decisión automatizada con efectos jurídicos o significativos
  sobre ti. Las lecturas son informativas, no decisorias. Todo lo que la
  **Sección 3.2** enumera como elaboración de perfiles conforme al **artículo
  4.4)** —incluidos el dibujo de la pantalla **Tú** y *Lo que Tides va
  notando* (**Sección 3.7-ter**)— *sí* es elaboración de perfiles, y la
  Sección 3.2 lo dice sin rodeos. Nada de ello es tampoco una decisión
  automatizada: no te concede nada, no te retiene nada, no pone precio a nada
  y no te ordena frente a nadie.
- **Derecho a retirar tu consentimiento (artículo 7.3)** — en cualquier
  momento, para todo lo que se basa en tu consentimiento, sin que afecte a lo
  hecho antes. Las vías, una para cada cosa, están en la **Sección 2-bis**
  (tu diario, las lecturas con IA y *Lo que Tides va notando*) y en las
  secciones de los datos de nacimiento (**Sección 3.3**), las notificaciones
  (**Sección 3.9**), la app Salud de Apple (**Sección 3.2-quater**) y las
  preguntas opcionales (**Sección 3.2-bis**).

También tienes **derecho a presentar una reclamación** ante una autoridad de
control. La nuestra es la AEPD; puedes presentar la reclamación además ante la
autoridad de control de tu país de residencia.

### 7.1 Si estás en Brasil (LGPD)

La **Lei Geral de Proteção de Dados de Brasil (Lei 13.709/2018, «LGPD»)** te
reconoce un conjunto de derechos que reflejan los del RGPD, con algunas
diferencias de redacción. En particular, conforme al artículo 18 de la LGPD
tienes derecho a:

- Confirmar si tratamos tus datos.
- Acceder a tus datos.
- Corregir datos incompletos, inexactos o desactualizados.
- Anonimizar, bloquear o eliminar datos innecesarios, excesivos o tratados en
  contravención de la LGPD.
- Portar tus datos a otro proveedor de servicios.
- Eliminar los datos tratados con tu consentimiento.
- Ser informado de las entidades públicas y privadas con las que hemos
  compartido tus datos (consulta la **Sección 6**).
- Ser informado de la posibilidad de negar el consentimiento y de las
  consecuencias de esa negativa.
- Revocar tu consentimiento.

**Datos personales sensibles (artículo 11 de la LGPD).** Por precaución,
tratamos tu diario, y lo que Tides calcula a partir de él sobre ti, como
datos personales sensibles relativos a la salud (**artículo 5, II**;
**Sección 2-bis**). Desde la versión 1.12 nos basamos en tu consentimiento
conforme al **artículo 11, I, de la LGPD**, dado al aceptar los Términos de
uso y esta política. Los Términos exponen ese consentimiento en una sección
propia, que nombra para qué es, que se refiere a tu salud y que tus datos se
guardan y se tratan en Estados Unidos. Puedes revocarlo conforme al
**artículo 8, §5**, por las vías de la **Sección 2-bis**. Tienes derecho a
saber qué supone negarte (**artículo 18, VIII**): Tides no puede guardarte un
diario sin él, así que si eliges **Ahora no** ante una versión actualizada y
no la aceptas en 30 días, se elimina tu cuenta; negarte o revocarlo solo para
las lecturas con IA o para *Lo que Tides va notando* no cambia nada más en
Tides.

**Transferencia internacional de tus datos (artículos 33 a 36 de la LGPD).** Si
usas Tides en Brasil con las lecturas con IA activadas, el texto de tu
entrada se transfiere a OpenAI en Estados Unidos para la lectura y para la
comprobación de seguridad (**Secciones 6.4 y 6.4-bis**). Desde que el periodo de
gracia de la ANPD previsto en la **Resolução CD/ANPD nº 19/2024** terminó el
**23 de agosto de 2025**, esa transferencia se apoya en un mecanismo válido del
artículo 33: o bien las cláusulas contractuales tipo de la ANPD
(*cláusulas-padrão*), o bien un **consentimiento específico y destacado para la
transferencia internacional conforme al artículo 33, VIII, de la LGPD**,
prestado por separado del consentimiento para el tratamiento de datos sensibles
del artículo 11 y nombrando expresamente la transferencia a Estados Unidos y sus
riesgos. El consentimiento del artículo 11 descrito arriba se da con tu
aceptación de los Términos de uso y de esta política, no por separado de
ella, así que no lo presentamos como el consentimiento de transferencia
separado del artículo 33, VIII, ni afirmamos tenerlo: el mecanismo de
transferencia sigue en revisión interna. Hasta la versión 1.12 este párrafo
decía también que el interruptor **Lecturas con IA** era una exclusión
voluntaria (*opt-out*) y no el consentimiento que contempla el artículo 11;
el artículo 11 tiene ahora respuesta arriba. Desactivar el interruptor
detiene cualquier transferencia posterior de lo que escribes. No nos apoyamos en la
excepción de *proteção da vida* (artículo 11, II, «e»), que presupone que el
consentimiento no puede obtenerse.

**La marca de seguridad almacenada.** Como se describe en la **Sección
6.4-bis**, Tides almacena el resultado de sí o no de la comprobación de
seguridad como un `safetyFlag` en la entrada. Conforme al **artículo 5, II, de
la LGPD**, esa marca almacenada es *dado pessoal sensível* (dato personal
sensible relativo a la salud), igual que es dato del artículo 9 conforme al
RGPD. Se conserva con la entrada hasta que elimines tu cuenta, se incluye en tu
exportación de datos, y puedes pedirnos que quitemos una marca que consideres
equivocada (artículo 18, III, de la LGPD — corrección de datos inexactos)
escribiendo a `hello@example.com`. La conservación de este registro
sensible descansa en el consentimiento del artículo 11, I, descrito arriba.

**El cielo compartido, bajo la ley brasileña.** Para quien usa Tides en
Brasil, el recuento descrito en la **Sección 3.4** se apoya en el **interés
legítimo (artículo 7, IX, de la LGPD)**, con la ponderación hecha conforme al
**artículo 10**. La evaluación escrita que hay detrás está disponible si la
pides. La LGPD no lo plantea como un derecho de oposición en los términos del
artículo 21 del RGPD, pero el **artículo 18, § 2**, permite oponerse a un
tratamiento fundado en una base distinta del consentimiento cuando se
considere que la ley no se ha cumplido; y, con independencia de eso,
atenderemos la petición de quedar fuera del recuento venga de donde venga:
escribe a `hello@example.com`. Nada de ese recuento es una transferencia
internacional más allá de lo que ya describe la **Sección 11**: lo único que
sale de nuestro servidor es el punto central de una casilla de la cuadrícula,
que no es de nadie, enviado a Open-Meteo en la Unión Europea.

**Lo que Tides va notando, bajo la ley brasileña.** Las conclusiones
descritas en la **Sección 3.7-ter** son evaluaciones automatizadas de tus
propios registros. Se basan en tu consentimiento conforme al **artículo 11,
I, de la LGPD**, dado en los términos de esa sección y que surte efecto
cuando activas la función; desactivarla lo revoca (**artículo 8, §5**) y las
borra al instante. El **artículo 20 de la LGPD** te da derecho a pedir la
revisión de decisiones tomadas únicamente mediante tratamiento automatizado
que afecten a tus intereses, incluidas las que definen aspectos de tu
personalidad. Estas conclusiones no deciden nada, pero tratan sobre ti, así
que consideramos que el derecho se aplica. **No del todo** deja una frase a
un lado al instante, desactivar la función las borra todas, y puedes
escribir a `hello@example.com` para pedirnos que revisemos una. La
**Sección 3.7-ter** expone los criterios: qué se lee, durante cuánto tiempo y
cómo se cierra una conclusión. Se guardan en nuestro servidor en Estados
Unidos; la situación de la transferencia internacional es la que indica la
**Sección 11**.

La autoridad brasileña de protección de datos es la **Autoridade Nacional de
Proteção de Dados (ANPD)** — [www.gov.br/anpd](https://www.gov.br/anpd).

### 7.2 Si estás en California (CCPA / CPRA)

Tides no alcanza los umbrales de ingresos o de volumen que nos convertirían en
una «empresa» sujeta a la California Consumer Privacy Act («CCPA») o a la
California Privacy Rights Act («CPRA»). No obstante, por transparencia: **no
vendemos ni cedemos tu información personal** en el sentido en que esos términos
se definen en la CCPA, y no realizamos publicidad conductual entre contextos.

---

## 8. Cómo ejercer tus derechos

Para los derechos que hemos integrado en la propia app:

- **Exportar mis datos** — Ajustes → Tus datos → *Exportar mis datos*. Genera un
  archivo JSON que contiene el perfil de tu cuenta, todas tus entradas de ánimo,
  las instantáneas del tiempo y del cielo, los sueños, las decisiones sobre
  ensayos guardados, las lecturas generadas que conservamos y su contexto
  (incluidas las historias natales y los horóscopos históricos de Android, si
  los hay), los registros de memoria, tus respuestas a las preguntas opcionales
  de la **Sección 3.2-bis**, lo que guarda para ti *Lo que Tides va notando* y
  el registro de cuándo lo activaste y desactivaste (**Sección 3.7-ter**), el
  registro de los Términos de uso y de esta política que aceptaste (**Sección
  2-bis**), las versiones de la app que ha usado tu cuenta (**Sección
  3.8-ter**), las etiquetas (con sus fragmentos palabra por palabra y si las
  quitaste), las elecciones sobre hilos y las respuestas con sus contestaciones
  (**Sección 3.7-quater**) y —en cada
  entrada— el valor del `safetyFlag` descrito en la **Sección 6.4-bis**. La marca
  aparece explícitamente en cada entrada (`true` o `false`) en lugar de omitirse;
  el archivo de exportación lleva una nota `fieldNotes.safetyFlag` que explica,
  en lenguaje llano, qué significa ese valor y qué no significa (no es un
  diagnóstico, no siempre acierta y no se comparte nunca). El archivo pasa por la
  hoja de compartir del sistema para que puedas guardarlo donde quieras. **La
  exportación no está cifrada; cualquiera que tenga el archivo puede leer tus
  entradas. Guárdala en un sitio de tu confianza.** Si antes utilizaste en
  Android las funciones basadas en datos de nacimiento, el archivo JSON
  incluye también los datos de nacimiento, la carta y el contexto de la carta
  por entrada que aún conservemos en tu cuenta. La app de iPhone no muestra
  esos campos antes de entregar el archivo JSON a la hoja de compartir del
  sistema.

  **Qué no contiene el archivo de exportación.** El JSON incluye las
  categorías de datos guardados enumeradas arriba, pero no
  los cálculos transitorios que no conservamos por separado. Tampoco incluye la
  infraestructura interna que hay debajo de
  tu cuenta: los identificadores de inicio de sesión que nos dieron Google o
  Apple, el token de revocación de Apple (**Sección 3.1**), tus registros de
  sesión (**Sección 3.8**), los registros de vida corta de los códigos de la
  **Sección 3.8-bis** ni el registro de eventos de suscripción (**Sección
  3.11**), ni la marca de versión de la extracción y la huella que lleva cada registro de memoria (**Sección 3.7-bis**). Esos también son datos personales, y tu **derecho de acceso del
  artículo 15** alcanza hasta ellos aunque el botón no lo haga; si quieres
  otros registros omitidos, escribe a `hello@example.com` y responderemos
  a tu solicitud de acceso. Preferimos decirte dónde se detiene el botón antes
  que dejar que el archivo dé a entender que es todo lo que tenemos.

  **Una sola cosa no te la vamos a enviar, y el motivo.** Si tienes una
  contraseña de Tides, guardamos un hash de una sola dirección de ella
  (**Sección 3.1**). Eso son datos personales y no pretendemos lo contrario,
  pero es lo único que nos negaremos a poner en una exportación o en la
  respuesta a una solicitud de acceso. Entregarlo daría a quien reciba el
  archivo algo con lo que atacar tu cuenta con calma, y te lo haría a ti si la
  solicitud no viniera realmente de ti. Creemos que retenerlo es para lo que
  están el **artículo 15.4** y el **considerando 63**. Todo lo demás sobre él
  te lo contamos con gusto: que existe, para qué sirve, cómo está protegido
  (**Sección 9**), cuánto tiempo se conserva (**Sección 5**) y que nadie fuera
  de nuestra base de datos lo ha visto nunca. **Las fechas que van a su lado
  te las damos si las pides**: cuándo se confirmó tu dirección y cuándo se puso
  la contraseña por última vez, porque eso te dice algo cierto y no te cuesta
  nada.

  **Un valor de la exportación es derivado y no almacenado, y deberías saber
  cuál.** El campo `astrologyEnabled` de tu exportación informa de si la capa
  astrológica es *efectiva* —es decir, el interruptor puesto **y** una fecha,
  una hora y un lugar de nacimiento completos (**Sección 3.3**)— y no de la
  respuesta que diste. Así que, si consentiste y dejaste la hora de nacimiento
  en blanco, el archivo dice `false` donde tu cuenta registra un sí. Tu derecho
  del **artículo 15** alcanza también la respuesta almacenada: pídenoslo y te
  diremos qué contiene realmente la cuenta.
- **Eliminar datos de nacimiento (Android)** — Ajustes → Datos de nacimiento →
  *Eliminar datos de nacimiento*. En iPhone este control no aparece; escribe a `hello@example.com` si tu cuenta conserva datos de nacimiento antiguos de Android y quieres borrarlos. Este es el mecanismo de retirada de
  consentimiento descrito en la **Sección 3.3**: un control de mantener
  pulsado que borra tu fecha, hora y lugar de nacimiento, y las
  coordenadas y la carta derivadas de ellos, y elimina el texto de la
  historia natal generado a partir de esa carta. Se ejecuta de inmediato
  y no se puede deshacer. No elimina tu cuenta, tus entradas ni nada más
  — consulta la **Sección 3.3** para saber exactamente qué deja intacto.
- **Lo que Tides va notando** — Ajustes → Tus datos → *Lo que Tides va
  notando*. Activarlo es tu consentimiento; desactivarlo lo retira y **borra
  al instante todo lo que había notado**, como describe la **Sección
  3.7-ter**. No se puede deshacer.
- **Eliminar cuenta** — Ajustes → Tus datos → *Eliminar cuenta*. Tu cuenta se retira de la base de datos activa de inmediato. Es también la forma de retirar tu consentimiento
  para el propio diario (**Sección 2-bis**); escribirnos para decir que lo
  retiras tiene el mismo efecto.

**Tus respuestas a las preguntas opcionales (Sección 3.2-bis) no tienen un
botón propio.** Se van cuando se va tu cuenta. Si quieres que se vayan por su
cuenta —antes, o sin eliminar nada más—, escríbenos y dilo. No preguntamos por
qué, las eliminamos en lugar de ocultarlas y no tocamos nada más de lo que
tienes en Tides.

**El registro de tu decisión sobre esas preguntas es otra cosa, y tiene su
propia vía.** No está amparado por tu consentimiento, así que retirar este no
lo retira a él; se apoya en un interés legítimo, y la manera de terminarlo es
oponerse conforme al **artículo 21**, por correo. Lo eliminamos. Lee antes los
últimos párrafos de la **Sección 3.2-bis**, porque eliminarlo también termina
con lo que hacía por ti: es la razón por la que las preguntas no vuelven a
ofrecértelas.

**Eliminar una entrada tampoco tiene botón.** Escríbenos e indica qué entrada.
Eliminamos: la entrada misma, con su instantánea del tiempo; las respuestas
escritas debajo de ella y las contestaciones que se les dieron; sus etiquetas, y
cualquier etiqueta que ninguna otra entrada tuya mencione; su elección sobre un
hilo; su registro de memoria; las lecturas escritas para ella; la frase suya que la lectura de otro día cita, cuando la lectura la vincula a la entrada; el vínculo por el que se retomó desde ella
un hilo mantenido en otro día; y los registros que *Lo que Tides va notando*
guarda como prueba ligada a esa entrada. No reescribimos lo que no está ligado a
una sola entrada: las conclusiones que *Lo que Tides va notando* ha sacado, la
carta semanal, cualquier texto de patrones elaborado a partir de varias
entradas y el texto generado de otra lectura que reutiliza palabras de la entrada sin vínculo con ella. *Lo que Tides va notando* borra sus conclusiones cuando la desactivas, y
eliminar tu cuenta lo elimina todo.

Para todo lo demás (oponerte a los informes de fallos, pedirnos que corrijamos
algo, pedirnos que limitemos el tratamiento, plantear una duda, etc.):

- Escribe a `hello@example.com`. Por favor, pon «Privacy request» en el
  asunto e incluye la dirección de correo asociada a tu cuenta de Tides.

Procuramos responder en el plazo de un mes desde la recepción de la solicitud,
como exige el artículo 12.3 del RGPD. Si tu solicitud es compleja, podemos
prorrogar ese plazo dos meses más y te diremos por qué.

Si no podemos verificar que la solicitud viene del titular de la cuenta, podemos
pedirte que la confirmes desde la dirección de correo asociada a tu cuenta. Si
esa dirección es un reenvío de **Hide My Email** de Apple, o si por cualquier
otro motivo no puedes escribir desde ella, dilo: te pediremos en su lugar algo
que solo el titular de la cuenta pueda saber, en vez de negarte un derecho por
cómo elegiste iniciar sesión (**Sección 3.1**).

---

## 9. Seguridad

Adoptamos medidas técnicas y organizativas razonables para proteger tus datos:

- **En tránsito.** Todo el tráfico entre la app de Tides, el servidor de Tides y
  nuestros subencargados del tratamiento va por HTTPS / TLS.
- **En reposo.** La base de datos Postgres está cifrada en reposo por Railway.
  Los tokens de actualización que te mantienen con la sesión iniciada en Tides
  (**Sección 3.8**) se almacenan como hashes de una sola dirección; el token en
  texto plano no se persiste nunca en nuestro servidor.
- **Tu contraseña, si tienes una.** Se almacena como un hash de **scrypt** con
  una sal aleatoria única para ti y con una marca de versión que lleva los
  parámetros del hasheo, de modo que este pueda reforzarse más adelante sin
  dejar a nadie fuera. Scrypt se elige frente a un hash simple a propósito: es
  deliberadamente lento y deliberadamente exigente en memoria, para que quien
  se llevara nuestra base de datos entera no pudiera recorrer a toda velocidad
  un diccionario de contraseñas habituales. Es de una sola dirección: no hay
  ninguna clave que lo revierta, y ninguna versión de este documento describirá
  nunca una. La contraseña en sí no se escribe nunca en nuestra base de datos,
  no se escribe nunca en un registro y no se queda en memoria más allá del
  instante que tarda en comprobarse. Lo que tú puedes hacer y nosotros no
  podemos hacer por ti: no reutilices una contraseña que uses en otro sitio. Un
  hash protege la contraseña; no puede proteger una contraseña que ya se ha
  filtrado del servicio de otra persona.
- **Los códigos de seis dígitos.** Se almacenan también como un hash de una
  sola dirección **con clave**, nunca como el número que enviamos (**Sección
  3.8-bis**). La clave vive en el entorno de nuestro servidor y no en la base
  de datos, así que una copia de la base de datos por sí sola no la lleva. Un
  número de seis dígitos es poca cosa para protegerla solo con un hash, y
  preferimos decirlo antes que dejar que la palabra «hash» haga más trabajo del
  que puede: lo que de verdad protege un código es que deja de funcionar en
  cuestión de minutos y que solo puede intentarse unas pocas veces antes de
  rechazarse.
- **La única excepción deliberada a eso, nombrada en lugar de enterrada.** Si
  iniciaste sesión con Apple, el **token de revocación** descrito en la
  **Sección 3.1** se almacena tal como Apple lo emitió: sin hash y sin cifrado
  adicional por nuestra parte. No puede aplicársele un hash: su finalidad entera
  es reproducirlo ante Apple cuando elimines tu cuenta, y un hash de una sola
  dirección no puede reproducirse. Lo que lo protege es el cifrado en reposo de
  la propia base de datos, el TLS en tránsito y el límite de acceso de abajo — y
  nada más. Nunca se usa para autenticar a nadie, nunca se envía a tu dispositivo
  y nunca lo lee ninguna otra parte. Exponemos aquí la excepción para que la
  frase anterior no quede en pie como si cubriera todo lo que hay en el servidor.
- **Acceso.** Solo Tiago Oliver Pinheiro Oliveira tiene acceso administrativo a
  la base de datos. Las consolas de los subencargados del tratamiento (Sentry,
  Google Cloud, Railway, OpenAI, Resend) están protegidas con autenticación de
  doble factor.
- **Secretos.** En el dispositivo, tus tokens de autenticación se guardan en el
  almacenamiento seguro cifrado de tu propio teléfono a través de
  `expo-secure-store`: el **Llavero** en iPhone, el **Android Keystore** en
  Android. En Android, el manifiesto bloquea los permisos de almacenamiento
  externo para que la app no pueda escribir datos por accidente en una ubicación
  compartida; en iPhone, el almacenamiento de una app queda confinado a su propio
  entorno aislado por el sistema operativo.

Ningún sistema es seguro al cien por cien. Si alguna vez tenemos conocimiento de
una violación de la seguridad de los datos que entrañe probablemente un riesgo
para tus derechos y libertades, se lo notificaremos a la AEPD en un plazo de 72
horas conforme exige el artículo 33 del RGPD, y te lo comunicaremos a ti
directamente sin dilación indebida conforme exige el artículo 34 del RGPD.

---

## 10. Menores y edad

Tides es para personas de **16 años o más**. Esa es la edad mínima de los
Términos de uso desde su versión 1.7, y se aplica vivas donde vivas. Es un
umbral propio, fijado por precaución porque tu diario puede contener
información sobre tu salud (**Sección 2-bis**). Es la edad que fija el
**artículo 8 del RGPD** cuando un país no ha elegido otra menor, está por
encima de la edad a la que la ley española permite a una persona consentir
por sí misma un servicio en línea (**14 años**, **artículo 7 de la
LOPDGDD**), y está por encima de la edad por debajo de la cual el **artículo
14 de la LGPD** exige en Brasil el consentimiento de un padre o una madre.
Hasta la versión 1.12 de esta política la edad mínima era de 13 años.

**No verificamos la edad de nadie.** Confirmas que tienes 16 años o más al
iniciar sesión, o al aceptar una versión actualizada de los Términos de uso y
de esta política. Cuando nos das una fecha de nacimiento, la rueda de fecha de
**Ajustes** no admite ninguna que te haga menor de 16 años. Hasta la versión
1.14 esto decía que la rueda se detenía en los 13 años; se detiene en los 16
desde que el mínimo pasó a ser 16 en la versión 1.12. Hasta la versión 1.14
decía además que la rueda estaba en el registro inicial, que ya no tiene
ninguna. Darla es opcional, así
que es un límite sobre un valor que eliges darnos y no una comprobación que
hagamos nosotros. Si una fecha de nacimiento que nos diste indica que tienes
menos de 16 años, Tides no te ofrece *Lo que Tides va notando* (**Sección
3.7-ter**) ni las preguntas opcionales (**Sección 3.2-bis**).

**Si creaste tu cuenta antes de la versión 1.12 y tienes menos de 16
años**, no puedes aceptar los Términos de uso y esta política actualizados.
Puedes exportar tu diario (**Sección 8**) y eliminar tu cuenta, o elegir
**Ahora no**, tras lo cual tu cuenta se elimina 30 días después (**Sección
2-bis**).

No conservamos a sabiendas datos de nadie menor de 16 años. Si eres padre,
madre o tutor y crees que tenemos datos de una persona menor de 16 años,
escribe a `hello@example.com` y eliminaremos la cuenta.

---

## 11. Transferencias internacionales de datos

Tus datos se tratan fuera del Espacio Económico Europeo en nuestro servidor y base de datos de Railway en Estados Unidos; también pueden llegar a otros destinatarios de la **Sección 6**:

- **Google LLC** (inicio de sesión) — Estados Unidos, al amparo del Marco de
  Privacidad de Datos UE-EE. UU. (Google es participante certificada en el DPF).
- **Apple Inc.** (Iniciar sesión con Apple, solo en iPhone) — Estados Unidos. Dos
  de las tres peticiones que nuestro servidor hace a Apple llevan algo que se
  refiere a ti: el canje de tu código de autorización de un solo uso en tu primer
  inicio de sesión, y la llamada de revocación cuando eliminas tu cuenta
  (**Secciones 3.1 y 6.1-bis**). Cada una lleva un token que identifica, ante
  Apple, una cuenta de Apple que Apple ya conoce; ninguna lleva nada de lo que
  escribiste. **No tenemos Cláusulas Contractuales Tipo con Apple para esto, y no
  hemos confirmado de forma independiente si Apple Inc. es participante
  certificada en el Marco de Privacidad de Datos UE-EE. UU., así que no
  reclamamos ninguna de las dos cosas.** Eso es una laguna que nombramos, en los
  mismos términos que la entrada de geocodificación de abajo, y no una garantía
  que estemos afirmando. Si prefieres que tu inicio de sesión no descanse en una
  posición que no hemos verificado, Iniciar sesión con Google también se ofrece
  en iPhone, y descansa en la certificación de Google en el Marco de Privacidad
  de Datos nombrada arriba.
- **OpenAI** (lectura diaria con IA, comprobación de las contestaciones a respuestas y comprobación de seguridad; la escritura de una grabación cuando dices una entrada en voz alta; llamadas astrológicas solo en Android; la ilustración semanal del cielo, que no lleva datos personales) — las peticiones de API pueden tratarse en Estados Unidos. Su Acuerdo de Servicios público incorpora un DPA con Cláusulas Contractuales Tipo de la UE. No hemos verificado una evaluación de impacto de la transferencia terminada. Desde la versión 1.12, la condición para las categorías especiales es el consentimiento explícito de la Sección 2-bis; la cuestión del artículo 33 de Brasil sigue en revisión interna (Secciones 6.4, 6.4-bis y 7.1).
- **RevenueCat, Inc.** (gestión de derechos de acceso de Tides+ inactivo) — Estados Unidos. Sus condiciones públicas incorporan un DPA con Cláusulas Contractuales Tipo de la UE. Tides+ no tiene una pantalla de compra activa en iPhone; consulta la Sección 6.6.
- **Resend, Inc.** (correo de la cuenta) — empresa estadounidense; no hemos verificado de forma independiente la región de almacenamiento elegida para esta cuenta y es posible el acceso de su personal desde Estados Unidos. Sus condiciones públicas incorporan un DPA con Cláusulas Contractuales Tipo de la UE. No hemos verificado una evaluación de impacto de la transferencia terminada; consulta la Sección 6.6-bis.
- **Railway** (servidor y base de datos Postgres) — Estados Unidos (`us-west2`, California), con datos de cuenta, diario, sueños, decisiones sobre ensayos y *Lo que Tides va notando*. No hemos verificado un DPA/CCT suscrito con Railway ni un mecanismo del artículo 33 de Brasil para este despliegue. El modelo público de DPA de Railway indica que no hay datos de categoría especial; sigue sin resolverse si se ajusta a los datos del diario y a las posibles inferencias de salud de Tides.
- **Sentry** — Unión Europea (Fráncfort); sin transferencia fuera del EEE.
- **Open-Meteo** — Unión Europea; sin transferencia fuera del EEE. Esto cubre
  todos los flujos descritos en la **Sección 6.5**: la consulta del tiempo que
  hace nuestro servidor con tu propia coordenada, las consultas del cielo
  compartido que hace nuestro servidor con los puntos centrales de las casillas
  (**Sección 3.4**) y la búsqueda de nombres de lugar que hace tu teléfono.

Hay una revelación más que corresponde a esta sección aunque no sea una
transferencia que hagamos *nosotros*, porque que una coordenada llegue a una
empresa estadounidense es una cuestión transfronteriza lleve la etiqueta que
lleve quien la recibe:

- **Apple Inc. y Google LLC** (convertir una coordenada en el nombre de un lugar
  — **Secciones 3.4 y 6.7**). La coordenada la envía el sistema operativo de tu
  teléfono, no nosotros y no a través de nuestro servidor. Las dos empresas están
  establecidas en Estados Unidos y las dos operan además infraestructura en la
  UE; no podemos ver cuál de ella responde a una petición determinada. Como esto
  no es un tratamiento realizado siguiendo nuestras instrucciones, **no hay
  Cláusulas Contractuales Tipo entre nosotros y ninguna de las dos empresas para
  ello, y no hay ningún mecanismo de transferencia que podamos aportar si se nos
  solicita.** Eso es una laguna que nombramos, no una garantía que reclamemos.
  Google LLC está certificada bajo el Marco de Privacidad de Datos UE-EE. UU. —la
  base en la que se apoya el inicio de sesión de arriba— pero no hemos confirmado
  de forma independiente si esa certificación cubre una petición de
  geocodificación del sistema, y no hacemos ninguna afirmación sobre la posición
  de Apple Inc. aquí. Lo que sí podemos darte en su lugar es el medio de evitar
  la comunicación por completo, que describe la **Sección 3.4**: no concedas el
  permiso de ubicación y escribe tu lugar en vez de tocar *Usar mi ubicación*.

Puedes pedir una copia del mecanismo de transferencia en el que nos apoyamos
para cualquiera de los subencargados del tratamiento anteriores escribiendo a
`hello@example.com`.

---

## 12. Cambios en esta política

Esta es la versión **1.16.1**. La fecha de última actualización de arriba se aplica a los tres idiomas.

**Qué cambió en la 1.16.1.** Los cambios de abajo y correcciones que describen la interpretación tentativa de la lectura del día, las etiquetas que recibe y guarda, la entrada de origen más antigua de un hilo retomado, el inicio de sesión con contraseña y el registro de peticiones del servidor. Estas correcciones describen tratamientos existentes; no introducen nuevas recogidas, destinatarios ni finalidades y no cambian ninguno de tus derechos.

- **Decir una entrada en voz alta pasa ahora siempre por OpenAI (Sección 3.2-quinquies, En resumen, Secciones 3.12, 6.4 y 11).** La versión 1.16 describía dos maneras de escribir una entrada dicha en voz alta: en tu teléfono, donde el audio no salía de él, y a través de OpenAI. La primera se ha retirado. Siempre que pulsas Hablar, la grabación se envía a través de nuestro servidor a OpenAI para que la escriba, y Hablar se ofrece solo mientras las lecturas con IA están activadas. Todo lo demás es como lo describía la 1.16: no almacenamos ni registramos la grabación en nuestros servidores, la tabla de conservación publicada por OpenAI indica que ese servicio no conserva contenido para supervisar abusos, las palabras solo se convierten en entrada cuando guardas, el límite diario de 15 minutos y sus registros no cambian, y Tides ya no pide el permiso de reconocimiento de voz de iPhone. **Por qué no se debe un aviso nuevo.** La versión de Hablar que la 1.16 describía en el dispositivo nunca estuvo disponible para una cuenta corriente: Hablar solo estaba activado para la cuenta de la persona que dirige Tides, y la versión de la app que lo introduce no se ha publicado. El aviso de la app para la 1.16 aún no se ha mostrado a nadie, y ahora dice que la grabación se envía a OpenAI. El aviso existente de la 1.16, cuando se muestra, y la información que aparece antes de grabar describen ahora la función exclusivamente en la nube.
- **Correcciones.** Dos afirmaciones de versiones anteriores eran inexactas y se corrigen aquí. Primera, una petición repetida de la misma grabación no siempre evita un segundo envío a OpenAI: la caché de diez minutos de las palabras devueltas puede perder una entrada (tras un fallo, cuando está llena o cuando nuestro servidor se reinicia), y entonces la grabación puede enviarse otra vez y se cuenta de nuevo para el límite diario (**Sección 3.2-quinquies**). Segunda, el glosario nombraba a Railway, Sentry, OpenAI y RevenueCat como subencargados; Resend, descrito en la **Sección 6.6-bis**, también lo es.
- **Palabras.** La app usa ahora una palabra para cada cosa: lo que escribes es una **entrada**, lo que Tides te devuelve sobre una entrada es una **lectura**, y la pieza que Tides escribe una vez por semana es la **carta**. El control de **Ajustes → Tus datos** que se llamaba **Reflexiones con IA** se llama ahora **Lecturas con IA**, y la elección del primer uso en iPhone dice **Permitir lecturas con IA**. Esta versión cambia las palabras para que coincidan, en toda esta política salvo en este historial. No cambia nada de lo que recogemos, quién lo recibe, para qué, cuánto tiempo lo conservamos ni tus derechos: el mismo interruptor hace lo mismo y cubre el mismo tratamiento que antes. También corrige tres afirmaciones que ya eran inexactas en la 1.16 y antes. Primera: la comprobación de la contestación a una respuesta recibe también la pregunta de la lectura, cuando la lectura hacía una; habíamos dicho que no recibía la lectura (**Secciones 3.7-quater, 6.4 y En resumen**). Segunda: la carta semanal envía el texto de cada entrada tal como lo escribiste, pero acortado con puntos suspensivos donde haga falta para caber en un límite compartido de 3.500 caracteres para la semana, no siempre completo (**Sección 6.4**). Tercera: la tabla de conservación publicada por OpenAI no indica conservación para supervisión de abusos ni de estado de la aplicación para el *endpoint* de la comprobación de seguridad (`/v1/moderations`), así que los 30 días que habíamos indicado para él no se aplican (**Secciones 6.4 y 6.4-bis**). Ninguna de las tres cambia lo que decidimos enviar, a quién ni para qué. La primera nombra un elemento más que la llamada ya llevaba, al mismo destinatario y con el mismo fin; la segunda y la tercera describen menos datos y menos conservación de lo que habíamos dicho. Las versiones de la app publicadas antes de esta siguen mostrando los nombres antiguos. En las entradas de abajo, que conservan las palabras que usaban cuando se escribieron, **Reflexiones con IA** es el control que ahora se llama **Lecturas con IA**, una **reflexión semanal** es la carta semanal, y una **reflexión** o una **frase de reflexión** son las palabras de una entrada. Según la regla del final de esta sección, el cambio de palabras es una corrección de tercer dígito y no se debe por él ningún aviso nuevo en la app.

**Qué cambió en la 1.16.** Puedes decir una entrada en voz alta, y esta versión describe lo que eso envía y conserva. La versión 1.16 es una versión principal y lleva aviso en la app, porque añade una vía por la que algo que dices puede llegar a OpenAI y que las versiones anteriores no tenían.

**Lo que Tides hace ahora.**

- **Decir una entrada en voz alta** (nueva **Sección 3.2-quinquies**; **En resumen, Secciones 3.12, 5, 6.4 y 11**). En el registro puedes hablar en lugar de teclear. (Tal como se publicó, esta versión describía también una vía en la que el audio se quedaba en tu teléfono; la versión 1.16.1 la retiró antes de que llegara a ninguna cuenta corriente, y ahora la grabación se envía siempre, como dice la Sección 3.2-quinquies.) Con las reflexiones con IA activadas, la grabación se envía a través de nuestro servidor a OpenAI para que la escriba; Tides no la almacena ni la registra en sus servidores, y la tabla de conservación publicada por OpenAI indica que el servicio de transcripción no conserva contenido para supervisar abusos ni como estado de la aplicación. Las palabras van al cuadro de la entrada y se convierten en una entrada guardada solo cuando guardas; las palabras sin guardar pueden conservarse en tu teléfono como explica la Sección 3.2. El permiso del micrófono se pide solo la primera vez que usas Hablar. Nuestro servidor conserva, hasta dos días, un recuento de los segundos que has hecho escribir, con la hora a la que nuestro servidor aceptó una grabación mientras se escribe, y un registro breve de cada grabación que acepta enviar a OpenAI, sin tu identificador de cuenta, para aplicar un límite de 15 minutos de voz al día, contado sobre la duración que mide de cada grabación, y un límite de grabaciones escritas a la vez. Nuestro servidor guarda además las palabras devueltas en memoria, con una clave de petición, durante un máximo de diez minutos desde el inicio de la petición, para que una petición repetida pueda reutilizarlas mientras esa entrada de caché siga disponible (de lo contrario, la grabación puede enviarse otra vez a OpenAI). La vía a través de OpenAI llega a las cuentas por etapas.

**Correcciones.**

- La **Sección 3.12** decía que Tides no solicita ni lee el micrófono. Es cierto hasta que pulsas Hablar, y el punto ahora lo dice.

**Qué cambió en la 1.15.1.** Una corrección y una frase.

- **La Sección 3.7-ter** distingue ahora la elección diaria del servidor de las versiones anteriores, que muestran hasta dos frases a la vez.
- **La Sección 3.4** dice ahora que, cuando se envía una entrada a la app, nuestro servidor calcula a partir de su lugar guardado y su hora la hora local a la que se escribió, solo para que la app elija la imagen decorativa de la entrada.

La primera corrige una frase que no era exacta para algunas versiones de la app. La segunda nombra un uso de datos que ya teníamos, que no guarda nada nuevo, no envía nada a nadie y no cambia ninguno de tus derechos. Según la regla del final de esta sección, ambas son correcciones de tercer dígito y no corresponde un nuevo aviso en la app.

**Qué cambió en la 1.15.** Las notificaciones se ofrecen en otro sitio, las respuestas se comprueban con tus propias palabras, una IA dibuja una ilustración semanal del cielo y se corrigen varias frases.

**Qué hace Tides ahora.**

- **Una ilustración semanal del cielo** (nueva **Sección 3.6-bis**; **Secciones 2, 5, 6.4 y 11**). En Android, con la astrología activada, una vez a la semana Tides hace que un modelo de imágenes de OpenAI dibuje una ilustración del cielo de esa semana, igual para todo el mundo y sin ningún dato sobre ti; una segunda llamada la comprueba. Tu teléfono la descarga de nuestro servidor, que recibe la semana y la dirección de red del teléfono. Se activa por etapas; hasta entonces la app muestra sus ilustraciones fijas. La tarjeta para compartir no la usa.
- **Las notificaciones se ofrecen una sola vez, en la página de un día recién guardado** (**Secciones 3.9 y 4**). El registro inicial ya no tiene un paso de Notificaciones. Las mismas tres filas se ofrecen una vez, al final de la página del día de una entrada que guardas después de abrir Tides por primera vez. Las filas, la línea de cada una, que solo el recordatorio diario empieza activado, el límite compartido y que no se guarda nada como activado hasta que tocas **Guardar esto** y el dispositivo lo permite siguen como estaban. Una cuenta creada con una versión anterior que no había terminado el registro inicial anterior también la recibe, una vez; nada de lo que hubiera elegido se cambia. La app guarda en el teléfono tres marcas de una sola palabra para ello (**Secciones 3.9 y 5**).
- **Una comprobación de cada contestación con tus palabras** (**En resumen, Secciones 3.7-quater y 6.4**). Cuando OpenAI escribe la primera contestación a una respuesta tuya, hasta dos llamadas más la comprueban con tu entrada y tu respuesta antes de que la veas. La descripción de la 1.14 no lo decía.

**Lo que muestra la app.**

- **La ciudad ya no se muestra en la página del día** (**Sección 3.4**). Sigue guardada con la entrada y en tu exportación; las versiones anteriores de la app todavía la muestran.
- **El registro inicial ya no pide un nombre** (**Sección 3.1**). Puedes añadir uno en Ajustes → Cuenta → Nombre.
- **La tarjeta del horóscopo semanal** lleva ahora una ilustración del cielo nocturno elegida por la semana en lugar de una luna pequeña (**Sección 3.13**). No sale de tu carta ni de tus datos.

**Correcciones.**

- **La Sección 3.13** decía que la tarjeta iba sobre una luna pequeña y no enumeraba todo lo que lleva. La lista ya está completa.
- **La Sección 3.3** decía que, al eliminar tus datos de nacimiento, todo lo demás de tu cuenta permanece exactamente igual. La eliminación también borra nuestra copia en caché del texto general del cielo del día.
- **La Sección 12, versión 1.14,** decía que la app muestra el lugar en la línea de lugar del día. Ya no lo hace.
- **La Sección 6.4** nombraba modelos que ya no escribían la lectura del día y no nombraba el que comprueba las contestaciones. Ahora describe cada tarea sin vincular la información a un modelo concreto.
- **El resumen de cambios que muestra la app** describía la fecha de nacimiento como nuestra puerta de edad. No lo es (**Sección 10**).

**Por qué una versión principal, con aviso.** Esta versión describe un uso nuevo de OpenAI (una imagen dibujada a partir del cielo, sin nada sobre ti), una llamada más sobre tus palabras (la comprobación de cada contestación, que vuelve a enviar a OpenAI tu entrada y tu respuesta) y un sitio nuevo para la invitación a las notificaciones. Eso cambia cómo se usan tus datos, así que, conforme a la regla del final de esta sección, se te muestra la pantalla con **Aceptar** y **Ahora no**. Ninguna empresa nueva recibe nada: OpenAI ya recibe lo que enumera la **Sección 6.4**. Una versión de Tides publicada antes de esta no puede mostrar la pantalla ni la invitación y sigue funcionando; se te pregunta la primera vez que abras una versión que sí pueda.

**Qué cambió en la 1.14.** Tides ahora lee más de lo que escribes y te muestra más de ello, y el registro inicial es más corto. Esta versión describe ambas cosas y corrige varias frases que no eran exactas.

**Qué guarda y qué envía Tides cuando escribes.**

- **La lectura del día se escribe de otra manera** (**Secciones 3.7 y 6.4**). Ya no lleva una comparación con tu entrada anterior ni unos pocos hechos de tus entradas anteriores. Recibe hasta dos pasajes breves de entradas anteriores de los últimos sesenta días, palabra por palabra, cuando comparten un tema con la de hoy, y los títulos, los comienzos y las preguntas de tus últimas lecturas. Puede citarte de vuelta una frase de esos pasajes. Se guarda por partes, con un valor sí/no que indica si trató el día como uno muy difícil (una lectura de nuestra lista de alternativas se guarda como un título y un cuerpo).
- **Etiquetas en cada día y un hilo mantenido** (nueva **Sección 3.7-quater**, **Secciones 3.2 y 3.7-bis**). Tides saca de una entrada unas pocas etiquetas (temas, personas, lugares), cada una con el fragmento breve, palabra por palabra, en el que se apoya, y las muestra en la página del día, donde puedes quitar cualquiera. Los nombres de otras personas de las que escribes pueden convertirse en etiquetas (**Sección 3.2**). La llamada que hace el registro envía además, en una sola línea, los nombres y lugares que has usado en entradas anteriores. Esto ocurre en nuestro servidor con cada entrada que escribes con las reflexiones con IA activadas, sea cual sea la versión de la app que la escribió.
- **Respuestas** (**Secciones 3.7-quater, 6.4 y 6.4-bis**). Puedes contestar a una lectura, hasta dos veces. La primera contestación puede escribirla OpenAI a partir de tu entrada, la lectura y tu respuesta, y entonces devuelve lo que dijiste sin ninguna pregunta; se usa en su lugar una línea fija cuando el proveedor falla o Tides no tiene capacidad en ese momento, y una respuesta marcada no recibe contestación; la segunda es siempre una línea fija que ningún modelo escribe. Las dos respuestas pasan primero por la comprobación de seguridad.
- **Una pasada sobre entradas anteriores, una vez** (**Sección 3.7-bis**). Poco después de publicarse esta versión, las entradas con texto de los noventa días anteriores que ya tienen un registro se envían una vez más a OpenAI, para darles etiquetas, de las cuentas que escribieron en los cinco días anteriores a la ejecución.
- **Una reflexión más larga y más palabras sin guardar en tu teléfono** (**Sección 3.2**). Una reflexión puede contener ahora hasta 5.000 caracteres, y las palabras sin guardar se conservan en tu teléfono en cuatro situaciones en lugar de una, más un almacén propio para las palabras de un sueño en conflicto.

**Qué muestra la app, y qué conserva en el teléfono** (**Secciones 2, 3.2, 3.2-ter, 3.3 a 3.7-quater, 3.9 y 6.4**).

- La pantalla que en versiones anteriores de la app y de este documento se llamaba **Journey** (**Viaje**, **Caminho**) se llama ahora **Journal** (**Diario**, **Diário**). El nombre cambia en todo el documento; nada de lo que contiene cambió por ello.
- **El cielo.** La página del cielo a la que se llega desde Ecos es ahora la página de astrología, y su puerta solo aparece cuando la astrología está en vigor. Las tarjetas de la luna, la luz, el calor y la sala han desaparecido de las versiones actuales de la app. El tiempo, la luna, la luz y el lugar se siguen guardando con cada entrada y están en tu exportación, y la app los muestra solo donde dicen algo (en una lectura, en un patrón, en la línea de lugar del día). El cielo de la sala de la **Sección 3.4** se sigue calculando cuando una versión anterior lo pide; las nuevas ya no lo piden.
- **La reflexión semanal** se escribe para toda cuenta con las reflexiones con IA activadas, en cualquiera de los dos teléfonos (**Sección 6.4**). Nunca estuvo limitada a Android; este documento decía solo Android. iPhone ahora la muestra cuando se escribió sin la capa de astrología.
- **Sueños** (**Sección 3.2-ter**): hasta 5.000 caracteres; el interruptor se llama **Sueños**; el Diario lo ofrece una vez; las palabras de un sueño que choca con otro guardado se conservan en el teléfono en un almacén propio. Nada de los sueños llega a OpenAI.
- **Una segunda vía a los ajustes de astrología en Android** (**Sección 3.3**): una tarjeta en Ecos.
- **El registro de memoria** guarda una huella de un solo sentido de la reflexión de la que salió (**Sección 3.7-bis**). **Ecos** lista tus últimos temas, con las palabras en que se apoya cada uno, tus personas y lugares como nombres, y hasta dos hilos abiertos (**Sección 3.7-quater**).
- **Las notificaciones** (**Sección 3.9**) se describen ahora a partir de lo que hace la app: qué dispara **Novedades en Ecos**, que **Un momento para escribir** se planifica como mucho una vez al día y se omite en los días con un aviso lunar programado, y el límite compartido.
- **La pasada única sobre entradas anteriores** solo alcanza a las cuentas que escribieron en los cinco días anteriores a su ejecución (**Sección 3.7-bis**).

**Registro inicial y notificaciones** (**Secciones 3.3, 3.9, 4 y 6.5**). El registro inicial ya no pregunta por la astrología, los datos de nacimiento ni tu ubicación; esas elecciones se hacen en Ajustes, y el compositor te pide la ubicación cuando escribes. Su paso de Notificaciones muestra tres filas y solo el recordatorio diario empieza activado. Los avisos de fase lunar y de algo nuevo en Ecos comparten un único presupuesto de dos por semana, y nunca los dos el mismo día local; el recordatorio diario se planifica como mucho una vez al día y se omite en los días con un aviso lunar programado.

**Correcciones.**


- La **Sección 3.7-bis** decía que el registro «contiene cinco cosas y ninguna más» y que tu reflexión no está dentro. También lleva una marca de la versión de la extracción, y las etiquetas que se guardan junto a él contienen fragmentos palabra por palabra.

- La **Sección 3.1** decía que eliges el idioma y el tema en el registro inicial. El idioma se toma de tu teléfono y ambos se cambian en Ajustes.
- La **Sección 10** decía que la rueda de fecha de nacimiento está en el registro inicial. Está en Ajustes, y se detiene en los 16, como desde la versión 1.12.
- La **Sección 6.4 y la lista «En resumen»** decían que tu nombre, tu correo, tu cuenta, tus datos de nacimiento y tus coordenadas nunca van a OpenAI. No los añadimos como campos propios, pero lo que escribes puede contenerlos, y va tal cual.
- La **Sección 3.9** decía que Tides se atiene a como mucho una notificación al día. Ya no lo dice: los avisos de fase lunar y de algo nuevo en Ecos comparten un presupuesto semanal, y el aviso de signo lunar y el recordatorio diario quedan fuera de él.

- La **Sección 6.4-bis** no decía qué ocurre cuando la comprobación de seguridad no puede terminar. Ahora lo dice.
- **Varias frases decían «hasta esta versión»** y ahora nombran la versión a la que se referían.

**Por qué una versión principal, con aviso.** Esta versión guarda cosas nuevas sobre ti (etiquetas, fragmentos, nombres de personas y lugares, respuestas), envía cosas nuevas a OpenAI (pasajes de tus entradas anteriores, nombres, tus respuestas) y lee una vez más tus entradas anteriores. Eso cambia lo que recogemos y cómo se usa, así que, conforme a la regla del final de esta sección, se te muestra la pantalla con **Aceptar** y **Ahora no**. Ninguna empresa nueva recibe nada: OpenAI ya recibe lo que enumera la **Sección 6.4**. Una versión de Tides publicada antes de esta no puede mostrar la pantalla, y se te pregunta la primera vez que abras una que sí pueda; las etiquetas se sacan en nuestro servidor de toda entrada, sea cual sea la versión que la escribió, así que quien use una versión anterior las tiene guardadas sin verlas.

**Cuatro correcciones más, recogidas aquí.** Se prepararon como una versión 1.13.1 aparte, un tercer dígito sin aviso en la app, porque no cambian nada de lo que recogemos, ni quién lo recibe, ni ninguno de tus derechos. La versión 1.14 se publica en la misma entrega, así que la 1.13.1 nunca se publicó y se hacen aquí.

- La **Sección 3.7-bis** decía que el registro de memoria lo produce la misma llamada a OpenAI que escribe tu lectura diaria. Lo produce una llamada propia, hecha junto a ella.
- La **Sección 6.4** nombraba `gpt-4o-mini`. La lectura diaria y el registro se ejecutan en `gpt-4.1-mini`, y la reflexión semanal, el horóscopo semanal y la historia natal en `gpt-4.1`.
- La **Sección 10** decía que la rueda de la fecha de nacimiento se detiene en los 13 años. Se detiene en los 16, y así es desde la versión 1.12.
- Las **Secciones 2-bis, 3.2-bis, 3.2-ter, 3.3, 3.7-bis, 3.7-ter, 3.14, 5 y 8** describían copias de seguridad de la base de datos y un plazo de hasta 30 días en el que lo eliminado saldría de ellas. Esas frases se han quitado. Lo que esta política dice sobre la eliminación se mantiene: tus datos se retiran de la base de datos activa de inmediato (**Sección 5**).

**Qué cambió en la 1.13.** Dos cosas: un dato nuevo que guardamos, y una
página que esta política debería haber descrito hace tiempo.

**Qué versión de la app usas.** Cada petición que la app hace a nuestro
servidor ya llevaba su plataforma y su número de versión. Ahora los guardamos
en tu cuenta, una fila por cada plataforma y versión, con la primera y la
última vez que la vimos, para saber cuándo una versión antigua de Tides ha
dejado de usarse antes de cambiar algo que necesita. La nueva **Sección
3.8-ter** lo explica: se basa en nuestro interés legítimo, está en tu
exportación, puedes oponerte y se elimina con tu cuenta.

**La página en la que contamos cómo se usa Tides.** Desde junio de 2026, una
página privada que solo usa Tiago cuenta cómo se usa Tides, a partir de los
datos que ya guarda, y enumera las cuentas con su actividad. Esta política no
la describía. El resumen del principio y la **Sección 3.12** decían que no
medimos la retención ni el uso de las funciones, que no construimos embudos
ni cohortes y que los únicos recuentos que hacemos son dos sobre *Lo que
Tides va notando*. La página contaba las vueltas y las cohortes semanales
desde junio de 2026, y las funciones activadas y los primeros registros desde
septiembre de 2026; desde junio contaba también las palabras de ánimo y las
intensidades, y enumeraba la dirección de correo, la actividad y el signo
solar de cada cuenta. Esas frases fueron falsas durante todo el tiempo en que
estuvieron publicadas. Esta versión añade a la página recuentos de sueños, de
registros de memoria, de conjuntos de respuestas a las preguntas y de *Lo que
Tides va notando*, ninguno de los cuales se muestra cuando describiría a entre
una y cuatro personas, y la última versión de la app que usó cada cuenta. La
nueva **Sección 3.15** lo explica todo: qué cuenta, qué oculta cuando las
cifras son pequeñas, la lista de cuentas, lo que nunca lee (ninguna
reflexión, ningún sueño, ninguna respuesta y nunca la marca de seguridad),
las bases en que se apoya y cómo quedar fuera. La **Sección 3.7-ter** nombra
ahora los recuentos sobre *Lo que Tides va notando* tal como se hacen, que no
son los dos que decía que podríamos hacer. Las **Secciones 2-bis, 3.2-bis,
3.2-ter, 3.7-bis, 3.8, 3.10, 3.12, 3.14, 7 y 8**, y el resumen del principio,
cambian para coincidir.

**Por qué es una versión nueva, con aviso, y no un tercer dígito.** Ahora guardamos algo
nuevo sobre ti, la versión de la app que usas, y la página lee lo que
tratamos como información sobre tu salud para un fin que esta política no
había nombrado. Las dos cosas cambian lo que recogemos y cómo se usa, así que,
según la regla del final de esta sección, se te muestra la pantalla con
**Aceptar** y **Ahora no**. Ninguna empresa nueva recibe nada, y no se envía
nada nuevo a nadie.

**Con ella van cuatro correcciones.** El resumen del principio decía «hasta
esta versión» de un cambio que se hizo en la versión 1.8; ahora nombra la
1.8. También decía «No vendemos ni cedemos tus datos»; ahora dice que no
los vendemos ni los cedemos con fines publicitarios, y remite a la **Sección
6** para saber quién los recibe. La **Sección 2-bis**, que describía la
pantalla solo para la versión 1.12, ahora la describe para la versión que la
pida. Y la **Sección 3.8** incluía «una cadena opcional de identificación del
navegador o cliente (*user-agent*)» entre lo que guarda una sesión; Tides
nunca ha rellenado ese campo, y la sección ahora lo dice.

**Qué cambió en la 1.12.** Cambian dos cosas en cómo funciona Tides, y esta
política cambia con ellas. Una es cómo aceptas lo que describe; la otra, una
función nueva y opcional.

**Cómo aceptas, y la información sobre tu salud que hay en tu diario.**
Hasta esta versión, esta política basaba tu diario solo en el contrato
(artículo 6.1.b) del RGPD) y decía abiertamente, en las **Secciones 3.2,
3.2-ter, 3.7-bis, 6.4-bis, 7.1 y 11**, que no había resuelto la condición
distinta para la información sobre la salud que puede contener tu diario
(artículo 9 del RGPD; artículo 11 de la LGPD). Esta versión la resuelve. Por
precaución, tratamos tu diario, y lo que Tides calcula a partir de él sobre
ti, como información sobre tu salud, y la condición en la que nos basamos es
tu **consentimiento explícito**, dado al aceptar los Términos de uso y esta
política. Una cuenta nueva lo da al iniciar sesión. A una cuenta creada antes
de esta versión se le muestra, una vez, una pantalla en la app que explica lo
que ha cambiado, con **Aceptar** y **Ahora no**. **Ahora no** te deja leer tu
diario durante 30 días, y después se elimina tu cuenta. Ahora guardamos un
registro de qué versión aceptaste y cuándo, y de la fecha en que elegiste
**Ahora no**. La nueva **Sección 2-bis** lo expone todo, también cómo
retirarlo; las secciones que llamaban no resuelta a esa condición remiten
ahora a ella. No ha cambiado lo que esta política dice sobre las
transferencias fuera del EEE y de Brasil, ni sobre dónde está nuestro
servidor.

**Lo que Tides va notando.** Una función nueva, desactivada hasta que la
actives. Con las semanas mira tus registros en busca de unos pocos tipos de
cambio y te devuelve cada uno como una frase con la que puedes reconocerte o
que puedes dejar a un lado. La nueva **Sección 3.7-ter** dice qué lee (la
palabra de ánimo que eliges, dónde queda en el dial, cuándo hiciste el
registro y los temas de tus registros de memoria, en los 180 días
anteriores), qué guarda (las conclusiones, los registros en los que se apoya
cada una, tus respuestas, qué frases se te mostraron y la elección del día
para **Ecos**), que solo tú la ves y que no interviene ninguna IA, que al
desactivarla se borra al instante, qué contiene tu exportación, y los dos
recuentos de todo Tides que podemos hacer sobre ella. El registro de memoria
(**Sección 3.7-bis**) gana un tercer uso, los temas que contiene. La
**Sección 3.2** la enumera como una cuarta cosa que se calcula a partir de
tus entradas, y las **Secciones 3.2-bis, 3.2-ter, 3.10, 3.12, 5, 7, 7.1, 8 y
11** cambian en consecuencia.

**La edad mínima pasa a ser 16 años** (**Sección 10**). Era de 13.

**Por qué es una versión principal, con aviso.** Cambia la condición en la
que nos basamos para tu diario, añade tratamientos sobre ti y datos que
guardamos, y añade una forma en que puede terminar una cuenta: su eliminación
30 días después de **Ahora no**. No se envía nada nuevo a nadie, y ninguna
empresa nueva recibe nada.

**Una corrección menor viaja con ella.** En la **Sección 3.2-ter** quedaba
una nota de redacción entre corchetes, delante de la frase sobre cambiar un
sueño el mismo día. Se ha quitado; la frase ya era cierta, y la versión
inglesa nunca llevó esa nota.

**Qué cambió en la 1.11.1.** Dos correcciones. La primera es de la clase que
este documento ya ha tenido que hacer antes: un pasaje que te decía que algo
no se guardaba.

La **Sección 6.4**, en *Junto a tu entrada*, decía que la línea de hechos
sacados de tus propias entradas anteriores que va con tu lectura del día «no
se guarda», y la **Sección 3.2** decía que «no se almacena como nada
propio». No guardamos la línea tal como se envió. Sí guardamos los hechos
que contiene. Desde que esos hechos empezaron a ir con tu lectura del día,
en la versión 1.10, cada lectura diaria de una reflexión escrita se ha
guardado con el contexto con el que se escribió (**Sección 3.7**), y ese
contexto los contiene: cuántos días hace que elegiste por última vez la
misma palabra de ánimo, y si aquello fue también en la misma franja del día
o con el mismo tipo de tiempo; si tus últimas tres entradas se sintieron con
más o con menos fuerza que la de hoy; y la palabra clave breve de un asunto
que ha aparecido en las entradas de este mes, y en cuántas de ellas. Se
conservan mientras se conserve la lectura, están en tu exportación y se
eliminan con la entrada o con tu cuenta. Las **Secciones 3.2, 3.7 y 6.4**
ahora lo dicen. El resumen del principio de este documento solo nombraba dos
cosas que derivamos de tus entradas y guardamos, y ahora nombra también
estos hechos. También corrige la afirmación de que guardamos el dibujo en
sí: tu teléfono lo calcula cada vez. La **Sección 3.7** describía además el
contexto guardado de una lectura diaria como tu entrada y el contexto del
cielo de ese día; ahora nombra también el momento en que escribiste y la
comparación con una entrada anterior, que también se guardaban con ella.
También aclara el contexto distinto que se guarda cuando dejas la reflexión
vacía.

La segunda está en la **Sección 3.2**, que decía que no extraemos
inferencias de salud más allá de la comprobación de seguridad, y que esa
comprobación es el único lugar donde derivamos de tu reflexión una señal
relevante para la salud. Ninguna de las dos cosas era exacta. El registro de
memoria de la **Sección 3.7-bis**, que este documento ya trataba como datos
del artículo 9, se deriva de tu reflexión, y una de las líneas breves de las
pantallas **Diario** y **Ecos** compara tus palabras de ánimo recientes con
las anteriores. Las dos frases lo dicen ahora. Nada de lo que recogemos ha
cambiado.

**Por qué un tercer dígito y no uno de los primeros.** Conforme a la regla
del final de esta sección, las dos son correcciones: cada una describe un
tratamiento que ya se estaba haciendo y que estaba mal descrito. Ninguna
cambia nada de lo que recogemos, de quién lo recibe, de cuánto tiempo se
conserva ni de tus derechos. Los hechos que van junto a tu entrada ya se
guardaban en el mismo sitio, durante el mismo tiempo, antes de esta versión.
El registro de memoria y la línea de las pantallas **Diario** y **Ecos** se
hacían igual antes de esta versión que después de ella, y este documento ya
trataba el registro de memoria como datos del artículo 9. Así que: un tercer
dígito, y ningún aviso dentro de la app.

**Qué cambió en la 1.11.** Las Secciones 2 y 3 describen ahora las diferencias entre plataformas: la app para iPhone es un diario sin astrología ni pasos de datos de nacimiento; la capa astrológica opcional mencionada en otros lugares solo corresponde a Android. La elección inicial en iPhone sobre compartir los datos del registro con OpenAI se distingue del valor activado de serie en Android. Las Secciones 3.2-ter, 3.2-quater y 3.14 describen el diario de sueños opcional, la escritura opcional en la app Salud y las decisiones sobre ensayos. La Sección 3.4 nombra el lugar aproximado y la luz guardados con una entrada nueva, la consulta más precisa del nombre en el teléfono y el punto redondeado que se nos envía. También se corrigen las copias locales de entradas y los widgets. Las cuestiones pendientes del artículo 9 del RGPD y del artículo 11 de la LGPD se nombran sin presentarlas como resueltas.

**Corrección de una afirmación anterior sobre el almacenamiento.** Las versiones hasta la 1.10 decían que el servidor y la base de datos Postgres de Railway estaban en la región `eu-west` de la UE. El manifiesto actual de producción indica `us-west2`, en California, Estados Unidos. Las Secciones 3, 6.2 y 11 indican ahora ese lugar. No hemos verificado un DPA/CCT suscrito con Railway ni un mecanismo de transferencia del artículo 33 de la LGPD para este despliegue, por lo que no afirmamos que exista. La afirmación del historial de la 1.9.2, más abajo, de que se había verificado la ubicación en la UE era errónea; se conserva como historial con esta corrección expresa. Se trata de un hecho descubierto, no de un traslado nuevo de los datos.

**Versión anterior 1.10.** La fecha de **última actualización** está en la
cabecera de este documento.

**Qué cambió en la 1.10.** Tu lectura del día se escribe ahora a partir de
más cielo y de unos pocos hechos sobre tus propias entradas anteriores, y a
partir de menos de lo que iba antes. La **Sección 6.4** se modifica para
decir exactamente qué viaja ahora a OpenAI con ella, y esta entrada es el
relato llano.

**Qué va ahora, que antes no iba.** El tiempo a tu alrededor, en palabras y
no en cifras —qué hacía el cielo, la temperatura y la sensación térmica, el
viento, si la presión subía o bajaba— y la fase de la luna; el día de la
semana y la hora local en que escribiste, y a qué distancia del amanecer o
del atardecer; una línea que compara ese tiempo con el de tu entrada
anterior; y una línea con como mucho tres hechos sencillos sacados de tus
propias entradas: cuándo elegiste por última vez la misma palabra de ánimo,
si tus últimas tres entradas se sintieron con más o con menos fuerza que
esta, y un asunto que ha aparecido en tres o más entradas este mes. Cada uno
de ellos se calcula en nuestro servidor con entradas y tiempo que ya
guardábamos de ti; no se recoge nada nuevo y nadie nuevo recibe nada.

**Qué ya no va.** La fecha de la entrada: el día de la semana y la hora del
día le bastan a la lectura, y una fecha era lo único de la petición que
podía atarse a un día de tu vida. Y el resumen de tus treinta días
anteriores: si tu semana se leía más pesada o más ligera, asuntos
recurrentes en palabras clave en inglés y cosas sin cerrar con tus
palabras. Se retira. El registro con el que se construía (**Sección
3.7-bis**) se sigue guardando, exactamente igual que antes, y esa sección
dice ahora de forma más acotada para qué sirve: una frase de la línea nueva,
y la tarjeta de tu Diario. Las **Secciones 3.11-bis y 4** se modifican para
que concuerden, y el resumen de la cabecera de este documento se reescribe.

**Una corrección viaja con esto.** Hasta esta versión la intensidad que
elegías llegaba al modelo como un adjetivo de ánimo —`heavy (4)`—, que
nombraba un sentimiento que tú no habías escogido; el control de la app
pregunta *con cuánta fuerza* se aplica tu palabra, no qué sentías. Ahora va
como eso: `felt a lot (4 of 5)`. La descripción de la Sección 6.4 era exacta
sobre lo que iba; lo que iba estaba equivocado sobre ti. Preferimos decirlo
a dejarlo pasar.

**Por qué es una versión nueva y no un tercer dígito.** Nada de esto cambia
quién recibe tus datos, adónde van, cuánto tiempo se guardan ni tus
derechos, y cruza menos de la redacción de lo que escribes que antes. Pero
la línea de hechos sobre tus propias entradas es una mirada automática
nueva a tu comportamiento a lo largo de ellas, que la **Sección 3.2** nombra
ahora como la tercera cosa que llamamos elaboración de perfiles, en los
mismos términos que las otras dos. Eso es más tratamiento sobre ti en el
sentido que le da la regla del final de esta sección, aunque sean menos
bytes, y la llegada del resumen al que sustituye se anunció con un aviso.
Así que: una versión principal, el aviso sereno dentro de la app y la
opción —como siempre— de eliminar tu cuenta desde Ajustes antes de que entre
en vigor para ti. Si prefieres que tu lectura se escriba solo a partir de
tu entrada, el interruptor **Reflexiones con IA** sigue gobernándolo todo:
apagado, y no va nada.

**Una frase de la Sección 6.4 está escrita para sobrevivir a un cambio que
quizá hagamos.** Nombra el modelo que usamos hoy —el proveedor sigue siendo
OpenAI— y dice que pasar a otro modelo de la misma empresa, bajo las mismas
condiciones, es una corrección de tercer dígito. Un cambio de empresa no lo
sería: eso es un cambio de esa sección con aviso.

**Qué cambió en la 1.9.2.** Dos sitios en los que este documento describía un
lugar que no había verificado indican ahora uno verificado; los dos se
confirmaron el **17 de septiembre de 2026**.

**La región de datos de Resend.** La versión 1.9 introdujo la **Sección
6.6-bis** y deliberadamente **no** afirmaba para ella ninguna región de la UE,
tratando Estados Unidos como el lugar de reposo, porque nada de lo que
podíamos comprobar desde fuera decía otra cosa. La región está ahora
confirmada: el dominio desde el que se envía nuestro correo está en la
**región de datos de la UE de Resend, en Irlanda**, así que tu dirección y el
código de seis dígitos reposan dentro del EEE. La **Sección 6.6-bis** y la
entrada de Resend de la **Sección 11** lo dicen. Lo que no ha cambiado es la
garantía: Resend es una empresa de Estados Unidos cuyo personal puede acceder
a ese servicio, lo que es una transferencia del capítulo V aunque los datos no
se muevan, y las **Cláusulas Contractuales Tipo** siguen cubriéndola. Esta
corrección va en tu favor y no estrecha nada.

**La región de Railway.** Las **Secciones 6.2 y 11** dicen `eu-west` desde la
versión 1.0, y el ajuste nunca se había leído realmente en la consola de
Railway. Ahora sí, y es correcto: el servidor y la base de datos están en
Europa. Ninguna frase publicada cambia. Lo dejamos escrito aquí porque la 1.9
puso algo nuevo en esa base de datos: el hash de tu contraseña y los hashes de
los códigos de seis dígitos, los primeros secretos de autenticación que Tides
ha tenido nunca, y *dónde* reposan merecía comprobarse en lugar de suponerse.

Ninguno de los dos puntos cambia qué recogemos, quién lo trata, cuánto tiempo
se conserva ni cuáles son tus derechos, así que conforme a la regla del final
de esta sección esto es una corrección de tercer dígito y no se debe por ella
ningún aviso nuevo en la app.

**Qué cambió en la 1.9.1.** Se nombra un sitio en el que tus propias palabras
pueden quedarse en tu teléfono. Cuando editas una entrada que ya habías
guardado y la cierras sin guardar, la app te ofrece dejar para luego la versión
sin guardar; si aceptas, se escribe en tu dispositivo. Las **Secciones 3.2 y
5** lo dicen ahora: qué contiene, que se cifra en el dispositivo, que no llega
nunca a nuestro servidor y las cuatro cosas que la borran. No se recoge nada
nuevo, nadie nuevo recibe nada y ninguno de tus derechos cambia: la entrada que
hay en nuestro servidor sigue siendo la última que guardaste. Conforme a la
regla del final de esta sección, eso la convierte en una corrección de tercer
dígito, y no se debe por ella ningún aviso nuevo en la app.

**Qué cambió en la 1.9.** Tides tiene una tercera forma de iniciar sesión y,
con ella, dos primeras veces: el primer secreto tuyo que hemos guardado nunca
y el primer mensaje que te hemos enviado nunca. Con ella viajan cuatro
correcciones menores, y las cuatro son sitios donde este documento se había
desfasado respecto de la app.

**Primero: ya puedes iniciar sesión con una dirección de correo y una
contraseña, y eso significa que guardamos una contraseña.** No la contraseña:
un hash de una sola dirección hecho con scrypt, del que no se puede recuperar
lo que escribiste. La **Sección 3.1** lo describe, junto con los códigos de
seis dígitos que confirman tu dirección y te dejan poner una contraseña nueva
si pierdes la tuya, y la **Sección 3.8-bis** —que es nueva— describe el
registro de vida corta que existe mientras un código está vivo y con qué
rapidez desaparece. Las **Secciones 5 y 9** se modifican para concordar con
ello: qué se conserva y cuánto tiempo, y qué lo protege. Iniciar sesión con
Apple e Iniciar sesión con Google no cambian, siguen siendo la vía por la que
entrará la mayoría de la gente, y en iPhone Apple se sigue ofreciendo primero.

**Segundo: Tides te envía correos, y hasta esta versión este documento decía
con esas mismas palabras que nunca lo haría.** La Sección 3.1 decía: *«Tides
no te envía correos. No hay correo de bienvenida, ni boletín, ni resumen, ni
notificación por correo, ni restablecimiento de contraseña (no hay
contraseña)».* Era cierto cuando se escribió y ya no lo es, y una afirmación
tan rotunda merece que se la señale en lugar de reescribirla en silencio. Ahora
pueden llegarte tres mensajes, cada uno respuesta a algo que hiciste segundos
antes: un código para confirmar tu dirección, un código para poner una
contraseña nueva y un aviso de que ya existe una cuenta en tu dirección cuando
alguien intenta crear una segunda. La **Sección 4** convierte la promesa que
llevaba dentro la frase antigua en un compromiso explícito —sin marketing, sin
boletín, sin resumen, y el correo no es una quinta notificación— para que lo
que era un accidente afortunado de cómo se construyó Tides pase a ser algo que
nos hemos comprometido a no hacer.

**Tercero: una empresa nueva recibe algo tuyo.** El correo lo transporta
**Resend, Inc.**, descrita en la nueva **Sección 6.6-bis** y añadida a la
**Sección 11**. Recibe tu dirección y el mensaje, y nada más: ni tu nombre, ni
una palabra escrita por ti, ni tu ánimo, ni tus datos de nacimiento, ni tu
ubicación. Es el quinto subencargado del tratamiento de este documento y el
primero añadido desde RevenueCat. No hemos verificado desde qué región de datos
envía, así que la **Sección 6.6-bis** no afirma ninguna y trata Estados Unidos
como lugar de reposo: la misma disciplina que la Sección 6.1-bis ya aplica a
Apple.

**Cuarto: una sola cosa que ahora nos negamos a darte, y por qué.** La
**Sección 8** siempre ha dicho que tu derecho del artículo 15 alcanza la
fontanería a la que no llega el botón de exportar, y que te la enviaremos si
la pides. Esa promesa tiene ahora una excepción: no te enviaremos el hash de tu
propia contraseña. Entregarlo daría a quien tuviera el archivo algo con lo que
trabajar sin prisa, y te lo haría a ti si la solicitud no hubiera venido
realmente de ti. La Sección 8 lo dice abiertamente en lugar de dejar que lo
descubras al preguntar. Esa misma sección nombra ahora también el único campo
de tu exportación que es derivado y no almacenado: `astrologyEnabled` informa
de si la capa es *efectiva*, no de la respuesta que diste.

**Quinto: la capa astrológica necesita las tres piezas de datos de nacimiento,
y la Sección 3.3 venía diciendo lo contrario.** Hasta esta versión, la Sección
3.3 decía que si consentías y dejabas en blanco la hora o el lugar, *«Tides
calcula lo que puede con lo que le has dado»*. Era cierto cuando se escribió y
dejó de serlo el **10 de septiembre de 2026**, cuando se retiraron las lecturas
de carta parcial. Desde entonces, una hora de nacimiento que falta o un lugar
de nacimiento que no se puede situar significan que la capa no lee **nada**: los
datos quedan sin leer. El error iba en tu favor: hacíamos menos de lo que te
habíamos dicho. Seguía siendo una información de consentimiento que describía
mal su propio tratamiento, que es un defecto sea cual sea el sentido del error,
y la Sección 3.3 expone ahora los tres actos distintos que aquí se confunden:
un interruptor desactivado, un campo obligatorio vaciado y la eliminación que
es la retirada de verdad.

**Sexto: las preguntas opcionales no están activadas, y este documento las
describía como si lo estuvieran.** La **Sección 3.2-bis** empezaba con *«a
veces te ofrecemos»*; a nadie se le han ofrecido nunca. La sección dice ahora
en su primera línea que la función está construida y no se ofrece, y su título
y el punto del resumen pasan a *podemos ofrecerte*, el registro que los
**Términos de uso** tenían bien desde el principio. **No se ha eliminado
nada**: la descripción, las bases jurídicas y la declaración de
**consentimiento explícito del artículo 9.2.a)** siguen todas ahí, porque el
sentido de publicarlas con antelación es que puedas leer qué son las preguntas
antes del día en que aparezcan y no después. La sección nombra además ahora con
exactitud cómo se retiraría ese consentimiento —por correo electrónico, o
eliminando tu cuenta— porque dentro de la app no hay ningún control para ello, y
*retirar* no debería dar a entender un botón que no existe.

**Séptimo, y el más pequeño: dos etiquetas desfasadas.** Este documento citaba
la fila de Ajustes **«Lectura → Lo que Tides te escribe»**, que una revisión de
textos renombró; ahora nombra la sección, **Ajustes → Lectura**, y no la fila,
para que la próxima revisión de textos no pueda volver falso este documento. Y
la **Sección 5** revela ahora un límite de conservación que no habíamos
enunciado: una dirección escrita en la pantalla de registro y nunca confirmada
se conserva hasta que la eliminemos a mano, porque la purga automática de esas
filas todavía no existe.

**Por qué el segundo dígito y no un tercero.** La regla del final de esta
sección reserva un tercer dígito para una corrección que no cambia qué
recogemos, quién lo trata ni cuáles son tus derechos. Esta versión cambia las
tres cosas: una categoría nueva de datos que guardamos, una empresa nueva que
recibe algo y un canal del que antes te dijimos que no existía. Es sustantiva, y
el aviso en la app descrito más abajo se debe por ella.

**A quién le cambia esto algo de verdad.** Si inicias sesión con Apple o con
Google y nunca pones una contraseña, no se recoge nada nuevo sobre ti y no se te
envía ningún mensaje: el tratamiento nuevo empieza solo si lo eliges. Lo decimos
aquí en lugar de dejar que un aviso dé a entender que se ha hecho algo a todo el
mundo.

**Qué cambió en la 1.8.2.** La Sección 3.3 llamaba *consentimiento explícito*
al consentimiento empleado para los datos de nacimiento opcionales, aunque
citaba el artículo 6.1.a) del RGPD. El artículo 6.1.a) llama a esta base
*consentimiento*; el umbral distinto de *consentimiento explícito* aparece en
el artículo 9.2.a) para categorías especiales de datos. Aquí los datos de
nacimiento no se describen como una categoría especial, así que esa palabra
de más exageraba la base y se ha eliminado. No cambia cómo se pide, se retira
o se registra el consentimiento. Es una corrección de tercer dígito y no
genera un nuevo aviso dentro de la app.

**Qué cambió en la 1.8.1.** Se ajustaron dos descripciones a la app. La
Sección 3.3 nombra ahora los planetas personales, los planetas sociales y el
regente moderno del ascendente entre las lecturas derivadas de la carta natal.
La descripción del cuestionario dice ahora que su redacción original se hace
en los tres idiomas que Tides admite, y no en cuatro, después de retirar la
interfaz en catalán. Un dispositivo o una preferencia guardada en catalán pasa
ahora al español; el contenido histórico que ya se hubiera generado en catalán
conserva su etiqueta de idioma original y no se vuelve a etiquetar como español.

Ninguna de las dos correcciones cambia lo que Tides recoge, para qué usa los
datos, dónde se almacenan, quién los recibe, cuánto tiempo se conservan ni cómo
ejerces tus derechos. Según la regla al final de esta sección, es una corrección
de tercer dígito y no genera un nuevo aviso dentro de la app.

**Qué cambió en la 1.8.** Dos cosas, y son un mismo hecho visto dos veces:
*qué* es un registro que guardamos, y *para quién* se guarda ahora.

**Lo primero: el registro en sí, descrito aquí por primera vez.** Cuando
Tides escribe tu lectura diaria guarda además un registro breve de sobre qué
iba esa entrada: hasta cinco palabras clave, una señal de ánimo de una lista
fija de catorce, hasta tres temas de una lista fija de veintidós y —cuando la
entrada dejó algo sin cerrar— una etiqueta de dos a seis palabras para ello
en tu propio idioma, con una palabra de sentimiento. La **Sección 3.7-bis**
es nueva y lo describe entero: qué contiene, en qué cuentas ocurre, cuánto se
conserva, cómo se trata bajo el artículo 9 y las tres formas distintas de
detenerlo o de que lo eliminemos. Las **Secciones 3.2 y 5** se corrigen para
concordar con ella, y el resumen de la cabecera de este documento lo nombra
ahora.

**Este fallo es peor que el que corrigió la 1.5.1, y hay que nombrarlo como
el peor.** En la 1.5.1 una sección describía mal un tratamiento correcto.
Aquí no había sección. La Sección 3 se propone enumerar todas las categorías
de datos personales que tenemos, y nombra la tabla en la que vive cada una;
quien la leyera de principio a fin terminaba con una lista de aspecto
completo a la que le faltaba una entrada. Nada en este documento te decía que
Tides deriva algo de lo que escribes y lo guarda. El **artículo 13 del RGPD**
exige que te lo digamos al recogerlo, no cuando se te ocurra preguntar.

**Y era localizable, lo que lo empeora otra vez.** Tu exportación lleva un
bloque `memoryFacts` desde el día en que estos registros empezaron a
escribirse: todos los que tenemos de ti, enteros, con la entrada a la que
pertenece cada uno. Cualquiera que exportara sus datos veía el bloque; la
sección que lo explicaba no existía. Una exportación que te muestra más de lo
que la política admite no es transparencia, es un descuido.

**Cuánto tiempo se mantuvo.** Los registros se escriben desde el **21 de
agosto de 2026**, cuando el cambio llegó a nuestro servidor de producción. La
versión **1.5.1**, publicada el 27 de agosto de 2026, nombró la laguna en su
párrafo final y la aplazó una versión en lugar de cerrarla. La versión que
tenía que traer la descripción nunca se publicó: la **1.7** se saltó ese
número y lo dijo. Esta es la primera versión que describe el registro, once
días después de que el documento admitiera por primera vez que la descripción
faltaba. Esa es la secuencia sin más, y no hay mejor manera de contarla.

**Qué dice ahora la Sección 3.2, y qué había hecho ya la 1.7.** La versión
1.7 reescribió la §3.2 para llamar al dibujo de tu pantalla **Tú**
elaboración de perfiles conforme al **artículo 4.4) del RGPD**, y lo llamó
*una* imagen que construimos y no la única —deliberadamente, porque sabía que
este registro faltaba y así lo dijo en su propia entrada, más abajo—. Eso era
lo correcto que hacer con una frase y lo incorrecto que dejar en pie durante
dos versiones. La §3.2 nombra ahora el registro de memoria junto al dibujo,
en los mismos términos, y remite a la Sección 3.7-bis. Nadie tiene que
reparar en un artículo indeterminado para enterarse de que existe otra cosa.

**Y una promesa de la entrada de la 1.7 que esta versión rompe a propósito.**
La entrada de la 1.7 decía que la descripción que faltaba se publicaría «por
su cuenta, con su propio número y su propio aviso en la app, en vez de viajar
dentro de una versión cuyo trabajo es pedirte algo nuevo». Está viajando
dentro de otra versión. La razón es la segunda mitad de esta: el 6 de
septiembre la población para la que se guarda ese registro pasó de un puñado
de cuentas a todas, y los dos hechos no pueden separarse honestamente —uno es
*qué* es el registro, el otro es *para quién* se guarda ahora—. Publicarlos
con quince días de diferencia significaría dos avisos sobre el mismo
registro, y el segundo habría tenido que explicar por qué el primero no
mencionó un cambio que ya conocía. Un solo aviso, con las dos cosas, se lee
mejor, y solo nos perjudica en que alarga esta entrada.

**Lo segundo: Tides+ está desactivado, y eso ensanchó para quién se guarda el
registro.** El **6 de septiembre de 2026** desactivamos Tides+: toda cuenta
tiene ahora la profundidad que Tides+ guarda, sin coste, sin nada que comprar
y sin días gratuitos al registrarse. La **Sección 3.11-bis** es nueva y
describe ese estado. La parte de eso que corresponde a una política de
privacidad y no a los Términos es esta: el registro de arriba, y el resumen
construido a partir de él que viaja a OpenAI con tu lectura del día, solían
ocurrir únicamente en una cuenta que tuviera Tides+. Desde el 6 de septiembre
ocurren en todas las cuentas en las que **Reflexiones con IA** esté activado.
Nada de lo que se envía, de lo que se guarda ni de quién lo recibe ha
cambiado: ningún campo nuevo, ninguna empresa nueva, ningún país nuevo. Lo
que ha cambiado es a cuánta gente le ocurre, y eso es de lleno un cambio en
lo que tratamos sobre ti. Las **Secciones 3.11, 4 y 6.4** y el resumen de la
cabecera llevan las remisiones, para que ninguna sección de este documento
diga *solo en cuentas Tides+* sin decir, en el mismo sitio, que ahora mismo
toda cuenta cumple esa condición.

**El orden estuvo mal, y no vamos a presentarlo como normal.** El
procedimiento del final de esta sección dice que, cuando un cambio aumenta lo
que tratamos sobre ti, te damos la opción de eliminar tu cuenta **antes** de
que el cambio surta efecto. El cambio surtió efecto el **6 de septiembre de
2026**. Este documento llegó el **7 de septiembre de 2026**. Durante ese día
el comportamiento fue por delante del documento, y un número de versión
publicado después no puede hacer retroactivo el ofrecimiento. Lo que sí hay
está disponible de inmediato: el interruptor de **Reflexiones con IA** impide
que se escriba ningún registro nuevo desde el momento en que lo desactivas,
la **Sección 3.7-bis** dice cómo eliminar los que ya existen sin cerrar tu
cuenta, y la **Sección 8** es la vía para las dos cosas. Ofrecer ahora una
ventana «antes de que surta efecto», para algo que surtió efecto el día
anterior, sería puro teatro.

**Con esta versión viajan dos correcciones, y las dos dejan la posición
verdadera mejor para ti, no peor.** La Sección 6.4 decía que el bloque de
sesenta días que lee tus entradas más antiguas se ejecuta también «cuando
inicias sesión y ese bloque aún no se ha hecho». No es así. Se pone en cola
en dos momentos y en ningún otro —cuando una cuenta se suscribe a Tides+, y
una vez cuando se crea una cuenta nueva, donde no encuentra nada—, de modo
que **ninguna cuenta que ya existiera el 6 de septiembre de 2026 ha tenido
ese bloque sobre su archivo**, y mientras Tides+ esté desactivado ninguna
puede tenerlo. Y la **Sección 4** decía que pagar «cambia lo que puedes ver,
no lo que recogemos sobre ti». Eso era inexacto desde la primera versión
publicada de este documento, porque tener la profundidad de Tides+ es
precisamente lo que hacía que se escribiera el registro de la Sección
3.7-bis. La Sección 4 dice ahora lo que es cierto, y dice cuál es de verdad
el compromiso que hay debajo: ningún anunciante, ningún intermediario, ningún
destinatario nuevo, nunca.

**Dos arreglos de mantenimiento.** El resumen de la cabecera decía que no
guardamos «ningún perfil sobre ti», sin más, mientras que la §3.2 dice desde
la 1.7 que el dibujo de tu pantalla **Tú** es elaboración de perfiles
conforme al artículo 4.4). El resumen dice ahora lo que quiere decir —ningún
perfil *analítico*— y nombra las dos cosas que se derivan de tus entradas y
se guardan. Y dos frases decían que una corrección se había hecho «hasta esta
versión» cuando lo que querían decir era la versión **1.5.1**. Habían pasado
sin cambios por dos versiones y, ya en la 1.7.1, apuntaban al documento
equivocado. Ahora nombran la 1.5.1.

**Por qué el dígito principal.** Leída de forma estrecha, la regla del final
de esta sección mandaría la primera mitad de esta versión a un tercer dígito:
describe un tratamiento que ya estaba ocurriendo. Pero esta sección ya trazó
la línea sobre la que cae este cambio. De los siete cambios de la 1.2, los
párrafos de Sentry se trataron como corrección porque aquella sección existía
y describía de menos; los destinatarios de la geocodificación se trataron
como cambio sustantivo porque el documento no los había nombrado nunca, y la
entrada lo decía con todas las letras: nombrar por primera vez a un
destinatario es un cambio en con quién compartimos tus datos «sea cual sea el
motivo por el que faltaba el nombre». Lo mismo vale para una categoría de
datos que generamos y conservamos. La segunda mitad no necesita argumento
ninguno: para la mayoría de las cuentas, el 6 de septiembre empezó una
comunicación a OpenAI y el almacenamiento de un registro derivado que antes
no ocurrían para ellas. Así que: **1.8**, y el aviso sereno dentro de la app.

**Dos cosas que la Sección 3.7-bis tuvo que decidir en lugar de afirmar.** La
primera: la etiqueta del hilo abierto es el único campo que puede llevar tus
propias palabras, y dos de los cinco campos son texto libre derivado de tu
texto libre, así que el registro se trata como dato de categoría especial del
**artículo 9** en el mismo plano que la reflexión de la que salió, y la
cuestión abierta del consentimiento de la **Sección 6.4-bis** se declara
aplicable también a él en vez de quedarse callada. Desde el 6 de septiembre
esa cuestión abierta rige para todas las cuentas y no para un puñado. La
segunda: la base jurídica es el **artículo 6.1.b)**, la misma que la de la
lectura a la que sirve, y la Sección 3.7-bis nombra el punto en que ese
razonamiento es más débil, que es que para una cuenta sin Tides+ antes del 6
de septiembre el motivo por el que este tratamiento empezó fue una decisión
nuestra sobre el precio.

**Qué cambió en la 1.7.1.** Una corrección, en la **Sección 3.2-bis**, y es de
la clase que este documento ya ha tenido que hacer antes: un pasaje que te
decía que algo no ocurría.

La §3.2-bis decía que negarse a las preguntas opcionales no anotaba nada —*«de
una negativa no llega nada a nuestro servidor, en ninguna forma; ni una fila,
ni un campo, ni una marca»*—. De una negativa sí llega algo a nuestro
servidor, y se escribe en un campo. En tres, en tu cuenta: cuál de las dos
respuestas diste, cuándo, y qué versión del texto del permiso viste. La
§3.2-bis dice ahora qué son esos campos, por qué existen, en qué base jurídica
se apoyan, cuánto se conservan, que están en la exportación de tus datos y
cómo oponerse a ellos. El resumen de la cabecera de este documento llevaba la
misma afirmación en forma breve y también está corregido, y las **Secciones 5,
7 y 8** llevan ahora el plazo de conservación, la vía de oposición y la vía de
supresión.

*Una cosa que esto cambia y que no es solo redacción.* La §3.2-bis decía que
aquí no había nada a lo que oponerse conforme al **artículo 21**, porque nada
aquí se apoyaba en un interés legítimo. El registro de la decisión sí se apoya
en uno —el **artículo 6.1.f)**, nuestro interés y el tuyo en no volver a
pedirte algo que ya has rechazado—, así que el **artículo 21** sí está en
juego y la **Sección 7** enumera ahora tres tratamientos de interés legítimo
en lugar de dos.

**Cómo llegó ahí, porque el cómo merece quedar escrito.** La frase era cierta
la mañana en que se escribió. Ese mismo día, más temprano, una negativa se
anotaba como una fila de respuesta, esa fila se eliminó y el párrafo se
reescribió para decirlo —correctamente, entonces—. Más tarde, el mismo día, la
decisión recibió tres campos propios en tu cuenta, que es precisamente un
campo, y nadie leyó los campos nuevos contra un párrafo escrito unas horas
antes. Dos cambios en un solo día, cada uno defendible por su cuenta, y el
documento se quedó describiendo el primero y no el segundo.

**No ha afectado a nadie, y eso es un hecho sobre el calendario y no una
defensa.** Las preguntas opcionales no se han activado nunca para ninguna
cuenta. Nadie ha estado todavía en posición de rechazarlas, y no existe
registro de decisión de nadie. La corrección se publica antes que la función
que describe y no después, que es lo único bueno que puede decirse de la
secuencia.

**Por qué un tercer dígito y no uno de los primeros.** Conforme a la regla del
final de esta sección, esto es una corrección: describe un tratamiento que ya
estaba construido y estaba mal descrito, y no cambia nada de lo que recogemos,
de quién lo trata ni de cuáles son tus derechos. Los tres campos existían
antes de esta versión y esta versión no los altera. Tu derecho de oposición
del artículo 21 también existía antes de esta versión: la §3.2-bis
sencillamente se equivocaba al decir que no, y corregir un documento que
minimizaba un derecho no es lo mismo que concederlo. Así que: un tercer
dígito, y ningún aviso dentro de la app. Lo hemos expuesto entero aquí en
lugar de resumirlo, para que la ausencia de un aviso no sea también la
ausencia de una explicación.

**Qué cambió en la 1.7.** Tides te ofrece ahora, a veces, un conjunto breve de
preguntas —seis— sobre cómo te has sentido últimamente, en la pantalla **Tú**.
Es la primera vez que Tides te pregunta algo sobre ti en lugar de guardar lo que
tú decidiste escribir, y el primer tratamiento de este documento que se apoya en
el **consentimiento explícito del artículo 9.2.a) del RGPD**. Tiene sección
propia, la **Sección 3.2-bis**, y el aviso dentro de la app descrito al final de
esta sección se debe por él.

*Qué dice la sección nueva.* Responder es opcional, puedes saltarte cualquier
pregunta, puedes salir en cualquier momento y salir no guarda nada. No hay
puntuación, ni resultado, ni calificación; la §3.2-bis precisa qué significa
«no hay puntuación», incluido el único número que sí existe: un recuento de
cuántas de las seis respondiste en lugar de saltártelas, que no puede depender
de qué opciones elegiste. Las respuestas se guardan en nuestro servidor en la
Unión Europea y **no llegan nunca a OpenAI ni a ningún otro proveedor de IA,
por ninguna vía**. No se comparten con nadie, no están en ningún widget ni en
la tarjeta para compartir, y nunca se convierten en una notificación. No
sobreviven a tu cuenta y, si quieres que se vayan antes, puedes pedírnoslo:
las eliminamos en lugar de ocultarlas. Las **Secciones 4, 5, 7 y 8** llevan la
promesa correspondiente, el plazo de conservación, los derechos y el camino.

*Qué se anota si dices que no.* Una negativa no produce ninguna respuesta —no
las hay—, pero sí produce un registro de la decisión en sí, para que la
negativa se respete en lugar de olvidarse. Lo nombramos aquí en lugar de
dejarlo a la deducción, porque de otro modo *«no se anota nada si no llegas al
final»* se leería como una promesa referida solo a tus **respuestas**. La
**Sección 3.2-bis** expone qué contiene ese registro, por qué lo conservamos,
en qué se apoya y cómo oponerse a él. *Este párrafo afirmaba lo contrario
cuando se publicó la 1.7; la entrada de la 1.7.1, más arriba, explica cómo, y
qué dice ahora.*

**Se ha sustituido una frase de la Sección 3.2, y hacía falta.** Hasta esta
versión la §3.2 decía, en negrita, *«No elaboramos perfiles sobre ti»*. Leída
sin más, era demasiado amplia —y lo era ya antes de esta entrega, no por causa
de ella—. La pantalla **Tú** dibuja una imagen de ti, automáticamente, a partir
de tus propios registros y ahora también de estas respuestas si las das.
Conforme al **artículo 4.4) del RGPD** eso es elaboración de perfiles. Lo
honesto es llamarlo así y decir después exactamente qué es y qué no: hecho para
ti, mostrado a ti, no mostrado a nadie más, y sin decidir nada —de modo que
**no** es una decisión automatizada del **artículo 22 del RGPD**. Eso es lo que
dice ahora la §3.2. Todo lo que aquella frase sostenía sigue ahí y sigue siendo
cierto: ninguna elaboración de perfiles con fines analíticos o publicitarios,
ninguna imagen de ti vendida ni usada para decidir nada, y ninguna inferencia
de salud más allá de la única comprobación de seguridad acotada de la
**Sección 6.4-bis**.

**Una corrección que se debía al margen de todo esto — Sección 10.** La §10
decía: *«El campo de fecha de nacimiento del registro inicial es la puerta»*.
Tides no tiene esa puerta. La rueda del registro inicial no admite un año que
te haga menor de 13, pero **esa pantalla se puede saltar**, así que la fecha de
nacimiento es algo que eliges darnos y no algo que comprobemos. Una frase que
describe un control que no tenemos está equivocada en la dirección dañina, así
que la §10 dice ahora lo que de verdad existe. Nada sobre la edad mínima ha
cambiado: siguen siendo 13 años, y la nota española sobre los 14 sigue igual.

**Un número que esta versión se salta, y una deuda que no salda.** No hay
versión 1.6 publicada. La 1.5.1 dijo que la próxima versión describiría el
pequeño registro que guardamos, en las cuentas con Tides+, de sobre qué iba
cada una de tus entradas —el registro con el que se construye el resumen de
memoria de Tides+ de la **Sección 6.4**—. Esta es la próxima versión y no lo
describe. Esa descripción está escrita y todavía no publicada; se publicará por
su cuenta, con su propio número y su propio aviso dentro de la app, en lugar de
viajar dentro de una versión cuyo trabajo es pedirte algo nuevo. Preferimos
decirlo con claridad a dejar que un número saltado dé a entender que no falta
nada —y es la razón por la que la frase que sustituye a la anterior en la §3.2
llama al dibujo de **Tú** *una* imagen que construimos, y no la única.

**¿Es un cambio sustantivo?** Sí, conforme a la regla del final de esta
sección: se recoge algo nuevo, de ti, sobre una base jurídica en la que este
documento no se apoyaba antes. Así que los dígitos principales se mueven, se
muestra el aviso dentro de la app y **Eliminar cuenta**, en Ajustes, está a tu
disposición antes de que el cambio surta efecto, como lo está siempre.

**Qué cambió en la 1.5.1.** Una corrección, y es la peor clase de corrección
que este documento ha tenido que hacer: una sección que te decía que algo no
pasaba, mientras pasaba.

La **Sección 6.4** decía que tu frase de reflexión de texto libre era **lo
único** que enviamos a OpenAI, y a continuación negaba tres cosas por su
nombre: tu descriptor de ánimo, tu intensidad y tu contexto del cielo. Las
tres se estaban enviando. También la fecha de la entrada y las cifras del
tiempo medido a tu alrededor. En una cuenta Tides+, también un resumen breve
de tus treinta días anteriores, hecho con tus propias entradas; y la
reflexión semanal siempre ha enviado las entradas de toda la semana,
reflexiones incluidas, en una sola llamada. El resumen del principio de este
documento llevaba la misma afirmación en corto, y el párrafo de la
**Evaluación de Impacto de la Transferencia**, en esa misma sección, apoyaba
parte de su razonamiento en ella.

**Cuánto tiempo estuvo ahí, y cómo llegó.** La frase ha estado en todas las
versiones publicadas de este documento desde la **1.0**, del 28 de julio de
2026 —un mes—, y en el borrador del que salió desde el 26 de junio de 2026.
Lo que lo empeora en vez de suavizarlo es que es un retroceso: el primer
borrador de la Sección 6.4, del 20 de mayo de 2026, enumeraba correctamente
la fecha, la etiqueta de intensidad, el descriptor, la reflexión y el
contexto del cielo. Esa lista correcta fue sustituida por la negación cuando
la sección se reescribió para describir la comprobación de seguridad, y ese
día no cambió nada de lo que la app envía. La descripción empeoró mientras
la práctica seguía igual. En otro punto, esta sección dice que una
afirmación de exhaustividad que no es exhaustiva es peor que no afirmar
nada; esta, además, era falsa en lo concreto, y eso es peor todavía.

**Qué dice ahora la Sección 6.4.** Enumera por separado cada llamada a
OpenAI —la lectura del día, la lectura del día cuando dejas la reflexión
vacía, la reflexión semanal, el resumen de memoria de Tides+ y la llamada
que lo construye, el horóscopo semanal y la historia natal, y la
comprobación de seguridad— y dice de cada una qué envía. Meter todo eso en
una sola frase es lo que produjo el error, así que ya no hay una sola frase.

**Lo que era cierto sigue siendo cierto, y es lo que más importa.** Tu
nombre, tu correo, tu identificador de cuenta de Google o de Apple, tus
**coordenadas** de ubicación y tu **fecha, hora y lugar** de nacimiento no
cruzan la frontera. Lo que cruza son valores *derivados* de tu ubicación y
de tus datos de nacimiento —una temperatura, el nombre de un signo—, nunca
las coordenadas ni los datos de nacimiento en sí. El párrafo de la
Evaluación de Impacto de la Transferencia ahora expone la salvaguarda tal
como es: minimización a un conjunto definido que no lleva ningún
identificador directo, y no la afirmación de que solo se envía un campo.
También nombra ahora el límite de esa salvaguarda, que debería haber
nombrado siempre: tu reflexión es tu propia escritura libre, y no podemos
prometerte que el texto no te identifique nunca. Sí podemos prometerte que
nosotros nunca añadimos nada que lo haga.

La **Sección 6.4-bis** describía la comprobación de seguridad diciendo que
envía «exactamente lo que ya envía la llamada de la lectura». Era una frase
verdadera sobre una premisa falsa; ahora dice «una parte de». La
comprobación en sí no ha cambiado y sigue enviando el texto de la reflexión
y nada más.

**Otra frase, la del resumen del principio, era demasiado amplia.** Decía que,
cuando el interruptor de **Reflexiones con IA** está desactivado, *no se
envía nada* a OpenAI. Tu horóscopo semanal y tu historia natal también los
escribe OpenAI, a partir de tu carta y no de tus entradas, y quien los detiene
es el interruptor de **Astrología**, no este: no llevan nada de lo que
escribiste. El resumen enuncia ahora la promesa del interruptor como la que sí
podemos cumplir: si lo desactivas, no se envía nada de lo que escribes. La
**Sección 6.4** ya lo decía así, y ahora es cierto en todas las vías —incluida
la reflexión semanal, que hasta esta publicación se seguía escribiendo para
cuentas que habían desactivado el interruptor—. Eso era un fallo de lo que
hacía la app, no solo de lo que decía este documento, y se corrigió en la
misma publicación que saca esta entrada.

**Una tercera corrección, más pequeña, en la misma versión.** La **Sección
3.3** decía que el interruptor **Astrología** aparece *una vez tienes datos de
nacimiento en tu cuenta*. Aparece de todas formas: **Ajustes → Datos de
nacimiento** lo tiene, nos hayas dado datos o no. El interruptor siempre estuvo
más a mano de lo que describíamos, nunca menos, que es la dirección inofensiva
de ese tipo de error; se corrige aquí porque una frase que da a entender una
puerta que no existe sigue siendo una frase que no es cierta.

Bajo la regla al final de esta sección, esto es una corrección: el
destinatario no cambia, no se recoge nada más, ninguna base jurídica se
mueve, y tus derechos y controles son exactamente los que eran —el mismo
interruptor de **Reflexiones con IA**, en **Ajustes → Tus datos**, lo
detiene todo—. Así que: un tercer dígito, y sin aviso dentro de la app.
Somos conscientes de que «sin aviso» es una respuesta escasa después de
haber negado tres cosas por su nombre durante un mes, y no vamos a
disfrazarlo. El remedio para un documento que dijo algo falso es un
documento que diga la verdad con claridad, que es lo que hace ahora la
Sección 6.4.

**Una cosa que esta corrección no termina.** El resumen de memoria de Tides+
descrito arriba se construye a partir de un pequeño registro que guardamos
de cada una de tus entradas, y este documento todavía no describe que lo
guardemos. Es una laguna sobre lo que almacenamos, no sobre quién lo recibe,
y se está escribiendo para la próxima versión —que llevará aviso dentro de
la app, porque algo nuevo que almacenamos es justo lo que la regla de abajo
trata como cambio sustantivo.

**Qué cambió en la 1.5.** Tides ya puede decirte una cosa sobre todas las
personas que lo usan a la vez: qué tiempo hace donde está la gente que usa
Tides —*«la mayor parte de Tides está bajo un cielo despejado»*—. Es lo
primero en la app construido con datos de más de una persona, y tu ubicación
guardada es una de las ubicaciones que se cuentan para producirlo, así que
recibe una versión propia y el aviso descrito más abajo.

*Qué es.* Cada media hora, nuestro servidor sitúa cada cuenta con ubicación
guardada en una casilla de unos 55 kilómetros de lado, cuenta las cuentas de
cada casilla, toma las cuarenta más pobladas y pide a Open-Meteo el tiempo en
**el punto central** de cada una de ellas: una posición fija de una
cuadrícula, no la coordenada de nadie. El resultado es una palabra de
condición, un cuantificador y una hora. La **Sección 3.4** describe ahora el
mecanismo entero en lugar de resumirlo, incluidos los tres umbrales por debajo
de los cuales no decimos nada: menos de **30** cuentas con ubicación, menos de
**tres** casillas ocupadas, o casillas muestreadas que reúnan menos del
**70 %** de las cuentas con ubicación.

*Qué no es.* Lee tu lugar guardado y nada más: ni tus entradas, ni tu ánimo,
ni tu reflexión, ni tus datos de nacimiento, ni tus lecturas, ni si has hecho
alguna vez un registro. No muestra ningún nombre, ninguna ciudad, ninguna
coordenada, ningún recuento ni ningún porcentaje, y es la misma frase para
quien la lea. La **Sección 4** lo dice ahora justo donde hace la promesa de no
tener funciones sociales, porque esa promesa debe leerse al lado del único
sitio en el que Tides habla de más de una persona. **La promesa misma queda
intacta: sigue sin haber forma de que otra persona usuaria vea lo que
escribiste.**

*La base jurídica es nueva, y el derecho que la acompaña también.* Es el
primer tratamiento de Tides que se apoya en el **artículo 6.1.f) del RGPD
—interés legítimo—** para algo que puedes ver, y no para informes de fallos.
Eso trae consigo el **artículo 21.1**: puedes oponerte, y tenemos una vía.
Escribe a `hello@example.com` y dejaremos tu cuenta fuera del recuento a
partir del siguiente cálculo de media hora. **No hay ningún interruptor para
esto en Ajustes**, y la Sección 3.4 lo dice con esas palabras en lugar de
insinuar que exista uno. Detrás de la base jurídica hay una evaluación de
interés legítimo escrita, y es tuya si la pides. La **Sección 7** nombra ahora
este tratamiento junto a Sentry en el punto del derecho de oposición, la
**Sección 7.1** expone cómo se lee bajo la LGPD brasileña, la **Sección 5**
recoge qué se conserva y qué no, y la **Sección 6.5** y la **Sección 11**
describen la segunda clase de petición que nuestro servidor hace ahora a
Open-Meteo.

**Por qué el primer dígito.** Ninguna versión anterior de este documento podía
describir esto, porque no existía: es un tratamiento nuevo, sobre una base
jurídica en la que este documento no se había apoyado antes para nada
visible, y con un derecho nuevo asociado. Eso no es una descripción que se
pone al día con lo que ya se hacía, que es lo que la regla del final de esta
sección envía a un tercer dígito. **1.5**, y el aviso tranquilo dentro de la
app descrito más abajo. No lleva la opción previa de eliminar tu cuenta antes:
esa opción es para cambios que te piden más, y este no te pide nada nuevo —no
añade ningún campo, no recoge nada más y toma una coordenada que ya nos habías
dado para el contexto del cielo de tus entradas y la lee una vez más, de forma
gruesa y sin tu nombre al lado—.

**Qué cambió en la 1.4.1.** Una corrección. Cada sección que nombraba la
superficie astrológica la llamaba la **pantalla Eco**. Ese es el nombre de
la pestaña que tocas para llegar allí — sigue diciendo **Eco** en la parte
inferior de la app — pero el título de la propia pantalla, el que se ve
arriba una vez la has abierto, dice **Ecos**. Este documento habla de lo
que hay en esa pantalla, no de la pestaña que lleva a ella, así que ahora
dice **Ecos** en todos los sitios donde antes decía **Eco**: las
**Secciones 3.3** (dos veces), **3.5**, **3.7**, y la entrada de la 1.3.2
de esta misma sección, que usaba el mismo nombre equivocado mientras
corregía otro. Esto no cambia nada sobre lo que recogemos, quién lo
procesa, cuánto tiempo lo guardamos, o tus derechos. Bajo la regla al
final de esta sección, esto es una corrección: un tercer dígito, y sin
aviso dentro de la app.

**Qué cambió en la 1.4.** La astrología ahora es algo que eliges, no algo que
Tides hace sin más porque rellenaste tres campos, y la retirada de
consentimiento que este documento promete desde la versión 1.0 ahora
funciona de verdad. Cambiaron tres cosas.

*Primera, el registro inicial ahora pregunta antes de recoger nada.* Una
pantalla entre tu nombre y tu fecha de nacimiento pregunta directamente si
quieres que te leamos el cielo, con dos respuestas — «Leer mi cielo» o
«Astrología, por ahora no». A quien responde «Astrología, por ahora no»
nunca se le muestran las pantallas de fecha, hora o lugar de nacimiento, y
Tides no recoge ninguno de esos datos para esa persona. Esto es nuevo: toda
versión de este documento anterior a esta describía los datos de nacimiento
como opcionales en el sentido de que podías dejar los campos en blanco al
llegar a ellos; ninguna describía una pantalla que pregunta primero, en un
paso deliberado, si mostrarte esos campos siquiera. La **Sección 3.3** lo
describe, y el resumen «En resumen» ahora lo menciona.

*Segunda, la capa de astrología ahora se puede desactivar sin eliminar
nada, y este documento nunca había descrito un modo así.* Ajustes incorpora
un nuevo interruptor **Astrología**. Apagado, oculta todas las superficies
de tinte astrológico de la app; no toca los datos de nacimiento, la carta,
ni el texto de la historia natal que hay detrás, y este documento ahora lo
dice explícitamente, porque quien asumiera que «apagado» significaba
«desaparecido» se habría basado en un supuesto que nunca habíamos
corregido. Las **Secciones 3.3** y **5** exponen la distinción entre
ocultar y eliminar de forma explícita, por primera vez.

*Tercera, y la que este documento te debía desde que se publicó por
primera vez: la vía de retirada de la Sección 3.3 ahora existe.* Toda
versión de esta política anterior a esta decía que podías retirar el
consentimiento «vaciando los campos de nacimiento en Ajustes, lo que
elimina los datos de nuestra base de datos». Esa frase describía un
control que no existía — los campos de fecha y lugar de nacimiento
quedaban bloqueados una vez fijados, y nada en Ajustes podía vaciarlos. No
tenemos constancia de que alguien se basara en esa frase y no pudiera
actuar conforme a ella, pero no podemos descartarlo, y en cualquier caso la
frase fue falsa durante todo el tiempo que estuvo publicada. Ajustes
incorpora ahora un control **Eliminar datos de nacimiento** — una acción de
mantener pulsado, a propósito, para que no se pueda activar por accidente —
que borra tu fecha, hora y lugar de nacimiento y sus coordenadas, elimina
la carta natal, y elimina el texto de la historia natal generado a partir
de esa carta, todo en la misma acción, de inmediato, e irreversiblemente.
La **Sección 3.3** ahora describe exactamente qué hace y qué no toca, en
lugar de la única frase que era antes. Las **Secciones 3.7**, **5** y **8**
se actualizan todas para mantener el resto del documento coherente con
ello.

**Por qué el dígito principal.** Ninguno de estos tres cambios es una
descripción que se pone al día con un tratamiento que ya sucedía — el
estándar al que esta sección reserva una corrección. La elección en el
registro inicial y el interruptor de Astrología son prácticas nuevas sin
nada que corregir: ninguna versión de este documento podría haberlas
descrito antes, porque no existían. El control Eliminar datos de
nacimiento tampoco es una descripción corregida de un control existente;
es un control que ahora existe donde antes no había ninguno, y cierra un
hueco que este documento no debería haber mantenido abierto tanto tiempo.
Según la regla del final de esta sección, un cambio así se gana un dígito
principal y el aviso en la app, y no importa que dos de los tres cambios
te den más elección en lugar de menos. **1.4**, y el aviso que se describe
a continuación.

**Qué no hace esta versión.** No cambia quién recibe tus datos, ni añade ni
quita ningún encargado del tratamiento — la **Sección 6** no se toca. No
cambia lo que ocurre con el resto de tu cuenta: tus entradas, tus
reflexiones, tu clima y contexto del cielo, y cualquier horóscopo semanal
que ya hubieras leído se quedan exactamente donde estaban, uses el que uses
de los tres controles nuevos. Y no aumenta lo que Tides trata sobre nadie —
si acaso, alguien que rechaza la astrología en el registro inicial hace
ahora que Tides recoja menos sobre él que lo que cualquier versión anterior
de esta app recogía por defecto. Según el paso 3 del proceso al final de
esta sección, eso significa que esta versión trae el aviso calmado dentro
de la app pero no la opción avanzada de eliminar tu cuenta antes de que el
cambio surta efecto; esa opción es para cambios que te piden más, y este no
lo hace.

**Qué cambió en la 1.3.2.** Cuatro correcciones, agrupadas abajo; la tercera
abarca tres nombres distintos. Ninguna de ellas cambia lo que recogemos, quién
lo recibe, cuánto tiempo lo conservamos ni tus derechos.

*Primera, una referencia al otro documento seguía usando su nombre antiguo.* La
**Sección 3.11** describía los catorce días gratuitos de Tides+ como expuestos
en los *Términos del servicio*. Ese documento se llama **Términos de uso** desde
la versión 1.3 de esta política, y la Sección 3.11 lo llama ya así. Las entradas
más antiguas de esta sección conservan el nombre antiguo, como dice la nota de
la 1.3 más abajo: donde ahí leas *Términos del servicio*, se refiere al mismo
documento. (Esta versión en español nunca llegó a publicar el nombre antiguo en
la Sección 3.11: ya decía Términos de uso).

*Segunda, la frase de apertura de la Sección 6.7 contradecía la apertura de la
Sección 6.* La versión 1.3 dejó de describir a los dos proveedores de inicio de
sesión y a Open-Meteo como subencargados del tratamiento, porque no tenemos con
ninguno de ellos un contrato de encargo del tratamiento y no podemos dar
instrucciones a ninguno. La Sección 6.7 —la entrada cuyo propósito entero es
explicar esa distinción— seguía empezando diciendo que todo lo que va de la 6.1
a la 6.6 *es* un subencargado del tratamiento. Ahora nombra a los cuatro que sí
lo son (**Railway**, **Sentry**, **OpenAI** y **RevenueCat**) y repite que los
demás no. La **Sección 11** abría su lista del mismo modo y ahora dice
*destinatarios*, que es lo que esa lista contiene en realidad. Esto corrige dos
frases desactualizadas; la calificación en sí cambió en la 1.3 y aquí no cambia.

*Tercera, tres cosas de la app estaban nombradas como no se llaman.* La
**Sección 8** llamaba al control de eliminación de cuenta *«Delete my account»*;
el botón dice **Eliminar cuenta**. Las **Secciones 3.3, 3.4 y 11** llamaban
*«use my current location»* al botón que lee dónde estás; dice **Usar mi
ubicación**. La **Sección 3.5** se refería a una *«superficie de patrones»*; no
hay ninguna pantalla con ese nombre — los patrones meteorológicos que describe
se muestran en la pantalla **Ecos**, que es lo que dice ahora la Sección 3.5.
Cada una de las tres describe el mismo control de siempre; solo estaba mal el
nombre que le dábamos, y un nombre que no puedes encontrar en tu pantalla no es
una descripción sobre la que puedas actuar. (De las tres, esta versión en
español solo llevaba la tercera: los dos botones ya se nombraban con su rótulo
real en español).

*Cuarta, la entrada de la 1.3.1 de abajo contaba mal sus propias correcciones.*
Decía que el nombre equivocado del interruptor aparecía en siete sitios y
después enumeraba cinco. Los dos números eran correctos, pero sobre cosas
distintas: siete apariciones, repartidas en cinco secciones, porque la Sección
6.4-bis llevaba tres de ellas. La entrada ya lo dice.

Conforme a la regla del final de esta sección, las cuatro son correcciones: un
tercer dígito y ningún aviso en la app.

**Qué cambió en la 1.3.1.** En siete sitios, esta política llamaba al control
que desactiva las reflexiones con IA un interruptor llamado *«Disable AI
reflections»*. No existe ningún control con ese nombre, y quien buscara uno no
lo habría encontrado. El control que se publica se llama **Reflexiones con IA**;
está en **Ajustes**, en **Tus datos**; y está activado de serie, así que lo que
haces es *desactivarlo*, no activar algo para deshabilitarlo. Esas siete
apariciones están en cinco sitios —el resumen de la cabecera, la **Sección
3.2**, la **Sección 6.4**, la **Sección 6.4-bis** (que llevaba tres de las
siete) y la **Sección 7.1**— y todas ellas nombran ahora el control tal como
aparece en tu pantalla. Esto no cambia nada de lo que recogemos, de quién
lo trata, de cuánto tiempo lo conservamos ni de tus derechos, y nada de las
posiciones sobre el artículo 9 del RGPD y el artículo 33 de la LGPD que esas
secciones exponen: el control descrito fue siempre el real, y solo su nombre y
su ubicación estaban mal enunciados. Conforme a la regla del final de esta
sección, eso lo convierte en una corrección: un tercer dígito y ningún aviso en
la app.

**Qué cambió en la 1.3.** Tides ofrece ahora una segunda forma de iniciar
sesión. En iPhone puedes usar **Iniciar sesión con Apple** además de Iniciar
sesión con Google; en Android no cambia nada, e Iniciar sesión con Google sigue
siendo allí la única opción. Todas las versiones de este documento anteriores a
esta decían, en un sitio y como promesa afirmativa, que *«el inicio de sesión es
solo con Iniciar sesión con Google»*. Esa frase se vuelve falsa el día en que
esto se publica, y esta versión es la entrega que vuelve a hacer verdadero el
documento. De ahí se siguen cinco cosas.

*Primera, la Sección 3.1 se reescribe en torno a dos proveedores en lugar de
uno.* Ahora dice qué identificador guardamos para cada uno, qué nos da cada
proveedor y —para Apple— tres cosas que no tienen equivalente del lado de
Google. **Hide My Email**: si lo eliges, Apple da a Tides una dirección de
reenvío privado terminada en `@privaterelay.appleid.com` y nunca llegamos a
saber tu dirección real; qué significa eso en la práctica, incluido qué pasa si
más adelante desactivas el reenvío, se expone allí. **El nombre que Apple da una
sola vez**: Apple devuelve tu nombre en la primerísima autorización y nunca más,
así que un nombre que Tides tenga no puede refrescarse nunca desde Apple, y tu
propia edición en Ajustes es la única vía para corregirlo, que es un hecho
relativo a tu derecho del **artículo 16** y se enuncia como tal. **El propio
identificador de Apple**: es estable pero está acotado a las apps de este
desarrollador, así que no es un identificador entre apps y no puede usarse para
encontrarte en ningún otro sitio. Nombra además las dos cosas pequeñas que el
inicio de sesión con Apple guarda **en tu teléfono y en ningún otro sitio** —tu
identificador de Apple y el nombre dado una sola vez, conservado brevemente para
que un inicio de sesión fallido no lo pierda— y la comprobación para la que
existen: si quitas Tides en *Ajustes → tu nombre → Inicio de sesión con Apple*,
Tides cierra tu sesión en el dispositivo en lugar de apoyarse en un permiso que
has retirado. La **Sección 5** enumera las dos junto a los demás elementos que
solo viven en el dispositivo.

*Segunda, y la que más merece tu atención: ahora guardamos una credencial, no
solo un identificador.* Apple exige que una app que ofrezca Iniciar sesión con
Apple y eliminación de cuenta dentro de la app le diga a Apple que revoque tu
autorización cuando elimines tu cuenta, y el token que lo permite solo puede
obtenerse al iniciar sesión. Así que lo obtenemos en tu primer inicio de sesión
con Apple y lo conservamos hasta que elimines la cuenta. La **Sección 3.1** lo
describe con detalle porque es lo único de nuestra base de datos que tiene poder
en lugar de significado: qué puede hacer, qué no, que su único uso es la
revocación, que se almacena **sin hash y sin cifrado adicional** —tiene que
poder reproducirse ante Apple, y un hash no puede reproducirse—, que se destruye
con tu cuenta y que, si la llamada de revocación a Apple falla, tu supresión
sigue adelante igualmente. Su base jurídica es el **artículo 6.1.f)**, interés
legítimo, y el juicio de ponderación está escrito en lugar de simplemente
afirmado. La **Sección 9** lleva ahora la misma excepción, para que la frase que
promete que todo token de actualización va con hash no quede en pie como si
cubriera también a este.

*Tercera, se añade a Apple como destinataria de identidad — y de paso se
corrige la propia etiqueta de Google.* Hay una nueva **Sección 6.1-bis** para
Apple, y se niega a llamar a Apple subencargada del tratamiento por la misma
razón por la que la **Sección 6.7** ya se niega a llamarla así para la
geocodificación: no tenemos con Apple ningún contrato de encargo del tratamiento
para el inicio de sesión, no le damos instrucciones y no podemos exigir la
supresión. Ese razonamiento se aplica con la misma exactitud a Iniciar sesión
con Google, a la que versiones anteriores de esta política sí llamaban
subencargada del tratamiento. Dos relaciones idénticas no pueden llevar
etiquetas distintas en subsecciones contiguas, así que la apertura de la
**Sección 6** y el glosario de la **Sección 14** describen ahora a las dos como
destinatarias y responsables del tratamiento por derecho propio. **Nada de lo
que recibe ninguna de las dos empresas ha cambiado**: es el nombre de una
relación corregido a la baja, hacia la descripción que menos reclama para
nosotros.

*Cuarta, la posición sobre las transferencias se enuncia como una laguna en
lugar de disimularse.* La **Sección 11** nombra ahora las dos peticiones que
nuestro servidor hace a Apple y que se refieren a ti: el canje del código de
autorización en el primer inicio de sesión y la llamada de revocación al
eliminar la cuenta. No tenemos Cláusulas Contractuales Tipo con Apple para
ninguna de las dos, y no hemos podido confirmar por nosotros mismos si Apple
Inc. está certificada bajo el Marco de Privacidad de Datos UE-EE. UU., así que
no afirmamos nada. Es la misma línea que mantuvimos para Apple en la entrada de
geocodificación y la mantenemos aquí: una garantía no verificada es peor que una
laguna nombrada, porque sobre una laguna nombrada puedes actuar. En iPhone,
Iniciar sesión con Google es la alternativa, y la certificación de Google está
confirmada.

*Quinta, varias afirmaciones de otras partes del documento se habían vuelto en
silencio específicas de una plataforma y ahora son correctas.* La entrada de
**«ningún dato biométrico»** de la **Sección 3.12** ya no dice que el inicio de
sesión sea solo con Google, y ahora dice exactamente qué ocurre cuando completas
Iniciar sesión con Apple con Face ID: la comparación se ejecuta en tu teléfono
contra el propio sistema de Apple, no llega ningún dato biométrico ni a los
servidores de Apple ni a los nuestros, y lo que nos llega es un token firmado y
nada más. La **Sección 3.8** distingue las dos cosas distintas que ahora se
llaman token de actualización. La **Sección 5** da al token de revocación de
Apple su propia línea de conservación, porque su conservación tiene una forma
que ninguna de las demás tiene. La **Sección 8** dice ahora qué *no* contiene el
botón de exportación —los identificadores de inicio de sesión, el token de
revocación, tus sesiones, el registro de facturación— y que tu derecho del
**artículo 15** alcanza hasta ellos de todos modos, por correo. La **Sección
6.8** es nueva, y existe porque Apple aparece ahora en este documento en cuatro
papeles sin relación entre sí y quien lee merece un sitio que los separe.

*Y una cosa que es solo un nombre.* Nuestro otro documento, ese al que esta
política no deja de remitirte, se llama ahora **Términos de uso** y no
*Términos del servicio*. El mismo contrato, la misma numeración, nada de su
contenido cambió por el hecho de cambiarle el nombre; las normas de la App Store
lo llaman así y la app lo llama ya así en todas partes. Donde una entrada más
antigua de las de abajo diga *Términos del servicio*, se refiere al mismo
documento.

**Por qué el dígito principal.** Esto no es una corrección de cómo se describía
algo. Un segundo proveedor de identidad es un **destinatario** nuevo de tus
datos personales, y el token de revocación es una **categoría** nueva de datos
guardados: una credencial, sobre una base jurídica que este documento no había
usado antes para nada de tu cuenta. Conforme a la regla del final de esta
sección, cualquiera de las dos por sí sola es sustantiva. Así que: **1.3**, y el
aviso que se describe a continuación.

**El aviso que debe la 1.3, y los dos anteriores.** Conforme al proceso del
final de esta sección, un cambio sustantivo se anuncia con un aviso sereno en la
app la próxima vez que la abras. Tres versiones de esta política han acumulado
esa obligación —la **1.1** (los valores por defecto de las notificaciones y la
tarjeta del horóscopo semanal para compartir), la **1.2** (la ubicación precisa
en iPhone y las revelaciones sobre Sentry y la geocodificación) y la **1.3**—,
junto con la versión **1.2** de los Términos de uso. Hasta ahora Tides no tenía
ningún mecanismo capaz de mostrar ninguno de ellos, y borradores anteriores de
esta sección lo decían, con exactitud, y dejaban la deuda por escrito.

Eso se resuelve en la versión que lleva este documento. **No estamos publicando
esta versión en una app incapaz de mostrar el aviso**: la política y el
mecanismo viajan juntos, y el aviso nombra cada versión pendiente y qué cambió
en ella, en una sola nota en lugar de cuatro o de ninguna. Si tu copia de la app
todavía no se ha actualizado a esa versión, puede que leas este texto aquí antes
de ver el aviso allí; el aviso se te sigue debiendo y lo seguirás recibiendo.

Dos cosas al respecto que preferimos decir a que las deduzcas. **Primera, llega
tarde.** El aviso de la 1.1 en particular se debe desde que aquella versión se
publicó, y entregarlo ahora no lo vuelve puntual: lo vuelve entregado. No vamos
a describir una deuda pagada tarde como una deuda pagada a tiempo. **Segunda, el
aviso señala, pero no sustituye.** Se muestra una vez, puede descartarse y no
vuelve; lo que hace eso aceptable es que todos los hechos a los que apunta están
permanentemente aquí, en esta sección, en un historial de versiones numerado que
no caduca y que no está detrás de un botón de descartar. Si alguna vez se
permitiera que esta sección quedara desactualizada, el aviso dejaría de ser
lícito — que es la razón por la que una versión de esta política sin una entrada
aquí no es algo que vayamos a publicar.

**Qué cambió en la 1.2.** Tides se está preparando para la App Store, y esta
versión hace que el documento sea verdadero para los dos teléfonos y no solo
para uno. Cambiaron siete cosas. Las cuatro primeras salieron del trabajo para
la App Store; las tres últimas salieron de releer después el propio código de la
app, y dos de ellas son lagunas que este documento no debería haber tenido.

*Primera, la precisión de la ubicación se enuncia ahora por plataforma* (la
**Sección 3.4** y las líneas que dependen de ella en el resumen de la cabecera y
en la **Sección 3.5**). Versiones anteriores decían que Tides recoge únicamente
una ubicación aproximada. Eso es cierto en Android, donde la app bloquea el
permiso de ubicación precisa y solo puede recibir una posición gruesa, y allí era cierto cuando se escribió esto; Android ha declarado después también el permiso de ubicación precisa, y la **Sección 3.4** indica ahora la precisión para ambos teléfonos. **No** es cierto en iPhone, donde la coordenada es tan
precisa como iOS la comunique. Nos planteamos pedir a iOS una posición de
precisión deliberadamente reducida y lo descartamos, por el motivo expuesto en
la Sección 3.4 —habría hecho que el tiempo dejara de resolverse en silencio para
algunas personas— y la etiqueta de privacidad de la App Store de Apple declara
Ubicación precisa en consecuencia. Una política que contradijera la propia
etiqueta de tienda de la app habría sido peor que cualquiera de las dos
afirmaciones por separado. Lo que no ha cambiado, en ninguna de las dos
plataformas, es que Tides lee tu ubicación solo en primer plano y nunca en
segundo plano.

*Segunda, la sección de Sentry describe ahora la medición de rendimiento, y
describe los breadcrumbs con exactitud* (la **Sección 3.10** y la **Sección
6.3**). La app siempre ha estado configurada con una tasa de muestreo de trazado
de rendimiento que versiones anteriores de esta política no mencionaban nunca, y
la descripción de lo que contiene el rastro de breadcrumbs de un informe de
fallo era errónea: ponía como ejemplo los nombres de las pantallas, cuando el
rastro está hecho en realidad de las peticiones de red que la app envió y de sus
propios mensajes de diagnóstico. La Sección 3.10 expone ahora qué revelan esas
peticiones —incluidas las dos direcciones web que llevan el identificador de una
entrada, aunque nunca su contenido— y es franca al decir que el ajuste de
trazado, aun estando activado, no tiene detrás ninguna instrumentación en la
compilación actual y está por tanto en gran medida inactivo. Describe un
tratamiento y una configuración que ya estaban ahí, y es uno de los dos cambios
de esta versión que afectan a quienes usan Tides hoy; el quinto, más abajo, es el
otro.

*Tercera, la afirmación tajante «no usamos analítica» se ha acotado en lugar de
suprimirse* (el resumen de la cabecera y la **Sección 3.12**). Lo que es cierto,
y sigue siendo una diferencia real entre Tides y casi todo lo que tiene al lado,
es que en Tides no hay ninguna biblioteca de analítica de producto: ningún
seguimiento de eventos, ningún embudo, ningún perfil de cómo usas la app. Lo que
inducía a error es que la etiqueta de la App Store de Apple archiva los datos
anónimos de fallos y de rendimiento bajo una finalidad que la propia Apple llama
*Analytics*, de modo que quien comparara documento y etiqueta habría encontrado
la política negando una palabra que la etiqueta usa. Los dos sitios enuncian
ahora la regla y nombran la única excepción.

*Cuarta, el documento ya no habla solo Android.* El Android Keystore es ahora el
Keystore o el Llavero, según tu teléfono; el párrafo del identificador
publicitario dice ahora además, de forma afirmativa, que Tides no solicita nunca
el IDFA y no muestra nunca el aviso de App Tracking Transparency de Apple; «el
manifiesto de Android» ha pasado a ser los permisos que declara cada plataforma,
ambos enumerados; y Tides+ se compra ahora a través de la App Store o de Google
Play, con Apple y Google como vendedor oficial cada uno en su propia plataforma.
En la 1.2, Apple aparecía en este documento en tres papeles, no en dos:
distribuidora, vendedora oficial de una compra de Tides+ y —el que no tiene nada
que ver con la tienda— operadora del geocodificador que tu iPhone usa para
convertir una coordenada en el nombre de un lugar, que es el quinto cambio de
abajo. La versión 1.3 añade un cuarto, Apple como proveedora de identidad, y la
**Sección 6.8** reúne ahora la lista entera en un solo sitio. Apple no es
subencargada del tratamiento de tus datos de Tides en ninguno de los cuatro, y
las **Secciones 6.7 y 6.1-bis** explican por qué los papeles de geocodificación
y de inicio de sesión se enumeran aparte de los subencargados del tratamiento y
no entre ellos.

*Quinta, ahora nombramos a quien convierte tu coordenada en el nombre de un
lugar* (la **Sección 3.4**, una nueva **Sección 6.7**, la **Sección 11** y el
glosario de la **Sección 14**). Este es el cambio de esta versión que menos
cómodos nos deja hacer tan tarde. Tides siempre ha necesitado el nombre de una
ciudad para ponerlo bajo tu entrada, y siempre lo ha obtenido como lo hacen las
apps: pidiéndoselo al propio sistema operativo del teléfono, que realiza la
consulta por red enviando la coordenada a Apple en iPhone o, en teléfonos
Android que llevan Google Play Services, a Google. **Ninguna versión de esta
política anterior a esta lo mencionaba.** Nada de la app ha cambiado; lo que ha
cambiado es que el hecho está ahora por escrito, junto con qué se envía, qué
guardamos de la respuesta (un nombre), con qué poca frecuencia ocurre y cómo
evitarlo. En Android esto ha estado activo desde siempre.

*Sexta, la Sección 6.5 ya no dice que Open-Meteo recibe «únicamente latitud y
longitud».* Eso era cierto de la consulta del tiempo, que hace nuestro servidor.
No era cierto de la búsqueda de lugares, que hace tu teléfono: cuando buscas un
lugar escribiéndolo —tu ubicación actual, o el pueblo en el que naciste—, el
texto que escribes y el idioma de tu interfaz van a la API de búsqueda de
Open-Meteo. Una afirmación de exhaustividad que no es exhaustiva es peor que
ninguna afirmación, sobre todo cuando el texto en cuestión es la búsqueda que
alguien hace de su lugar de nacimiento. Las **Secciones 3.3 y 6.5** describen
ahora los dos flujos por separado.

*Séptima, se describe el widget de la pantalla de inicio* (**Sección 3.2**).
Nada de él se recoge ni se envía —se dibuja en tu dispositivo, a partir de datos
que ya nos diste, y no hace ninguna petición de red—, pero un widget sí pone el
ánimo de hoy en una superficie que otras personas pueden ver por encima de tu
hombro. Eso merece un párrafo en una política de privacidad antes que nada.

**Por qué el dígito principal y no un tercero.** Dos de los cuatro primeros
cambios son correcciones en el sentido que define esta sección. La revelación
sobre Sentry describe un tratamiento que ya estaba ocurriendo pero que se
describía de forma incompleta: el ejemplo que esta sección nombra expresamente.
La redacción sobre la analítica corrige una afirmación demasiado amplia para un
conjunto de hechos que no ha cambiado. Por sí solas, esas dos habrían sido la
1.1.3. El cambio de la ubicación no es de esa clase: en iPhone, Tides recibe una
coordenada precisa donde en Android solo puede recibir una aproximada, y eso es
un cambio en lo que recogemos, no en cómo lo describíamos. Una sola pasada toma
un solo número de versión y rige la clase superior, así que esta es la **1.2**.

**Por qué las tres últimas se integraron en lugar de recibir un número propio.**
Se redactaron después de escribir la 1.2 pero antes de que se publicara ninguna
1.2: nadie ha leído una 1.2 que no las tuviera. En lugar de publicar una versión
y corregirla en la misma semana, las integramos y reescribimos esta entrada para
describir las siete. Un número de versión existe para que un texto que alguien
ha leído pueda referenciarse después; un número al que ningún lector llegó nunca
no tiene nada que preservar. Sobre el fondo: dos de las tres son correcciones en
el sentido que define esta sección — descripciones que eran incompletas (el
widget) o erróneas (Open-Meteo) sobre un tratamiento que ya estaba ocurriendo.
La quinta no lo es. Nombrar a un destinatario por primera vez es un cambio en
*con quién lo compartimos*, que esta sección trata como sustantivo sea cual sea
la razón por la que el nombre faltaba; si la 1.2 ya hubiera salido, habría
llevado una versión propia. Integrarla hace de la 1.2 una versión sustantiva más
grande, no más pequeña, y no acorta lo que se debe más abajo.

**La 1.2 te debía un aviso en la app, y es uno de los tres que el aviso descrito
arriba entrega por fin.** Cuando se redactó la 1.2, Tides no tenía ningún
mecanismo capaz de mostrar un aviso, y este párrafo lo decía. De los siete
cambios, los que hicieron real la deuda fueron los párrafos de la
geocodificación: afectan a quienes usan Tides en Android hoy, nombraron a dos
destinatarios que este documento no había nombrado nunca, y la única razón por la
que se leen como una corrección y no como una práctica nueva es que deberían
haberse puesto por escrito antes. Los párrafos de Sentry corrigen una descripción
sin añadir nada a lo que se recoge; el párrafo de la ubicación precisa describe
un teléfono en el que todavía nadie usaba Tides, y se te aplica por primera vez
en el momento en que instalas Tides en un iPhone y le concedes permiso de
ubicación — un momento en el que iOS te pregunta directamente, y en el que puedes
negarte, o concederlo sin precisión. Nada de eso hizo que el aviso dejara de
deberse. Se debía entonces y se entrega tarde.

**Qué cambió en la 1.1.2.** Se corrigieron tres descripciones del periodo
gratuito de Tides+. Versiones anteriores describían Tides+ como vendido a través
de Google Play «con una prueba gratuita» (**Secciones 3.11** y **4**). No hay
ninguna prueba de la tienda: los catorce días gratuitos que recibe cada cuenta
nueva se los concedemos nosotros al registrarse y no implican ninguna compra ni
ningún dato de facturación, tal como exponen ahora los Términos del servicio en
la **Sección 3-bis.4**. La **Sección 3.11** y la **Sección 6.6** describen ahora
en consecuencia el tipo de periodo de la suscripción, y la **Sección 3.12** ya no
dice que RevenueCat nos muestre cuántas pruebas gratuitas están activas. **Esto
no cambia nada de lo que recogemos, de quién lo trata, de cuánto tiempo lo
conservamos ni de tus derechos**: los datos de facturación de la **Sección 3.11**
no cambian. Conforme a la regla del final de esta sección, eso lo convierte en
una corrección y no en un cambio sustantivo: un tercer dígito y ningún aviso en
la app. El cambio correspondiente en los Términos del servicio (versión **1.2**)
*sí* es sustantivo, porque afecta al dinero y a tu derecho de desistimiento.

**Qué cambió en la 1.1.1.** La dirección de contacto del responsable del
tratamiento, en todos los sitios en que aparece en este documento, es ahora
`hello@example.com`. No cambió nada más: ni lo que recogemos, ni quién lo
trata, ni cuánto tiempo lo conservamos, ni tus derechos. Conforme a la regla del
final de esta sección, eso lo convierte en una corrección y no en un cambio
sustantivo: un tercer dígito y ningún aviso en la app.

**Qué cambió en la 1.1.** Esa versión es sustantiva, no editorial: cambia el
estado por defecto de los cuatro interruptores de notificación descritos en la
**Sección 3.9**, y describe, por primera vez, la tarjeta del horóscopo semanal
para compartir generada en el dispositivo, en la **Sección 3.13**. Los dos
cambios están cubiertos por el proceso de abajo: un único aviso sereno en la
app, que resume los dos, es lo que verás.

Cuando cambiemos esta política de una forma que afecte a lo que recogemos, a con
quién lo compartimos o a cuáles son tus derechos:

1. Actualizaremos el número de versión y la fecha de **última actualización**.
2. Te mostraremos, en la app, una pantalla serena que resume qué ha cambiado,
   con **Aceptar** y **Ahora no**. Una versión de Tides publicada antes del
   cambio no puede mostrarla; se te pregunta la primera vez que abras una que
   sí pueda.
3. Te pediremos que aceptes el cambio en esa pantalla. Usar Tides no se
   considera aceptarlo.
4. Te daremos la opción de eliminar tu cuenta antes de que el cambio surta
   efecto para ti. Si eliges **Ahora no**, puedes seguir leyendo tu diario,
   exportarlo y eliminar tu cuenta durante 30 días, tras los cuales se
   elimina tu cuenta (**Sección 2-bis**).

Hasta la versión 1.12 esta lista tenía tres pasos: un aviso y la opción de
eliminar tu cuenta. La versión 1.12 añadió la elección de aceptar y los 30
días después de **Ahora no**.

Los cambios editoriales, y las correcciones que arreglan una descripción
inexacta sin cambiar lo que realmente recogemos, quién lo trata o cuáles son tus
derechos (corregir una errata, aclarar una redacción, corregir la garantía legal
que se indica que aporta un subencargado del tratamiento, o describir un
tratamiento que ya estaba ocurriendo pero se describía de forma incompleta),
actualizan la fecha de **última actualización** sin un cambio sustantivo de
versión y sin aviso en la app. Para que todo texto publicado siga teniendo su
propia referencia, una corrección así añade o incrementa un tercer dígito —1.0
pasa a 1.0.1— mientras los dígitos iniciales siguen recogiendo el fondo de la
política, que no ha cambiado.

---

## 13. Contacto

- **Consultas sobre privacidad:** `hello@example.com`
- **Responsable del tratamiento:** Tiago Oliver Pinheiro Oliveira, España
- **Dirección postal:** Carrer Provença 60, 08901 Hospitalet de Llobregat, Barcelona, España
- **Autoridad de control:** [AEPD](https://www.aepd.es), C/ Jorge Juan, 6,
  28001 Madrid, España

---

## 14. Un glosario breve

- **Datos personales.** Cualquier información que te identifique, o que pudiera
  identificarte al combinarse con otros datos. Tu correo es un dato personal. Tu
  entrada de ánimo es un dato personal.
- **Responsable del tratamiento.** La parte que decide por qué y cómo se tratan
  los datos personales. En el caso de Tides, es Tiago Oliver Pinheiro Oliveira.
- **Encargado / subencargado del tratamiento.** Una parte que trata datos
  personales por cuenta del responsable del tratamiento, siguiendo sus
  instrucciones, bajo un contrato que así lo dice. **Railway, Sentry, OpenAI, RevenueCat y Resend** son los subencargados del tratamiento de Tides.
- **Destinatario.** Cualquiera a quien se comuniquen tus datos personales; un
  grupo más amplio que el de los subencargados del tratamiento, porque un
  destinatario no tiene por qué estar actuando siguiendo nuestras instrucciones.
  Tides tiene cuatro: **Google y Apple como proveedores de inicio de sesión**
  (**Secciones 6.1 y 6.1-bis**), **Open-Meteo** (**Sección 6.5**) y **Apple y
  Google otra vez** cuando tu teléfono convierte una coordenada en el nombre de
  un lugar (**Secciones 3.4 y 6.7**). Los nombramos como destinatarios y no como
  subencargados del tratamiento porque ninguno de esos pasos se realiza siguiendo
  nuestras instrucciones ni al amparo de un contrato de encargo del tratamiento
  con nosotros — y llamarlos subencargados del tratamiento reclamaría para ti una
  protección que no hemos obtenido.
- **Base jurídica.** El fundamento jurídico del artículo 6 del RGPD que justifica
  una actividad de tratamiento concreta. Las cuatro en las que nos apoyamos son:
  el consentimiento (art. 6.1.a)), la ejecución de un contrato (art. 6.1.b)),
  una obligación legal (art. 6.1.c)), usada solo para el registro de lo que
  aceptaste (**Sección 2-bis**), y el interés legítimo (art. 6.1.f)).
- **Consentimiento explícito (artículo 9.2.a) del RGPD).** Para los datos
  relativos a la salud, el artículo 9 exige una condición además de la base
  jurídica. Para tu diario, las lecturas con IA y *Lo que Tides va
  notando*, la que usamos es tu consentimiento explícito (**Sección
  2-bis**).
- **Derechos del interesado.** Los derechos establecidos en los artículos 15 a 22
  del RGPD. Consulta la **Sección 7**.
