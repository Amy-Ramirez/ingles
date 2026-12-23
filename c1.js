/* Camino a C1: estructuras y vocabulario avanzado, sonidos difíciles para hispanohablantes,
   fines de semana intensivos y simulacro C1. En los tests y pares, la app baraja las opciones al mostrarlas. */

// ---------- ESTRUCTURAS C1 ----------
// Van con peso bajo: aparecen solas en tu plan cuando ya dominas tus errores de base.
ERRORS.push(
  { id: 'c1inv', t: 'C1 · Inversión para dar énfasis', w: 1.4,
    rule: 'Si empiezas con una expresión negativa o restrictiva (<b>Not only, Never, Rarely, Hardly, No sooner, Only when, Under no circumstances</b>), el auxiliar va delante del sujeto: Never <b>have I seen</b>… · Not only <b>did we</b> grow, but we also… Se usa en presentaciones y textos formales.',
    speak: ['Give a short speech about an achievement. Use "Not only did…" and "Never have I…".', 'Describe the best trip of your life using "Rarely", "No sooner… than" and "Only then".'],
    items: [
      { fix: 'Never I have seen such good results.', a: ['Never have I seen such good results.'] },
      { fix: 'Not only we increased sales, but we also cut costs.', a: ['Not only did we increase sales, but we also cut costs.'] },
      { mc: '___ had we launched the site than it crashed.', o: ['No sooner', 'Hardly', 'Not until'], c: 0 },
      { mc: 'Only when I moved abroad ___ how much I had to learn.', o: ['did I realise', 'I realised', 'I did realise'], c: 0 },
      { mc: 'Under no circumstances ___ this data.', o: ['should you share', 'you should share', 'you share'], c: 0 },
      { mc: '___ I known about the delay, I would have called.', o: ['Had', 'If', 'Should'], c: 0 },
      { mc: 'Little ___ that the job would change her life.', o: ['did she know', 'she knew', 'she did know'], c: 0 },
      { mc: '___ you need any help, just let me know.', o: ['Should', 'Would', 'Had'], c: 0 }
    ] },
  { id: 'c1cleft', t: 'C1 · Enfatizar: what… is, it was… that', w: 1.4,
    rule: 'Para destacar una parte de la frase: <b>What</b> I enjoy most <b>is</b> solving problems · <b>It was</b> the price <b>that</b> put people off · <b>The reason (why)</b> I left <b>was that</b>… · <b>All</b> I need <b>is</b> a chance. Suena muy natural en entrevistas.',
    speak: ['Answer "Why should we hire you?" starting with "What I bring is…" and "The reason I…".', 'Complain about something using "What annoys me most is…" and "It\'s not… that…, it\'s…".'],
    items: [
      { fix: 'That I like most is the team.', a: ['What I like most is the team.'] },
      { fix: 'It was the price what surprised me.', a: ['It was the price that surprised me.', 'It was the price which surprised me.'] },
      { mc: '___ really matters is how customers feel.', o: ['What', 'That', 'Which'], c: 0 },
      { mc: 'It was only later ___ I understood the problem.', o: ['that', 'when that', 'what'], c: 0 },
      { mc: 'The reason ___ I applied is that I love the brand.', o: ['why', 'because', 'for what'], c: 0 },
      { mc: 'All I ___ is five minutes of your time.', o: ['need', 'am needing', 'needing'], c: 0 },
      { mc: 'What we did ___ simplify the whole process.', o: ['was', 'it was', 'were'], c: 0 }
    ] },
  { id: 'c1hedge', t: 'C1 · Matizar y suavizar (hedging)', w: 1.6,
    rule: 'Un C1 no afirma a lo bruto: matiza. <b>It seems / appears that</b>… · <b>tend to</b> · <b>is likely to</b> · <b>might well</b> · <b>arguably</b> · <b>to some extent</b> · <b>I would argue that</b>… · <b>It could be that</b>… En Reino Unido es también cortesía.',
    speak: ['Give your opinion on remote work without sounding too direct. Use "tend to", "arguably" and "to some extent".', 'Disagree politely with this idea: "AI will replace all analysts". Use "I would argue that…" and "might well".'],
    items: [
      { mc: 'Younger customers ___ to shop on their phones.', o: ['tend', 'trend', 'intend'], c: 0 },
      { mc: 'It ___ that the campaign had little effect.', o: ['appears', 'is appearing', 'looks'], c: 0 },
      { mc: 'This is ___ the best season we have ever had.', o: ['arguably', 'arguing', 'argued'], c: 0 },
      { mc: 'I agree with you to some ___.', o: ['extent', 'extension', 'extend'], c: 0 },
      { mc: 'Prices might ___ go up next year.', o: ['well', 'good', 'much'], c: 0 },
      { mc: 'I would ___ that quality matters more than speed.', o: ['argue', 'discuss', 'dispute'], c: 0 },
      { mc: 'She is ___ to accept the offer.', o: ['unlikely', 'improbable', 'unlike'], c: 0 }
    ] },
  { id: 'c1part', t: 'C1 · Frases con participio', w: 1.2,
    rule: 'Unen ideas sin repetir sujeto: <b>Having finished</b> the report, I went home · <b>Based</b> in Madrid, the company… · <b>Not knowing</b> what to do, she called me. El sujeto tiene que ser el mismo en las dos partes.',
    speak: ['Tell the story of your career using "Having studied…", "Working as…" and "Wanting to…".'],
    items: [
      { fix: 'Having finish the report, I went home.', a: ['Having finished the report, I went home.'] },
      { mc: '___ in Milan, the brand sells all over the world.', o: ['Based', 'Basing', 'Being base'], c: 0 },
      { mc: '___ what to say, she stayed silent.', o: ['Not knowing', 'Not known', 'Without know'], c: 0 },
      { mc: '___ from a distance, the logo looks like a bird.', o: ['Seen', 'Seeing', 'Having seen'], c: 0 },
      { mc: '___ in data for years, I know its limits.', o: ['Having worked', 'Have worked', 'Worked'], c: 0 },
      { mc: 'The report, ___ last week, caused a debate.', o: ['published', 'publishing', 'which published'], c: 0 }
    ] },
  { id: 'c1colloc', t: 'C1 · Colocaciones precisas', w: 1.6,
    rule: 'En C1 se nota qué palabras van juntas: <b>raise</b> awareness · <b>pose</b> a risk · <b>reach</b> a consensus · <b>highly</b> unlikely · <b>deeply</b> concerned · <b>strongly</b> recommend · <b>bear</b> in mind · <b>draw</b> a conclusion.',
    speak: ['Present a risk in your work using "pose a risk", "bear in mind" and "highly unlikely".', 'Summarise a decision using "reach a consensus", "draw a conclusion" and "strongly recommend".'],
    items: [
      { mc: 'The campaign ___ awareness of textile waste.', o: ['raised', 'rose', 'lifted'], c: 0 },
      { mc: 'Late deliveries ___ a serious risk.', o: ['pose', 'put', 'make'], c: 0 },
      { mc: 'It took hours to ___ a consensus.', o: ['reach', 'arrive', 'get to'], c: 0 },
      { mc: 'It is ___ unlikely that they will agree.', o: ['highly', 'strongly', 'deeply'], c: 0 },
      { mc: 'Please ___ in mind that prices may change.', o: ['bear', 'take', 'hold'], c: 0 },
      { mc: 'What conclusions can we ___ from this?', o: ['draw', 'make out', 'take out'], c: 0 },
      { mc: 'The new policy came into ___ in May.', o: ['effect', 'affect', 'action'], c: 0 },
      { mc: 'We need to ___ the gap between data and design.', o: ['bridge', 'cross', 'join'], c: 0 }
    ] }
);

