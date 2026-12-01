# Tides — Política de Privacidade

**Última atualização:** 2026-11-19
**Versão:** 1.16.1
**Contato:** hello@example.com

---

## Em resumo

Tentamos escrever isto de um jeito que você consiga de fato ler. Aqui estão os pontos principais:

- O Tides guarda seus registros de humor, o que você escreve e a data e o lugar aproximado associados a um registro quando você permite a localização. Só no Android você pode escolher uma camada de astrologia e informar data, horário e local de nascimento; o iPhone não os pede nem os mostra. A localização é lida apenas com o app aberto. Qualquer um dos celulares pode fornecer uma leitura precisa para buscar o nome de um lugar com a Apple ou com o provedor de localização do aparelho Android. As coordenadas enviadas ao Tides e guardadas após esta mudança são arredondadas para uma grade de 0,03 grau. Com o tempo, os registros com lugar formam um histórico aproximado de onde você escreveu. A Seção 3.4 explica a escolha, os destinatários, os lugares guardados e como pedir sua remoção. Também usamos o lugar salvo na sua conta na contagem anônima do céu coletivo ali descrita.
- **Você concorda com o que esta política descreve quando aceita os nossos
  Termos de Uso e esta política, e essa concordância inclui informações sobre
  a sua saúde.** O que você escreve no Tides pode falar da sua saúde, e
  semanas de registros de humor podem dizer algo sobre como você tem estado;
  por isso tratamos o seu diário como informação sobre a sua saúde, por
  precaução. A condição em que nos apoiamos é o seu consentimento explícito.
  Uma conta nova o dá ao entrar. Uma conta criada antes da versão que você
  está lendo o dá ao tocar em **Aceitar** na tela do app que mostra o que
  mudou. Ele cobre o
  seu diário, as leituras com IA enquanto estiverem ligadas e *O que o
  Tides vai percebendo*, se você ligar. Se você escolher **Agora não**, pode
  continuar lendo o seu diário por 30 dias, e depois excluímos a sua conta.
  O Tides é para pessoas a partir de 16 anos. A **Seção 2-bis** explica
  tudo, inclusive como revogar.
- Há três formas de entrar, e uma delas é nova. No Android, você pode usar o
  **Google Sign-In** ou um **endereço de e-mail e uma senha**. No iPhone, você
  pode usar o **Sign in with Apple**, o Google Sign-In ou um endereço de e-mail
  e uma senha — a Apple continua sendo oferecida primeiro. Com a Apple ou com o
  Google, recebemos o seu endereço de e-mail, um identificador da conta com que
  você entrou e, quando o provedor nos dá um, o seu nome; **nunca vemos a sua
  senha da Apple ou do Google**, e se você usar o **Hide My Email** da Apple
  também nunca ficamos sabendo o seu endereço real. Com um endereço de e-mail e
  uma senha, não há provedor nenhum no meio: você digita os dois, e **a senha
  fica guardada por nós** — não a senha, mas um hash de mão única feito com
  scrypt, do qual a senha não pode ser lida de volta, nem por nós nem por quem
  levasse o banco de dados. É o primeiro segredo de login seu que o Tides já
  guardou, e preferimos dizer isso com clareza a deixar que chegue sem aviso.
  A Seção 3.1 expõe as três, inclusive a única credencial da Apple que
  armazenamos e que não é um identificador.
- **Então o Tides agora envia e-mail para você, o que nunca fazia.** Três
  coisas e mais nenhuma: um código de seis dígitos para confirmar o seu
  endereço; um código de seis dígitos para definir uma senha nova quando você
  perdeu a sua; e, quando alguém tenta criar uma conta nova num endereço que já
  tem uma, um aviso curto a esse endereço dizendo isso e explicando como
  entrar. Cada um dos códigos é um número que você digita de volta no app — sem
  links para clicar, sem página na web, sem nenhuma imagem que nos informe que
  você abriu. Não há e-mail de boas-vindas, nem newsletter, nem resumo, nem
  lembrete por e-mail, nem nada que chamaríamos de marketing, e a Seção 4
  transforma isso numa promessa, e não numa descrição. O correio é transportado
  para nós pela **Resend**, que é nova neste documento e está descrita na Seção
  6.6-bis; ela recebe o endereço e a mensagem, e mais nada sobre você.
- Quando as leituras com IA estão ligadas (padrão no Android; no iPhone você escolhe antes), enviamos à OpenAI, nos Estados Unidos, em chamadas separadas, o que você escreve numa entrada, para quatro coisas: escrever a leitura do dia; tirar da entrada um registro curto do que ela tratava, com os nomes das pessoas e dos lugares que aparecem nela e trechos curtos do que você escreveu, palavra por palavra; responder a uma resposta sua abaixo da leitura, se você escrever uma; e rodar uma verificação de segurança em busca de sinais de autolesão. A **Seção 6.4** lista o que cada chamada envia. Com as leituras com IA ligadas, uma leitura pode oferecer uma interpretação provisória de uma relação ou dúvida no que você escreveu hoje ou antes; você decide se faz sentido. Em resumo: a leitura do dia recebe o que você escreveu; a palavra de humor que você escolheu e com quanta força ela se aplicava; o dia da semana e a hora local em que você escreveu, e quanto tempo antes ou depois do nascer ou do pôr do sol isso foi; o tempo em volta de você, em palavras, e a fase da lua; e, quando uma entrada anterior dos últimos sessenta dias compartilha um tema com a de hoje, até duas passagens curtas dela, palavra por palavra, junto com os títulos, as aberturas e as perguntas das suas últimas leituras. A leitura do dia também pode receber até seis rótulos de temas, pessoas e lugares tirados da entrada de hoje. Se você retoma um fio que manteve, vão também o rótulo dele e uma indicação aproximada de quando o manteve; uma passagem da entrada de origem pode ter mais de sessenta dias. A chamada que faz o registro recebe a entrada, a palavra de humor e com quanta força ela se aplicava, e, numa linha só, os nomes de pessoas e lugares que você usou em entradas anteriores. A chamada que responde a uma resposta recebe a sua entrada, a leitura que lhe foi mostrada e a sua resposta. Cada resposta também é enviada à verificação de segurança. Quando a OpenAI escreve uma resposta, outra chamada, feita até duas vezes, a verifica com as suas próprias palavras antes que você a veja; ela recebe a sua entrada, a sua resposta, o texto escrito pela OpenAI e, se a leitura tinha uma, a pergunta dela. Até a versão 1.14 a leitura do dia levava, no lugar dessas passagens, uma comparação com a sua entrada anterior e alguns fatos das suas entradas anteriores; a **Seção 12** diz o que mudou e por quê. Somente no Android, quando você deixa o texto do registro vazio e a astrologia está ligada, vai também uma linha curta de contexto de céu; com texto escrito, ela não vai. Com as leituras com IA ligadas, a carta semanal, no Android e no iPhone, envia juntas as entradas da semana. **Não acrescentamos a nenhuma dessas chamadas o seu nome, o seu e-mail, o identificador da sua conta, os seus dados de nascimento nem as suas coordenadas.** O que você mesmo escreve, ou o que uma passagem ou uma leitura que nós fornecemos repete dos seus escritos anteriores, pode sim chegar à OpenAI. Até a versão 1.5.1, este item dizia que o texto do seu registro era a única coisa que enviávamos; não era, e a **Seção 12** diz desde quando. A OpenAI não treina os modelos dela com nada disso. Você pode desligar as leituras com IA a qualquer momento nos Ajustes, em **Seus dados** → **Leituras com IA**; quando está desligado, nada do que você escreve é enviado à OpenAI. No Android, o seu horóscopo semanal e a sua história natal também são escritos pela OpenAI, mas a partir do seu mapa, e não das suas entradas: quem governa esses dois é o controle de **Astrologia**, não este.
- **Você pode falar uma entrada em vez de digitá-la.** Novidade da versão 1.16. Quando você toca em Falar, o seu celular grava até cinco minutos e envia a gravação, pelo nosso servidor, à **OpenAI** nos Estados Unidos para que ela a escreva. **A gravação sempre sai do seu celular**, e exige que as leituras com IA estejam ligadas: com as leituras com IA desligadas, Falar não é oferecido. O Tides não armazena nem registra a gravação nos seus servidores, e a tabela de retenção publicada pela OpenAI informa que o serviço de transcrição que usamos não retém conteúdo para monitoramento de abusos. As palavras voltam para a caixa da entrada para você lê-las e mudá-las, e se tornam um registro salvo só quando você salva; palavras ainda não salvas podem ficar no celular como explica a Seção 3.2. Para evitar, escreva em vez de falar ou desligue as leituras com IA. A Seção 3.2-quinquies detalha tudo, com a permissão do microfone e o limite diário de 15 minutos.
- **Cada dia pode mostrar do que tratava e aceitar até duas respostas curtas.** Novidade da versão 1.14. Depois de escrever, a página desse dia pode mostrar alguns rótulos tirados das suas próprias palavras (um tema como *trabalho*, uma pessoa, um lugar), e você pode tirar qualquer um deles. Cada rótulo é guardado com as palavras de onde saiu; a página do dia mostra os rótulos, e os Ecos mostram as palavras ao lado de um tema. Ela pode oferecer manter à vista, por catorze dias, algo que ficou em aberto. E você pode responder à sua leitura, até duas vezes: cada resposta passa pela verificação de segurança da OpenAI; a primeira resposta pode ser escrita pela OpenAI, e então devolve o que você disse e não traz pergunta nenhuma; uma linha fixa é usada no lugar dela quando o provedor falha ou o Tides não tem capacidade naquele momento, e uma resposta sinalizada não recebe resposta; a segunda é sempre uma linha fixa que nenhuma IA escreve. Os rótulos são tirados no nosso servidor de toda entrada que você escreve com as leituras com IA ligadas, seja qual for a versão do app que você use. Nas versões do app publicadas antes desta, eles são guardados e estão na sua exportação, mas não são mostrados, e lá não há nada para tirar. As respostas e os rótulos são guardados com a entrada e ninguém no Tides os lê; uma resposta nunca é usada para fazer o registro de memória nem um rótulo. O que você escreve sobre outras pessoas, um nome ou *minha irmã*, pode virar um rótulo, que é mostrado a você e a mais ninguém; o nome também permanece no seu próprio texto e pode aparecer nas leituras e respostas descritas mais abaixo. Desligar as leituras com IA interrompe os rótulos novos e as respostas novas; o que já existe fica. As **Seções 3.7-quater e 6.4** explicam tudo.
- **No Android, com a astrologia ligada, o Tides mostra uma ilustração semanal do céu noturno desenhada por uma IA a partir do céu daquela semana.** Ela é a mesma para todo mundo e nada sobre você entra nela: uma vez por semana o nosso servidor pede à OpenAI que a desenhe a partir da data e das posições do céu, e uma segunda chamada verifica a imagem. O seu celular a baixa do nosso servidor, que recebe a semana e o endereço de rede do seu celular, como em qualquer pedido. A **Seção 3.6-bis** explica. Ela é introduzida por etapas; até chegar à sua conta, o app mostra quatro ilustrações fixas. O card de compartilhar o horóscopo semanal não a usa.
- **O Tides pode perceber como os seus dias mudam, se você ligar.** Fica
  desligado até você ligar: o Tides oferece uma vez, numa breve apresentação
  depois que você já fez algum registro, e você pode ligar ou desligar
  quando quiser em **Ajustes → Seus dados → O que o Tides vai percebendo**.
  Com as semanas, ele pode ver que os seus dias ficaram mais pesados ou mais
  leves, que um assunto ou uma palavra de humor aparece mais ou menos vezes,
  ou que um assunto costuma vir em dias mais pesados ou mais leves. Ele
  devolve isso a você como uma frase com que você pode se identificar ou que
  pode deixar de lado. É calculado no nosso servidor, **sem IA**, a partir das
  palavras de humor que você escolhe, de onde elas ficam no dial, de quando
  você fez o registro e dos temas dos seus registros de memória, olhando os
  180 dias anteriores. Ele nunca lê as suas frases, e só você vê o que ele
  encontra. **Ao desligar, o que ele tinha percebido é apagado na hora.** A
  **Seção 3.7-ter** explica.
- Não há nenhuma biblioteca de análise no Tides: sem Mixpanel, sem
  Amplitude, sem PostHog, sem Firebase Analytics e sem rastreamento de
  eventos. **Nós contamos, sim, como o Tides é usado**, no nosso servidor, a
  partir dos registros que ele já guarda, numa página privada que só o Tiago
  vê: cadastros, quantas pessoas voltam semana após semana, quantos registros
  de humor existem e quantos têm palavras escritas, com que frequência cada
  palavra de humor é escolhida, quais funções estão ligadas, quanto custa a
  IA e quais versões do app estão em uso. Ela também lista as contas uma a
  uma, com a atividade de cada uma e nunca com o conteúdo. As contagens sobre
  sonhos, registros de memória, as perguntas opcionais e *O que o Tides vai
  percebendo* não aparecem quando descreveriam de uma a quatro pessoas. Ela
  nunca mostra uma frase que você escreveu e nunca lê um indicador de
  segurança. A **Seção 3.15** explica tudo isso. A única coisa nova guardada
  para ela é qual versão do app o seu celular usa (**Seção 3.8-ter**). Até a
  versão 1.13, este item dizia que as únicas contagens que fazíamos eram duas
  sobre *O que o Tides vai percebendo*. Não era verdade, e a **Seção 12** diz
  desde quando. O desenho da tela **Você** é calculado no seu
  celular a partir das suas entradas cada vez que você o vê; não guardamos
  o desenho em si. Guardamos o registro de memória da **Seção 3.7-bis**; os
  rótulos, os nomes, os trechos curtos palavra por palavra, o fio mantido e as
  respostas de cada dia (**Seção 3.7-quater**); os fatos que acompanham as
  leituras do dia escritas antes da versão 1.14 (**Seção 3.7**); e, se você
  ligar, o que o Tides foi percebendo sobre os seus dias (**Seção 3.7-ter**).
  Cada um é feito para você e não é mostrado a mais ninguém. A versão 1.11
  dizia, por engano, que o desenho era guardado e que esses fatos não eram; a
  **Seção 12** explica as duas correções. Até a versão 1.8, este item dizia
  "sem perfil seu",
  assim, seco, o que era mais largo do que a verdade. Não veiculamos
  anúncios. Não vendemos os seus dados, nem os compartilhamos para
  publicidade; quem os recebe, e por quê, está na **Seção 6**. Não
  rastreamos você entre apps ou sites, e o Tides nunca mostra o aviso de
  permissão de rastreamento da Apple, porque não tem rastreamento nenhum a
  pedir que você autorize. O rótulo de privacidade da App Store classifica
  duas coisas sob uma finalidade que a própria Apple chama de *Analytics*: a
  telemetria de falhas e desempenho do próximo tópico e as contagens da
  **Seção 3.15**. É só isso que a palavra quer dizer ali.
- O Tides+ (a nossa assinatura paga opcional) está **desativado no momento**:
  toda conta tem a profundidade que ele guarda, sem cobrança nenhuma, não há
  nada para comprar, e nenhum dia gratuito é concedido, porque não há
  necessidade. Isso não é só um fato comercial — mudou com quem acontecem dois
  tratamentos, e a **Seção 3.11-bis** diz exatamente o quê. Quando o Tides+
  está ativado, ele é comprado pela App Store no iPhone, ou pelo Google Play no
  Android, e usamos um serviço chamado RevenueCat
  para confirmar que uma compra é real e manter a sua assinatura ativa em
  vários aparelhos. A RevenueCat recebe um identificador de conta aleatório e o
  seu histórico de compras do Tides — nunca o seu nome, e-mail ou qualquer
  coisa que você tenha escrito. Ninguém no Tides vê o número do seu cartão; a
  Apple ou o Google cuida do pagamento em si.
- Coletamos relatórios anônimos de falha pela Sentry para saber quando o app
  quebra, e o app também está configurado para enviar medições anônimas de
  tempo de resposta das suas requisições, guardando cerca de uma em cada cinco.
  Não vinculamos a sua identidade a nenhuma das duas, e a configuração que
  anexaria o seu endereço de IP está desligada no código do app. Um relatório
  de falha carrega, sim, a lista de requisições que o app fez pouco antes de
  falhar, e alguns desses endereços de rede podem conter o identificador de um
  registro salvo — nunca o conteúdo dele. A Seção 3.10 expõe isso por inteiro.
- Na tela **Você**, o Tides **pode** oferecer um conjunto curto de perguntas —
  seis — sobre como você tem se sentido ultimamente. **Elas não estão ligadas
  neste momento: ninguém está sendo perguntado e nada foi respondido**, e a
  **Seção 3.2-bis** as descreve mesmo assim, em vez de esperar pelo dia em que
  estiverem. Responder seria escolha sua, você
  pode pular qualquer uma delas e, se sair antes do fim, não guardamos nada.
  Não há pontuação nem resultado; as respostas só dão ao desenho daquela tela
  um pouco mais de material. Elas nunca chegam à OpenAI nem a nenhum outro
  provedor de IA, e excluir a sua conta as exclui. Se você disser não, anotamos
  que você disse não — e nada além disso — para não perguntarmos de novo; a
  **Seção 3.2-bis** explica tudo isso.
- Você pode exportar os dados da sua conta e do diário num arquivo JSON pelos
  Ajustes. Para outros dados pessoais que guardamos, escreva para nós
  (**Seção 8**).
- Você pode excluir a sua conta pelos Ajustes. Quando você faz isso, os seus
  dados são removidos definitivamente em até 30 dias.
- Se qualquer coisa neste documento soar errada para você, escreva para
  `hello@example.com`. Uma pessoa de verdade responde.

O resto deste documento é a versão longa desses onze tópicos, na linguagem que
um regulador ou um leitor atento espera.

---

## 1. Quem somos

O Tides é construído e operado por **Tiago Oliver Pinheiro Oliveira**, como
desenvolvedor individual, com sede na Espanha. Para os fins do **Regulamento
Geral sobre a Proteção de Dados (Regulamento (UE) 2016/679, "RGPD")** e da
**Ley Orgánica 3/2018 (LOPDGDD)** espanhola, Tiago Oliver Pinheiro Oliveira é
o **controlador** de todos os dados pessoais tratados por meio do aplicativo
móvel Tides.

**Contato:**

- E-mail: `hello@example.com`
- Endereço postal: Carrer Provença 60, 08901 Hospitalet de Llobregat, Barcelona, Spain
- País de estabelecimento: Espanha
- Autoridade de controle: **Agencia Española de Protección de Datos (AEPD)**,
  C/ Jorge Juan, 6, 28001 Madrid, Espanha — [www.aepd.es](https://www.aepd.es)

Não há obrigação legal de nomear um encarregado pela proteção de dados
(*Data Protection Officer*, DPO) nos termos do artigo 37 do RGPD para uma
operação do tamanho e do alcance do Tides. Os endereços de contato acima são o
canal para qualquer questão de proteção de dados.

---

## 2. O que esta política abrange

Esta política descreve como tratamos dados pessoais quando você usa o
**aplicativo móvel Tides** no Android ou no iPhone. Ela se aplica ao app
Tides, ao servidor do Tides (hospedado na Railway) e aos suboperadores
nomeados na **Seção 6**.

As plataformas compartilham conta e a maior parte do processamento no servidor, mas não todos os recursos. Astrologia, dados de nascimento, mapas, leituras natais, horóscopos semanais, a ilustração semanal do céu (Seção 3.6-bis) e o card para compartilhá-los existem só no Android. A carta semanal é escrita e mostrada nas duas, exceto que o iPhone só mostra uma escrita sem a camada de astrologia. O app para iPhone não os mostra nem os pede nas suas telas, mesmo que você os tenha usado antes no Android. Uma exportação solicitada no iPhone mantém os mesmos campos das duas plataformas e pode incluir dados históricos de nascimento e mapas do Android; a Seção 8 explica o arquivo JSON e a tela de compartilhamento do sistema. O Android tem dois widgets de tela inicial; o app atual para iPhone não inclui widgets (Seção 3.2). Sonhos e ensaios são descritos nas Seções 3.2-ter e 3.14. No iPhone com iOS 18 ou posterior, escrever no app Saúde é opcional e está descrito na Seção 3.2-quater. No iPhone, a escolha inicial sobre compartilhar dados com IA aparece antes de qualquer tela do diário; no Android as leituras com IA continuam ligadas em uma conta nova, a menos que você as desligue. A Seção 6.4 explica o que vai à OpenAI quando estão ligadas.

Ela não abrange serviços de terceiros que você alcança seguindo um link para
fora do Tides, nem as telas de configuração que o seu próprio celular oferece
para a conta com que você entrou (os ajustes do seu Apple ID, ou a tela da sua
conta Google — onde você pode mudar o e-mail vinculado ao seu login, ou revogar
por completo o acesso do Tides). Esses serviços têm políticas de privacidade
próprias, que se aplicam quando você está dentro deles.

---

## 2-bis. Aceitar esta política, e as informações sobre a sua saúde que estão no seu diário

Você concorda com o tratamento que esta política descreve quando aceita os
**Termos de Uso** e esta **Política de Privacidade**. Para as informações do
seu diário que podem dizer respeito à sua saúde, essa aceitação é também o
seu **consentimento explícito**. Esta seção diz quando você o dá, o que ele
cobre, por que pedimos, como revogá-lo e o que acontece se você preferir não
aceitar uma versão nova.

**Quando você aceita.**

- **Uma conta nova** aceita os dois documentos ao entrar. A linha abaixo dos
  botões de entrada diz isso — *"Ao continuar, você concorda com nossos
  Termos de Uso e nossa Política de Privacidade"* — e abre cada um deles.
- **Uma conta criada antes da versão que você está lendo** vê, no app, uma
  tela que explica o que mudou, com **Aceitar** e **Agora não**. Tocar em **Aceitar**
  é a sua aceitação. Fechar a tela sem escolher nenhum dos dois não registra
  nada, e a tela volta da próxima vez que você abrir o Tides. Até você
  escolher, a sua conta funciona como antes desta versão, com os documentos
  que você aceitou na época.
- **Uma versão do Tides lançada antes da versão que você está lendo não
  consegue pedir que você a aceite.** Se é a versão que você usa, a sua conta
  continua funcionando como antes, não ser perguntado não exclui nada, e você
  é perguntado na primeira vez que abrir uma versão que consiga. Uma versão
  lançada para uma versão anterior destes documentos ainda pode mostrar a tela
  daquela versão, se você ainda não respondeu a ela; o que você escolher ali vale
  para essa versão, e a pergunta sobre esta vem depois, numa versão que consiga
  mostrá-la.

**O que a sua aceitação cobre.** O tratamento que esta política descreve
para três coisas:

1. **O seu diário**: os seus registros de humor, o que você escreve, os seus
   sonhos se você os guardar, e o que o Tides calcula a partir deles para
   você ver (**Seções 3.2, 3.2-ter, 3.7, 3.7-bis e 3.7-quater**) (incluindo os rótulos,
   os nomes de pessoas e lugares, o fio mantido e as respostas de cada dia), e os
   totais de todo o Tides que contamos a partir deles (**Seção 3.15**).
2. **As leituras com IA**, enquanto estiverem ligadas (**Seções 6.4 e
   6.4-bis**): a leitura do dia, o registro e os rótulos tirados de cada entrada,
   a resposta a uma resposta sua, a carta semanal e a verificação de segurança. Quando você escolhe Falar, sua gravação também é enviada pelo nosso servidor à OpenAI para transcrição antes de você salvar uma entrada, como descreve a Seção 3.2-quinquies.
3. ***O que o Tides vai percebendo***, se você ligar (**Seção 3.7-ter**).

Ela não substitui as escolhas separadas que o Tides pede a você sobre a
permissão de localização, as notificações, a astrologia e os dados de
nascimento, o app Saúde da Apple e as perguntas opcionais. Cada uma mantém a
sua própria escolha e a sua própria base, descritas na sua seção.

**Por que tratamos o seu diário como informação sobre a sua saúde.** O que você escreve pode dizer qualquer coisa, inclusive como estão o seu corpo ou a sua
mente. A verificação de segurança da **Seção 6.4-bis** o lê em busca de
sinais de autolesão, e o registro de memória da **Seção 3.7-bis** pode anotar
um tema como *o sono* ou *como o seu corpo se sente*. Isso pode claramente
dizer respeito à sua saúde. Se semanas de palavras de humor, sozinhas, são
informação sobre a saúde é menos claro: uma palavra de humor é algo comum,
mas um padrão ao longo de semanas pode sugerir como alguém tem estado. Não
esperamos essa questão se resolver. **Por precaução, tratamos todo o seu
diário — o que você escreve e os humores que você registra — e o que o Tides
calcula a partir dele sobre você como dados relativos à saúde** nos termos do
**artigo 9º do RGPD**, e como dados pessoais sensíveis nos termos do **art.
5º, II, da LGPD**. É uma escolha nossa para protegê-lo mais. Não é uma
conclusão sobre você, nem a afirmação de que um tribunal tenha dito isso de
todo diário de humor.

**A base legal.** Cada seção desta política indica a base legal do **artigo
6º do RGPD** para o seu próprio tratamento. Para as informações que podem
dizer respeito à sua saúde, a condição em que nos apoiamos é o seu
**consentimento explícito do artigo 9º, 2, a), do RGPD**, dado ao aceitar os
Termos de Uso e esta política. Para quem está no Brasil, é o seu
consentimento nos termos do **art. 11, I, da LGPD**, dado da mesma forma. Os Termos de Uso apresentam esse consentimento numa seção
própria (a **Seção 1-bis** dos Termos). Nada nesta seção muda o que as
**Seções 6.2, 6.4-bis, 7.1 e 11** dizem sobre as transferências para fora do
EEE e do Brasil.

**Guardar o seu diário é o serviço.** Guardar o seu diário é o que o Tides
faz, então esse consentimento é uma condição para usar o Tides no que diz
respeito ao próprio diário. As leituras com IA e *O que o Tides vai
percebendo* não são condições: cada uma tem o seu próprio controle, e o
Tides funciona sem nenhuma das duas.

**Revogar o seu consentimento** (**artigo 7º, 3, do RGPD**; **art. 8º, §
5º, da LGPD**). Revogar está tão ao seu alcance quanto dar. Isso não torna
ilícito o que fizemos antes da revogação.

- **Leituras com IA**: desligue em **Ajustes → Seus dados → Leituras com
  IA**. Nada mais do que você escrever é enviado à OpenAI, e nenhum registro
  de memória novo é escrito (**Seção 3.7-bis**).
- **O que o Tides vai percebendo**: desligue em **Ajustes → Seus dados**. O
  que ele tinha percebido é apagado na hora (**Seção 3.7-ter**).
- **O seu diário**: use **Excluir conta** em **Ajustes → Seus dados**, ou
  escreva para `hello@example.com` dizendo que revoga o seu
  consentimento. Nos dois casos excluímos a sua conta e tudo o que ela
  contém, como faz **Excluir conta**. Se quiser uma cópia, use antes
  **Exportar meus dados** (**Seção 8**).

**Se você escolher Agora não.** Isto se aplica só a uma conta criada antes da
versão 1.12, ou antes de uma versão posterior que volte a perguntar.

- Você pode continuar lendo o seu diário, exportá-lo e excluir a sua conta.
  Numa versão do Tides que mostra a tela, você não pode escrever uma entrada
  nova até aceitar: tocar no lugar onde você escreveria traz a tela de volta,
  e uma linha em **Termos e privacidade**, nos **Ajustes**, também.
- Registramos a data em que você escolheu **Agora não**. **30 dias depois
  dessa data**, a menos que você tenha aceitado antes, excluímos a sua conta
  e tudo o que esta política descreve como guardado com ela, do mesmo jeito
  que **Excluir conta**: do banco de dados em uso na hora (**Seção 5**). O app avisa isso uma vez, quando você
  escolhe **Agora não**. Não enviamos e-mail nem lembrete, e não aparece
  nenhuma data nem contagem regressiva.
- Se você escolher **Agora não** mais de uma vez, os 30 dias continuam
  contando a partir da primeira.
- Se você aceitar dentro desses 30 dias, nada é excluído e a data é apagada.
- Uma versão do Tides lançada antes da versão em que você escolheu **Agora
  não**, em outro celular, não consegue mostrar essa tela, e talvez ainda
  deixe você salvar entradas novas. Tudo o que está na conta, inclusive o
  que foi salvo assim, é excluído ao fim dos 30 dias.

**O registro que guardamos da sua resposta.**

- **O quê.** Três campos da sua conta: a versão destes documentos que você
  aceitou (`termsAcceptedVersion`), quando aceitou (`termsAcceptedAt`) e, se
  você escolheu **Agora não**, a data em que escolheu (`termsDeclinedAt`).
  Numa conta nova, os dois primeiros são escritos quando a conta é criada,
  com a versão vigente naquele momento.
- **Por quê.** Para podermos demonstrar com o que você concordou e quando, e
  para que os 30 dias acima tenham uma data a partir da qual contar.
- **Base legal.** Para a aceitação, o **artigo 6º, 1, c), do RGPD**, lido com
  o **artigo 7º, 1**, que nos obriga a poder demonstrar que você deu o
  consentimento. Para a data em que você escolheu **Agora não**, o **artigo
  6º, 1, b)**, porque é a data a partir da qual os Termos de Uso contam os 30
  dias.
- **Onde fica.** Na sua conta, no banco de dados Postgres da Railway
  (**Seção 6.2**).
- **Por quanto tempo.** Enquanto a sua conta existir. É excluído com ela.
- **Na sua exportação.** Os três campos estão na sua exportação de dados
  (**Seção 8**).

**Idade.** O Tides é para pessoas a partir de 16 anos (**Seção 10**).

---

## 3. Os dados que coletamos, por quê, e a base legal

Usamos a estrutura exigida pelo artigo 13 do RGPD: para cada categoria de dados
pessoais, dizemos *o que* coletamos, *por que* precisamos, a *base legal* do
artigo 6º do RGPD, *onde* isso fica armazenado e *por quanto tempo* guardamos.

### 3.1 Identidade da conta

**O quê.** O seu endereço de e-mail, um identificador da conta com que você
entrou, o seu nome de exibição quando recebemos um, o idioma em que o Tides está
(tirado do seu celular quando a conta é criada, e que você pode mudar nos
**Ajustes**), o tema que você escolhe nos **Ajustes**, e qual dos quatro estilos de
leitura você escolheu para a sua leitura do dia (**Ajustes → Leitura**).

Qual identificador guardamos depende de como você entrou, e o que você pode
usar para entrar depende do seu celular:

- **Google Sign-In** — oferecido no Android e no iPhone. Recebemos o seu
  endereço de e-mail, o seu nome e o identificador da sua conta Google (a
  claim `sub` do token de ID verificado do Google).
- **Sign in with Apple** — oferecido só no iPhone. Recebemos o identificador
  da sua conta Apple (a claim `sub` do token de identidade verificado da
  Apple, armazenado como `appleId`), um endereço de e-mail e o seu nome
  **uma única vez**, na primeiríssima autorização. Quando a Apple nos dá um,
  também armazenamos um **token de revogação**, descrito mais adiante e que é
  o único item desta seção que não é simplesmente um identificador.
- **Um endereço de e-mail e uma senha** — oferecido nas duas plataformas. Aqui
  não há provedor e ninguém nos diz que era você: você digita um endereço,
  escolhe uma senha, e nós armazenamos **um hash de mão única dessa senha,
  feito com scrypt** (`passwordHash`), a hora em que ela foi definida pela
  última vez (`passwordUpdatedAt`) e a hora em que você confirmou o endereço
  (`emailVerifiedAt`). A senha nós não armazenamos. Um hash de scrypt é
  deliberadamente lento e exigente em memória, o que é justamente o que torna
  adivinhá-lo caro em vez de instantâneo, e ele não pode ser transformado de
  volta no que você digitou — nem por nós, nem por quem levasse uma cópia do
  nosso banco de dados. A confirmação e a recuperação dessa senha funcionam
  por código de seis dígitos, descrito em subseção própria mais abaixo e na
  **Seção 3.8-bis**.

O Sign in with Apple não está disponível no Android. As regras da App Store da
Apple exigem que um app que ofereça login de terceiros ofereça o Sign in with
Apple ao lado dele, então no iPhone ele está lá e é apresentado primeiro. Qual
das três usar é escolha sua, e nenhuma delas muda qualquer outra coisa neste
documento: o mesmo diário, os mesmos dados, os mesmos direitos.

**Por quê.** Para criar e manter a sua conta, para autenticar você nas sessões
seguintes, para devolver os seus dados ao aparelho de onde você entra, para
deixar o idioma do app no que você escolheu, e para escrever a sua leitura do
dia no estilo de leitura que você escolheu.

**Base legal.** Artigo 6º, 1, b), do RGPD — *execução de contrato* (você nos
pediu para hospedar o seu diário; precisamos de uma conta para isso). Para o
idioma, o tema e o estilo de leitura, também o artigo 6º, 1, a) —
*consentimento*, porque você pode mudar qualquer um deles a qualquer momento,
sem consequência. O token de
revogação da Apple se apoia numa base diferente, indicada onde ele é descrito
abaixo.

**O que nunca recebemos da Apple nem do Google.** A sua senha de lá. E nada
mais da conta também: nem os seus contatos, nem a sua agenda, nem as suas
fotos, nem os seus arquivos, nem os seus outros apps, nem a sua atividade em
qualquer lugar fora do Tides. O Tides pede a cada provedor identidade e nada
além disso — um endereço de e-mail, um nome, um identificador — e não consegue
ler nem agir sobre a sua conta Apple ou Google. A terceira forma de entrar não
muda isso: uma senha do Tides é uma senha do Tides, não tem relação com a sua
senha da Apple ou do Google, e se você tiver usado a mesma nos dois lugares
não teríamos como saber.

**O único e-mail que o Tides envia para você.** Até a versão 1.9 deste
documento, a resposta honesta aqui era *nenhum* — o Tides não tinha senha,
então não tinha nada a confirmar e nada a redefinir, e um endereço na sua conta
era um nome para ela, e não um jeito de chegarmos até você. Isso mudou, e este
parágrafo é a mudança. Há exatamente três coisas que o Tides pode enviar para
você agora, e cada uma delas responde a algo que aconteceu no app um instante
antes:

- **Um código para confirmar o seu endereço**, quando você cria uma conta com
  um endereço de e-mail e uma senha.
- **Um código para definir uma senha nova**, quando você nos diz que perdeu a
  sua.
- **Um aviso de que você já tem uma conta**, enviado só quando alguém tenta
  criar uma conta nova no seu endereço. Ele diz que a conta já está lá e como
  entrar nela — com a Apple ou o Google, se foi assim que você entrou, ou pelo
  caminho da senha esquecida, se você tem senha. Ele nunca contém uma senha, e
  nada na sua conta muda por ele ter sido enviado. Este existe por um motivo
  que vale enunciar em vez de esconder: quando alguém digita o seu endereço na
  tela de criação de conta, a tela não diz nada a essa pessoa (veja abaixo),
  então o único lugar honesto para dizer *"já existe uma conta aqui"* é a
  caixa de e-mail que é dona dela.

Essa é a lista inteira. Não há e-mail de boas-vindas, nem newsletter, nem
resumo, nem lembrete, nem anúncio, nem nada promocional — a **Seção 4** enuncia
isso como compromisso, e não como descrição do hoje, e a lista acima só pode
crescer se antes mudarmos este documento. Cada mensagem traz um número de seis
dígitos e a explicação mais simples possível de para que ele serve. Ela não
traz link para clicar, nem anexo, nem imagem, nem nada que nos informe se você
abriu.

**Duas coisas sobre o próprio e-mail que você deveria ouvir de nós em vez de
deduzir.** Primeira: e-mail não é privado como o resto do Tides é — a mensagem
passa por quem administra a sua caixa de e-mail, e essa pessoa pode lê-la,
assim como qualquer outra que consiga abrir a sua caixa de entrada. Segunda:
não somos nós que enviamos — uma empresa chamada **Resend** envia por nós, sob
a nossa instrução, e recebe o seu endereço e a mensagem para poder fazer isso.
A **Seção 6.6-bis** descreve exatamente o que ela recebe, onde está e o que
pode fazer com isso.

**O que sobra do parágrafo que estava aqui.** Um endereço na sua conta continua
sendo, para a maioria das pessoas, um nome para a conta, e não um canal: se
você entra com a Apple ou com o Google e nunca define uma senha, o Tides
continua não enviando absolutamente nada para você.

**Onde fica armazenado.** Banco de dados Postgres na Railway. Veja a **Seção
6** para a região de hospedagem e o mecanismo de transferência internacional.

**Por quanto tempo.** Até você excluir a sua conta. Veja a **Seção 8** para a
mecânica da exclusão.

#### Se você entra com um endereço de e-mail e uma senha

**O que guardamos, e em que estado.** O seu endereço; um **hash de scrypt** da
sua senha, com um sal aleatório único para você e uma marca de versão para que
possamos fortalecer o hash mais adiante sem trancar ninguém para fora; a hora
em que a senha foi definida pela última vez; e a hora em que você confirmou o
endereço. A senha em si nunca é escrita no nosso banco de dados, nunca é
escrita num log e nunca fica na memória do nosso servidor por mais tempo que o
instante necessário para verificá-la.

**Confirmar o seu endereço.** Quando você cria uma conta por esse caminho,
enviamos um código de seis dígitos para o endereço que você digitou, e você o
digita de volta no app. Até isso acontecer, a conta está não confirmada. O
código dura pouco — ele deixa de funcionar em questão de minutos — e só pode
ser tentado um número pequeno de vezes antes de ser recusado, que é o que
impede alguém de entrar na base de tentativa. A **Seção 3.8-bis** descreve o
que armazenamos enquanto um código está vivo, e com que rapidez ele vai.

**Se você esquecer a sua senha.** O mesmo mecanismo ao contrário: você pede um
código, nós enviamos, você digita de volta e escolhe uma senha nova. Não
podemos dizer a senha antiga, porque não a temos.

**Não dizemos a ninguém se um endereço tem conta no Tides — nem a quem
pergunta.** Quando você nos pede para criar uma conta ou para enviar um código
de recuperação, a resposta do app é a mesma tanto se aquele endereço já é
conhecido por nós como se não, e o tempo que a resposta leva para chegar também
é. Isso é deliberado, e vale explicar em vez de deixar como curiosidade da
interface. O Tides é um diário sobre como as pessoas se sentem; *se uma pessoa
em particular o usa* já é, por si, algo privado dela, e uma resposta que
variasse permitiria a qualquer um com um endereço de e-mail descobrir. Então a
resposta não varia. A consequência prática para você é pequena, mas real: se
você pedir um código de recuperação e nenhum chegar, o motivo mais provável é
que a conta esteja em outro endereço, ou que você tenha entrado com a Apple ou
com o Google e não tenha senha a recuperar. Escreva para
`hello@example.com` e uma pessoa vai ajudar.

**O que acontece se você já tem uma conta nesse endereço.** O Tides mantém uma
conta por pessoa, não uma por forma de entrar. Se você já entrou com a Apple ou
com o Google nesse endereço e pede para definir uma senha nele, não criamos em
silêncio um segundo diário, e não anexamos uma senha com base na força de um
formulário que qualquer pessoa poderia ter preenchido. O e-mail que chega diz
que a conta existe e como entrar nela; a resposta do app na tela é a mesma que
todo mundo recebe.

**E no sentido inverso, que tem uma consequência que preferimos enunciar.** Se
alguém digitou o seu endereço no Tides, escolheu uma senha e nunca a confirmou,
e depois você entra com a Apple ou com o Google nesse mesmo endereço, **o
cadastro pendente é descartado, e a senha que estava esperando nele nunca chega
a ser nada** — os códigos ainda pendentes para ele vão no mesmo momento — e a
conta é sua. Nada daquela pessoa permanece, e ela não consegue entrar. Se foi
você quem começou, o efeito é que uma senha que você escolheu mas nunca
confirmou nunca passou a valer, e você definiria outra. Preferimos que você
leia isso aqui a que descubra.

#### Se você usa o Hide My Email da Apple

Ao entrar com a Apple, você pode escolher guardar o seu endereço para si. A
Apple então entrega ao Tides um **endereço de encaminhamento privado**
terminado em `@privaterelay.appleid.com`, gerado só para o Tides, e **nunca
ficamos sabendo o seu endereço de e-mail real**. O endereço de encaminhamento é
o que armazenamos, o que aparece nos Ajustes e o que fica na sua conta em todo
lugar em que esta política diz "e-mail".

O correio enviado a um endereço de encaminhamento é repassado a você pela
Apple, o que significa que a Apple consegue ver que houve um repasse. Na
prática, nada é enviado para lá por nós: as mensagens descritas acima existem
só para uma conta com senha, e uma conta que você alcança com o Sign in with
Apple não precisa de nenhuma. Para os nossos fins, o encaminhamento é um
identificador, e não um canal — e continua sendo um, a menos que você escolha
definir uma senha, momento em que os códigos da **Seção 3.8-bis** chegariam a
você pelo repassador da Apple como qualquer outro e-mail.

Vale conhecer duas consequências:

- **Se você desligar o encaminhamento mais tarde**, ou remover o Tides por
  completo em *Ajustes → seu nome → Sign in with Apple*, a sua conta do Tides
  não é afetada e continua funcionando. O Tides reconhece você pelo
  identificador Apple, não pelo endereço, e não relê o seu e-mail na Apple
  depois que a sua conta é criada — então o endereço de encaminhamento
  permanece na sua conta, exatamente como estava, até você excluir a conta. O
  que para é o correio para aquele endereço, que é um correio que não enviamos.
- **Isso torna você mais difícil de reconhecer por e-mail.** A **Seção 8** diz
  que, quando não conseguimos nos certificar de que um pedido vem do titular da
  conta, podemos pedir que você confirme a partir do endereço que está na
  conta. Um endereço de encaminhamento deixa isso desajeitado. Se você nos
  escrever de um endereço que não temos, avise; vamos pedir algo que só o
  titular da conta saberia — a data do seu primeiro registro, por exemplo — em
  vez de recusar um direito seu por causa de como você escolheu entrar.

#### O nome que a Apple envia uma única vez, e como mudá-lo

A Apple devolve o seu nome **só na primeiríssima autorização**, e nada em todos
os logins seguintes. Então: se você compartilhou o seu nome naquele primeiro
login, o Tides o armazena ali. Se você recusou, o Tides não armazena nome nenhum nem pede um a você; você pode acrescentar um quando quiser em Ajustes → Conta → Nome. Até a versão 1.15 esta frase dizia que o primeiro acesso pedia um nome a todo mundo; essa tela não existe mais.

Como a Apple nunca envia duas vezes, o app toma uma precaução que vale nomear:
naquela primeira autorização, ele grava o nome no armazenamento seguro
criptografado do seu próprio celular *antes* de enviá-lo ao nosso servidor, e o
apaga de lá assim que o servidor o recebe. Se o login falhar no meio do caminho
— sem sinal, servidor inacessível —, o nome sobrevive no seu aparelho para a
nova tentativa, em vez de se perder de vez. Ele é mantido só para isso, só até
o próximo login bem-sucedido, e nunca sai do seu celular a não ser como parte
do login para o qual foi capturado.

Depois disso, a Apple não pode nos dar o nome de novo, e o Tides nunca
sobrescreve um nome que já tem com algo que um provedor envie depois. Isso tem
uma consequência para o seu **direito de retificação (artigo 16 do RGPD)** que
preferimos declarar a deixar você deduzir: **a sua própria edição é o caminho,
e é o único caminho.** Ajustes → Conta → Nome. Um nome que você definir ali
sempre prevalece, e nada vindo da Apple ou do Google pode deslocá-lo.

#### O seu identificador Apple é restrito ao Tides

O identificador que a Apple nos dá é estável — o mesmo valor todas as vezes, que
é como reconhecemos a sua conta —, mas é **específico dos apps deste
desenvolvedor**. Não é um identificador entre apps nem entre empresas: outro
desenvolvedor que use o Sign in with Apple para autenticar você recebe um valor
diferente, e o nosso não pode ser usado para localizar você em nenhum outro
lugar. Também não é o seu Apple ID: ele não contém nem o seu nome nem o seu
e-mail, e não pode ser usado para entrar em coisa alguma.

#### O token de revogação — uma credencial que guardamos, não um identificador

Este merece um parágrafo cuidadoso só para ele, porque é a única coisa no banco
de dados do Tides que tem *poder*, e não apenas significado.

A Apple exige que um app que ofereça Sign in with Apple e exclusão de conta
dentro do app, quando você excluir a sua conta, avise a Apple para revogar a
autorização que você deu. Fazer isso exige um token que só pode ser obtido no
momento em que você entra. Então, no seu primeiro login com a Apple, o nosso
servidor troca o código de autorização de uso único que a Apple entrega ao app
por um **refresh token**, e o mantém na sua conta (`appleRefreshToken`).

- **O que ele pode fazer.** Junto com uma chave de assinatura que só o nosso
  servidor tem, ele pode chamar a Apple e revogar a autorização do Tides para a
  sua conta Apple. **É a única coisa para a qual algum dia o usamos.**
- **O que ele não pode fazer.** Ele nunca é usado para autenticar você, nunca é
  usado para ler nada da sua conta Apple, nunca é enviado ao seu celular e
  nunca é compartilhado com ninguém. O Tides emite as próprias sessões (**Seção
  3.8**) e não volta à Apple depois da primeira verificação.
- **Onde fica armazenado, e em que estado.** Na sua linha do nosso banco de
  dados Postgres na Railway. **Ele é armazenado como a Apple o emitiu — em
  texto puro naquela coluna, sem criptografia adicional da nossa parte e sem
  hash.** Ele não pode receber hash: o objetivo inteiro é reenviá-lo à Apple
  mais tarde, e um hash de mão única não pode ser reenviado. O que o protege é
  a criptografia em repouso do próprio banco (**Seção 6.2**), o TLS em trânsito
  e os limites de acesso da **Seção 9** — e nada além disso. Preferimos dizer
  isso com todas as letras a deixar a palavra "token" sugerir uma proteção que
  ele não tem.
- **Base legal.** Artigo 6º, 1, f), do RGPD — *legítimo interesse*. O interesse
  é duplo: poder distribuir o Tides na App Store, o que exige isso, e tornar a
  sua exclusão efetiva também na Apple, e não só aqui. É necessário, e não
  conveniente, porque a Apple não oferece outro caminho e o token só pode ser
  obtido no login. Contra isso, a intromissão é uma única sequência opaca de
  caracteres que nunca é usada para autenticar você, nunca é usada para
  descobrir nada a seu respeito e nunca é vista por ninguém fora do nosso banco
  de dados. Consideramos que o equilíbrio favorece o tratamento. Você tem
  **direito de oposição** nos termos da **Seção 7** — embora opor-se signifique
  que não poderíamos realizar a revogação por você, e remover o Tides em
  *Ajustes → seu nome → Sign in with Apple* ficaria por sua conta.
- **Por quanto tempo, e o que acontece no fim.** Até você excluir a sua conta.
  Nesse momento ele é usado uma vez — para avisar a Apple que revogue — e depois
  destruído junto com a linha. **Se a chamada de revogação à Apple falhar, a sua
  exclusão segue adiante mesmo assim.** Não vamos manter a sua eliminação refém
  da disponibilidade da Apple. Quando isso acontece, registramos a falha no
  nosso próprio log de servidor, associada ao identificador da sua conta, para
  que saibamos que ocorreu; o token vai embora junto com a linha, então a
  chamada não pode ser repetida, e remover a autorização do Tides passa a ser
  algo que cabe a você fazer em *Ajustes → seu nome → Sign in with Apple*.

#### O que fica no seu celular, e a verificação que desconecta você

Duas pequenas coisas ligadas ao login com a Apple ficam **apenas no seu
aparelho**, no mesmo armazenamento seguro criptografado que o app usa para os
seus tokens de login — o Keychain no iPhone — e **nenhuma das duas é enviada ao
nosso servidor**:

- **O seu identificador Apple**, para que o app possa perguntar ao iOS se a
  autorização que você deu ao Tides continua válida. Já temos esse
  identificador no servidor também; a cópia no celular existe porque a pergunta
  precisa ser feita no celular.
- **O nome que a Apple enviou uma única vez**, por pouco tempo, pelo motivo
  descrito logo acima, e apagado assim que o nosso servidor o recebe.

As duas são apagadas quando você sai da conta, e as duas vão embora quando você
desinstala o Tides.

**Para que serve a verificação.** Se você remover o Tides em *Ajustes → seu
nome → Sign in with Apple*, o iOS avisa o app — na hora, se o Tides estiver
aberto, e na próxima abertura, se estiver fechado. Quando isso acontece, **o
Tides desconecta você no aparelho**, em vez de deixar você numa sessão apoiada
numa autorização que você retirou. Isso é uma desconexão, não uma exclusão: a
sua conta e tudo o que há nela ficam exatamente onde estão, e excluí-los é um
ato separado que você toma nos Ajustes (**Seção 8**). A verificação roda contra
o sistema da própria Apple no seu celular; ela não envia nada para nós e nada
para os servidores da Apple.

#### Se você entra por mais de um caminho

O Tides mantém **uma conta por pessoa**, não uma por forma de login. Se você
criou a conta com o Google e depois entra com a Apple usando o mesmo endereço
de e-mail — e a Apple nos diz que esse endereço está verificado —, vinculamos o
identificador Apple à conta que você já tem. Mesmo diário, mesmos registros,
nada duplicado. Funciona da mesma forma no sentido inverso, e a subseção acima
descreve o que acontece quando uma senha e um provedor se encontram no mesmo
endereço.

Essa correspondência é feita comparando o endereço que o provedor nos dá com o
endereço que já está na sua conta. É uma etapa pequena de tratamento, e nós a
nomeamos em vez de deixar você descobri-la: a comparação é tudo o que fazemos
com o endereço, e ela produz ou uma correspondência, ou uma conta nova.

Dois limites, os dois valendo a pena conhecer antes de você contar com isso:

- **Um encaminhamento do Hide My Email não vai coincidir.** Um endereço de
  encaminhamento não é o endereço da sua conta Google, então ele não vai
  encontrar uma conta que você já tenha, e o Tides vai criar uma **segunda
  conta, separada**, com um diário próprio. Se isso acontecer e a sua intenção
  era ter uma só, escreva para `hello@example.com`.
- **Se a Apple nos disser que o endereço não está verificado, recusamos o
  login** em vez de juntar duas contas com base numa afirmação não verificada.
  Você vê um erro de login, não uma fusão.

### 3.2 Os registros do seu diário

**O quê.** Cada registro de humor armazena: um valor de intensidade (1–5), uma
palavra descritora que você escolheu de uma lista fixa, um texto livre, com as suas próprias palavras (até 5.000 caracteres), e o horário em que
o registro foi criado. Até a versão 1.14 isto dizia que o texto do registro era uma frase
curta; onde esta política diz "texto do registro", entende-se o que você
escreveu nesse campo, seja qual for a extensão.

**Por quê.** Isso *é* o produto. Os registros de humor são o diário que o Tides
foi feito para guardar para você. Sem eles, o app não tem nada para mostrar na
tela Diário.

**Base legal.** Artigo 6º, 1, b), do RGPD — *execução de contrato*. Para as
informações do seu diário que podem dizer respeito à sua saúde, que tratamos
como se fossem todas, também o **artigo 9º, 2, a), do RGPD — o seu
consentimento explícito**, dado ao aceitar os Termos de Uso e esta política
(**Seção 2-bis**).

**Dados de categoria especial (artigo 9º do RGPD).** O campo de texto livre de um registro pode conter o que a pessoa escolher escrever nele, inclusive
afirmações que tocam em saúde física ou mental, crenças religiosas ou
filosóficas, ou sexualidade. **Não traçamos perfil seu para fins analíticos
nem publicitários, e não construímos nenhuma imagem sua para vender nem para
decidir nada com ela.** Até a versão 1.11.1, esta frase seguia dizendo que
não extraímos inferências de saúde além da verificação de segurança da
**Seção 6.4-bis**. Isso não era exato. Parte do que o Tides calcula a partir
das suas próprias entradas diz algo sobre como você tem estado ao longo de
semanas: uma das linhas curtas das telas **Diário** e **Ecos** compara as
palavras de humor dos seus registros recentes com as dos anteriores, e o
registro de memória da **Seção 3.7-bis** anota um humor e até três temas por
entrada, como *sleep* (sono). Pela leitura cautelosa do artigo 9º exposta
abaixo, tratamos esses dados como informação sobre a sua saúde, seja qual
for a nossa intenção. Cada uma dessas coisas é feita para você, não é
mostrada a mais ninguém e não decide nada. Existe, sim, uma imagem sua que
nós construímos, e preferimos nomeá-la a deixar que a frase em negrito acima
seja lida mais larga do que deve: o desenho da tela **Você** é feito
automaticamente a partir dos seus próprios registros de humor — e, se você
as deu, a partir das respostas opcionais descritas na **Seção 3.2-bis**. Sob
o **artigo 4º, 4), do RGPD** isso é definição de perfil, então chamamos de
definição de perfil em vez de buscar uma palavra mais macia. Ela é feita
para você, é mostrada a você e não é mostrada a mais ninguém. Ela não decide
nada: não concede nada, não retém nada, não precifica nada e não ordena você
diante de ninguém — de modo que **não** é uma decisão automatizada do
**artigo 22 do RGPD**.

Há uma segunda coisa que derivamos das suas entradas e guardamos, e esta
versão da política a descreve pela primeira vez: um registro curto do que cada
entrada tratava, para que a sua leitura do dia possa guardar alguma memória
das entradas anteriores. Como o desenho, isso é definição de perfil sob o
**artigo 4º, 4), do RGPD**, e é assim que chamamos; como o desenho, é feito
para você, não é mostrado a mais ninguém e não decide nada. A **Seção
3.7-bis** descreve tudo — o que ele contém, em quais contas isso acontece,
como o tratamos sob o artigo 9º e os três jeitos diferentes de interrompê-lo
ou de removê-lo. Até a versão 1.8, nenhuma parte deste documento mencionava esse
registro, e a **Seção 12** diz por quanto tempo.

Há uma terceira coisa que calculamos a partir das suas entradas quando a
leitura do dia é escrita a partir do texto do seu registro e que — como o registro de
memória — é guardada: alguns fatos simples sobre as suas entradas recentes,
como quando você escolheu pela última vez a mesma palavra de humor, se as
suas últimas entradas foram sentidas com mais ou com menos força do que a de
hoje, e um assunto que apareceu em várias entradas este mês. Eles são
calculados no nosso servidor com entradas que você já tinha salvado e depois
enviados, numa linha só, ao modelo que escreve a sua leitura (**Seção 6.4**,
*Ao lado da sua entrada*); eles existem para que a leitura possa pôr um
desses fatos ao lado do que você escreveu, em vez de encontrar você nova a
cada dia. Não guardamos a linha tal como foi enviada, mas os fatos que ela
contém são guardados com a leitura para a qual foram calculados, como parte
do contexto mantido com ela (**Seção 3.7**). Eles estão na sua exportação e
são mantidos enquanto essa leitura for mantida: até você excluir a sua
conta, ou até você nos pedir que excluamos a entrada (**Seção 8**). Até a
versão 1.11.1, este parágrafo dizia que eles não eram guardados nem
armazenados como nada próprio, e a **Seção 12** conta isso. É um olhar
automático sobre o seu próprio comportamento ao longo das entradas, então,
sob o **artigo 4º, 4), do RGPD**, também é definição de perfil, e é assim
que chamamos, pela mesma razão das outras duas. Como elas, é feita para
você, não é mostrada a mais ninguém e não decide nada. E não conta nada
contra você: não há nela nenhuma sequência, nenhuma série de dias, nenhuma
contagem dos dias em que você não escreveu e nenhuma linha que diga que você
não escreveu.

A partir da versão 1.14, uma leitura do dia escrita a partir do texto do seu registro não
leva mais essa linha de fatos nem uma comparação com a sua entrada anterior. Em
vez disso, recebe até duas passagens curtas das suas entradas anteriores
(**Seção 6.4**). Os fatos já guardados com as leituras escritas antes da 1.14
continuam com elas, enquanto essas leituras forem mantidas.

Uma quarta coisa é calculada a partir dos seus registros, **só se você
ligar**: *O que o Tides vai percebendo*, que olha semanas dos seus registros
em busca de alguns tipos de mudança e devolve cada um a você como uma frase
com que você pode se identificar ou que pode deixar de lado. É calculada no
nosso servidor sem IA, a partir das palavras de humor que você escolhe, de
onde elas ficam no dial, de quando você fez o registro e dos temas dos seus
registros de memória; nunca lê o texto do seu registro. É definição de perfil sob o
**artigo 4º, 4), do RGPD**, como as outras três, é guardada enquanto estiver
ligada, e ao desligar é apagada. A **Seção 3.7-ter** a descreve por inteiro.

Uma quinta coisa é calculada a partir das suas entradas, novidade da versão
1.14: quando uma entrada tem texto, o Tides tira dele alguns rótulos (até três
temas da lista fixa de vinte e dois da **Seção 3.7-bis**, até quatro pessoas e
até três lugares), cada um com o trecho curto das suas próprias palavras em que
se apoia, e os mostra a você nesse dia. É um tratamento automatizado das suas
próprias entradas para dizer do que tratam, então, sob o **artigo 4º, 4), do
RGPD**, é definição de perfil, e é assim que chamamos. Como os outros, é feito
para você, não é mostrado a mais ninguém e não decide nada: não é uma
pontuação, nunca recebe um nome para o seu humor, e você pode tirar qualquer
rótulo. A **Seção 3.7-quater** explica tudo.

**Outras pessoas no que você escreve.** O que você escreve pode citar outras
pessoas — um amigo, uma mãe, um colega, *minha irmã* — e dizer coisas sobre elas,
inclusive sobre a saúde ou a vida privada delas. Faz parte do seu diário e o
tratamos como esta política trata o resto do seu diário (**Seção 2-bis**). Não
entramos em contato com as pessoas de quem você escreve e não pedimos nada a
elas. Quando os rótulos estão ligados (**Seção 3.7-quater**), o Tides também
guarda cada nome ou relação que reconhece como um rótulo da sua conta, com as
palavras que você usou, para poder mostrá-lo de volta. Um rótulo é mostrado só a
você. Os rótulos pertencem à sua conta: não são cruzados com outras contas nem
com ninguém fora do Tides, e não os usamos para montar um perfil dessa pessoa.
Os nomes de outras pessoas podem permanecer no texto do seu diário e nos
rótulos, nos fios, nas leituras e nas respostas que esta política descreve. Um
nome vai à OpenAI onde a **Seção 6.4** diz. Não podemos avisar as pessoas de quem você escreve de que aparecem num
diário que guardamos, porque não sabemos quem são nem como encontrá-las, e tentar
seria desproporcional (**artigo 14, 5, b), do RGPD**); este parágrafo é a
informação que podemos dar a elas. Se você acredita que é citado num diário
guardado pelo Tides, escreva para `hello@example.com`: responderemos sob os
**artigos 15 a 17** na medida em que pudermos fazê-lo sem revelar o diário de
outra pessoa, e diremos por quê quando não pudermos.

Estamos atentos a que, sob a leitura ampla que o Tribunal de Justiça
da União Europeia dá a "dados relativos à saúde" em **C-184/20 *OT* (1º de
agosto de 2022)** e **C-21/23 *Lindenapotheke* (4 de outubro de 2024)**, dados
a partir dos quais informações sobre saúde possam ser *inferidas* qualificam-se
como dados de categoria especial do artigo 9º — basta alguma probabilidade, e
não certeza absoluta, da inferência, sendo irrelevantes para essa classificação
a intenção do controlador e a exatidão da inferência. A verificação de segurança
da **Seção 6.4-bis** é o único ponto em que o Tides lê o texto do seu registro em busca
de sinais de risco; tanto o texto do registro *quanto* o sinal de autolesão
dele derivado são tratados ali como dados do artigo 9º. Esse sinal não é a
única coisa derivada do texto do seu registro: o registro de memória da **Seção
3.7-bis** também sai dela, e também tratamos esse registro como dados do
artigo 9º. Até a versão 1.11.1, este trecho chamava a verificação de
segurança de único ponto em que extraímos do texto do seu registro um sinal relevante
para a saúde.

No Android, as leituras com IA vêm ligadas em uma conta nova, a menos que você as desligue. No iPhone, a tela do primeiro uso pergunta se você quer permiti-las antes de abrir o diário, e depois você pode mudar a escolha nos Ajustes. Até a versão 1.12, este parágrafo dizia que nenhuma das duas escolhas resolvia por si só a hipótese separada do artigo 9º para texto de categoria especial e o indicador de segurança, e as **Seções 3.7-bis e 6.4-bis** chamavam essa hipótese de não resolvida. Desde a versão 1.12, a condição em que nos apoiamos, para o seu diário, a verificação de segurança e o registro de memória igualmente, é o seu consentimento explícito do **artigo 9º, 2, a), do RGPD**, dado ao aceitar os Termos de Uso e esta política (**Seção 2-bis**). Desligar as leituras com IA o revoga para o que você escrever a partir daí.

Além dessa verificação de segurança, usamos o texto do seu registro para escrever a
leitura e criar o registro de memória (**Seções 6.4 e 3.7-bis**). Também
comparamos palavras de registros anteriores com as palavras-chave guardadas
para encontrar o assunto recorrente descrito acima, e guardamos o contexto
com a leitura (**Seção 3.7**). Se você inserir conteúdo sensível, o seu
**direito à eliminação** na **Seção 7** é incondicional e imediato, e
exportar + excluir a sua conta remove esse conteúdo do nosso banco de dados
em até 30 dias.

**Onde fica armazenado.** Banco de dados Postgres na Railway, na tabela `MoodEntry`. **Cópias também podem ficar no seu celular.** O app guarda cópias criptografadas dos registros já carregados para que Hoje, o Diário e os Ecos abram sem esperar pela rede. Os registros são guardados com as leituras, os rótulos e os fios mostrados junto deles. Um registro salvo sem conexão aguarda numa fila criptografada até poder ser enviado. Essas cópias são apagadas quando você sai da conta, exclui a conta pelo app ou desinstala o app.

**Palavras não salvas também podem ficar no seu celular, de quatro maneiras.** As quatro são cópias criptografadas do mesmo tipo, sob uma chave do armazenamento seguro (**Seção 9**). Essas cópias ficam guardadas localmente e não são enviadas como rascunhos, e o Tides não as lê para nada além de devolvê-las a você. As palavras guardadas depois de um conflito da caixa de saída (a terceira maneira) podem já ter sido enviadas ao nosso servidor na tentativa de salvar; as edições feitas enquanto esse salvamento estava pendente podem não ter sido enviadas.

1. Se você fechar a tela de escrita numa entrada nova, ou na edição de uma entrada já salva, o Tides oferece **deixar para depois**. Só se você escolher isso o humor, a intensidade e as palavras não salvas ficam guardados. Se você estava retomando um fio mantido (**Seção 3.7-quater**), o identificador e o rótulo dele são guardados junto.
2. Se o app for para segundo plano enquanto ainda há palavras não salvas na tela de escrita, o Tides as guarda sem perguntar, porque o sistema pode fechar o app em segundo plano e as palavras se perderiam.
3. Se uma entrada que esperava na fila é enviada e o servidor já tem outra entrada daquele dia, o Tides guarda no celular as suas palavras não salvas, ligadas a esse dia, para você poder continuar escrevendo-as ou apagá-las.
4. Se você deixar inacabada a edição de um dia anterior e esse dia já tiver terminado, o Tides separa as palavras não salvas do mesmo modo.

**Os sonhos têm uma reserva própria.** Se um sonho que você escreveu sem conexão chega ao nosso servidor e já existe um sonho diferente salvo para aquela noite, o Tides guarda no celular as palavras ainda não salvas desse sonho, num armazenamento criptografado à parte, do mesmo tipo, ligadas àquela noite. Elas aparecem na página do sonho daquela noite até você continuar a escrevê-las ou deixá-las ir. Nunca são acrescentadas a um registro, não são enviadas como rascunho e nunca vão à OpenAI. As palavras da tentativa de salvar viajaram ao nosso servidor, que a recusou porque aquela noite já tinha um sonho e não guarda nada de um salvamento recusado; as palavras digitadas depois dessa requisição, enquanto o salvamento estava na fila, podem nunca ter sido enviadas. Elas são apagadas quando você continua e salva, as deixa ir, sai da conta ou exclui a conta pelo app. Não há outro prazo, e desinstalar o Tides as remove. Fora desse caso, um sonho não tem rascunho: se você fechar a página do sonho sem salvar, nada é guardado (**Seção 3.2-ter**).

Uma cópia assim das palavras de um registro é apagada quando você a salva, a apaga, sai da conta ou exclui a conta pelo app. A terceira e a quarta ficam até você continuar escrevendo-as ou apagá-las; não há outro prazo, e desinstalar o Tides as remove. Até a versão 1.14 este parágrafo dizia que um rascunho não salvo só era guardado se você escolhesse deixá-lo para depois, e só para a edição de uma entrada já salva. Até você salvar, o servidor mantém o último registro salvo, ou nenhum.

**Por quanto tempo.** Até você excluir a sua conta ou, se você escolheu
**Agora não** diante de uma versão nova dos Termos de Uso e desta política,
até 30 dias depois, a menos que aceite antes (**Seção 2-bis**). O app hoje não
oferece a exclusão de registros individuais; **Excluir conta**, nos Ajustes,
remove tudo, e você pode nos pedir por e-mail (**Seção 8**), a qualquer
momento, que excluamos registros específicos.

**Widgets da tela inicial (somente Android).** O Android oferece um widget do céu e outro do humor de Hoje; o app atual para iPhone não inclui widgets. O de Hoje usa o humor e a intensidade escolhidos. Nenhum mostra o texto do seu registro nem faz pedidos de rede próprios. Eles leem um pequeno arquivo no aparelho preparado pelo app e apagado quando você sai da conta. Um widget só aparece se você o colocar na tela inicial, onde outra pessoa que olhar o celular poderá vê-lo; removê-lo elimina essa superfície.

### 3.2-bis As poucas perguntas que podemos oferecer (opcional)

**Isto não está ligado neste momento.** As perguntas descritas nesta seção
estão construídas, mas não são oferecidas: ninguém é perguntado, nada é
respondido, e não existe em nenhuma conta um registro dos que se descrevem
abaixo. Descrevemos tudo aqui mesmo assim, em vez de esperar, porque no dia em
que forem ligadas você já deveria poder ler o que elas são — e não descobrir
depois. Tudo o que vem abaixo está escrito no presente porque é o que será
verdade quando forem oferecidas, e as bases legais nomeadas nele — inclusive o
**consentimento explícito do artigo 9º, 2, a), do RGPD** e o **consentimento
específico e destacado do art. 11, I, da LGPD** — aplicam-se se e quando forem
oferecidas, e não antes. **Se as ligarmos, mudaremos este parágrafo antes de
fazê-lo**, com um número de versão novo e o aviso descrito na **Seção 12**.

**O quê.** Na tela **Você**, o Tides pode oferecer um conjunto curto de
perguntas — **seis** delas — sobre como você tem se sentido num trecho recente
da sua vida. Você decide se responde. Você pode pular qualquer pergunta e seguir, e
pode sair a qualquer momento. Se você sair antes do fim, nada é guardado: as
suas respostas só são anotadas quando você chega ao último cartão e confirma ali
que quer que a gente guarde. Mandar o app para segundo plano no meio também as
descarta.

**Se você disser não, anotamos que você disse não — e nada além disso.**
Dizemos isso em vez de deixar para ser deduzido, porque o parágrafo acima fala
das suas respostas e você não deveria ter de se perguntar se uma recusa recebe
tratamento diferente. Recusar não registra nenhuma resposta: não há nenhuma, e
nenhuma é enviada. O que a recusa registra é a decisão em si, na sua conta:
**que perguntamos e você respondeu, quando, qual versão do texto da permissão
você viu e qual das duas respostas você deu.** Três campos, e nenhum quarto.
Nada sobre como você se sente está entre eles.

**Por que guardamos isso.** Para poder respeitar. Uma recusa que não fosse
anotada seria uma recusa que não poderíamos cumprir: a oferta voltaria na
próxima vez que você abrisse a tela **Você** em outro celular, ou no mesmo
depois de reinstalar, e você teria de dizer não outra vez. Anotar a decisão é
o que faz a pergunta parar. Quando a resposta foi sim, esses mesmos três
campos são também como podemos demonstrar que pedimos direito e qual texto
você aceitou, como o **artigo 7º, 1), do RGPD** exige de nós.

**Base legal desse registro.** **Artigo 6º, 1, f), do RGPD — legítimo
interesse.** O interesse é nosso e seu ao mesmo tempo, e é estreito: não
pedir de novo algo que você já recusou. Nós o ponderamos diante da sua
privacidade antes de guardá-lo. O registro diz que você decidiu e o que você
decidiu; não diz nada sobre a sua saúde nem sobre como você se sente, então
**não** é dado do artigo 9º — recusar-se a responder perguntas sobre como você
tem estado não revela nada sobre como você tem estado.

**O seu direito de oposição (artigo 21).** Como esse registro se apoia em
legítimo interesse, você pode se opor a ele escrevendo para
`hello@example.com`. Nós o excluímos. Preferimos dizer o que acontece
depois a deixar você descobrir: uma vez excluído, não sobra nada dizendo que
não façamos a oferta, então a oferta pode aparecer de novo. Se o que você quer
é não ser mais incomodado com isso, o registro é justamente o que garante
isso.

**Por quanto tempo guardamos, e onde você pode ver.** Enquanto a sua conta
existir. **Excluir a sua conta o exclui**, do banco de dados ativo imediatamente (**Seção 5**). Ele está na
exportação dos seus dados (**Seção 8**), como `questionsConsentStanding`,
`questionsConsentAt` e `questionsConsentVersion`.

Fora esse registro, nada muda. Nada no Tides funciona de outro jeito depois de
uma recusa, nenhuma mensagem vem atrás dela, ninguém é avisado de que você
recusou, e nada do que você respondeu ou deixou de responder é passado a
terceiros. O registro é contado junto com os de todo mundo na página descrita
na **Seção 3.15**: quantas contas disseram sim, disseram não ou nunca foram
perguntadas. Um número ali que descreveria de uma a quatro pessoas não
aparece.

**Por quê.** O desenho da tela **Você** é feito a partir dos seus próprios
registros de humor. As suas respostas dão a ele um pouco mais de material, para
que ele assente antes em algo mais fiel. É a única coisa para a qual elas
servem.

**Base legal.** **Artigo 6º, 1, a), do RGPD — consentimento**, junto com o
**artigo 9º, 2, a), do RGPD — consentimento explícito**, porque respostas sobre
como você tem se sentido são dados relativos à saúde do artigo 9º. Pedimos essa
permissão numa tela própria, antes da primeira pergunta, e não a tiramos de
nenhuma outra coisa que você tenha aceitado: nem de entrar na conta, nem de
aceitar esta política, nem dos termos de uso. Se você não der, nada no Tides
funciona de outro jeito e não pedimos de novo.

**Como essa permissão seria revogada, dito com exatidão.** **Não há nenhum
controle dentro do app** para isso, e preferimos nomear a ausência a deixar a
palavra *revogar* sugerir um botão. Dois caminhos fazem o trabalho inteiro:
escrever para `hello@example.com` e nós excluímos as respostas — sem
perguntar por quê, e sem tocar em mais nada — ou usar **Excluir conta** nos
Ajustes, que as exclui junto com tudo o mais que o Tides tem de você. Revogar
é tão fácil quanto consentir, no sentido que o **artigo 7º, 3, do RGPD** exige
e que o **art. 8º, § 5º, da LGPD** garante: uma mensagem, sem justificativa,
sem formulário, e respondida por nós mesmos.

**No Brasil.** Sob a LGPD essas respostas são **dado pessoal sensível** (art.
5º, II — dado referente à saúde), e a hipótese em que nos apoiamos é o
**consentimento específico e destacado** do **art. 11, I**. É por isso que a
permissão é pedida numa tela só dela, separada de qualquer outro aceite, e
dizendo exatamente o que está sendo permitido. Essas respostas **têm um único
destino**: ficam no nosso servidor da Railway nos Estados Unidos (`us-west2`, Califórnia), e
nunca são enviadas a nenhum provedor de IA.
Os seus direitos do **art. 18** valem sobre elas como sobre o resto (**Seção
7.1**).

**O que estas perguntas não são.** Não são um teste, nem uma triagem, nem uma
avaliação, nem um diagnóstico. Não são tiradas de nenhum instrumento clínico ou
de pesquisa publicado, nem são uma versão de algum: nós mesmos as escrevemos,
separadamente em cada um dos três idiomas que o Tides oferece agora, e não
afirmamos que elas meçam nada. **Não há pontuação.** Não somamos as suas respostas, não tiramos média,
não damos peso e não comparamos com nenhum limiar. Não há nível de bem-estar,
nem faixa, nem categoria, nem linha de tendência — nem mostrada a você, nem
calculada por dentro.

**O único número, dito em vez de contornado.** Ao desenho é informado *quantas*
das seis você respondeu em vez de pular. Nunca é informado quais opções você
escolheu. Esse número é uma contagem de quanto você fez, não uma medida de como
você está: responda as seis, de qualquer jeito, e o número é o mesmo. Ele nunca
é mostrado a você, nunca é escrito dentro de uma leitura e nunca sai da sua
conta.

Nada do que você responder aqui muda o que o Tides oferece a você. Nenhuma
resposta, e nenhuma combinação de respostas, fará o Tides mostrar um cartão com
telefone de apoio, enviar uma mensagem ou entrar em contato com alguém. A
verificação de segurança descrita na **Seção 6.4-bis** lê as frases que você
escreve, e só elas.

**Onde ficam guardadas.** No nosso servidor da Railway nos Estados Unidos (`us-west2`, Califórnia), na sua conta,
junto de uma nota de qual versão das perguntas você viu e qual versão do texto
da permissão você aceitou, e quando. **Elas nunca são enviadas à OpenAI nem a
nenhum outro provedor de IA**, por caminho nenhum: nem com a sua leitura
diária, nem com a semanal, nem com o resumo de memória do Tides+ descrito na
**Seção 6.4**, nem com mais nada. Não são compartilhadas com ninguém. Não são
lidas por *O que o Tides vai percebendo* (**Seção 3.7-ter**). Não estão
em nenhum widget nem no card de compartilhar. A página descrita na **Seção
3.15** conta quantos conjuntos de respostas foram guardados em todo o Tides
num período; ela nunca lê uma resposta, e um número que descreveria de uma a
quatro pessoas não aparece. Estão, sim, na exportação dos seus dados
(**Seção 8**), porque são suas.

**Como a oferta se comporta.** Ela aparece só na tela **Você**, e só quando já
há um desenho para afinar. Três coisas a interrompem, e por prazos diferentes.
*Abrir* as perguntas faz com que a oferta não seja feita de novo **naquele
celular** por um tempo, faça você o que fizer lá dentro; isso fica guardado no
próprio celular e some quando você desinstala o Tides. *Respondê-las* faz com
que ela não seja feita **em lugar nenhum** até que o que você nos contou deixe
de ser recente, e então ela pode aparecer de novo: isso é deliberado, e não um
jeito de perguntar duas vezes, porque as suas respostas descreviam como você
tinha estado durante um trecho específico da sua vida, e um trecho de vida
passa. *Dizer não* interrompe a oferta **em todo lugar, e para sempre**: é
para isso que existe o registro descrito acima, e é o único que sobrevive a um
celular novo e a uma reinstalação. Você nunca é obrigado a responder, nada faz
contagem regressiva, e nada é tirado do desenho se você não responder. Não há
lembrete, nem notificação, nem selo, nem contador: as quatro notificações
nomeadas na **Seção 4** continuam sendo as únicas quatro que o Tides pode
enviar. E quando a sua conta já traz uma data de nascimento que colocaria você
abaixo dos 16 anos, não fazemos a oferta.
**Isso é uma checagem contra uma data que você escolheu nos dar, não uma
verificação de idade**: não alcança quem nunca nos deu nenhuma, e não
verificamos a idade de ninguém (**Seção 10**).

**Por quanto tempo.** Enquanto a sua conta existir, ou até você responder as
perguntas de novo: guardamos um conjunto por vez e é sempre o mais recente, de
modo que responder de novo destrói o anterior. Elas não têm um controle
próprio dentro do app: **excluir a sua conta as exclui**, junto com tudo o mais
que o Tides guarda de você — fora do banco de dados ativo de imediato (**Seção 5**). Você também pode nos pedir para
excluí-las por conta própria, quando quiser e sem dar nenhuma razão, escrevendo
para `hello@example.com` (**Seção 8**); nós as excluímos em vez de
escondê-las, e avisamos quando estiver feito. Quando elas não estão mais lá, o
desenho volta simplesmente a ser feito só com os seus registros, e não dizemos
a você o que mudou.

### 3.2-ter Os seus sonhos (opcional)

**Esta seção só se aplica se você ligar o diário de sonhos.** Ele fica
desligado a menos que você mesmo o ligue: nos **Ajustes**, em **Seus dados** →
**Sonhos** (chamado **Diário de sonhos** antes da versão 1.14), ou tocando em
**Anotar sonhos** na breve introdução que o Diário mostra uma única vez no seu
celular, depois do seu terceiro registro. Enquanto ele estiver desligado, o app
não oferece nenhuma forma de escrever um sonho; os sonhos que você guardou antes
ficam (veja *Por quanto tempo*). Se a sua versão do Tides não mostra esse
controle, nada desta seção se aplica a você.

**Neste documento, um sonho não é um registro do diário.** Quando esta política
fala dos seus *registros* ou das suas *entradas*, ela se refere aos registros
de humor descritos na **Seção 3.2**, e nada do que ela diz sobre eles se aplica
a um sonho, a menos que esta seção diga. Deixamos isso claro porque quase tudo
o que acontece com um registro — a leitura do dia, a verificação de segurança,
o registro de memória, os padrões — não acontece com um sonho.

**O quê.** De cada sonho que você guarda, armazenamos:

- o próprio sonho, com as suas palavras, até 5.000 caracteres (eram 500 até a versão 1.14; as versões do app publicadas antes continuam cortando um sonho em 500, e o nosso servidor mantém um sonho mais longo que você já tinha salvo quando uma dessas versões envia a cópia encurtada);
- uma palavra de humor que você escolhe para ele no dial, da mesma lista
  fechada de um registro de humor, e a posição dela no dial. **Não há
  intensidade**;
- o dia em que você o trouxe ao Tides, o momento em que você o salvou e quando
  ele foi alterado pela última vez.

No máximo um sonho por dia. Um sonho **não carrega lugar, nem clima, nem
céu**: nenhum é consultado para ele e nenhum é guardado com ele.

Também guardamos na sua conta se o diário de sonhos está ligado, para que a sua
escolha acompanhe você em outro celular.

**Por quê.** Para que você possa guardar um sonho ao lado dos seus dias, no seu
**Diário**, entre os dois dias entre os quais ele cai, e reencontrá-lo ali. É só
para isso que ele serve. A única
outra coisa que toca os seus sonhos, e o fato de o diário de sonhos estar
ligado, é a contagem de todo o Tides descrita abaixo.

**Base legal.** Artigo 6º, 1, b), do RGPD — *execução de contrato*. Guardar o
que você escreve no diário de sonhos e mostrar isso de volta a você é,
justamente, o diário de sonhos. A mesma base cobre o registro de se o controle
está ligado.

**O que não acontece com um sonho.** Cada item desta lista é uma decisão sobre
como o Tides é construído:

- **Ele nunca é enviado à OpenAI nem a nenhum outro provedor de IA.** Nem para
  uma leitura, nem para a carta semanal, nem como parte do que acompanha a
  sua leitura do dia, nem para produzir o registro de memória da **Seção
  3.7-bis**. Isso vale com as **Leituras com IA** ligadas ou desligadas.
- **Ele não é verificado em busca de nada.** A verificação de segurança da
  **Seção 6.4-bis** não o lê. Por isso, nada do que você escrever em um sonho
  vai fazer aparecer o card de apoio. Se algo que você está carregando preocupa
  você, não conte com o Tides para perceber; veja os Termos de Uso, **Seção 2**.
- **Nada é derivado dele.** Nenhuma leitura, nenhum registro de memória, nenhum
  indicador de segurança, nenhuma pontuação. A palavra de humor de um sonho não
  entra no desenho da sua tela **Você**, nos padrões da tela **Eco**, em *O
  que o Tides vai percebendo* (**Seção 3.7-ter**), na sua carta semanal
  nem nos fatos que acompanham a sua leitura do dia.
- **Ele não volta a você sozinho.** Um sonho nunca reaparece como aniversário,
  como eco do céu ou como um fio que volta, e nunca aparece em um card de
  compartilhamento nem em um widget da tela inicial. Ele é mostrado onde você o
  colocou: no Diário, entre os seus dois dias, atrás da porta para a noite
  anterior na página de um dia, e na sua própria página. É o seu diário mostrando
  a você o seu próprio sonho, não o Tides trazendo-o de volta.
- **Para onde vai o texto.** Fora uma exportação que você escolher (**Seção 8**), as palavras de um sonho só vão ao nosso servidor e à Railway, que hospeda o banco de dados (**Seção 6.2**). Não são enviadas à OpenAI, à Sentry nem ao app Saúde da Apple e não são gravadas nos logs do servidor. Uma requisição para mudar um sonho já salvo inclui o identificador opaco dele na URL; essa URL pode aparecer num registro HTTP da Sentry ou no log de requisições do servidor, sem o texto do sonho. Veja a Seção 3.10.
- **Ninguém no Tides o lê.** Nenhuma tela de administração, relatório ou
  consulta exibe um sonho. A página descrita na **Seção 3.15** conta quantos
  sonhos foram salvos em cada semana em todo o Tides, e quantas contas estão
  com o diário de sonhos ligado. Para isso, ela lê o dia em que cada sonho
  foi salvo e de quem ele é, e o de quem serve só para contar quantas
  pessoas um número abrange. Ela nunca lê as palavras nem a palavra de
  humor. O número de uma semana não aparece quando descreveria de uma a
  quatro pessoas.

**Dados de categoria especial (artigo 9º do RGPD).** Um sonho pode conter
qualquer coisa: o corpo, a doença, a morte, o sexo, a fé. O que você escreve
sobre ele pode revelar algo sobre a sua saúde, a sua vida sexual ou
orientação sexual, ou as suas convicções religiosas ou filosóficas. Quando
isso acontece, ele é um dado do artigo 9º, assim como as palavras de um registro podem ser
(**Seção 3.2**). Isso vale qualquer que seja a nossa intenção, e olhemos ou
não o texto: é assim que o Tribunal de Justiça entende em **C-184/20 *OT*** e
**C-21/23 *Lindenapotheke***, e não fingimos o contrário. O que podemos dizer
é o que fazemos com ele, e é menos do que com as palavras de um registro. Nós o guardamos e
o mostramos de volta a você, e a contagem semanal acima lê o dia em que ele
foi salvo; nada mais. Nenhuma inferência é tirada dele, e ele não é entregue
a ninguém que pudesse tirá-la.

**Base para dados sensíveis.** Ligar o diário de sonhos é uma escolha de usar esse recurso; não apresentamos o controle como consentimento explícito nos termos do artigo 9º, 2, a), do RGPD. Até a versão 1.12, este parágrafo dizia que ainda não tínhamos resolvido qual hipótese do artigo 9º, 2, se aplica quando um sonho ou um registro contém dados de categoria especial, e que a hipótese brasileira do art. 11 também permanecia sem resolução. Desde a versão 1.12, os seus sonhos fazem parte do diário que a sua aceitação dos Termos de Uso e desta política cobre, e a condição em que nos apoiamos é o consentimento explícito que você dá nesse momento: o **artigo 9º, 2, a), do RGPD** e, para quem está no Brasil, o **art. 11, I, da LGPD** (**Seção 2-bis**). A base contratual do artigo 6º acima não muda. Desligar o recurso mantém na sua conta os sonhos já salvos, como explicado abaixo.

**Onde fica armazenado.** Banco de dados Postgres na Railway, nos Estados Unidos (`us-west2`, Califórnia), na tabela `DreamEntry`. O controle é um campo da sua conta.
**Cópias também podem ficar no seu celular**, criptografadas com uma chave
guardada no armazenamento seguro do próprio aparelho (**Seção 9**). O app
mantém os sonhos que já carregou, para que a tela Diário abra sem esperar
pela rede. Um sonho que você salva sem conexão fica no celular até poder ser
enviado para nós, e então sai dessa fila. Salvo o caso descrito na **Seção 3.2**, em que as palavras não salvas de um sonho que conflita com outro já salvo ficam guardadas no celular, um sonho não tem rascunho não salvo:
se você fechar a página do sonho sem salvar, nada é guardado. Todas as cópias no
seu celular são apagadas quando você sai da conta ou exclui a sua conta pelo
app, e desinstalar o Tides as remove.

**Por quanto tempo.** Até você excluir a sua conta. **Desligar o diário de
sonhos não exclui nada.** Os sonhos que você já guardou continuam na tela
Diário e na sua exportação, e o app deixa de oferecer a escolha.
Se você alterar um sonho no mesmo
dia em que o escreveu, o texto novo substitui o anterior.
O app não oferece a exclusão de um sonho isolado. **Excluir conta** remove
todos eles, do banco de dados ativo imediatamente. Você também pode nos pedir em `hello@example.com` que excluamos qualquer
sonho, ou todos, a qualquer momento e sem encerrar a sua conta (**Seção 8**).

**Na sua exportação.** O seu arquivo de exportação (**Seção 8**) contém todos
os sonhos que guardamos de você, e se o diário de sonhos está ligado.

### 3.2-quater O app Saúde da Apple (opcional, no iPhone)

**Esta seção só se aplica ao app do Tides para iPhone, no iOS 18 ou posterior,
e só se você ligar.** No app para iPhone, **Ajustes → Seus dados → App Saúde**
fica desligado a menos que você mesmo o ligue. Quando você liga, o iOS pergunta,
numa tela própria, se você permite que o Tides adicione dados de *estado de
espírito* ao app Saúde do seu celular. O Tides não adiciona nada se você não
permitir lá também, e, se você não permitir, o controle volta a ficar
desligado. O app para Android não tem esse controle, e o Tides não adiciona nada
ao Health Connect nem a nenhum outro app de saúde no Android.

**O que o Tides adiciona.** Para cada registro de humor que você salva naquele
iPhone com o controle ligado, o Tides adiciona ao app Saúde um registro do tipo
que a Apple chama de *humor do dia*, com a data e a hora do seu registro. Ele
contém três coisas:

- **O quanto o dia foi agradável ou desagradável**, como um número na escala da
  Apple, de −1 a +1. O Tides calcula esse número a partir da palavra de humor
  que você escolheu e de com quanta força você a sentiu, usando uma tabela fixa.
  Só sete valores são escritos: 0, ±0,29, ±0,57 e ±0,86. O Tides nunca escreve
  nenhum dos extremos da escala. O app Saúde mostra o número como uma das suas
  sete faixas, de "Muito desagradável" a "Muito agradável".
- **Para três das cinco palavras de humor, uma das palavras da Apple para um
  sentimento**: a de alegria (*Happy*) para *radiante*, a de contentamento
  (*Content*) para *contente* e a de tristeza (*Sad*) para *triste*. *Bem* e
  *inquieto* são adicionados sem nenhuma palavra. Nenhuma das palavras da Apple
  é fiel a elas nos três idiomas em que o Tides é escrito, e preferimos não
  adicionar nada a adicionar um sentimento que você não escolheu.
- **Uma etiqueta técnica**: o identificador do seu registro no nosso banco de
  dados e um número de versão. Eles servem para que, se você alterar um
  registro, o registro correspondente no app Saúde seja substituído em vez de
  ganhar um segundo. O identificador é uma sequência aleatória que não significa
  nada fora do nosso banco.

É só isso.

**O que o Tides nunca adiciona.** O que você escreve e os seus sonhos (**Seção
3.2-ter**) nunca são adicionados. Nem nada que o Tides tire dos seus registros:
nenhuma leitura, nenhum registro de memória (**Seção 3.7-bis**), nenhum
indicador de segurança (**Seção 6.4-bis**), nem clima, luz, lua ou lugar, nem o
que a Apple chama de *associações*. Nada é adicionado por um registro que você
salvou antes de ligar o controle, no app para Android ou com o controle
desligado. Não há recuperação de dias passados.

**O Tides não lê registros do app Saúde.** Ele pede ao iOS permissão para *adicionar* dados de estado de espírito e verifica essa permissão no aparelho. Não consegue ler nenhum registro de estado de espírito, nem os que adicionou, nem outros dados de saúde. Nenhuma amostra do Saúde volta ao Tides ou ao nosso servidor. Se a gravação falhar, podemos enviar à Sentry uma mensagem técnica de erro e o nome da operação (Seção 3.10), sem seu texto nem a amostra do Saúde.

**Para onde vai e quem decide depois.** O registro é escrito no app Saúde do seu
celular pelo app do Tides no seu celular. Ele não passa pelo nosso servidor: o servidor não recebe cópia nem informe de sucesso; o app só verifica a permissão e o resultado da gravação no aparelho. Depois que está no
app Saúde, ele faz parte dos seus próprios dados de saúde, e quem decide o que
acontece com ele é você. Você pode vê-lo, alterá-lo ou apagá-lo no app Saúde.
Qualquer outro app a que você tenha permitido ler o estado de espírito no app
Saúde pode lê-lo, mas essa permissão é sua, dada no app Saúde, não nossa. Se os
seus dados do app Saúde também ficam no iCloud é um ajuste seu com a Apple, nos
termos da Apple. O Tides não guarda nada no iCloud.

**Quando você desliga ou vai embora.** Desligar o controle faz o Tides parar de
adicionar qualquer coisa a partir daí, e retirar a permissão do Tides nos
Ajustes do iPhone ou no app Saúde também. Nenhuma das duas coisas remove o que
já está lá. **O Tides não apaga registros do app Saúde**: nem quando você
desliga o controle, nem quando retira a permissão, nem quando exclui a sua
conta do Tides. Desinstalar o Tides também não os remove. Eles ficam no app
Saúde até você apagá-los lá. Se você alterar um registro de humor com o
controle ligado, o registro correspondente no app Saúde é substituído pelo novo
humor. Se o controle estiver desligado quando você alterar, o registro no app
Saúde mantém o humor anterior.

**Base legal.** Para esta gravação opcional no app Saúde, apoiamo-nos no artigo
6º, 1, a), do RGPD — *consentimento* — e buscamos o **consentimento explícito do
artigo 9º, 2, a), do RGPD**. Tratamos o que o Tides
adiciona como dado relativo à saúde. Escrito num registro de saúde como medida
de como você se sentiu, ele é dado de saúde, seja qual for a palavra de que
partiu. Você dá esse consentimento com dois atos: ligar o controle e depois
permitir na tela de permissões do iOS. Você o retira com um: desligar o controle
(ou retirar a permissão no iOS). É tão fácil quanto dar, e vale para todos os
registros seguintes. Retirá-lo não torna ilícito nada do que já foi adicionado
e, como dito acima, não o apaga. **Para quem está no Brasil:** buscamos o
*consentimento específico e destacado* do **art. 11, I, da LGPD** por meio
desses mesmos dois atos. Ainda está sob revisão interna se esse fluxo cumpre as
condições distintas do artigo 9º do RGPD e do art. 11 da LGPD; não apresentamos
essa questão jurídica como resolvida.

**O que nunca faremos com isso.** O Tides adiciona o seu humor ao app Saúde para
que você possa vê-lo junto com seus outros dados de saúde, e por nenhum outro
motivo. Não usaremos nada do que o Tides adiciona ao app Saúde, nem nada sobre o
seu uso dele, para publicidade, marketing ou mineração de dados. Não o
venderemos nem o entregaremos a ninguém. O Tides não pede para ler o app Saúde.
Se isso um dia mudasse, esta seção e a **Seção 12** mudariam antes, com o aviso
no app.

**Onde fica e por quanto tempo.** Não fica conosco. Fica no app Saúde do seu
celular, e onde você tiver escolhido guardar os seus dados do app Saúde, pelo
tempo que você quiser mantê-lo. O registro de humor de onde ele veio fica
guardado exatamente como descreve a **Seção 3.2**. Se o controle está ligado
fica guardado só no seu celular.

### 3.2-quinquies Falar uma entrada em vez de digitá-la (opcional)

**Em palavras simples.** Ao escrever um registro, você pode falar em vez de digitar. O seu celular grava o que você diz, o nosso servidor passa a gravação à OpenAI para que ela a escreva, e as palavras voltam para a caixa da entrada. Você as lê e muda o que quiser. As palavras se tornam um registro salvo no diário só quando você salva. Palavras ainda não salvas podem ficar no celular como explica a **Seção 3.2**; o nosso servidor também mantém temporariamente em cache o texto devolvido, como explicado abaixo. Nada é gravado se você não iniciar. **A gravação sempre sai do seu celular:** no Tides não há nenhuma forma de falar uma entrada que mantenha o áudio no celular, e o Tides não usa o reconhecimento de fala da Apple nem do Google no celular.

**Como é escrito.** Falar é oferecido só enquanto as leituras com IA estão ligadas e a função foi ativada para a sua conta (ela chega às contas em etapas). Funciona assim:

- O seu celular grava um arquivo de áudio (m4a) de até cinco minutos e o envia por uma conexão criptografada ao nosso servidor, que o envia ao serviço de fala para texto da OpenAI nos Estados Unidos (**Seção 6.4**). A única outra coisa enviada é o idioma que você usa, como dica. Não enviamos o seu nome, e-mail, identificador de conta, coordenadas nem dados de nascimento. O modelo é hoje o `gpt-transcribe` da OpenAI.
- **O Tides não armazena nem registra a gravação nos seus servidores.** O nosso servidor a mantém só na memória enquanto ela é escrita e, se o processamento precisar de um arquivo temporário, esse arquivo é apagado na hora.
- O nosso servidor mantém as palavras devolvidas na memória, com uma chave de pedido, por até dez minutos a partir do início do pedido. Um pedido repetido pode reutilizá-las enquanto essa entrada de cache continuar disponível; caso contrário, a gravação pode ser enviada novamente à OpenAI, e é contada de novo no limite diário. Depois elas são removidas. Essa etapa nunca grava as palavras no nosso banco de dados.
- O app tenta apagar a gravação após concluir a transcrição, cancelar, sair da tela ou ocorrer uma falha definitiva. Após uma falha que permite tentar de novo, guarda-a para mais uma tentativa. Se a exclusão falhar ou o app fechar antes da limpeza, o arquivo pode permanecer no armazenamento privado do app até ser removido.
- **A OpenAI é a operadora já descrita na Seção 6.4, sob os mesmos termos de API.** A tabela de retenção publicada pela OpenAI informa que o serviço de transcrição que usamos não retém conteúdo para monitoramento de abusos nem como estado da aplicação. O conteúdo da API não é usado para treinar modelos. Nós nos apoiamos nessa tabela publicada; se ela mudar, atualizaremos esta política e avisaremos você antes que a mudança entre em vigor. A afirmação de 30 dias da Seção 6.4 vale para as chamadas de texto, não para esta.
- A gravação não passa pela nossa verificação de segurança de sinais de autolesão, porque essa verificação lê texto. As palavras são verificadas, e usadas para uma leitura, só depois de você salvar a entrada, pelas mesmas etapas de qualquer entrada que você digite (**Seções 3.7 e 6.4-bis**). Nada é enviado para ser lido como entrada antes de você salvar.
- Falar fica desligado enquanto as leituras com IA estiverem desligadas: com elas desligadas, o controle Falar não é oferecido e nada é gravado.

**O que não fazemos.** Não usamos a gravação para identificar você, analisar a sua voz nem para nada além de escrever as palavras. Não criamos impressão de voz nem outro modelo biométrico. Não a usamos para publicidade e não treinamos modelos de IA com ela (**Seção 4**). O Tides não registra quais palavras de uma entrada foram faladas e quais foram digitadas. Falar é oferecido ao escrever as palavras de um registro; não é oferecido para sonhos (**Seção 3.2-ter**).

**Permissões.** Na primeira vez que você toca em Falar, o celular pede permissão para usar o microfone. No Android a permissão é `RECORD_AUDIO`. O Tides não pede a permissão de reconhecimento de fala do iPhone. O microfone é usado só enquanto você grava, o que você inicia e para, e por no máximo cinco minutos. Se você recusar, Falar não funciona e escrever não é afetado; você pode mudar de ideia nos ajustes do celular.

**Um limite diário, e o que ele guarda.** Para limitar custo e abuso, Falar escreve no máximo **15 minutos de fala por dia** por conta. O limite é contado sobre a duração que o nosso servidor mede na gravação antes de enviá-la (a maior entre a duração declarada pelo seu celular e a lida no arquivo) e é corrigido depois com a duração informada pela OpenAI. É um limite sobre tempo contado, não uma garantia sobre a duração real de cada gravação. Para aplicá-lo, o nosso servidor guarda, por conta e por dia (contado em UTC), **um número de segundos**, a hora da última alteração da linha e, enquanto uma gravação está sendo escrita, a hora em que o nosso servidor aceitou esse pedido (uma única leitura do relógio, feita quando o pedido é admitido). Ele apaga essa hora quando a contagem dessa gravação termina; se ela não for apagada, permanece até a linha ser excluída e, de todo modo, é ignorada depois de dez minutos. Não há áudio nem palavras nela. À parte, para cada gravação que o nosso servidor aceita enviar à OpenAI, inclusive uma que depois não chega à OpenAI, ele guarda um registro curto **sem o identificador da sua conta**: o dia, os segundos reservados para ela, a hora em que foi aceita (a mesma leitura do relógio acima) e, quando o nosso servidor termina a contagem, a hora em que o fez. Essa última hora fica vazia se a contagem nunca termina, por exemplo porque o servidor para no meio da chamada. O registro serve só para limitar quantas gravações são escritas ao mesmo tempo em todo o Tides e para contar cada uma uma única vez. A hora de aceitação também está na linha da sua conta, e essa linha registra quando mudou pela última vez, o que acontece quando a contagem termina, de modo que o registro pode ser associado à sua conta comparando esses horários; tratamos o registro como dado pessoal e não o usamos para procurar as gravações de ninguém. As linhas dos dois tipos de dias anteriores são apagadas quando chega o pedido seguinte e em uma varredura a cada seis horas, de modo que cada uma desaparece em no máximo dois dias a partir da data dela. A linha da sua conta é apagada com a sua conta, se isso vier antes. **O registro sem identificador não é apagado com a sua conta**; ele sai pela regra dos dois dias. Nenhum dos dois contém palavras suas nem áudio. **Nenhum dos dois faz parte da sua exportação**, porque cada um contém só segundos e horários, nada que você tenha escrito ou gravado, e ambos desaparecem em até dois dias; você pode nos perguntar sobre qualquer um deles por e-mail nesse prazo (**Seção 8**). À parte, a página descrita na **Seção 3.15** registra, por dia e sem nenhum identificador de conta, o número de chamadas, quantas falharam, os minutos escritos e o que custaram.

**Base legal.** Escrever o que você diz é a função que você pede ao tocar em Falar; para a conta e a entrada, é o **artigo 6(1)(b) do GDPR, execução de contrato**. O que você diz pode tratar da sua saúde, e o tratamos como o diário: **artigo 9(2)(a), o seu consentimento explícito**, dado ao aceitar os Termos de Uso e esta política (**Seção 2-bis**). **Para quem lê no Brasil**, aplica-se o **artigo 11, I da LGPD** sobre a mesma base. Você o retira como no caso do diário. Falar é opcional: você pode escrever a qualquer momento, ou desligar as leituras com IA para que nenhuma gravação seja enviada.

**Como evitar.** Escreva em vez de falar; ou desligue as leituras com IA em **Ajustes → Seus dados → Leituras com IA**, e a partir daí nenhuma gravação é enviada à OpenAI; ou recuse a permissão do microfone.

**Onde fica guardado e por quanto tempo.** O Tides não armazena a gravação nos seus servidores; acima está o que o seu celular faz e a retenção publicada pela OpenAI. As palavras são um registro salvo no diário só se você salvar, e então exatamente como diz a **Seção 3.2**; antes disso, veja o que foi dito acima sobre as palavras não salvas. A contagem diária é guardada como indicado.


### 3.3 Dados de nascimento (opcional)
**Somente Android.** O app para iPhone não pede dados de nascimento nem usa dados guardados para criar novas leituras de mapa.


**O quê.** A sua data de nascimento, o seu horário de nascimento (no formato
HH:MM, 24 horas) e a latitude/longitude/rótulo do seu local de nascimento.

**Por quê.** O Tides usa os seus dados de nascimento para calcular um mapa
natal e para gerar leituras com tempero astrológico sobre como o céu atual se
relaciona com o seu mapa. Os dados de nascimento são *opcionais*, e são
opcionais de duas formas diferentes.

A leitura natal mostrada no app pode descrever o Sol, a Lua e o ascendente, os
planetas pessoais (Mercúrio, Vênus e Marte), os planetas sociais (Júpiter e
Saturno) e — quando o horário e o local de nascimento tornam as casas
confiáveis — o regente astrológico moderno do ascendente. São leituras
diferentes do mesmo mapa natal derivado. Elas não acrescentam uma nova
categoria de dados pessoais, um novo destinatário, um novo prazo de retenção
nem uma nova finalidade para os dados de nascimento.

**Primeiro, o Tides só os lê se você disser que sim.** O primeiro acesso não
pede mais dados de nascimento. Nos **Ajustes** você pode informá-los e salvá-los
com a astrologia desligada, inclusive enquanto completa o que falta para
ligá-la. A astrologia só passa a valer quando você a liga com dados de
nascimento completos e válidos; salvar dados de nascimento completos e válidos calcula e guarda o seu mapa natal mesmo com a astrologia desligada; o interruptor controla se a camada de astrologia está ativa, e nada astrológico é mostrado ou lido até ela estar ligada. Nada mais no app depende dessa escolha: os seus registros de humor, o
que você escreve, a sua leitura do dia e o clima e a lua guardados com cada
registro funcionam exatamente igual nos dois casos. Até a versão 1.14 este parágrafo dizia que o primeiro acesso perguntava
"Você quer que a gente leia o seu céu?", com as respostas **"Ler meu céu"** e
**"Astrologia, ainda não"**, e depois mostrava as telas de data, horário e local
de nascimento, seguidas de uma tela para a sua localização atual. O primeiro
acesso não tem mais nenhuma dessas telas; os dados e a escolha estão nos Ajustes.

**Uma segunda via para as mesmas telas dos Ajustes, no Android.** Um cartão nos Ecos também leva a elas. Ele é mostrado no máximo uma vez em um celular, a uma conta que já está em uso há algum tempo e está com a astrologia desligada, e tem dois botões: um abre as telas dos Ajustes, o outro o dispensa. Ele não coleta nada nem liga nada; os dados de nascimento e o interruptor são informados e ligados nos Ajustes, como acima. O app lembra no celular, no armazenamento seguro, que o cartão foi mostrado e que você o abriu ou o dispensou, e não o mostra de novo. O app para iPhone não tem esse cartão.

**Se você disser que sim, a camada precisa de três coisas antes de conseguir
ler qualquer coisa: uma data de nascimento, um horário de nascimento e um
local de nascimento que a gente consiga colocar num mapa.** Faltando qualquer
uma das três, a camada está desligada na prática mesmo com o interruptor
ligado — guardamos o que você deu, sem ler, e nada de astrológico é calculado
ou mostrado. Isso é mais estreito do que versões anteriores desta política
descreviam: até a versão 1.9, este parágrafo dizia que o Tides *"calcula o que
pode com o que você deu"*, o que era verdade quando foi escrito e deixou de
ser em **10 de setembro de 2026**, quando as leituras de mapa parcial foram
aposentadas. Preencher o campo que falta liga a camada; nada precisa ser
digitado de novo.

**Então há três coisas diferentes que uma pessoa pode fazer aqui, e só uma
delas é uma revogação.** Um **interruptor** desligado esconde as superfícies
astrológicas e deixa os dados onde estão. Um **campo obrigatório esvaziado** —
apagar o horário de nascimento, digamos — não esconde nenhuma superfície por si
só nem revoga nada, mas interrompe o tratamento, porque a camada não consegue
ler um mapa incompleto. **Excluir os seus dados de nascimento**, descrito a
seguir, é a revogação: ela apaga os dados e desliga o interruptor no mesmo ato.
Expomos as três em separado porque é fácil confundi-las e elas não têm o mesmo
efeito.

**Segundo, mais tarde você pode desligar toda a camada sem excluir
nada.** **Ajustes → Dados de nascimento** tem um interruptor
**Astrologia**, tendo você dados de nascimento salvos ou não. Desligá-lo
esconde todas as superfícies com tempero astrológico do app — a
página O céu, a que se chega pelos Ecos, com as suas linhas de mapa e o
horóscopo semanal, e a história natal na sua página — a partir do momento em que você o desliga. **Desligar
esse interruptor não exclui a sua data, horário ou local de nascimento,
nem o mapa calculado a partir deles.** Tudo isso continua no nosso banco
de dados, sem que o app o leia, até você ligar o interruptor de novo
(não é preciso digitar nada de novo) ou excluir os dados você mesmo,
como descrito a seguir. Um interruptor que esconde uma superfície não é
o mesmo ato que revogar o consentimento que nos permitiu coletar os
dados por trás dela, e não descrevemos assim.

**Base legal.** Artigo 6º, 1, a), do RGPD — *consentimento*.
Você dá esse consentimento informando os seus dados de nascimento nos Ajustes e
ligando lá o interruptor **Astrologia**. No Android, o cartão dos Ecos só leva a
essas telas; o consentimento é o interruptor. Informá-los e salvá-los com o
interruptor desligado é um ato seu e deliberado, e salvar dados completos e válidos calcula e
guarda o seu mapa natal mesmo com o interruptor desligado; o interruptor
controla se a camada de astrologia está ativa. Até a versão 1.14 a tela de primeiro acesso descrita acima era uma
segunda maneira de dá-lo; essa tela não existe mais. **Revogar esse consentimento é uma ação separada e
deliberada, e é exatamente isso que ela faz.**

**Ajustes → Dados de nascimento → Excluir dados de nascimento** é um
controle de pressionar e segurar — é preciso segurá-lo de propósito,
para que não seja acionado por um toque acidental — e completá-lo faz
quatro coisas, todas na mesma solicitação: apaga a sua data, horário e
local de nascimento, e as suas coordenadas, do nosso banco de dados;
exclui o mapa natal calculado a partir deles; exclui o texto da história
natal na sua página, porque esse texto foi escrito a partir de um mapa
que não existe mais; e desliga o interruptor **Astrologia**, para que o
app pare de tentar ler um mapa que não existe mais. Isso é executado no
momento em que você completa o gesto de segurar: os valores são
removidos do banco de dados ativo imediatamente, nos mesmos termos descritos no restante da **Seção 5**. **Isso não pode ser desfeito.** Digitar a mesma data, horário e local de novo depois
cria um novo registro e calcula um novo mapa a partir dele; isso não
restaura o que foi apagado, e nenhuma versão do texto da história natal
excluído fica guardada em lugar nenhum para você voltar a ela.

**O que excluir os seus dados de nascimento não toca.** A exclusão também apaga os textos gerais do céu de cada dia guardados em cache que não estão vinculados a nenhum registro. Eles são gerados novamente quando o app os solicita. Todo o restante da sua conta é preservado. As suas entradas
não são afetadas. Qualquer horóscopo semanal já gerado e salvo na sua
conta antes de você excluir os seus dados de nascimento (**Seção 3.7**)
não é excluído nem reescrito por essa ação — ele foi gerado a partir do
mapa como ele existia naquele momento, continua no seu histórico de
Diário e Ecos, e é incluído se você exportar os seus dados, até você
mesmo excluí-lo ou excluir a conta. O contexto do céu salvo em cada uma
das suas entradas passadas (**Seção 3.6**) — as posições do Sol, da Lua
e dos planetas no momento em que você as escreveu — não vem dos seus
dados de nascimento de forma alguma, e excluir os seus dados de
nascimento não afeta isso.

**Como o lugar é encontrado, e o que isso envia para fora.** Há duas formas de
informar o seu local de nascimento ao Tides, e cada uma envia algo para fora do
app. Se você **digitar**, o texto que você digita é enviado — a cada pausa, uma
vez que você tenha digitado ao menos dois caracteres — à **busca de nomes de
lugares da Open-Meteo** (**Seção 6.5**), junto com o idioma da sua interface,
para que o app possa oferecer lugares correspondentes para você escolher. Esse
texto é uma busca pela cidade em que você nasceu, o que é dado de nascimento
por direito próprio, e preferimos nomeá-lo a deixá-lo escondido dentro da frase
"procuramos o lugar". Se, em vez disso, você tocar em **Usar minha
localização**, o sistema operacional do seu celular converte a sua coordenada atual no
nome de um lugar enviando essa coordenada à Apple ou ao Google, exatamente como
descreve a **Seção 3.4**.

**Onde fica armazenado.** Banco de dados Postgres na Railway, na tabela `User`.
O mapa natal derivado, quando existe, é armazenado ao lado, como um blob JSON,
para que não precise ser recalculado a cada atualização.

**Por quanto tempo.** Até você excluí-los como descrito acima, ou até
excluir a sua conta. Desligar o interruptor **Astrologia** não encurta
isso — veja acima.

**Nota sobre astrologia.** O Tides trata a astrologia como uma lente
reflexiva, não como um sistema preditivo nem como substituto de orientação
profissional. Veja os **Termos de Uso**, Seção 4, para a ressalva completa
sobre astrologia. Não usamos os seus dados de nascimento para nenhuma
finalidade além de calcular o seu mapa natal e as leituras que você vê no app.

### 3.4 Localização atual (para o clima)

**O quê.** O Tides pode ler a sua latitude e longitude atuais enquanto o app está aberto. Você também pode digitar um lugar e mudar ou apagar o lugar salvo nos Ajustes. Nunca pedimos localização em segundo plano.

**Por quê e base legal.** Usamos o lugar para o clima local, a luz do dia, o contexto da lua e o lugar e a luz associados a um registro. A base do artigo 6º, 1, b), do RGPD é a execução do serviço de diário que você pediu. A contagem coletiva do céu, descrita abaixo, usa o artigo 6º, 1, f), com o direito de oposição explicado ali.

**Precisão e destinatários.** Android e iPhone podem pedir localização precisa enquanto o app está aberto. O sistema permite negar ou escolher uma localização aproximada; você também pode digitar um lugar. Uma leitura precisa pode ser usada no celular para encontrar a cidade correta. O geocodificador do celular envia essa leitura à Apple no iPhone ou ao serviço de localização fornecido pelo aparelho Android (Google nos celulares com Google Play Services). O pedido sai do sistema operacional, não do nosso servidor. Ele não inclui seu nome, conta, humor, texto do registro nem dados de nascimento. A Apple ou o Google podem receber o endereço de rede do celular sob seus próprios termos. Você pode evitar essa consulta negando a permissão de localização e digitando um lugar.

**Coordenadas enviadas ao Tides.** O app arredonda cada coordenada que envia ao nosso servidor para uma grade fixa de 0,03 grau, com quadrados de alguns quilômetros. Nosso servidor também arredonda as coordenadas que recebe. O lugar salvo na conta, o ponto de consulta do clima e o ponto de uma entrada nova usam essa grade. A leitura precisa é usada na memória do celular para buscar o nome do lugar; o Tides não guarda essa leitura sem arredondamento. Coordenadas guardadas antes da mudança podem continuar mais exatas até a conclusão da migração em produção. Por isso, a ficha de privacidade da App Store continua declarando localização precisa e aproximada.

**Lugar guardado com um registro.** Ao salvar um registro com uma leitura de localização de no máximo 30 minutos, ele pode guardar a cidade, o ponto arredondado e uma categoria de luz calculada a partir da hora e do ponto. Se o nome chegar logo depois de salvar, poderá ser acrescentado então. Sem uma leitura recente, o registro não guarda esses dados nem os preenche com o lugar salvo na conta. Registros antigos não são preenchidos retroativamente. Com o tempo, esses lugares formam um histórico aproximado de onde você escreveu. O nome da cidade é guardado com o registro, e tudo isso está na sua exportação como `placeLabel`, `placeLat`, `placeLng` e `lightBucket`. As versões do app lançadas antes da versão 1.15 desta política também mostram a cidade na página daquele dia, no Diário; as posteriores não a mostram. Ele não vai à OpenAI nem é usado para publicidade. Quando um registro é enviado ao app, nosso servidor também calcula, a partir do lugar salvo e do horário dele, a hora local em que foi escrito, só para que o app escolha a imagem decorativa do registro; essa hora não é guardada, não está na sua exportação e não é enviada a ninguém. O app não tem controle para tirar o lugar de um registro específico; você pode pedir a `hello@example.com` que o apaguemos de um ou de todos, ou excluir sua conta.

**Onde e por quanto tempo.** O lugar da conta fica na tabela `User` do Postgres da Railway no oeste dos Estados Unidos até você mudá-lo, apagá-lo ou excluir a conta. O lugar de um registro fica na linha `MoodEntry` enquanto o registro existir, salvo se você pedir sua remoção. O app também guarda uma lista curta de nomes de lugares recentes no celular, apagada ao sair da conta ou desinstalar. A Seção 3.2 descreve as cópias locais dos registros.

**Um segundo uso dessa coordenada: contar onde está quem usa o Tides.** A cada
meia hora, e só quando o app pede, o nosso servidor calcula uma única frase
sobre o céu que há sobre o Tides como um todo — algo como *“a maior parte do
Tides está sob um céu limpo.”* A sua localização salva é uma das localizações
contadas para produzi-la. Isso é novo na versão 1.5 e é a primeira coisa no
Tides construída a partir dos dados de mais de uma pessoa, então descrevemos o
mecanismo inteiro em vez de resumi-lo.

**Quem a vê, e em quais versões.** As versões do app publicadas antes da versão 1.14 desta política mostram essa frase nos Ecos. As versões posteriores não a mostram em lugar nenhum e já não a pedem: a página do céu agora é a página de astrologia, e os cartões da lua, da luz, do calor e da sala que a levavam acabaram. O nosso servidor continua respondendo às versões anteriores e calcula a frase quando um app a pede; ele não sabe, e não registra, se esse app depois a mostra. A contagem de contas com lugar salvo em que a frase se baseia inclui toda conta com um lugar salvo, seja qual for a versão que ela use. Como o cálculo funciona, os seus limites e o seu caminho para se opor são os mesmos para todas as versões, e estão descritos a seguir.

**Como ela é montada.** Cada conta que tem uma localização salva é colocada em
um quadrado de meio grau de lado — uns 55 quilômetros: uma cidade, não uma
rua. Contamos quantas contas caem em cada quadrado, pegamos os **quarenta**
quadrados com mais contas e perguntamos à Open-Meteo qual é o clima **no ponto
central de cada um desses quadrados**. Esse ponto central é uma posição fixa
de uma grade: não é a sua coordenada, e não é a de ninguém. O clima de cada
quadrado então conta por tantas contas quantas o quadrado tiver, e a condição
com mais peso entre todas vira a frase. O que sai é uma palavra de condição —
limpo, nublado, chuva, névoa, neve, ou *disperso* quando nenhuma domina —, um
quantificador — *a maior parte* ou *cerca de metade* — e a hora em que foi
calculada. Esse é o resultado inteiro, e ele é o mesmo para todo mundo.

**O que ela nunca contém.** Nenhum nome. Nenhuma cidade. Nenhum país. Nenhuma
coordenada. Nenhuma contagem de pessoas, nenhuma porcentagem, nenhum mapa,
nenhuma comparação com ontem, e nada sobre você em particular: a frase nunca
diz *o seu*, e se lê igual estando você dentro ou fora dos quadrados contados.
Nada do que você escreveu entra nisso. Ela lê o seu lugar salvo e nada mais:
nem os seus registros, nem o seu humor, nem o texto do seu registro, nem os seus dados
de nascimento, nem as suas leituras, nem se você algum dia fez um registro.
Ela não pode contar a ninguém que você usa o Tides, porque não nomeia
ninguém.

**Quando ficamos calados em vez de falar.** A frase é retida por inteiro — o
app simplesmente mostra outra coisa no lugar dela, e você não vê buraco
nenhum — a menos que tudo isto seja verdade: que pelo menos **30** contas
tenham uma localização salva (contas que tenham se oposto, abaixo, não são
contadas); que essas localizações caiam em pelo menos **três** quadrados
diferentes; e que os quadrados amostrados reúnam pelo menos **70%** de todas
as contas com localização. O piso dos três quadrados é o que mais importa:
com todo mundo em uma cidade só, *“a maior parte do Tides está sob um céu
limpo”* significaria *“em Barcelona está limpo”* de fantasia. Cada piso é
conferido duas vezes — uma antes de qualquer consulta de clima ser feita, e
outra sobre os quadrados que de fato responderam —, de modo que uma consulta
que falhe não deixe a frase falar de menos gente do que os pisos exigem. Se
ficar aquém, não dizemos nada em vez de dizer algo menor com voz confiante.

**Base legal.** **Artigo 6º, 1, f), do RGPD — legítimo interesse.** O
interesse é nosso e seu ao mesmo tempo: dar a quem abre uma versão do Tides que a mostra a sensação
verdadeira, e sem nomes, de que não é a única pessoa sob o céu — a única coisa
que um diário privado não consegue oferecer sozinho. Pesamos esse interesse
diante dos seus direitos antes de construir isso, em uma avaliação de legítimo
interesse escrita. A forma curta dela é que a entrada é uma coordenada grossa
que você já tinha nos dado para uma finalidade exposta nesta mesma seção, que
o resultado não identifica ninguém e não pode ser feito identificar, e que
dele nenhuma pessoa pode ser recuperada. Você pode nos pedir essa avaliação
escrevendo para `hello@example.com`, e nós a enviaremos.

**O seu direito de oposição, e como usá-lo.** Como isso se apoia no legítimo
interesse, o **artigo 21, 1, do RGPD** lhe dá o direito de se opor, e há um
caminho. Escreva para `hello@example.com` e peça para ficar de fora dessa
contagem. Marcamos a sua conta e, do cálculo de meia hora seguinte em diante,
você não é mais contada: nem em nenhum quadrado, nem no total sobre o qual
esses 70% são medidos. **Não há interruptor para isso nos Ajustes.**
Preferimos dizer isso com clareza a descrever um controle que não existe: uma
versão anterior deste documento fez a segunda coisa com outro controle, e não
vamos repetir. Ficar de fora não muda mais nada: o clima sob os seus próprios
registros, a lua, as suas leituras e todo o resto seguem exatamente iguais.

**O que essa contagem acrescenta ao que guardamos: nada, com uma exceção.** A
frase se sustenta na memória de trabalho do nosso servidor e nunca é escrita
no banco de dados; ela dura no máximo trinta minutos e depois é recalculada ou
descartada. Não guardamos histórico dela, nem registro do que ela foi em
nenhum dia passado. A única exceção é a marca que registra que você se opôs:
ela existe só se você pediu, fica na linha da sua conta e some quando você
exclui a sua conta.

**Onde fica esta contagem.** Só o marcador de oposição fica na sua conta até você retirá-lo ou excluir a conta; a frase calculada dura no máximo trinta minutos.

### 3.5 Instantâneos do clima

**O quê.** Quando você salva um registro de humor, o clima atual na sua
localização — temperatura, sensação térmica, cobertura de nuvens, precipitação,
umidade, pressão, vento, dia/noite, índice UV, horários de nascer e pôr do sol —
é buscado na Open-Meteo e armazenado junto com o registro.

**Por quê.** O clima é guardado com o registro para que a leitura do dia possa receber o clima em palavras (**Seção 6.4**) e para que os Ecos procurem padrões em como o clima se relaciona com o que você sente. As versões do app publicadas antes da 1.14 também o mostravam na tela Diário; a versão atual não o mostra ali. Ele está na sua exportação.

**Base legal.** Artigo 6º, 1, b), do RGPD — *execução de contrato*.

**Nota sobre a coordenada usada.** A consulta do clima usa o ponto arredondado descrito na Seção 3.4, e não uma leitura sem arredondamento. O instantâneo do clima contém valores meteorológicos, mas não latitude, longitude nem nome de lugar. Um registro novo pode guardar separadamente o lugar aproximado e a luz descritos na Seção 3.4.

**Onde fica armazenado.** Banco de dados Postgres na Railway, na tabela
`WeatherSnapshot`.

**Por quanto tempo.** Junto com o registro ao qual pertence.

### 3.6 Contexto do céu (trânsitos, fase da lua)

**O quê.** No momento de cada registro, o Tides captura a posição do Sol, da
Lua, de Mercúrio, Vênus, Marte, Júpiter e Saturno (signo + grau), além da fase
da lua e da iluminação. Quando você tiver fornecido dados de nascimento, o mapa
natal também fica armazenado na sua conta.

**Por quê.** O mesmo que acima — contexto guardado com cada registro, para a leitura do dia, para os padrões dos Ecos e, se você ligou a camada de astrologia, para as leituras astrológicas. As versões anteriores à 1.14 também o mostravam na tela Diário.

**Base legal.** Artigo 6º, 1, b), do RGPD — *execução de contrato*.

**Onde fica armazenado.** Banco de dados Postgres na Railway, nas tabelas
`MoodEntry` e `InsightItem`.

**Por quanto tempo.** Junto com o registro ao qual pertence.

### 3.6-bis A ilustração semanal do céu

**Somente Android, e só onde a camada de astrologia está ligada.** O app para iPhone não a pede nem a mostra.

**Em linguagem simples.** Uma vez por semana, o Tides faz um modelo de IA pintar uma ilustração do céu noturno a partir do céu daquela semana. Ela é a mesma para todo mundo e nada sobre você entra nela. No Android, com a camada de astrologia ligada, o app a baixa do nosso servidor e a mostra no card do horóscopo semanal nos Ecos, na página do horóscopo e na linha do céu. Em todos os outros casos, e sempre que a ilustração semanal estiver faltando ou ainda não tiver terminado de carregar, o app mostra uma das quatro ilustrações fixas que carrega dentro de si. O card de compartilhar (**Seção 3.13**) usa sempre as fixas.

**O que vai à OpenAI.** Uma vez por semana, o nosso servidor envia ao serviço de imagens da OpenAI uma descrição escrita feita só com a data da semana e o céu dessa semana: o signo em que está o Sol, se a semana traz lua nova, lua cheia ou um eclipse, um aspecto forte entre planetas e um ponto de virada de Mercúrio, quando há. Com ela vão duas ilustrações fixas nossas como referência de estilo. Nenhuma conta, nome, e-mail, entrada, humor, mapa, coordenada ou dado de nascimento faz parte dela, e o pedido é o mesmo seja você quem for. Uma segunda chamada envia a imagem pronta, e mais nada, a um modelo da OpenAI que consegue ver imagens, para verificar que ela não traz nada que não queremos (texto, pessoas, uma lua, um sol) antes de guardá-la; uma imagem que não passa na verificação não é usada. O modelo de imagens da OpenAI pode mudar sob os mesmos termos de API, com os dados, a finalidade e as garantias descritos aqui. Como nenhum dado pessoal entra nessas duas chamadas, nem o controle de **Leituras com IA** nem o de **Astrologia** decidem se a ilustração é feita; o de **Astrologia** decide se o seu celular a mostra.

**O que o nosso servidor guarda.** A imagem (cerca de 200 KB), a descrição enviada e as posições do céu com as quais ela foi montada, guardadas com a data da semana e não com nenhuma conta. Elas não são apagadas quando você exclui a sua conta, porque não tratam de você.

**O que o download nos envia.** O app pede a imagem num endereço web que termina com a data da segunda-feira da semana. Como todo pedido do app, ele chega ao nosso servidor (**Seção 6.2**) com o endereço de rede do seu celular, e o app anexa a ele o token de acesso da sua sessão iniciada. Quando a ilustração estiver ligada para todas as contas, o nosso servidor não lê esse token neste pedido; o registro de pedidos anota o método, o endereço pedido, o endereço de rede e a porta do celular, e nenhum identificador de conta. Enquanto estiver ligada só para testes, o nosso servidor lê o token para ver se o pedido vem de um administrador e responde a todos os outros como se não houvesse imagem. O seu celular pode guardar uma cópia no cache de imagens, que ele esvazia quando precisa de espaço e quando você desinstala o Tides.

**Base legal.** Fazer a ilustração não envolve dados pessoais, então o artigo 6º do RGPD não entra em jogo. Enviá-la ao seu celular, com o endereço de rede e o token que todo pedido leva, apoia-se no **artigo 6º, 1, b), do RGPD — execução de um contrato**: faz parte da camada de astrologia que você ligou. A linha que o pedido deixa no registro de pedidos do nosso servidor apoia-se no **artigo 6º, 1, f)**, o nosso interesse em manter o serviço seguro e funcionando; você pode se opor (**Seção 7**). Para quem lê do Brasil: artigo 7º, V (contrato) e artigo 7º, IX (legítimo interesse) da LGPD.

**Se é de IA e se leva legenda.** É de IA, e esta seção é onde dizemos isso. A imagem não leva legenda no app: é uma ilustração abstrata do céu noturno, não uma fotografia, e não pretende mostrar nenhuma pessoa, lugar ou fato reais.

**Onde fica guardada.** No banco de dados Postgres da Railway, na tabela `WeeklySkyImage` (**Seção 6.2**).

**Por quanto tempo.** Não fixamos um prazo depois do qual sejam apagadas; cada uma tem cerca de 200 KB.

**Até chegar à sua conta.** A ilustração é introduzida com esta versão e ligada por etapas com um ajuste do servidor. Até ser ligada para todas as contas, o que pode acontecer alguns dias depois da publicação desta versão, você só vê as ilustrações fixas.

### 3.7 Leituras geradas

**O quê.** O título e o corpo de cada leitura diária, semanal e da história
natal, o contexto que a produziu (um blob JSON contendo o seu
humor/descritor/texto do registro mais o contexto do céu daquele dia — ou, no caso da
história natal, o seu mapa em vez disso), o idioma em que foi escrita e se
ela veio do modelo de IA ou da lista de alternativas prontas. Para a leitura
do dia de algo que você escreveu, esse contexto guardado inclui também o
momento em que você escreveu (a parte do dia e, quando disponíveis, o dia da
semana, a hora local e quanto antes ou depois do nascer ou do pôr do sol) e,
quando houve, a comparação com uma entrada anterior com dados de tempo
utilizáveis descrita na **Seção 6.4** e os fatos tirados das suas próprias
entradas anteriores postos ao lado da sua leitura (**Seção 6.4**, *Ao lado
da sua entrada*): há quantos dias você escolheu pela última vez a mesma
palavra de humor, e se aquilo foi também no mesmo período do dia ou com o
mesmo tipo de tempo; se as suas três últimas entradas foram sentidas com
mais ou com menos força que a de hoje; e a palavra-chave curta de um assunto
que apareceu nas entradas deste mês, e em quantas delas. Ele é guardado do
mesmo jeito quando não foi possível falar com o modelo e a sua leitura veio
da lista de alternativas prontas. Tudo isso está na sua exportação. Até a
versão 1.11.1, este parágrafo não nomeava nada disso, e a **Seção 6.4**
dizia que esses fatos não eram guardados; a **Seção 12** conta isso.

**A carta semanal.** Ela é guardada como as outras, com título e corpo. O contexto dela também guarda as datas da semana, quantos registros e dias ela abrangeu, a intensidade média e um indicador sim/não (`astrologyLayer`) de se ela foi escrita com a camada de astrologia ligada. O iPhone só mostra uma carta semanal quando esse indicador é não; a **Seção 6.4** diz o que é enviado para escrevê-la. Ela está na sua exportação.

**Leituras escritas a partir da versão 1.14.** Uma leitura escrita na forma atual é guardada em partes: um título; normalmente de um a três parágrafos curtos (aceitam-se até cinco); quando coube, **uma frase
copiada palavra por palavra de uma entrada anterior sua**, com o dia em que foi
escrita, o identificador técnico dessa entrada e a frase que a introduz; uma
pergunta, se houver; e um valor sim/não que indica se a leitura tratou o dia como
um dia muito difícil, caso em que ela não leva frase anterior nem pergunta. Esse
valor não é usado para mais nada, ninguém no Tides o lê e ele não é escrito nos
nossos registros do servidor; como tudo aqui, é tratado como informação sobre a
sua saúde. O contexto guardado com a leitura contém a sua palavra de humor, a sua
intensidade e o texto do seu registro, uma palavra sobre quanto você escreveu (pouco,
médio ou muito), até seis nomes de rótulos enviados ao modelo, o clima, a lua e o momento em que você escreveu e, para cada
passagem anterior oferecida ao modelo, o identificador da entrada de onde ela
veio e quantas frases dela foram oferecidas; o texto dessas passagens não é guardado nele. Uma leitura que vem da nossa lista de alternativas prontas, ou que o modelo devolve na forma antiga de título e corpo, é guardada como um título e um corpo, sem essas partes separadas nem o valor sim/não. Tudo está na sua exportação de dados. A comparação com a sua
entrada anterior e os fatos de entradas anteriores descritos acima pertencem às
leituras escritas antes da 1.14 e não fazem parte destas.

Quando você deixa o texto do registro vazio, a leitura do dia segue outro caminho:
guardamos os campos da parte do dia e dos temas da leitura, o momento e as
palavras sobre o céu, sem o texto do registro, a comparação com entradas anteriores
ou os fatos que acompanham uma entrada escrita. Esse contexto também está na
exportação, tanto na leitura do modelo quanto nas alternativas prontas.

**Por quê.** As leituras são salvas para que você possa revisitá-las — uma leitura do dia na página do seu dia, a carta semanal e os padrões nos Ecos — e para que a mesma leitura não seja gerada de novo quando uma tela recarrega.

**Base legal.** Artigo 6º, 1, b), do RGPD — *execução de contrato*.

**Onde fica armazenado.** Banco de dados Postgres na Railway, na tabela
`InsightItem`.

**Por quanto tempo.** A leitura do dia e o seu contexto também são excluídos
se você nos pedir que excluamos a entrada a que pertencem (**Seção 8**); e então
também removemos a frase que a leitura de outro dia cita dessa entrada, quando a leitura a vincula à entrada; o texto gerado que reaproveita palavras dela sem esse vínculo não é reescrito de forma sistemática. Nos
demais casos, as leituras ficam com a conta — **exceto a história natal**,
que só existe se você tiver dados de nascimento e é excluída no momento em
que você os remove, descrito na **Seção 3.3**. Remover os dados de
nascimento não exclui as leituras diárias ou semanais; a história natal é o
único tipo de leitura que não sobrevive ao mapa a partir do qual foi
escrita.

### 3.7-bis O registro de memória que guardamos de cada entrada

**O quê.** Quando a sua leitura do dia é escrita, nós também guardamos um
registro curto e estruturado do que aquela entrada tratava. Ele contém cinco
coisas, uma marca de qual versão da extração o escreveu e uma impressão digital de mão única (um hash MD5) do texto do registro do qual ele saiu, que permite ao Tides saber se você editou o registro desde então, e mais nada. A marca e a impressão digital estão onde foram definidas: um registro antigo pode não ter nenhuma, e a passagem única da versão 1.14 não define a impressão digital.

- **Palavras-chave** — até cinco expressões curtas que nomeiam do que a
  entrada tratava. Ficam guardadas em inglês, independentemente do idioma em
  que você escreveu, porque são comparadas como texto puro com as
  palavras-chave guardadas das suas outras entradas, e uma palavra em outro
  idioma não corresponderia a nenhuma.
- **Um sinal de humor** — um valor de uma lista fixa de catorze expressões
  comuns (*heavy-and-holding*, *tender-and-open*, *steady-and-quiet*, e mais
  onze). Nada fora dessa lista pode ser guardado, e não há nenhum termo
  clínico nela.
- **Temas** — até três valores de uma lista fixa de vinte e dois (*work*,
  *sleep*, *closeness*, *endings*, *uncertainty*, e assim por diante). Aqui
  também nada fora da lista pode ser guardado.
- **Um fio em aberto** — só quando a entrada deixou algo por encerrar: um
  rótulo de duas a seis palavras nomeando a coisa, no idioma em que você
  escreveu e, quando as palavras foram suas, com as suas palavras, junto com
  uma única palavra comum para o sentimento. É o único dos cinco campos que
  pode carregar o seu jeito de dizer, e é o que o app pode mostrar de volta
  para você mais adiante, na página do dia como oferta para mantê-lo à vista
  e nos Ecos (**Seção 3.7-quater**). Os rótulos da **Seção 3.7-quater** também
  levam palavras suas; ficam guardados ao lado deste registro, não dentro dele.
- **Qual estilo de leitura estava ativo** quando o registro foi escrito — a
  escolha que você faz em **Ajustes → Leitura**.

No máximo um registro por entrada. Se você salvou uma entrada sem escrever
nada, são guardados o sinal de humor e o estilo de leitura, e as palavras-chave, os temas e o fio em aberto ficam vazios:
de uma palavra de humor e um número não dá para ler mais nada, e preferimos
não guardar nada a inventar. O registro é produzido por uma chamada à OpenAI só
dele, feita junto da que escreve a sua leitura do dia e que não faz parte dela.
Até a versão 1.14 esta frase dizia que ele era produzido pela mesma chamada que
escreve a sua leitura do dia; não é o que o código faz, e a **Seção 12** conta
isso. A **Seção 6.4** descreve o que cada chamada envia; esta seção descreve o
que guardamos do que volta.

**Duas coisas que ele não é.** Não é uma cópia da sua entrada: o texto do seu registro não está
nele, e nem a sua palavra de humor, a sua intensidade, o seu clima ou o seu
contexto de céu, que ficam na própria entrada (**Seção 3.2**). As palavras-chave e
o rótulo do fio em aberto são palavras suas condensadas, e os rótulos guardados
ao lado do registro (**Seção 3.7-quater**) contêm trechos curtos do texto do seu registro,
palavra por palavra. E não é um diagnóstico, uma pontuação, uma avaliação de risco ou um
julgamento sobre você. Nada do que há nele limita uma funcionalidade, muda um
preço ou decide qualquer coisa.

**Por quê.** Para que a sua leitura do dia possa guardar alguma memória das
suas próprias entradas anteriores em vez de encontrar você nova a cada dia, e
para que algo que você deixou em aberto possa voltar até você em vez de se
perder na linha do tempo. Em concreto, a partir da versão 1.14: quando a sua
leitura é escrita, as palavras-chave e os rótulos de fio em aberto dos seus
registros são comparados com a entrada de hoje para escolher até duas passagens
anteriores suas que ficam ao lado dela (**Seção 6.4**, *A sua leitura do dia*);
nas versões do app publicadas antes da 1.14, um fio em aberto sobre o qual você escreveu pela última vez entre cerca de uma
semana e dois meses atrás é oferecido de volta a você no Diário, como
um card curto levando o rótulo acima, enquanto a partir da 1.14 os fios em aberto dos últimos catorze dias (até dois) são listados nos Ecos, você pode deixar qualquer um ir e um fio que você mantém aparece em Hoje; o fio em aberto de uma entrada é o que a
página do dia pode oferecer para manter à vista (**Seção 3.7-quater**); e, quando
você tira um tema de um dia, a retirada edita os temas desse registro. Até a
versão 1.14 a leitura recebia em vez disso uma frase nomeando um assunto que os
seus registros mostravam aparecendo em três ou mais entradas este mês — pela
palavra-chave curta, em inglês, que o registro guarda, e só quando essa mesma
palavra aparecia no que você escreveu (**Seção 6.4**, *Ao lado da sua entrada*);
as leituras escritas então a mantêm. Até a versão 1.10, com cada leitura do dia
viajava para a OpenAI um resumo mais longo, montado com os registros dos seus
últimos trinta dias: se a sua semana se lia mais pesada ou mais leve, assuntos
recorrentes em palavras-chave em inglês, coisas em aberto com as suas palavras.
Ele não viaja mais. Desde a versão 1.12 há outro uso, e só se você ligar: *O que o
Tides vai percebendo* lê os **temas** dos registros dos 180 dias anteriores, para
ver que assuntos aparecem nos seus dias e como eles se relacionam com como você se
sente (**Seção 3.7-ter**). Ele lê os temas e nada mais do registro: nunca as
palavras-chave, o sinal de humor ou o fio em aberto. O registro continua sendo
escrito, porque a escolha das passagens anteriores, esse card, a oferta de manter
um fio e, onde estiver ligado, *O que o Tides vai percebendo* leem dele; se
qualquer um deles deixar de ser verdade, esta seção muda, porque as razões para
guardar o registro são as únicas razões pelas quais ele é guardado.

**Em quais contas isso acontece, e o que mudou em 6 de setembro de 2026.** As
duas coisas são profundidades do Tides+. Até **6 de setembro de 2026** este
registro só era escrito numa conta que tivesse Tides+ — uma assinatura, ou os
catorze dias gratuitos que toda conta nova recebia então no cadastro. **Desde
6 de setembro de 2026 o Tides+ está desativado e toda conta tem a
profundidade dele (Seção 3.11-bis), então este registro passa a ser escrito em
toda conta** em que o controle **Leituras com IA** esteja ligado. Nada do que
o registro contém, nem de quem o recebe, mudou naquela data. O que mudou foi
com quem isso acontece. Se você preferir que não aconteça com você, o controle
**Leituras com IA** põe fim a isso — veja *Como impedir* mais abaixo.

**Base legal.** Artigo 6º, 1, b), do RGPD — *execução de contrato*. É a mesma
base da leitura a que ele serve (**Seção 3.7**): o registro não é uma camada
posta em cima daquela leitura, é o mecanismo pelo qual a leitura se lembra, e
o contrato entre nós é o Tides tal como você de fato o recebe. Preferimos
nomear o ponto em que esse raciocínio é mais fraco a deixar que você o
encontre. Para uma conta que não tinha Tides+ antes de 6 de setembro de 2026,
o motivo pelo qual este tratamento começou foi uma decisão nossa sobre preço,
e um motivo comercial não é, por si só, uma necessidade. O que pesa do outro
lado é que o resultado não é mostrado a mais ninguém além de você, que com ele
não veio nenhum destinatário novo, nenhum campo novo e nenhum país novo, e que
você pode encerrar isso com um toque. Esta questão continua sem resolução na nossa análise interna; não apresentamos uma resposta fechada que ainda não temos.

**Dados de categoria especial (artigo 9º do RGPD).** Tratamos este registro
no mesmo patamar do texto do registro de onde ele saiu (**Seção 3.2**). Dois dos cinco
campos são texto livre derivado do seu texto livre — as palavras-chave e o
rótulo do fio em aberto — e os registros de rótulo guardados ao lado do registro
(**Seção 3.7-quater**) levam nomes e trechos palavra por palavra, então o que você
escreveu sobre a sua saúde, as suas crenças ou a sua vida privada pode chegar até
eles, condensado ou literal;
e, sob a leitura ampla que o Tribunal de Justiça dá em **C-184/20 *OT*** e
**C-21/23 *Lindenapotheke***, a nossa intenção e a exatidão de uma inferência
são irrelevantes para saber se o que resulta são dados do artigo 9º.

Há uma diferença honesta em relação à Seção 3.2 que preferimos dizer a deixar
que você descubra. O texto do seu registro é algo que você escolheu escrever; este
registro é algo que *nós* derivamos. Ser o autor de uma inferência não a
torna menos protegida — torna os limites abaixo algo que cabe a nós
justificar, e não a você aceitar. Esses limites são fatos sobre como o app é
construído, não intenções:

- **Dois dos cinco campos não podem ser texto livre.** O sinal de humor e os
  temas vêm de listas fechadas fixadas no código — catorze valores e vinte e
  dois. Um valor fora da lista é descartado em vez de guardado, e nenhuma das
  duas listas contém diagnóstico, termo clínico ou gravidade.
- **A extração recebe a instrução de registrar só o que está na entrada** —
  nunca inferir a sua vida, nunca diagnosticar, nunca chutar uma causa. Uma
  instrução a um modelo não é garantia, e não a oferecemos como se fosse.
- **Uma entrada sinalizada pela verificação de segurança não produz registro
  nenhum.** Como a **Seção 6.4-bis** descreve, quando a verificação nota
  possíveis sinais de autolesão numa entrada, nenhuma leitura é gerada para
  ela — e nenhum registro é escrito, por nenhum dos dois caminhos descritos
  nesta seção, nem nenhum rótulo (**Seção 3.7-quater**). As entradas com maior probabilidade de conter dados de saúde
  do artigo 9º são justamente aquelas das quais nada é derivado e nada é
  guardado.
- **Ninguém no Tides lê esses registros.** Não existe tela de administração,
  relatório ou consulta que os mostre, nem que mostre os registros de rótulo, as
  escolhas sobre fios e as respostas da **Seção 3.7-quater**. Os únicos lugares onde eles chegam a
  ser exibidos são o seu próprio app e a sua própria exportação. A página
  descrita na **Seção 3.15** conta quantos registros foram escritos em cada
  semana em todo o Tides. Ela lê o dia em que cada um foi escrito e de quem
  ele é, e o de quem serve só para contar quantas pessoas um número
  abrange. Ela nunca lê uma palavra-chave, o sinal de humor, um tema ou um
  fio em aberto, e o número de uma semana não aparece quando descreveria de
  uma a quatro pessoas. A contagem não é motivo para guardar registro
  nenhum; ela conta o que os motivos acima já guardam. Um relatório que só o Tiago
  roda, pela linha de comando, conta, em todo o Tides, quantas respostas, fios
  mantidos, retomados e largados e quantos rótulos existem. Ele conta linhas, não
  lê nenhum conteúdo e não lista contas para isso.

**A condição do artigo 9º.** Até a versão 1.12, este parágrafo dizia que a
questão do consentimento que a **Seção 6.4-bis** deixava em aberto valia aqui
também, que nem a exclusão voluntária do Android nem a escolha do iPhone a
resolviam, e que desde 6 de setembro de 2026 ela valia para toda conta. Desde
a versão 1.12, a condição em que nos apoiamos para este registro é o seu
consentimento explícito do **artigo 9º, 2, a), do RGPD**, dado ao aceitar os
Termos de Uso e esta política, que nomeiam este registro (**Seção 2-bis**).
As leituras com IA continuam vindo ligadas no Android, com um controle para
desligar; no iPhone você continua escolhendo antes de entrar no diário, e
pode seguir sem elas. Desligar **Leituras com IA** revoga o consentimento
para o que você escrever a partir daí: nenhum registro novo é escrito.

**Uma passagem alcança mais para trás, e ela é mais estreita do que parece.**
O nosso servidor enfileira uma única passagem lenta pelas entradas que uma
conta já tem, em dois momentos e em nenhum outro: quando uma conta assina o
Tides+, e uma vez no momento em que uma conta novinha é criada — onde a
passagem não encontra nada, porque nada foi escrito ainda. Ela escreve
registros para até **quarenta** entradas, dos **sessenta dias** anteriores.
Esses são os dois únicos gatilhos desta passagem. Ninguém nunca assinou o Tides+ e, enquanto
o Tides+ estiver desativado (**Seção 3.11-bis**), ninguém pode — então
**nenhuma conta que já existia em 6 de setembro de 2026 teve essa passagem
rodada sobre o seu arquivo, e enquanto o Tides+ estiver desativado nenhuma
pode.** Se a sua conta foi criada antes daquela data, as suas entradas mais
antigas não foram lidas por esta passagem; fora a passagem única da versão 1.14
descrita a seguir, só as entradas que você escrever daqui para a frente produzem
registro, uma de cada vez, conforme você as escreve.
Dois limites da passagem merecem ser nomeados, para o dia em que uma delas de
fato rodar: entradas em que você quase não escreveu nada são puladas, e **uma
entrada escrita enquanto as leituras com IA estavam desligadas nunca é
tocada** — aquela entrada nunca foi para a OpenAI, este documento prometeu a
você que nunca iria, e uma passagem que ignorasse a promessa a quebraria para
trás. A passagem roda uma vez, em segundo plano, e para.

**Uma segunda passagem, uma vez, na versão 1.14.** Pouco depois de a versão 1.14 ser
publicada, rodamos uma passagem, uma única vez, sobre as entradas com texto dos
**noventa dias** anteriores que já têm um registro, e só para uma conta que escreveu um registro nos cinco dias anteriores à execução. Ela envia cada uma à OpenAI
como faz a chamada do registro (**Seção 6.4**), cria os rótulos delas (**Seção
3.7-quater**) e pode reescrever o registro com o resultado. Ela para quando gastou
dez dólares americanos, então pode alcançar menos entradas do que isso. Antes de enviar cada entrada, ela confere que a sua conta
está com as leituras com IA ligadas naquele momento e que a verificação de
segurança não sinalizou a entrada; uma entrada que não passa em qualquer das duas
conferências é pulada. Um registro não mostra qual configuração estava ativa
quando a entrada foi escrita, então não afirmamos que a passagem alcance só
entradas escritas com as leituras com IA ligadas. Ela não roda de novo. É uma
nova leitura à parte, única, dessas entradas para criar rótulos e,
possivelmente, reescrever os registros delas; a passagem acionada por uma
assinatura, descrita acima, continua separada. Ela roda no dia em que esta versão é
publicada, antes de a atualização que mostra o aviso da **Seção 12** chegar à
maioria dos celulares, então não há uma janela para você desligar **Leituras com
IA** antes dela. O que você pode fazer depois é nos pedir que excluamos o que ela
criou (**Seção 3.7-quater**), ou desligar **Leituras com IA**, o que interrompe
tudo o que vier depois.

**Como impedir, e como remover o que já existe.** São quatro coisas diferentes,
e não são intercambiáveis:

- **Para impedir que novos registros sejam escritos**: desligue **Leituras
  com IA** nos **Ajustes**, em **Seus dados**. Com isso desligado, nada é
  enviado à OpenAI, então nenhum registro, nenhum rótulo e nenhuma resposta a uma
  resposta volta para ser guardado. Esse é o único botão
  que interrompe o registro em si, e vale de imediato para as entradas novas.
- **Para que os dias passados parem de voltar**, mantendo a sua leitura do dia:
  desligue **Entradas que voltam** nos **Ajustes**, em **Seus dados**. No app
  atual isso interrompe os aniversários e os demais registros passados que o
  Diário traz de volta; nas versões publicadas antes da 1.14 interrompe também o
  card do fio em aberto. Não esconde os fios em aberto que os Ecos listam para os
  últimos catorze dias nem a oferta de manter um na página do dia, que você pode
  deixar ir um a um. O registro continua sendo escrito, porque continua
  alimentando a leitura — preferimos dizer isso a deixar um botão parecer dois.
- **Para que *O que o Tides vai percebendo* pare de ler os temas**, mantendo
  a sua leitura e os seus fios: desligue **O que o Tides vai percebendo** nos
  **Ajustes**, em **Seus dados** (**Seção 3.7-ter**). Desligar **Leituras
  com IA** não é a mesma coisa: impede que novos registros sejam escritos,
  mas, enquanto *O que o Tides vai percebendo* estiver ligado, ele continua
  lendo os temas dos registros já escritos nos últimos 180 dias. Só o
  próprio controle dele interrompe isso.
- **Para excluir os próprios registros**: escreva para
  `hello@example.com` e peça. O app não tem um botão para isso, e
  preferimos dizer isso a descrever um controle que não existe. Excluir a sua
  conta os remove sem pedido nenhum, e excluir a entrada a que um registro
  pertence também. Os registros de rótulo, as escolhas sobre fios e as respostas
  da **Seção 3.7-quater** são removidos do mesmo modo.

**Onde fica armazenado.** Banco de dados Postgres na Railway, na tabela
`UserMemoryFact`, uma linha por entrada; os registros de rótulo, as escolhas sobre
fios e as respostas ficam em tabelas próprias (**Seção 3.7-quater**). Ao lado dela guardamos no máximo
duas pequenas linhas de controle por conta (`MemoryBackfillRun`), que anotam
que a passagem descrita acima foi enfileirada para você, quando rodou,
quantas entradas olhou e quantos registros escreveu. Essas linhas não contêm
nada do seu conteúdo — nem palavras, nem humor, nem temas: só contadores e
marcas de tempo — e são excluídas junto com a sua conta. Elas **não** estão
incluídas na sua exportação; se você quiser, peça em
`hello@example.com` e nós enviamos.

**Por quanto tempo.** Enquanto durar a entrada de onde ele saiu. O registro
está preso àquela entrada, e não a nenhuma assinatura: exclua a entrada e o
registro vai junto; exclua a sua conta e todos vão, como tudo o mais na **Seção 5**. Se o Tides+ for reativado e
a sua conta não o tiver, nada mais é escrito — mas os registros já escritos
**não** são excluídos, e voltariam a ser lidos se a sua conta tivesse Tides+
de novo. Dizemos isso porque "a profundidade do Tides+" se lê facilmente
como "vai embora quando o Tides+ for embora", e não é o que acontece. Como
removê-los está logo acima.

**Ele está na sua exportação.** O seu arquivo de exportação (**Seção 8**)
contém um bloco `memoryFacts` listando todos os registros que temos de você,
com a entrada a que cada um pertence. Se você exportou os seus dados antes
da versão 1.8, esse bloco já estava lá. O que faltava era esta seção, que o
explica. A partir da versão 1.14 a exportação também contém os rótulos, as
escolhas sobre fios e as respostas (**Seção 8**).

### 3.7-quater A página do dia: rótulos, um fio mantido e respostas

**Em linguagem simples.** A partir da versão 1.14, depois que você escreve, a
página desse dia pode mostrar do que o dia parece tratar, com as suas próprias
palavras: alguns rótulos (um tema como *trabalho*, uma pessoa, um lugar). Cada
um é guardado com as palavras que você escreveu e de onde ele saiu; a página do dia
mostra os rótulos, e os Ecos mostram as palavras ao lado de um tema. Você pode tirar
qualquer rótulo. O Tides também pode oferecer manter à vista, por duas semanas,
algo que ficou em aberto, e você pode responder à sua leitura, até duas vezes.
Nada disso é mostrado a mais ninguém além de você, e ninguém no Tides lê nada
disso. Os rótulos e as respostas são feitos só enquanto as leituras com IA estiverem ligadas; desligá-las interrompe os novos e não exclui o que já existe.

**O quê.** Quatro tipos de registro, todos na sua conta:

- **Rótulos.** Para uma entrada com texto, até três temas, quatro pessoas e três
  lugares. Um registro de rótulo contém: o tipo (*tema*, *pessoa* ou *lugar*);
  para um tema, um valor da lista fixa de vinte e dois da **Seção 3.7-bis**; para
  uma pessoa ou um lugar, o nome ou a relação como você escreveu (*Marta*, *minha
  irmã*, *o escritório*), que guardamos uma só vez numa lista da sua conta para
  que a mesma pessoa ou o mesmo lugar seja reconhecido com um só nome em outros
  dias; o trecho curto do texto do seu registro (no máximo 60 caracteres), copiado palavra
  por palavra, em que o rótulo se apoia, e um trecho do texto do seu registro que o cerca,
  de até 240 caracteres, normalmente a frase em que o trecho curto está; o
  horário da entrada; e o horário em que você tirou o rótulo dessa entrada, se
  tirou. Os dois textos permanecem com o registro do rótulo, inclusive quando você
  tira o rótulo ou ele deixa de ser mostrado. O
  modelo escolhe os rótulos a partir das suas palavras, e um rótulo pode estar
  errado. Ele recebe a instrução de registrar só o que está na entrada e de nunca
  dar nome ao seu humor.
- **Escolhas sobre fios.** Quando uma entrada deixou algo em aberto (o fio em
  aberto da **Seção 3.7-bis**), a página do dia pode oferecer mantê-lo à vista.
  Guardamos o rótulo dele (de duas a seis palavras) e o que você fez com a oferta:
  manteve, recusou, deixou ir (também uma oferta que você nunca manteve, a partir de Hoje ou
  dos Ecos) ou voltou a ele numa entrada posterior (qual entrada, e quando).
- **Respostas.** As palavras que você escreve abaixo de uma leitura, até duas por
  entrada; a resposta mostrada abaixo de cada uma (o texto, e se foi a OpenAI que
  a escreveu ou se é a linha fixa); se a verificação de segurança sinalizou a sua
  resposta; qual era o turno; o idioma da conversa e um identificador do pedido
  gerado pelo app, usado para evitar um envio duplicado e guardado enquanto
  durar a resposta; e os horários.
- **Retiradas.** Quando você tira um rótulo de uma entrada, o registro dele
  continua nessa entrada marcado como *retirado*, com o horário, para que não seja
  recolocado quando a entrada for lida de novo; se for um tema, o tema também sai
  do registro de memória dessa entrada (**Seção 3.7-bis**). Restaurar o rótulo
  desfaz as duas coisas. Se depois você editar a entrada de modo que as palavras
  em que um rótulo se apoia desapareçam, o rótulo deixa de ser mostrado, e o
  registro dele, com o trecho, é mantido oculto enquanto a entrada for mantida.

**Por quê.** Para mostrar a você, na página do dia, numa página de cada rótulo
que lista os dias que o compartilham e nos Ecos (os seus últimos temas, com as palavras em que cada um se apoia,
as suas pessoas e lugares como nomes, e até dois fios em aberto), do
que as suas próprias palavras tratavam;
para ligar os dias (os nomes e lugares que você já usou são enviados, numa linha
só, com a sua próxima entrada, para que a mesma pessoa ou o mesmo lugar seja
reconhecido com o mesmo nome: **Seção 6.4**); para manter diante de você, em
Hoje, por catorze dias, algo que ficou em aberto, se você escolher e, se você
começar a sua próxima entrada a partir dele, para dizer ao modelo, com o rótulo,
que você escolheu voltar a isso, de modo que a sua leitura possa dizer se as
palavras de hoje tratam da mesma coisa (**Seção 6.4**); e para responder a você quando você responde à sua leitura e para verificar essa resposta com as suas próprias palavras antes que você a veja. Nada disso classifica você, dá nota a você,
abre ou fecha uma funcionalidade nem decide nada sobre você.

**Base legal.** **Artigo 6º, 1, b), do RGPD** — *execução de contrato*: a página
do dia e as respostas fazem parte do diário como os Termos de Uso o descrevem.
Para as informações nelas que podem dizer respeito à sua saúde, que tratamos como
sendo todas, também o **artigo 9º, 2, a), do RGPD — o seu consentimento
explícito**, dado ao aceitar os Termos de Uso e esta política (**Seção 2-bis**), e
para quem está no Brasil o **artigo 11, I, da LGPD**. Dizemos onde isto é mais
fraco, como fazemos com o registro de memória: os rótulos não são necessários
para guardar um diário. O que pesa a favor deles é que você os aceita nos
documentos acima, que nada neles sai do Tides a não ser para a OpenAI, como lista
a **Seção 6.4**, que ninguém além de você os vê e que você pode encerrá-los com o
controle **Leituras com IA**.

**Dados de categoria especial (artigo 9º do RGPD).** Os rótulos, os trechos, os
nomes, os rótulos de fio e as respostas são palavras suas, ou uma condensação
curta delas, e os tratamos no mesmo patamar do texto do registro (**Seção 3.2**). Eles
podem citar outras pessoas (**Seção 3.2**, *Outras pessoas no que você escreve*).
Estes limites são fatos sobre como o app é construído, não intenções: um tema só
pode ser um dos vinte e dois valores; todo trecho precisa ser encontrado,
palavra por palavra, no texto do seu registro, ou é descartado; não há rótulo para um
humor nem para um sentimento; **uma entrada sinalizada pela verificação de
segurança não recebe rótulos**, e uma resposta que a verificação sinaliza não é
respondida por ninguém (**Seção 6.4-bis**); e uma resposta nunca é usada para
fazer um registro nem um rótulo. O modelo recebe a instrução de registrar só o
que está na entrada. Uma instrução a um modelo não é garantia, e não a oferecemos
como se fosse.

**Ninguém no Tides os lê.** Não existe tela de administração, relatório ou
consulta que mostre um rótulo, um trecho, uma escolha sobre um fio ou uma
resposta. Eles só são exibidos no seu próprio app e na sua própria exportação. Um
relatório que só o Tiago roda, pela linha de comando, conta, em todo o Tides,
quantas respostas, fios mantidos, retomados e largados e quantos rótulos existem;
ele conta linhas e não lê nenhum conteúdo.

**Qualquer que seja a versão do Tides que você use.** Os rótulos são tirados no
nosso servidor de toda entrada que você escreve com as leituras com IA ligadas,
seja qual for a versão do app que a escreveu, inclusive versões lançadas antes de
os rótulos existirem. Nas versões do app
publicadas antes da que traz a página do dia, os rótulos continuam sendo criados
a partir das suas entradas com texto e são guardados e exportados, mas não são
mostrados, e lá não há nada para tirar. As respostas, o fio mantido e a retirada
de um rótulo exigem a versão do app que traz a página do dia.

**Como impedir, e como remover o que já existe.**

- **Para impedir novos rótulos e respostas:** desligue **Leituras com IA** nos
  **Ajustes**, em **Seus dados**. Daí em diante nenhum rótulo novo é
  tirado, nenhuma leitura nova é escrita e nenhuma resposta nova é aceita. Os
  rótulos, as escolhas sobre fios e as respostas já escritos permanecem, e você
  ainda pode tirar um rótulo ou cuidar de um fio que manteve. Uma chamada que já
  está em andamento quando você desliga não é cancelada.
- **Para tirar um rótulo de um dia:** use o controle dele na página desse dia
  (**Não é sobre isso**). Ele deixa de ser mostrado e usado, como descrito acima;
  o registro e o trecho continuam guardados, marcados como retirados.
- **Para que sejam excluídos:** escreva para `hello@example.com` e peça. O
  app não tem um botão para excluir um rótulo, uma escolha sobre um fio ou uma
  resposta, e preferimos dizer isso a descrever um controle que não existe. Nós
  os excluímos a pedido, junto com qualquer rótulo que nenhuma outra entrada sua
  mencione; a **Seção 8** lista o que é removido quando você nos pede que
  excluamos uma entrada inteira. Excluir a sua conta os remove sem pedido nenhum. Se você nos pedir que
  excluamos uma entrada, os rótulos, a escolha sobre o fio e as respostas dela vão
  junto.

**Onde fica armazenado.** Banco de dados Postgres na Railway, em quatro tabelas:
`UserLabel` (a sua lista de nomes e temas), `LabelMention` (uma linha para cada
rótulo de cada entrada, com o trecho), `ThreadChoice` e `EntryReply`.

**Por quanto tempo.** Rótulos, escolhas sobre fios e respostas: enquanto durar a
entrada a que pertencem, e todos vão quando você exclui a sua conta, nas mesmas
condições de tudo o mais na **Seção 5**. Um nome fica na lista da sua conta até
você excluir a sua conta ou nos pedir que o removamos, mesmo que você o tenha
tirado de todos os dias. Um fio mantido deixa de ser mostrado em Hoje depois de
catorze dias; isso encerra a exibição e não exclui o registro. Desligar
**Leituras com IA** não exclui nada disso.

**Está na sua exportação.** Os rótulos com os seus trechos e se você os tirou, as
escolhas sobre fios, e as respostas com as suas respostas (**Seção 8**).

**Uma passagem sobre entradas anteriores.** Uma vez, pouco depois de a versão 1.14
ser publicada, criamos rótulos para as entradas com texto dos seus noventa dias
anteriores que têm um registro, se você escreveu um registro nos cinco dias anteriores à execução. A **Seção 3.7-bis** descreve a passagem e os
limites dela.

### 3.7-ter O que o Tides vai percebendo (opcional)

**Quase toda esta seção só se aplica enquanto *O que o Tides vai percebendo*
estiver ligado.** Ele fica desligado até você ligar. O Tides oferece uma
vez, numa breve apresentação que aparece quando você já fez pelo menos um
registro, com a opção de ligar ou de pular; numa conta criada antes da versão
1.12, a apresentação vem depois que você aceita os Termos de Uso e esta
política atualizados (**Seção 2-bis**). Você também pode ligar, e desligar,
quando quiser em **Ajustes → Seus dados → O que o Tides vai percebendo**. Se
uma data de nascimento que você nos deu indica que você tem menos de 16 anos,
o Tides não oferece esse recurso. Se você pular a apresentação, ou a sua
versão do Tides não a mostrar, nenhum dos tratamentos descritos aqui
acontece, com duas pequenas exceções explicadas abaixo: a data em que o Tides
mostrou a apresentação a você, se mostrou, e a contagem de quantas contas
estão com o recurso ligado, já o desligaram ou nunca o ligaram.

**O que é.** Com as semanas, o Tides olha os seus próprios registros em
busca de quatro tipos de mudança e, quando um deles se mantém, devolve isso
a você como uma frase curta. São quatro tipos, e nenhum outro:

- os seus dias terem ficado **mais pesados ou mais leves** nestas últimas
  semanas do que antes, a partir de onde as suas palavras de humor ficam no
  dial;
- um **assunto** aparecer em mais, ou em menos, dos seus dias ultimamente;
- uma **palavra de humor** ser escolhida por você mais, ou menos, vezes
  ultimamente;
- um assunto que costuma vir em **dias mais pesados ou mais leves**, como
  *"Os dias que tocam no sono tendem a ser mais pesados."*

Cada frase traz uma linha curta dizendo em quantos dos seus registros ela se
apoia e desde quando.

**O que ele lê, e o que ele nunca lê.** De cada registro que você salvou nos
**180 dias** anteriores ao dia em que ele roda: a palavra de humor que você
escolheu, onde ela fica no dial e quando você salvou. Quando existe um
registro de memória desse registro de humor (**Seção 3.7-bis**), ele também
lê os **temas** dele: até três valores de uma lista fechada de vinte e dois,
como *o trabalho*, *o sono*, *como o seu corpo se sente* ou *o seu próprio
valor*. Nada mais. Toda vez que roda, ele olha os 180 dias anteriores, então
os registros que você salvou antes de ligar também são lidos. **Ele nunca lê
o texto do seu registro**, nem as palavras-chave, o sinal de humor ou o fio
em aberto do registro de memória. Ele não lê com que intensidade você disse
que uma palavra de humor se aplicava, nem o clima, o seu lugar, o seu céu, os
seus dados de nascimento, os seus sonhos (**Seção 3.2-ter**) ou as suas
respostas às perguntas opcionais (**Seção 3.2-bis**). **Um registro marcado
pela verificação de segurança (Seção 6.4-bis) fica totalmente de fora**: não
é lido nem contado. Só há temas nos registros com texto escrito
salvos enquanto **Leituras com IA** estava ligado; com as leituras com IA
desligadas, nenhum tema novo é escrito, e *O que o Tides vai percebendo*
trabalha com as suas palavras de humor e com os temas já guardados dentro
desses 180 dias.

**Como uma conclusão se forma.** No nosso servidor, com estatística simples
escrita no Tides, quando você salva um registro. **Nenhum modelo de IA
participa, e nada é enviado à OpenAI ou a mais ninguém para formar uma
conclusão ou para mostrá-la.** Nada de *O que o Tides vai percebendo* entra
na sua leitura do dia nem em nenhuma outra leitura. As conclusões se formam
devagar, e uma frase só é oferecida quando os seus registros a sustentam até
um nível definido. Cada conclusão traz uma medida interna de quanto os seus
registros a sustentam. Essa medida diz respeito ao padrão, não a você; nunca
é mostrada no app, e está na sua exportação. Uma conclusão se fecha, e sai da
página, quando os seus registros deixam de sustentá-la.

**Onde você vê.** Só em dois lugares: uma página em **Você** chamada *O que o
Tides foi percebendo* e, em **Ecos**, no máximo uma frase por dia desde a versão 1.3.1. As anteriores mostram até duas por vez da lista mais ampla que nosso servidor retorna. Registramos nossa escolha diária, não quantas elas realmente mostram.
Nunca aparece em **Hoje**, numa notificação, num e-mail, num widget ou num
card de compartilhamento, e ninguém mais pode vê-la.

**O que você pode fazer com uma frase.** **Tem a ver comigo** a mantém,
marcada como sua. **Nem tanto** a deixa de lado: ela vai para *O que ficou de
lado* e não volta sozinha. **Desfazer** retira uma resposta, e **Trazer de
volta** devolve à página uma frase que você tinha deixado de lado. Guardamos
cada resposta que você dá, com o momento em que deu, para que a sua resposta
valha enquanto a conclusão a que ela responde estiver guardada.

**O que ele não é.** Não é um diagnóstico, um teste, uma pontuação sua nem um
julgamento. É uma avaliação automatizada de aspectos pessoais seus, então,
sob o **artigo 4º, 4), do RGPD**, é definição de perfil, e é assim que
chamamos. É mostrado a você e a mais ninguém. Não decide nada: não concede
nada a você, não retém nada, não põe preço em nada, não muda nada do que o
Tides oferece e não compara você com ninguém, então não é uma decisão
automatizada do **artigo 22 do RGPD**. Ninguém no Tides lê essas conclusões.
Não há tela de administração, relatório ou consulta que as exiba para
nenhuma conta; os únicos lugares onde elas aparecem são o seu app e a sua
exportação. As contagens no fim desta seção leem só que uma conclusão se
formou, que uma resposta foi dada ou que uma frase foi mostrada, e nunca o
que qualquer uma delas dizia.

**Por quê.** Para que o Tides possa dizer a você algo sobre os seus próprios
dias que um único dia não consegue mostrar, e para que seja você, e não o
Tides, quem decide se aquilo é verdade sobre você.

**Base legal.** **Artigo 6º, 1, a), do RGPD — consentimento**, junto com o
**artigo 9º, 2, a), do RGPD — consentimento explícito**, porque algumas
dessas frases podem dizer algo sobre a sua saúde. *"Os dias que tocam em como
o seu corpo se sente tendem a ser mais pesados"* é uma; e também é, lida ao
longo de semanas, uma frase dizendo que os seus dias ficaram mais pesados.
Por precaução, tratamos cada conclusão, as suas respostas e a nota de quais
frases foram mostradas a você como informação sobre a sua saúde (**Seção
2-bis**). O seu consentimento é dado nos termos desta seção, que os Termos de
Uso também descrevem, e passa a valer quando você liga o recurso, na
apresentação ou nos Ajustes. Registramos a última vez que você ligou, o
idioma em que o Tides estava e um rótulo do texto que foi mostrado a você
quando ligou; se você desligar, registramos a última vez que desligou.
Desligar revoga o seu consentimento (**artigo 7º, 3, do RGPD**). Nada mais
no Tides depende disso. Para quem está no Brasil, a base é o consentimento
nos termos do **art. 11, I, da LGPD**, que você pode revogar do mesmo jeito
(**art. 8º, § 5º**; **Seção 7.1**).

**A apresentação.** Quer você ligue o recurso, quer pule a apresentação,
registramos a data em que
o Tides mostrou a apresentação a você (`awarenessIntroShownAt`), para que ela
não seja mostrada de novo, nem neste celular nem em outro. Essa data é a
única coisa registrada quando você pula. A base dela é o **artigo 6º, 1, b),
do RGPD**: mostrar a apresentação uma vez, e só uma, é como o app é descrito
a você. Ela é guardada enquanto a sua conta existir e excluída com ela.

**Desligar.** **Ajustes → Seus dados → O que o Tides vai percebendo.** Ao
desligar, **tudo o que ele tinha percebido é apagado na hora**: cada
conclusão, a lista de registros em que cada uma se apoiava, cada resposta que
você deu, a nota de quais frases foram mostradas a você e quando, e a escolha
do dia para **Ecos**. Isso não pode ser desfeito. Se você ligar de novo mais
tarde, ele começa do zero a partir dos seus registros, e as conclusões voltam
a se formar devagar. Desligar não exclui os seus registros de humor, os seus
registros de memória (**Seção 3.7-bis**) nem as suas leituras. O que fica é o
registro da última vez que você ligou e desligou, e a data da apresentação,
descritos acima, até você excluir a sua conta.

**Onde fica armazenado.** No banco de dados Postgres da Railway, nas tabelas
`AwarenessHypothesis` (as conclusões), `AwarenessEvidence` (em quais
registros cada uma se apoia), `AwarenessClaim` (as suas respostas),
`AwarenessOpportunity` (qual frase foi mostrada a você em **Ecos**, em que
dia e se você respondeu) e `AwarenessState` (a escolha do dia para **Ecos**
e quando uma verificação periódica rodou pela última vez). O registro de
quando você ligou ou desligou, e a data da apresentação, são campos da sua
conta. A localização desse banco de dados, e a situação das transferências,
são as indicadas nas **Seções 6.2 e 11**. O app não guarda essas frases no
seu celular; ele as carrega quando as mostra.

**Por quanto tempo.**

- Uma conclusão que continua valendo: guardada enquanto valer.
- Uma conclusão que se fechou: excluída quando se passam 180 dias desde que
  se fechou, junto com a lista de registros em que se apoiava.
- Uma conclusão que você deixou de lado: guardada em *O que ficou de lado*
  até você trazê-la de volta, desligar o recurso ou excluir a sua conta. Ela
  não expira sozinha.
- As suas respostas: guardadas enquanto a conclusão a que respondem estiver
  guardada, e excluídas depois dela.
- A nota de qual frase foi mostrada a você em **Ecos**, e quando: excluída
  quando se passam 180 dias.
- A escolha do dia para **Ecos**: uma única entrada, substituída a cada dia.
- As duas exclusões de 180 dias acima rodam na próxima vez que o Tides
  atualiza ou carrega o que percebeu para você, o que acontece quando você
  salva um registro ou abre a página. Se você nunca voltar, elas esperam por
  esse momento, e tudo vai embora quando você exclui a sua conta.
- Tudo é apagado na hora quando você desliga o recurso, e quando você exclui
  a sua conta.
- Se você nos pedir para excluir um único registro (**Seção 8**), excluímos
  o registro. Ainda não temos como retirar um único registro, sozinho, das
  conclusões que se apoiam nele: uma conclusão pode manter o identificador
  interno desse registro e o dia dele — nunca as palavras nem o humor — na
  lista em que se apoia. Desligar *O que o Tides vai percebendo* retira tudo
  de uma vez.

**Na sua exportação.** O seu arquivo de exportação (**Seção 8**) contém
`awarenessHypotheses`, `awarenessClaims`, `awarenessOpportunities` e
`awarenessState` e, nos dados da sua conta, `awarenessConsent` (se o recurso
está ligado, quando você ligou e desligou, o idioma e o rótulo do texto) e
`awarenessIntroShownAt`. Cada conclusão aparece com os nossos nomes internos,
e não como a frase que você viu: o tipo, o tema ou a posição no dial, a
direção, o estado, a medida interna, quando se formou e se fechou, e os
registros ou dias em que se apoia. Se algo não estiver claro, escreva para
nós e explicamos.

**Contagens de todo o Tides.** Para ver se essas frases aparecem vezes
demais, e se o recurso vale a pena, contamos o seguinte na página descrita na
**Seção 3.15**. Cada contagem é um único número para todo o Tides junto,
nunca um por pessoa, e nenhuma aparece quando descreveria de uma a quatro
pessoas:

- **Quantas conclusões se formaram** num período. Lê só que uma conclusão
  foi criada, e quando.
- **Quantas respostas de cada tipo foram dadas**: *Tem a ver comigo*, *Nem
  tanto* e *Desfazer*. Lê qual das três você tocou, e quando, e nunca qual
  frase você respondeu.
- **Quantas frases foram mostradas em Ecos, e quantas delas foram
  respondidas.** Lê se cada frase mostrada foi respondida, e quando, e nunca
  qual frase era.

Essas três leem registros que tratamos como informação sobre a saúde, então
se apoiam no mesmo consentimento do resto desta seção. Desligar o recurso
apaga esses registros, e com eles a sua parte nas três contagens.

- **Quantas contas estão com o recurso ligado, já o desligaram ou nunca o
  ligaram.** Lê as datas da sua conta que registram quando você o ligou e o
  desligou. A base é o **artigo 6º, 1, f), do RGPD — o nosso legítimo
  interesse** em saber se um recurso é usado antes de continuar a
  construí-lo, ponderado com o seu: não mostra a ninguém nada sobre você e
  não deixa rastro na sua conta. Você pode se opor (**Seção 7**), e
  deixaremos a sua conta de fora.

Para esconder um número pequeno, cada contagem também calcula quantas
pessoas diferentes ela abrange; é o único uso que ela faz de quem é cada
registro. Nada é guardado por conta para fazer qualquer uma dessas
contagens, e nada é enviado do seu celular para elas.

**Se você está no Brasil**, a **Seção 7.1** explica como isso se sustenta
sob a LGPD, inclusive o seu direito, pelo art. 20 dela, de pedir uma
revisão.

### 3.8 Estado de autenticação

**O quê.** Um refresh token com hash, o momento em que a sessão foi criada,
o momento em que foi usada pela última vez, o momento em que expira e (se for
o caso) o momento em que foi revogada. A tabela também tem um espaço para uma
string de user-agent; o Tides nunca o preencheu.

**Por quê.** Para manter você conectado no aparelho de onde entrou, e para
permitir que você saia da conta (revogando o refresh token) pelos Ajustes. A
página descrita na **Seção 3.15** também lê um destes campos, com a base
indicada lá: o momento em que uma sessão foi usada pela última vez, para
contar quantas contas usaram o Tides no último dia, na última semana e no
último mês, para guardar esses totais de cada dia e para contar quantas
contas ativas há pouco usam um app que não informa a sua versão (**Seção
3.8-ter**).

**Duas coisas diferentes se chamam refresh token, e elas não são a mesma
coisa.** Este é o do próprio Tides: emitido pelo nosso servidor, guardado no
seu aparelho, armazenado aqui apenas como um hash de mão única, e útil para
nada além de manter você conectado ao Tides. O outro, descrito na **Seção
3.1**, é da Apple, e existe apenas para que excluir a sua conta também possa
encerrar a autorização do Tides na Apple. Nenhum dos dois consegue fazer o
trabalho do outro.

**Base legal.** Artigo 6º, 1, b), do RGPD — *execução de contrato*.

**Onde fica armazenado.** Banco de dados Postgres na Railway, na tabela
`Session`.

**Por quanto tempo.** Até você sair da conta, até a sessão expirar, ou até você
excluir a sua conta.

### 3.8-bis Os códigos que enviamos para confirmar um endereço ou redefinir uma senha

Esta seção trata de um registro pequeno e de vida curta que existe só se você
usar um endereço de e-mail e uma senha. É encanamento, mais do que algo sobre
você, e o descrevemos porque a **Seção 3** se propõe a nomear toda categoria de
dado pessoal que o Tides guarda, e uma categoria deixada de fora de uma lista
exaustiva é um defeito, não uma omissão.

**O quê.** Enquanto um código de seis dígitos está vivo, guardamos uma linha
com: o endereço para o qual ele foi enviado, para que ele serve (confirmar um
endereço, ou definir uma senha nova), **um hash de mão única com chave do
código, em vez do código em si**, quantas vezes ele foi tentado e o momento em
que ele deixa de funcionar. Quando o código está confirmando uma conta nova, a
linha guarda também o hash da senha que está esperando por essa confirmação —
não a senha. O código nós não guardamos. A mensagem nós não guardamos.

**Por quê.** Para que o número que você digita de volta possa ser verificado
contra o número que enviamos, e para que quem fique adivinhando acabe sem
tentativas.

**Base legal.** Artigo 6º, 1, b), do RGPD — *execução de contrato*. Provar que
você controla o endereço é como a conta que você pediu é criada, e como você
volta a entrar nela se perder a senha. Não há forma menos intrusiva de
estabelecer isso.

**Onde fica armazenado.** Banco de dados Postgres na Railway, na tabela
`EmailAuthToken`, ao lado de todo o resto da **Seção 3**.

**Por quanto tempo.** Quase nada, e preferimos enunciar a regra a um número que
possa envelhecer:

- **Um código que funciona é destruído no momento em que é usado.** O que
  sobrevive é uma data na sua conta dizendo que o endereço foi confirmado, ou
  que a senha foi trocada — não o código, e não um registro da tentativa.
- **Pedir um código novo destrói o anterior.** Só há um código vivo por
  endereço e finalidade de cada vez.
- **Um código que nunca é usado deixa de funcionar em questão de minutos**, e a
  linha que o contém é removida dentro de um dia a partir dali, por uma rotina
  que roda a cada hora.
- **Nada aqui sobrevive à sua conta.** Se o endereço virou uma conta, estas
  linhas são removidas com ela (**Seção 5**). Se nunca virou — você digitou um
  endereço e nunca o confirmou, ou alguém digitou o seu —, a linha vai pelo
  mesmo cronograma de qualquer forma, e nada do código nem da senha que estava
  esperando nele permanece.

### 3.8-ter Qual versão do app você usa

**O quê.** Cada requisição que o app faz ao nosso servidor leva duas
etiquetas curtas: em qual plataforma ele roda (`ios` ou `android`) e o número
da versão do app, por exemplo `1.2.0`. Desde a versão 1.13 desta política nós
as guardamos, na sua conta: uma linha para cada plataforma e versão do app que
a sua conta já usou, com a primeira e a última vez em que a vimos. Uma linha é
atualizada no máximo mais ou menos uma vez por hora. Nada mais da requisição é
guardado junto: nem o modelo do aparelho, nem a versão do sistema
operacional, nem nenhum identificador do seu celular, nem o endereço de IP.
Uma versão do app que não envia essas etiquetas não deixa nada para guardar.

**Por quê.** Para sabermos quando uma versão antiga do Tides deixou de ser
usada. As versões antigas continuam funcionando com o nosso servidor, e só
mudamos o servidor de formas que elas ainda consigam ler; este registro é o
que nos diz quais versões continuam em uso antes de tirarmos algo de que
alguma delas precisa. A página descrita na **Seção 3.15** mostra quantas
contas usaram cada versão por último e, na sua lista de contas, a última
versão que cada uma usou.

**Base legal.** **Artigo 6º, 1, f), do RGPD — o nosso legítimo interesse**
em não quebrar o Tides para quem não o atualizou, ponderado com o seu: o
registro são duas etiquetas e duas datas, não diz nada sobre o que você faz
no Tides, e ninguém além de nós o vê. Você pode se opor (**Seção 7**), e nós
o apagaremos e deixaremos de guardá-lo para a sua conta. Para quem está no
Brasil, a base é o legítimo interesse do **art. 7º, IX, da LGPD**, ponderado
nos termos do **art. 10**.

**Onde fica armazenado.** Banco de dados Postgres na Railway, na tabela
`ClientSighting` (**Seção 6.2**).

**Por quanto tempo.** Até você excluir a sua conta. É apagado junto com ela.

**Na sua exportação.** O seu arquivo de exportação (**Seção 8**) traz todas
as linhas, como `clientSightings`.

### 3.8-quater O registro de requisições do servidor

Cada requisição ao nosso servidor deixa um registro técnico: quando chegou, seu identificador, o método e o endereço web solicitado, o cabeçalho de versão que carrega, o servidor de destino, o endereço de rede e a porta de origem, e o status e o tempo da resposta. Os identificadores de registros privados que aparecem no endereço e os cursores de paginação são ocultados. O registro de requisições não inclui o corpo da requisição, o texto da sua entrada nem uma gravação de voz. Nós o usamos para diagnosticar falhas e manter o serviço seguro e funcionando. Ele fica na Railway (**Seção 6.2**). A Railway publica um prazo de retenção de logs de sete dias para o nosso plano Hobby, mas diz que mudar para um plano superior pode recuperar logs anteriores. Por isso, não prometemos a exclusão definitiva após sete dias; não verificamos o prazo de exclusão definitiva além desse período. Excluir sua conta não apaga, por si só, esses registros. A base é o **artigo 6(1)(f) do GDPR**, nosso interesse legítimo em operar e proteger o serviço; você pode se opor (**Seção 7**). Para pessoas no Brasil, a base é o **artigo 7, IX da LGPD**.

### 3.9 Preferências de notificação

**O quê.** As suas configurações de notificação. São elas: uma chave geral; uma
chave separada de liga/desliga para cada uma das quatro coisas sobre as quais o
Tides pode notificar você — uma nova fase da lua, a lua mudando de signo, algo
novo aparecendo nos Ecos e um lembrete diário; e **a hora do dia que você escolhe
para esse lembrete diário** (20:00, a menos que você mude). Ao lado disso, o app
guarda o pouco de controle interno de que precisa para respeitar os próprios
limites de frequência: quando uma notificação disparou pela última vez, quantas
já dispararam nesta semana, quando esse contador semanal foi zerado pela última
vez, os horários dos avisos de fase da lua que ele já programou e os identificadores das leituras sobre as quais ele já avisou você, para
que a mesma não seja anunciada duas vezes.

Destacamos a hora do lembrete especificamente porque ela é um tipo de
informação diferente de uma chave de liga/desliga: a hora que você escolhe é,
em geral, uma hora que você tem para si, e isso merece ser nomeado em vez de
enterrado na palavra "preferências".

**Por quê.** Para honrar o que você escolheu no convite às notificações da página de um dia recém-salvo e o que você muda nos Ajustes, para enviar o lembrete diário na hora que você pediu em vez de numa que escolhemos, e para manter o Tides dentro dos próprios limites. O que cada uma das quatro faz é descrito aqui a partir do que o app faz, não das palavras das telas que as ligam:

- **Novidades nos Ecos** dispara no seu celular, com o app aberto, quando a lista de itens que o Tides prepara para os Ecos contém algum sobre o qual o celular ainda não avisou você. Essa lista contém os padrões tirados das suas entradas (**Seção 3.2**) e, se a camada de astrologia está ligada, itens sobre o céu. *O que o Tides vai percebendo* (**Seção 3.7-ter**) é carregado à parte e nunca dispara um aviso. Um item tentativo que gira toda semana nunca é anunciado. O aviso nomeia os Ecos e não leva o texto do item: com a camada de astrologia ligada diz que há algo novo nos Ecos, e com ela desligada, que há um padrão novo a partir das suas entradas. Não é a leitura do dia que você recebe depois de salvar uma entrada, que aparece na tela e não envia notificação nenhuma.
- **Fase lunar** dispara na lua nova, nos quartos e na lua cheia, cerca de quatro vezes por mês, programada de antemão no seu celular.
- **Signo da lua** (oferecido só nos Ajustes) dispara quando a lua entra num signo novo, a cada dois ou três dias, aproximadamente.
- **Um momento para escrever**, o lembrete diário, chega na hora que você definir (20:00, a menos que você mude), seja ela qual for, porque essa é sua para escolher. O app o programa para os próximos dias. Ao planejá-los, deixa de fora um dia em que há um aviso de fase da lua ou de signo da lua programado e, para hoje, um dia em que já se sabe que outro aviso disparou ou em que a própria cópia da entrada de hoje mostra que você salvou. É uma checagem de planejamento feita no seu celular com o que ele sabe naquele momento, sem nos dizer nada; ela não se repete quando um aviso é entregue.

Os limites: Novidades nos Ecos e Fase lunar compartilham um único orçamento, **no máximo dois entre os dois numa semana corrida (contada a partir de segunda-feira), e nunca os dois no mesmo dia local**, tanto se o aviso é enviado na hora quanto se foi programado de antemão (o aviso de signo da lua e o lembrete diário não contam nesse orçamento); e nenhuma notificação de céu é enviada fora do intervalo entre 8:00 e 22:00. A linha sob cada controle no app diz com as próprias palavras o que o dispara e com que frequência; essas palavras podem ser reformuladas, e esta seção descreve o que o código faz. Até a versão 1.14 este parágrafo chamava o segundo aviso de "uma nova leitura pronta" e dizia "no máximo duas notificações de fase da lua ou de nova leitura por semana" sem dizer que as duas compartilham o limite.

**Se você desligar a camada de Astrologia (Seção 3.3), a notificação de
signo da lua para de disparar mesmo que o seu próprio controle continue
ligado**; ligar a camada de novo a retoma sem que você precise reativar o
controle. A sua preferência de signo da lua não muda por causa disso —
ela continua exatamente como você a deixou, no seu aparelho, como
descrito acima — só muda se o Tides age sobre ela.

**Base legal.** Artigo 6º, 1, a), do RGPD — *consentimento*. As notificações são oferecidas uma única vez, no fim da página do dia de um registro que você salva depois de abrir o Tides pela primeira vez, quando a leitura, ou o texto mostrado no lugar dela, já está ali. Se você sair dessa página antes, ou ela mostrar o card de apoio, a oferta espera por um registro posterior. Esse convite mostra três linhas: **Um momento para escrever**
(o lembrete diário, às 20:00), **Novidades nos Ecos** e **Fase lunar**. Cada
uma tem o seu próprio controle e a sua própria linha dizendo o que a dispara e
com que frequência. A linha de cada uma diz o que a dispara e com que frequência, com as palavras do app e de acordo com o trecho **Por quê** acima: a de *Novidades nos Ecos* nomeia os Ecos e o limite de dois avisos por semana que ela divide com a fase lunar; a de *Um momento para escrever* nomeia a hora e que é planejado no máximo uma vez por dia e deixado de fora quando o app sabe que você salvou o dia ou que outro aviso já disparou; a de *Fase lunar* nomeia lua nova, quartos e lua cheia, cerca de quatro vezes por mês, e o limite compartilhado. Só *um
momento para escrever* começa ligado, e só no próprio convite: a configuração
guardada de cada uma das quatro notificações fica desligada até você tocar em
**Salvar** com ao menos uma linha ligada e a permissão de notificação do próprio
aparelho ter sido concedida. O aviso de signo da lua não é oferecido no convite; ele existe nos Ajustes, onde fica desligado até você ligá-lo, e dispara a
cada dois ou três dias, aproximadamente, o mais frequente dos quatro. O que quer
que as linhas mostrem, nada dispara de fato se você não conceder também a
permissão de notificação do próprio aparelho: recuse-a, ou nunca a veja porque o
seu aparelho não exibe uma, e as quatro preferências são registradas como
desligadas, independentemente do estado em que você tenha deixado os controles na
tela. É esse o formato do consentimento: o estado dos controles é aquilo a que
você consente, o toque em **Salvar** é o ato afirmativo, e a permissão do sistema
operacional é o portão independente que precisa se abrir antes que uma única
notificação possa chegar até você. **Agora não** não liga nada e só anota que o convite já foi visto. O convite aparece uma única vez: o app lembra no celular que ele foi mostrado e não o mostra de novo, quer você escolha ou não. Ele só é oferecido a uma conta que não tinha terminado o primeiro acesso anterior quando abriu o Tides pela primeira vez com a versão do app publicada com esta política ou uma posterior, o que inclui toda conta nova, e só num celular em que nenhuma notificação está ligada e em que antes não se fez nenhuma escolha no convite; uma conta criada antes que terminou o primeiro acesso anterior não o vê. Nos Ajustes, cada um dos quatro controles traz a sua própria linha dizendo o mesmo. Você pode mudar
qualquer uma das quatro, individualmente, nos Ajustes, a qualquer momento, e a
mudança passa a valer de imediato. Até a versão 1.14 este parágrafo dizia que a
tela mostrava os quatro controles — o de signo da lua incluído — já ligados, cada
um com a sua própria linha; ela mostra três linhas, e uma delas começa ligada. Até a versão 1.15 este parágrafo descrevia uma etapa de Notificações no primeiro acesso com essas mesmas três linhas; essa etapa não existe mais, e a mesma escolha é oferecida na página do primeiro dia.

**Esse padrão vale apenas para contas novas.** Se a sua conta já existia antes
de esse padrão entrar em vigor, nada nas suas configurações de notificação
mudou por causa dele — um controle já desligado continuou desligado, um controle
já ligado continuou ligado, e um controle que você tinha desligado nos Ajustes
nunca foi religado. Não restabelecemos uma escolha que você fez só porque o padrão para contas novas mudou. Uma conta criada com uma versão anterior que não chegou a terminar o primeiro acesso anterior também está começando: o convite é oferecido a ela uma vez, nas mesmas condições. O convite não ativa nada até você salvar suas escolhas e o sistema operacional permitir as notificações.

**Onde fica armazenado.** **Apenas no seu aparelho.** Tudo o que está acima é
gravado no armazenamento seguro criptografado do próprio aparelho — o Keychain
no iPhone, o Android Keystore no Android, acessados por `expo-secure-store` — e
**nunca é enviado ao servidor do Tides**. Não há coluna de notificação na sua
conta, e não há registro de nada disso no nosso banco de dados. O Tides também
não tem token de push para o seu aparelho e não envia nada do nosso servidor
para o seu celular: cada notificação que você recebe é agendada com
antecedência pelo app e entregue pelo sistema operacional, no aparelho, a
partir de dados que nunca saíram dele. Isso significa que não conseguimos ver
se você tem notificações ligadas, quais, ou em que hora — e nenhum suboperador
da **Seção 6** consegue também.

**Por quanto tempo.** Até você mudá-las, ou até sair da conta no app ou excluir a sua conta pelo app, o que apaga as configurações e os avisos programados daquele celular. Como essas configurações nunca são enviadas a nós, não há nada do nosso lado para apagar, e um pedido a nós não alcança uma cópia em outro celular; lá ela é apagada saindo da conta ou excluindo a conta a partir daquela instalação. Desinstalar o Tides no Android normalmente as remove; no iPhone um valor do Keychain pode sobreviver a uma reinstalação, e é mais um motivo para sair da conta antes.

**O que o convite guarda no celular.** Três marcas de uma só palavra no mesmo armazenamento seguro, nenhuma enviada ao nosso servidor: que a sua conta podia receber o convite (escrita uma vez, e só quando o próprio registro da sua conta no servidor mostrava que você não tinha terminado o primeiro acesso anterior), que o convite foi mostrado e que se fez uma escolha nele. Sair da conta não as remove, então o convite não volta quando você entra de novo; desinstalar o Tides no Android normalmente as remove, e no iPhone elas podem sobreviver a uma reinstalação.

### 3.10 Relatórios de falha e medições de desempenho (Sentry)

A Sentry está configurada para receber duas coisas do Tides, não uma. Nós as
separamos aqui porque elas são disparadas de formas diferentes, e porque um
leitor que conhecesse apenas a primeira se surpreenderia com a segunda.

**O quê — relatórios de falha e de erro.** Quando o app quebra ou lança um erro
não tratado, a Sentry recebe um stack trace, o modelo do aparelho, a versão do
sistema operacional, a versão do app e uma *trilha de rastros* (*breadcrumb
trail*): um registro curto do que o app fez nos momentos anteriores à falha. Um
pequeno número de falhas tratadas é reportado da mesma forma, marcado com a
operação que falhou (por exemplo, `widget-sync`), para que fiquemos sabendo de
quebras que não derrubam o app.

**O que uma trilha de rastros contém — a parte que vale ler com atenção.**
Preferimos ser exatos a ser tranquilizadores, então: a trilha é feita das
requisições de rede que o app enviou e das mensagens de diagnóstico que ele
registrou para si mesmo. Um rastro de rede registra o método, a URL e o status
da resposta de uma chamada ao servidor do Tides — **não o conteúdo dela**. A
maior parte dessas URLs são caminhos fixos que revelam apenas o que você estava
fazendo (`/api/mood-entries/today`, `/api/insights/current`, `/api/me`). Algumas
carregam mais que um caminho: editar um registro que você já tinha salvado usa
uma URL contendo **o identificador daquele registro no banco de dados**, e
paginar para trás na tela Diário usa uma URL contendo o identificador do
registro a partir do qual a página começa. Uma requisição para alterar um sonho
já salvo também pode conter o identificador do sonho na URL (**Seção 3.2-ter**).
Esses identificadores são sequências aleatórias que não significam nada fora do
nosso banco; eles identificam *um registro salvo*, não você, e não viajam junto
com o identificador da sua conta. Quando o app percorre os seus sonhos ou os dias que compartilham um rótulo, ele envia um cursor de paginação na URL; o relator de falhas e os nossos registros de requisições apagam o valor de todo parâmetro `cursor`, de modo que esse cursor não é enviado à Sentry nem gravado nos registros.
Buscar o registro de hoje também carrega os horários de início e de fim do seu
dia local, dos quais o seu fuso horário aproximado pode ser deduzido. Carregar
ou responder a *O que o Tides foi percebendo* (**Seção 3.7-ter**) carrega a
sua data local na URL do mesmo jeito, nunca uma frase nem uma resposta. Os
rastros de diagnóstico são as nossas próprias mensagens curtas sobre operações internas
(por exemplo, que uma alteração enfileirada foi descartada) e não carregam
conteúdo do diário. **Corpos de requisição e de resposta nunca são anexados**,
então as palavras que você escreveu não viajam por esse caminho.

**O quê — medição de desempenho.** O app está configurado com
`tracesSampleRate: 0.2`. Isso liga o rastreamento de desempenho da Sentry e lhe
diz para guardar aproximadamente **uma medição em cada cinco**. Um rastreamento
desse tipo mede quanto tempo as operações levam — quanto tempo uma requisição ao
servidor do Tides levou para voltar, quanto tempo o app levou para iniciar — e,
como um rastro, a medição de uma chamada de rede carrega a URL dessa chamada e
nenhum corpo.

Duas ressalvas, porque uma configuração estar ligada não é a mesma coisa que
dados fluindo. A taxa de amostragem deliberadamente não é repassada às camadas
iOS e Android da biblioteca da Sentry, então nenhuma medição de tempo de tela é
coletada pelo lado do sistema operacional. E, do jeito que o Tides está
construído hoje, nenhuma das instrumentações que *iniciariam* uma medição
dessas está registrada: não há rastreamento de navegação entre telas, não há
rastreamento de toques, e o app não inicia medições próprias. A configuração
está, portanto, ativa, mas em grande parte ociosa. Ainda assim a descrevemos
aqui, nos termos acima, porque a configuração está ligada, porque o rótulo de
privacidade da App Store declara dados de desempenho com base nela, e porque
preferimos divulgar uma capacidade que mal usamos a deixar você descobri-la por
conta própria.

**O que nunca é anexado a nada disso.** Nós **não** anexamos o seu
identificador de usuário, o seu e-mail, o seu nome ou qualquer campo da sua
conta. A configuração da Sentry em `apps/mobile/index.ts` não chama
`Sentry.setUser`, e fixa **`sendDefaultPii: false`** explicitamente, em vez de
confiar em que esse seja o padrão da biblioteca — o que instrui a Sentry a nunca
anexar o seu endereço de IP, os seus cookies ou os corpos das suas requisições
a evento nenhum, seja de falha ou de tempo. Isso está fixado no código
justamente para que uma atualização futura da biblioteca não possa ligá-lo em
silêncio. As palavras do que você escreve, o conteúdo dos seus registros de
humor e dos seus sonhos, os seus dados de nascimento e a sua localização nunca
são enviados à Sentry.

**Por quê.** Para as falhas: para que, quando algo quebra para uma pessoa,
possamos consertar para todo mundo antes que quebre para a próxima. Para os
tempos: para que possamos perceber quando o app ficou lento, e onde. Nenhuma
outra coisa mede como o app se comporta no seu celular: não há nenhuma
biblioteca de análise nele (**Seção 3.12**). As contagens da **Seção 3.15**
são feitas no nosso servidor, a partir dos registros que ele já guarda e da
versão que o seu app já informa em cada requisição (**Seção 3.8-ter**).

**Base legal.** Artigo 6º, 1, f), do RGPD — *legítimo interesse*, para os dois
tipos, sobre o mesmo teste de ponderação. Temos um interesse legítimo em manter
o app funcionando e utilizável; rastros de falha e medições de tempo são o
mínimo necessário para diagnosticar esses dois modos de falha; não vinculamos
identidade a nenhum dos dois; a amostragem descarta quatro medições em cada
cinco antes que saiam do seu celular; e, embora rastros e URLs de medição possam
conter o identificador de um registro, eles nunca contêm o conteúdo de um
registro. Contra isso, a intromissão na sua privacidade é pequena e não alcança
nada do que você escreveu. Consideramos que o equilíbrio favorece o tratamento.
Você tem direito de oposição nos termos da **Seção 7**. O app não inclui um
controle interno para nenhum dos dois; para se opor, escreva para
`hello@example.com` e excluiremos o seu aparelho do relato de falhas e da
medição de desempenho.

**Uma nota sobre como a Apple classifica isso.** No rótulo de privacidade da
App Store, o Tides declara dados de falha e dados de desempenho com as
finalidades *App Functionality* e *Analytics*, ambas marcadas como não
vinculadas à sua identidade e não usadas para rastreamento. *Analytics* é o
nome que a própria Apple dá a essa categoria e é a opção correta a marcar. Isso
não significa que haja uma biblioteca de análise no Tides (**Seção 3.12**); o
rótulo usa a mesma palavra para as contagens da **Seção 3.15**.

**Onde fica armazenado.** Sentry, região da UE (`o*.ingest.de.sentry.io`,
Frankfurt). Suboperador nomeado na **Seção 6**.

**Por quanto tempo.** A retenção padrão da Sentry (atualmente 90 dias para o
plano gratuito em que estamos).

### 3.11 Dados de assinatura e cobrança (Tides+)

**Versão atual:** O Tides+ está desativado. O app para iPhone não tem compra nem tela de pagamento; a profundidade astrológica do Android descrita abaixo não aparece no iPhone. O texto a seguir descreve a gestão inativa da assinatura e eventuais compras anteriores.


**O Tides+ está desativado no momento, então nada nesta seção está sendo
coletado de ninguém: não há compra a fazer nem assinatura a registrar.** A
**Seção 3.11-bis** descreve esse estado e as duas coisas que ele muda a
respeito dos seus dados. Esta seção descreve o Tides+ como ele funciona quando
está ativado, e volta a valer, sem alteração, quando ele estiver.

**O quê.** O Tides oferece uma assinatura paga opcional, o **Tides+**, vendida
como assinatura mensal ou anual de renovação automática pela **App Store** no
iPhone e pelo **Google Play** no Android. Em cada plataforma, a loja, e não o
Tides, é o merchant of record: a Apple vende a você no iPhone, o Google vende a
você no Android, e nós somos pagos por eles depois.
(Separadamente, quando o Tides+ está ativado, toda conta nova ganha de nós
catorze dias gratuitos dele na criação da conta. Esse período gratuito não é
uma compra — sem loja, sem forma de pagamento, sem dado de cobrança de espécie
alguma — e está descrito nos **Termos de Uso**, **Seção 3-bis.4**. **Enquanto
o Tides+ estiver desativado (Seção 3.11-bis), essa concessão não é feita, e
uma conta nova não carrega data de teste nenhuma**, porque não há nada para um
teste abrir: a profundidade está lá desde o começo.) Se você assinar,
tratamos:

- O seu **status de direito de acesso** — um único indicador na sua conta
  registrando se o Tides+ está ativo no momento.
- Um **livro-razão de eventos de assinatura** — um registro por evento de
  assinatura sobre o qual a RevenueCat (**Seção 6.6**) notifica o nosso
  servidor. Cada registro armazena: o tipo do evento (compra, renovação,
  cancelamento, problema de cobrança, expiração), o identificador do produto
  (qual plano), **de qual loja veio a compra** (App Store ou Google Play), o
  tipo de período que a loja informa (o Tides+ é vendido sem teste da loja,
  então esse é um período pago), a data de expiração do período atual e o
  momento em que recebemos o evento. Os registros são vinculados à sua conta.
- Um **livro-razão de prévias**. Se você usa o Tides no nível gratuito, o app
  ocasionalmente mostra uma prévia única ("glimpse") de uma superfície do
  Tides+. Registramos qual superfície foi mostrada em prévia e quando,
  vinculado à sua conta, unicamente para que o app não mostre prévias a você
  com frequência demais. Nada mais — nem toques, nem visualizações de tela, nem
  comportamento de leitura — é registrado. Enquanto o Tides+ estiver
  desativado (**Seção 3.11-bis**), não há nível gratuito para o qual mostrar
  prévias, então nenhuma prévia é mostrada e nenhum registro desses é escrito
  para ninguém.

**O que nunca vemos.** O seu cartão de pagamento ou os seus dados bancários. O
pagamento é recolhido inteiramente pela loja em que você comprou — Apple no
iPhone, Google no Android. Nem o Tides nem a RevenueCat recebem o número do seu
cartão.

**Por quê.** Para saber se devemos liberar o Tides+ na sua conta, para manter o
seu acesso correto entre aparelhos e reinstalações, e para conseguir
reconstruir o que aconteceu se você contestar uma cobrança ou se o estado da
sua assinatura parecer errado.

**Base legal.** Artigo 6º, 1, b), do RGPD — *execução de contrato* (a assinatura
é o contrato). O livro-razão de eventos de assinatura apoia-se adicionalmente
no artigo 6º, 1, f) — *legítimo interesse* em resolver disputas de cobrança e
prevenir fraude de direito de acesso; o teste de ponderação favorece o
tratamento porque o livro-razão não contém conteúdo do diário e registra apenas
eventos que você iniciou pela loja.

**Onde fica armazenado.** Banco de dados Postgres na Railway (tabela
`SubscriptionAudit`, o indicador `isPremium` na tabela `User` e a tabela
`GlimpseEvent`). A validação da compra acontece na RevenueCat — veja a **Seção
6.6**.

**Por quanto tempo.** Até você excluir a sua conta; os três registros acima são
excluídos junto com a conta. A loja em que você comprou — Apple ou Google —
mantém o registro próprio das suas compras sob as políticas dela, que não
controlamos; a retenção da RevenueCat está descrita na política de privacidade
dela (**Seção 6.6**).

### 3.11-bis Enquanto o Tides+ estiver desativado

**Em linguagem simples.** O Tides+ está desativado. Não foi removido — foi
desativado. Toda conta pode usar gratuitamente todos os recursos disponíveis na sua plataforma, e não há nada para comprar. A profundidade astrológica do Android não aparece no iPhone. Quando esta política descreve tratamento *numa conta Tides+*, o direito de acesso está aberto enquanto o Tides+ está desativado, mas a disponibilidade de cada plataforma e a escolha sobre IA ainda determinam o que ocorre.

**O que isso muda a respeito dos seus dados, que não é nada pouco.** Duas
coisas que antes só aconteciam numa conta Tides+ agora acontecem em toda conta
em que o controle **Leituras com IA** esteja ligado:

- o registro curto que guardamos do que cada uma das suas entradas tratava — o
  que ele contém, e os três jeitos de interrompê-lo ou de removê-lo, estão na
  **Seção 3.7-bis**; e
- o resumo montado a partir desse registro, que era enviado à OpenAI junto
  com a sua leitura do dia até a versão 1.10 e não é mais. O que vai agora ao
  lado da sua leitura está descrito na **Seção 6.4**, e uma frase disso ainda
  pode ser lida desse registro.

Nada mudou quanto ao *que* cada uma dessas duas coisas é, nem quanto a *quem*
a recebe. O que mudou foi com quem elas acontecem. Se você preferir que não
aconteçam com você, o controle **Leituras com IA**, nos **Ajustes**, em
**Seus dados**, interrompe as duas daqui para a frente, junto com todo o resto
descrito na **Seção 6.4**.

**O que isso não muda.** Nenhum campo novo é pedido a você. Nenhuma empresa
nova recebe nada, em nenhum país novo. Nada é cobrado, e não existe dado de
pagamento algum para cobrar. Nada mudou quanto às suas entradas, aos seus
dados de nascimento, à sua localização ou às suas notificações. E ter a
profundidade do Tides+ não é a mesma coisa que ter os dados de nascimento a
partir dos quais parte dessa profundidade é calculada: somente no Android, o horóscopo semanal e a
história natal continuam sendo escritos a partir do seu mapa, então só existem
se você tiver nos dado uma data e um lugar de nascimento e tiver deixado o
controle de **Astrologia** ligado (**Seção 3.3**). Uma conta sem isso não
recebe horóscopo semanal nenhum, e não preparamos um para ela.

**Nenhum dia gratuito é concedido enquanto isso durar.** Toda conta nova
ganhava catorze dias gratuitos de Tides+ no cadastro. Enquanto o Tides+
estiver desativado, essa concessão não é feita, e uma conta nova não carrega
data de teste nenhuma — não há nada para um teste abrir, porque a
profundidade está lá desde o começo. A **Seção 3.11** e os **Termos de Uso**,
**Seção 3-bis.4**, descrevem a concessão como ela funciona quando o Tides+
está ativado.

**Quando isso começou.** Em 6 de setembro de 2026, no nosso servidor. Esta
seção foi publicada em 7 de setembro de 2026, um dia depois. A **Seção 12**
diz o que achamos dessa ordem, nos termos que este documento usa para os
próprios erros.

**Quando isso acaba.** Não sabemos. Acaba quando o Tides deixar de ser
pequeno e, quando acabar, mudaremos esta seção, e as seções para as quais ela
aponta, **antes** que qualquer coisa mude — com um novo número de versão e o
aviso descrito na **Seção 12**.

### 3.12 O que não coletamos

Esta lista faz parte da política. Se acrescentarmos algo a ela, atualizaremos a
política e a data de **última atualização** no topo.

- **Nenhum SDK de análise de produto.** Sem Mixpanel, sem Amplitude, sem
  PostHog, sem Segment, sem Firebase Analytics, sem Google Analytics, sem
  Adjust, sem Bugsnag. Não integramos nenhuma biblioteca de análise de produto
  em nenhuma das duas plataformas; o que o relator de falhas envia está na
  **Seção 3.10**. **Nós contamos, sim, como o Tides é usado**, no nosso
  servidor, a partir dos registros que ele já guarda: cadastros e até onde
  chegam as contas novas, se as pessoas voltam semana após semana, registros
  de humor, palavras de humor, quais funções estão ligadas, quanto custa a IA
  e quais versões do app estão em uso, numa página que só o Tiago vê, junto
  com uma lista de contas que mostra a atividade de cada uma. A **Seção
  3.15** explica o que ela conta, o que ela esconde quando os números são
  pequenos e o que ela nunca lê. Até a versão 1.13, este parágrafo dizia que
  não medimos retenção nem uso de recursos e que não construímos funis nem
  coortes. Essa página conta retornos e coortes semanais desde junho de 2026,
  e funções ligadas e primeiros registros desde setembro de 2026; a **Seção
  12** diz isso. O Play Console nos mostra contagens agregadas de instalação,
  o App Store Connect nos mostra o mesmo no iPhone, e a RevenueCat nos mostra
  contagens agregadas de assinatura (quantas assinaturas estão ativas);
  nenhum dos três nos diz o que qualquer pessoa faz dentro do app.

  **A palavra *Analytics* no rótulo da App Store, dita com todas as letras.**
  O rótulo de privacidade da App Store tem uma finalidade que a Apple chama
  de *Analytics*, e nós a marcamos para duas coisas: os relatórios de falha e
  as medições de desempenho da **Seção 3.10** e as contagens da **Seção
  3.15**. Se você ler o rótulo, verá a palavra ao lado do Tides. Ela se
  refere a essas duas coisas e a nada mais: não a uma biblioteca de análise,
  não a rastreamento e não a publicidade.
- **Nenhum dado de cartão de pagamento.** A App Store ou o Google Play processa
  o pagamento do Tides+. Nunca recebemos nem armazenamos o número do seu
  cartão, a sua conta bancária ou o seu endereço de cobrança.
- **Nenhum identificador de publicidade, e nenhum rastreamento.** No Android
  não lemos o Advertising ID e não solicitamos a permissão `AD_ID`. No iPhone
  não solicitamos o IDFA, e **o Tides nunca mostra a você o aviso do App
  Tracking Transparency** — o app declara `NSPrivacyTracking: false` com uma
  lista vazia de domínios de rastreamento, e não há dentro dele nenhuma
  biblioteca de rastreamento em nome da qual perguntar. O Tides não tem
  parceiros de publicidade em nenhuma das duas plataformas, e nada no Tides
  segue você para outro app ou site.
- **Nenhuma localização em segundo plano.** Veja a **Seção 3.4**.
- **Nenhum dado biométrico.** O próprio Tides não usa nada de biometria: não há
  bloqueio por impressão digital ou por rosto no app, não há trava biométrica
  no seu diário, e nenhuma informação biométrica de espécie alguma chega até
  nós ou é armazenada por nós.

  **O Sign in with Apple é frequentemente concluído com Face ID ou Touch ID, e
  isso merece uma frase exata em vez de uma frase tranquilizadora.** Quando
  acontece, acontece **inteiramente no seu celular**, entre você e o iOS,
  contra o sistema da própria Apple — a Apple afirma que o modelo biométrico
  nunca sai do hardware seguro do seu aparelho. Nada de biométrico é enviado
  aos servidores da Apple por essa verificação, e nada de biométrico é enviado
  ao Tides. O que chega ao Tides é apenas o *resultado*: um token assinado
  dizendo que uma conta Apple autorizou este login. Nós não pedimos a etapa
  biométrica nem conseguimos saber se ela aconteceu; você poderia igualmente
  ter digitado a senha do seu Apple ID. No Android você pode entrar com o Google ou com e-mail e senha; no iPhone também pode usar o Sign in with Apple (**Seção 3.1**). Nenhuma dessas formas de entrar entrega dados biométricos ao Tides.

  O Tides não invoca Face ID por conta própria nem coleta biometria. A build de iPhone desativa o aviso de Face ID da biblioteca de armazenamento seguro.
- **Nenhum acesso a contatos, agenda, fotos ou câmera.** O Tides não os solicita nem lê. **O microfone é usado só se você decidir falar uma entrada** (**Seção 3.2-quinquies**): o Tides não o solicita em nenhum outro momento e não grava em segundo plano. Até a versão 1.16 este item dizia que o Tides não solicita nem lê o microfone; a **Seção 12** explica por que isso mudou. O iPhone pode pedir localização em primeiro plano e, apenas no iOS 18 ou posterior se você ligar a opção separada do Saúde, permissão para gravar um registro de Estado de espírito. Não pede permissão de leitura do Saúde (Seção 3.2-quater). O Android pode pedir localização precisa ou aproximada em primeiro plano, notificações e as permissões comuns para widgets e lembretes. Não pede localização em segundo plano.
- **Nenhum dado de grafo social.** O Tides não tem lista de amigos, não tem
  "seguir" e não tem perfis públicos. No app Android, a única coisa que você pode enviar para
  fora, a outra pessoa, a partir do Tides é o card do horóscopo semanal descrito
  na **Seção 3.13**, e apenas se você escolher tocar em compartilhar — ele não
  carrega nada da sua própria escrita, e nada sobre esse compartilhamento chega
  a nós. Fora dessa única ação iniciada por você, nada sai da sua conta sem que
  você peça. Os nomes de outras pessoas de quem você escreve permanecem no texto do seu
  próprio diário e nos rótulos, nos fios, nas leituras e nas respostas que as
  **Seções 3.2 e 3.7-quater** descrevem; pertencem à sua conta e nunca são
  cruzados com outra conta nem com ninguém fora do Tides.
- **Nenhuma venda de dados nem publicidade comportamental entre contextos.** Não
  vendemos, alugamos nem compartilhamos os seus dados pessoais com terceiros
  para as finalidades comerciais próprias deles. Os suboperadores da **Seção 6**
  tratam os seus dados apenas por nossa conta e apenas para as finalidades
  nomeadas.
- **Nenhuma decisão automatizada com efeitos jurídicos ou significativos sobre
  você (artigo 22 do RGPD).** O Tides mostra a você leituras com tempero
  astrológico e, se você ligar, frases sobre como os seus dias mudam
  (**Seção 3.7-ter**), rótulos em cada dia (**Seção 3.7-quater**) e uma resposta a
  uma resposta; ele não decide nada *sobre* você, não atribui
  pontuação a você, não concede nem nega nada com base em nenhuma delas, e
  não altera o estado da sua conta sem a sua participação.

### 3.13 Compartilhar o card do seu horóscopo semanal
**Somente Android.** O app para iPhone não tem card de horóscopo nem ação de compartilhar astrologia.


**O quê.** Se você tem um horóscopo semanal e está olhando para ele no app, o
Tides permite gerar uma imagem compartilhável — um card com uma ilustração do céu noturno escolhida de acordo com a semana (a mesma para todo mundo naquela semana, nunca tirada do seu próprio mapa; um fundo estrelado se não for possível mostrar a ilustração incluída no app), o intervalo de datas da semana, o título do horóscopo e as linhas de abertura dele, uma linha lembrando que é para reflexão, não uma previsão nem um conselho, e o nome e o endereço web do Tides. A ilustração é uma das quatro ilustrações fixas que o app leva dentro, escolhida de acordo com a semana; não é a ilustração semanal da **Seção 3.6-bis**, que o card nunca usa, e para fazer o card não se baixa nada. **O card não carrega nome, nem dados de nascimento, nem cidade
ou localização, nem humor, nem descritor, nem uma palavra escrita por você.**
Ele é montado apenas a partir do texto do horóscopo já armazenado na sua conta e
já visível para você no app (**Seção 3.7**).

**Como ele é feito, e para onde vai.** O card é desenhado inteiramente no seu
aparelho. Nada é enviado para montá-lo: não há ida e volta ao servidor para
renderizá-lo, não há cópia hospedada, não há link e não há link encurtado. Uma
vez que a imagem existe no seu aparelho, ela é entregue à tela de
compartilhamento do próprio aparelho — a mesma tela do sistema que qualquer app
usa para compartilhar uma foto ou um arquivo — e, a partir daí, para onde ela
vai é inteiramente com você. **Não vemos, não registramos e não guardamos que
você compartilhou, com quem compartilhou ou onde a imagem foi parar.** O Tides
não tem telemetria de botão de compartilhar: não conseguimos saber se a tela de
compartilhamento foi aberta, fechada sem compartilhar, ou concluída.

**Base legal.** Artigo 6º, 1, b), do RGPD — *execução de contrato* — para gerar
a imagem, na mesma base em que armazenamos a própria leitura (**Seção 3.7**).
Nenhuma base legal nova e nenhum suboperador novo são acionados por esse
recurso; ele não muda nada quanto ao que é enviado à OpenAI (**Seção 6.4**) ou
armazenado no nosso servidor.

**Onde termina a responsabilidade do Tides.** Ela termina na tela de
compartilhamento. Compor o card, no seu aparelho, a partir do seu próprio
horóscopo, é algo que nós fazemos. Escolher enviar esse card a uma pessoa, a um
grupo de conversa ou a uma publicação pública é algo que você faz — o Tides não
tem voz em quem você escolhe, nenhuma visibilidade sobre isso, e nenhuma forma
de retirar a imagem depois que ela deixou o seu aparelho. Se você publicar o
card em algum lugar público, o que acontecer com ele por lá é entre você e o
lugar onde você publicou.

**Onde fica armazenado.** O arquivo de imagem vive brevemente numa pasta
temporária do seu aparelho enquanto a tela de compartilhamento está aberta. O Tides
não o apaga no instante em que o compartilhamento termina: ele pode ficar no
cache do aparelho até o próximo card ser feito ou o sistema limpar o cache, e é
removido se compartilhar não estiver disponível ou falhar. Nenhuma cópia é
mantida no nosso servidor.

**Por quanto tempo.** O Tides não envia nem guarda a imagem em lugar nenhum além desse
cache do aparelho, como dito acima. O horóscopo do qual ela é
desenhada é retido exatamente como descrito na **Seção 3.7** e na **Seção 5**.

---

### 3.14 Ensaios na sua tela Você

**Esta seção só se aplica a uma versão do Tides que mostre ensaios na sua tela
Você.** Se a sua não mostra, nada do que está descrito aqui acontece com você.

**O que são.** Ensaios curtos, escritos por nós e não gerados para você: cada
um é o mesmo texto para todas as pessoas a quem é oferecido, e nenhuma IA o
escreve ou o muda para você. A sua tela **Você** oferece um de cada vez e
mostra os que você decidiu guardar.

**Como o ensaio oferecido a você é escolhido: no seu celular, a partir dos seus
próprios registros.** O app faz a escolha no seu celular. Ele usa a mesma
leitura dos seus registros de humor recentes que desenha a sua tela **Você**
(**Seção 3.2**): se, nos seus últimos trinta registros, uma das cinco palavras
de humor se destaca com clareza. Ele lê só essas palavras de humor — não o que
você escreveu, nem os seus sonhos, nem as suas respostas às perguntas opcionais
(**Seção 3.2-bis**). Ele também pode levar em conta se os dias estão ficando
mais longos ou mais curtos onde você está, algo que o app calcula a partir da
latitude da sua localização. Com menos de cinco registros, ou sem nenhuma
palavra que se destaque, ele oferece um ensaio pensado para qualquer pessoa. A
escolha se mantém por uma semana, para que o ensaio não mude cada vez que você
olha.

O nosso servidor não faz essa escolha e não fica sabendo dela. Ele envia a
todos os celulares a mesma lista de ensaios e não sabe qual é a leitura, qual
ensaio o seu celular ofereceu nem por quê. Nada sobre a escolha é guardado, nem
no nosso servidor nem no seu celular. O app nunca diz por que um ensaio foi
oferecido e nunca nomeia como você tem se sentido.

Sob o **artigo 4º, 4), do RGPD**, isso é definição de perfil — a mesma leitura
do desenho da sua tela **Você**, usada para uma segunda coisa — e é assim que
chamamos, como fazemos com o desenho. Acontecer no seu celular não muda o que
é: fomos nós que escrevemos o código que faz a escolha, então respondemos por
ela. Como o desenho, ela é feita para você e não é mostrada a mais ninguém.
Não é uma decisão no sentido do **artigo 22 do RGPD**: ela escolhe qual de
poucos ensaios você vê nesta semana, e nada mais no Tides depende disso. Não
concede nada a você, não põe preço em nada e não classifica você em relação a
ninguém. Enquanto o cartão de apoio descrito na **Seção 6.4-bis** estiver
aparecendo, nenhum ensaio é oferecido no lugar dele.

**O que guardamos, e só se você fizer algo.** Nada é guardado só porque um
ensaio foi oferecido a você. Se você tocar em **Guardar**, guardamos qual
ensaio e quando. Se tocar em **Não é para mim**, guardamos qual ensaio e
quando, para não oferecê-lo de novo. Se tocar em **Deixar de guardar** em um
ensaio que você guardou em outra semana, guardamos quando fez isso, para que
ele não volte logo como o ensaio desta semana. O nosso banco de dados também
anota, em cada uma dessas escolhas, quando ela foi gravada e quando foi
alterada pela última vez. Só isso: não registramos que um ensaio foi oferecido,
aberto ou lido, nem até onde ou por quanto tempo você leu, e nada no app marca
um ensaio como lido.

**O que essas escolhas podem dizer sobre você.** Cada ensaio é escrito em torno
de um tema, e alguns em torno de um estado de humor. Como o ensaio oferecido a
você é escolhido a partir dos seus registros, o fato de você ter guardado ou
recusado um pode dar uma pista de para onde os seus registros pendiam naquele
momento. Nós não lemos isso assim. Usamos essas escolhas só para mostrar os
ensaios que você guarda e para deixar de oferecer os que você recusou, e,
junto com as de todo mundo, para contar quantos ensaios foram guardados,
recusados e deixados de guardar em todo o Tides num período (**Seção 3.15**).
Essa contagem lê quando você decidiu e nunca qual ensaio. Elas não
são enviadas à OpenAI nem a nenhum outro provedor de IA, e não entram na sua
leitura do dia, no registro de memória (**Seção 3.7-bis**), nos seus padrões
nem na sua carta semanal. Nunca aparecem em um cartão para compartilhar nem
em um widget da tela inicial. Elas não acrescentam nada que já não tivéssemos:
os registros sobre os quais poderiam dar uma pista já estão na sua conta
(**Seção 3.2**).

**Por quê.** Para que o que você guarda continue guardado e o que você recusa
não volte, em qualquer celular em que você entrar e depois de reinstalar o app.

**Base legal.** Artigo 6º, 1, b), do RGPD — *execução de contrato*. Oferecer um
ensaio que combine com as suas últimas semanas, e respeitar o que você decidir
sobre ele, é o que esse recurso é.

**Onde fica.** No banco de dados Postgres da Railway, nos Estados Unidos (`us-west2`, Califórnia), na tabela `EssayState`. **Também há cópias no seu celular**,
criptografadas do mesmo jeito que as cópias das suas entradas (**Seção 3.2**):
os próprios ensaios e o que você decidiu guardar ou recusar, para que a sua
tela **Você** abra sem esperar pela rede. Elas são apagadas quando você sai da
conta ou exclui a conta pelo app, e desinstalar o Tides as remove.

**Por quanto tempo.** Um ensaio guardado continua assim até você deixar de guardá-lo. Uma recusa dura até você excluir a conta, a menos que a desfaça. Se você deixar de guardar um ensaio e pedir que ele não seja oferecido de novo naquela semana, guardamos esse momento por oito dias; ele é apagado na próxima vez que o app pedir suas escolhas sobre ensaios depois desse prazo. Quando a anotação não tiver data de guarda, recusa nem retirada, ela será excluída. **Excluir conta** apaga tudo: do banco de dados ativo na hora. Você também pode nos pedir em
`hello@example.com` que apaguemos qualquer uma dessas escolhas sem
encerrar a sua conta; se apagarmos uma recusa, aquele ensaio poderá ser
oferecido a você de novo.

**Na sua exportação.** O seu arquivo de exportação (**Seção 8**) contém todas
as escolhas sobre ensaios que guardamos sobre você: qual ensaio e quando você o
guardou, recusou ou deixou de guardar.

### 3.15 A página em que contamos como o Tides é usado

**O que é.** Uma página web privada que só o Tiago Oliver Pinheiro Oliveira
usa. Ela só abre com uma conta Google que esteja numa lista guardada nas
configurações do nosso servidor, e entrar nela não cria nenhuma conta do
Tides. Ela lê os registros que o Tides já guarda para as finalidades descritas
no resto da **Seção 3** e calcula totais a partir deles cada vez que é
aberta. Três coisas são guardadas para ela: qual versão do app o seu celular
usa (**Seção 3.8-ter**) e duas tabelas de totais diários, uma de chamadas à IA
e outra de contas ativas, que não contêm nenhuma conta e não dizem nada sobre
ninguém. As contas que estão na lista da própria página ficam fora dela, menos
nos totais diários de chamadas à IA, que não registram nenhuma conta e por
isso não têm como deixar uma de fora. Ela existe, numa forma menor, desde
junho de 2026, e até a versão 1.13 esta política não a descrevia (**Seção
12**).

**O que ela conta, sempre para todo o Tides junto e nunca por pessoa.**

- **Contas.** Quantas são criadas a cada dia e a cada semana; com qual das
  três formas de entrar cada uma entra (Apple, Google, ou um endereço de
  e-mail e uma senha); o idioma e o estilo de leitura de cada uma; até onde
  as contas novas chegam nas duas primeiras semanas (terminar o primeiro
  acesso, fazer um primeiro registro, quantos registros e em quantos dias) e
  quanto tempo levou o primeiro registro; e, das contas criadas em cada
  semana, quantas voltaram em cada uma das semanas seguintes, e no segundo,
  no sétimo e no trigésimo dia.
- **Atividade.** Quantas contas usaram o Tides, e quantas fizeram um
  registro, no último dia, na última semana e no último mês. Os totais de
  contas que usaram o Tides são guardados para cada dia.
- **Registros de humor.** Quantos existem a cada dia e a cada semana,
  quantas pessoas os fizeram, em quantos dias de uma semana cada pessoa fez
  registros, quanto tempo passa entre um registro e o seguinte de uma mesma
  pessoa, e quantos têm texto escrito. Esse último é um sim ou não
  calculado dentro do banco de dados; o texto do registro em si nunca sai dele.
- **Humor.** Com que frequência cada palavra de humor e cada intensidade é
  escolhida, no geral e dia a dia, e a intensidade média de cada dia. Nas
  contas com a camada de astrologia funcionando, como as palavras de humor se
  distribuem entre os signos solares.
- **Astrologia.** Quantas contas deram dados de nascimento ou uma hora de
  nascimento, têm um mapa completo ou parcial, têm a camada funcionando ou a
  ligaram com dados faltando, e quantas caem em cada signo solar.
- **Funções e documentos.** Quantas contas estão com as **Leituras com
  IA**, as **Entradas que voltam** e o diário de sonhos ligados; quantas
  estão marcadas como contas que chegaram enquanto o Tides+ estava
  desativado; quantos ensaios foram guardados, recusados e deixados de
  guardar (**Seção 3.14**); e quantas contas aceitaram os Termos de Uso
  vigentes e esta política, escolheram **Agora não** ou ainda não
  responderam (**Seção 2-bis**).
- **IA.** Quantas chamadas à IA cada parte do Tides fez a cada dia, quantas
  falharam, quantos tokens usaram e com que frequência uma leitura precisou
  recorrer a um texto que tínhamos preparado com antecedência.
- **Versões do app.** Quantas contas usaram cada versão por último, em cada
  plataforma (**Seção 3.8-ter**).
- **Sonhos, registros de memória, as perguntas e *O que o Tides vai
  percebendo*.** Quantos sonhos foram salvos em cada semana (**Seção
  3.2-ter**); quantos registros de memória foram escritos em cada semana
  (**Seção 3.7-bis**); quantos conjuntos de respostas às perguntas opcionais
  foram guardados, e quantas contas disseram sim a elas, disseram não ou
  nunca foram perguntadas (**Seção 3.2-bis**); e as contagens sobre *O que o
  Tides vai percebendo* (**Seção 3.7-ter**). O servidor não mostra nenhum
  desses números quando ele descreveria de uma a quatro pessoas. Um zero,
  que não descreve ninguém, aparece.

**Números pequenos.** Fora o último item da lista, só a distribuição das
palavras de humor entre os signos solares é escondida quando é pequena: a de
qualquer signo que tenha menos de dez pessoas. Todo o resto aparece como é, e,
enquanto o Tides for pequeno, um número pode ser muito pequeno. Um dia em que
só uma pessoa fez registro mostra um registro, a palavra de humor dessa
pessoa e a intensidade dela como a média do dia. Só o Tiago vê isso, e nunca é
publicado.

**A lista de contas.** A página também lista as contas uma a uma, para que o
Tiago possa responder a um pedido de suporte e ver quem está com o app
desatualizado. De cada conta ela mostra o endereço de e-mail; quando a conta
foi criada, quando terminou o primeiro acesso e quando entrou pela última
vez; quando esteve ativa pela última vez e quando fez o último registro;
quantos registros tem, no total e nos últimos 30 dias; o idioma do app; o
signo solar, quando a camada de astrologia o calculou; e a última versão do
app que usou. Dá para buscar pelo endereço de e-mail, e ordenar e filtrar por
essas colunas. Ela não mostra nada do que há dentro de uma entrada.

**O que ela nunca lê.** O texto de um registro; as palavras de um sonho; uma resposta
às perguntas opcionais; as palavras-chave, os temas ou o fio em aberto de um
registro de memória; em que se apoia ou o que diz uma conclusão de *O que o
Tides vai percebendo*; o texto ou o contexto de uma leitura; a sua
localização ou os lugares das suas entradas; nem o indicador de segurança da
**Seção 6.4-bis**, então a promessa feita lá, de que nenhuma tela de
administração mostra indicadores, continua de pé. Ela nunca mostra uma data,
uma hora ou um lugar de nascimento: ela lê esses dados só para verificar se
a astrologia de uma conta está completa, e para o signo solar ela lê o signo
do mapa. Um teste do nosso código falha se algum arquivo por
trás da página citar algum dos campos deste parágrafo, fora essas duas
leituras dos dados de nascimento e do mapa.

**Base legal.** Para a maior parte da página, o **artigo 6º, 1, f), do RGPD —
o nosso legítimo interesse** em saber se o Tides funciona e se é usado: se as
pessoas voltam, quais partes usam, quanto custa a IA e quais versões do app
continuam em uso, para construirmos o que ajuda e não quebrarmos nada.
Ponderamos esse interesse com o seu. Os totais não dizem nada sobre nenhuma
pessoa específica; as contagens sobre sonhos, registros de memória, as
perguntas e *O que o Tides vai percebendo* não aparecem quando descreveriam
de uma a quatro pessoas; a lista de contas mostra atividade e nunca conteúdo;
só o Tiago vê a página; nada do que está nela é compartilhado com ninguém; e
nada é coletado para ela além do descrito na **Seção 3.8-ter**. Duas partes se
apoiam, em vez disso, no seu consentimento, como dizem as próprias seções:
três das contagens sobre *O que o Tides vai percebendo* (**Seção 3.7-ter**) e
a contagem de conjuntos de respostas guardados, que se apoia na permissão que
você deu para as perguntas (**Seção 3.2-bis**). Quando uma contagem lê o que
tratamos como informação sobre a sua saúde (os seus registros e o seu humor,
os seus sonhos, os seus registros de memória, os seus conjuntos de respostas
às perguntas, *O que o Tides vai percebendo*), a condição é o seu
**consentimento explícito nos termos do artigo 9º, 2, a), do RGPD**: para o
seu diário, o que você dá ao aceitar os Termos de Uso e esta política
(**Seção 2-bis**); para as perguntas, o que você dá na tela delas; e para *O
que o Tides vai percebendo*, o que você dá ao ligá-lo. Para quem está no
Brasil, as bases são o legítimo interesse do **art. 7º, IX, da LGPD**,
ponderado nos termos do **art. 10**, e, para as contagens sobre informação de
saúde, o consentimento do **art. 11, I, da LGPD**.

**O seu direito de se opor, e de ficar de fora.** Você pode se opor à página
(**artigo 21 do RGPD**; **art. 18, § 2º, da LGPD**) escrevendo para
`hello@example.com`, e deixaremos a sua conta fora dela: fora de todas as
contagens e fora da lista. Se o que você quer é retirar o seu consentimento
só para as contagens que leem informação de saúde, escreva e diga isso;
deixaremos a sua conta fora delas, e nada mais muda no Tides.

**Onde.** A página é servida pela Railway e lê lá o nosso banco de dados
(**Seção 6.2**). Nada do que ela mostra é enviado a mais ninguém.

**Por quanto tempo.** Os totais são calculados quando a página é aberta,
ficam na memória do servidor por no máximo um minuto e não são guardados. As
duas tabelas de totais diários são guardadas, e não contêm nenhuma conta. A
lista de contas é lida ao vivo das próprias contas, então a sua linha some
quando a sua conta some.

## 4. O que não faremos

Algumas das coisas que não fazemos não estão apenas ausentes — elas estão
impedidas por como o Tides é construído. Nós as listamos aqui porque o que
*não* faremos é tanto uma promessa de privacidade quanto o que fazemos.

- **Não vamos enviar notificações comportamentais.** O Tides nunca vai enviar a
  você "você não registrou hoje", "não perca a sua sequência", "seus amigos
  estão escrevendo no diário", nem qualquer mensagem feita para puxar você de
  volta ao app. Existem apenas **quatro** notificações que o Tides pode algum
  dia enviar a você — nomeamos cada uma delas aqui de propósito, para que esta
  lista não crie uma quinta em silêncio. Três seguem o céu ou o app, e não
  você: a lua entrando numa nova fase, a lua passando para um novo signo do
  zodíaco (o que acontece a cada dois ou três dias, e é a mais frequente das
  três) e algo novo aparecendo nos Ecos. A quarta é um **lembrete diário com
  uma hora que você escolhe** — ele não é um evento do ambiente, e não o
  descrevemos como tal; é um convite permanente, chegando na hora que você
  definiu, e não uma mensagem que cronometramos contra o seu comportamento.
  Ao começar no Tides, as notificações são oferecidas a você uma única vez, no fim da página de um dia recém-salvo: três delas, cada uma com a sua própria linha explicando o que faz, e só o lembrete diário começa ligado; você pode desligar qualquer uma ali mesmo, ou tocar em **Agora não** e não ligar nada — e pode mudar
  qualquer uma delas, individualmente, nos Ajustes, a qualquer momento depois (a
  **Seção 3.9** descreve isso por inteiro, inclusive que o aviso de signo da lua
  é oferecido só nos Ajustes, que os avisos de fase da lua e de algo novo nos
  Ecos compartilham um limite de dois por semana e nunca caem no mesmo dia, que nenhuma das quatro dispara
  de fato se você não conceder também a permissão de notificação do próprio
  aparelho, e que isso só vale daqui para a frente, para contas novas — nada nas
  configurações de uma conta existente foi tocado). Nenhuma das
  quatro vai algum dia mencionar o Tides+, um preço ou qualquer coisa
  promocional: no momento em que uma notificação tenta vender algo a você, ela
  deixou de ser uma dessas quatro, e esta política teria de mudar antes que ela
  pudesse ser lançada. O texto do lembrete diário nunca muda conforme o que
  você escreveu ou deixou de escrever: ele sempre abre com *"Como é o dia
  hoje?"* e segue ou com um convite simples — *"Um momento quieto para notar,
  quando você quiser."* — ou com uma linha sobre o céu daquele dia. O que ele
  nunca vai fazer é comentar a sua ausência. E, se você já tiver escrito um
  registro naquele dia, o lembrete daquele dia é silenciosamente cancelado em
  vez de enviado. Essa é a única forma pela qual escrever no diário afeta uma
  notificação: pode cancelar uma, nunca provocar uma. Isso está travado na
  filosofia do produto, não é uma escolha de política que pudéssemos reverter
  sem reescrever o app.
- **Não vamos transformar o texto do seu registro em jogo.** Sem sequências de dias, sem
  medalhas, sem barras de conclusão, sem níveis, sem rankings, sem comparações
  com outras pessoas.
- **O Tides não tem recursos sociais, e nada sai da sua conta sem que você
  escolha.** Não há perfil público. Não há lista de seguidores, nem lista de
  amigos, e nada sobre os seus registros — e nada que possa identificar a sua
  conta — fica visível para qualquer outra pessoa que use o Tides. O Tides permite, sim, que você envie
  uma coisa para fora, se escolher: um card do horóscopo semanal, gerado no seu
  aparelho e compartilhado pela tela de compartilhamento do próprio aparelho,
  descrito por inteiro na **Seção 3.13**. Esse card não carrega nada da sua
  própria escrita, nem o seu nome, nem os seus dados de nascimento, nem a sua
  localização, nem o seu humor — ele é montado apenas a partir do texto do
  horóscopo que você já consegue ver no app, e não vai a lugar nenhum a menos
  que você toque em compartilhar e escolha um destino você mesmo. Há um lugar
  em que o Tides fala de mais de uma pessoa, e o nomeamos aqui para que a frase
  acima guarde o seu sentido: o app pode lhe dizer qual é o clima onde está
  quem usa o Tides — *“a maior parte do Tides está sob um céu limpo”*, e nada
  mais específico do que isso. O seu lugar salvo é contado nessa frase junto
  com o de todo mundo. A ninguém é mostrada uma contagem, um lugar, um mapa ou
  uma pessoa; a frase é idêntica para quem quer que a leia, e é a mesma tenha
  você escrito algum registro ou não. A **Seção 3.4** descreve como ela é
  montada e como ficar de fora dela. Nada do que você escreveu faz parte dela,
  e **continua não havendo como outra pessoa usuária ver o que você
  escreveu.**
- **Não vamos introduzir anúncios nem inserções pagas no conteúdo do diário.**
  O Tides tem um nível pago — o **Tides+**, uma assinatura de renovação
  automática comprada pela App Store ou pelo Google Play (**Seção 3.11**). Ele
  está desativado no momento (**Seção 3.11-bis**), e não há anúncios em nenhum
  dos dois níveis. Seria mais arrumado dizer que pagar muda só o que você pode
  ver e nada do que coletamos, e até a versão 1.8 era isso que dizíamos. Não é
  exato, e nunca foi. A profundidade do Tides+ inclui um registro curto do que
  cada entrada tratava (**Seção 3.7-bis**) e, até a versão 1.10, um resumo
  montado a partir desse registro viajava junto com a sua leitura do dia
  (**Seção 6.4**), então ter a profundidade muda, sim, o que guardamos — e
  mudou o que era enviado à OpenAI. O que pagar nunca mudou é **quem
  recebe os seus dados** — nenhum anunciante, nenhum intermediário de dados,
  nenhuma empresa nova, nenhum país novo —, e é esse o compromisso que este
  item assume. Nunca haverá inserção paga dentro dos seus registros.
- **Não vamos enviar e-mail de marketing para você, e não vamos deixar esta
  lista crescer em silêncio.** Até a versão 1.9 desta política, o Tides não
  enviava e-mail nenhum, e esse fato carregava uma promessa dentro dele: um
  endereço na sua conta era um nome para ela, não um jeito de chegarmos até
  você. O Tides agora consegue chegar até você, então a promessa precisa ser
  feita em voz alta, em vez de herdada de um acidente de como o app foi
  construído. Há **três** mensagens que o Tides pode enviar para você, todas
  nomeadas na **Seção 3.1**: um código para confirmar o seu endereço, um código
  para definir uma senha nova, e um aviso de que já existe uma conta no seu
  endereço, quando alguém tenta criar uma segunda. Cada uma delas responde a
  algo que aconteceu no app segundos antes. Não vamos enviar mensagem de
  boas-vindas, newsletter, resumo dos seus registros, balanço do seu mês, aviso
  sobre um recurso, preço, oferta, pesquisa, nem mensagem calibrada por você ter
  escrito ou não ultimamente. **E-mail não é uma quinta notificação**: as quatro
  do item acima são as únicas coisas que o Tides envia sem você pedir, e colocar
  uma delas numa caixa de entrada em vez de numa tela de bloqueio não a tornaria
  outra coisa. Se esta lista algum dia tiver de crescer, este documento muda
  primeiro, e você vê um aviso no app antes que isso aconteça.
- **Não vamos treinar modelos de IA com os seus registros.** A política de API
  da OpenAI (na data de última atualização deste documento) é a de que as
  entradas enviadas pela API não são usadas para treinar os modelos dela, e nós
  nos apoiamos nessa política. Não forneceremos os seus registros a nenhum
  terceiro para treinamento de modelos. Se a política da OpenAI mudar, ou
  trocaremos de provedor, ou atualizaremos este documento e avisaremos você
  antes que a mudança entre em vigor.

- **Não vamos pontuar você.** As seis perguntas opcionais da **Seção 3.2-bis**
  não produzem nenhum número sobre você. Não vamos somar as suas respostas,
  nem tirar média, nem dar peso, nem comparar com nenhum limiar — nem para
  mostrar a você, nem por dentro. Não há nível de bem-estar, nem faixa, nem
  categoria, nem linha de tendência. O único número que existe é uma contagem
  de quantas das seis você respondeu em vez de pular, que não pode depender de
  quais opções você escolheu; a **Seção 3.2-bis** explica isso por inteiro. Não
  vamos usar as suas respostas para decidir nada, para condicionar nada, para
  mudar o que o Tides oferece a você nem para disparar nenhuma mensagem. Não
  vamos enviá-las à OpenAI nem a nenhum outro provedor de IA, e não vamos
  colocá-las numa notificação: as quatro notificações nomeadas acima continuam
  sendo as únicas quatro que o Tides pode enviar. Não vamos comparar as suas
  respostas com as de ninguém, e nenhuma outra pessoa jamais as verá. **Estas
  perguntas são nossas, não uma adaptação de nenhum instrumento clínico ou de
  pesquisa publicado**, e não afirmamos que elas meçam nada.

A palavra "nunca" nesta seção é usada com cuidado. Ela significa: *não faremos
isso em nenhuma versão do Tides sem antes atualizar esta política, pedir a
você no app que aceite a mudança e lhe dar a chance de excluir a sua conta
antes que a mudança entre em vigor para você* (**Seção 12**).

---

## 5. Por quanto tempo guardamos os seus dados

Em resumo: até você excluir a sua conta.

Há outro jeito de a sua conta terminar, novo na versão 1.12. Se você escolher
**Agora não** diante de uma versão nova dos Termos de Uso e desta política, e
não a aceitar em 30 dias, excluímos a sua conta ao fim desses 30 dias,
exatamente como se você tivesse usado **Excluir conta** (**Seção 2-bis**).
Onde esta política diz *"até você excluir a sua conta"*, essa exclusão também
conta.

Em detalhe:

- **Conta, registros do diário, localização, instantâneos de clima,
  contexto do céu, leituras** — guardados enquanto a sua conta estiver
  ativa. Removidos em até 30 dias após um pedido de exclusão de conta. A janela de 30 dias é o máximo operacional; na prática, a exclusão roda de imediato no banco de dados.
- **Uma gravação feita com Falar (Seção 3.2-quinquies)** — o Tides não a
  armazena nem a registra nos seus servidores. O nosso servidor a mantém só na
  memória enquanto ela é escrita; qualquer arquivo temporário é apagado na hora.
  O app tenta apagá-la no seu celular após concluir a transcrição, cancelar,
  sair da tela ou ocorrer uma falha definitiva e, após uma falha que permite
  tentar de novo, guarda-a para mais uma tentativa; se a exclusão falhar ou o
  app fechar antes, o arquivo pode permanecer no armazenamento privado do app
  até ser removido. A tabela de retenção publicada pela OpenAI informa que o
  serviço de transcrição não retém conteúdo para monitoramento de abusos nem
  como estado da aplicação (**Seção 6.4**). As palavras devolvidas ficam na
  memória do nosso servidor por até dez minutos a partir do início do pedido. Só são
  guardadas como entrada se você a salvar.
- **A contagem diária de fala (Seção 3.2-quinquies)** — um número de segundos associado à sua conta e a uma data, a hora da última alteração dessa linha e, enquanto uma gravação está sendo escrita, a hora em que o nosso servidor a aceitou; apagado em no máximo dois dias a partir dessa data, ou com a sua conta, se isso vier antes. Um registro curto de cada gravação que o nosso servidor aceita enviar à OpenAI, sem o identificador da sua conta (dia, segundos reservados, hora de aceitação e, quando a contagem termina, hora de fim), é apagado pela mesma regra dos dois dias, mas não com a sua conta.
- **O registro de memória guardado de cada entrada (Seção 3.7-bis)** —
  guardado enquanto durar a entrada de onde ele saiu. Ele está preso àquela
  entrada, e não a nenhuma assinatura: o registro é excluído quando a entrada
  é excluída, e todos vão embora quando você exclui a sua conta. **Perder a profundidade do
  Tides+ não excluiria os registros já escritos** — apenas interromperia a
  escrita de novos. Se você quiser que os existentes sumam sem encerrar a
  conta, escreva para `hello@example.com` e nós os excluímos; não há
  botão para isso no app. As uma ou duas linhas de controle que anotam que uma
  passagem foi enfileirada sobre as suas entradas mais antigas (**Seção
  3.7-bis**) não contêm nada do seu conteúdo e são removidas junto com a sua
  conta.
- **Rótulos, escolhas sobre fios e respostas (Seção 3.7-quater)** — guardados
  enquanto durar a entrada a que pertencem, e removidos com ela e com a sua conta.
  Um rótulo retirado mantém o registro dele, marcado como retirado, enquanto a
  entrada durar. Um nome fica na lista da sua conta até você excluir a sua conta ou
  nos pedir que o removamos. Um fio mantido deixa de ser mostrado em Hoje depois de
  catorze dias; isso não exclui o registro dele. As respostas são guardadas com a
  entrada. Se você quiser que sumam sem encerrar a sua conta, escreva para
  `hello@example.com` e nós os excluímos; não há botão para isso no app.
  Desligar **Leituras com IA** não exclui nada disso.
- **O que o Tides foi percebendo (Seção 3.7-ter)** — uma conclusão é
  guardada enquanto valer; uma que se fechou é excluída quando se passam 180
  dias desde que se fechou; uma que você deixou de lado fica em *O que ficou
  de lado* até você trazê-la de volta; as suas respostas são guardadas
  enquanto a conclusão a que respondem estiver guardada; e a nota de qual
  frase foi mostrada a você em **Ecos** é excluída após 180 dias. Essas
  exclusões de 180 dias rodam na próxima vez que o Tides atualiza ou carrega
  o que percebeu para você. **Desligar o recurso apaga tudo na hora**, e excluir a sua conta também. O registro de quando você ligou e desligou, e a data em que o Tides
  mostrou a apresentação a você, ficam com a sua conta e são removidos com
  ela.
- **O registro dos Termos de Uso e desta política que você aceitou (Seção
  2-bis)** — a versão, quando você aceitou e, se houve, a data em que você
  escolheu **Agora não**. Guardado enquanto a sua conta existir, e removido
  com ela.
- **Dados de nascimento, o mapa natal derivado deles e o texto da
  história natal gerado a partir desse mapa** — guardados enquanto a
  sua conta estiver ativa, a menos que você os exclua antes. **Ajustes →
  Dados de nascimento → Excluir dados de nascimento** apaga os três de imediato (**Seção 3.3**). Desligar o interruptor **Astrologia** não exclui
  nenhum deles: só faz o app parar de lê-los; veja a **Seção 3.3** para
  essa distinção. De um jeito ou de outro, nada disso sobrevive à
  exclusão da conta.
- **Configurações de notificação** — guardadas apenas no seu aparelho, nunca no
  nosso servidor (**Seção 3.9**). Elas duram até você mudá-las, ou até sair da conta ou excluir a sua conta pelo app, o que as apaga naquele celular (**Seção 3.9**). Um pedido a nós não as alcança, porque nunca as tivemos.
- **Algumas coisas pequenas no seu aparelho, nunca no nosso servidor** — a lista
  curta de no máximo oito nomes de lugares recentes descrita na **Seção 3.4**;
  a cópia que o widget guarda do humor de hoje e do texto de lua dos próximos
  dias, descrita na **Seção 3.2**; palavras não salvas de um registro,
  guardadas no seu celular das quatro maneiras que a **Seção 3.2** descreve e
  apagadas quando você as salva ou as apaga, sai da conta ou exclui a conta pelo
  app ou, nas duas últimas maneiras, mantidas até você fazer isso; as palavras não salvas de um sonho em conflito, num
  armazenamento à parte, nas mesmas condições (**Seção 3.2**); e, se você entrou
  com a Apple, o seu identificador Apple e (brevemente) o nome que a Apple
  enviou uma única vez, ambos descritos na **Seção 3.1**. A lista de lugares é substituída conforme
  você se move; todas elas são limpas quando você sai da conta, e todas
  desaparecem quando você desinstala o Tides. Como acontece com as suas
  configurações de notificação, uma exclusão que você pede a nós não as alcança, porque
  nunca as tivemos; excluir a sua conta pelo app naquele celular as apaga ali, junto com o resto da sessão local. Marcas de uma só palavra no armazenamento seguro — indicando que o cartão de astrologia dos Ecos e a introdução aos sonhos foram mostrados, e as três que pertencem ao convite às notificações (que ele podia ser oferecido, que foi mostrado, que se fez uma escolha nele; **Seção 3.9**) — são a exceção à limpeza ao sair da conta: sair da conta não as remove. Desinstalar o Tides no Android normalmente as remove; no iPhone, as marcas, guardadas no Keychain, podem sobreviver a uma reinstalação.
- **As suas respostas às perguntas opcionais (Seção 3.2-bis)** — guardadas
  enquanto a sua conta estiver ativa. Excluir a sua conta as remove junto com tudo o mais. Se
  você quiser que elas sumam por conta própria, escreva para nós (**Seção 8**)
  e nós as excluímos: a sua permissão era a única razão pela qual podíamos
  guardá-las, então não pedimos nenhuma razão a você e não as escondemos em vez
  de excluir.
- **O registro da sua decisão sobre as perguntas opcionais (Seção 3.2-bis)** —
  três campos na sua conta: qual das duas respostas você deu, quando, e qual
  versão do texto da permissão você viu. Guardados enquanto a sua conta
  existir, porque são o que impede que a oferta seja feita a você de novo;
  excluir a sua conta os remove junto com tudo o mais. Eles se apoiam em legítimo interesse e não na sua
  permissão, então você também pode se opor a eles separadamente (**Seções
  3.2-bis e 7**).
- **Sessões de autenticação** — guardadas até você sair da conta, até a sessão
  expirar, ou até você excluir a sua conta (o que vier primeiro).
- **A sua senha, e o que confirma o seu endereço** — o hash de scrypt da sua
  senha e as duas datas ao lado dele (**Seção 3.1**) são guardados enquanto a
  sua conta existir, e vão com ela. Há dois jeitos de acabarem mais cedo: definir uma
  senha nova substitui o hash, e nada da antiga é guardado; e um cadastro
  **pendente e não confirmado** num endereço que depois é assumido por um login
  do Google ou da Apple é descartado naquele momento, de modo que a senha que
  estava esperando nele nunca chega a ser nada (**Seção 3.1**).
- **Os códigos que confirmam um endereço ou redefinem uma senha** — minutos,
  não meses. Um código usado é destruído ao ser usado, um novo destrói o
  anterior, e um não usado deixa de funcionar em questão de minutos e é
  removido dentro de um dia a partir dali. A **Seção 3.8-bis** expõe a regra
  inteira.
- **Um endereço que foi digitado na tela de criação de conta e nunca
  confirmado** — e este é um limite que preferimos revelar a arredondar. Criar
  uma conta com um endereço de e-mail escreve a linha da conta antes de o
  código ser confirmado, então o endereço fica no nosso banco de dados desde o
  momento em que é digitado. **Ainda não temos uma limpeza automática dessas
  linhas não confirmadas**, o que significa que um endereço digitado e
  abandonado — por você, ou por alguém digitando um endereço que não era dele —
  fica guardado até que nós o removamos. Nada é enviado para ele além do único
  código de confirmação, nada é construído sobre ele, e não existe nenhum
  diário por baixo. Se um endereço seu está lá e você quer que ele vá, escreva
  para `hello@example.com` e nós o excluímos; e estamos construindo a
  limpeza, momento em que este item indicará um prazo em vez de um pedido.
- **O token de revogação da Apple, se você entrou com a Apple** — guardado
  enquanto a sua conta existir, porque esse é o único momento em que ele pode
  ser obtido e o único em que será necessário (**Seção 3.1**). A retenção dele
  tem um formato que nenhuma das outras tem: na exclusão, ele é *usado* uma
  vez, para avisar a Apple que revogue a autorização do Tides, e então
  destruído junto com a linha, na mesma operação. Se essa chamada à Apple
  falhar, a exclusão ainda assim se completa e o token ainda assim é destruído
  — então a chamada não pode ser repetida depois, e a falha fica registrada no
  nosso log de servidor, associada ao identificador da sua conta.
- **Registros de assinatura (Tides+)** — o indicador de direito de acesso, o
  livro-razão de eventos de assinatura e o livro-razão de prévias (**Seção
  3.11**) são guardados enquanto a sua conta estiver ativa e removidos junto com a conta. A loja em que você comprou —
  Apple ou Google — mantém o registro próprio das suas compras
  independentemente do Tides, sob as políticas dela; a RevenueCat mantém a cópia
  dela do histórico de compras sob a política dela (**Seção 6.6**).
- **O céu compartilhado (Seção 3.4)** — nada é guardado. A única frase que o
  nosso servidor calcula sobre o céu que há sobre o Tides vive na memória de
  trabalho do servidor por no máximo trinta minutos e depois é recalculada ou
  descartada; não há histórico dela nem registro do que ela foi em nenhum dia
  passado, e ela nunca é escrita no banco de dados. A única coisa guardada é a
  marca que registra que você pediu para ficar de fora da contagem: ela existe
  só se você pediu, e é removida junto com a sua conta.
- **A ilustração semanal do céu (Seção 3.6-bis)** — uma imagem por semana, com a sua descrição, guardada com a data da semana e não com nenhuma conta. Excluir a sua conta não a apaga, porque ela não contém nada sobre você. Não fixamos um prazo depois do qual sejam apagadas.
- **Relatórios de falha e medições de desempenho (Sentry)** — guardados pela
  retenção padrão da Sentry no plano gratuito em que estamos, atualmente 90
  dias, e depois descartados automaticamente. Nenhum dos dois tipos contém
  identificadores de conta, então eles não ficam vinculados a você depois do
  fato.


---

## 6. Quem mais trata os seus dados (suboperadores)

Esta seção nomeia todo mundo fora do Tides que recebe os seus dados, e diz, para
cada um, o que faz com eles.

A maioria deles são **suboperadores** em sentido estrito: partes que tratam os
seus dados por nossa conta, sob as nossas instruções, apenas para a finalidade
nomeada e apenas até onde essa finalidade exigir. **Railway (6.2)**, **Sentry
(6.3)**, **OpenAI (6.4)**, **RevenueCat (6.6)** e **Resend (6.6-bis)** são
esses.

Quatro entradas não são suboperadores, e esta seção as mantém mesmo assim,
porque um leitor que procura *quem recebe os meus dados* olha aqui, e não numa
nota de rodapé:

- **Os dois provedores de login, 6.1 e 6.1-bis.** O Google e a Apple autenticam
  você sob a relação que cada um já tem com você. Não lhes damos instruções,
  não podemos dizer a nenhum dos dois o que fazer com o fato de que você entrou,
  e não temos acordo de tratamento de dados com nenhum deles para isso. Na
  melhor leitura, eles agem como **controladores em nome próprio** na etapa de
  autenticação, e como **destinatários** do fato de que você a usou para chegar
  ao Tides. Nós somos o controlador de tudo o que armazenamos depois (**Seção
  3.1**).
- **A Open-Meteo, 6.5**, que usamos sem conta, sem chave e sem contrato de
  espécie alguma.
- **Os dois destinatários de geocodificação, 6.7**, em que a requisição é feita
  pelo sistema operacional do seu próprio celular, e não por nós.

**Uma correção, feita abertamente.** Versões anteriores desta política chamavam
o Google Sign-In de suboperador. Essa era a palavra mais confortável e a menos
exata: ela afirmava uma relação contratual que não temos, que é precisamente a
razão pela qual a **Seção 6.7** já recusa a mesma palavra para a
geocodificação. Acrescentar a Apple como segundo provedor de login tornou a
incoerência impossível de manter em pé — duas relações idênticas não podem usar
rótulos diferentes em subseções vizinhas —, então corrigimos a descrição em vez
de repeti-la. **Nada mudou quanto ao que o Google recebe.** Apenas o nome que
damos à relação, e é o nome que reivindica menos em seu favor.

### 6.1 Google LLC (Google Sign-In)

- **Função.** Autentica você, no Android e no iPhone. Recebemos o seu e-mail, o
  seu nome e um identificador de conta Google quando você entra. Não recebemos
  a sua senha do Google, e não recebemos mais nada da sua conta Google.
- **O que o Google é, nesta etapa.** Um **destinatário**, e um controlador em
  nome próprio quanto à autenticação que realiza — não um suboperador nosso,
  pelas razões dadas no início desta seção.
- **Local do tratamento.** Estados Unidos.
- **Mecanismo de transferência.** A Google LLC é certificada no **EU–US Data
  Privacy Framework** desde 2023. Essa decisão de adequação é a base pela qual
  dados pessoais da UE chegam ao Google aqui, e ela cumpre esse papel quer o
  Google seja caracterizado como operador, quer como controlador em nome
  próprio.
- **Política de privacidade deles.** [policies.google.com/privacy](https://policies.google.com/privacy)

### 6.1-bis Apple Inc. (Sign in with Apple)

- **Função.** Autentica você no iPhone, se você escolher a Apple em vez do
  Google. A autenticação em si acontece entre você e a Apple, no seu aparelho; a
  Apple então entrega ao app um token assinado, que o nosso servidor verifica.
  Recebemos um identificador de conta Apple, um endereço de e-mail (o seu, ou
  um endereço de encaminhamento privado, se você escolheu o **Hide My Email**)
  e o seu nome apenas na primeira autorização. A **Seção 3.1** expõe cada um
  desses por inteiro, junto com o token de revogação que guardamos e por quê.
- **O que enviamos à Apple, e quando.** Três coisas, todas a partir do nosso
  servidor, e nada do seu diário. A cada login buscamos as **chaves públicas de
  assinatura da Apple** para verificar a assinatura do token — essa requisição
  não carrega nada sobre você. No seu primeiro login enviamos de volta à Apple o
  **código de autorização** de uso único, para trocá-lo pelo token de revogação.
  Quando você exclui a sua conta, enviamos esse **token de revogação** de volta
  à Apple, para encerrar a autorização do Tides. As duas últimas identificam,
  para a Apple, uma conta Apple que a Apple já conhece. Os seus registros, o seu
  humor, os seus dados de nascimento e a sua localização nunca são enviados à
  Apple por nós, em nenhuma das três.
- **O que a Apple é, nesta etapa.** Uma **destinatária**, e uma controladora em
  nome próprio quanto à autenticação que realiza — não uma suboperadora nossa.
  Não temos acordo de tratamento de dados com a Apple cobrindo o Sign in with
  Apple; os termos que regem a nossa relação com a Apple são aqueles sob os
  quais o Tides é distribuído, e eles não nomeiam a Apple como nossa operadora.
  Não podemos instruir a Apple sobre esses dados, não podemos auditá-los e não
  podemos exigir a eliminação deles. O que podemos fazer é dizer a você que isso
  acontece, e o que há nisso.
- **Local do tratamento.** Estados Unidos (Apple Inc.). A Apple também opera
  infraestrutura dentro da UE; qual delas responde a uma dada requisição não é
  algo que consigamos ver.
- **Mecanismo de transferência.** **Não podemos oferecer um, e não vamos dar a
  entender o contrário.** Não temos Cláusulas Contratuais Padrão com a Apple
  para o login, e não confirmamos de forma independente se a Apple Inc. é
  participante certificada do EU–US Data Privacy Framework — então não afirmamos
  nenhum enquadramento aqui, exatamente como não afirmamos nenhum para a Apple
  na **Seção 6.7**. A **Seção 11** declara a posição e o que você pode fazer a
  respeito.
- **Política de privacidade deles.** [apple.com/legal/privacy](https://www.apple.com/legal/privacy)

### 6.2 Railway Corp (hospedagem do servidor + banco de dados)

- **Função.** Hospeda o servidor de API em Fastify e o banco de dados Postgres
  que armazena a sua conta, os seus registros e todo o resto listado na **Seção
  3**.
- **Local do tratamento.** Estados Unidos (`us-west2`, Califórnia), conforme o manifesto atual de produção.
- **Mecanismo de transferência.** Esta é uma transferência para fora do EEE. Ainda verificamos qual garantia contratual se aplica à implantação da Railway e não afirmamos ter assinado Cláusulas Contratuais Padrão nem dispor de um mecanismo do art. 33 da LGPD sem prova. A criptografia em trânsito e em repouso e o acesso limitado reduzem a exposição, mas não substituem uma garantia de transferência.
- **Política de privacidade deles.** [railway.com/legal/privacy](https://railway.com/legal/privacy)

### 6.3 Functional Software, Inc. ("Sentry")

- **Função.** Duas coisas, ambas anônimas: relato de falhas e de erros, e
  medição de desempenho por amostragem (quanto tempo levam as requisições do
  app, guardando cerca de uma medição em cada cinco). Veja a **Seção 3.10** para
  exatamente o que cada uma carrega — inclusive as URLs de requisição na trilha
  de rastros de um relatório de falha — e o que nenhuma das duas carrega. Nenhum
  identificador de usuário, nenhum endereço de IP, nenhum corpo de requisição ou
  de resposta, e nada do que você escreveu é enviado à Sentry.
- **Local do tratamento.** União Europeia (Frankfurt). O DSN aponta para
  `o*.ingest.de.sentry.io`.
- **Mecanismo de transferência.** Nenhum necessário — o tratamento permanece na
  UE.
- **Política de privacidade deles.** [sentry.io/privacy](https://sentry.io/privacy)

### 6.4 OpenAI API

- **Função.** Os modelos de linguagem da OpenAI escrevem sua leitura do dia e sua carta semanal, extraem o registro curto e os rótulos de cada entrada e respondem às mensagens que você envia abaixo da leitura. A leitura do dia pode oferecer uma interpretação provisória de uma relação ou dúvida nas suas próprias palavras, de hoje ou de dias anteriores; você decide se faz sentido. Outras chamadas verificam as respostas propostas com base nas suas próprias palavras. A OpenAI também faz a verificação de segurança descrita na **Seção 6.4-bis**. Quando você decide falar uma entrada, o serviço de fala para texto da OpenAI escreve a gravação (**Seção 3.2-quinquies**). No Android, seus modelos de linguagem escrevem seu horóscopo semanal e sua história natal. Seu serviço de imagens cria uma ilustração semanal do céu noturno, compartilhada e baseada apenas no céu, sem dados pessoais; o app para Android a mostra (**Seção 3.6-bis**). Podemos mudar o modelo da OpenAI que realiza cada tarefa sob os mesmos termos de API, com os dados, as finalidades e as garantias descritos aqui. Mudanças de provedor, dos dados enviados ou das finalidades exigem atualizar as informações e mostrar o aviso descrito na **Seção 12**. São várias chamadas diferentes e elas não enviam a
  mesma coisa, então listamos cada uma separadamente em vez de resumir tudo
  numa frase só. Em todas elas, não acrescentamos, como campos próprios, cinco coisas: o seu
  **nome**, o seu **e-mail**, o seu **identificador de conta Google ou
  Apple**, as suas **coordenadas de localização** e a sua **data, hora e
  lugar de nascimento**. Valores *derivados* da sua localização e dos seus
  dados de nascimento cruzam, sim — uma temperatura, quanto tempo antes ou
  depois do pôr do sol você escreveu, o nome de um signo, um tema de casa —, mas
  as coordenadas e os dados de nascimento em si não são enviados como tais. O
  que você mesmo escreve, ou o que uma passagem ou uma leitura que nós
  fornecemos repete dos seus escritos anteriores, pode conter igualmente um
  nome, um endereço, um lugar ou qualquer outro dado, e vai à OpenAI do jeito
  que está.

  - **A sua leitura do dia.** O dia da semana e a hora local em que você
    escreveu, e quanto tempo antes ou depois do nascer ou do pôr do sol isso foi;
    a palavra de humor que você escolheu, entre aspas, e com quanta força ela se
    aplicava, em expressão e em número (`felt a lot (4 of 5)`); e o que você
    escreveu, na íntegra. Quando temos, somamos o tempo medido em volta de você,
    em palavras e não em números — o que o céu estava fazendo, a temperatura e,
    quando é diferente, a sensação térmica, o vento quando estava forte, se a
    pressão estava subindo ou caindo em relação à sua entrada anterior — e a fase
    da lua, **sem nome de cidade e sem coordenada**. Somamos uma palavra sobre
    quanto você escreveu (pouco, médio ou muito), que o nosso servidor calcula
    pela extensão. E, **quando uma entrada sua dos sessenta dias anteriores compartilha
    um tema com a de hoje, até duas passagens curtas de entradas anteriores**:
    cada uma formada por até quatro frases da entrada, cerca de quatrocentos
    caracteres no total, palavra por palavra; uma frase longa pode ficar de fora,
    então as frases escolhidas não precisam ser seguidas. Cada passagem é marcada
    só por uma letra e um *quando* aproximado em palavras (*há umas duas
    semanas*), nunca por uma data. O nosso servidor escolhe e ordena as passagens candidatas usando as palavras-chave e os rótulos de fio em aberto dos seus registros (**Seção 3.7-bis**), e a identidade e as palavras dos rótulos de temas, pessoas e lugares das suas entradas (**Seção 3.7-quater**), comparadas com as de hoje. Isso não estabelece que duas entradas tratem do mesmo assunto; isso pedimos ao modelo que decida.
    Uma entrada que a verificação de segurança sinalizou nunca é escolhida. Uma passagem é tirada do texto da entrada como ele está agora; a configuração de IA em vigor quando você a escreveu ou editou não é conferida, então palavras escritas ou editadas com as leituras com IA desligadas podem ser oferecidas. A
    chamada leva também instruções fixas que indicam o idioma em que a leitura é
    escrita, tirado do idioma que você tem nos Ajustes, e, quando cabe, instruções que correspondem
    ao estilo de leitura que você escolheu em **Ajustes → Leitura**. A leitura pode
    citar de volta uma frase delas, e o Tides então a mostra exatamente como você
    a escreveu, a partir da sua própria entrada (**Seção 3.7**). Se você começou
    esta entrada a partir de um fio que manteve (**Seção 3.7-quater**), o rótulo
    desse fio, de duas a seis palavras, também vai, com uma indicação aproximada de quando você o manteve. Uma passagem da entrada de origem desse fio pode ser oferecida mesmo quando ela tem mais de sessenta dias. Também vão até seis nomes de rótulos de temas, pessoas e lugares tirados da entrada de hoje; os identificadores técnicos deles não vão. E para que a leitura não abra,
    não dê título nem pergunte do jeito que as suas últimas fizeram, **vão os
    títulos, as primeiras palavras e as perguntas de até as suas seis leituras
    mais recentes dos trinta dias anteriores**: texto que escrevemos para você e
    que pode repetir palavras suas. Até a versão 1.14 a leitura levava em vez
    disso uma linha de comparação com a sua entrada anterior (quantos dias atrás,
    quanto mais quente ou mais frio, se o céu mudou, quanto mais cedo ou mais tarde
    o sol se pôs) e os fatos das suas próprias entradas anteriores descritos
    abaixo em *Ao lado da sua entrada*; ela não os leva mais. A linha curta de
    contexto de céu tirada do seu mapa e dos trânsitos do dia — uma área da vida,
    uma qualidade de signo, um tom de fase lunar — ia aqui em versões anteriores
    quando a astrologia estava ligada, e não vai com uma leitura escrita. Até a
    versão 1.10 ia a data da entrada, o tempo ia em números e com um código
    numérico, e a intensidade ia como um adjetivo de humor (`heavy (4)`); a
    **Seção 12** diz isso.
  - **A sua leitura do dia quando você deixa o texto do registro em branco.** A
    palavra de humor e com quanta força ela se aplicava, o dia da semana, a
    hora local e a distância dela até o nascer ou o pôr do sol, o tempo
    nessas mesmas palavras, a fase da lua e as mesmas palavras de contexto
    de céu quando existem. Nenhum texto de registro é enviado, porque não há texto. A partir da versão 1.14 vão também os títulos de até as suas seis
    leituras mais recentes desse tipo (as escritas sem palavras), para que a nova
    não os repita. Por esse caminho não vão nem uma comparação com a sua entrada
    anterior nem fatos ou passagens das suas entradas anteriores.
  - **A sua carta semanal (Android e iPhone).** As datas de segunda a domingo, quantos dos
    sete dias têm entrada e, depois, cada uma dessas entradas: a data, a
    intensidade, a palavra de humor, **o texto do registro, como foi escrito mas encurtado com reticências onde for preciso para caber num limite compartilhado de 3.500 caracteres para a semana**, os
    números do tempo e a linha de contexto de céu. Uma semana do que você
    escreveu vai numa chamada só. Ela é escrita para toda conta que tenha as leituras com IA ligadas, em qualquer um dos dois celulares, e a partir das entradas da semana que já têm uma leitura do dia. Um registro que você edita com as leituras com IA desligadas mantém a sua leitura, então uma carta semanal posterior pode incluir palavras editadas enquanto estavam desligadas. Onde a astrologia está ligada na conta (só pode ser configurada no Android), a linha de contexto de céu leva palavras astrológicas derivadas, e o iPhone então não mostra essa carta; a chamada é feita do mesmo jeito. Até a versão 1.14 este item dizia somente Android, o que descrevia onde a carta era mostrada, não onde era escrita; a **Seção 12** diz isso.
  - **Ao lado da sua entrada — fatos tirados das suas próprias entradas
    anteriores (leituras escritas antes da versão 1.14).** A partir da versão 1.14
    uma leitura do dia não leva mais esta linha e os fatos não são calculados para
    as leituras novas; o resto deste item descreve o que ia com as leituras
    escritas antes e o que se guarda delas. No máximo três, cada um um fato simples calculado no nosso
    servidor com entradas que você já tinha salvado, enviados numa linha só:
    quando você escolheu pela última vez a mesma palavra de humor, em dias,
    e se aquilo foi também uma noite ou também um dia de chuva; se as suas
    três últimas entradas foram sentidas com mais ou com menos força do que
    esta; e um assunto que apareceu em três ou mais entradas este mês,
    nomeado pela palavra-chave curta, em inglês, que o registro da **Seção
    3.7-bis** guarda, e só quando essa mesma palavra aparece no que você
    escreveu hoje e nessas entradas. A
    linha é montada de novo a cada vez com os seus sessenta dias anteriores.
    Não guardamos a linha tal como foi enviada, mas **os fatos que ela
    contém são guardados** com a leitura para a qual foram escritos, como
    parte do contexto mantido com ela (**Seção 3.7**) — também quando não
    foi possível falar com o modelo e a sua leitura veio das nossas
    alternativas prontas —, e eles estão na sua exportação. São mantidos
    enquanto essa leitura for mantida: até você excluir a sua conta, ou até
    você nos pedir que excluamos a entrada (**Seção 8**). Até a versão
    1.11.1, este parágrafo dizia que a linha não era guardada, o que deixava
    de fora os fatos que ela contém, e a **Seção 12** conta isso. Ela nunca
    conta nada contra você: nenhuma sequência,
    nenhuma série de dias, nenhuma contagem dos dias em que você não
    escreveu e nenhuma linha que diga que você não escreveu. Até a versão
    1.10 ia aqui um resumo: se a sua semana se lia mais pesada, mais leve ou
    parelha; até três assuntos recorrentes em palavras-chave curtas em
    inglês; e no máximo duas coisas em aberto com as suas palavras. **Ele
    não vai mais.** O registro com que ele era montado continua guardado,
    pelas razões da **Seção 3.7-bis**.
  - **A nota que vira o registro de memória, e os rótulos — toda conta com as
    leituras com IA ligadas (Seção 3.11-bis).** Para produzir o registro descrito
    na **Seção 3.7-bis** e os rótulos descritos na **Seção 3.7-quater**, a palavra
    de humor de uma entrada, com quanta força ela se aplicava, e o texto do registro, na
    íntegra, são enviadas à OpenAI numa **chamada só delas**, separada da que
    escreve a sua leitura do dia, e voltam convertidas numa pequena nota
    estruturada que não é mostrada a você tal como está; as **Seções 3.7-bis e
    3.7-quater** descrevem o que guardamos do que volta. Essa chamada recebe
    também o idioma da sua conta, quando é um que damos suporte. Depois de uma
    leitura com IA bem-sucedida para uma entrada **sem texto**, uma chamada do
    mesmo tipo pode produzir o sinal de humor dessa entrada; ela recebe a palavra
    de humor que você escolheu, com quanta força ela se aplicava, o idioma da
    conta e a indicação de que nenhum texto foi escrito; essa chamada não leva nem a linha de nomes nem o pedido de rótulos descritos a seguir. Para uma entrada com texto, a partir da versão 1.14 a chamada leva também **uma linha de nomes**: no
    máximo os quarenta nomes de pessoas e lugares que você usou mais
    recentemente em entradas anteriores, na forma como você os escreveu (*Marta;
    minha irmã; o escritório*), para que a mesma pessoa ou o mesmo lugar seja
    reconhecido com o mesmo nome. A linha contém só nomes com pelo menos uma
    menção que você não tirou, cujas palavras continuam na sua entrada, numa
    entrada que a verificação de segurança não sinalizou; um nome além dos
    quarenta mais recentes também fica de fora. A chamada
    pede os rótulos com os trechos palavra por palavra, até três temas, quatro
    pessoas e três lugares. Isso roda **uma vez para cada entrada nova com
    texto**, em toda conta com as leituras com IA ligadas, seja qual for a versão
    do app que escreveu a entrada. Roda também uma vez em bloco, com até 40
    entradas dos seus 60 dias anteriores, mas só em dois momentos: quando uma conta
    assina o Tides+, e uma vez quando uma conta novinha é criada, onde o bloco não
    encontra nada porque nada foi escrito ainda. **Nenhuma conta que já existia em
    6 de setembro de 2026 teve um bloco rodado sobre o seu arquivo, e enquanto o
    Tides+ estiver desativado nenhuma pode** — com uma exceção: **uma única
    passagem, uma vez, pouco depois de a versão 1.14 ser publicada, sobre as
    entradas com texto dos noventa dias anteriores que já têm um registro, das contas que escreveram nos cinco dias anteriores à execução**
    (**Seção 3.7-bis**). Até a versão 1.8, este item dizia que o bloco também
    rodava "quando entra na sua conta e esse bloco ainda não rodou", o que dizia
    mais do que o que acontece; a **Seção 12** diz isso.
  - **A resposta a uma resposta sua (versão 1.14).** Só a primeira das até duas
    respostas de uma entrada recebe uma resposta gerada pela OpenAI. O que vai:
    **a sua entrada, na íntegra; a leitura que lhe foi mostrada nela (os
    parágrafos e a pergunta, se tinha uma); a sua resposta, na íntegra;** e o
    idioma em que a entrada foi escrita, com instruções fixas e três exemplos que
    são nossos. Nenhuma palavra de humor, nenhum clima, nenhuma entrada anterior,
    nenhum rótulo e nenhum campo com o seu nome; o que você escreveu na entrada,
    na leitura ou na resposta vai do jeito que está. O que volta são uma ou duas
    frases curtas devolvendo o que você disse, sem pergunta nenhuma. A segunda
    resposta é respondida por uma linha fixa, igual para todos em cada idioma, e
    nenhum modelo é chamado para escrever essa resposta; mas **as duas respostas
    vão à verificação de segurança da OpenAI** (**Seção 6.4-bis**), e a
    verificação de segurança é a única coisa para a qual a segunda é enviada. Ela só é oferecida
    enquanto as leituras com IA estiverem ligadas e só numa entrada que a
    verificação não sinalizou. Se não for possível falar com a OpenAI, ou se
    respostas demais estiverem sendo respondidas ao mesmo tempo, a primeira
    resposta também é a linha fixa. Uma resposta não é usada para fazer um registro nem um rótulo e nada se aprende com ela. **Antes de mostrar a primeira resposta do Tides, outra chamada à OpenAI a verifica com as suas próprias palavras.** Ela recebe a sua entrada, a sua resposta, o texto a verificar e o idioma, e a pergunta da leitura, se havia uma, com instruções fixas e exemplos nossos — nada mais da leitura, nenhuma palavra de humor, nenhum clima, nenhuma entrada anterior e nenhum rótulo. Um texto que a verificação não vê respaldado é escrito de novo, uma vez, de modo que uma resposta pode significar até duas chamadas de escrita e até duas de verificação. Se a verificação não puder ser concluída, decidem as nossas próprias verificações por regras, e se nenhum texto passar nelas usa-se a linha fixa. Nada da chamada de verificação é guardado com a sua entrada.

  - **O seu horóscopo semanal e a sua história natal (somente Android).** Nomes de signos, de
    planetas e de ângulos, nomes de aspectos e orbes, calculados a partir do
    seu mapa e do céu da semana. Nenhuma entrada, nenhuma palavra de humor,
    nenhum texto de registro — e nem a sua data, hora ou lugar de nascimento, apenas
    as posições do céu deduzidas deles.
  - **A ilustração semanal do céu (Android; sem dados pessoais seus).** Uma vez por semana, uma descrição escrita feita com a data e as posições do céu, com duas ilustrações fixas nossas como referência de estilo, vai ao serviço de imagens da OpenAI; a imagem pronta vai depois, sozinha, a um modelo da OpenAI que a verifica. Nenhuma das duas chamadas leva nada de nenhuma conta, e elas são feitas estando você com as leituras com IA ligadas ou não, porque nada sobre você entra nelas. A **Seção 3.6-bis** explica.
  - **Uma entrada falada (versão 1.16).** Só quando você toca em Falar, com as leituras com IA ligadas: **a gravação que você acabou de fazer** (um arquivo de áudio de até cinco minutos, no formato m4a) e uma dica do idioma que você usa (inglês, espanhol ou português). Nada mais: nem nome, nem e-mail, nem identificador de conta, nem coordenadas, nem dados de nascimento, nem texto. O que volta são as palavras. O modelo é hoje o `gpt-transcribe` da OpenAI, e podemos mudá-lo sob os termos do início desta seção. **Se você escreve em vez de falar, nada disso acontece e o fato de falar não envia nada à OpenAI.** Quando você salva a entrada, as palavras são uma entrada comum e são tratadas como qualquer texto que você digite: as chamadas acima se aplicam a elas se as leituras com IA estiverem ligadas. A **Seção 3.2-quinquies** diz por quanto tempo cada parte guarda a gravação.
  - **A verificação de segurança.** O texto do seu registro, ou uma resposta sua abaixo de
    uma leitura, e nada mais. Veja a **Seção 6.4-bis**.

  Até a versão 1.5.1, este item dizia que o texto do registro era a única
  coisa que enviamos, e citava a sua palavra de humor, a sua intensidade e o
  seu contexto de céu entre as coisas que não enviamos. Era falso, e a
  **Seção 12** diz desde quando.
- **Local do tratamento.** Estados Unidos.
- **Mecanismo de transferência.** O Acordo de Serviços público da OpenAI incorpora seu adendo de tratamento de dados, inclusive Cláusulas Contratuais Padrão da UE para transferências restritas. O DPA público indica a OpenAI Ireland Ltd. como parte contratante para clientes do EEE; essas requisições de API podem ser tratadas nos Estados Unidos. Não verificamos uma avaliação de impacto da transferência concluída nos registros desta versão e não afirmamos que exista. Limitamos os campos enviados e criptografamos a transmissão, mas texto livre pode identificar quem o escreveu. A base separada das transferências internacionais do Brasil continua em revisão interna (Seção 7.1).
- **O que a OpenAI faz com esses dados.** Conforme os termos da plataforma de
  API da OpenAI (na data de última atualização deste documento), as entradas e
  as saídas da API *não* são usadas para treinar os modelos da OpenAI. **Para as
  chamadas de texto descritas acima (modelos de linguagem e geração de imagens),** a OpenAI pode reter dados de requisição e de
  resposta da API por até **30 dias, para monitoramento de abuso**, antes de
  apagá-los. Nós **não** habilitamos retenção mais longa, **não** optamos por
  treinamento de modelos e **não** habilitamos o registro de chamadas de API do
  lado da organização. Não temos com a OpenAI um acordo de Zero Data Retention
  (ZDR); para essas chamadas de texto, a janela de 30 dias de monitoramento de
  abuso, portanto, se aplica ao nosso tráfego. **O serviço de fala para texto
  usado para uma entrada falada é diferente:** a tabela de retenção publicada
  pela OpenAI não indica para ele retenção para monitoramento de abusos nem
  como estado da aplicação (**Seção 3.2-quinquies**). A mesma tabela não indica
  retenção para monitoramento de abuso nem de estado da aplicação para
  `/v1/moderations`, a verificação de segurança (**Seção 6.4-bis**). Nós nos
  apoiamos nessa política. Se a política da OpenAI mudar de um jeito que afete de forma
  relevante esta divulgação, ou trocaremos de provedor, ou atualizaremos esta
  política e avisaremos você antes que a mudança entre em vigor.
- **Política de privacidade deles.** [openai.com/policies/privacy-policy](https://openai.com/policies/privacy-policy)

**Se você não quer que o que você escreve seja tratado pela OpenAI**, você tem
dois controles. (Uma gravação feita com Falar também é enviada à OpenAI; a **Seção 3.2-quinquies** explica como evitar isso.) Primeiro — e este é o mais limpo — você pode desligar as
leituras com IA por completo usando o controle **Leituras com IA** nos
**Ajustes**, em **Seus dados**. No Android, as leituras com IA vêm ligadas em uma conta nova, a menos que você as desligue. No iPhone você escolhe no primeiro uso antes de entrar no diário. Desligar o controle
interrompe daí em diante a leitura, o registro e os rótulos, as respostas às
respostas e a verificação de segurança descrita na **Seção 6.4-bis**, e a partir desse ponto
nada do que você escreve é enviado à OpenAI. Isso não afeta o tratamento que já ocorreu, e uma chamada que já está em andamento quando você desliga não é cancelada. Segundo, como medida por registro, você pode deixar o campo de texto vazio em qualquer registro que não queira enviar. Sabemos que a rota do campo
vazio não é um controle refinado; o controle nos Ajustes é o mecanismo
principal.

### 6.4-bis Triagem de segurança do que você escreve

**Em linguagem simples.** Um diário em que as pessoas escrevem como se sentem é,
de vez em quando, um lugar onde alguém em sofrimento real escreve isso. Nós
preferimos notar isso e colocar um número de telefone na sua frente a desviar o
olhar. Então, quando as leituras com IA estão ligadas, o Tides roda uma única
verificação estreita de segurança sobre o texto do registro que você escreve, e sobre cada
resposta que você escreve abaixo de uma leitura — procurando
apenas sinais de que você possa estar pensando em se machucar — e, se enxergar
esses sinais, mostra a você um card discreto com um jeito de alcançar um ser
humano de verdade que possa ajudar. Nenhuma pessoa no Tides lê o texto do seu registro. A
verificação guarda uma única anotação de sim/não no registro — nada além disso —
para que o app possa oferecer recursos de apoio e para que aquele registro nunca
volte a você mais tarde como lembrança. Você pode desligar as leituras com IA a
qualquer momento nos Ajustes, o que desliga também essa verificação.

**Como a verificação funciona.** Quando as leituras com IA estão ligadas, o texto do seu registro já está sendo enviado à **OpenAI** para gerar a
sua leitura do dia (**Seção 6.4**). Na mesma etapa, esse mesmo texto do registro
é passado ao **endpoint de segurança `/v1/moderations` da OpenAI**, para lê-lo em
busca de indícios de autolesão. **Com um registro, a verificação de segurança não acrescenta
nenhuma transferência nova de dados:** a única coisa enviada à OpenAI é o texto
do registro — uma parte do que a chamada da leitura já envia — e nada mais (sem
nome, e-mail, identificador de conta, dados de nascimento ou localização). Não há
pré-filtro separado no aparelho e não há uma segunda transferência condicional;
a leitura de moderação acontece sobre o texto que já ia para a OpenAI para a
leitura do dia.

**Respostas.** A partir da versão 1.14 você pode escrever uma resposta abaixo da
sua leitura (**Seção 3.7-quater**). Toda resposta é enviada ao endpoint de
segurança, sozinha e antes de se fazer qualquer outra coisa com ela; não vai nada
além do texto da resposta. Se a verificação a sinaliza, nenhuma resposta é escrita
para ela, nem pela OpenAI nem pela linha fixa; a resposta fica com a sua entrada,
marcada com o único valor de sim/não; o mesmo card de apoio é mostrado; e nenhuma
outra resposta é aceita nessa entrada. O indicador de uma resposta não é posto na
entrada, não muda o que se faz com a entrada e não é usado para mais nada. Como o
indicador da entrada, ele está na sua exportação.

**Quando a verificação não consegue terminar.** Se a verificação não pode ser
concluída — sem conexão, tempo esgotado, o serviço recusando o pedido — uma
entrada nova ou uma resposta segue, em geral, sem um achado de segurança
positivo: o indicador guardado é falso, e isso não distingue uma verificação
que falhou de um resultado negativo. Quando você edita uma entrada que já
existe, uma verificação que falhou deixa o indicador de segurança anterior como
estava. É uma verificação feita no melhor
esforço, não uma garantia de que alguém em sofrimento sempre será notado. Até a
versão 1.14 esta seção não dizia isso.

**O que fazemos com o resultado.** A verificação de moderação devolve um sinal
de sim/não e pontuações por categoria. Se ela indicar risco de autolesão, o app
mostra a você um card calmo dentro do app apontando para
**[findahelpline.com](https://findahelpline.com)** — um buscador sensível à
localização que lista linhas de apoio gratuitas e confidenciais no seu próprio
país e idioma — e convidando você a procurar você mesmo os serviços de emergência
da sua região se estiver em perigo imediato, em vez da leitura de IA para aquele
registro.

**Armazenamos o resultado de sim/não — e só isso — no registro.** O indicador
(`safetyFlag`) é um único valor verdadeiro/falso gravado na linha `MoodEntry`.
As pontuações por categoria **nunca** são armazenadas. O indicador armazenado é
usado para exatamente duas finalidades:

1. Mostrar a você o card de recursos de apoio descrito acima.
2. **Excluir permanentemente aquele registro de voltar a aparecer** — um registro
   sinalizado nunca é trazido de volta a você pelos recursos de aniversário ou
   de eco do céu. Um momento difícil deve ser seu para revisitar, nunca algo que
   o app lança sobre você.

Ele não é usado para mais nada: nem para anúncios, nem para traçar perfil, nem
para bloquear ou alterar qualquer funcionalidade, e nunca é compartilhado com
ninguém. O indicador não é um diagnóstico e nem sempre acerta — a verificação é
um classificador automatizado probabilístico, e pode errar nas duas direções.
**Se você acredita que um registro foi sinalizado por engano, escreva para
`hello@example.com` ("Privacy request" no assunto) e nós vamos limpar o
indicador** — esse é o seu direito de retificação nos termos do artigo 16 do
RGPD.

**Não exibimos nenhum número de emergência fixo no código.** Uma versão anterior
desse card nomeava um número de emergência específico com base no idioma do app
(por exemplo, 112 ou 192). Nós **removemos** isso. O Tides é usado em muitos
países, onde o número de emergência correto é diferente e não pode ser deduzido
com confiabilidade só a partir do idioma do seu app — o seu idioma não é a sua
localização. Em vez de arriscar mostrar a você um número que está errado para
onde você está, o card se apoia no buscador findahelpline.com, sensível à
localização (que se adapta ao seu país), e pede que você procure os serviços de
emergência da sua própria região. Como dito abaixo e nos Termos de Uso, **o
Tides não é um serviço de crise e não pode acionar serviços de emergência, uma
linha de apoio ou qualquer outra pessoa em seu nome.**

**As garantias.** Para a verificação de segurança:

- **Nenhum ser humano no Tides jamais vê o texto do seu registro ou o resultado.** A
  verificação é totalmente automatizada. Não há console, painel ou relatório de
  sinalizações — nenhuma superfície administrativa os mostra.
- **Apenas o indicador de sim/não é armazenado — nunca as pontuações.** O único
  `safetyFlag` verdadeiro/falso no registro é a totalidade do que guardamos. As
  pontuações por categoria e qualquer outra saída da verificação de moderação
  são descartadas e nunca são gravadas em lugar nenhum.
- **O texto do registro e o resultado da verificação nunca são gravados nos logs do nosso
  servidor.**
- **Isso nunca é enviado à Sentry** nem a qualquer outra telemetria. O nosso
  relator de falhas (**Seção 3.10**) não o recebe.
- **Não agregamos isso e não construímos perfil a partir disso.** Não compilamos
  um registro de quem foi sinalizado, com que frequência ou quando; o indicador
  vive apenas no próprio registro, e não rodamos consulta, relatório ou análise
  alguma sobre ele. Ele nunca é usado para publicidade, e nunca bloqueia nem
  altera o que o Tides oferece a você.

Isso **não** é uma decisão automatizada com efeitos jurídicos ou similarmente
significativos sobre você, nos termos do artigo 22 do RGPD. Em **C-634/21
*SCHUFA* (7 de dezembro de 2023)**, o Tribunal de Justiça decidiu que o artigo
22 é acionado quando um valor automatizado desempenha papel *determinante* numa
decisão que produz efeitos jurídicos ou afeta a pessoa de modo similarmente
significativo (naquele caso, uma pontuação de crédito que determinava se o
crédito seria concedido). Aqui não há decisão adversa dessa natureza: um
resultado positivo não nega serviço a você, não encerra contrato, não restringe
o uso do Tides e não aciona ninguém. As três únicas consequências dele são
mostrar a você um card acolhedor com uma linha de apoio, pular a leitura de IA
daquele único registro e, discretamente, impedir que aquele registro volte a
aparecer como lembrança — nenhuma é adversa, e nenhuma "afeta você de modo
similarmente significativo" no sentido de *SCHUFA*; a exclusão do reaparecimento
retém um lembrete opcional de memória, ela não remove o seu acesso ao próprio
registro, que continua plenamente visível na linha do tempo do Diário e na
sua exportação. **O Tides não é um serviço de crise e não pode acionar serviços
de emergência em seu nome** — veja os Termos de Uso, Seção 2.

**Dados de categoria especial (artigo 9º do RGPD), e a condição em que nos
apoiamos.** Duas coisas são de categoria especial aqui, não uma: o próprio
texto do registro e o sinal de autolesão dele derivado. Sob a leitura ampla que
o Tribunal de Justiça dá a "dados relativos à saúde" em **C-184/20 *OT* (1º de
agosto de 2022)** e **C-21/23 *Lindenapotheke* (4 de outubro de 2024)**, dados a
partir dos quais informações sobre saúde possam ser *inferidas* são dados do
artigo 9º — basta alguma probabilidade, e não certeza, da inferência, sendo
irrelevantes para essa classificação a nossa intenção e a exatidão da
inferência. Nessa análise, a condição apropriada para esta verificação é o
**artigo 9º, 2, a), do RGPD — consentimento explícito**, e desde a versão 1.12
é a condição em que nos apoiamos: o consentimento que você dá ao aceitar os
Termos de Uso e esta política, que descrevem esta verificação (**Seção
2-bis**).

No Android, as leituras com IA e a verificação de segurança associada vêm ligadas em uma conta nova, a menos que você as desligue. No iPhone, antes de qualquer tela do diário ou sincronização de registros, o Tides pede que você permita as leituras com IA ou continue sem elas. O app espera essa escolha da conta ser salva antes de abrir o diário. Depois você pode mudá-la nos Ajustes. A tela do iPhone identifica a OpenAI e os Estados Unidos e explica o que é compartilhado. Até a versão 1.12, este parágrafo dizia que não afirmávamos que essa escolha, nem a exclusão voluntária no Android, estabelecessem por si só uma hipótese do artigo 9º, 2, para texto de categoria especial ou para o indicador de segurança derivado, e que essa hipótese continuava sem resolução na nossa análise interna. Desde a versão 1.12, a condição é o consentimento explícito descrito na **Seção 2-bis**; o controle, em qualquer um dos dois celulares, é a forma de revogá-lo para o que você escrever a partir daí. Não nos apoiamos em interesses vitais do artigo 9º, 2, c). Seus registros continuam no diário com a IA desligada; o texto de novos registros não vai à OpenAI.

**Como desligar.** Você pode desligar as leituras com IA — e, com elas, esta
verificação de segurança — a qualquer momento usando o controle **Leituras com
IA** nos **Ajustes**, em **Seus dados**. Isso passa a valer de imediato para
registros novos.
Indicadores já armazenados em registros passados não são removidos pelo
controle: eles permanecem com aqueles registros até você excluir a sua conta, e
você pode nos pedir para limpar qualquer um deles a qualquer momento por e-mail
(a rota do artigo 16, acima). Desligar o controle não torna o uso do Tides mais
difícil e não acarreta nenhuma penalidade. Quando ele está desligado, nenhum texto de registro é enviado à OpenAI, a verificação de segurança não roda, e o Tides não
vai mostrar a você o card de linha de apoio com base no que você escreve.

- **Função.** Detectar, no momento, indícios de autolesão ou de crise suicida no
  texto do registro que você escreve ou numa resposta a uma leitura, para que o app possa
  oferecer uma linha de apoio. Verificar um registro pode sinalizar a entrada e
  impedir que ela volte a aparecer como lembrança. Verificar uma resposta pode
  mostrar o card de apoio e interromper novas respostas nessa entrada; ela não
  sinaliza a entrada nem muda se ela pode voltar a aparecer.
- **Provedor.** API da OpenAI (o endpoint `/v1/moderations`). Com um registro, o endpoint de moderação lê o texto como parte da mesma etapa da chamada que gera
  a leitura, e a verificação não transfere nenhum dado além do que a chamada da
  leitura já envia. Uma resposta é enviada ao endpoint sozinha, e a segunda
  resposta de uma entrada é enviada à OpenAI para esta verificação e para mais
  nada.
- **Local do tratamento.** Estados Unidos.
- **Mecanismo de transferência (UE → EUA).** O DPA da OpenAI descrito na Seção 6.4 inclui Cláusulas Contratuais Padrão da UE. Esta verificação usa o mesmo provedor e a mesma rota de transferência da leitura diária. A condição do artigo 9º dela é o consentimento explícito da **Seção 2-bis**; a questão separada do art. 33 da LGPD continua em revisão interna. Não verificamos uma avaliação de impacto da transferência concluída nos registros desta versão.
- **Mecanismo de transferência (Brasil → EUA, para usuários em pt-BR).** Enviar
  o texto do registro de um usuário brasileiro à OpenAI nos Estados Unidos também é uma
  transferência internacional nos termos dos **arts. 33 a 36 da LGPD**. Como o
  período de adequação da ANPD previsto na **Resolução CD/ANPD nº 19/2024**
  encerrou-se em **23 de agosto de 2025**, essa transferência precisa de um
  mecanismo válido: ou as cláusulas contratuais padrão da ANPD
  (*cláusulas-padrão*) incorporadas ao contrato da OpenAI, ou **consentimento
  específico e destacado para a transferência internacional, nos termos do art.
  33, VIII, da LGPD**, fornecido separadamente e nomeando expressamente a
  transferência para os Estados Unidos e os seus riscos. Desde a versão 1.12,
  o próprio tratamento de dados pessoais sensíveis se apoia no seu
  consentimento nos termos do **art. 11, I, da LGPD**, dado ao aceitar os
  Termos de Uso e esta política (**Seção 2-bis**). Essa aceitação não é dada
  separadamente dele, então não a apresentamos como o consentimento de
  transferência separado do art. 33, VIII, nem afirmamos tê-lo; o mecanismo
  de transferência continua em revisão interna. A **Seção 7.1** descreve os
  seus direitos sob a LGPD, e desligar o controle **Leituras com IA**
  interrompe qualquer transferência adicional do que você escreve.
- **Retenção na OpenAI.** Nós **não** temos acordo de Zero Data Retention. A tabela de retenção publicada pela OpenAI não indica retenção para monitoramento de abuso nem de estado da aplicação para `/v1/moderations`, e nos apoiamos nessa política publicada. A OpenAI **não** usa entradas de API para treinar os modelos dela. Não
  habilitamos retenção mais longa e não habilitamos o registro do lado da
  organização.
- **Retenção no Tides.** O único `safetyFlag` de sim/não é guardado com o
  registro ao qual pertence, até que aquele registro seja excluído ou até você
  excluir a sua conta (a cascata de exclusão remove o indicador junto com a
  linha). O app hoje não oferece a exclusão de registros individuais; você pode
  nos pedir para excluir um registro, ou para limpar o indicador dele, por
  e-mail, a qualquer momento (**Seção 8**). As pontuações por categoria nunca
  são retidas. O mesmo valor de sim/não numa resposta é guardado com a resposta. O
  indicador é incluído na sua exportação de dados (**Seção 8**).

### 6.5 Open-Meteo

A Open-Meteo faz duas coisas separadas para o Tides, e elas não enviam os mesmos
dados. Versões anteriores deste documento descreviam apenas a primeira e diziam
que a Open-Meteo recebe "apenas latitude e longitude". Essa era uma alegação de
exaustividade, e ela não era exaustiva.

- **Função um — a consulta de clima.** Quando você salva um registro, **o nosso
  servidor** pergunta à Open-Meteo qual é o clima na sua coordenada. Essa
  requisição é feita pelo servidor, não pelo seu celular, e carrega uma latitude
  e uma longitude e nada mais: nenhum identificador, nenhuma conta, nenhuma
  chave, nenhum cabeçalho que pudesse ligar a requisição a você, e nem o endereço
  de internet do seu aparelho. Para esse fluxo, a descrição antiga estava
  correta.
- **Função um, segundo tipo de requisição — o céu compartilhado.** Desde a
  versão 1.5 o nosso servidor faz um segundo tipo de consulta de clima, até
  quarenta vezes a cada meia hora, descrito por inteiro na **Seção 3.4**. Cada
  uma dessas requisições carrega **o ponto central de um quadrado da grade** de
  uns 55 quilômetros de lado: uma posição fixa de uma grade, não a sua
  coordenada e não a de nenhuma pessoa usuária. Ela não carrega mais nada, pela
  mesma razão e nos mesmos termos acima. O que fazemos com as respostas é
  contá-las; à Open-Meteo não é dito quantas contas há em um quadrado, nem quem
  elas são.
- **Função dois — a busca de nomes de lugares.** O mesmo serviço também roda uma
  busca de nomes de lugares, que o Tides usa sempre que você procura um lugar
  digitando — nos Ajustes, tanto para a sua **localização atual** quanto para o
  seu **local de nascimento**. (Até a versão 1.14 isto dizia "no primeiro acesso e
  nos Ajustes"; o primeiro acesso não pede mais nenhum dos dois.) Essa requisição é feita
  **pelo app no seu celular**, e carrega mais do que uma coordenada. Ela envia
  **o texto que você digitou** (a cada pausa, uma vez que você tenha digitado ao
  menos dois caracteres) e **o idioma da sua interface**; e, sendo uma requisição
  web comum a partir do seu aparelho, ela chega à Open-Meteo pela conexão de
  internet do seu próprio aparelho. Ela não envia nada da sua conta: nenhum
  identificador, nenhum nome, nenhum e-mail.
- **Por que a segunda merece ser nomeada.** Quando você está procurando o lugar
  em que nasceu, o texto que você digita *é* dado de nascimento por outra via —
  o nome da sua cidade natal, antes de você ter selecionado qualquer coisa (a
  **Seção 3.3** descreve o que armazenamos depois). Ele é mais sensível do que a
  coordenada em que acaba se transformando, e não foi divulgado até a versão 1.2.
- **Se a Open-Meteo é ou não suboperadora.** Versões anteriores diziam
  "provavelmente não, porque nenhum dado pessoal sai de nós". Esse raciocínio se
  sustenta para a consulta de clima e não se sustenta para a busca de lugares.
  Não temos acordo de tratamento de dados com a Open-Meteo — é uma API pública e
  gratuita, usada sem conta e sem chave —, então nós a listamos aqui, descrevemos
  os dois fluxos com exatidão, e não reivindicamos nenhuma garantia contratual
  que não tenhamos obtido.
- **Local do tratamento.** União Europeia (Alemanha).
- **Política de privacidade deles.** [open-meteo.com/en/privacy](https://open-meteo.com/en/privacy)

### 6.6 RevenueCat, Inc.

- **Função.** Gestão do direito de acesso da assinatura do **Tides+** (**Seção
  3.11**). Quando você compra, restaura ou renova uma assinatura do Tides+, o
  SDK da RevenueCat dentro do app valida a compra junto à loja em que você
  comprou — a App Store no iPhone, o Google Play no Android —, acompanha se o seu
  direito de acesso está ativo (inclusive entre reinstalações e aparelhos novos)
  e notifica o nosso servidor por webhook, para que a sua conta reflita o estado
  correto. A RevenueCat é usada da mesma forma nas duas plataformas, e o webhook
  nos diz de qual loja veio a compra.
- **O que a RevenueCat recebe.** Um **identificador pseudonimizado de usuário do
  app** — o ID da sua conta no Tides, uma sequência aleatória, que definimos como
  o "app user ID" da RevenueCat. Ele não é o seu nome nem o seu e-mail, e não
  enviamos nenhum dos dois. Além disso: o seu **histórico de compras e de direito
  de acesso** no Tides (qual plano, o tipo de período, os horários de renovação e
  de expiração), o **token de compra ou recibo da loja** necessário para validar
  a compra (um recibo da App Store no iPhone, um token de compra do Google Play
  no Android) e os **metadados de aparelho e de app** que o SDK envia por padrão
  (modelo do aparelho, versão do sistema operacional, versão do app, plataforma,
  localidade). Nós **não** enviamos conteúdo do diário, dados de nascimento,
  localização, dados de humor, nome ou e-mail, e **não** habilitamos a coleta
  opcional de identificadores de aparelho do SDK — nenhum Advertising ID e nenhum
  IDFA é lido ou enviado, em nenhuma das duas plataformas.
- **Local do tratamento.** Estados Unidos.
- **Mecanismo de transferência.** **Cláusulas Contratuais Padrão (SCCs)** nos
  termos da Decisão de Execução (UE) 2021/914 da Comissão. A RevenueCat
  disponibiliza as SCCs como salvaguarda de transferência de dados por meio do
  acordo de tratamento de dados dela, que, pelos próprios termos, passa a fazer
  parte do contrato de cliente da RevenueCat automaticamente — não exige
  assinatura separada. Os documentos publicados pela própria RevenueCat não
  reivindicam certificação no EU–US Data Privacy Framework, então não nos
  apoiamos nesse enquadramento para essa transferência. Para usuários no Brasil,
  esta é uma transferência internacional nos termos dos **arts. 33 a 36 da
  LGPD**; os dados envolvidos não são dados pessoais sensíveis nos termos do art.
  5º, II, da LGPD, e a transferência se apoia nas salvaguardas contratuais do
  acordo de tratamento de dados da RevenueCat.
- **Política de privacidade deles.** [www.revenuecat.com/privacy](https://www.revenuecat.com/privacy)

### 6.6-bis Resend, Inc. — a empresa que transporta o nosso e-mail

- **Função.** Envia as três mensagens nomeadas na **Seção 3.1**: um código para
  confirmar o seu endereço, um código para definir uma senha nova, e um aviso de
  que já existe uma conta naquele endereço. Isso é todo o serviço que ela presta
  para nós. Não é encanamento opcional que pudéssemos desligar mantendo o
  recurso: um login por e-mail sem transportadora de e-mail simplesmente não
  funcionaria.
- **O que ela recebe.** O endereço para onde a mensagem vai, a linha de assunto
  e o corpo com o código de seis dígitos. **Mais nada.** Nem o seu nome, nem os
  seus registros, nem uma palavra que você escreveu, nem o seu humor, nem os
  seus dados de nascimento, nem a sua localização, nem o identificador da sua
  conta, nem nada sobre como você usa o Tides. Ela não é informada se você já
  escreveu algum registro, e não tem como perguntar.
- **O que ela é.** Uma **suboperadora**: age sob nossas instruções para enviar
  as mensagens que pedimos. Os termos públicos da Resend incorporam um acordo
  de tratamento de dados sob o **artigo 28 do RGPD**; não afirmamos ter
  assinado um acordo separado.
- **Local do tratamento.** A Resend é constituída nos **Estados Unidos**.
  Seu serviço oferece uma região de dados europeia, mas não verificamos de
  forma independente nos registros desta versão qual região foi selecionada
  para esta conta. Portanto não prometemos que o endereço e a mensagem fiquem
  somente no EEE. O acesso da equipe dela a partir dos Estados Unidos é
  possível.
- **Mecanismo de transferência.** Os termos públicos da Resend incorporam seu DPA e as Cláusulas Contratuais Padrão da UE para transferências restritas pertinentes. Não verificamos uma avaliação de impacto da transferência concluída nos registros desta versão e não afirmamos que exista. A posição sobre o art. 33 da LGPD continua em revisão interna (Seção 7.1).
- **Por quanto tempo ela guarda uma mensagem.** Um serviço de envio guarda uma
  cópia do que enviou, por um prazo definido pela política dele, e pode também
  manter uma anotação dos endereços que retornaram erro, para não continuar
  escrevendo para eles. Enquanto essa cópia existe, o código dentro dela também
  existe — que é uma das razões pelas quais os códigos deixam de funcionar em
  questão de minutos, e não de horas.
- **Política de privacidade deles.** [resend.com/legal/privacy-policy](https://resend.com/legal/privacy-policy)

### 6.7 Apple Inc. e Google LLC — geocodificação, e por que ficam fora da lista acima

A **Railway (6.2)**, a **Sentry (6.3)**, a **OpenAI (6.4)**, a **RevenueCat
(6.6)** e a **Resend (6.6-bis)** são suboperadoras: partes que tratam os seus
dados por nossa conta, sob as nossas instruções, sob um contrato que diz isso. Esta última entrada não é
uma dessas — e, pelas razões dadas no início desta seção, também não o são os
dois provedores de login (**6.1** e **6.1-bis**) nem a Open-Meteo (**6.5**). Nós
a mantivemos dentro da Seção 6 em vez de escondê-la em outro lugar, porque um
leitor que procura *quem recebe os meus dados* olha aqui.

- **O que acontece.** Quando o Tides precisa do nome de uma cidade para uma
  coordenada, o sistema operacional do seu celular realiza a consulta e envia a
  coordenada à **Apple** (no iPhone, pelo CoreLocation) ou ao **Google** (em
  celulares Android que trazem o Google Play Services, que fornece o
  geocodificador que a própria plataforma não inclui). A **Seção 3.4** expõe
  exatamente o que é enviado, o que volta, o que guardamos disso, com que
  raridade acontece e como impedir por completo.
- **Por que são listados à parte.** Não temos acordo com a Apple ou com o Google
  cobrindo geocodificação. Não damos instruções, não podemos auditar e não
  podemos exigir eliminação. A requisição é feita pelo software do seu próprio
  celular, sob os termos que a Apple ou o Google já tem com você. Chamar
  qualquer um dos dois de suboperador afirmaria uma relação contratual que não
  existe — então, em vez disso, dizemos a você que eles recebem os dados, e
  dizemos com todas as letras que não podemos responder pelo que acontece com
  eles depois.
- **O contra-argumento, declarado em vez de escondido.** O Tides escolhe fazer a
  chamada e se beneficia da resposta, e uma leitura mais rigorosa poderia
  colocar a nós e ao fornecedor do sistema operacional numa responsabilidade
  compartilhada por essa etapa. Somos, no mínimo, o controlador da *decisão de
  perguntar* — que é por isso que a divulgação e a base legal dela ficam na
  **Seção 3.4**, sob o nosso próprio nome, em vez de serem deixadas aos
  documentos da Apple e do Google. O que não reivindicamos é um controle que não
  temos.
- **Local do tratamento.** Não verificável por nós. A Apple Inc. e a Google LLC
  são empresas dos Estados Unidos, e as duas também operam infraestrutura dentro
  da UE; qual delas responde a uma dada requisição de geocodificação não é algo
  que o app consiga ver.
- **Mecanismo de transferência.** Não podemos oferecer um para isso, e não vamos
  fingir o contrário. Veja a **Seção 11**.
- **Políticas de privacidade deles.** [apple.com/legal/privacy](https://www.apple.com/legal/privacy) ·
  [policies.google.com/privacy](https://policies.google.com/privacy)

### 6.8 A Apple aparece quatro vezes neste documento, em quatro papéis sem relação entre si

A Apple aparece aqui em mais lugares do que qualquer outra empresa, e os papéis
não têm quase nada a ver uns com os outros. Nós os mantemos separados de
propósito, porque o que a Apple consegue ver — e quem responde por isso — é
diferente em cada um:

1. **Distribuidora.** A Apple opera a App Store, que é como o Tides chega a um
   iPhone. Nada do seu diário está envolvido nisso.
2. **Merchant of record de uma compra do Tides+.** Se você assina no iPhone,
   você compra da Apple e não de nós; a Apple guarda os seus dados de pagamento
   e nós nunca os vemos (**Seções 3.11 e 6.6**).
3. **Destinatária de uma coordenada**, quando o seu celular a transforma no nome
   de um lugar (**Seções 3.4 e 6.7**). Essa requisição é feita pelo sistema
   operacional do seu próprio celular, não por nós.
4. **Provedora de identidade**, se você usa o Sign in with Apple (**Seções 3.1 e
   6.1-bis**).

A Apple **não é suboperadora dos seus dados do Tides em nenhum dos quatro**, e
em nenhum deles ela recebe uma única palavra escrita por você. Os dois únicos em
que a Apple fica sabendo qualquer coisa sobre o seu uso do Tides são o quarto —
que uma conta Apple entrou — e o segundo, que uma assinatura foi comprada.

Fora das partes nomeadas nesta seção, mais ninguém recebe os seus dados
pessoais. Se isso mudar, atualizaremos este documento e a data de **última
atualização**.

---

## 7. Os seus direitos

Sob o RGPD, você tem os seguintes direitos em relação aos seus dados pessoais.
Nós os honramos sem custo, em qualquer um dos três idiomas que o Tides oferece
(ES, PT-BR, EN), no prazo de um mês a contar do seu pedido (artigo 12, 3, do
RGPD).

- **Direito de acesso (artigo 15)** — pedir que digamos quais dados temos sobre
  você e receber uma cópia.
- **Direito de retificação (artigo 16)** — pedir que corrijamos dados inexatos. O
  seu nome é o único campo em que isso merece uma frase: se você entrou com a
  Apple, a Apple nos dá o seu nome uma única vez e nunca mais pode nos dar de
  novo, então **a sua própria edição em Ajustes → Conta → Nome é o caminho**, e
  um nome que você definir ali nunca é sobrescrito por um provedor (**Seção
  3.1**).
- **Direito à eliminação (artigo 17, o "direito a ser esquecido")** — pedir que
  apaguemos os seus dados. Usar **Excluir conta**, nos Ajustes, exerce esse
  direito diretamente.
- **Direito à limitação do tratamento (artigo 18)** — pedir que paremos de tratar
  os seus dados enquanto uma controvérsia é resolvida.
- **Direito à portabilidade dos dados (artigo 20)** — receber os seus dados em
  formato estruturado, de uso corrente e de leitura automática. **Exportar meus
  dados**, nos Ajustes, exerce esse direito diretamente; o formato é JSON.
- **Direito de oposição (artigo 21)** — opor-se a tratamento baseado em legítimo
  interesse. No caso do Tides há seis: os fluxos de relato de falhas e de
  medição de desempenho da Sentry, descritos na **Seção 3.10**, a contagem do
  céu compartilhado descrita na **Seção 3.4**, o registro da sua decisão
  sobre as perguntas opcionais descrito na **Seção 3.2-bis**, a contagem de
  se *O que o Tides vai percebendo* está ligado, descrita na **Seção
  3.7-ter**, o registro de qual versão do app você usa, descrito na **Seção
  3.8-ter**, e a página em que contamos como o Tides é usado, descrita na
  **Seção 3.15**. Não há controle interno no app para nenhum deles; você pode
  se opor por e-mail, e excluiremos o seu aparelho dos fluxos de falhas e de
  desempenho, excluiremos a sua conta da contagem do céu compartilhado,
  dessa contagem e da página, apagaremos o registro da sua versão do app e
  deixaremos de guardá-lo, e excluiremos o registro da decisão. A **Seção 3.2-bis** nomeia a única consequência que
  vale a pena conhecer antes de se opor a este último: sem o registro, a
  oferta das perguntas pode aparecer de novo.
- **Direito de não ficar sujeito a decisões automatizadas (artigo 22)** — o Tides
  não toma nenhuma decisão automatizada com efeitos jurídicos ou significativos
  sobre você. As leituras são informativas, não decisórias. Tudo o que a
  **Seção 3.2** lista como definição de perfil sob o **artigo 4º, 4)** —
  inclusive o desenho da tela **Você** e *O que o Tides vai percebendo*
  (**Seção 3.7-ter**) — *é*, sim, definição de perfil, e a Seção 3.2 diz isso
  sem rodeios. Nada disso é uma decisão automatizada: não concede nada, não
  retém nada, não precifica nada e não ordena você diante de ninguém.
- **Direito de revogar o seu consentimento (artigo 7º, 3)** — a qualquer
  momento, para tudo o que se apoia no seu consentimento, sem afetar o que
  foi feito antes. As formas, uma para cada coisa, estão na **Seção 2-bis**
  (o seu diário, as leituras com IA e *O que o Tides vai percebendo*) e nas
  seções dos dados de nascimento (**Seção 3.3**), das notificações (**Seção
  3.9**), do app Saúde da Apple (**Seção 3.2-quater**) e das perguntas
  opcionais (**Seção 3.2-bis**).

Você também tem o **direito de apresentar reclamação** a uma autoridade de
controle. A AEPD é a nossa; você também pode apresentar reclamação à autoridade
de controle do seu país de residência.

### 7.1 Se você está no Brasil (LGPD)

A **Lei Geral de Proteção de Dados brasileira (Lei nº 13.709/2018, "LGPD")**
garante a você um conjunto de direitos que espelha o do RGPD, com algumas
diferenças de redação. Em particular, nos termos do art. 18 da LGPD, você tem
direito a obter do controlador:

- A confirmação da existência de tratamento.
- O acesso aos dados.
- A correção de dados incompletos, inexatos ou desatualizados.
- A anonimização, o bloqueio ou a eliminação de dados desnecessários, excessivos
  ou tratados em desconformidade com a LGPD.
- A portabilidade dos dados a outro fornecedor de serviço ou produto, mediante
  requisição expressa.
- A eliminação dos dados pessoais tratados com o seu consentimento.
- A informação das entidades públicas e privadas com as quais realizamos uso
  compartilhado de dados (veja a **Seção 6**).
- A informação sobre a possibilidade de não fornecer consentimento e sobre as
  consequências da negativa.
- A revogação do consentimento.

**Dados pessoais sensíveis (art. 11 da LGPD).** Por precaução, tratamos o seu
diário, e o que o Tides calcula a partir dele sobre você, como dados pessoais
sensíveis referentes à saúde (**art. 5º, II**; **Seção 2-bis**). Desde a
versão 1.12, nos apoiamos no seu consentimento nos termos do **art. 11, I, da
LGPD**, dado ao aceitar os Termos de Uso e esta política. Os Termos
apresentam esse consentimento numa seção própria, que diz para que ele serve,
que ele se refere à sua saúde e que os seus dados são guardados e tratados
nos Estados Unidos. Você pode revogá-lo nos termos do **art. 8º, § 5º**,
pelas formas da **Seção 2-bis**. Você tem direito a saber o que significa
recusar (**art. 18, VIII**): o Tides não consegue guardar um diário para você
sem ele, então, se você escolher **Agora não** diante de uma versão
atualizada e não a aceitar em 30 dias, a sua conta é excluída; recusar ou
revogar só para as leituras com IA ou para *O que o Tides vai percebendo*
não muda mais nada no Tides.

**Transferência internacional dos seus dados (arts. 33 a 36 da LGPD).** Se você
usa o Tides no Brasil com as leituras com IA ligadas, o texto do seu registro é
transferido à OpenAI, nos Estados Unidos, para a leitura e para a verificação de
segurança (**Seções 6.4 e 6.4-bis**). Como o período de adequação da ANPD
previsto na **Resolução CD/ANPD nº 19/2024** encerrou-se em **23 de agosto de
2025**, essa transferência se apoia num mecanismo válido do art. 33: ou as
cláusulas contratuais padrão da ANPD (*cláusulas-padrão*), ou **consentimento
específico e destacado para a transferência internacional, nos termos do art.
33, VIII, da LGPD** — fornecido separadamente do consentimento para o tratamento
de dados sensíveis do art. 11, e nomeando expressamente a transferência para os
Estados Unidos e os seus riscos. O consentimento do art. 11 descrito acima é
dado com a sua aceitação dos Termos de Uso e desta política, e não
separadamente dela, então não o apresentamos como o consentimento de
transferência separado do art. 33, VIII, nem afirmamos tê-lo: o mecanismo de
transferência continua em revisão interna. Até a versão 1.12, este parágrafo
dizia também que o controle **Leituras com IA** era uma exclusão voluntária
(*opt-out*), e não o consentimento que o art. 11 contempla; o art. 11 agora
tem resposta acima. Desligar o controle interrompe qualquer transferência
adicional do que você escreve. Não nos apoiamos na exceção
de "proteção da vida" (art. 11, II, "e"), que pressupõe que o consentimento não
possa ser obtido.

**O indicador de segurança armazenado.**
Como descrito na **Seção 6.4-bis**, o Tides armazena o resultado de sim/não da
verificação de segurança como um `safetyFlag` no registro. Nos termos do **art.
5º, II, da LGPD**, esse indicador armazenado é *dado pessoal sensível* (dado
referente à saúde), assim como é dado do artigo 9º sob o RGPD. Ele é guardado
com o registro até você excluir a sua conta, é incluído na sua exportação de
dados, e você pode nos pedir para limpar um indicador que acredite estar errado
(art. 18, III, da LGPD — correção de dados inexatos) escrevendo para
`hello@example.com`. A retenção desse registro sensível se apoia no
consentimento do art. 11, I, descrito acima.

**O céu compartilhado, sob a lei brasileira.** A contagem descrita na **Seção
3.4** se apoia, para quem usa o Tides no Brasil, no **legítimo interesse
(art. 7º, IX, da LGPD)**, com a ponderação feita nos termos do **art. 10**. A
avaliação escrita que está por trás dela fica disponível a pedido. A LGPD não
enquadra isso como um direito de oposição nos termos do artigo 21 do RGPD, mas
o **art. 18, § 2º** permite que você se oponha a tratamento fundado em base
legal diversa do consentimento quando entender que a lei não foi cumprida — e,
independentemente disso, atenderemos a qualquer pedido de ficar de fora da
contagem, venha de onde vier: escreva para `hello@example.com`. Nada
nessa contagem é uma transferência internacional além do que a **Seção 11** já
descreve: a única coisa que sai do nosso servidor é o ponto central de um
quadrado da grade, que não pertence a ninguém, enviado à Open-Meteo na União
Europeia.

**O que o Tides vai percebendo, sob a lei brasileira.** As conclusões
descritas na **Seção 3.7-ter** são avaliações automatizadas dos seus próprios
registros. Elas se apoiam no seu consentimento nos termos do **art. 11, I, da
LGPD**, dado nos termos daquela seção e que passa a valer quando você liga o
recurso; desligar o revoga (**art. 8º, § 5º**) e as apaga na hora. O **art.
20 da LGPD** dá a você o direito de solicitar a revisão de decisões tomadas
unicamente com base em tratamento automatizado que afetem os seus
interesses, inclusive as que definem aspectos da sua personalidade. Essas
conclusões não decidem nada, mas são sobre você, então consideramos que o
direito se aplica. **Nem tanto** deixa uma frase de lado na hora, desligar o
recurso apaga todas, e você pode escrever para `hello@example.com` e
nos pedir para revisar uma. A **Seção 3.7-ter** expõe os critérios: o que é
lido, por quanto tempo e como uma conclusão se fecha. Elas ficam no nosso
servidor nos Estados Unidos; a situação da transferência internacional é a
indicada na **Seção 11**.

A autoridade brasileira de proteção de dados é a **Autoridade Nacional de
Proteção de Dados (ANPD)** — [www.gov.br/anpd](https://www.gov.br/anpd).

### 7.2 Se você está na Califórnia (CCPA / CPRA)

O Tides não atinge os limiares de receita ou de volume que nos tornariam uma
"business" sujeita à California Consumer Privacy Act ("CCPA") / California
Privacy Rights Act ("CPRA"). Ainda assim, a título de transparência: **não
vendemos nem compartilhamos as suas informações pessoais** na acepção que esses
termos têm sob a CCPA, e não praticamos publicidade comportamental entre
contextos.

---

## 8. Como exercer os seus direitos

Para os direitos que já embutimos no próprio app:

- **Exportar meus dados** — Ajustes → Seus dados → *Exportar meus dados*. Gera
  um arquivo JSON contendo o perfil da sua conta, todos os seus registros de
  humor, os instantâneos de clima e do céu, os sonhos, as escolhas sobre ensaios
  salvos, as leituras geradas que guardamos e seu contexto (incluindo histórias
  natais e horóscopos históricos do Android, se houver), os registros de memória,
  suas respostas às perguntas opcionais da **Seção 3.2-bis**, o que *O que o
  Tides vai percebendo* guarda para você e o registro de quando você o ligou e
  desligou (**Seção 3.7-ter**), o registro dos Termos de Uso e desta política
  que você aceitou (**Seção 2-bis**), as versões do app que a sua conta já
  usou (**Seção 3.8-ter**), os rótulos (com os trechos palavra por palavra e se
  você os tirou), as escolhas sobre fios e as respostas com as suas respostas
  (**Seção 3.7-quater**) e — em cada registro —
  o valor do `safetyFlag` descrito na **Seção 6.4-bis**. O indicador
  aparece explicitamente em cada registro (`true` ou `false`), em vez de ficar de
  fora; o arquivo de exportação traz uma nota `fieldNotes.safetyFlag` explicando,
  em linguagem simples, o que o valor significa e o que ele não significa (não é
  um diagnóstico, nem sempre acerta, e nunca é compartilhado). O arquivo passa
  pela tela de compartilhamento do sistema, para que você possa salvá-lo onde
  quiser. **A exportação não é criptografada; qualquer pessoa com o arquivo pode
  ler os seus registros. Guarde-o em algum lugar em que você confie.** Se você
  usou antes no Android os recursos baseados em dados de nascimento, a
  exportação em JSON também inclui os dados de nascimento, o mapa e o
  contexto do mapa por registro que ainda estiverem na sua conta. O app para
  iPhone não mostra esses campos antes de entregar o arquivo JSON à tela de
  compartilhamento do sistema.

  **O que o arquivo de exportação não contém.** O JSON inclui as categorias
  de dados guardados enumeradas acima, mas não os cálculos
  transitórios que não conservamos separadamente. Também não inclui os dados
  internos que ficam por baixo da sua conta: os identificadores de login que o Google ou a Apple nos
  deu, o token de revogação da Apple (**Seção 3.1**), os registros das suas
  sessões (**Seção 3.8**), os registros de vida curta dos códigos da **Seção
  3.8-bis** o livro-razão de eventos de assinatura (**Seção 3.11**), nem a marca de versão da extração e a impressão digital que cada registro de memória leva (**Seção 3.7-bis**). Esses
  também são dados pessoais, e o seu **direito de acesso do artigo 15** os
  alcança, ainda que o botão não os alcance — então, se você quiser outros
  registros omitidos, escreva para `hello@example.com` e responderemos ao
  seu pedido de acesso. Preferimos dizer a você onde o botão para a deixar o
  arquivo sugerir que é a totalidade do que temos.

  **Uma coisa nós não vamos enviar para você, e o motivo.** Se você tem uma
  senha do Tides, guardamos um hash de mão única dela (**Seção 3.1**). Isso é
  dado pessoal, e não estamos fingindo o contrário — mas é o único item que nos
  recusaremos a colocar numa exportação ou na resposta a um pedido de acesso.
  Entregá-lo daria a quem recebesse o arquivo algo com que atacar a sua conta
  com calma, e faria o mesmo com você se o pedido não tivesse vindo realmente de
  você. Achamos que retê-lo é para o que servem o **artigo 15, 4**, e o
  **considerando 63**. Todo o resto sobre ele contamos de bom grado: que ele
  existe, para que serve, como é protegido (**Seção 9**), por quanto tempo é
  guardado (**Seção 5**) e que ninguém fora do nosso banco de dados jamais o
  viu. **As datas ao lado dele nós damos se você pedir** — quando o seu endereço
  foi confirmado e quando a senha foi definida pela última vez — porque isso diz
  algo verdadeiro e não custa nada a você.

  **Um valor da exportação é derivado, e não armazenado, e você deveria saber
  qual.** O campo `astrologyEnabled` da sua exportação informa se a camada
  astrológica está *efetiva* — isto é, o interruptor ligado **e** uma data, um
  horário e um local de nascimento completos (**Seção 3.3**) — e não a resposta
  que você deu. Então, se você consentiu e deixou o horário de nascimento em
  branco, o arquivo diz `false` onde a sua conta registra um sim. O seu direito
  do **artigo 15** alcança também a resposta armazenada: peça e diremos o que a
  conta de fato guarda.
- **Excluir dados de nascimento (Android)** — Ajustes → Dados de nascimento →
  *Excluir dados de nascimento*. No iPhone esse controle não aparece; escreva para `hello@example.com` se sua conta ainda tiver dados de nascimento antigos do Android e você quiser apagá-los. Este é o mecanismo de revogação de
  consentimento descrito na **Seção 3.3**: um controle de pressionar e
  segurar que apaga a sua data, horário e local de nascimento, e as
  coordenadas e o mapa derivados deles, e exclui o texto da história
  natal gerado a partir desse mapa. Ele roda imediatamente e não pode
  ser desfeito. Ele não exclui a sua conta, os seus registros nem mais
  nada — veja a **Seção 3.3** para saber exatamente o que ele deixa
  intacto.
- **O que o Tides vai percebendo** — Ajustes → Seus dados → *O que o Tides
  vai percebendo*. Ligar é o seu consentimento; desligar o revoga e **apaga
  na hora tudo o que ele tinha percebido**, como descreve a **Seção
  3.7-ter**. Isso não pode ser desfeito.
- **Excluir conta** — Ajustes → Seus dados → *Excluir conta*. A sua conta é removida do banco de dados ativo de imediato. É também a forma de revogar o seu consentimento para o próprio
  diário (**Seção 2-bis**); escrever para nós dizendo que revoga tem o mesmo
  efeito.

**As suas respostas às perguntas opcionais (Seção 3.2-bis) não têm um botão
próprio.** Elas vão embora quando a sua conta vai. Se você quiser que elas
sumam por conta própria — antes, ou sem excluir mais nada —, escreva para nós e
diga isso. Não perguntamos por quê, excluímos em vez de esconder e não tocamos
em mais nada do que você tem no Tides.

**O registro da sua decisão sobre essas perguntas é outra coisa, e tem um
caminho próprio.** Ele não é coberto pela sua permissão, então retirar a
permissão não o retira; ele se apoia em legítimo interesse, e o jeito de
encerrá-lo é se opor pelo **artigo 21**, por e-mail. Nós o excluímos. Leia
antes os últimos parágrafos da **Seção 3.2-bis**, porque excluí-lo também
encerra o que ele fazia por você: é a razão pela qual as perguntas não são
oferecidas a você de novo.

**Excluir uma entrada também não tem botão.** Escreva para nós e diga qual
entrada. Excluímos: a própria entrada, com o seu instantâneo do clima; as
respostas escritas abaixo dela e as respostas que lhes foram dadas; os rótulos
dela, e qualquer rótulo que nenhuma outra entrada sua mencione; a escolha sobre
o fio dela; o registro de memória; as leituras escritas para ela; a frase dela que a leitura de outro dia cita, quando a leitura a vincula à entrada; o vínculo pelo qual um fio mantido em outro
dia foi retomado a partir dela; e os registros que *O que o Tides vai percebendo*
guarda como prova ligada a essa entrada. Não reescrevemos o que não está ligado a
uma única entrada: as conclusões que *O que o Tides vai percebendo* tirou, a
carta semanal, qualquer texto de padrões elaborado a partir de várias
entradas e o texto gerado de outra leitura que reaproveita palavras da entrada sem vínculo com ela. *O que o Tides vai percebendo* apaga as suas conclusões quando você o
desliga, e excluir a sua conta remove tudo.

Para todo o resto (opor-se ao relato de falhas, pedir que corrijamos algo, pedir
que limitemos o tratamento, apresentar uma dúvida etc.):

- Escreva para `hello@example.com`. Por favor, coloque "Privacy request" no
  assunto; por favor, inclua o endereço de e-mail associado à sua conta do Tides.

Buscamos responder no prazo de um mês a contar do recebimento de um pedido,
conforme exige o artigo 12, 3, do RGPD. Se o seu pedido for complexo, podemos
prorrogar esse prazo por mais dois meses e diremos a você por quê.

Se não conseguirmos verificar que o pedido vem do titular da conta, podemos
pedir que você confirme a partir do endereço de e-mail associado à sua conta. Se
esse endereço for um encaminhamento do **Hide My Email** da Apple, ou se por
outro motivo você não puder escrever a partir dele, avise — vamos pedir, em vez
disso, algo que só o titular da conta saberia, em vez de recusar um direito seu
por causa de como você escolheu entrar (**Seção 3.1**).

---

## 9. Segurança

Adotamos medidas técnicas e organizacionais razoáveis para proteger os seus
dados:

- **Transporte.** Todo o tráfego entre o app Tides, o servidor do Tides e os
  nossos suboperadores passa por HTTPS / TLS.
- **Em repouso.** O banco de dados Postgres é criptografado em repouso pela
  Railway. Os refresh tokens que mantêm você conectado ao Tides (**Seção 3.8**)
  são armazenados como hashes de mão única; o token em texto puro nunca é
  persistido no nosso servidor.
- **A sua senha, se você tiver uma.** Armazenada como um hash de **scrypt** com
  um sal aleatório único para você e com uma marca de versão que carrega os
  parâmetros do hash, para que ele possa ser fortalecido mais adiante sem
  trancar ninguém para fora. O scrypt é escolhido em vez de um hash simples de
  propósito: ele é deliberadamente lento e deliberadamente exigente em memória,
  para que quem levasse o nosso banco de dados inteiro não pudesse simplesmente
  percorrer a toda velocidade um dicionário de senhas comuns. Ele é de mão única
  — não existe chave que o reverta, e nenhuma versão deste documento jamais
  descreverá uma. A senha em si nunca é escrita no nosso banco de dados, nunca é
  escrita num log, e não fica em memória além do instante necessário para
  verificá-la. O que você pode fazer e nós não podemos fazer por você: não
  reutilize uma senha que você usa em outro lugar. Um hash protege a senha; ele
  não pode proteger uma senha que já vazou do serviço de outra pessoa.
- **Os códigos de seis dígitos.** Armazenados também como um hash de mão única
  **com chave**, nunca como o número que enviamos (**Seção 3.8-bis**). A chave
  fica no ambiente do nosso servidor, e não no banco de dados, então uma cópia
  do banco por si só não a carrega. Um número de seis dígitos é pouca coisa para
  ser protegido só por hash, e preferimos dizer isso a deixar a palavra "hash"
  fazer mais trabalho do que ela pode: o que de fato protege um código é que ele
  deixa de funcionar em questão de minutos e só pode ser tentado poucas vezes
  antes de ser recusado.
- **A única exceção deliberada a isso, nomeada em vez de enterrada.** Se você
  entrou com a Apple, o **token de revogação** descrito na **Seção 3.1** é
  armazenado como a Apple o emitiu — sem hash, e sem criptografia adicional da
  nossa parte. Ele não pode receber hash: o propósito inteiro dele é ser
  reenviado à Apple quando você excluir a sua conta, e um hash de mão única não
  pode ser reenviado. O que o protege é a criptografia em repouso do próprio
  banco de dados, o TLS em trânsito e o limite de acesso abaixo — e nada além
  disso. Ele nunca é usado para autenticar ninguém, nunca é enviado ao seu
  aparelho e nunca é lido por nenhuma outra parte. Expomos a exceção aqui para
  que a frase acima não fique de pé como se cobrisse tudo o que há no servidor.
- **Acesso.** Apenas Tiago Oliver Pinheiro Oliveira tem acesso administrativo ao
  banco de dados. Os consoles dos suboperadores (Sentry, Google Cloud, Railway,
  OpenAI, Resend) são protegidos por autenticação de dois fatores.
- **Segredos.** No aparelho, os seus tokens de autenticação ficam no
  armazenamento seguro criptografado do próprio celular, por meio do
  `expo-secure-store` — o **Keychain** no iPhone, o **Android Keystore** no
  Android. No Android, o manifesto bloqueia as permissões de armazenamento
  externo, para que o app não possa gravar dados acidentalmente num local
  compartilhado; no iPhone, o armazenamento de um app é confinado ao sandbox
  dele pelo sistema operacional.

Nenhum sistema é cem por cento seguro. Se algum dia tomarmos conhecimento de um
incidente de segurança com dados pessoais que possa acarretar risco aos seus
direitos e liberdades, notificaremos a AEPD em até 72 horas, conforme exige o
artigo 33 do RGPD, e notificaremos você diretamente, sem demora injustificada,
conforme exige o artigo 34 do RGPD.

---

## 10. Crianças e idade

O Tides é para pessoas a partir de **16 anos**. Essa é a idade mínima dos
Termos de Uso desde a versão 1.7 deles, e vale onde quer que você more. É um
piso nosso, definido por precaução porque o seu diário pode conter
informações sobre a sua saúde (**Seção 2-bis**). É a idade que o **artigo 8º
do RGPD** fixa quando um país não escolheu outra mais baixa, fica acima da
idade em que a lei espanhola permite que uma pessoa consinta sozinha com um
serviço online (**14 anos**, **artigo 7 da LOPDGDD**), e fica acima da idade
abaixo da qual o **art. 14 da LGPD** exige, no Brasil, o consentimento de um
dos pais. Até a versão 1.12 desta política, a idade mínima era de 13 anos.

**Não verificamos a idade de ninguém.** Você confirma que tem 16 anos ou mais
ao entrar, ou ao aceitar uma versão atualizada dos Termos de Uso e desta
política. Quando você nos dá uma data de nascimento, a roda de data dos
**Ajustes** não aceita nenhuma que faça você ter menos de 16 anos. Até a versão
1.14 isto dizia que a roda parava nos 13 anos; ela para nos 16 desde que o
mínimo passou a ser 16, na versão 1.12. Até a versão 1.14 dizia também que a
roda ficava no primeiro acesso, que não tem mais nenhuma. Dá-la é opcional, então é
um limite sobre um valor que você escolhe nos dar, e não uma checagem que nós
façamos. Se uma data de nascimento que você nos deu indica que você tem menos
de 16 anos, o Tides não oferece *O que o Tides vai percebendo* (**Seção
3.7-ter**) nem as perguntas opcionais (**Seção 3.2-bis**).

**Se você criou a sua conta antes da versão 1.12 e tem menos de 16 anos**,
você não pode aceitar os Termos de Uso e esta política atualizados. Você pode
exportar o seu diário (**Seção 8**) e excluir a sua conta, ou escolher
**Agora não**, depois do que a sua conta é excluída 30 dias mais tarde
(**Seção 2-bis**).

Não guardamos conscientemente dados de ninguém com menos de 16 anos. Se você
é pai, mãe ou responsável e acredita que temos dados de alguém com menos de
16 anos, escreva para `hello@example.com` e excluiremos a conta.

---

## 11. Transferências internacionais

Os seus dados são tratados fora do Espaço Econômico Europeu no nosso servidor e banco de dados da Railway nos Estados Unidos; também podem chegar aos outros destinatários da **Seção 6**:

- **Google LLC** (Sign-In) — Estados Unidos, sob o **EU–US Data Privacy
  Framework** (o Google é participante certificado do DPF).
- **Apple Inc.** (Sign in with Apple, só no iPhone) — Estados Unidos. Duas das
  três requisições que o nosso servidor faz à Apple carregam algo que se
  relaciona a você: a troca do seu código de autorização de uso único no seu
  primeiro login, e a chamada de revogação quando você exclui a sua conta
  (**Seções 3.1 e 6.1-bis**). Cada uma carrega um token que identifica, para a
  Apple, uma conta Apple que a Apple já conhece; nenhuma carrega nada do que
  você escreveu. **Não temos Cláusulas Contratuais Padrão com a Apple para isso,
  e não confirmamos de forma independente se a Apple Inc. é participante
  certificada do EU–US Data Privacy Framework — então não reivindicamos nenhum
  dos dois.** Isso é uma lacuna que estamos nomeando, nos mesmos termos da
  entrada de geocodificação abaixo, e não uma salvaguarda que estejamos
  afirmando. Se você preferir que o seu login não se apoie numa posição que não
  verificamos, o Google Sign-In também é oferecido no iPhone, e ele se apoia na
  certificação do Google no Data Privacy Framework, nomeada acima.
- **OpenAI** (leitura diária com IA, verificação das respostas a respostas e verificação de segurança; a escrita de uma gravação quando você fala uma entrada; chamadas astrológicas apenas no Android; a ilustração semanal do céu, que não leva dados pessoais) — as requisições de API podem ser tratadas nos Estados Unidos. O Acordo de Serviços público incorpora um DPA com Cláusulas Contratuais Padrão da UE. Não verificamos uma avaliação de impacto da transferência concluída. Desde a versão 1.12, a condição para os dados sensíveis é o consentimento explícito da Seção 2-bis; a questão do art. 33 da LGPD continua em revisão interna (Seções 6.4, 6.4-bis e 7.1).
- **RevenueCat, Inc.** (gestão de direitos de acesso do Tides+ inativo) — Estados Unidos. Seus termos públicos incorporam um DPA com Cláusulas Contratuais Padrão da UE. O Tides+ não tem tela de compra ativa no iPhone; veja a Seção 6.6.
- **Resend, Inc.** (e-mail da conta) — empresa dos Estados Unidos; não verificamos de forma independente a região de armazenamento selecionada para esta conta e o acesso da equipe dela a partir dos Estados Unidos é possível. Seus termos públicos incorporam um DPA com Cláusulas Contratuais Padrão da UE. Não verificamos uma avaliação de impacto da transferência concluída; veja a Seção 6.6-bis.
- **Railway** (servidor e banco de dados Postgres) — Estados Unidos (`us-west2`, Califórnia), inclusive dados da conta, do diário, sonhos, escolhas sobre ensaios e *O que o Tides vai percebendo*. Não verificamos um DPA/SCC firmado com a Railway nem um mecanismo do art. 33 da LGPD para esta implantação. O modelo público de DPA da Railway afirma não haver dados de categoria especial; sua adequação aos textos do diário e às possíveis inferências de saúde do Tides continua sem solução.
- **Sentry** — União Europeia (Frankfurt); nenhuma transferência para fora do
  EEE.
- **Open-Meteo** — União Europeia; nenhuma transferência para fora do EEE. Isso
  cobre todos os fluxos descritos na **Seção 6.5**: a consulta de clima que o
  nosso servidor faz na sua própria coordenada, as consultas do céu
  compartilhado que o nosso servidor faz nos pontos centrais dos quadrados da
  grade (**Seção 3.4**) e a busca de nomes de lugares que o seu celular faz.

Há mais uma divulgação que pertence a esta seção, ainda que não seja uma
transferência feita por *nós*, porque uma coordenada chegando a uma empresa dos
Estados Unidos é uma questão transfronteiriça, seja qual for o rótulo que o
destinatário carregue:

- **Apple Inc. e Google LLC** (transformar uma coordenada no nome de um lugar —
  **Seções 3.4 e 6.7**). A coordenada é enviada pelo sistema operacional do seu
  celular, não por nós e não pelo nosso servidor. As duas empresas estão
  estabelecidas nos Estados Unidos e as duas também operam infraestrutura na UE;
  não conseguimos ver qual delas responde a uma dada requisição. Como isso não é
  tratamento realizado sob as nossas instruções, **não existem Cláusulas
  Contratuais Padrão entre nós e nenhuma das duas empresas para isso, e não há
  mecanismo de transferência que possamos apresentar mediante pedido.** Isso é
  uma lacuna que estamos nomeando, não uma salvaguarda que estejamos
  reivindicando. A Google LLC é certificada no EU–US Data Privacy Framework — a
  base em que nos apoiamos para o Sign-In, acima —, mas não confirmamos de forma
  independente se essa certificação cobre uma requisição de geocodificação do
  sistema, e não fazemos nenhuma afirmação sobre a posição da Apple Inc. aqui. O
  que podemos dar a você, em vez disso, é o meio de evitar a divulgação por
  completo, que a **Seção 3.4** descreve: não conceda permissão de localização e
  digite o seu lugar em vez de tocar em *Usar minha localização*.

Você pode pedir uma cópia do mecanismo de transferência em que nos apoiamos para
qualquer um dos suboperadores acima escrevendo para `hello@example.com`.

---

## 12. Alterações nesta política

Esta é a versão **1.16.1**. A data da última atualização acima vale para os três idiomas.

**O que mudou na 1.16.1.** As mudanças abaixo e correções que descrevem a interpretação provisória da leitura do dia, os rótulos que ela recebe e guarda, a entrada de origem mais antiga de um fio retomado, o login com senha e o registro de requisições do servidor. Essas correções descrevem tratamentos existentes; não introduzem novas coletas, destinatários ou finalidades e não mudam nenhum dos seus direitos.

- **Falar uma entrada passa agora sempre pela OpenAI (Seção 3.2-quinquies, Em resumo, Seções 3.12, 6.4 e 11).** A versão 1.16 descrevia duas maneiras de escrever uma entrada falada: no seu celular, onde o áudio não saía dele, e pela OpenAI. A primeira foi retirada. Sempre que você toca em Falar, a gravação é enviada pelo nosso servidor à OpenAI para ser escrita, e Falar é oferecido só enquanto as leituras com IA estão ligadas. Todo o resto é como a 1.16 descrevia: não armazenamos nem registramos a gravação nos nossos servidores, a tabela de retenção publicada pela OpenAI informa que esse serviço não retém conteúdo para monitoramento de abusos, as palavras só se tornam entrada quando você salva, o limite diário de 15 minutos e os seus registros não mudam, e o Tides deixa de pedir a permissão de reconhecimento de fala do iPhone. **Por que nenhum novo aviso é devido.** A versão de Falar que a 1.16 descrevia no dispositivo nunca esteve disponível para uma conta comum: Falar só estava ligado para a conta da pessoa que dirige o Tides, e a versão do app que o introduz não foi publicada. O aviso do app para a 1.16 ainda não foi mostrado a ninguém, e agora diz que a gravação é enviada à OpenAI. O aviso existente da 1.16, quando mostrado, e a informação exibida antes da gravação agora descrevem a função exclusivamente na nuvem.
- **Correções.** Duas afirmações de versões anteriores estavam inexatas e são corrigidas aqui. Primeira, um pedido repetido da mesma gravação nem sempre evita um segundo envio à OpenAI: o cache de dez minutos das palavras devolvidas pode perder uma entrada (após uma falha, quando está cheio ou quando o nosso servidor reinicia), e então a gravação pode ser enviada novamente e é contada de novo no limite diário (**Seção 3.2-quinquies**). Segunda, o glossário nomeava a Railway, a Sentry, a OpenAI e a RevenueCat como suboperadoras; a Resend, descrita na **Seção 6.6-bis**, também é uma.
- **Palavras.** O app passa a usar uma palavra para cada coisa: o que você escreve é uma **entrada**, o que o Tides devolve sobre uma entrada é uma **leitura**, e a peça que o Tides escreve uma vez por semana é a **carta**. O controle em **Ajustes → Seus dados** que se chamava **Reflexões com IA** agora se chama **Leituras com IA**, e a escolha do primeiro uso no iPhone diz **Permitir leituras com IA**. Esta versão troca as palavras para combinar, em toda esta política, exceto neste histórico. Não muda nada sobre o que coletamos, quem recebe, para quê, por quanto tempo guardamos ou os seus direitos: o mesmo controle faz a mesma coisa e cobre o mesmo tratamento de antes. Ela também corrige três afirmações que já eram inexatas na 1.16 e antes. Primeira: a verificação da resposta a uma réplica recebe também a pergunta da leitura, quando a leitura fazia uma; tínhamos dito que não recebia a leitura (**Seções 3.7-quater, 6.4 e Em resumo**). Segunda: a carta semanal envia o texto de cada entrada como foi escrito, mas encurtado com reticências onde for preciso para caber num limite compartilhado de 3.500 caracteres para a semana, nem sempre por inteiro (**Seção 6.4**). Terceira: a tabela de retenção publicada pela OpenAI não indica retenção para monitoramento de abuso nem de estado da aplicação para o endpoint da verificação de segurança (`/v1/moderations`), então os 30 dias que tínhamos indicado para ele não se aplicam (**Seções 6.4 e 6.4-bis**). Nenhuma das três muda o que decidimos enviar, a quem ou para quê. A primeira nomeia mais um item que a chamada já levava, ao mesmo destinatário e com a mesma finalidade; a segunda e a terceira descrevem menos dados e menos retenção do que tínhamos dito. As versões do app publicadas antes desta ainda mostram os nomes antigos. Nas entradas abaixo, que mantêm as palavras que usavam quando foram escritas, **Reflexões com IA** é o controle que agora se chama **Leituras com IA**, uma **reflexão semanal** é a carta semanal, e uma **reflexão** ou uma **frase de reflexão** são as palavras de uma entrada. Pela regra do fim desta seção, a mudança de palavras é uma correção de terceiro dígito e nenhum novo aviso no app é devido por ela.

**O que mudou na 1.16.** Você pode falar uma entrada, e esta versão descreve o que isso envia e guarda. A versão 1.16 é uma versão principal e traz aviso no app, porque acrescenta um caminho pelo qual algo que você diz pode chegar à OpenAI e que as versões anteriores não tinham.

**O que o Tides faz agora.**

- **Falar uma entrada** (nova **Seção 3.2-quinquies**; **Em resumo, Seções 3.12, 5, 6.4 e 11**). No registro você pode falar em vez de digitar. (Como publicada, esta versão descrevia também uma via em que o áudio ficava no seu celular; a versão 1.16.1 a retirou antes que chegasse a qualquer conta comum, e agora a gravação é sempre enviada, como diz a Seção 3.2-quinquies.) Com as reflexões com IA ligadas, a gravação é enviada pelo nosso servidor à OpenAI para ser escrita; o Tides não a armazena nem a registra nos seus servidores, e a tabela de retenção publicada pela OpenAI informa que o serviço de transcrição não retém conteúdo para monitoramento de abusos nem como estado da aplicação. As palavras vão para a caixa da entrada e se tornam um registro salvo só quando você salva; palavras ainda não salvas podem ficar no celular como explica a Seção 3.2. A permissão do microfone é pedida só na primeira vez que você usa Falar. O nosso servidor guarda, por até dois dias, uma contagem dos segundos que você mandou escrever, com a hora em que o nosso servidor aceitou uma gravação enquanto ela é escrita, e um registro curto de cada gravação que aceita enviar à OpenAI, sem o identificador da sua conta, para aplicar um limite de 15 minutos de fala por dia, contado sobre a duração que mede de cada gravação, e um limite de gravações escritas ao mesmo tempo. O nosso servidor guarda também as palavras devolvidas na memória, com uma chave de pedido, por até dez minutos a partir do início do pedido, para que um pedido repetido possa reutilizá-las enquanto essa entrada de cache continuar disponível (caso contrário, a gravação pode ser enviada novamente à OpenAI). A via pela OpenAI chega às contas em etapas.

**Correções.**

- A **Seção 3.12** dizia que o Tides não solicita nem lê o microfone. Isso vale até você tocar em Falar, e o item agora diz isso.

**O que mudou na 1.15.1.** Uma correção e uma frase.

- **A Seção 3.7-ter** agora distingue a escolha diária do servidor das versões anteriores, que mostram até duas frases por vez.
- **A Seção 3.4** agora diz que, quando um registro é enviado ao app, nosso servidor calcula a partir do lugar salvo e do horário dele a hora local em que foi escrito, só para que o app escolha a imagem decorativa do registro.

A primeira corrige uma frase que não era exata para algumas versões do app. A segunda nomeia um uso de dados que já tínhamos, que não guarda nada de novo, não envia nada a ninguém e não muda nenhum dos seus direitos. Pela regra no fim desta seção, ambas são correções de terceiro dígito, e nenhum novo aviso no app é devido.

**O que mudou na 1.15.** As notificações são oferecidas em outro lugar, as respostas passam a ser verificadas com as suas próprias palavras, uma IA desenha uma ilustração semanal do céu e várias frases são corrigidas.

**O que o Tides faz agora.**

- **Uma ilustração semanal do céu** (nova **Seção 3.6-bis**; **Seções 2, 5, 6.4 e 11**). No Android, com a astrologia ligada, uma vez por semana o Tides faz um modelo de imagens da OpenAI desenhar uma ilustração do céu daquela semana, igual para todo mundo e sem nenhum dado sobre você; uma segunda chamada a verifica. O seu celular a baixa do nosso servidor, que recebe a semana e o endereço de rede do celular. Ela é ligada por etapas; até lá o app mostra as suas ilustrações fixas. O card de compartilhar não a usa.
- **As notificações são oferecidas uma única vez, na página de um dia recém-salvo** (**Seções 3.9 e 4**). O primeiro acesso não tem mais uma etapa de Notificações. As mesmas três linhas são oferecidas uma vez, no fim da página do dia de um registro que você salva depois de abrir o Tides pela primeira vez. As linhas, a frase sob cada uma, o fato de só o lembrete diário começar ligado, o limite compartilhado e a regra de que nada é guardado como ligado até você tocar em **Salvar** e o aparelho permitir continuam como estavam. Uma conta criada com uma versão anterior que não tinha terminado o primeiro acesso anterior também a recebe, uma vez; nada do que ela tivesse escolhido muda. O app guarda no celular três marcas de uma só palavra para isso (**Seções 3.9 e 5**).
- **Uma verificação de cada resposta com as suas palavras** (**Em resumo, Seções 3.7-quater e 6.4**). Quando a OpenAI escreve a primeira resposta a uma resposta sua, até duas chamadas a mais a verificam com a sua entrada e a sua resposta antes que você a veja. A descrição da 1.14 não dizia isso.

**O que o app mostra.**

- **A cidade deixou de aparecer na página do dia** (**Seção 3.4**). Continua guardada com o registro e na sua exportação; as versões anteriores do app ainda a mostram.
- **O primeiro acesso não pede mais um nome** (**Seção 3.1**). Você pode acrescentar um em Ajustes → Conta → Nome.
- **O card do horóscopo semanal** agora traz uma ilustração do céu noturno escolhida pela semana, no lugar de uma pequena lua (**Seção 3.13**). Ela não sai do seu mapa nem dos seus dados.

**Correções.**

- **A Seção 3.13** dizia que o card ficava sobre uma pequena lua e não listava tudo o que ele traz. A lista agora está completa.
- **A Seção 3.3** dizia que, ao excluir os seus dados de nascimento, todo o resto da sua conta continua exatamente como está. A exclusão também apaga a nossa cópia em cache do texto geral do céu do dia.
- **A Seção 12, versão 1.14,** dizia que o app mostra o lugar na linha de lugar do dia. Ele não faz mais isso.
- **A Seção 6.4** nomeava modelos que já não escreviam a leitura do dia e não nomeava o que verifica as respostas. Agora descreve cada tarefa sem vincular as informações a um modelo específico.
- **O resumo de mudanças mostrado no app** descrevia a data de nascimento como a nossa barreira de idade. Ela não é uma (**Seção 10**).

**Por que uma versão principal nova, com aviso.** Esta versão descreve um uso novo da OpenAI (uma imagem desenhada a partir do céu, sem nada sobre você), uma chamada a mais sobre as suas palavras (a verificação de cada resposta, que envia de novo à OpenAI a sua entrada e a sua resposta) e um lugar novo para o convite às notificações. Isso muda como os seus dados são usados, então, pela regra do fim desta seção, você vê a tela com **Aceitar** e **Agora não**. Nenhuma empresa nova recebe nada: a OpenAI já recebe o que a **Seção 6.4** lista. Uma versão do Tides lançada antes desta não consegue mostrar a tela nem o convite e continua funcionando; você é perguntado na primeira vez que abrir uma versão que consiga.

**O que mudou na 1.14.** O Tides agora lê mais do que você escreve e mostra mais disso de volta, e o primeiro acesso ficou mais curto. Esta versão descreve as duas coisas e corrige várias frases que não eram exatas.

**O que o Tides guarda e envia quando você escreve.**

- **A leitura do dia é escrita de outro jeito** (**Seções 3.7 e 6.4**). Ela não leva mais uma comparação com a sua entrada anterior e alguns fatos das suas entradas anteriores. Recebe até duas passagens curtas de entradas anteriores dos últimos sessenta dias, palavra por palavra, quando compartilham um tema com a de hoje, e os títulos, as aberturas e as perguntas das suas últimas leituras. Pode citar de volta uma frase dessas passagens. É guardada em partes, com um valor sim/não que indica se tratou o dia como um dia muito difícil (uma leitura da nossa lista de alternativas é guardada como um título e um corpo).
- **Rótulos em cada dia e um fio mantido** (nova **Seção 3.7-quater**, **Seções 3.2 e 3.7-bis**). O Tides tira de uma entrada alguns rótulos (temas, pessoas, lugares), cada um com o trecho curto, palavra por palavra, em que se apoia, e os mostra na página do dia, onde você pode tirar qualquer um. Os nomes de outras pessoas de quem você escreve podem virar rótulos (**Seção 3.2**). A chamada que faz o registro envia também, numa linha só, os nomes e lugares que você usou em entradas anteriores. Isso acontece no nosso servidor com toda entrada que você escreve com as reflexões com IA ligadas, seja qual for a versão do app que a escreveu.
- **Respostas** (**Seções 3.7-quater, 6.4 e 6.4-bis**). Você pode responder a uma leitura, até duas vezes. A primeira resposta pode ser escrita pela OpenAI a partir da sua entrada, da leitura e da sua resposta, e então devolve o que você disse sem pergunta nenhuma; uma linha fixa é usada no lugar dela quando o provedor falha ou o Tides não tem capacidade naquele momento, e uma resposta sinalizada não recebe resposta; a segunda é sempre uma linha fixa que nenhum modelo escreve. As duas respostas passam primeiro pela verificação de segurança.
- **Uma passagem sobre entradas anteriores, uma vez** (**Seção 3.7-bis**). Pouco depois de esta versão ser publicada, as entradas com texto dos noventa dias anteriores que já têm um registro são enviadas mais uma vez à OpenAI, para receber rótulos, das contas que escreveram nos cinco dias anteriores à execução.
- **Uma reflexão mais longa e mais palavras não salvas no seu celular** (**Seção 3.2**). Uma reflexão agora pode ter até 5.000 caracteres, e as palavras não salvas ficam guardadas no seu celular em quatro situações em vez de uma, mais um armazenamento próprio para as palavras de um sonho em conflito.

**O que o app mostra, e o que ele guarda no celular** (**Seções 2, 3.2, 3.2-ter, 3.3 a 3.7-quater, 3.9 e 6.4**).

- A tela que nas versões anteriores do app e deste documento se chamava **Journey** (**Viaje**, **Caminho**) agora se chama **Journal** (**Diario**, **Diário**). O nome muda em todo o documento; nada do que ela guarda mudou por isso.
- **O céu.** A página do céu a que se chega pelos Ecos agora é a página de astrologia, e a porta dela só aparece quando a astrologia está em vigor. Os cartões da lua, da luz, do calor e da sala saíram das versões atuais do app. O clima, a lua, a luz e o lugar continuam sendo guardados com cada registro e estão na sua exportação, e o app os mostra só onde dizem alguma coisa (numa leitura, num padrão, na linha de lugar do dia). O céu da sala da **Seção 3.4** continua sendo calculado quando uma versão anterior o pede; as novas já não o pedem.
- **A reflexão semanal** é escrita para toda conta com as reflexões com IA ligadas, em qualquer um dos dois celulares (**Seção 6.4**). Ela nunca foi limitada ao Android; este documento dizia somente Android. O iPhone agora a mostra quando ela foi escrita sem a camada de astrologia.
- **Sonhos** (**Seção 3.2-ter**): até 5.000 caracteres; o controle se chama **Sonhos**; o Diário o oferece uma vez; as palavras de um sonho que conflita com outro salvo ficam guardadas no celular num armazenamento próprio. Nada dos sonhos chega à OpenAI.
- **Uma segunda via para os ajustes de astrologia no Android** (**Seção 3.3**): um cartão nos Ecos.
- **O registro de memória** guarda uma impressão digital de mão única da reflexão da qual saiu (**Seção 3.7-bis**). Os **Ecos** listam os seus últimos temas, com as palavras em que cada um se apoia, as suas pessoas e lugares como nomes, e até dois fios em aberto (**Seção 3.7-quater**).
- **As notificações** (**Seção 3.9**) agora são descritas a partir do que o app faz: o que dispara **Novidades nos Ecos**, que **Um momento para escrever** é planejado no máximo uma vez por dia e deixado de fora nos dias com um aviso lunar programado, e o limite compartilhado.
- **A passagem única sobre entradas anteriores** só alcança as contas que escreveram nos cinco dias anteriores à execução (**Seção 3.7-bis**).

**Primeiro acesso e notificações** (**Seções 3.3, 3.9, 4 e 6.5**). O primeiro acesso não pergunta mais sobre astrologia, dados de nascimento nem a sua localização; essas escolhas são feitas nos Ajustes, e o compositor pede a localização quando você escreve. A etapa de Notificações mostra três linhas e só o lembrete diário começa ligado. Os avisos de fase da lua e de algo novo nos Ecos compartilham um único orçamento de dois por semana, e nunca os dois no mesmo dia local; o lembrete diário é planejado no máximo uma vez por dia e deixado de fora nos dias com um aviso lunar programado.

**Correções.**


- A **Seção 3.7-bis** dizia que o registro "contém cinco coisas e mais nada" e que a sua reflexão não está nele. Ele também leva uma marca da versão da extração, e os rótulos guardados ao lado dele contêm trechos palavra por palavra.

- A **Seção 3.1** dizia que você escolhe o idioma e o tema no primeiro acesso. O idioma é tirado do seu celular e os dois são mudados nos Ajustes.
- A **Seção 10** dizia que a roda de data de nascimento fica no primeiro acesso. Ela fica nos Ajustes, e para nos 16, como desde a versão 1.12.
- A **Seção 6.4 e a lista "Em resumo"** diziam que o seu nome, o seu e-mail, a sua conta, os seus dados de nascimento e as suas coordenadas nunca vão à OpenAI. Não os acrescentamos como campos próprios, mas o que você escreve pode contê-los, e vai do jeito que está.
- A **Seção 3.9** dizia que o Tides se limita a no máximo uma notificação por dia. Ela não diz mais isso: os avisos de fase da lua e de algo novo nos Ecos compartilham um orçamento semanal, e o aviso de signo da lua e o lembrete diário ficam fora dele.

- A **Seção 6.4-bis** não dizia o que acontece quando a verificação de segurança não consegue terminar. Agora diz.
- **Várias frases diziam "até esta versão"** e agora nomeiam a versão a que se referiam.

**Por que uma versão principal, com aviso.** Esta versão guarda coisas novas sobre você (rótulos, trechos, nomes de pessoas e lugares, respostas), envia coisas novas à OpenAI (passagens das suas entradas anteriores, nomes, as suas respostas) e lê mais uma vez as suas entradas anteriores. Isso muda o que coletamos e como é usado, então, pela regra do fim desta seção, você vê a tela com **Aceitar** e **Agora não**. Nenhuma empresa nova recebe nada: a OpenAI já recebe o que a **Seção 6.4** lista. Uma versão do Tides lançada antes desta não consegue mostrar a tela, e você é perguntado na primeira vez que abrir uma que consiga; os rótulos são tirados no nosso servidor de toda entrada, seja qual for a versão que a escreveu, então quem usa uma versão anterior os tem guardados sem vê-los.

**Mais quatro correções, feitas aqui.** Elas foram preparadas como uma versão 1.13.1 à parte, um terceiro dígito sem aviso no app, porque não mudam nada do que coletamos, nem quem recebe, nem nenhum dos seus direitos. A versão 1.14 é publicada na mesma entrega, então a 1.13.1 nunca foi publicada e elas são feitas aqui.

- A **Seção 3.7-bis** dizia que o registro de memória é produzido pela mesma chamada à OpenAI que escreve a sua leitura do dia. Ele é produzido por uma chamada própria, feita junto com ela.
- A **Seção 6.4** nomeava `gpt-4o-mini`. A leitura do dia e o registro rodam em `gpt-4.1-mini`, e a reflexão semanal, o horóscopo semanal e a história natal em `gpt-4.1`.
- A **Seção 10** dizia que a roda da data de nascimento para nos 13 anos. Ela para nos 16, e é assim desde a versão 1.12.
- As **Seções 2-bis, 3.2-bis, 3.2-ter, 3.3, 3.7-bis, 3.7-ter, 3.14, 5 e 8** descreviam backups do banco de dados e um prazo de até 30 dias em que o que foi excluído sairia deles. Essas frases foram retiradas. O que esta política diz sobre a exclusão continua como estava: os seus dados são removidos do banco de dados ativo de imediato (**Seção 5**).

**O que mudou na 1.13.** Duas coisas: um dado novo que guardamos, e uma
página que esta política já deveria ter descrito há muito tempo.

**Qual versão do app você usa.** Cada requisição que o app faz já levava a
plataforma e o número da versão. Agora nós os guardamos na sua conta, uma
linha para cada plataforma e versão, com a primeira e a última vez em que a
vimos, para sabermos quando uma versão antiga do Tides deixou de ser usada
antes de mudarmos algo de que ela precisa. A nova **Seção 3.8-ter** explica:
ele se apoia no nosso legítimo interesse, está na sua exportação, você pode
se opor a ele e ele é apagado junto com a sua conta.

**A página em que contamos como o Tides é usado.** Desde junho de 2026, uma
página privada que só o Tiago usa conta como o Tides é usado, a partir dos
registros que ele já guarda, e lista as contas com a atividade de cada uma.
Esta política não a descrevia. O resumo do topo e a **Seção 3.12** diziam que
não medimos retenção nem uso de recursos, que não construímos funis nem
coortes e que as únicas contagens que fazemos são duas sobre *O que o Tides
vai percebendo*. A página contava retornos e coortes semanais desde junho de
2026, e funções ligadas e primeiros registros desde setembro de 2026; desde
junho, contava também as palavras de humor e as intensidades, e listava o
endereço de e-mail, a atividade e o signo solar de cada conta. Essas frases
foram falsas durante todo o tempo em que estiveram publicadas. Esta versão
acrescenta à página contagens de sonhos, de registros de memória, de
conjuntos de respostas às perguntas e de *O que o Tides vai percebendo*,
nenhuma das quais aparece quando descreveria de uma a quatro pessoas, e a
última versão do app que cada conta usou. A nova **Seção 3.15** explica tudo:
o que ela conta, o que esconde quando os números são pequenos, a lista de
contas, o que ela nunca lê (nenhuma reflexão, nenhum sonho, nenhuma resposta
e nunca o indicador de segurança), as bases em que se apoia e como ficar de
fora. A **Seção 3.7-ter** agora nomeia as contagens sobre *O que o Tides vai
percebendo* como elas são feitas, que não são as duas que ela dizia que
poderíamos fazer. As **Seções 2-bis, 3.2-bis, 3.2-ter, 3.7-bis, 3.8, 3.10,
3.12, 3.14, 7 e 8**, e o resumo do topo, mudam para combinar.

**Por que é uma versão nova, com aviso, e não um terceiro dígito.** Agora
guardamos algo novo sobre você, a versão do app que você usa, e a página lê o
que tratamos como informação sobre a sua saúde para uma finalidade que esta
política não tinha nomeado. As duas coisas mudam o que coletamos e como é
usado, então, pela regra do fim desta seção, você vê a tela com **Aceitar** e
**Agora não**. Nenhuma empresa nova recebe nada, e nada novo é enviado a
ninguém.

**Quatro correções vêm junto.** O resumo do topo dizia "até esta versão" sobre
uma mudança feita na versão 1.8; agora ele nomeia a 1.8. Ele também dizia
"Não vendemos nem compartilhamos os seus dados"; agora diz que não os
vendemos nem os compartilhamos para publicidade, e remete à **Seção 6** para
saber quem os recebe. A **Seção 2-bis**, que descrevia a tela só para a
versão 1.12, agora a descreve para a versão que perguntar. E a **Seção 3.8**
listava "uma string opcional de user-agent" entre o que uma sessão guarda; o
Tides nunca preencheu esse campo, e a seção agora diz isso.

**O que mudou na 1.12.** Duas coisas mudam no funcionamento do Tides, e esta
política muda com elas. Uma é como você concorda com o que ela descreve; a
outra é um recurso novo e opcional.

**Como você concorda, e as informações sobre a sua saúde que estão no seu
diário.** Até esta versão, esta política apoiava o seu diário só no contrato
(artigo 6º, 1, b), do RGPD) e dizia abertamente, nas **Seções 3.2, 3.2-ter,
3.7-bis, 6.4-bis, 7.1 e 11**, que não tinha resolvido a condição separada
para as informações sobre a saúde que o seu diário pode conter (artigo 9º do
RGPD; art. 11 da LGPD). Esta versão a resolve. Por precaução, tratamos o seu
diário, e o que o Tides calcula a partir dele sobre você, como informação
sobre a sua saúde, e a condição em que nos apoiamos é o seu **consentimento
explícito**, dado ao aceitar os Termos de Uso e esta política. Uma conta nova
o dá ao entrar. Uma conta criada antes desta versão vê, uma vez, uma tela no
app que explica o que mudou, com **Aceitar** e **Agora não**. **Agora não**
deixa você ler o seu diário por 30 dias, e depois a sua conta é excluída.
Agora guardamos um registro de qual versão você aceitou e quando, e da data
em que você escolheu **Agora não**. A nova **Seção 2-bis** expõe tudo isso,
inclusive como revogar; as seções que chamavam essa condição de não resolvida
agora remetem a ela. Não mudou o que esta política diz sobre as
transferências para fora do EEE e do Brasil, nem sobre onde fica o nosso
servidor.

**O que o Tides vai percebendo.** Um recurso novo, desligado até você ligar.
Com as semanas, ele olha os seus registros em busca de alguns tipos de
mudança e devolve cada um a você como uma frase com que você pode se
identificar ou que pode deixar de lado. A nova **Seção 3.7-ter** diz o que
ele lê (a palavra de humor que você escolhe, onde ela fica no dial, quando
você fez o registro e os temas dos seus registros de memória, nos 180 dias
anteriores), o que ele guarda (as conclusões, os registros em que cada uma
se apoia, as suas respostas, quais frases foram mostradas a você e a escolha
do dia para **Ecos**), que só você o vê e nenhuma IA participa, que desligar
o apaga na hora, o que a sua exportação contém, e as duas contagens de todo
o Tides que podemos fazer sobre ele. O registro de memória (**Seção
3.7-bis**) ganha um terceiro uso, os temas que ele contém. A **Seção 3.2** o
lista como uma quarta coisa calculada a partir das suas entradas, e as
**Seções 3.2-bis, 3.2-ter, 3.10, 3.12, 5, 7, 7.1, 8 e 11** mudam de acordo.

**A idade mínima passa a ser 16 anos** (**Seção 10**). Era 13.

**Por que é uma versão principal, com aviso.** Ela muda a condição em que nos
apoiamos para o seu diário, acrescenta tratamentos sobre você e dados que
guardamos, e acrescenta um jeito de uma conta terminar: a exclusão 30 dias
depois de **Agora não**. Nada novo é enviado a ninguém, e nenhuma empresa
nova recebe nada.

**Uma pequena correção vai junto.** Na **Seção 3.2-ter** havia uma nota de
redação entre colchetes antes da frase sobre alterar um sonho no mesmo dia.
Ela foi removida; a frase já era verdadeira, e a versão em inglês nunca teve
essa nota.

**O que mudou na 1.11.1.** Duas correções. A primeira é do tipo que este
documento já teve de fazer antes: um trecho que dizia a você que algo não era
guardado.

A **Seção 6.4**, em *Ao lado da sua entrada*, dizia que a linha de fatos
tirados das suas próprias entradas anteriores que vai com a sua leitura do
dia "não é guardada", e a **Seção 3.2** dizia que ela "não é armazenada como
nada próprio". Não guardamos a linha tal como foi enviada. Guardamos, sim,
os fatos que ela contém. Desde que esses fatos passaram a ir com a sua
leitura do dia, na versão 1.10, cada leitura de uma reflexão escrita é
guardada com o contexto a partir do qual foi escrita (**Seção 3.7**), e esse
contexto os contém: há quantos dias você escolheu pela última vez a mesma
palavra de humor, e se aquilo foi também no mesmo período do dia ou com o
mesmo tipo de tempo; se as suas três últimas entradas foram sentidas com
mais ou com menos força que a de hoje; e a palavra-chave curta de um assunto
que apareceu nas entradas deste mês, e em quantas delas. Eles são mantidos
enquanto a leitura for mantida, estão na sua exportação e são excluídos com
a entrada ou com a sua conta. As **Seções 3.2, 3.7 e 6.4** agora dizem isso.
O resumo do começo deste documento só nomeava duas coisas derivadas das suas
entradas e guardadas, e agora nomeia também esses fatos. Também corrige a
afirmação de que o desenho em si é guardado: o celular o calcula cada vez. A
**Seção 3.7** também descrevia o contexto guardado de uma leitura do dia
como a sua entrada e o contexto do céu daquele dia; agora nomeia também o
momento em que você escreveu e a comparação com uma entrada anterior, que
também eram guardados com ela. Também esclarece o contexto diferente
guardado quando a reflexão fica vazia.

A segunda está na **Seção 3.2**, que dizia que não extraímos inferências de
saúde além da verificação de segurança, e que essa verificação é o único
ponto em que extraímos da sua reflexão um sinal relevante para a saúde.
Nenhuma das duas coisas era exata. O registro de memória da **Seção
3.7-bis**, que este documento já tratava como dados do artigo 9º, é derivado
da sua reflexão, e uma das linhas curtas das telas **Diário** e **Ecos**
compara as suas palavras de humor recentes com as anteriores. As duas frases
agora dizem isso. Nada do que coletamos mudou.

**Por que um terceiro dígito e não um dos primeiros.** Pela regra do fim
desta seção, as duas são correções: cada uma descreve um tratamento que já
acontecia e estava mal descrito. Nenhuma muda nada do que coletamos, de quem
recebe, de por quanto tempo é mantido nem de quais são os seus direitos. Os
fatos que vão ao lado da sua entrada já eram guardados no mesmo lugar, pelo
mesmo tempo, antes desta versão. O registro de memória e a linha das telas
**Diário** e **Ecos** já eram feitos antes desta versão do mesmo jeito que
depois dela, e este documento já tratava o registro de memória como dados do
artigo 9º. Então: um terceiro dígito, e nenhum aviso dentro do app.

**O que mudou na 1.11.** As Seções 2 e 3 agora descrevem a diferença entre plataformas: o app para iPhone é um diário sem astrologia nem etapas de dados de nascimento; a camada opcional de astrologia mencionada em outros pontos se aplica só ao Android. A escolha inicial no iPhone sobre compartilhar dados de registros com a OpenAI é separada do padrão ligado no Android. As Seções 3.2-ter, 3.2-quater e 3.14 descrevem o diário de sonhos opcional, a escrita opcional no app Saúde e as escolhas sobre ensaios. A Seção 3.4 agora nomeia o lugar aproximado e a luz guardados num registro novo, a busca mais precisa do nome no celular e o ponto arredondado enviado a nós. Também corrigimos as cópias locais dos registros e os widgets. As questões pendentes do artigo 9º do RGPD e do art. 11 da LGPD são nomeadas sem serem apresentadas como resolvidas.

**Correção de uma afirmação anterior sobre o armazenamento.** As versões até a 1.10 diziam que o servidor e o banco de dados Postgres da Railway estavam na região `eu-west` da UE. O manifesto atual de produção indica `us-west2`, na Califórnia, Estados Unidos. As Seções 3, 6.2 e 11 agora indicam esse local. Não verificamos um DPA/SCC assinado com a Railway nem um mecanismo de transferência do art. 33 da LGPD para esta implantação, então não afirmamos que exista. A afirmação no histórico da 1.9.2, abaixo, de que a localização na UE havia sido verificada estava errada; ela permanece como histórico com esta correção expressa. Trata-se de um fato descoberto, não de uma nova mudança de lugar dos dados.

**Versão anterior 1.10.** A data de **última atualização** está no topo deste
documento.

**O que mudou na 1.10.** A sua leitura do dia agora é escrita a partir de
mais céu e de alguns fatos sobre as suas próprias entradas anteriores, e a
partir de menos do que ia antes. A **Seção 6.4** é alterada para dizer
exatamente o que viaja agora para a OpenAI com ela, e esta entrada é o
relato simples.

**O que vai agora, e antes não ia.** O tempo em volta de você, em palavras e
não em números — o que o céu estava fazendo, a temperatura e a sensação
térmica, o vento, se a pressão estava subindo ou caindo — e a fase da lua; o
dia da semana e a hora local em que você escreveu, e a que distância isso
ficou do nascer ou do pôr do sol; uma linha que compara esse tempo com o da
sua entrada anterior; e uma linha com no máximo três fatos simples tirados
das suas próprias entradas: quando você escolheu pela última vez a mesma
palavra de humor, se as suas três últimas entradas foram sentidas com mais
ou com menos força do que esta, e um assunto que apareceu em três ou mais
entradas este mês. Cada um deles é calculado no nosso servidor com entradas
e tempo que já guardávamos de você; nada novo é coletado, e ninguém novo
recebe nada.

**O que não vai mais.** A data da entrada: o dia da semana e a hora do dia
bastam para a leitura, e uma data era a única coisa na requisição que podia
ser amarrada a um dia da sua vida. E o resumo dos seus trinta dias
anteriores: se a sua semana se lia mais pesada ou mais leve, assuntos
recorrentes em palavras-chave em inglês e coisas em aberto com as suas
palavras. Ele é aposentado. O registro com que ele era montado (**Seção
3.7-bis**) continua guardado, exatamente como antes, e aquela seção agora
diz de um jeito mais estreito para que ele serve: uma frase da linha nova, e
o card na sua tela Diário. As **Seções 3.11-bis e 4** são alteradas para
concordar, e o resumo no topo deste documento é reescrito.

**Uma correção viaja junto.** Até esta versão, a intensidade que você
escolhia chegava ao modelo como um adjetivo de humor — `heavy (4)` —, que
nomeava um sentimento que você não tinha escolhido; o controle no app
pergunta *com quanta força* a sua palavra se aplica, não o que você sentia.
Agora ela vai assim: `felt a lot (4 of 5)`. A descrição na Seção 6.4 era
exata sobre o que ia; o que ia estava errado sobre você. Preferimos dizer
isso a deixar passar.

**Por que isto é uma versão nova e não um terceiro dígito.** Nada aqui muda
quem recebe os seus dados, para onde eles vão, por quanto tempo ficam
guardados ou os seus direitos, e cruza menos da redação do que você escreve
do que antes. Mas a linha de fatos sobre as suas próprias entradas é um
olhar automático novo sobre o seu comportamento ao longo delas, que a
**Seção 3.2** agora nomeia como a terceira coisa que chamamos de definição
de perfil, nos mesmos termos das outras duas. Isso é mais tratamento sobre
você no sentido que a regra no fim desta seção dá à expressão, mesmo que
sejam menos bytes, e a chegada do resumo que ela substitui foi anunciada com
um aviso. Então: uma versão principal, o aviso tranquilo dentro do app, e a
opção — como sempre — de excluir a sua conta nos Ajustes antes que isso passe
a valer para você. Se você preferir que a sua leitura seja escrita só a
partir da sua entrada, o controle **Reflexões com IA** continua governando
tudo isso: desligado, e nada vai.

**Uma frase na Seção 6.4 foi escrita para durar mais do que uma mudança que
talvez façamos.** Ela nomeia o modelo que usamos hoje — o provedor continua
sendo a OpenAI — e diz que passar para outro modelo da mesma empresa, sob os
mesmos termos, é uma correção de terceiro dígito. Uma troca de empresa não
seria: isso é uma mudança daquela seção, com aviso.

**O que mudou na 1.9.2.** Dois lugares em que este documento descrevia uma
localização que não havia verificado agora indicam uma localização verificada;
as duas foram confirmadas em **17 de setembro de 2026**.

**A região de dados da Resend.** A versão 1.9 introduziu a **Seção 6.6-bis** e
deliberadamente **não** reivindicava nenhuma região da UE para ela, tratando os
Estados Unidos como o lugar de repouso, porque nada que pudéssemos verificar de
fora dizia o contrário. A região agora está confirmada: o domínio do qual o
nosso e-mail é enviado está na **região de dados da UE da Resend, na
Irlanda**, então o seu endereço e o código de seis dígitos repousam dentro do
EEE. A **Seção 6.6-bis** e a entrada da Resend na **Seção 11** dizem isso. O
que não mudou é a garantia: a Resend é uma empresa dos Estados Unidos cuja
equipe consegue alcançar esse serviço, o que é uma transferência do capítulo V
mesmo que os dados não se movam, e as **Cláusulas Contratuais Padrão**
continuam cobrindo isso. Esta correção é a seu favor e não estreita nada.

**A região da Railway.** As **Seções 6.2 e 11** dizem `eu-west` desde a versão
1.0, e a configuração nunca havia sido de fato lida no console da Railway.
Agora foi, e está correta — o servidor e o banco de dados estão na Europa.
Nenhuma frase publicada muda. Registramos isso aqui porque a 1.9 colocou algo
novo naquele banco de dados: o hash da sua senha e os hashes dos códigos de
seis dígitos, os primeiros segredos de autenticação que o Tides já teve, e
*onde* eles repousam merecia ter sido verificado, e não presumido.

Nenhum dos dois itens muda o que coletamos, quem trata, por quanto tempo é
guardado nem quais são os seus direitos, então, pela regra no fim desta seção,
esta é uma correção de terceiro dígito e nenhum aviso novo no app é devido por
ela.

**O que mudou na 1.9.1.** Um lugar em que as suas próprias palavras podem
ficar no seu celular agora é nomeado. Quando você edita um registro que já
havia salvado e o fecha sem salvar, o app oferece deixar a versão não salva
para depois; se você aceitar, ela é escrita no seu aparelho. As **Seções 3.2 e
5** agora dizem isso: o que ela contém, que é criptografada no aparelho, que
nunca chega ao nosso servidor, e as quatro coisas que a apagam. Nada de novo é
coletado, ninguém novo recebe nada, e nenhum dos seus direitos muda: o registro
que está no nosso servidor continua sendo o último que você salvou. Pela regra
no fim desta seção, isso faz dela uma correção de terceiro dígito, e nenhum
aviso novo no app é devido por ela.

**O que mudou na 1.9.** O Tides tem uma terceira forma de entrar e, com ela,
duas primeiras vezes: o primeiro segredo seu que já guardamos e a primeira
mensagem que já enviamos para você. Quatro correções menores vêm junto, e todas
as quatro são lugares em que este documento havia ficado fora de passo com o
app.

**Primeiro — você pode agora entrar com um endereço de e-mail e uma senha, e
isso significa que guardamos uma senha.** Não a senha: um hash de mão única
feito com scrypt, do qual o que você digitou não pode ser recuperado. A **Seção
3.1** a descreve, junto com os códigos de seis dígitos que confirmam o seu
endereço e que deixam você definir uma senha nova se perder a sua, e a **Seção
3.8-bis** — que é nova — descreve o registro de vida curta que existe enquanto
um código está vivo e com que rapidez ele vai. As **Seções 5 e 9** foram
alteradas para concordar com isso: o que é guardado e por quanto tempo, e o que
o protege. O Sign in with Apple e o Google Sign-In não mudaram, seguem sendo o
caminho pelo qual a maioria das pessoas vai entrar, e no iPhone a Apple continua
sendo oferecida primeiro.

**Segundo — o Tides envia e-mail para você, e até esta versão este documento
dizia, com essas palavras, que nunca enviaria.** A Seção 3.1 dizia: *"O Tides
não envia e-mail para você. Não há e-mail de boas-vindas, nem newsletter, nem
resumo, nem notificação por e-mail, nem redefinição de senha (não existe
senha)."* Isso era verdade quando foi escrito e não é mais, e uma afirmação tão
categórica merece ser apontada em vez de reescrita em silêncio. Três mensagens
podem chegar a você agora, cada uma resposta a algo que você fez segundos antes:
um código para confirmar o seu endereço, um código para definir uma senha nova,
e um aviso de que já existe uma conta no seu endereço quando alguém tenta criar
uma segunda. A **Seção 4** transforma a promessa que a frase antiga carregava
dentro de si num compromisso explícito — sem marketing, sem newsletter, sem
resumo, e e-mail não é uma quinta notificação — para que o que era um acidente
felizardo de como o Tides foi construído passe a ser algo que nos comprometemos
a não fazer.

**Terceiro — uma empresa nova recebe algo seu.** O e-mail é transportado pela
**Resend, Inc.**, descrita na nova **Seção 6.6-bis** e acrescentada à **Seção
11**. Ela recebe o seu endereço e a mensagem, e mais nada: nem o seu nome, nem
uma palavra que você escreveu, nem o seu humor, nem os seus dados de nascimento,
nem a sua localização. É a quinta suboperadora deste documento e a primeira
acrescentada desde a RevenueCat. Não verificamos de qual região de dados ela
envia, então a **Seção 6.6-bis** não reivindica nenhuma e trata os Estados
Unidos como lugar de repouso — a mesma disciplina que a Seção 6.1-bis já aplica
à Apple.

**Quarto — uma coisa que agora nos recusamos a dar a você, e por quê.** A
**Seção 8** sempre disse que o seu direito do artigo 15 alcança o encanamento
que o botão de exportar não alcança, e que enviaremos se você pedir. Essa
promessa tem agora uma exceção: não enviaremos o hash da sua própria senha.
Entregá-lo daria a quem tivesse o arquivo algo com que trabalhar sem pressa, e
faria o mesmo com você se o pedido não tivesse vindo realmente de você. A Seção
8 diz isso abertamente em vez de deixar você descobrir ao perguntar. Essa mesma
seção agora também nomeia o único campo da sua exportação que é derivado, e não
armazenado: o `astrologyEnabled` informa se a camada está *efetiva*, e não a
resposta que você deu.

**Quinto — a camada astrológica precisa das três peças de dados de nascimento,
e a Seção 3.3 vinha dizendo o contrário.** Até esta versão, a Seção 3.3 dizia
que, se você consentisse e deixasse o horário ou o local em branco, *"o Tides
calcula o que pode com o que você deu"*. Isso era verdade quando foi escrito e
deixou de ser em **10 de setembro de 2026**, quando as leituras de mapa parcial
foram aposentadas. Desde então, um horário de nascimento que falta ou um local
de nascimento que não se consegue posicionar significam que a camada lê
**nada** — os dados ficam sem leitura. O erro corria a seu favor: fazíamos menos
do que tínhamos dito. Ainda assim era uma informação de consentimento que
descrevia mal o próprio tratamento, o que é um defeito em qualquer direção que
erre, e a Seção 3.3 agora expõe os três atos diferentes que se confundem aqui:
um interruptor desligado, um campo obrigatório esvaziado, e a exclusão que é a
revogação de fato.

**Sexto — as perguntas opcionais não estão ligadas, e este documento as
descrevia como se estivessem.** A **Seção 3.2-bis** abria com *"às vezes
oferecemos"*; ninguém jamais recebeu a oferta. A seção agora diz, na primeira
linha, que o recurso está construído e não é oferecido, e o título dela e o
tópico do resumo passam para *podemos oferecer* — o registro que os **Termos de
Uso** acertaram desde o começo. **Nada foi excluído**: a descrição, as bases
legais e as declarações de **consentimento explícito do artigo 9º, 2, a), do
RGPD** e de **consentimento específico e destacado do art. 11, I, da LGPD**
continuam todas ali, porque o sentido de publicá-las com antecedência é que você
possa ler o que as perguntas são antes do dia em que apareçam, e não depois. A
seção também nomeia agora com exatidão como essa permissão seria revogada — por
e-mail, ou excluindo a sua conta — porque não há controle para isso dentro do
app, e *revogar* não deveria sugerir um botão que não existe.

**Sétimo, e o menor — duas etiquetas desatualizadas.** Este documento citava a
linha de Ajustes **"Leitura → O que o Tides te escreve"**, que uma revisão de
textos renomeou; agora ele nomeia a seção, **Ajustes → Leitura**, e não a linha,
para que a próxima revisão de textos não possa tornar este documento falso. E a
**Seção 5** agora revela um limite de retenção que não havíamos enunciado: um
endereço digitado na tela de criação de conta e nunca confirmado fica guardado
até que o removamos à mão, porque a limpeza automática dessas linhas ainda não
existe.

**Por que o segundo dígito, e não um terceiro.** A regra no fim desta seção
reserva um terceiro dígito para uma correção que não muda o que coletamos, quem
trata, nem quais são os seus direitos. Esta versão muda os três tipos de coisa:
uma categoria nova de dado que guardamos, uma empresa nova que recebe algo, e um
canal que antes dissemos a você que não existia. Ela é substantiva, e o aviso no
app descrito abaixo é devido por ela.

**Para quem isso de fato muda algo.** Se você entra com a Apple ou com o Google
e nunca define uma senha, nada de novo é coletado sobre você e nenhuma mensagem
é enviada para você — o tratamento novo começa só se você escolher. Dizemos isso
aqui em vez de deixar um aviso sugerir que algo foi feito com todo mundo.

**O que mudou na 1.8.2.** A Seção 3.3 chamava de *consentimento explícito* o
consentimento usado para os dados de nascimento opcionais, embora citasse o
artigo 6º, 1, a), do RGPD. O artigo 6º, 1, a), chama essa base de
*consentimento*; o limiar separado de *consentimento explícito* aparece no
artigo 9º, 2, a), para categorias especiais de dados. Os dados de nascimento
não são descritos aqui como categoria especial, então a palavra adicional
exagerava a base e foi removida. Nada muda em como o consentimento é pedido,
revogado ou registrado. Esta é uma correção de terceiro dígito e não gera um
novo aviso dentro do app.

**O que mudou na 1.8.1.** Duas descrições foram alinhadas ao app. A Seção 3.3
agora nomeia os planetas pessoais, os planetas sociais e o regente moderno do
ascendente entre as leituras derivadas do mapa natal. A descrição do
questionário agora diz que o texto original é escrito nos três idiomas que o
Tides oferece, e não em quatro, depois da retirada da interface em catalão. Um
aparelho ou uma preferência salva em catalão agora passa para o espanhol; o
conteúdo histórico já gerado em catalão mantém o rótulo de idioma original e
não é reclassificado como espanhol.

Nenhuma das correções muda o que o Tides coleta, por que usa os dados, onde
eles são armazenados, quem os recebe, por quanto tempo são mantidos ou como
você exerce os seus direitos. Segundo a regra ao final desta seção, esta é uma
correção de terceiro dígito e não gera um novo aviso dentro do app.

**O que mudou na 1.8.** Duas coisas, e elas são um mesmo fato visto duas
vezes: *o que* é um registro que guardamos, e *para quem* ele passa a ser
guardado.

**Primeiro — o registro em si, descrito aqui pela primeira vez.** Quando o
Tides escreve a sua leitura do dia, ele também guarda um registro curto do que
aquela entrada tratava: até cinco palavras-chave, um sinal de humor de uma
lista fixa de catorze, até três temas de uma lista fixa de vinte e dois e —
quando a entrada deixou algo por encerrar — um rótulo de duas a seis palavras
para isso, no seu próprio idioma, com uma palavra de sentimento. A **Seção
3.7-bis** é nova e descreve o registro por inteiro: o que há nele, em quais
contas isso acontece, por quanto tempo é guardado, como o tratamos sob o
artigo 9º e os três jeitos diferentes de interrompê-lo ou de removê-lo. As
**Seções 3.2 e 5** foram alteradas para concordar com ela, e o resumo no topo
deste documento agora o nomeia.

**Esta falha é pior do que a que a 1.5.1 corrigiu, e deve ser nomeada como a
pior.** Na 1.5.1, uma seção descrevia errado um tratamento correto. Aqui não
havia seção nenhuma. A Seção 3 se propõe a listar todas as categorias de dados
pessoais que temos, e nomeia a tabela em que cada uma fica; quem a lesse de
ponta a ponta terminava com uma lista de aparência completa à qual faltava uma
entrada. Nada, em nenhum lugar deste documento, dizia a você que o Tides
deriva algo do que você escreve e guarda. O **artigo 13 do RGPD** exige que
digamos isso no momento em que coletamos, e não quando você pensa em
perguntar.

**E dava para encontrar, o que piora tudo de novo.** A sua exportação carrega
um bloco `memoryFacts` desde o dia em que esses registros começaram a ser
escritos — todos os que temos de você, inteiros, com a entrada a que cada um
pertence. Qualquer pessoa que exportasse os próprios dados via o bloco; a
seção que o explicava não existia. Uma exportação que mostra mais do que a
política admite não é transparência, é um descuido.

**Por quanto tempo isso ficou de pé.** Os registros são escritos desde **21 de
agosto de 2026**, quando a mudança chegou ao nosso servidor de produção. A
versão **1.5.1**, publicada em 27 de agosto de 2026, nomeou a lacuna no seu
parágrafo final e a adiou por uma versão em vez de fechá-la. A versão que
deveria trazê-la nunca foi publicada; a **1.7** pulou aquele número e disse
isso. Esta é a primeira versão a descrever o registro — onze dias depois de o
documento admitir pela primeira vez que a descrição estava faltando. Essa é a
sequência sem enfeite, e não há jeito melhor de dizê-la.

**O que a Seção 3.2 diz agora, e o que a 1.7 já havia feito a respeito.** A
versão 1.7 reescreveu a §3.2 para nomear o desenho da sua tela **Você** como
definição de perfil sob o **artigo 4º, 4), do RGPD**, e o chamou de *uma*
imagem que construímos, e não da única — deliberadamente, porque sabia que
este registro estava faltando e disse isso na própria entrada dela, abaixo.
Aquilo foi a coisa certa a fazer com uma frase e a coisa errada a deixar de
pé por duas versões. A §3.2 agora nomeia o registro de memória ao lado do
desenho, nos mesmos termos, e aponta para a Seção 3.7-bis. Ninguém precisa
reparar num artigo indefinido para descobrir que existe outra coisa.

**E uma promessa da entrada da 1.7 que esta versão quebra de propósito.** A
entrada da 1.7 dizia que a descrição que faltava "vai sair sozinha, com número
próprio e aviso próprio dentro do app, em vez de viajar dentro de uma versão
cujo trabalho é pedir algo novo a você". Ela está viajando dentro de outra
versão. O motivo é a segunda metade desta: em 6 de setembro, a população para
quem esse registro é guardado passou de um punhado de contas para todas elas,
e os dois fatos não podem ser separados com honestidade — um é *o que* o
registro é, o outro é *para quem* ele passa a ser guardado. Publicá-los com
quinze dias de distância significaria dois avisos sobre o mesmo registro, e o
segundo teria de explicar por que o primeiro não mencionou uma mudança que já
conhecia. Um aviso só, carregando os dois, é melhor para você ler, e pior para
nós apenas por deixar esta entrada mais longa.

**Segundo — o Tides+ está desativado, e isso ampliou para quem o registro é
guardado.** Em **6 de setembro de 2026** desativamos o Tides+: toda conta
passa a ter a profundidade que ele guarda, sem cobrança nenhuma, sem nada para
comprar e sem dias gratuitos concedidos no cadastro. A **Seção 3.11-bis** é
nova e descreve esse estado. A parte disso que cabe numa política de
privacidade, e não nos Termos, é esta: o registro acima, e o resumo montado a
partir dele que viaja até a OpenAI junto com a sua leitura do dia, antes só
aconteciam numa conta que tivesse Tides+. Desde 6 de setembro acontecem em
toda conta em que **Reflexões com IA** esteja ligado. Nada mudou quanto ao que
é enviado, ao que é guardado ou a quem recebe — nenhum campo novo, nenhuma
empresa nova, nenhum país novo. O que mudou foi com quantas pessoas isso
acontece, e isso é, sem rodeio, uma mudança no que tratamos sobre você. As
**Seções 3.11, 4 e 6.4** e o resumo no topo trazem os ponteiros para ela, para
que nenhuma seção deste documento diga *só em contas Tides+* sem dizer, no
mesmo lugar, que hoje toda conta cumpre essa condição.

**A ordem foi errada, e não vamos apresentar isso como normal.** O processo no
fim desta seção diz que, quando uma mudança amplia o que tratamos sobre você,
damos a você a opção de excluir a sua conta **antes** que a mudança entre em
vigor. A mudança entrou em vigor em **6 de setembro de 2026**. Este documento
alcançou-a em **7 de setembro de 2026**. Por um dia o comportamento correu na
frente do documento, e um número de versão publicado depois não torna a oferta
retroativa. O que existe no lugar dela está disponível de imediato: o controle
de **Reflexões com IA** interrompe a escrita de qualquer registro novo a
partir do momento em que você o desliga, a **Seção 3.7-bis** diz como excluir
os que já existem sem encerrar a conta, e a **Seção 8** é o caminho para as
duas coisas. Oferecer agora uma janela de "antes que entre em vigor", para
algo que entrou em vigor no dia anterior, seria teatro.

**Duas correções viajaram com esta versão, e as duas deixam a posição
verdadeira melhor para você, e não pior.** A Seção 6.4 dizia que o bloco de
sessenta dias que lê as suas entradas mais antigas também roda "quando entra
na sua conta e esse bloco ainda não rodou". Não roda. Ele é enfileirado em
dois momentos e só: quando uma conta assina o Tides+, e uma vez quando uma
conta novinha é criada, onde ele não encontra nada — de modo que **nenhuma
conta que já existia em 6 de setembro de 2026 teve esse bloco rodado sobre o
seu arquivo**, e enquanto o Tides+ estiver desativado nenhuma pode. E a
**Seção 4** dizia que pagar "muda o que você pode ver, não o que coletamos
sobre você". Isso era inexato desde a primeira versão publicada deste
documento, porque ter a profundidade do Tides+ é justamente o que fazia o
registro da Seção 3.7-bis ser escrito. A Seção 4 agora diz o que é verdade, e
diz qual é de fato o compromisso por baixo: nenhum anunciante, nenhum
intermediário de dados, nenhum destinatário novo, nunca.

**Duas arrumações.** O resumo no topo dizia que não guardamos "perfil seu",
assim, seco, enquanto a §3.2 diz desde a 1.7 que o desenho da sua tela
**Você** é definição de perfil sob o artigo 4º, 4). O resumo agora diz o que
quer dizer — nenhum perfil *analítico* — e nomeia as duas coisas que são
derivadas das suas entradas e guardadas. E duas frases diziam que uma correção
havia sido feita "até esta versão" quando o que queriam dizer era a versão
**1.5.1**. Elas atravessaram duas versões sem mudança e, na 1.7.1, já
apontavam para o documento errado. Agora nomeiam a 1.5.1.

**Por que o dígito da frente.** Lida de forma estreita, a regra no fim desta
seção mandaria a primeira metade desta versão para um terceiro dígito: ela
descreve um tratamento que já acontecia. Mas esta seção já traçou a linha
sobre a qual esta mudança cai. Das sete mudanças da 1.2, os parágrafos do
Sentry foram tratados como correção porque aquela seção existia e descrevia de
menos; os destinatários da geocodificação foram tratados como mudança
substantiva porque o documento nunca os havia nomeado, e a entrada dizia isso
com todas as letras — nomear um destinatário pela primeira vez é uma mudança
em com quem compartilhamos, "qualquer que tenha sido o motivo de o nome estar
faltando". O mesmo vale para uma categoria de dados que geramos e guardamos. A
segunda metade não precisa de argumento nenhum: para a maioria das contas, 6
de setembro deu início a uma divulgação à OpenAI e ao armazenamento de um
registro derivado que antes não aconteciam com elas. Portanto: **1.8**, e o
aviso calmo dentro do app.

**Duas coisas que a Seção 3.7-bis teve de decidir em vez de afirmar.** A
primeira: o rótulo do fio em aberto é o único campo que pode carregar as suas
próprias palavras, e dois dos cinco campos são texto livre derivado do seu
texto livre — então o registro é tratado como dado de categoria especial do
**artigo 9º** no mesmo patamar da reflexão de onde veio, e a questão de
consentimento em aberto na **Seção 6.4-bis** é declarada aplicável a ele
também, em vez de ficar para trás em silêncio. Desde 6 de setembro essa
questão em aberto vale para toda conta, e não para um punhado delas. A
segunda: a base legal é o **artigo 6º, 1, b)**, a mesma da leitura a que ele
serve — e a Seção 3.7-bis nomeia o ponto em que esse raciocínio é mais fraco,
que é o de que, para uma conta sem Tides+ antes de 6 de setembro, o motivo
pelo qual este tratamento começou foi uma decisão nossa sobre preço.

**O que mudou na 1.7.1.** Uma correção, na **Seção 3.2-bis**, e é do tipo que
este documento já teve de fazer antes: um trecho que dizia a você que algo não
acontecia.

A §3.2-bis dizia que recusar as perguntas opcionais não anotava nada — *"de uma
recusa não chega nada ao nosso servidor, sob forma alguma; nem uma linha, nem
um campo, nem uma marca"*. De uma recusa chega, sim, algo ao nosso servidor, e
é escrito num campo. Em três, na sua conta: qual das duas respostas você deu,
quando, e qual versão do texto da permissão você viu. A §3.2-bis agora diz o
que são esses campos, por que existem, em qual base legal se apoiam, por
quanto tempo são guardados, que estão na exportação dos seus dados e como se
opor a eles. O resumo no topo deste documento trazia a mesma afirmação em
forma curta e também foi corrigido, e as **Seções 5, 7 e 8** agora trazem o
prazo de guarda, o caminho da oposição e o caminho da exclusão.

*Uma coisa que isso muda e que não é só redação.* A §3.2-bis dizia que aqui não
havia nada a que se opor pelo **artigo 21**, porque nada aqui se apoiava em
legítimo interesse. O registro da decisão se apoia, sim, em um — o **artigo
6º, 1, f)**, o nosso interesse e o seu em não perguntar de novo algo que você
já recusou —, então o **artigo 21** está em jogo e a **Seção 7** agora lista
três tratamentos de legítimo interesse em vez de dois.

**Como isso foi parar ali, porque o como merece ficar escrito.** A frase era
verdadeira na manhã em que foi escrita. Mais cedo naquele mesmo dia uma recusa
era anotada como uma linha de resposta, essa linha foi removida e o parágrafo
foi reescrito para dizer isso — corretamente, na ocasião. Mais tarde, no mesmo
dia, a decisão ganhou três campos próprios na sua conta, o que é exatamente um
campo, e ninguém leu os campos novos contra um parágrafo escrito horas antes.
Duas mudanças num só dia, cada uma defensável por si, e o documento ficou
descrevendo a primeira e não a segunda.

**Ninguém foi afetado, e isso é um fato sobre o calendário, não uma defesa.**
As perguntas opcionais nunca foram ligadas para nenhuma conta. Ninguém esteve
ainda em posição de recusá-las, e não existe registro de decisão de ninguém. A
correção é publicada antes do recurso que ela descreve, e não depois — o que é
a única coisa boa a se dizer da sequência.

**Por que um terceiro dígito e não um dos primeiros.** Pela regra do fim desta
seção, isto é uma correção: descreve um tratamento que já estava construído e
estava mal descrito, e não muda nada do que coletamos, de quem trata, nem de
quais são os seus direitos. Os três campos existiam antes desta versão e esta
versão não os altera. O seu direito de oposição do artigo 21 também existia
antes desta versão: a §3.2-bis simplesmente errou ao dizer que não, e corrigir
um documento que diminuía um direito não é o mesmo que conceder um. Então: um
terceiro dígito, e nenhum aviso dentro do app. Expusemos tudo aqui em vez de
resumir, para que a ausência de um aviso não seja também a ausência de uma
explicação.

**O que mudou na 1.7.** O Tides agora às vezes oferece a você um conjunto curto
de perguntas — seis — sobre como você tem se sentido ultimamente, na tela
**Você**. É a primeira vez que o Tides pergunta algo sobre você em vez de
guardar o que você escolheu escrever, e o primeiro tratamento deste documento
que se apoia no **consentimento explícito do artigo 9º, 2, a), do RGPD** — e,
no Brasil, no **consentimento específico e destacado do art. 11, I, da LGPD**,
porque essas respostas são **dado pessoal sensível**. Ele tem seção própria, a
**Seção 3.2-bis**, e o aviso dentro do app descrito no fim desta seção é devido
por causa dele.

*O que a seção nova diz.* Responder é opcional, você pode pular qualquer
pergunta, pode sair a qualquer momento, e sair não guarda nada. Não há
pontuação, nem resultado, nem classificação; a §3.2-bis explica exatamente o
que "não há pontuação" quer dizer, inclusive o único número que existe de fato:
uma contagem de quantas das seis você respondeu em vez de pular, que não pode
depender de quais opções você escolheu. As respostas ficam no nosso servidor na
União Europeia e **nunca chegam à OpenAI nem a nenhum outro provedor de IA, por
caminho nenhum**. Não são compartilhadas com ninguém, não estão em nenhum
widget nem no card de compartilhar, e nunca viram notificação. Elas não
sobrevivem à sua conta e, se você quiser que sumam antes, é só nos pedir: nós
as excluímos em vez de escondê-las. As **Seções 4, 5, 7 e 8** trazem a promessa
correspondente, o prazo de guarda, os direitos e o caminho.

*O que é anotado se você disser não.* Uma recusa não produz nenhuma resposta —
não há nenhuma —, mas produz, sim, um registro da decisão em si, para que a
recusa seja respeitada em vez de esquecida. Nomeamos isso aqui em vez de deixar
para ser deduzido, porque de outro modo *"nada é anotado se você não chegar ao
fim"* seria lido como uma promessa apenas sobre as suas **respostas**. A
**Seção 3.2-bis** expõe o que esse registro contém, por que o guardamos, em
que ele se apoia e como se opor a ele. *Este parágrafo afirmava o contrário
quando a 1.7 foi publicada; a entrada da 1.7.1, acima, explica como, e o que
ele diz agora.*

**Uma frase da Seção 3.2 foi substituída, e precisava ser.** Até esta versão a
§3.2 dizia, em negrito, *"Não traçamos perfil seu"*. Lida sem mais, era larga
demais — e já era antes desta entrega, não por causa dela. A tela **Você**
desenha uma imagem sua, automaticamente, a partir dos seus próprios registros e
agora também dessas respostas, se você as der. Sob o **artigo 4º, 4), do RGPD**
isso é definição de perfil. O honesto é chamar assim e então dizer exatamente o
que é e o que não é: feita para você, mostrada a você, não mostrada a mais
ninguém, e sem decidir nada — de modo que **não** é decisão automatizada do
**artigo 22 do RGPD**. É isso que a §3.2 diz agora. Tudo o que aquela frase
sustentava continua ali e continua verdadeiro: nenhuma definição de perfil para
fins analíticos ou publicitários, nenhuma imagem sua vendida ou usada para
decidir nada, e nenhuma inferência de saúde além da única verificação estreita
de segurança da **Seção 6.4-bis**.

**Uma correção que era devida independentemente de tudo isso — Seção 10.** A
§10 dizia: *"O campo de data de nascimento do primeiro acesso é o portão"*. O
Tides não tem esse portão. A roda do primeiro acesso não aceita um ano que faça
você ter menos de 13, mas **aquela tela pode ser pulada**, então a data de
nascimento é algo que você escolhe nos dar e não algo que a gente confira. Uma
frase que descreve um controle que não temos está errada na direção que causa
dano, então a §10 agora diz o que de fato existe. Nada sobre a idade mínima
mudou: continuam sendo 13 anos, e a nota espanhola sobre os 14 continua igual.

**Um número que esta versão pula, e uma dívida que ela não quita.** Não existe
versão 1.6 publicada. A 1.5.1 disse que a próxima versão descreveria o pequeno
registro que guardamos, em contas com Tides+, sobre o que era cada um dos seus
registros — o registro a partir do qual o resumo de memória do Tides+ da
**Seção 6.4** é construído. Esta é a próxima versão, e ela não o descreve. Essa
descrição está escrita e ainda não publicada; ela vai sair sozinha, com número
próprio e aviso próprio dentro do app, em vez de viajar dentro de uma versão
cujo trabalho é pedir algo novo a você. Preferimos dizer isso com clareza a
deixar um número pulado dar a entender que não falta nada — e é por isso que a
frase que substitui a anterior na §3.2 chama o desenho de **Você** de *uma*
imagem que construímos, e não da única.

**Isso é substantivo?** É, pela regra do fim desta seção: algo novo é coletado,
de você, sobre uma base legal em que este documento não se apoiava antes. Então
os dígitos principais mudam, o aviso dentro do app é exibido, e **Excluir
conta**, nos Ajustes, está à sua disposição antes que a mudança entre em vigor,
como sempre está.

**O que mudou na 1.5.1.** Uma correção, e é o pior tipo de correção que este
documento já precisou fazer: uma seção que dizia a você que algo não
acontecia, enquanto acontecia.

A **Seção 6.4** dizia que a sua frase de reflexão em texto livre era **a
única coisa** que enviamos à OpenAI, e em seguida negava três coisas pelo
nome: o seu descritor de humor, a sua intensidade e o seu contexto de céu.
As três estavam sendo enviadas. A data da entrada e os números do tempo
medido em volta de você também. Numa conta Tides+, também um resumo curto
dos seus trinta dias anteriores, feito com as suas próprias entradas; e a
reflexão semanal sempre enviou as entradas da semana inteira, reflexões
incluídas, numa chamada só. O resumo no começo deste documento carregava a
mesma afirmação em versão curta, e o parágrafo da **Transfer Impact
Assessment**, na mesma seção, apoiava parte do raciocínio dele nela.

**Quanto tempo isso ficou de pé, e como foi parar ali.** A frase esteve em
todas as versões publicadas deste documento desde a **1.0**, de 28 de julho
de 2026 — um mês —, e no rascunho de onde ela veio desde 26 de junho de
2026. O que piora a situação, em vez de amenizá-la, é que se trata de um
retrocesso: o primeiro rascunho da Seção 6.4, de 20 de maio de 2026,
listava corretamente a data, o rótulo de intensidade, o descritor, a
reflexão e o contexto de céu. Essa lista correta foi substituída pela
negação quando a seção foi reescrita para descrever a verificação de
segurança, e naquele dia nada do que o app envia mudou. A descrição piorou
enquanto a prática seguiu igual. Em outro trecho, esta seção diz que uma
afirmação de exaustividade que não é exaustiva é pior do que nenhuma
afirmação; esta, ainda por cima, era falsa no concreto, o que é pior ainda.

**O que a Seção 6.4 diz agora.** Ela lista separadamente cada chamada à
OpenAI — a leitura do dia, a leitura do dia quando você deixa a reflexão em
branco, a reflexão semanal, o resumo de memória do Tides+ e a chamada que o
monta, o horóscopo semanal e a história natal, e a verificação de segurança
— e diz, de cada uma, o que ela envia. Espremer tudo numa frase só foi o que
produziu o erro, então não há mais uma frase só.

**O que era verdade continua verdade, e é a parte que mais importa.** O seu
nome, o seu e-mail, o seu identificador de conta Google ou Apple, as suas
**coordenadas** de localização e a sua **data, hora e lugar** de nascimento
não cruzam a fronteira. O que cruza são valores *derivados* da sua
localização e dos seus dados de nascimento — uma temperatura, o nome de um
signo —, nunca as coordenadas nem os dados de nascimento em si. O parágrafo
da Transfer Impact Assessment agora enuncia a salvaguarda pelo que ela de
fato é: minimização a um conjunto definido que não carrega identificador
direto, e não a afirmação de que só um campo é enviado. Ele também nomeia
agora o limite dessa salvaguarda, o que sempre deveria ter feito: a sua
reflexão é a sua própria escrita livre, e não podemos prometer que o texto
nunca identifique você. Podemos prometer que nós nunca acrescentamos nada
que identifique.

A **Seção 6.4-bis** descrevia a verificação de segurança dizendo que ela
envia "exatamente o que a chamada da leitura já envia". Era uma frase
verdadeira sobre uma premissa falsa; agora diz "uma parte do". A verificação
em si não mudou e continua enviando o texto da reflexão e nada mais.

**Uma segunda frase, a do resumo do começo, era ampla demais.** Ela dizia que,
quando o controle **Reflexões com IA** está desligado, *nada* é enviado à
OpenAI. O seu horóscopo semanal e a sua história natal também são escritos
pela OpenAI, a partir do seu mapa e não das suas entradas, e quem interrompe
esses dois é o controle de **Astrologia**, não este: eles não levam nada do
que você escreveu. O resumo agora enuncia a promessa do controle como aquela
que conseguimos cumprir: desligue-o, e nada do que você escreve é enviado. A
**Seção 6.4** já dizia assim, e agora isso é verdade em todos os caminhos —
inclusive na reflexão semanal, que até esta publicação ainda era escrita para
contas que tinham desligado o controle. Isso era uma falha do que o app fazia,
não só do que este documento dizia, e foi corrigida na mesma publicação que
traz esta entrada.

**Uma terceira correção, menor, na mesma versão.** A **Seção 3.3** dizia que a
chave **Astrologia** aparece *depois que você tem dados de nascimento na conta*.
Ela aparece de qualquer jeito: **Ajustes → Dados de nascimento** tem a chave,
tendo você nos dado dados ou não. A chave sempre esteve mais à mão do que
descrevíamos, nunca menos, que é a direção inofensiva desse tipo de erro; está
corrigida aqui porque uma frase que insinua uma porta que não existe continua
sendo uma frase que não é verdadeira.

Segundo a regra ao final desta seção, isso é uma correção: o destinatário
não muda, nada a mais é coletado, nenhuma base legal se desloca, e os seus
direitos e controles são exatamente os que eram — a mesma chave de
**Reflexões com IA**, em **Ajustes → Seus dados**, interrompe tudo. Então:
um terceiro dígito, e nenhum aviso dentro do app. Temos consciência de que
"nenhum aviso" é uma resposta magra depois de ter negado três coisas pelo
nome durante um mês, e não vamos maquiar isso. O remédio para um documento
que disse algo falso é um documento que diga o verdadeiro com clareza, que é
o que a Seção 6.4 faz agora.

**Uma coisa que esta correção não encerra.** O resumo de memória do Tides+
descrito acima é montado a partir de um pequeno registro que guardamos de
cada uma das suas entradas, e este documento ainda não descreve que o
guardamos. É uma lacuna sobre o que armazenamos, não sobre quem recebe, e
está sendo escrita para a próxima versão — que virá com aviso dentro do app,
porque algo novo que armazenamos é exatamente o que a regra abaixo trata
como mudança substantiva.

**O que mudou na 1.5.** O Tides agora pode lhe dizer uma coisa sobre todas as
pessoas que o usam de uma vez: qual é o clima onde está quem usa o Tides — *“a
maior parte do Tides está sob um céu limpo.”* É a primeira coisa no app
construída a partir dos dados de mais de uma pessoa, e a sua localização salva
é uma das localizações contadas para produzi-la, então isso ganha uma versão
própria e o aviso descrito abaixo.

*O que é.* A cada meia hora, o nosso servidor coloca cada conta com
localização salva em um quadrado de uns 55 quilômetros de lado, conta as
contas de cada quadrado, pega os quarenta mais cheios e pede à Open-Meteo o
clima **no ponto central** de cada um deles — uma posição fixa de uma grade,
não a coordenada de ninguém. O resultado é uma palavra de condição, um
quantificador e um horário. A **Seção 3.4** agora descreve o mecanismo inteiro
em vez de resumi-lo, incluindo os três pisos abaixo dos quais não dizemos
nada: menos de **30** contas com localização, menos de **três** quadrados
ocupados, ou quadrados amostrados que reúnam menos de **70%** das contas com
localização.

*O que não é.* Ela lê o seu lugar salvo e nada mais — nem os seus registros,
nem o seu humor, nem a sua reflexão, nem os seus dados de nascimento, nem as
suas leituras, nem se você algum dia fez um registro. Não mostra nome nenhum,
cidade nenhuma, coordenada nenhuma, contagem nenhuma nem porcentagem nenhuma,
e é a mesma frase para quem quer que a leia. A **Seção 4** agora diz isso
exatamente onde faz a promessa de não ter funções sociais, porque essa promessa
precisa ser lida ao lado do único lugar em que o Tides fala de mais de uma
pessoa. **A promessa em si fica intacta: continua não havendo como outra pessoa
usuária ver o que você escreveu.**

*A base legal é nova, e o direito que vem com ela também.* É o primeiro
tratamento do Tides a se apoiar no **artigo 6º, 1, f), do RGPD — legítimo
interesse** para algo que você consegue ver, e não para relatórios de falha.
Isso traz junto o **artigo 21, 1**: você pode se opor, e nós temos um caminho.
Escreva para `hello@example.com` e deixaremos a sua conta de fora da
contagem a partir do cálculo de meia hora seguinte. **Não há interruptor para
isso nos Ajustes**, e a Seção 3.4 diz isso com essas palavras em vez de
insinuar que exista um. Por trás da base legal há uma avaliação de legítimo
interesse escrita, e ela é sua se pedir. A **Seção 7** agora nomeia esse
tratamento ao lado da Sentry no item do direito de oposição, a **Seção 7.1**
descreve como isso se lê sob a LGPD, a **Seção 5** registra o que é e o que não
é guardado, e a **Seção 6.5** e a **Seção 11** descrevem o segundo tipo de
requisição que o nosso servidor agora faz à Open-Meteo.

**Por que o primeiro dígito.** Nenhuma versão anterior deste documento poderia
ter descrito isso, porque não existia: é tratamento novo, sobre uma base legal
em que este documento não tinha se apoiado antes para nada visível, e com um
direito novo atrelado. Isso não é uma descrição correndo atrás do que já
acontecia, que é o que a regra do fim desta seção manda para um terceiro
dígito. **1.5**, e o aviso calmo dentro do app descrito abaixo. Ele não traz a
opção prévia de excluir a sua conta antes: essa opção é para mudanças que pedem
mais de você, e esta não pede nada novo — não acrescenta campo nenhum, não
coleta mais nada, e pega uma coordenada que você já tinha nos dado para o
contexto de céu dos seus registros e a lê mais uma vez, de forma grossa e sem
o seu nome ao lado.

**O que mudou na 1.4.1.** Uma correção. Toda seção que nomeava a superfície
astrológica chamava-a de **tela Eco**. Esse é o nome da aba que você toca
para chegar até ela — ainda diz **Eco** na parte inferior do app — mas o
título da própria tela, o que aparece no topo depois que você a abre, diz
**Ecos**. Este documento fala sobre o que há nessa tela, não sobre a aba
que leva até ela, então agora ele diz **Ecos** em todos os lugares onde
antes dizia **Eco**: as **Seções 3.3** (duas vezes), **3.5**, **3.7**, e a
entrada da 1.3.2 desta mesma seção, que usava o mesmo nome errado enquanto
corrigia outro. Isso não muda nada sobre o que coletamos, quem processa,
por quanto tempo guardamos, ou os seus direitos. Segundo a regra ao final
desta seção, isso é uma correção: um terceiro dígito, e nenhum aviso
dentro do app.

**O que mudou na 1.4.** A astrologia agora é algo que você escolhe, não algo
que o Tides simplesmente faz porque você preencheu três campos, e a
revogação que este documento promete desde a versão 1.0 agora funciona de
verdade. Três coisas mudaram.

*Primeira, o primeiro acesso agora pergunta antes de coletar.* Uma tela
entre o seu nome e a sua data de nascimento pergunta diretamente se você
quer que a gente leia o seu céu, com duas respostas — "Ler meu céu" ou
"Astrologia, ainda não". Quem responde "Astrologia, ainda não" nunca vê as
telas de data, horário ou local de nascimento, e o Tides não coleta nenhum
desses dados para essa pessoa. Isso é novo: toda versão deste documento
antes desta descrevia os dados de nascimento como opcionais no sentido de
que você podia deixar os campos em branco ao chegar neles; nenhuma delas
descrevia uma tela que pergunta antes, em um passo deliberado, se deve
mostrar esses campos. A **Seção 3.3** descreve isso, e o resumo "Em resumo"
agora menciona.

*Segunda, a camada de astrologia agora pode ser desligada sem excluir
nada, e este documento nunca tinha descrito um modo assim.* Os Ajustes
ganharam um novo interruptor **Astrologia**. Desligado, ele esconde todas
as superfícies com tempero astrológico do app; ele não toca nos dados de
nascimento, no mapa, nem no texto da história natal por trás deles, e
este documento agora diz isso com todas as letras, porque quem presumisse
que "desligado" significava "apagado" teria se apoiado numa suposição que
nunca havíamos corrigido. As **Seções 3.3** e **5** expõem a distinção
entre esconder e excluir de forma explícita, pela primeira vez.

*Terceira, e a que este documento devia a você desde que foi publicado
pela primeira vez: o caminho de revogação da Seção 3.3 agora existe.* Toda
versão desta política antes desta dizia que você podia revogar o
consentimento "limpando os campos de nascimento nos Ajustes, o que exclui
os dados do nosso banco". Essa frase descrevia um controle que não
existia — os campos de data e local de nascimento ficavam travados assim
que definidos, e nada nos Ajustes conseguia limpá-los. Não temos
conhecimento de ninguém que tenha se apoiado nessa frase e não tenha
conseguido agir sobre ela, mas não podemos descartar, e de todo modo a
frase foi falsa durante todo o tempo em que esteve publicada. Os Ajustes
agora trazem um controle **Excluir dados de nascimento** — uma ação de
pressionar e segurar, de propósito, para que não seja acionada por
acidente — que apaga a sua data, horário e local de nascimento e as suas
coordenadas, exclui o mapa natal, e exclui o texto da história natal
gerado a partir desse mapa, tudo na mesma ação, imediatamente, e de forma
irreversível. A **Seção 3.3** agora descreve exatamente o que isso faz e
não toca, em vez da única frase que havia antes. As **Seções 3.7**, **5**
e **8** são todas atualizadas para manter o resto do documento coerente
com isso.

**Por que o dígito principal.** Nenhuma dessas três mudanças é uma
descrição se atualizando sobre um tratamento que já estava acontecendo —
o padrão ao qual esta seção reserva uma correção. A escolha no primeiro
acesso e o interruptor de Astrologia são práticas novas sem nada a
corrigir: nenhuma versão deste documento poderia tê-las descrito antes,
porque elas não existiam. O controle Excluir dados de nascimento também
não é uma descrição corrigida de um controle existente; é um controle que
agora existe onde antes não havia nenhum, e fecha uma lacuna que este
documento não deveria ter deixado aberta por tanto tempo. Pela regra do
final desta seção, uma mudança dessas ganha um dígito principal e o aviso
no app, e não importa que duas das três mudanças deem a você mais escolha
em vez de menos. **1.4**, e o aviso descrito a seguir.

**O que esta versão não faz.** Ela não muda quem recebe os seus dados, nem
adiciona ou remove um suboperador — a **Seção 6** não é tocada. Ela não
muda o que acontece com o resto da sua conta: os seus registros, as suas
reflexões, o seu clima e contexto do céu, e qualquer horóscopo semanal que
você já tivesse lido continuam exatamente onde estavam, qualquer que seja
o controle novo que você use entre os três. E ela não aumenta o que o
Tides trata sobre ninguém — se algo muda, é que quem recusa a astrologia
no primeiro acesso agora faz o Tides coletar menos sobre essa pessoa do
que qualquer versão anterior deste app coletava por padrão. Pelo passo 3
do processo ao final desta seção, isso significa que esta versão traz o
aviso calmo dentro do app, mas não a opção avançada de excluir a sua
conta antes de a mudança valer; essa opção é para mudanças que pedem mais
de você, e esta não pede.

**O que mudou na 1.3.2.** Quatro correções, agrupadas abaixo — a terceira delas
abrange três nomes distintos. Nenhuma delas muda o que coletamos, quem recebe,
por quanto tempo guardamos ou os seus direitos.

*Primeira, uma referência ao outro documento ainda usava o nome antigo dele.* A
**Seção 3.11** descrevia os catorze dias gratuitos do Tides+ como expostos nos
*Termos de Serviço*. Aquele documento se chama **Termos de Uso** desde a versão
1.3 desta política, e a Seção 3.11 agora o chama assim. As entradas mais antigas
desta seção mantêm o nome antigo, como diz a nota na 1.3 abaixo: onde você ler
*Termos de Serviço* ali, trata-se do mesmo documento.

*Segunda, a frase de abertura da Seção 6.7 contradizia a abertura da Seção 6.* A
versão 1.3 deixou de descrever os dois provedores de login e a Open-Meteo como
suboperadores, porque não temos acordo de tratamento de dados com nenhum deles e
não podemos dar instruções a nenhum deles. A Seção 6.7 — a entrada cujo propósito
inteiro é explicar essa distinção — ainda começava dizendo que tudo entre 6.1 e
6.6 *é* suboperador. Ela agora nomeia os quatro que são (**Railway**, **Sentry**,
**OpenAI** e **RevenueCat**) e repete que os demais não são. A **Seção 11** abria
a lista dela do mesmo jeito e agora diz *destinatários*, que é o que aquela lista
de fato contém. Isso corrige duas frases desatualizadas; a caracterização em si
mudou na 1.3 e está inalterada aqui.

*Terceira, três coisas do app estavam nomeadas como não são.* A **Seção 8**
chamava o controle de exclusão de conta de *"Excluir a minha conta"*; o botão diz
**Excluir conta**. As **Seções 3.3, 3.4 e 11** chamavam o botão que lê onde você
está de *"usar minha localização atual"*; ele diz **Usar minha localização**. A
**Seção 3.5** se referia a uma *"superfície de Padrões"*; não há tela com esse
nome — os padrões climáticos que ela descreve são mostrados na tela **Ecos**, que
é o que a Seção 3.5 agora diz. Cada uma das três descreve o mesmo controle que
sempre descreveu; apenas o nome que demos a ele estava errado, e um nome que você
não encontra na sua tela não é uma descrição sobre a qual você possa agir.

*Quarta, a entrada da 1.3.1, abaixo, contava mal as próprias correções.* Ela
dizia que o nome errado do controle aparecia em sete pontos e então listava
cinco. Os dois números estavam certos a respeito de coisas diferentes: sete
ocorrências, espalhadas por cinco seções, porque a Seção 6.4-bis carregava três
delas. A entrada agora diz isso.

Sob a regra no fim desta seção, as quatro são correções: um terceiro dígito, e
nenhum aviso no app.

**O que mudou na 1.3.1.** Em sete pontos, esta política chamava o controle que
desliga as reflexões com IA de um botão chamado *"Desativar reflexões de IA"*.
Nenhum controle com esse nome existe, e quem procurasse por um não o teria
encontrado. O controle que existe no app se chama **Reflexões com IA**; ele fica
nos **Ajustes**, em **Seus dados**; e ele já vem ligado, então você o desliga,
em vez de ligar algo para desativar outra coisa. Essas sete ocorrências ficam em
cinco lugares — o resumo no topo, a **Seção 3.2**, a **Seção 6.4**, a **Seção
6.4-bis** (que carregava três das sete) e a **Seção 7.1** — e todos eles agora
nomeiam o controle como ele aparece na sua tela. Isso não muda nada quanto ao que
coletamos, quem trata, por quanto tempo guardamos ou aos seus direitos, e nada
quanto às posições do artigo 9º e do art. 33 da LGPD que aquelas seções expõem —
o controle descrito sempre foi o real, e apenas o nome e a localização dele
estavam declarados de forma errada. Sob a regra no fim desta seção, isso faz
disso uma correção: um terceiro dígito, e nenhum aviso no app.

**O que mudou na 1.3.** O Tides agora oferece uma segunda forma de entrar. No
iPhone você pode usar o **Sign in with Apple** além do Google Sign-In; no
Android nada muda, e o Google Sign-In continua sendo a única opção lá. Todas as
versões deste documento anteriores a esta diziam, num ponto, como promessa
afirmativa, que *"o login é apenas o Google Sign-In"*. Essa frase se torna falsa
no dia em que isto for lançado, e esta versão é a que torna o documento
verdadeiro de novo. Cinco coisas decorrem disso.

*Primeira, a Seção 3.1 foi reescrita em torno de dois provedores, e não de um.*
Ela agora diz qual identificador guardamos para cada um, o que cada provedor nos
dá e — no caso da Apple — três coisas que não têm equivalente do lado do Google.
**Hide My Email**: se você escolher, a Apple dá ao Tides um endereço de
encaminhamento privado terminado em `@privaterelay.appleid.com` e nunca ficamos
sabendo o seu endereço real; o que isso significa na prática, inclusive o que
acontece se você desligar o encaminhamento depois, está exposto ali. **O nome que
a Apple envia uma única vez**: a Apple devolve o seu nome na primeiríssima
autorização e nunca mais, então um nome que o Tides guarda nunca pode ser
atualizado a partir da Apple, e a sua própria edição nos Ajustes é o único
caminho para corrigi-lo — o que é um fato sobre o seu direito do **artigo 16**, e
é declarado como tal. **O próprio identificador Apple**: ele é estável, mas
restrito aos apps deste desenvolvedor, então não é um identificador entre apps e
não pode ser usado para encontrar você em nenhum outro lugar. Ela também nomeia
as duas pequenas coisas que o login com a Apple mantém **no seu celular e em
nenhum outro lugar** — o seu identificador Apple e o nome dado uma única vez,
guardado brevemente para que um login malsucedido não o perca — e a verificação
para a qual elas existem: se você remover o Tides em *Ajustes → seu nome → Sign
in with Apple*, o Tides desconecta você no aparelho em vez de se apoiar numa
permissão que você retirou. A **Seção 5** lista as duas ao lado dos demais itens
que ficam só no aparelho.

*Segunda, e a que mais merece a sua atenção: agora guardamos uma credencial, e
não apenas um identificador.* A Apple exige que um app que ofereça Sign in with
Apple e exclusão de conta dentro do app avise a Apple para revogar a sua
autorização quando você excluir a conta, e o token que permite isso só pode ser
obtido no login. Então nós o obtemos no seu primeiro login com a Apple e o
guardamos até você excluir. A **Seção 3.1** o descreve longamente porque ele é a
única coisa no nosso banco de dados que tem poder, e não significado: o que ele
pode fazer, o que não pode, que o único uso dele é a revogação, que ele é
armazenado **sem hash e sem criptografia adicional** — ele precisa ser reenviável
à Apple, e um hash não pode ser reenviado —, que é destruído junto com a sua
conta, e que, se a chamada de revogação à Apple falhar, a sua exclusão segue
adiante mesmo assim. A base legal dele é o **artigo 6º, 1, f)**, legítimo
interesse, e o teste de ponderação está escrito por extenso, não apenas
afirmado. A **Seção 9** agora carrega a mesma exceção, para que a frase que
promete que todo refresh token recebe hash não fique de pé como se cobrisse este
aqui.

*Terceira, a Apple é acrescentada como destinatária de identidade — e o rótulo do
próprio Google é corrigido no mesmo movimento.* Há uma nova **Seção 6.1-bis**
para a Apple, e ela se recusa a chamar a Apple de suboperadora pela mesma razão
que a **Seção 6.7** já se recusa a chamá-la assim para a geocodificação: não
temos acordo de tratamento de dados com a Apple para o login, não lhe damos
instruções e não podemos exigir eliminação. Esse raciocínio se aplica com igual
precisão ao Google Sign-In, que versões anteriores desta política de fato
chamavam de suboperador. Duas relações idênticas não podem usar rótulos
diferentes em subseções vizinhas, então a abertura da **Seção 6** e o glossário
da **Seção 14** agora descrevem os dois como destinatários e controladores em
nome próprio. **Nada mudou quanto ao que qualquer uma das duas empresas
recebe** — este é o nome de uma relação sendo corrigido para baixo, na direção da
descrição que reivindica menos para nós.

*Quarta, a posição quanto à transferência é declarada como lacuna, em vez de
maquiada.* A **Seção 11** agora nomeia as duas requisições que o nosso servidor
faz à Apple e que se relacionam a você — a troca do código de autorização no
primeiro login e a chamada de revogação na exclusão. Não temos Cláusulas
Contratuais Padrão com a Apple para nenhuma das duas, e não conseguimos
confirmar por conta própria se a Apple Inc. é certificada no EU–US Data Privacy
Framework, então não afirmamos nada. Essa é a mesma linha que sustentamos para a
Apple na entrada de geocodificação e é a que sustentamos aqui: uma salvaguarda
não verificada é pior do que uma lacuna nomeada, porque sobre uma lacuna nomeada
você pode agir. No iPhone, o Google Sign-In é a alternativa, e a certificação do
Google está confirmada.

*Quinta, várias afirmações em outros pontos do documento tinham se tornado
específicas de plataforma sem alarde, e agora estão corretas.* A entrada
**"nenhum dado biométrico"** da **Seção 3.12** não diz mais que o login é apenas
pelo Google, e agora diz exatamente o que acontece quando você conclui o Sign in
with Apple com o Face ID: a correspondência roda no seu celular, contra o
sistema da própria Apple, nenhuma biometria chega aos servidores da Apple ou aos
nossos, e o que chega até nós é um token assinado e nada mais. A **Seção 3.8**
distingue as duas coisas diferentes que agora se chamam refresh token. A **Seção
5** dá ao token de revogação da Apple uma linha de retenção própria, porque a
retenção dele tem um formato que nenhuma das outras tem. A **Seção 8** agora diz
o que o botão de exportação *não* contém — os identificadores de login, o token
de revogação, as suas sessões, o livro-razão de cobrança — e que o seu direito do
**artigo 15** os alcança de todo modo, por e-mail. A **Seção 6.8** é nova, e
existe porque a Apple agora aparece neste documento em quatro papéis sem relação
entre si, e um leitor merece um lugar que os separe.

*E uma coisa que é só um nome.* O nosso outro documento, aquele para o qual esta
política fica remetendo você, agora se chama **Termos de Uso**, e não mais
*Termos de Serviço*. Mesmo contrato, mesma numeração, nada nele mudou por ter
sido renomeado; as regras da App Store o chamam assim e o app agora o chama
assim em todo lugar. Onde uma entrada mais antiga abaixo disser *Termos de
Serviço*, trata-se do mesmo documento.

**Por que o dígito principal.** Isto não é uma correção de como algo foi
descrito. Um segundo provedor de identidade é um novo **destinatário** dos seus
dados pessoais, e o token de revogação é uma nova **categoria** de dado guardado
— uma credencial, sobre uma base legal que este documento não tinha usado antes
para nada na sua conta. Sob a regra no fim desta seção, qualquer uma das duas,
sozinha, é substantiva. Portanto: **1.3**, e o aviso descrito a seguir.

**O aviso que a 1.3 deve, e os dois anteriores.** Sob o processo no fim
desta seção, uma mudança substantiva é anunciada com um aviso tranquilo no app
na próxima vez que você o abrir. Três versões desta política acumularam essa
obrigação — a **1.1** (os padrões de notificação e o card de compartilhamento do
horóscopo semanal), a **1.2** (localização precisa no iPhone e as divulgações da
Sentry e da geocodificação) e a **1.3** — junto com a versão **1.2** dos Termos
de Uso. Até agora o Tides não tinha mecanismo capaz de mostrar nenhum deles, e
rascunhos anteriores desta seção diziam isso, com exatidão, e deixavam a dívida
registrada.

Isso está sendo resolvido na versão do app que carrega esta versão do documento.
**Não estamos publicando esta versão em um app incapaz de mostrar o aviso**: a
política e o mecanismo viajam juntos, e o aviso nomeia cada versão pendente e o
que mudou nela, numa única nota, em vez de quatro ou nenhuma. Se a sua cópia do
app ainda não tiver sido atualizada para essa versão, você talvez leia este texto
aqui antes de ver o aviso lá; o aviso continua sendo devido a você e você ainda
vai recebê-lo.

Duas coisas sobre isso que preferimos dizer a deixar você deduzir. **Primeira,
ele está atrasado.** O aviso da 1.1, em particular, é devido desde que aquela
versão foi publicada, e entregá-lo agora não o torna tempestivo — torna-o
entregue. Não vamos descrever uma dívida paga com atraso como uma dívida paga em
dia. **Segunda, o aviso é um indicador, não um substituto.** Ele é mostrado uma
vez, pode ser dispensado e não volta; o que torna isso aceitável é que cada fato
para o qual ele aponta está permanentemente aqui, nesta seção, num histórico
numerado de versões que não expira e não fica atrás de um botão de dispensar. Se
esta seção algum dia pudesse envelhecer, o aviso deixaria de ser lícito — que é
por que uma versão desta política sem uma entrada aqui não é coisa que vamos
publicar.

**O que mudou na 1.2.** O Tides está sendo preparado para a App Store, e esta
versão torna o documento verdadeiro para os dois celulares, e não só para um.
Sete coisas mudaram. As quatro primeiras vieram do trabalho para a App Store; as
três últimas vieram de reler o próprio código do app depois disso, e duas delas
são lacunas que este documento não deveria ter tido.

*Primeira, a precisão da localização agora é declarada por plataforma* (**Seção
3.4**, e as linhas que dependem dela no resumo do topo e na **Seção 3.5**).
Versões anteriores diziam que o Tides coleta apenas uma localização aproximada.
Isso é verdade no Android, onde o app bloqueia a permissão de localização precisa
e só pode receber uma posição grosseira, e era verdade lá quando isto foi escrito; o Android passou depois a declarar também a permissão de localização precisa, e a **Seção 3.4** agora indica a precisão para os dois celulares. **Não** é verdade
no iPhone, onde a coordenada é tão precisa quanto o iOS a informa. Consideramos
pedir ao iOS uma posição de precisão deliberadamente reduzida e decidimos não
fazê-lo, pelo motivo exposto na Seção 3.4 — isso faria o clima parar de resolver
silenciosamente para algumas pessoas —, e o rótulo de privacidade da App Store da
Apple declara Precise Location de acordo com isso. Uma política que contradissesse
o rótulo de loja do próprio app teria sido pior do que qualquer uma das duas
afirmações sozinha. O que não mudou, em nenhuma das plataformas, é que o Tides lê
a sua localização apenas em primeiro plano e nunca em segundo plano.

*Segunda, a seção da Sentry agora descreve a medição de desempenho e descreve os
rastros com exatidão* (**Seção 3.10** e **Seção 6.3**). O app sempre esteve
configurado com uma taxa de amostragem de rastreamento de desempenho que versões
anteriores desta política nunca mencionaram, e a descrição do que a trilha de
rastros de um relatório de falha contém estava errada: ela dava nomes de tela
como exemplo, quando a trilha é, na verdade, feita das requisições de rede que o
app enviou e das suas próprias mensagens de diagnóstico. A Seção 3.10 agora expõe
o que essas requisições revelam — inclusive os dois endereços de rede que
carregam o identificador de um registro, embora nunca o conteúdo dele — e é
franca ao dizer que a configuração de rastreamento, embora ligada, não tem
instrumentação por trás dela na build atual e está, portanto, em grande parte
ociosa. Ela descreve um tratamento e uma configuração que já estavam lá, e é uma
das duas mudanças desta versão que dizem respeito a quem usa o Tides hoje — a
quinta, abaixo, é a outra.

*Terceira, a afirmação categórica "não rodamos análise" foi delimitada, em vez de
abandonada* (o resumo do topo e a **Seção 3.12**). O que é verdade, e continua
sendo uma diferença real entre o Tides e a maior parte do que está ao lado dele,
é que não há biblioteca de análise de produto no Tides: sem rastreamento de
eventos, sem funis, sem perfil de como você usa o app. O que era enganoso é que
o rótulo da App Store da Apple classifica dados anônimos de falha e de desempenho
sob uma finalidade que a própria Apple chama de *Analytics* — de modo que um
leitor comparando documento e rótulo encontraria a política negando uma palavra
que o rótulo usa. Os dois pontos agora declaram a regra e nomeiam a única
exceção.

*Quarta, o documento não fala mais apenas Android.* O Android Keystore agora é o
Keystore ou o Keychain, conforme o seu celular; o parágrafo sobre identificadores
de publicidade agora também afirma, positivamente, que o Tides nunca solicita o
IDFA e nunca mostra o aviso do App Tracking Transparency da Apple; "o manifesto
do Android" virou as permissões que cada plataforma declara, ambas listadas; e o
Tides+ agora é comprado pela App Store ou pelo Google Play, com a Apple e o
Google sendo cada um o merchant of record na plataforma dele. Na 1.2 a Apple
aparecia neste documento em três papéis, não dois: distribuidora, merchant of
record de uma compra do Tides+ e — o que não tem nada a ver com a loja — a
operadora do geocodificador que o seu iPhone usa para transformar uma coordenada
no nome de um lugar, que é a quinta mudança abaixo. A versão 1.3 acrescenta um
quarto papel, a Apple como provedora de identidade, e a **Seção 6.8** agora
reúne a lista inteira num só lugar. A Apple não é suboperadora dos seus dados do
Tides em nenhum dos quatro, e as **Seções 6.7 e 6.1-bis** explicam por que os
papéis de geocodificação e de login são listados à parte dos suboperadores, e não
entre eles.

*Quinta, agora nomeamos quem transforma a sua coordenada no nome de um lugar*
(**Seção 3.4**, uma nova **Seção 6.7**, a **Seção 11** e o glossário da **Seção
14**). Esta é a mudança desta versão que menos nos agrada estar fazendo tão
tarde. O Tides sempre precisou do nome de uma cidade para colocar sob o seu
registro, e sempre obteve um do jeito que os apps obtêm — perguntando ao sistema
operacional do próprio celular, que realiza a consulta pela rede, enviando a
coordenada à Apple no iPhone ou, em celulares Android que trazem o Google Play
Services, ao Google. **Nenhuma versão desta política antes desta mencionou
isso.** Nada mudou no app; o que mudou é que o fato agora está escrito, junto com
o que é enviado, o que guardamos da resposta (um nome), com que raridade
acontece e como impedir. No Android, isso esteve ativo esse tempo todo.

*Sexta, a Seção 6.5 não diz mais que a Open-Meteo recebe "apenas latitude e
longitude".* Isso era verdade da consulta de clima, que o nosso servidor faz. Não
era verdade da busca de lugares, que o seu celular faz: quando você procura um
lugar digitando — a sua localização atual, ou a cidade em que nasceu —, o texto
que você digita e o idioma da sua interface vão para a API de busca da
Open-Meteo. Uma alegação de exaustividade que não é exaustiva é pior do que
alegação nenhuma, sobretudo quando o texto em questão é a busca de alguém pelo
próprio local de nascimento. As **Seções 3.3 e 6.5** agora descrevem os dois
fluxos separadamente.

*Sétima, o widget de tela inicial é descrito* (**Seção 3.2**). Nada relacionado a
ele é coletado ou enviado — ele é desenhado no seu aparelho, a partir de dados que
você já nos deu, e não faz requisição de rede —, mas um widget coloca, sim, o
humor de hoje numa superfície que outras pessoas podem ver por cima do seu ombro.
Isso merece um parágrafo numa política de privacidade, em vez de nada.

**Por que o dígito principal, e não um terceiro.** Duas das quatro primeiras
mudanças são correções no sentido que esta seção define. A divulgação da Sentry
descreve um tratamento que já estava acontecendo, mas foi descrito de forma
incompleta — o exemplo que esta seção dá pelo nome. A redação sobre análise
conserta uma afirmação ampla demais para um conjunto inalterado de fatos.
Sozinhas, essas duas teriam sido 1.1.3. A mudança de localização não é desse
tipo: no iPhone, o Tides recebe uma coordenada precisa onde no Android ele só
pode receber uma aproximada, e isso é uma mudança no que coletamos, não em como
descrevemos. Uma única revisão recebe um único número de versão, e a classe mais
alta prevalece, então esta é a **1.2**.

**Por que as três últimas foram incorporadas em vez de receberem um número
próprio.** Elas foram redigidas depois que a 1.2 foi escrita, mas antes que
qualquer 1.2 tivesse sido publicada — ninguém leu uma 1.2 que não as tenha. Em
vez de publicar uma versão e corrigi-la na mesma semana, nós as incorporamos e
reescrevemos esta entrada para descrever as sete. Quanto ao mérito: duas das três
são correções no sentido que esta seção define — descrições que estavam
incompletas (o widget) ou erradas (a Open-Meteo) sobre tratamentos que já
aconteciam. A quinta não é. Nomear um destinatário pela primeira vez é uma
mudança em *com quem compartilhamos*, o que esta seção trata como substantivo,
seja qual for a razão pela qual o nome faltava; se a 1.2 já estivesse publicada,
isso teria carregado uma versão própria. Incorporá-la torna a 1.2 uma versão
substantiva maior, não menor, e não encurta o que é devido abaixo.

**A 1.2 devia a você um aviso no app, e ele é um dos três que o aviso descrito
acima finalmente entrega.** Quando a 1.2 foi redigida, o Tides não tinha
mecanismo capaz de mostrar aviso nenhum, e este parágrafo dizia isso. Das sete
mudanças, as que tornaram a dívida real foram os parágrafos de geocodificação:
eles dizem respeito a quem usa o Tides no Android hoje, nomearam dois
destinatários que este documento nunca havia nomeado, e a única razão pela qual
soam como correção, e não como prática nova, é que deveriam ter sido escritos
antes. Os parágrafos da Sentry corrigem uma descrição sem acrescentar ao que é
coletado; o parágrafo de localização precisa descreve um celular no qual ninguém
ainda usava o Tides, e ele se aplica a você pela primeira vez no momento em que
você instala o Tides num iPhone e lhe concede permissão de localização — um
momento em que o iOS pergunta diretamente a você, e no qual você pode recusar,
ou conceder sem precisão. Nada disso tornou o aviso não devido. Ele era devido
então e está sendo entregue com atraso.

**O que mudou na 1.1.2.** Três descrições do período gratuito do Tides+ foram
corrigidas. Versões anteriores descreviam o Tides+ como vendido pelo Google Play
"com um teste gratuito" (**Seções 3.11** e **4**). Não existe teste da loja: os
catorze dias gratuitos que toda conta nova recebe são concedidos por nós na
criação da conta e não envolvem compra alguma nem dado de cobrança algum, como os
Termos de Serviço agora expõem na **Seção 3-bis.4**. A **Seção 3.11** e a
**Seção 6.6** agora descrevem o tipo de período da assinatura de acordo com
isso, e a **Seção 3.12** não diz mais que a RevenueCat nos mostra quantos testes
estão ativos. **Isso não muda nada quanto ao que coletamos, quem trata, por
quanto tempo guardamos ou aos seus direitos** — os dados de cobrança da **Seção
3.11** estão inalterados. Sob a regra no fim desta seção, isso faz disso uma
correção, e não uma mudança substantiva: um terceiro dígito, e nenhum aviso no
app. A mudança correspondente nos Termos de Serviço (versão **1.2**) *é*
substantiva, porque diz respeito a dinheiro e ao seu direito de retratação.

**O que mudou na 1.1.1.** O endereço de contato do controlador, em todos os
pontos em que aparece neste documento, passou a ser `hello@example.com`.
Nada mais mudou: nem o que coletamos, nem quem trata, nem por quanto tempo
guardamos, nem os seus direitos. Sob a regra no fim desta seção, isso faz disso
uma correção, e não uma mudança substantiva — um terceiro dígito, e nenhum aviso
no app.

**O que mudou na 1.1.** Aquela versão é substantiva, não editorial: ela muda o
estado padrão dos quatro controles de notificação descritos na **Seção 3.9**, e
descreve, pela primeira vez, o card de compartilhamento do horóscopo semanal,
gerado no aparelho, na **Seção 3.13**. As duas mudanças são cobertas pelo
processo abaixo — um único aviso tranquilo no app, resumindo as duas, é o que
você verá.

Quando alterarmos esta política de um jeito que afete o que coletamos, com quem
compartilhamos, ou quais são os seus direitos, nós vamos:

1. Atualizar o número da versão e a data de **última atualização**.
2. Mostrar a você, no app, uma tela tranquila que resume o que mudou, com
   **Aceitar** e **Agora não**. Uma versão do Tides lançada antes da mudança
   não consegue mostrá-la; você é perguntado na primeira vez que abrir uma
   que consiga.
3. Pedir que você aceite a mudança nessa tela. Usar o Tides não é
   considerado aceitá-la.
4. Dar a você a opção de excluir a sua conta antes que a mudança entre em
   vigor para você. Se você escolher **Agora não**, pode continuar lendo o
   seu diário, exportá-lo e excluir a sua conta por 30 dias, depois dos quais
   a sua conta é excluída (**Seção 2-bis**).

Até a versão 1.12, esta lista tinha três passos: um aviso e a opção de
excluir a sua conta. A versão 1.12 acrescentou a escolha de aceitar e os 30
dias depois de **Agora não**.

Alterações editoriais, e correções que consertam uma descrição inexata sem mudar
o que de fato coletamos, quem trata ou quais são os seus direitos (correção de
erros de digitação, esclarecimentos de redação, correção da salvaguarda jurídica
declarada de um suboperador, ou a descrição de um tratamento que já acontecia mas
estava descrito de forma incompleta), atualizam a data de **última atualização**
sem mudança substantiva de versão e sem aviso no app. Para que todo texto
publicado continue tendo referência própria, uma correção dessas acrescenta ou
incrementa um terceiro dígito — 1.0 vira 1.0.1 —, enquanto os dígitos iniciais
seguem registrando a substância da política, que não mudou.

---

## 13. Contato

- **Dúvidas sobre privacidade:** `hello@example.com`
- **Controlador:** Tiago Oliver Pinheiro Oliveira, Espanha
- **Endereço postal:** Carrer Provença 60, 08901 Hospitalet de Llobregat, Barcelona, Spain
- **Autoridade de controle:** [AEPD](https://www.aepd.es), C/ Jorge Juan, 6,
  28001 Madrid, Espanha

---

## 14. Um pequeno glossário

- **Dado pessoal.** Qualquer informação que identifique você, ou que possa
  identificar você quando combinada com outros dados. O seu e-mail é dado
  pessoal. O seu registro de humor é dado pessoal.
- **Controlador.** A parte que decide por que e como os dados pessoais são
  tratados. No caso do Tides, é Tiago Oliver Pinheiro Oliveira.
- **Operador / suboperador.** Uma parte que trata dados pessoais por conta do
  controlador, sob as instruções do controlador, sob um contrato que diz isso. A
  **Railway, a Sentry, a OpenAI, a RevenueCat e a Resend** são os suboperadores do Tides.
- **Destinatário.** Qualquer um a quem os seus dados pessoais sejam divulgados —
  um grupo mais amplo que o dos suboperadores, porque um destinatário não precisa
  estar agindo sob as nossas instruções. O Tides tem quatro: **o Google e a Apple
  como provedores de login** (**Seções 6.1 e 6.1-bis**), a **Open-Meteo**
  (**Seção 6.5**) e, de novo, **a Apple e o Google** quando o seu celular
  transforma uma coordenada no nome de um lugar (**Seções 3.4 e 6.7**). Nós os
  nomeamos como destinatários, e não como suboperadores, porque nenhuma dessas
  etapas é realizada sob as nossas instruções nem sob um acordo de tratamento de
  dados conosco — e chamá-los de suboperadores reivindicaria, em seu favor, uma
  proteção que não obtivemos.
- **Base legal.** O fundamento jurídico do artigo 6º do RGPD que justifica uma
  dada atividade de tratamento. As quatro em que nos apoiamos são:
  consentimento (art. 6º, 1, a)), execução de contrato (art. 6º, 1, b)),
  obrigação legal (art. 6º, 1, c)), usada só para o registro do que você
  aceitou (**Seção 2-bis**), e legítimo interesse (art. 6º, 1, f)).
- **Consentimento explícito (artigo 9º, 2, a), do RGPD).** Para dados
  relativos à saúde, o artigo 9º exige uma condição além da base legal. Para
  o seu diário, as leituras com IA e *O que o Tides vai percebendo*, a que
  usamos é o seu consentimento explícito (**Seção 2-bis**).
- **Direitos do titular.** Os direitos previstos nos artigos 15 a 22 do RGPD.
  Veja a **Seção 7**.
