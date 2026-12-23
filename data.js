/* Contenido personal de la app de inglés de Amy.
   Todo sale de su diagnóstico del 18-nov-2026. Para actualizarlo, edita aquí. */

// ---------- DIAGNÓSTICO Y NIVELES ----------
// Escala numérica para la gráfica: 2=A2 · 2.5=A2+ · 3=B1 · 3.5=B1+ · 4=B2 · 4.5=B2+ · 5=C1 · 5.5=C1+ · 6=C2
const LEVELS = { 2: 'A2', 2.5: 'A2+', 3: 'B1', 3.5: 'B1+', 4: 'B2', 4.5: 'B2+', 5: 'C1', 5.5: 'C1+', 6: 'C2' };
const SKILLS = [
  { id: 'listening', n: 'Listening', c: '#c2410c' },
  { id: 'grammar', n: 'Gramática', c: '#2563eb' },
  { id: 'vocab', n: 'Vocabulario', c: '#7c3aed' },
  { id: 'reading', n: 'Lectura', c: '#0f766e' },
  { id: 'writing', n: 'Writing', c: '#be185d' },
  { id: 'speaking', n: 'Speaking', c: '#a16207' }
];
const START = '2026-11-18'; // día 1 del plan
const DIAGNOSIS = {
  date: '2026-11-18', label: 'Diagnóstico',
  skills: { grammar: 3, vocab: 3.5, reading: 3.5, listening: 2.5, writing: 3, speaking: null },
  notes: {
    grammar: '7/15. Dominas condicionales 2.º y 3.º, pasado perfecto y pasiva. Fallas en calcos del español y en -ing tras preposición.',
    vocab: '5/9. Falsos amigos bien. Faltan phrasal verbs y colocaciones de trabajo (fill in, expand on).',
    reading: '5,5/8. Captas la idea y deduces bien; pierdes precisión (marked down, by no means).',
    listening: 'Charla TED británica: entiendes el primer minuto y luego se pierde. Tu punto más débil y el que más rápido va a subir.',
    writing: 'Email claro y bien organizado, con calcos (contact with me, thank you in advice, experience on).',
    speaking: 'Pendiente: grábate con las dos preguntas del día 1.'
  }
};