// ---------- VOCABULARIO C1 ----------
[
  ['to overlook', 'pasar por alto', 'We overlooked a small but costly detail.'], ['to undermine', 'debilitar, socavar', 'Constant discounts undermine the brand.'],
  ['to underpin', 'sustentar', 'Good data underpins every decision we make.'], ['to outweigh', 'pesar más que', 'The benefits outweigh the risks.'],
  ['to tackle', 'abordar (un problema)', 'We need to tackle returns first.'], ['to streamline', 'agilizar, simplificar', 'We streamlined the approval process.'],
  ['to foster', 'fomentar', 'Good managers foster trust.'], ['to hinder', 'dificultar', 'Old systems hinder our progress.'],
  ['to leverage', 'aprovechar', 'We can leverage our customer data.'], ['to scrutinise', 'examinar a fondo', 'Every invoice was scrutinised.'],
  ['to pinpoint', 'identificar con precisión', "It's hard to pinpoint the exact cause."], ['to convey', 'transmitir', 'The chart conveys the message clearly.'],
  ['to entail', 'implicar, conllevar', 'What does the role entail?'], ['to advocate for', 'defender (una idea)', 'I advocate for fewer, better products.'],
  ['to weigh up', 'sopesar', 'Weigh up the pros and cons.'], ['to iron out', 'resolver (detalles)', 'We still need to iron out a few details.'],
  ['to spearhead', 'liderar (una iniciativa)', 'She spearheaded the rebrand.'], ['to stem from', 'provenir de', 'The delay stems from a supplier issue.'],
  ['to boil down to', 'reducirse a', 'It all boils down to price.'], ['to gloss over', 'pasar por encima de (sin profundizar)', 'He glossed over the bad results.'],
  ['to come up against', 'encontrarse con (un obstáculo)', 'We came up against some resistance.'], ['to live up to', 'estar a la altura de', 'The product lived up to expectations.'],
  ['to fall short of', 'quedarse por debajo de', 'Sales fell short of the target.'], ['to rule out', 'descartar', "We can't rule out a delay."],
  ['to phase out', 'eliminar gradualmente', 'Plastic bags are being phased out.'], ['to make do with', 'arreglárselas con', "We'll have to make do with a smaller budget."],
  ['thorough', 'minucioso', 'She did a thorough analysis.'], ['subtle', 'sutil', "There's a subtle difference between the two."],
  ['robust', 'sólido', 'We need a more robust forecast.'], ['feasible', 'viable', 'Is it feasible to launch in March?'],
  ['prone to', 'propenso a', 'Manual reports are prone to errors.'], ['reluctant to', 'reacio a', 'He was reluctant to change suppliers.'],
  ['outdated', 'anticuado', 'The dashboard is based on outdated figures.'], ['far-fetched', 'inverosímil', "It sounds far-fetched, but it's true."],
  ['resourceful', 'con recursos, ingeniosa', "I'm resourceful when budgets are tight."], ['articulate', 'que se expresa muy bien', 'She is confident and articulate.'],
  ['down-to-earth', 'con los pies en la tierra', "He's successful but very down-to-earth."], ['a setback', 'un contratiempo', 'The strike was a major setback.'],
  ['a shortcoming', 'una carencia', 'The report has a few shortcomings.'], ['a breakthrough', 'un gran avance', 'The new fabric was a breakthrough.'],
  ['a bottleneck', 'un cuello de botella', 'Approvals are the main bottleneck.'], ['leeway', 'margen de maniobra', "There's some leeway on the deadline."],
  ['a caveat', 'una salvedad', 'There is one caveat: the sample is small.'], ['a discrepancy', 'una discrepancia', 'I found a discrepancy in the figures.'],
  ['a misconception', 'una idea equivocada', "It's a common misconception."], ['a stepping stone', 'un trampolín (para algo mejor)', 'This job is a stepping stone.'],
  ['a ballpark figure', 'una cifra aproximada', 'Can you give me a ballpark figure?'], ['the elephant in the room', 'el problema que nadie menciona', "Let's address the elephant in the room."],
  ['to play it by ear', 'improvisar, ir viendo', "Let's play it by ear."], ['to get the hang of', 'cogerle el truco a', "I'm getting the hang of it."],
  ['to be out of my depth', 'verme superada', 'At first I felt out of my depth.'], ['to bite the bullet', 'hacer de tripas corazón', 'I bit the bullet and called them.'],
  ['nevertheless', 'no obstante', 'It was risky. Nevertheless, we went ahead.'], ['albeit', 'aunque (formal)', 'Sales grew, albeit slowly.'],
  ['hence', 'de ahí, por lo tanto (formal)', 'Demand is high, hence the price.'], ['provided (that)', 'siempre que', "I'll come, provided that I finish on time."],
  ['by and large', 'en general', 'By and large, customers are happy.'], ['when it comes to', 'en lo que respecta a', "When it comes to data, she's the best."],
  ['to say the least', 'por no decir más', 'It was a surprise, to say the least.'], ['in hindsight', 'visto en retrospectiva', 'In hindsight, we should have waited.']
].forEach(([en, es, ex]) => VOCAB.push({ id: 'v' + VOCAB.length, en, es, ex, t: 'c1' }));