// ---------- TUS ERRORES (el plan diario sale de aquí) ----------
// Cada ítem: fix = frase mal → la escribes bien (a = respuestas válidas) · mc = elegir opción (c = índice correcto)
const ERRORS = [
  { id: 'calco', t: 'Calcos del español', w: 3,
    rule: 'Hay verbos que en inglés no llevan la preposición o la estructura del español. Apréndelos como bloques: <b>I agree</b> · <b>depends on</b> · <b>contact me</b> · <b>thank you in advance</b> · <b>experience with/in</b> · <b>explain sth to sb</b> · <b>tell me</b> · <b>discuss sth</b> · <b>want you to…</b>',
    speak: ['Tell me about a time you disagreed with someone at work. Use "I agree / I don\'t agree".', 'Explain to a friend what your job is. Use "explain + thing + to + person".'],
    items: [
      { fix: 'I am agree with you.', a: ['I agree with you.'] },
      { fix: 'It depends of the situation.', a: ['It depends on the situation.'] },
      { fix: 'Please contact with me if you have any questions.', a: ['Please contact me if you have any questions.'] },
      { fix: 'Thank you in advice.', a: ['Thank you in advance.'] },
      { fix: 'I have experience on SQL and Python.', a: ['I have experience with SQL and Python.', 'I have experience in SQL and Python.'] },
      { fix: 'She explained me the problem.', a: ['She explained the problem to me.'] },
      { fix: 'Can you say me the price?', a: ['Can you tell me the price?'] },
      { fix: 'We discussed about the budget.', a: ['We discussed the budget.'] },
      { fix: 'I want that you check the numbers.', a: ['I want you to check the numbers.'] },
      { fix: 'I have 26 years.', a: ["I'm 26.", 'I am 26.', "I'm 26 years old.", 'I am 26 years old.'] }
    ] },
  { id: 'since', t: 'Desde hace… (since / for)', w: 3,
    rule: 'Si algo empezó en el pasado y <b>sigue ahora</b>, el inglés usa present perfect, no presente: <b>I have lived</b> in Madrid since 2019 / <b>I\'ve been working</b> here for two years. Si está terminado y dices cuándo (yesterday, in 2022), pasado simple: <b>I sent</b> it yesterday.',
    speak: ['How long have you lived in Madrid? How long have you studied English? How long have you been in your current job?', 'Talk about three things you have done this year (no dates!) and three things you did last year (with dates).'],
    items: [
      { fix: 'I live in Madrid since 2019.', a: ['I have lived in Madrid since 2019.', "I've lived in Madrid since 2019.", 'I have been living in Madrid since 2019.', "I've been living in Madrid since 2019."] },
      { fix: 'I work here for two years.', a: ['I have worked here for two years.', "I've worked here for two years.", 'I have been working here for two years.', "I've been working here for two years."], h: '(y sigues trabajando aquí)' },
      { fix: 'How long do you work in marketplace?', a: ['How long have you worked in marketplace?', 'How long have you been working in marketplace?'] },
      { fix: 'I have finished my master in 2022.', a: ["I finished my Master's in 2022.", "I finished my master's in 2022.", "I finished my master's degree in 2022.", "I finished my Master's degree in 2022."] },
      { fix: 'Yesterday I have sent the report to my boss.', a: ['Yesterday I sent the report to my boss.', 'I sent the report to my boss yesterday.'] },
      { mc: 'I ___ her since university.', o: ['know', 'knew', 'have known'], c: 2 },
      { mc: "I've been studying English ___ March.", o: ['for', 'since', 'during'], c: 1 },
      { mc: 'I ___ to London three times.', o: ['went', 'have been', 'am been'], c: 1 },
      { mc: 'We ___ the new dashboard last week.', o: ['launched', 'have launched', 'have been launching'], c: 0 }
    ] },
  { id: 'ing', t: 'Preposición + -ing', w: 3,
    rule: 'Después de una preposición (to en <i>looking forward to</i>, <i>used to</i>; in, at, about, for, before, after, without…) el verbo va en <b>-ing</b>: looking forward to <b>meeting</b> you · I\'m used to <b>waking up</b> early · interested in <b>working</b> in fashion · good at <b>analysing</b> data.',
    speak: ['What are you looking forward to doing this year? What are you used to doing every morning?', 'What are you good at? What are you interested in doing in five years? (good at -ing, interested in -ing)'],
    items: [
      { fix: "I'm looking forward to meet you.", a: ["I'm looking forward to meeting you.", 'I am looking forward to meeting you.'] },
      { fix: "I'm used to wake up early.", a: ["I'm used to waking up early.", 'I am used to waking up early.'] },
      { fix: "I'm interested in work in fashion.", a: ["I'm interested in working in fashion.", 'I am interested in working in fashion.'] },
      { fix: 'Before to start, let me introduce myself.', a: ['Before starting, let me introduce myself.', 'Before I start, let me introduce myself.'] },
      { fix: "I'm good at analyse data.", a: ["I'm good at analysing data.", "I'm good at analyzing data.", 'I am good at analysing data.', 'I am good at analyzing data.'] },
      { fix: "I'm not used to speak English at work.", a: ["I'm not used to speaking English at work.", 'I am not used to speaking English at work.'] },
      { mc: 'Thank you for ___ the time to meet me.', o: ['take', 'taking', 'to take'], c: 1 },
      { mc: "I'm thinking about ___ to London.", o: ['move', 'moving', 'to move'], c: 1 },
      { mc: 'I left without ___ goodbye.', o: ['say', 'to say', 'saying'], c: 2 }
    ] },
  { id: 'agree', t: 'Concordancia: people, information, there are', w: 2,
    rule: '<b>People</b> es plural (people <b>are</b>). <b>Information, advice, experience</b> (= experiencia profesional), <b>news</b> son incontables: nada de <i>an advice</i> ni <i>informations</i>. <b>There were</b> + plural.',
    speak: ['Describe the people in your city and the people at your work. (People are…, people tend to…)', 'Give me some advice about living in Madrid. (some advice, a piece of advice)'],
    items: [
      { fix: 'People is very friendly in London.', a: ['People are very friendly in London.'] },
      { fix: 'There was a lot of people at the meeting.', a: ['There were a lot of people at the meeting.'] },
      { fix: 'The information are on the website.', a: ['The information is on the website.'] },
      { fix: 'Can you give me an advice?', a: ['Can you give me some advice?', 'Can you give me a piece of advice?', 'Can you give me advice?'] },
      { fix: 'I have a lot of experiences in Excel.', a: ['I have a lot of experience in Excel.', 'I have a lot of experience with Excel.'] },
      { fix: 'Everybody know the answer.', a: ['Everybody knows the answer.'] },
      { mc: 'There ___ three candidates for the role.', o: ['is', 'are', 'has'], c: 1 },
      { mc: 'The news ___ good today.', o: ['is', 'are'], c: 0 }
    ] },
  { id: 'unreal', t: 'Pasado "irreal": wish, it\'s time, if', w: 2,
    rule: 'Tras <b>I wish / it\'s (high) time / I\'d rather / if</b> imaginario, el verbo "retrocede": presente → <b>pasado</b> (I wish I <b>had</b> more time · it\'s time we <b>made</b> a decision) y pasado → <b>pasado perfecto</b> (I wish I <b>hadn\'t said</b> that). Nunca <i>if I would</i>.',
    speak: ['Tell me three things you wish were different in your life right now (I wish I had / I wish I could / I wish I was…).', 'If you lived in London, what would you do on a typical Saturday? If you had studied fashion, what would you have done?'],
    items: [
      { mc: 'I wish I ___ more time.', o: ['have', 'had', 'would have'], c: 1 },
      { mc: 'I wish I ___ that to my manager yesterday.', o: ["didn't say", "hadn't said", "wouldn't say"], c: 1 },
      { mc: "It's time we ___ a decision.", o: ['make', 'made', 'will make'], c: 1 },
      { mc: "I'd rather you ___ me first next time.", o: ['call', 'called', 'will call'], c: 1 },
      { mc: "If I ___ you, I'd accept the offer.", o: ['am', 'were', 'would be'], c: 1 },
      { fix: 'If I would have more time, I would study more.', a: ['If I had more time, I would study more.', "If I had more time, I'd study more."] },
      { fix: 'If I would have known, I would have applied.', a: ['If I had known, I would have applied.', "If I'd known, I'd have applied.", "If I had known, I'd have applied."] }
    ] },
  { id: 'future', t: 'Futuro y tiempos perfectos', w: 2,
    rule: '<b>By (the time)…</b> → will <b>have</b> + participio (the meeting will have finished). Después de <b>when / as soon as / before</b> hablando de futuro va <b>presente</b>, no will: I\'ll call you when I <b>arrive</b>. Planes ya organizados: <b>I\'m meeting</b> my manager tomorrow.',
    speak: ['Where will you be and what will you have achieved by this time next year?', 'Tell me your plans for this weekend (I\'m meeting… / I\'m going to…).'],
    items: [
      { mc: 'By the time we arrive, the meeting ___.', o: ['will finish', 'will have finished', 'finishes'], c: 1 },
      { mc: 'By December I ___ here for a year.', o: ['will work', 'will have worked', 'work'], c: 1 },
      { fix: 'I will call you when I will arrive.', a: ['I will call you when I arrive.', "I'll call you when I arrive."] },
      { mc: "I'll send it as soon as I ___ the numbers.", o: ['get', 'will get', 'got'], c: 0 },
      { mc: 'This time tomorrow I ___ my interview.', o: ['will do', 'will be doing', 'do'], c: 1 },
      { mc: "I ___ my manager tomorrow at 10 — it's in the calendar.", o: ['meet', 'am meeting', 'will have met'], c: 1 }
    ] },
  { id: 'contrast', t: 'Contraste: despite, although, however', w: 2,
    rule: '<b>Despite / In spite of</b> + nombre o -ing (despite <b>the delay</b>, despite <b>being</b> tired). <b>Although / Even though</b> + frase completa (although <b>it was raining</b>). <b>However,</b> empieza frase nueva. Nunca <i>despite of</i>.',
    speak: ['Talk about a job you liked despite its problems. Use despite, although and however once each.'],
    items: [
      { mc: '___ her lack of experience, she got the job.', o: ['Although', 'Despite', 'However'], c: 1 },
      { mc: '___ it was raining, we went out.', o: ['Despite', 'Although', 'In spite of'], c: 1 },
      { mc: 'The salary is low. ___, the team is great.', o: ['However', 'Although', 'Despite'], c: 0 },
      { fix: 'Despite of the price, I bought it.', a: ['Despite the price, I bought it.', 'In spite of the price, I bought it.'] },
      { fix: 'Although the delay, we finished on time.', a: ['Despite the delay, we finished on time.', 'In spite of the delay, we finished on time.'] },
      { mc: 'Despite ___ tired, she finished the analysis.', o: ['be', 'being', 'she was'], c: 1 }
    ] },
  { id: 'order', t: 'Orden de la frase', w: 2,
    rule: 'Dentro de otra pregunta no se invierte: Do you know where <b>the office is</b>? · I don\'t know what <b>he wants</b>. Objeto pegado al verbo: I like <b>fashion</b> very much · explain <b>the problem</b> to me. Adverbios de frecuencia: <b>I\'m always</b> late / <b>I always arrive</b> late.',
    speak: ['Ask me five polite questions starting with "Do you know…", "Could you tell me…", "I was wondering…".'],
    items: [
      { fix: 'Do you know where is the office?', a: ['Do you know where the office is?'] },
      { fix: 'Can you tell me what time is it?', a: ['Can you tell me what time it is?'] },
      { fix: 'I like very much fashion.', a: ['I like fashion very much.', 'I really like fashion.', 'I like fashion a lot.'] },
      { fix: 'I always am on time.', a: ['I am always on time.', "I'm always on time."] },
      { fix: 'She explained to me the problem.', a: ['She explained the problem to me.'] },
      { fix: "I don't know what does he want.", a: ["I don't know what he wants."] },
      { fix: 'Could you tell me how much does it cost?', a: ['Could you tell me how much it costs?'] }
    ] },
  { id: 'articles', t: 'Artículos (the / a / nada)', w: 1,
    rule: 'Hablando <b>en general</b>, sin artículo: <b>Fashion</b> is my passion · <b>Life</b> in London is expensive · I work in <b>marketing</b>. Profesiones con <b>a/an</b>: I\'m <b>an</b> economist. Algo concreto que los dos conocemos: <b>the</b> situation.',
    speak: ['Talk about what you love and hate in general: fashion, data, cities, people, money (sin "the"!).'],
    items: [
      { fix: 'It depends on situation.', a: ['It depends on the situation.'] },
      { fix: 'I have a master in Big Data.', a: ["I have a Master's in Big Data.", "I have a master's in Big Data.", "I have a master's degree in Big Data.", "I have a Master's degree in Big Data."] },
      { fix: 'The fashion is my passion.', a: ['Fashion is my passion.'] },
      { fix: "I'm economist.", a: ["I'm an economist.", 'I am an economist.'] },
      { fix: 'The life in London is expensive.', a: ['Life in London is expensive.'] },
      { fix: 'I usually go to the work by metro.', a: ['I usually go to work by metro.', 'I usually go to work by tube.', 'I usually go to work by underground.'] },
      { mc: "She's ___ honest person.", o: ['a', 'an', 'the'], c: 1 }
    ] },
  { id: 'phrasal', t: 'Phrasal verbs y frases de trabajo', w: 3,
    rule: 'Son lo que hace que suenes profesional y natural. Apréndelos con su frase: <b>fill me in</b> (ponme al día) · <b>expand on</b> (desarrollar) · <b>put off</b> (aplazar) · <b>follow up</b> (hacer seguimiento) · <b>reach out</b> (contactar) · <b>catch up</b> (ponerse al día) · <b>run out of</b> (quedarse sin) · <b>make a mistake</b>.',
    speak: ['Describe your last week at work using five of these: fill in, follow up, catch up, put off, reach out, run out of, come up with.'],
    items: [
      { mc: 'Can you ___ me in on the meeting?', o: ['fill', 'catch', 'bring'], c: 0 },
      { mc: 'Could you ___ on that point?', o: ['enlarge', 'expand', 'extend'], c: 1 },
      { mc: "Let's ___ the meeting until Friday.", o: ['put off', 'put on', 'put up'], c: 0 },
      { mc: "I'll ___ up with an email tomorrow.", o: ['follow', 'come', 'go'], c: 0 },
      { mc: "I'd like to ___ out to you about the role.", o: ['reach', 'arrive', 'get'], c: 0 },
      { mc: 'Sales ___ by 12% last quarter.', o: ['raised', 'rose', 'arose'], c: 1 },
      { mc: 'We ran out ___ stock in two days.', o: ['from', 'of', 'with'], c: 1 },
      { mc: 'I ___ a mistake in the forecast.', o: ['did', 'made', 'had'], c: 1 },
      { mc: 'Can we ___ up next week? I want to hear your news.', o: ['catch', 'fill', 'chase'], c: 0 },
      { mc: 'We need to ___ up with a better plan.', o: ['come', 'make', 'bring'], c: 0 },
      { mc: 'He tends to ___ the question whenever I ask about pay.', o: ['sidetrack', 'sidestep', 'sideline'], c: 1 }
    ] }
];

// ---------- TU VOCABULARIO (repetición espaciada) ----------
// t: diag = salió en tu diagnóstico · buy = buying & merchandising · data = datos/marketplace · job = entrevistas y trabajo
const VOCAB = [
  // De tu diagnóstico
  ['marked down', 'rebajado de precio', 'Slow sellers get marked down at the end of the season.', 'diag'],
  ['by no means', 'en absoluto, para nada', 'Retail experience is by no means essential.', 'diag'],
  ['shortlisted', 'preseleccionado/a', 'Only shortlisted candidates will be contacted.', 'diag'],
  ['to chase stock', 'pedir más de lo que se vende bien', 'The dress sold out in a week, so we chased stock.', 'diag'],
  ['slow-moving lines', 'productos que se venden despacio', 'Flag slow-moving lines before they need a markdown.', 'diag'],
  ['commercially minded', 'con visión de negocio', 'We need someone analytical and commercially minded.', 'diag'],
  ['to back up (an opinion)', 'respaldar, justificar', 'Back up your opinions with numbers.', 'diag'],
  ['the right to work', 'el permiso para trabajar', 'Candidates must have the right to work in the UK.', 'diag'],
  ['to fill (someone) in', 'poner al día a alguien', 'Can you fill me in on the latest numbers?', 'diag'],
  ['to expand on', 'desarrollar (una idea)', "I'd like to expand on what I said earlier.", 'diag'],
  ['compelling', 'convincente, muy atractivo', 'She made a compelling case for the new range.', 'diag'],
  ['to sidestep', 'esquivar (un tema)', 'He sidestepped the question about salary.', 'diag'],
  ['to mitigate', 'mitigar, reducir (un riesgo)', 'We need to mitigate the risks before we sign.', 'diag'],
  ['in advance', 'por adelantado', 'Thank you in advance for your time.', 'diag'],
  ['crude oil', 'petróleo crudo', 'Polyester is made from crude oil.', 'diag'],
  ['landfill', 'vertedero', 'Most of those clothes end up in landfill.', 'diag'],
  ['to mend', 'arreglar, remendar', 'Our grandmothers used to mend their clothes.', 'diag'],
  ['off grid', 'sin conexión a la red eléctrica', 'She grew up off grid in the north of England.', 'diag'],
  ['hand-me-downs', 'ropa heredada', 'I wore my sister\'s hand-me-downs as a kid.', 'diag'],
  ['to relocate', 'trasladarse (por trabajo)', "I'm happy to relocate to London.", 'diag'],
  // Buying & merchandising
  ['sell-through (rate)', '% de unidades vendidas sobre las recibidas', 'Full-price sell-through was 68% this season.', 'buy'],
  ['range planning', 'planificación de la colección', 'Range planning starts nine months before launch.', 'buy'],
  ['open-to-buy (OTB)', 'presupuesto de compra disponible', "We've got very little open-to-buy left for spring.", 'buy'],
  ['weeks of cover', 'semanas de stock según ritmo de venta', "We've only got two weeks of cover on denim.", 'buy'],
  ['markdown', 'rebaja', 'Markdowns are eating into our margin.', 'buy'],
  ['margin', 'margen', 'The intake margin on this line is 65%.', 'buy'],
  ['best-seller / bestseller', 'superventas', 'Flag best-sellers early so we can reorder.', 'buy'],
  ['to reorder / repeat', 'reponer, volver a pedir', 'We repeated the trench coat twice.', 'buy'],
  ['allocation', 'reparto de stock por tiendas/canales', 'Allocation sends more stock to the busiest stores.', 'buy'],
  ['lead time', 'plazo de entrega del proveedor', 'The lead time from that supplier is twelve weeks.', 'buy'],
  ['supplier', 'proveedor', 'We negotiated better prices with our supplier.', 'buy'],
  ['catwalk / runway', 'pasarela (UK / US)', 'Buyers watch the catwalks for trends.', 'buy'],
  ['womenswear / menswear', 'moda mujer / hombre', "I'd love to work in womenswear.", 'buy'],
  ['footfall', 'afluencia de clientes a tienda', 'Footfall dropped 8% in January.', 'buy'],
  ['to sell out', 'agotarse', 'The bag sold out in three days.', 'buy'],
  ['dead stock', 'stock que no se vende', 'We need to clear the dead stock.', 'buy'],
  // Data / marketplace
  ['to drive (growth)', 'impulsar (crecimiento)', 'Promotions drove a 15% uplift in orders.', 'data'],
  ['uplift', 'aumento (atribuible a algo)', 'The test showed a 4% uplift in conversion.', 'data'],
  ['conversion rate', 'tasa de conversión', 'Conversion rate went up after the redesign.', 'data'],
  ['churn', 'pérdida de clientes/usuarios', 'Churn is highest in the first month.', 'data'],
  ['retention', 'retención', 'We improved driver retention by 10%.', 'data'],
  ['supply and demand', 'oferta y demanda', 'My job is balancing supply and demand in real time.', 'data'],
  ['forecast', 'previsión', 'Our demand forecast was 5% off.', 'data'],
  ['insight', 'conclusión útil, hallazgo', 'The key insight was that weekends behave differently.', 'data'],
  ['stakeholder', 'parte interesada', 'I present the results to senior stakeholders.', 'data'],
  ['deep dive', 'análisis a fondo', "Let's do a deep dive into last month's drop.", 'data'],
  ['to roll out', 'lanzar, desplegar', 'We rolled out the feature to all cities.', 'data'],
  ['A/B test', 'test A/B', 'We ran an A/B test on the new pricing.', 'data'],
  ['to flag', 'señalar, avisar de', 'The dashboard flags unusual drops automatically.', 'data'],
  ['to be off (by)', 'desviarse, fallar (por)', 'The forecast was off by 3%.', 'data'],
  // Entrevistas y trabajo
  ['to look forward to + -ing', 'tener ganas de', "I'm looking forward to hearing from you.", 'job'],
  ['to reach out', 'contactar', 'I wanted to reach out about the analyst role.', 'job'],
  ['to follow up', 'hacer seguimiento', "I'm following up on my application.", 'job'],
  ['strengths and weaknesses', 'puntos fuertes y débiles', 'One of my strengths is turning data into decisions.', 'job'],
  ['to hold myself accountable', 'responsabilizarme', 'I hold myself accountable for my numbers.', 'job'],
  ['to take ownership of', 'hacerse cargo de', 'I took ownership of the weekly report.', 'job'],
  ['a fast-paced environment', 'un entorno de ritmo rápido', 'I thrive in a fast-paced environment.', 'job'],
  ['to thrive', 'prosperar, rendir al máximo', 'I thrive under pressure.', 'job'],
  ['a steep learning curve', 'una curva de aprendizaje empinada', 'The first months were a steep learning curve.', 'job'],
  ['to bring to the table', 'aportar', 'I bring both data skills and a love of fashion to the table.', 'job'],
  ['notice period', 'preaviso', 'My notice period is one month.', 'job'],
  ['salary expectations', 'expectativas salariales', 'My salary expectations are in line with the market.', 'job'],
  ['to be keen on / keen to', 'tener muchas ganas de', "I'm really keen to learn about buying.", 'job'],
  ['challenging situations', 'situaciones difíciles', 'I stay calm in challenging situations.', 'job'],
  ['to put into practice', 'poner en práctica', 'I want to put my skills into practice.', 'job']
].map(([en, es, ex, t], i) => ({ id: 'v' + i, en, es, ex, t }));

// ---------- SHADOWING ----------
const SHADOW = [
  { g: 'Entrevista', p: [
    "Thanks so much for having me. I'm really excited about this role.",
    "I studied economics and international relations, and then did a master's in big data.",
    "What I enjoy most is turning messy data into clear decisions.",
    "That's a great question. Let me think about it for a second.",
    "In my current role, I work on balancing supply and demand in real time.",
    "I'd say my biggest strength is that I combine analytical skills with commercial sense.",
    "I've always been passionate about fashion, and I'd love to bring my data skills to a buying team.",
    "Could you tell me a bit more about what success looks like in the first six months?",
    "I'm looking forward to hearing from you.",
    "Sorry, could you repeat the question? I want to make sure I understood it correctly."
  ] },
  { g: 'Reuniones', p: [
    "Could you fill me in on what I missed?",
    "Just to make sure I understand: you're saying that sales dropped because of the weather?",
    "I see your point, but I'm not sure the data backs that up.",
    "Let's put this off until we have the final numbers.",
    "I'll follow up with an email after the meeting.",
    "Can I just jump in here for a second?",
    "I'd like to expand on what Sarah said earlier.",
    "That's a fair point. Let me look into it and get back to you."
  ] },
  { g: 'Moda y datos', p: [
    "The trench coat sold out in three days, so we chased stock straight away.",
    "Full-price sell-through was much higher than we expected.",
    "We need to flag slow-moving lines before they get marked down.",
    "Our forecast was off by five percent because of the heatwave.",
    "The data shows that customers buy more on Sunday evenings.",
    "We bought three times as many clothes as we did in 1980, and wore them for half as long."
  ] },
  { g: 'Día a día', p: [
    "I've lived in Madrid since I was a kid, but I'd love to live in London for a few years.",
    "I'm used to waking up early, but I'm not a morning person at all.",
    "To be honest, I'd rather stay in tonight.",
    "I wish I had more time to read.",
    "It depends on the situation, to be fair.",
    "I agree with you, but I see it a bit differently.",
    "Do you know where the nearest tube station is?",
    "I can't believe it's already Friday!"
  ] }
];