// ---------- SONIDOS DIFÍCILES PARA HISPANOHABLANTES ----------
// p: pares que se confunden · s: frase para practicar
const SOUNDS = [
  { id: 'i', n: 'ship / sheep', ipa: '/ɪ/ · /iː/', tip: 'La de «ship» es corta y relajada, entre la i y la e. La de «sheep» es larga y con sonrisa.', p: [['ship', 'sheep'], ['live', 'leave'], ['fill', 'feel'], ['it', 'eat'], ['sit', 'seat'], ['chip', 'cheap']], s: "I'm leaving because I can't live in this cheap little street." },
  { id: 'ae', n: 'cat / cut', ipa: '/æ/ · /ʌ/', tip: '«Cat»: boca muy abierta, casi una mezcla de a y e. «Cut»: una a corta y relajada.', p: [['cat', 'cut'], ['ran', 'run'], ['cap', 'cup'], ['bag', 'bug'], ['match', 'much'], ['began', 'begun']], s: 'The young man ran for the bus with much luck and a black bag.' },
  { id: 'v', n: 'berry / very', ipa: '/b/ · /v/', tip: 'Para la v, apoya los dientes de arriba en el labio de abajo y haz que vibre. No es una b.', p: [['berry', 'very'], ['boat', 'vote'], ['best', 'vest'], ['ban', 'van'], ['bet', 'vet']], s: 'I have a very valuable interview in November.' },
  { id: 'j', n: 'yet / jet', ipa: '/j/ · /dʒ/', tip: '«Yet» es suave, como una i rápida. «Jet» empieza con un golpe, como una d seguida de y fuerte.', p: [['yet', 'jet'], ['yes', 'Jess'], ['yolk', 'joke'], ['use', 'juice'], ['year', 'jeer']], s: 'Yes, you can use your new jacket this year for your job.' },
  { id: 'sh', n: 'chair / share', ipa: '/tʃ/ · /ʃ/', tip: '«Share» es el sonido de pedir silencio: shhh, sin golpe. «Chair» sí empieza con golpe.', p: [['chair', 'share'], ['cheap', 'sheep'], ['watch', 'wash'], ['choose', 'shoes'], ['chop', 'shop']], s: 'She should share the fresh English fashion show with the chairwoman.' },
  { id: 's', n: 'price / prize', ipa: '/s/ · /z/', tip: 'La /z/ vibra como una abeja: ponte la mano en la garganta. Muchos plurales suenan /z/: jobs, bags.', p: [['price', 'prize'], ['ice', 'eyes'], ['loose', 'lose'], ['place', 'plays'], ['rice', 'rise']], s: 'These shoes were his, but the jeans and the bags are hers.' },
  { id: 'th', n: 'think / sink', ipa: '/θ/ · /s/', tip: 'Saca la punta de la lengua entre los dientes. Es la z de Madrid en «zapato».', p: [['think', 'sink'], ['thing', 'sing'], ['mouth', 'mouse'], ['path', 'pass'], ['thick', 'sick']], s: 'I think both things are worth three thousand pounds.' },
  { id: 'dh', n: 'day / they', ipa: '/d/ · /ð/', tip: 'Lengua entre los dientes, pero con voz: como la d de «nada». Está en the, this, they, other.', p: [['day', 'they'], ['den', 'then'], ['dough', 'though'], ['dare', 'there'], ['breed', 'breathe']], s: 'They said that the other brother would rather be there.' },
  { id: 'h', n: 'art / heart', ipa: '∅ · /h/', tip: 'La h es solo aire, como empañar un cristal. No es la jota española.', p: [['art', 'heart'], ['ear', 'hear'], ['air', 'hair'], ['eat', 'heat'], ['old', 'hold']], s: 'I hope he has half an hour to help me at home.' },
  { id: 'o', n: 'walk / work', ipa: '/ɔː/ · /ɜː/', tip: '«Work» no lleva o: labios relajados y un sonido largo parecido a una e apagada. «Walk» sí redondea los labios, y la l no suena.', p: [['walk', 'work'], ['ward', 'word'], ['four', 'fur'], ['born', 'burn'], ['short', 'shirt']], s: 'I walk to work early on Thursday, in my short purple shirt.' },
  { id: 'ow', n: 'not / note', ipa: '/ɒ/ · /əʊ/', tip: '«Note» se mueve: empieza abierta y acaba en u. «Not» es corta y no se mueve.', p: [['not', 'note'], ['want', "won't"], ['cost', 'coast'], ['got', 'goat'], ['rod', 'road']], s: "I don't know if the coast road is open, so I won't go alone." },
  { id: 'ed', n: 'Pasados en -ed', ipa: '/t/ · /d/ · /ɪd/', tip: 'Solo se añade una sílaba si el verbo acaba en t o d: want-ed, need-ed. «Worked» suena «workt», «called» suena «calld».', p: [['work', 'worked'], ['call', 'called'], ['ask', 'asked'], ['need', 'needed'], ['start', 'started']], s: 'I worked hard, asked questions, called clients and started a project they needed.' },
  { id: 'sp', n: 'S + consonante', ipa: '/sp/ · /st/ · /sk/', tip: 'Nada de «e» delante: no es «espain». Empieza con una s larga: sssspain, sssstreet.', p: [['state', 'estate'], ['steam', 'esteem'], ['scape', 'escape'], ['special', 'especial'], ['specially', 'especially']], s: 'I speak Spanish at school and study statistics in Spain.' }
];