// ---------- PREPARACIÓN DE ENTREVISTAS ----------
// tr: all = siempre · data = analista de datos/marketplace · buy = buying & merchandising
const INTERVIEW = [
  { tr: 'all', q: 'Tell me about yourself.', tip: 'Fórmula presente → pasado → futuro, en 60–90 s. Termina con por qué este puesto.',
    ph: ["I'm currently working as… at…, where I…", 'Before that, I studied… and did a master\'s in…', "What I enjoy most is…", "That's why I'm really excited about this role, because…"] },
  { tr: 'all', q: 'Why do you want to work here?', tip: 'Dos razones concretas de la empresa + una de ti. Demuestra que has investigado.',
    ph: ["I've followed your brand for a long time, and…", 'What really stands out to me is…', 'I think my background in… would fit really well with…'] },
  { tr: 'all', q: 'Why do you want to move to London?', tip: 'Positivo y profesional: el mercado, la industria, crecer. No hables mal de Madrid.',
    ph: ['London is one of the most exciting places to work in fashion retail.', "I'm keen to work in an international environment.", "I've wanted to do this for a long time, and now feels like the right moment."] },
  { tr: 'all', q: 'What are your strengths?', tip: 'Dos fortalezas con un ejemplo real cada una. Mejor una que una lista.',
    ph: ['One of my main strengths is…', 'For example, last year I…', 'As a result,…'] },
  { tr: 'all', q: 'What is your biggest weakness?', tip: 'Una debilidad real pero no crítica + qué haces para mejorarla. ¡Tu inglés puede ser la respuesta!',
    ph: ['Something I\'m working on is…', 'To improve it, I\'ve started…', "I've already noticed that…"] },
  { tr: 'all', q: 'Tell me about a time you worked under pressure.', tip: 'Método STAR: Situation, Task, Action, Result. Pasado simple. Cierra con un número.',
    ph: ['The situation was…', 'My task was to…', 'What I did was…', 'In the end, we… which meant…'] },
  { tr: 'all', q: 'Tell me about a time you disagreed with a colleague or manager.', tip: 'STAR. Muestra que escuchas, usas datos y llegáis a un acuerdo.',
    ph: ['We had different views on…', 'I listened to their point, and then I showed them the data…', 'In the end we agreed to…'] },
  { tr: 'all', q: 'Tell me about a mistake you made.', tip: 'Un error real, cómo lo arreglaste y qué aprendiste. Sin dramatizar.',
    ph: ['I made a mistake in…', 'As soon as I realised, I…', 'Since then, I always…'] },
  { tr: 'all', q: 'Where do you see yourself in five years?', tip: 'Ambiciosa pero ligada al puesto: crecer dentro de la empresa.',
    ph: ["In five years, I'd like to have…", "I'd love to grow into a… role.", 'Ideally, I would be…'] },
  { tr: 'all', q: 'What are your salary expectations?', tip: 'Da un rango investigado y muestra flexibilidad.',
    ph: ['Based on my research, I was thinking of something in the range of…', "But I'm open to discussing the whole package."] },
  { tr: 'all', q: 'Do you have any questions for us?', tip: 'SIEMPRE di que sí. Ten 3 preparadas.',
    ph: ['What does success look like in the first six months?', 'How is the team structured?', 'What do you enjoy most about working here?'] },
  { tr: 'data', q: 'Walk me through a data project you are proud of.', tip: 'Problema de negocio → datos → análisis → decisión → impacto en número.',
    ph: ['The business problem was…', 'I pulled data from… and…', 'The key insight was…', 'This led to a…% improvement in…'] },
  { tr: 'data', q: 'How would you explain a complex analysis to a non-technical stakeholder?', tip: 'Empieza por la conclusión, una cifra clave, un gráfico simple.',
    ph: ['I always start with the "so what".', 'I keep it to one key number and one chart.', 'Then I check they understood by…'] },
  { tr: 'data', q: 'Which tools do you use, and how?', tip: 'Herramienta + para qué + ejemplo. SQL, Python, Excel, dashboards.',
    ph: ['I use SQL every day to…', 'In Python, I mostly…', 'I build dashboards in… to…'] },
  { tr: 'data', q: 'A key metric dropped 10% last week. What do you do?', tip: 'Estructura: comprobar el dato → segmentar → hipótesis → validar → recomendar.',
    ph: ["First, I'd check the data is correct.", "Then I'd break it down by…", 'My hypotheses would be…', "Finally, I'd recommend…"] },
  { tr: 'buy', q: 'Why do you want to work in buying and merchandising?', tip: 'Une tus dos mundos: datos + moda. Este puesto es justo eso.',
    ph: ["It's the perfect mix of my two passions: data and fashion.", 'I love understanding why some products sell and others don\'t.'] },
  { tr: 'buy', q: 'Which brand do you think is doing really well right now, and why?', tip: 'Prepara 1–2 marcas con argumentos de negocio: producto, precio, canal, comunidad.',
    ph: ['I think … is doing really well because…', 'Their pricing strategy…', 'They really understand their customer.'] },
  { tr: 'buy', q: 'A line has sold out in the first week. What do you do?', tip: 'Analiza: ¿demanda real? margen, lead time, tallas → chase stock o producto similar.',
    ph: ["First, I'd look at the sell-through by size and colour.", "If the lead time allows, I'd chase stock.", 'If not, we could look for a similar style.'] },
  { tr: 'buy', q: 'A line is selling slowly. What would you do?', tip: 'Diagnóstico (precio, visibilidad, tallas, tiempo) antes de rebajar.',
    ph: ['Before marking it down, I would check…', 'Maybe it needs better visibility on the homepage.', 'If that doesn\'t work, a targeted markdown…'] },
  { tr: 'buy', q: 'Which KPIs would you track every week?', tip: 'Sell-through, ventas vs. plan, margen, weeks of cover, devoluciones.',
    ph: ['Sales versus plan', 'Full-price sell-through', 'Weeks of cover', 'Return rate', 'Margin'] }
];

// Guion base de "Tell me about yourself" (lo vas mejorando tú)
const TMAY = `I'm Amy, I'm 26 and I'm based in Madrid. I currently work in the marketplace team of a tech company, where I use data to balance supply and demand in real time.

Before that, I studied economics and international relations, and then I did a master's in big data, so I've always been at the crossroads between numbers and business.

What I enjoy most is turning messy data into clear decisions. And outside work, I've always been passionate about fashion.

That's why this role is so exciting for me: it combines my analytical background with an industry I love, and I'm keen to bring that mix to your team.`;

// ---------- RE-TESTS (cada 4 semanas) ----------
const RETESTS = [
  { id: 'A', week: 4, title: 'Re-test 1 (semana 4)',
    grammar: [
      { q: 'I ___ here since 2020.', o: ['work', 'have worked', 'worked', 'am working'], c: 1 },
      { q: 'There ___ some problems with the data.', o: ['was', 'were', 'is', 'has'], c: 1 },
      { q: "I'm looking forward to ___ from you.", o: ['hear', 'hearing', 'heard', 'be hearing'], c: 1 },
      { q: "If I ___ in London, I'd go to more exhibitions.", o: ['live', 'lived', 'would live', 'will live'], c: 1 },
      { q: 'She asked me where I ___.', o: ['live', 'lived', 'do live', 'did live'], c: 1 },
      { q: 'By next June, I ___ my English course.', o: ['will finish', 'will have finished', 'finish', 'have finished'], c: 1 },
      { q: "I wish I ___ to the party last night. It sounded great.", o: ['went', 'had gone', 'would go', 'have gone'], c: 1 },
      { q: '___ the rain, the event was a success.', o: ['Although', 'Despite', 'However', 'Even though'], c: 1 },
      { q: "It's high time you ___ for a new job.", o: ['apply', 'applied', 'will apply', 'are applying'], c: 1 },
      { q: 'The new store, ___ opened in May, is doing well.', o: ['that', 'which', 'what', 'who'], c: 1 },
      { q: 'Rarely ___ such strong results in January.', o: ['we see', 'do we see', 'we do see', 'see we'], c: 1 },
      { q: 'The report needs ___ before Friday.', o: ['to check', 'to be checked', 'checking to', 'be checked'], c: 1 }
    ],
    vocab: [
      { q: 'We ran ___ of medium sizes in two days.', o: ['off', 'out', 'over', 'away'], c: 1 },
      { q: 'Can you ___ me in on what happened?', o: ['fill', 'bring', 'set', 'catch'], c: 0 },
      { q: '"Marked down" means…', o: ['sold out', 'reduced in price', 'written down', 'returned'], c: 1 },
      { q: "We've only got two weeks of ___ on knitwear.", o: ['cover', 'stock', 'time', 'supply'], c: 0 },
      { q: 'I need to ___ up on my application.', o: ['follow', 'look', 'come', 'take'], c: 0 },
      { q: 'Her argument was really ___: everyone agreed.', o: ['compulsory', 'compelling', 'complacent', 'compulsive'], c: 1 },
      { q: 'The forecast was ___ by 4%.', o: ['off', 'out', 'over', 'down'], c: 0 },
      { q: 'He ___ the question about the budget.', o: ['sidelined', 'sidestepped', 'sidetracked', 'sided'], c: 1 }
    ],
    reading: { text: `Online fashion returns have become one of the industry's most expensive problems. In some categories, such as party dresses, up to half of all items bought online are sent back. For retailers, each return means shipping costs, staff time to inspect and repackage the item, and often a lower selling price, as the product may be out of season by the time it is back in stock.\n\nSome brands have started charging customers for returns, a move that was unthinkable a few years ago. Others are investing in better size guides and photos, arguing that most returns are caused by poor fit rather than changing minds. Analysts point out, however, that free returns remain a powerful reason to shop, and that brands which charge risk losing customers to competitors.`,
      qs: [
        { q: 'Why can a returned item end up selling for less?', o: ['It is damaged', 'It may be out of season', 'Customers complain', 'Shipping is expensive'], c: 1 },
        { q: 'Charging for returns used to be…', o: ['common', 'illegal', 'unthinkable', 'cheap'], c: 2 },
        { q: 'According to some brands, most returns are caused by…', o: ['poor fit', 'price', 'late delivery', 'changing minds'], c: 0 },
        { q: 'What risk do analysts mention?', o: ['Higher costs', 'Losing customers', 'Fewer sizes', 'Worse photos'], c: 1 },
        { q: 'The writer\'s attitude is…', o: ['strongly against free returns', 'balanced', 'enthusiastic about charges', 'uninterested'], c: 1 }
      ] },
    listening: { text: "Hi, it's Tom from the buying team. Quick update on the denim launch. The wide-leg jeans have done really well — we're almost sold out in sizes ten and twelve, so I've asked the supplier to repeat them, but the lead time is eight weeks, which isn't ideal. The skinny jeans, on the other hand, are moving much more slowly than we planned. I don't want to mark them down yet; I'd rather move them to the homepage for a couple of weeks and see what happens. Can we catch up on Thursday instead of Wednesday? I've got a supplier visit on Wednesday afternoon.",
      qs: [
        { q: 'Which product is selling well?', o: ['Skinny jeans', 'Wide-leg jeans', 'Denim jackets', 'All denim'], c: 1 },
        { q: 'What is the problem with repeating them?', o: ['The price', 'The lead time', 'The sizes', 'The colour'], c: 1 },
        { q: 'What does Tom want to do with the slow product first?', o: ['Mark it down', 'Return it', 'Give it more visibility', 'Stop selling it'], c: 2 },
        { q: 'When does Tom want to meet?', o: ['Wednesday', 'Thursday', 'In two weeks', 'In eight weeks'], c: 1 },
        { q: 'Why can\'t he meet on Wednesday?', o: ['He is on holiday', 'He has a supplier visit', 'He is ill', 'He has a launch'], c: 1 }
      ] },
    write: 'Write a short email (120–180 words) to a recruiter who contacted you on LinkedIn about a Merchandise Analyst role in London. Thank them, show interest, summarise your profile and suggest a time to talk.',
    speak: 'Tell me about yourself, and explain why you want to work in London. (2 minutes, no notes)' },
  { id: 'B', week: 8, title: 'Re-test 2 (semana 8)',
    grammar: [
      { q: 'How long ___ English?', o: ['do you study', 'have you been studying', 'are you studying', 'did you study'], c: 1 },
      { q: 'The people in my team ___ really supportive.', o: ['is', 'are', 'was', 'has'], c: 1 },
      { q: "I'm not used to ___ presentations in English.", o: ['give', 'giving', 'gave', 'be giving'], c: 1 },
      { q: 'If I had known about the offer, I ___ for it.', o: ['would apply', 'would have applied', 'applied', 'had applied'], c: 1 },
      { q: "I'll send you the file as soon as I ___ to the office.", o: ['will get', 'get', 'got', 'am getting'], c: 1 },
      { q: 'Could you tell me where ___?', o: ['is the meeting room', 'the meeting room is', 'is it the meeting room', 'the meeting room'], c: 1 },
      { q: "I'd rather you ___ the client yet.", o: ["don't tell", "didn't tell", "won't tell", "haven't told"], c: 1 },
      { q: '___ she was tired, she stayed until the end.', o: ['Despite', 'Although', 'In spite of', 'However'], c: 1 },
      { q: 'This time next month, I ___ in London.', o: ['will be living', 'will live', 'live', 'am living'], c: 0 },
      { q: 'She ___ have left already — her coat is still here.', o: ["mustn't", "can't", "shouldn't", "needn't"], c: 1 },
      { q: 'Not only ___ sales, but it also improved margin.', o: ['it increased', 'did it increase', 'increased it', 'it did increase'], c: 1 },
      { q: 'The collection is expected ___ next spring.', o: ['to launch', 'to be launched', 'launching', 'be launched'], c: 1 }
    ],
    vocab: [
      { q: "Let's ___ the decision until we have more data.", o: ['put off', 'put on', 'put out', 'put up'], c: 0 },
      { q: 'Could you ___ on your experience with SQL?', o: ['expand', 'extend', 'enlarge', 'widen'], c: 0 },
      { q: 'The test showed a 6% ___ in conversion.', o: ['uplift', 'upgrade', 'upset', 'upkeep'], c: 0 },
      { q: '"Shortlisted" means…', o: ['rejected', 'selected for the next stage', 'hired', 'interviewed by phone'], c: 1 },
      { q: 'We need to ___ the risk of over-buying.', o: ['militate', 'mitigate', 'migrate', 'mediate'], c: 1 },
      { q: 'I really ___ in fast-paced environments.', o: ['thrive', 'strive', 'drive', 'arrive'], c: 0 },
      { q: 'What can you bring to the ___?', o: ['desk', 'table', 'team', 'room'], c: 1 },
      { q: '"Footfall" is…', o: ['the number of visitors to a store', 'a fall in sales', 'a shoe size', 'a delivery problem'], c: 0 }
    ],
    reading: { text: `For years, resale was seen as a niche: a way for students to sell old clothes or for collectors to trade rare trainers. Today, it is one of the fastest-growing parts of the fashion market. Several major brands now run their own second-hand platforms, buying back items from customers and reselling them online.\n\nThe motivation is not purely environmental. Resale allows brands to keep customers within their ecosystem and to collect valuable data on how long products last. Critics argue, though, that brand-run resale can become a form of "greenwashing" if it is used to justify producing even more new clothes. The real test, they say, is whether brands use what they learn to make fewer, better products.`,
      qs: [
        { q: 'How was resale seen in the past?', o: ['As mainstream', 'As a niche', 'As illegal', 'As luxury'], c: 1 },
        { q: 'Which is NOT a reason brands do resale?', o: ['Keeping customers', 'Collecting data', 'Reducing prices of new clothes', 'Environmental reasons'], c: 2 },
        { q: '"Greenwashing" here means…', o: ['washing clothes in a green way', 'pretending to be more sustainable than you are', 'selling second-hand clothes', 'using recycled materials'], c: 1 },
        { q: 'According to critics, the real test is whether brands…', o: ['sell more second-hand', 'make fewer, better products', 'buy back more items', 'lower their prices'], c: 1 },
        { q: 'The phrase "within their ecosystem" refers to…', o: ['nature', 'the brand\'s own channels', 'the second-hand market', 'other brands'], c: 1 }
      ] },
    listening: { text: "So, thanks for coming in today. Before we start, let me tell you a little bit about the team. We're six people: two buyers, two merchandisers and two analysts. The analyst role is quite hands-on — you'd be pulling the weekly trading report every Monday morning, which is presented to the directors at eleven, so it has to be accurate and on time. Beyond that, you'd support the buyers with range planning for the next season. To be honest, the first couple of months can be a bit overwhelming, but we pair every new joiner with a buddy, and most people find their feet quite quickly. Does that sound like the kind of environment you'd enjoy?",
      qs: [
        { q: 'How many analysts are in the team?', o: ['One', 'Two', 'Four', 'Six'], c: 1 },
        { q: 'When is the trading report presented?', o: ['Monday at 11', 'Every morning', 'Friday afternoon', 'Monthly'], c: 0 },
        { q: 'What else would the analyst do?', o: ['Visit suppliers', 'Support range planning', 'Manage stores', 'Design products'], c: 1 },
        { q: 'How might the first months feel?', o: ['Boring', 'Overwhelming', 'Easy', 'Lonely'], c: 1 },
        { q: '"Find their feet" means…', o: ['get lost', 'become comfortable and confident', 'walk a lot', 'leave the company'], c: 1 }
      ] },
    write: 'Write 150–200 words: "Is fast fashion worth it?" Give your opinion, one argument against it, and what you would change if you worked as a buyer.',
    speak: 'Answer in 2 minutes: "Tell me about a time you worked under pressure." Use the STAR method.' }
];
// El re-test 3 (semana 12) está en extra.js.

// ---------- LISTENING: VÍDEOS ELEGIDOS PARA TI (charlas TED reales) ----------
// Cada lección: un tramo de 3–4 min, preguntas (c = índice correcto), vocabulario clave y un resumen en voz alta.
// Se irán añadiendo más cada semana desde la sesión de inglés.
const VIDEOS = [
  { slug: 'julian_treasure_how_to_speak_so_that_people_want_to_listen', title: 'How to speak so that people want to listen', who: 'Julian Treasure', acc: 'británico', lvl: 'B1+', from: '0:00', to: '3:44',
    why: 'Inglés británico claro y pausado, y además va de comunicar bien: justo lo que necesitas para entrevistas.',
    qs: [
      { q: 'According to him, what can the human voice do that no other sound can?', o: ['Make people laugh', 'Start a war or say "I love you"', 'Travel very far', 'Change the weather'], c: 1 },
      { q: 'How many "deadly sins of speaking" does he talk about?', o: ['Four', 'Five', 'Seven', 'Ten'], c: 2 },
      { q: 'What did his mother say when he told her it was October 1?', o: ['"Happy birthday"', '"I know, isn\'t it dreadful?"', '"Already?"', '"That\'s wonderful"'], c: 1 },
      { q: 'What does he call "the national sport" of the UK?', o: ['Football', 'Gossip', 'Complaining', 'Queuing'], c: 2 },
      { q: 'A person with a "blamethrower"…', o: ['always blames other people', 'speaks too loudly', 'exaggerates everything', 'never listens'], c: 0 },
      { q: 'What do the letters of HAIL stand for?', o: ['Honesty, Authenticity, Integrity, Love', 'Hope, Attitude, Interest, Listening', 'Humour, Accuracy, Intelligence, Logic', 'Honesty, Action, Ideas, Language'], c: 0 }
    ],
    vocab: [['gossip', 'cotilleo / cotillear', 'Gossip is speaking ill of somebody who isn\'t present.'], ['to complain', 'quejarse', 'We complain about the weather.'], ['to take responsibility for', 'responsabilizarse de', 'Take responsibility for your actions.'], ['penultimate', 'penúltimo', 'The penultimate sin is exaggeration.'], ['to fall into (a habit)', 'caer en (un hábito)', "It's easy to fall into negativity."]],
    sum: 'Summarise the seven deadly sins of speaking. Which one do you fall into most?' },
  { slug: 'diarra_bousso_how_to_choose_clothes_for_longevity_not_the_landfill', title: 'How to choose clothes for longevity, not the landfill', who: 'Diarra Bousso', acc: 'internacional', lvl: 'B1+', from: '0:00', to: '3:20',
    why: 'Moda, compras online y una historia personal. Habla claro y sin prisa.',
    qs: [
      { q: 'When she says online shopping is "just amazing" at the start, she is being…', o: ['completely serious', 'ironic', 'angry', 'nostalgic'], c: 1 },
      { q: 'How often does a garbage truck full of clothes go to landfill?', o: ['Every hour', 'Every minute', 'Every second', 'Every day'], c: 2 },
      { q: 'Where did she start her career?', o: ['In a fashion house', 'On Wall Street', 'In Senegal', 'In a start-up'], c: 1 },
      { q: 'What changed her life in 2012?', o: ['A new job', 'Moving to Senegal', 'An accident that left her in a coma', 'Having a baby'], c: 2 },
      { q: 'Growing up, how did people get new clothes?', o: ['Online', 'In shopping centres', 'Made to order by local artisans', 'From second-hand shops'], c: 2 },
      { q: 'What does she say about her grandmother?', o: ['She made all her clothes', 'She wore the same dresses at 102 as at 50', 'She worked in fashion', 'She never bought clothes'], c: 1 }
    ],
    vocab: [['retail therapy', 'ir de compras para sentirse mejor', 'Online shopping is retail therapy without leaving the house.'], ['overconsumption', 'consumo excesivo', 'This waste is rooted in overconsumption.'], ['to be rooted in', 'tener su origen en', 'The problem is rooted in overproduction.'], ['made to order', 'hecho por encargo', 'Our clothes were made to order.'], ['to pass down', 'pasar (a la siguiente generación)', 'At the end, we pass it down to someone else.'], ['impulse purchase', 'compra impulsiva', 'A new outfit was not an impulse purchase.']],
    sum: 'Explain how buying clothes in Senegal was different from online shopping today.' },
  { slug: 'amy_powney_how_to_fix_fashion_and_protect_the_planet', title: 'How to fix fashion and protect the planet (parte 2)', who: 'Amy Powney', acc: 'británico', lvl: 'B2', from: '3:29', to: '6:27',
    why: 'La charla de tu diagnóstico, pero el tramo que no viste. Así compruebas cuánto entiendes ahora.',
    qs: [
      { q: 'According to her, the idea of "faster and cheaper" has made us…', o: ['richer', 'lose connection to our clothes', 'buy better quality', 'care more about the planet'], c: 1 },
      { q: 'What does a clothing label NOT tell you?', o: ['Where it was made', 'The size', 'How it was spun, woven, dyed and finished', 'The price'], c: 2 },
      { q: 'What percentage of people working in the industry are female?', o: ['30 %', '50 %', '70 %', '90 %'], c: 2 },
      { q: 'One garment you are wearing could have travelled through…', o: ['two countries', 'five countries', 'ten countries', 'twenty countries'], c: 1 },
      { q: 'How did she change her design process?', o: ['She designs first and finds suppliers later', 'She starts with sustainable, traceable supply chains', 'She only uses polyester', 'She stopped designing'], c: 1 },
      { q: 'On her brand\'s online store, customers can also filter by…', o: ['price', 'attribute or material', 'country', 'designer'], c: 1 }
    ],
    vocab: [['supply chain', 'cadena de suministro', 'We start with a traceable supply chain.'], ['living wage', 'salario digno', 'Most workers are not paid a living wage.'], ['afterthought', 'algo secundario, de última hora', 'How it was made was almost an afterthought.'], ['non-negotiables', 'innegociables', 'I set my non-negotiables.'], ['benchmark', 'referencia, estándar', 'It was designed as a benchmark for my team.'], ['disposable', 'desechable', 'We treat them as disposable and cheap.']],
    sum: 'What did Amy Powney change in her brand, and why does she think it is still not enough?' },
  { slug: 'amy_cuddy_your_body_language_may_shape_who_you_are', title: 'Your body language may shape who you are', who: 'Amy Cuddy', acc: 'americano', lvl: 'B2', from: '0:00', to: '3:10',
    why: 'Una de las charlas más vistas de la historia de TED, y muy útil antes de una entrevista.',
    qs: [
      { q: 'What does her "free no-tech life hack" require?', o: ['Sleeping more', 'Changing your posture for two minutes', 'Smiling more', 'Speaking slowly'], c: 1 },
      { q: 'At the start, what does she ask the audience to do?', o: ['Stand up', 'Check what they are doing with their body', 'Shake hands', 'Close their eyes'], c: 1 },
      { q: 'What happens in the video clip she shows?', o: ['A perfect handshake', 'An awkward handshake moment', 'A speech', 'An interview'], c: 1 },
      { q: 'Judging doctors\' niceness in 30-second silent clips predicts…', o: ['their salary', 'whether they will be sued', 'how good they are', 'how many patients they have'], c: 1 },
      { q: 'Judging politicians\' faces for one second predicts what percentage of election results?', o: ['30 %', '50 %', '70 %', '90 %'], c: 2 },
      { q: 'Using emoticons well in online negotiations can…', o: ['make you look unprofessional', 'help you claim more value', 'end the negotiation', 'make people angry'], c: 1 }
    ],
    vocab: [['posture', 'postura', 'Change your posture for two minutes.'], ['to hunch', 'encorvarse', 'Maybe you\'re hunching right now.'], ['awkward', 'incómodo, torpe', 'It was a very awkward handshake.'], ['to tweak', 'ajustar un poco', 'Tweak your posture a little bit.'], ['sweeping judgements', 'juicios generalizados', 'We make sweeping judgements from body language.'], ['to be sued', 'ser demandado', 'Will that doctor be sued?']],
    sum: 'According to Amy Cuddy, why does body language matter? Give two examples from the talk.' },
  { slug: 'joon_silverstein_luxury_not_landfill_the_waste_free_future_of_fashion', title: 'Luxury, not landfill — the waste-free future of fashion', who: 'Joon Silverstein', acc: 'americano', lvl: 'B2+', from: '0:00', to: '3:20',
    why: 'Una directiva de una gran marca de lujo hablando de negocio y sostenibilidad: vocabulario de empresa.',
    qs: [
      { q: '"In nature, there is no…"', o: ['plastic', 'waste', 'luxury', 'fashion'], c: 1 },
      { q: 'Which example of useful waste does she give?', o: ['Plastic bags', 'Disposable diapers and syringes', 'Paper cups', 'Fast fashion'], c: 1 },
      { q: 'By 2050, there may be more plastic in the oceans than…', o: ['water', 'fish', 'boats', 'coral'], c: 1 },
      { q: 'How much has fashion consumption increased in the past 20 years?', o: ['40 %', '100 %', '200 %', '400 %'], c: 3 },
      { q: 'What percentage of materials end up incinerated or in landfill?', o: ['15 %', '38 %', '50 %', '85 %'], c: 3 },
      { q: 'Which company does she work for?', o: ['Gucci', 'Coach', 'Zara', 'Nike'], c: 1 }
    ],
    vocab: [['to jeopardise', 'poner en peligro', 'Space waste is jeopardising future missions.'], ['relentless', 'implacable, sin descanso', 'The relentless production of new materials.'], ['greenhouse gases', 'gases de efecto invernadero', 'It accounts for 38% of greenhouse gases.'], ['to account for', 'representar (un %)', 'Materials account for 38% of emissions.'], ['linear system', 'sistema lineal (usar y tirar)', 'This linear system cannot continue.'], ['resale', 'reventa', 'Some brands offer resale programmes.']],
    sum: 'Explain in your own words why fashion is "an industry built on waste".' },
  { slug: 'karinna_grant_what_s_the_point_of_digital_fashion', title: "What's the point of digital fashion?", who: 'Karinna Grant', acc: 'británico', lvl: 'C1', from: '0:00', to: '3:23',
    why: 'Más rápido y con vocabulario avanzado de moda y negocio. Tu reto de nivel C1.',
    qs: [
      { q: 'What percentage of our wardrobe do we actually wear?', o: ['10 %', '20 %', '50 %', '80 %'], c: 1 },
      { q: 'Digital fashion is made of…', o: ['recycled materials', 'pixels rather than threads', 'plastic', 'vintage clothes'], c: 1 },
      { q: 'What are "phygitals"?', o: ['Physical and digital versions you buy together', 'Clothes for sport', 'Digital shops', 'Gaming consoles'], c: 0 },
      { q: 'The Gucci Roblox handbag resold for…', o: ['20 dollars', '4,000 dollars, more than the physical one', '50,000 dollars', 'less than the original'], c: 1 },
      { q: 'When does she think digital fashion will go mainstream?', o: ['Next year', 'Within the next five years', 'By 2050', 'Never'], c: 1 },
      { q: 'Why did she fall in love with digital fashion?', o: ['Because she loves gaming', 'Because she loves vintage fashion and fashion history', 'Because it\'s cheap', 'Because of social media'], c: 1 }
    ],
    vocab: [['to spark joy', 'hacer feliz (Marie Kondo)', 'Check which items spark joy.'], ['mainstream', 'de masas, generalizado', 'When it goes mainstream, it will change fashion.'], ['to retail for', 'venderse en tienda por', 'More than the physical one retails for.'], ['price point', 'nivel de precio', 'They are selling at surprising price points.'], ['painstakingly', 'con muchísimo cuidado', 'The jacket was painstakingly digitised.'], ['deep pockets', 'mucho dinero', 'If your pockets are deep enough…']],
    sum: 'Would you buy digital fashion? Explain why or why not, using two ideas from the talk.' }
  ,{ slug: 'matt_cutts_try_something_new_for_30_days', title: 'Try something new for 30 days', who: 'Matt Cutts', acc: 'americano', lvl: 'B1', from: '0:00', to: '3:02',
    why: 'Charla corta, frases sencillas y un mensaje que te va a venir bien: retos de 30 días.',
    qs: [
      { q: 'Why did he decide to try something new for 30 days?', o: ['He was bored at work', 'He felt stuck in a rut', 'His doctor told him to', 'He lost a bet'], c: 1 },
      { q: 'According to him, 30 days is the right amount of time to…', o: ['learn a language', 'add or remove a habit', 'change jobs', 'write a book'], c: 1 },
      { q: 'What happened when he took a picture every day for a month?', o: ['He became a photographer', 'He remembered exactly where he was each day', 'He got tired of it', 'He sold the photos'], c: 1 },
      { q: 'As he did harder challenges, what grew?', o: ['His salary', 'His self-confidence', 'His weight', 'His stress'], c: 1 },
      { q: 'How many words a day do you need to write a novel in a month?', o: ['500', '1,000', '1,667', '5,000'], c: 2 },
      { q: 'What did he learn about small, sustainable changes?', o: ['They are boring', 'They are more likely to stick', 'They don\'t work', 'They are expensive'], c: 1 }
    ],
    vocab: [['to be stuck in a rut', 'estar estancado/a', 'I felt like I was stuck in a rut.'], ['to stick (a habit)', 'mantenerse, durar', 'Small changes are more likely to stick.'], ['from scratch', 'desde cero', 'Write a novel from scratch.'], ['sleep-deprived', 'falto/a de sueño', 'You might be sleep-deprived.'], ['to give up (sugar)', 'dejar (el azúcar)', 'I gave up sugar for 30 days.'], ['to give it a shot', 'intentarlo', 'Why not give it a shot?']],
    sum: 'What would you try for 30 days, and why?' }
  ,{ slug: 'derek_sivers_keep_your_goals_to_yourself', title: 'Keep your goals to yourself', who: 'Derek Sivers', acc: 'americano', lvl: 'B1', from: '0:00', to: '2:51',
    why: 'Menos de 3 minutos, habla claro y la idea es muy útil (también para tu objetivo de Londres).',
    qs: [
      { q: 'According to him, telling someone your goal makes it…', o: ['more likely to happen', 'less likely to happen', 'easier', 'more fun'], c: 1 },
      { q: 'Why? Because the mind…', o: ['forgets the goal', 'feels it is already done', 'gets stressed', 'needs more time'], c: 1 },
      { q: 'This goes against the common idea that we should tell friends our goals so that…', o: ['they help us pay', 'they hold us to them', 'they do the same', 'they are proud'], c: 1 },
      { q: 'How many people took part in the 2009 tests?', o: ['45', '63', '163', '1,600'], c: 2 },
      { q: 'People who announced their goal stopped working after…', o: ['10 minutes', '33 minutes', '45 minutes', 'one hour'], c: 1 },
      { q: 'If you need to talk about your goal, say it in a way that…', o: ['impresses people', 'gives you no satisfaction', 'is very short', 'is funny'], c: 1 }
    ],
    vocab: [['to keep your mouth shut', 'callarse, no contarlo', 'You should have kept your mouth shut.'], ['to acknowledge', 'reconocer', 'When they acknowledge your goal…'], ['conventional wisdom', 'lo que todo el mundo cree', 'This goes against conventional wisdom.'], ['to hold someone to something', 'hacer que alguien cumpla algo', 'Friends hold us to our goals.'], ['to quit', 'dejarlo, abandonar', 'They quit after 33 minutes.'], ['to delay gratification', 'aplazar la recompensa', 'Delay the gratification.']],
    sum: 'Do you agree with Derek Sivers? Will you tell people about your plan to work in London?' }
  ,{ slug: 'tim_urban_inside_the_mind_of_a_master_procrastinator', title: 'Inside the mind of a master procrastinator', who: 'Tim Urban', acc: 'americano', lvl: 'B2', from: '0:00', to: '3:18',
    why: 'Una de las charlas más divertidas de TED. Habla rápido y con humor: buen entrenamiento.',
    qs: [
      { q: 'What did he study at university?', o: ['Psychology', 'Government', 'Journalism', 'Medicine'], c: 1 },
      { q: 'How long were you supposed to spend on the senior thesis?', o: ['A week', 'A month', 'A year', 'Two years'], c: 2 },
      { q: 'How much time did he have left when he started writing?', o: ['Three days', 'Two weeks', 'One month', 'Two months'], c: 0 },
      { q: 'How many all-nighters did he pull?', o: ['None', 'One', 'Two', 'Three'], c: 2 },
      { q: 'What really happened with his thesis?', o: ['It was the best one ever', 'It was very bad', 'He never finished it', 'It was published'], c: 1 },
      { q: 'How did he test his idea about procrastinators\' brains?', o: ['With a survey', 'By scanning his brain and a non-procrastinator\'s brain', 'By interviewing students', 'With a computer game'], c: 1 }
    ],
    vocab: [['deadline', 'fecha límite', 'I had three days until the deadline.'], ['to pull an all-nighter', 'pasar la noche en vela (trabajando)', 'I pulled two all-nighters.'], ['to procrastinate', 'procrastinar, dejarlo para luego', 'I always procrastinate on big projects.'], ['to kick into high gear', 'acelerar al máximo', 'At the end, I kicked it into high gear.'], ['to perplex', 'desconcertar', 'My behaviour perplexed people.'], ['major', 'especialidad (universidad, EE. UU.)', 'I was a government major.']],
    sum: 'Are you a procrastinator? Tell me about a deadline you almost missed.' }
  ,{ slug: 'simon_sinek_how_great_leaders_inspire_action', title: 'How great leaders inspire action', who: 'Simon Sinek', acc: 'británico-americano', lvl: 'C1', from: '0:00', to: '3:29',
    why: 'Una charla clásica de negocio y marketing. Ideas abstractas, ritmo rápido: nivel C1.',
    qs: [
      { q: 'Which three examples does he start with?', o: ['Google, Gandhi and NASA', 'Apple, Martin Luther King and the Wright brothers', 'Microsoft, Obama and Tesla', 'Nike, Mandela and Ford'], c: 1 },
      { q: 'Why is Apple\'s success surprising, according to him?', o: ['They are very small', 'They have the same access to talent and agencies as everyone else', 'They don\'t do marketing', 'They are very cheap'], c: 1 },
      { q: 'What is the "golden circle"?', o: ['Why, How, What', 'Who, Where, When', 'Plan, Do, Check', 'Price, Product, Place'], c: 0 },
      { q: 'What does every person and organisation know, 100 %?', o: ['Why they do it', 'How they do it', 'What they do', 'Who their customers are'], c: 2 },
      { q: 'By "why", he does NOT mean…', o: ['your purpose', 'your belief', 'to make a profit', 'your cause'], c: 2 },
      { q: 'Inspired leaders and organisations communicate…', o: ['from the outside in', 'from the inside out', 'only online', 'with numbers'], c: 1 }
    ],
    vocab: [['to defy assumptions', 'desafiar lo que se da por hecho', 'They achieve things that defy all assumptions.'], ['to figure out', 'averiguar, descubrir', 'They figured out how to fly.'], ['USP (unique selling proposition)', 'propuesta de valor única', 'What is your USP?'], ['purpose', 'propósito', "What's your purpose?"], ['fuzzy', 'difuso, poco claro', 'From the clearest thing to the fuzziest.'], ['regardless of', 'independientemente de', 'Regardless of their size or industry.']],
    sum: 'Use the golden circle to explain why you want to work in fashion. Start with WHY.' }
  ,{ slug: 'sir_ken_robinson_do_schools_kill_creativity', title: 'Do schools kill creativity?', who: 'Sir Ken Robinson', acc: 'británico', lvl: 'C2', from: '0:00', to: '3:20',
    why: 'La charla más vista de TED. Humor británico, ironía y frases largas: tu reto de nivel C2.',
    qs: [
      { q: 'When he says "In fact, I\'m leaving" at the start, he is…', o: ['serious', 'joking', 'angry', 'tired'], c: 1 },
      { q: 'What happens at a dinner party if you say you work in education?', o: ['Everyone wants to talk to you', 'People look horrified and you\'re never invited back', 'People ask for advice', 'Nothing special'], c: 1 },
      { q: 'But if you ask people about their own education…', o: ['they leave', 'they can\'t stop talking about it', 'they get bored', 'they change the subject'], c: 1 },
      { q: 'Children starting school that year would retire in…', o: ['2045', '2055', '2065', '2075'], c: 2 },
      { q: 'What is his main idea ("my contention")?', o: ['Schools should be shorter', 'Creativity is as important in education as literacy', 'Children should learn more maths', 'Teachers earn too little'], c: 1 },
      { q: '"We squander them, pretty ruthlessly" means that we…', o: ['protect children\'s talents', 'waste children\'s talents', 'pay for talents', 'test talents'], c: 1 }
    ],
    vocab: [['to be blown away', 'quedarse impresionado/a', "I've been blown away by the whole thing."], ['a vested interest', 'un interés personal', 'We have a huge vested interest in education.'], ['to grasp', 'comprender, captar', 'A future that we can\'t grasp.'], ['contention', 'postura, tesis', 'My contention is that creativity matters.'], ['to squander', 'desperdiciar', 'We squander their talents.'], ['ruthlessly', 'sin piedad', 'We squander them, pretty ruthlessly.']],
    sum: 'Should schools treat creativity as seriously as maths and reading? Give your opinion.' }
  ,{ slug: 'brene_brown_the_power_of_vulnerability', title: 'The power of vulnerability', who: 'Brené Brown', acc: 'americano (Texas)', lvl: 'C2', from: '0:00', to: '3:13',
    why: 'Habla muy rápido, con chistes y expresiones coloquiales. Si entiendes esto, entiendes casi todo.',
    qs: [
      { q: 'Why didn\'t the event planner want to call her a "researcher"?', o: ['It wasn\'t true', 'People would think she was boring and irrelevant', 'It was too long', 'She had no title'], c: 1 },
      { q: 'What did the planner want to call her instead?', o: ['A teacher', 'A storyteller', 'A writer', 'A coach'], c: 1 },
      { q: 'How does she describe stories?', o: ['As lies', 'As data with a soul', 'As entertainment', 'As research'], c: 1 },
      { q: 'What did her research professor say?', o: ['Follow your heart', 'If you cannot measure it, it does not exist', 'Stories are data', 'Life is messy'], c: 1 },
      { q: 'What is her personal attitude to life?', o: ['"Life\'s messy, love it"', '"Life\'s messy, clean it up and organise it"', '"Life is easy"', '"Don\'t plan anything"'], c: 1 },
      { q: 'Where did her research start?', o: ['With money', 'With connection', 'With fear', 'With education'], c: 1 }
    ],
    vocab: [['to struggle with', 'tener dificultades con', "I'm really struggling with how to write about you."], ['irrelevant', 'irrelevante, sin interés', "They'll think you're boring and irrelevant."], ['messy', 'desordenado, complicado', "Life's messy."], ['to lean into', 'abrazar, no evitar', 'Lean into the discomfort of the work.'], ['purpose and meaning', 'propósito y sentido', 'Connection gives purpose and meaning to our lives.'], ['there\'s no such thing', 'eso no existe', 'Ha ha. There\'s no such thing.']],
    sum: 'Brené Brown calls herself a "researcher-storyteller". How would you describe yourself in two words, and why?' }
];