// ---------- FINES DE SEMANA INTENSIVOS ----------
// 2 días × 4 bloques de 50 min. d: [sábado, domingo]; cada tarea = [qué hacer, a dónde ir]
const INTENSIVE = [
  { t: 'Soltarte a hablar', g: 'Terminar el domingo hablando 3 minutos seguidos sin traducir.', d: [
    [['Calentar y oído', [['20 tarjetas del scroll', '#feed'], ['Un vídeo con preguntas', '#listen'], ['Resúmelo en voz alta 1 minuto', '#speak']]],
     ['Clase con la profe', [['Clase guiada completa', '#clase'], ['Repite en voz alta cada corrección 3 veces', '#clase']]],
     ['Sonidos', [['Dos sonidos: oído y frase grabada', '#sonidos'], ['Shadowing de 10 frases', '#shadow']]],
     ['Narrar tu vida', [['Cocina o pasea 30 min contando en inglés lo que haces', ''], ['Apunta 5 palabras que te faltaron', '#vocab/add']]]],
    [['Repasar lo de ayer', [['Tarjetas pendientes', '#vocab'], ['Repite la frase grabada de ayer y compárala', '#sonidos']]],
     ['Clase: conversación libre', [['Conversación de 12 turnos sobre tu fin de semana', '#clase']]],
     ['Una serie en inglés', [['Un capítulo con subtítulos en inglés', ''], ['Cuenta el argumento en voz alta, 2 minutos', '#speak']]],
     ['Examen semanal', [['Haz el examen', '#examen'], ['Graba 3 minutos: qué has aprendido este finde', '#recs']]]]] },
  { t: 'Entrevista en inglés', g: 'Tener 6 respuestas que dices sin leer.', d: [
    [['Tu presentación', [['Escribe o mejora «Tell me about yourself»', '#q/0'], ['Grábala hasta que salga en 90 segundos', '#q/0']]],
     ['Tus historias', [['Escribe 3 historias con el método STAR', '#entrevista'], ['Dilas en voz alta, sin leer', '#entrevista']]],
     ['Clase: entrevista', [['Entrevista completa con la profe', '#clase'], ['Copia sus versiones mejoradas en tus respuestas', '#entrevista']]],
     ['Vocabulario del puesto', [['Lee 3 ofertas reales de Londres y saca 10 palabras', ''], ['Añádelas a tus tarjetas', '#vocab/add']]]],
    [['Repasar', [['Tarjetas pendientes', '#vocab'], ['Tus errores de ayer', '#drill']]],
     ['Preguntas difíciles', [['Debilidades, errores, conflicto y sueldo', '#entrevista'], ['Shadowing: Entrevista', '#shadow/0']]],
     ['Simulacro real', [['Simulacro de 5 preguntas, vestida y sentada como en una entrevista', '#sim'], ['Segunda entrevista con la profe', '#clase']]],
     ['Examen semanal', [['Haz el examen', '#examen'], ['Apunta las 3 respuestas que peor salieron', '#entrevista']]]]] },
  { t: 'Precisión de C1', g: 'Usar inversión, énfasis y matices sin pensarlo.', d: [
    [['Dar énfasis', [['Practica la inversión', '#drill/c1inv'], ['Practica «What I like is…»', '#drill/c1cleft'], ['Inventa 6 frases tuyas en voz alta', '#speak']]],
     ['Matizar', [['Practica el hedging', '#drill/c1hedge'], ['Clase: debate C1', '#clase']]],
     ['Leer como un C1', [['Lee un artículo de The Guardian o The Economist', ''], ['Añade 8 palabras o expresiones', '#vocab/add'], ['Resúmelo en voz alta, 2 minutos', '#speak']]],
     ['Escribir', [['Escribe 200 palabras de opinión sobre el artículo y pide corrección', '#escribir']]]],
    [['Repasar', [['Tarjetas pendientes', '#vocab'], ['Colocaciones C1', '#drill/c1colloc']]],
     ['Vídeo de nivel C1', [['Un vídeo C1 o C2 con preguntas', '#listen'], ['Vuelve a verlo con subtítulos en inglés', '#listen']]],
     ['Clase: debate C1', [['Defiende la postura contraria a la tuya', '#clase'], ['Participios C1', '#drill/c1part']]],
     ['Examen semanal', [['Haz el examen', '#examen'], ['Reescribe el texto de ayer con las correcciones', '#escribir']]]]] },
  { t: 'Un finde en Londres sin salir de casa', g: 'Pasar dos días viviendo en inglés.', d: [
    [['Mañana londinense', [['Todo el móvil en inglés hasta el lunes', '#habito'], ['20 tarjetas del scroll', '#feed'], ['Shadowing: Londres', '#shadow/4']]],
     ['Buscar piso', [['Mira 5 habitaciones reales en Londres y describe la mejor en voz alta', '#speak'], ['Clase: piso y gestiones', '#clase']]],
     ['Comprar y quejarse', [['Escribe un email de reclamación y pide corrección', '#escribir'], ['Clase: resolver un problema por teléfono', '#clase']]],
     ['Plan de noche', [['Una película en inglés con subtítulos en inglés', '']]]],
    [['Small talk', [['Shadowing: Small talk', '#shadow/5'], ['Cuenta tu sábado 2 minutos, en pasado', '#speak']]],
     ['Hablar con una persona', [['30 min con alguien real: intercambio, profe o amiga', ''], ['Si no tienes a nadie: conversación con la profe', '#clase']]],
     ['Oído de verdad', [['Un pódcast británico de 20 min paseando', ''], ['Dos sonidos: oído y frase grabada', '#sonidos']]],
     ['Examen semanal', [['Haz el examen', '#examen'], ['Graba «A day in my London life», 2 minutos', '#recs']]]]] }
];