const LISTEN_STEPS = [
  'Mira el tramo indicado <b>sin subtítulos</b>. Puedes verlo 2 veces como máximo.',
  'Responde las preguntas sin volver a ponerlo.',
  'Vuelve a verlo con <b>subtítulos en inglés</b> (botón CC del vídeo) y fíjate en lo que se te escapó.',
  'Añade el vocabulario a tus tarjetas y resúmelo en voz alta en 30–60 segundos.'
];

// ---------- HITOS SEMANALES (medibles) ----------
const MILESTONES = [
  { w: 1, t: 'Diagnóstico completo y grabación del día 1', k: ['Speaking del diagnóstico grabado y enviado', '20 tarjetas empezadas', 'Tell me about yourself v1 escrito'] },
  { w: 2, t: 'Fuera los calcos', k: ['Calcos y since/for con ≥80 % en el drill', 'Tell me about yourself dicho en 90 s sin leer', '2 lecciones de vídeo hechas'] },
  { w: 3, t: 'Primeras respuestas de entrevista', k: ['5 respuestas de entrevista escritas y corregidas', 'Shadowing con media ≥75 %', '4 lecciones de vídeo hechas'] },
  { w: 4, t: 'RE-TEST 1 + grabación del día 30', k: ['Re-test 1 hecho', 'Listening sube medio nivel (objetivo B1)', 'Compara día 1 vs día 30'] },
  { w: 5, t: 'Hablar sin guion', k: ['3 respuestas STAR dichas sin leer', 'Todas las lecciones de vídeo con ≥70 %'] },
  { w: 6, t: 'Fluidez', k: ['≥100 palabras/min en speaking libre', '10 respuestas de entrevista preparadas', 'Errores -ing y concordancia ≥85 %'] },
  { w: 7, t: 'Entrevista técnica', k: ['Responder 4 preguntas de tu track (data o buying) en voz alta', '120 tarjetas en repaso'] },
  { w: 8, t: 'RE-TEST 2 + simulacro de entrevista', k: ['Re-test 2 hecho', 'Simulacro de 20 min con la sesión de inglés', 'Envía 2–3 candidaturas reales'] },
  { w: 9, t: 'Entrevistas reales', k: ['15 preguntas preparadas', 'Speaking libre ≥110 palabras/min', 'Vídeos de nivel C1 con ≥70 %'] },
  { w: 10, t: 'Pulir', k: ['Preguntas para el entrevistador preparadas', 'Cover letter final corregida'] },
  { w: 11, t: 'Presión', k: ['2 simulacros con preguntas sorpresa', '20 preguntas sin bloquearte'] },
  { w: 12, t: 'RE-TEST 3 · LISTA PARA ENTREVISTAS', k: ['Re-test 3', 'Grabación día 84 vs día 1', 'Te presentas a ofertas sin echarte atrás'] }
];

// ---------- SPEAKING SIN DEPENDER DE NADIE ----------
const SPEAK_IDEAS = [
  { t: 'Monólogo de 2 minutos', d: 'Elige una pregunta, pon el temporizador y habla sin parar. Si te bloqueas, di "Let me think…" y sigue. La app te dice palabras/minuto y muletillas.' },
  { t: 'Narra tu vida en voz alta', d: 'Mientras cocinas o te vistes, describe lo que haces: "Now I\'m chopping the onions…". 5 minutos al día y el inglés se vuelve automático.' },
  { t: 'Shadowing de tus vídeos', d: 'Pon un tramo de una de tus charlas, pausa tras cada frase y repítela con la misma entonación. Es la mejor forma de mejorar ritmo y pronunciación.' },
  { t: 'Notas de voz a ti misma', d: 'En vez de escribir la lista de la compra o tus planes, mándate una nota de voz en inglés.' },
  { t: 'Explica un TikTok', d: 'Cuando veas un TikTok que te guste, resúmelo en voz alta en inglés en 30 segundos. Cambias scroll por práctica.' },
  { t: 'Entrevista simulada con la app', d: 'Modo Entrevista: la app te hace la pregunta en voz alta (también entrenas el oído) y tú respondes como si fuera real.' },
  { t: 'Habla con Claude', d: 'Usa el modo voz de la app de Claude en el móvil: pídele que sea un recruiter de Londres y que te corrija al final.' },
  { t: 'Piensa en inglés', d: 'En el metro, describe mentalmente a 3 personas: qué llevan, de qué marca podría ser y cuánto costaría.' }
];