// ---------- SIMULACRO C1 ----------
RETESTS.push({ id: 'D', week: 20, title: 'Simulacro C1 (semana 20)',
  grammar: [
    { q: 'Not until the figures were checked ___ the mistake.', o: ['did anyone notice', 'anyone noticed', 'anyone did notice', 'noticed anyone'], c: 0 },
    { q: '___ it not been for her advice, I would have accepted.', o: ['Had', 'If', 'Should', 'Were'], c: 0 },
    { q: 'He is thought ___ the company in 2019.', o: ['to have left', 'to leave', 'that he left', 'having left'], c: 0 },
    { q: 'I would sooner you ___ anyone about this.', o: ["didn't tell", "don't tell", "won't tell", 'not tell'], c: 0 },
    { q: '___ considered every option, the board voted.', o: ['Having', 'Being', 'Have', 'To have'], c: 0 },
    { q: 'What the team lacks ___ a clear direction.', o: ['is', 'are', 'it is', 'being'], c: 0 },
    { q: 'It is essential that every candidate ___ on time.', o: ['be', 'is being', 'will be', 'being'], c: 0 },
    { q: 'There is no point ___ the same mistake twice.', o: ['in making', 'to make', 'of make', 'for making'], c: 0 },
    { q: 'However hard ___, I could not open it.', o: ['I tried', 'did I try', 'I had try', 'tried I'], c: 0 },
    { q: 'She objected to ___ about her private life.', o: ['being asked', 'be asked', 'asking', 'have been asked'], c: 0 },
    { q: 'The sooner we start, ___ we will finish.', o: ['the sooner', 'sooner', 'the soonest', 'so sooner'], c: 0 },
    { q: 'You ___ have bothered; I had already done it.', o: ["needn't", "mustn't", "can't", "mightn't"], c: 0 }
  ],
  vocab: [
    { q: 'The benefits far ___ the costs.', o: ['outweigh', 'overweigh', 'outgrow', 'overtake'], c: 0 },
    { q: 'It all boils ___ to trust.', o: ['down', 'up', 'over', 'out'], c: 0 },
    { q: 'The results fell ___ of expectations.', o: ['short', 'low', 'down', 'under'], c: 0 },
    { q: 'She is ___ to admit she was wrong.', o: ['reluctant', 'resistant', 'relevant', 'redundant'], c: 0 },
    { q: 'There is one ___: the sample is very small.', o: ['caveat', 'leeway', 'setback', 'hint'], c: 0 },
    { q: 'We cannot ___ out a strike.', o: ['rule', 'make', 'set', 'put'], c: 0 },
    { q: 'Sales grew, ___ slowly.', o: ['albeit', 'despite', 'whereas', 'hence'], c: 0 },
    { q: '"In hindsight" means…', o: ['looking back now', 'in secret', 'in the near future', 'without thinking'], c: 0 }
  ],
  reading: { text: `Few ideas have travelled as widely, or been misunderstood as thoroughly, as the notion that expertise takes ten thousand hours. The figure comes from research on violinists, but the original study made a narrower claim: what set the best apart was not simply time, but time spent on demanding, purposeful practice with immediate feedback. Repeating what one can already do, however pleasant, contributes surprisingly little.\n\nThe distinction matters because it cuts both ways. It is encouraging, in that progress depends less on talent than we tend to assume. Yet it is also uncomfortable, since it suggests that many of the hours we proudly count may be worth rather less than we think. Anyone who has driven a car daily for twenty years without becoming a noticeably better driver will recognise the point.`,
    qs: [
      { q: 'What does the writer say about the original study?', o: ['Its claim was more limited than people think', 'It was badly designed', 'It was about drivers', 'It proved talent is everything'], c: 0 },
      { q: 'What kind of practice made the difference?', o: ['Challenging practice with feedback', 'Long and relaxed practice', 'Practice in groups', 'Repeating familiar pieces'], c: 0 },
      { q: '"It cuts both ways" means that the idea…', o: ['has a positive and a negative side', 'is divided in two parts', 'is wrong', 'is easy to apply'], c: 0 },
      { q: 'Why is the idea uncomfortable?', o: ['Some of our hours may count for little', 'We need more talent', 'We need exactly 10,000 hours', 'Feedback is expensive'], c: 0 },
      { q: 'The driving example illustrates…', o: ['repetition without improvement', 'the value of experience', 'the danger of cars', 'purposeful practice'], c: 0 }
    ] },
  listening: { text: "I'll be frank: when the idea was first put to me, I was sceptical, to say the least. We'd tried a subscription model back in 2021, and it had fallen flat. What changed my mind wasn't the forecast, which, let's face it, you can make say anything. It was sitting in on the customer calls. Time and again, people told us they weren't after more clothes; they wanted fewer decisions. So we're not selling a box of clothes. We're selling a bit of breathing space. Now, whether that's enough to sustain a business in the long run remains to be seen, and I'd be lying if I said I wasn't nervous. But had we waited for certainty, somebody else would have got there first.",
    qs: [
      { q: 'What was his first reaction?', o: ['Doubtful', 'Enthusiastic', 'Angry', 'Indifferent'], c: 0 },
      { q: 'What changed his mind?', o: ['Listening to customers', 'The sales forecast', 'A competitor', 'The 2021 results'], c: 0 },
      { q: 'What do customers really want?', o: ['To decide less', 'More clothes', 'Lower prices', 'Faster delivery'], c: 0 },
      { q: 'How does he feel about the long term?', o: ['Uncertain', 'Fully confident', 'Uninterested', 'Pessimistic'], c: 0 },
      { q: 'Why did they not wait?', o: ['Someone else would have done it first', 'The board insisted', 'They had spent the money', 'They were certain it would work'], c: 0 }
    ] },
  write: 'Write an essay (220–260 words): "Companies should be legally responsible for the waste their products create." Discuss two arguments, say which is stronger and why. Use at least one inversion and two linkers from your C1 list.',
  speak: 'Speak for 2 minutes: "Is it better to be a specialist or a generalist?" Compare both, hedge your opinion and reach a conclusion.' });