// ---------- DÓNDE ESTÁ CADA RESPUESTA ----------
// Solo guardamos los segundos (reloj del reproductor de TED); el texto se lee de los subtítulos de TED al corregir.
// id: [proyecto, intro]. q: una entrada por pregunta, [tramos [desde, hasta] que se enseñan, frases que llevan la respuesta]
const TALK_T = {
  julian_treasure_how_to_speak_so_that_people_want_to_listen: { id: [11978, 9294], q: [
    [[[10.1, 12.6]], [12.6]], [[[29.2, 35.4]], [29.2]], [[[67.3, 74.4]], [74.4]], [[[82.4, 90.5]], [82.4, 89.0]], [[[104.5, 111.6]], [107.0, 109.2]], [[[190.4, 193.8], [199.8, 199.8], [208.9, 208.9], [215.9, 215.9]], [193.8, 199.8, 208.9, 215.9]]] },
  diarra_bousso_how_to_choose_clothes_for_longevity_not_the_landfill: { id: [9060, 9294], q: [
    [[[4.4, 4.4], [30.1, 38.4]], [34.3, 38.4]], [[[44.7, 54.3]], [54.3]], [[[73.6, 80.4]], [76.9]], [[[89.7, 94.6]], [94.6]], [[[171.7, 188.1]], [188.1]], [[[146.2, 152.5]], [149.0, 152.5]]] },
  amy_powney_how_to_fix_fashion_and_protect_the_planet: { id: [8767, 8647], q: [
    [[[217.6, 225.5]], [225.5]], [[[235.8, 240.0]], [240.0]], [[[243.0, 247.2]], [247.2]], [[[278.0, 284.1]], [281.6]], [[[303.4, 314.8]], [312.2, 314.8]], [[[362.2, 371.4]], [368.1]]] },
  amy_cuddy_your_body_language_may_shape_who_you_are: { id: [2294, 9294], q: [
    [[[4.2, 12.3]], [12.3]], [[[16.4, 23.5]], [19.9]], [[[75.5, 83.3], [90.9, 94.6]], [83.3, 90.9]], [[[140.9, 155.9]], [153.1, 155.9]], [[[165.6, 176.2]], [172.2]], [[[180.1, 186.4]], [182.3, 186.4]]] },
  joon_silverstein_luxury_not_landfill_the_waste_free_future_of_fashion: { id: [9677, 9294], q: [
    [[[4.8, 9.3]], [4.8]], [[[23.4, 36.7]], [28.3, 33.5]], [[[78.0, 84.5]], [78.0]], [[[99.5, 100.9]], [100.9]], [[[105.4, 107.9]], [105.4, 107.9]], [[[171.7, 174.0]], [171.7]]] },
  karinna_grant_what_s_the_point_of_digital_fashion: { id: [9063, 9294], q: [
    [[[19.2, 22.7]], [22.7]], [[[60.1, 64.6]], [60.1]], [[[80.2, 84.2]], [84.2]], [[[103.0, 115.9]], [106.5, 112.5]], [[[188.4, 198.1]], [194.2]], [[[168.9, 179.3]], [173.1, 175.4]]] },
  matt_cutts_try_something_new_for_30_days: { id: [842, 9294], q: [
    [[[3.5, 14.1]], [3.5]], [[[25.4, 32.8]], [25.4, 28.8]], [[[45.5, 49.1]], [49.1]], [[[54.6, 59.3]], [59.3]], [[[90.5, 104.0]], [99.2]], [[[143.5, 148.5]], [148.5]]] },
  derek_sivers_keep_your_goals_to_yourself: { id: [1315, 9294], q: [
    [[[41.0, 43.3]], [43.3]], [[[56.9, 65.8]], [62.7]], [[[72.4, 76.8]], [76.8]], [[[93.5, 99.1]], [99.1]], [[[127.9, 129.5]], [129.5]], [[[153.2, 163.8]], [155.6]]] },
  tim_urban_inside_the_mind_of_a_master_procrastinator: { id: [2597, 9294], q: [
    [[[4.1, 8.4]], [6.9]], [[[43.1, 49.4]], [47.0]], [[[99.3, 105.0]], [101.2]], [[[109.0, 114.0]], [111.7]], [[[137.0, 151.9]], [148.4, 151.9]], [[[186.4, 200.6]], [195.4, 197.9]]] },
  simon_sinek_how_great_leaders_inspire_action: { id: [9629, 9294], q: [
    [[[17.5, 17.5], [38.5, 38.5], [50.5, 53.5]], [17.5, 38.5, 50.5]], [[[24.5, 31.7]], [28.5, 30.7]], [[[109.5, 122.5]], [119.8]], [[[130.5, 133.5]], [133.5]], [[[144.5, 155.5]], [149.3]], [[[174.0, 181.1]], [181.1]]] },
  sir_ken_robinson_do_schools_kill_creativity: { id: [1253, 9294], q: [
    [[[9.6, 15.8]], [14.3]], [[[57.6, 57.6], [68.2, 85.7]], [73.8, 83.6]], [[[93.9, 97.1]], [93.9]], [[[115.4, 116.6]], [116.6]], [[[171.5, 179.5]], [173.4]], [[[164.6, 167.2]], [167.2]]] },
  brene_brown_the_power_of_vulnerability: { id: [4478, 9294], q: [
    [[[18.7, 26.1]], [23.2, 26.1]], [[[31.2, 34.9]], [34.9]], [[[61.2, 64.9]], [64.9]], [[[101.2, 107.9]], [107.9]], [[[127.3, 139.2]], [133.7, 139.2]], [[[181.2, 187.4]], [181.2]]] }
};
