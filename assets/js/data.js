/* ميدان — محتوى الموقع (نسخة محلية تعمل بدون خادم) */
(function () {
  'use strict';

  var SUBJECTS = [
    { id: 'math',    ar: 'الرياضيات',        en: 'Mathematics',      accent: 'blue',  icon: 'math' },
    { id: 'science', ar: 'العلوم',            en: 'Science',          accent: 'green', icon: 'science' },
    { id: 'arabic',  ar: 'اللغة العربية',     en: 'Arabic',           accent: 'coral', icon: 'arabic' },
    { id: 'english', ar: 'الإنجليزية',        en: 'English',          accent: 'gold',  icon: 'english' },
    { id: 'logic',   ar: 'المنطق والبرمجة',   en: 'Logic & Coding',   accent: 'teal',  icon: 'logic' },
    { id: 'social',  ar: 'الدراسات الاجتماعية', en: 'Social Studies', accent: 'sand',  icon: 'social' }
  ];

  var GAMES = [
    { slug: 'numbers-challenge', subject: 'math', ages: [6, 8], difficulty: 'starter', plays: 12480, rating: 4.8,
      ar: { title: 'تحدي الأرقام', desc: 'جمع وطرح سريع داخل العشرين، مع عدّاد وقت ونجوم.' },
      en: { title: 'Numbers Challenge', desc: 'Fast addition and subtraction within 20, with a timer and stars.' }, icon: 'numbers', featured: true },
    { slug: 'addition-race', subject: 'math', ages: [6, 8], difficulty: 'starter', plays: 8320, rating: 4.7,
      ar: { title: 'سباق الجمع', desc: 'اجمع الأعداد قبل أن يسبقك الضفدع إلى خط النهاية.' },
      en: { title: 'Addition Race', desc: 'Add the numbers before the frog reaches the finish line.' }, icon: 'race' },
    { slug: 'times-tables', subject: 'math', ages: [8, 10], difficulty: 'middle', plays: 15210, rating: 4.9,
      ar: { title: 'جدول الضرب', desc: 'خرائط ضرب تفاعلية تكشف النمط قبل أن تحفظه.' },
      en: { title: 'Times Tables', desc: 'Interactive multiplication maps that reveal the pattern before you memorise it.' }, icon: 'grid', featured: true },
    { slug: 'candy-fractions', subject: 'math', ages: [8, 10], difficulty: 'middle', plays: 6410, rating: 4.6,
      ar: { title: 'كسور الحلوى', desc: 'اقسم الكعكة وسمِّ الجزء بالكسر الصحيح.' },
      en: { title: 'Candy Fractions', desc: 'Slice the cake and name each piece with the right fraction.' }, icon: 'fraction' },
    { slug: 'number-market', subject: 'math', ages: [6, 8], difficulty: 'starter', plays: 5120, rating: 4.5,
      ar: { title: 'سوق الأرقام', desc: 'اشترِ بالفكة واحسب الباقي في سوق مصغّر.' },
      en: { title: 'Number Market', desc: 'Buy with coins and work out the change in a tiny market.' }, icon: 'market' },
    { slug: 'colour-lab', subject: 'science', ages: [6, 8], difficulty: 'starter', plays: 9810, rating: 4.7,
      ar: { title: 'مختبر الألوان', desc: 'امزج الألوان وتوقّع الناتج قبل أن تراه.' },
      en: { title: 'Colour Lab', desc: 'Mix colours and predict the result before you see it.' }, icon: 'lab', featured: true },
    { slug: 'water-cycle', subject: 'science', ages: [8, 10], difficulty: 'middle', plays: 7320, rating: 4.8,
      ar: { title: 'دورة الماء', desc: 'اتبع قطرة من البحر إلى السحابة ثم إلى المطر.' },
      en: { title: 'Water Cycle', desc: 'Follow a droplet from the sea to the cloud and back down as rain.' }, icon: 'water' },
    { slug: 'planets', subject: 'science', ages: [8, 10], difficulty: 'middle', plays: 11040, rating: 4.9,
      ar: { title: 'الكواكب الثمانية', desc: 'رتّب الكواكب وتعرّف على كل واحد منها.' },
      en: { title: 'Eight Planets', desc: 'Order the planets and meet each one in turn.' }, icon: 'planet', featured: true },
    { slug: 'body-explorer', subject: 'science', ages: [10, 12], difficulty: 'advanced', plays: 4480, rating: 4.6,
      ar: { title: 'جسم الإنسان', desc: 'اكتشف الأجهزة والأعضاء ووظيفة كل منها.' },
      en: { title: 'Body Explorer', desc: 'Explore the body systems and what each organ does.' }, icon: 'body' },
    { slug: 'letters-syllables', subject: 'arabic', ages: [6, 8], difficulty: 'starter', plays: 13620, rating: 4.8,
      ar: { title: 'حروف ومقاطع', desc: 'ركّب الحروف لتكوين كلمة مسموعة، بمقاطع واضحة.' },
      en: { title: 'Letters & Syllables', desc: 'Build a spoken word from its letters and clear syllables.' }, icon: 'letters', featured: true },
    { slug: 'vocabulary-treasure', subject: 'arabic', ages: [8, 10], difficulty: 'middle', plays: 8940, rating: 4.7,
      ar: { title: 'كنز المفردات', desc: 'اختر المعنى الصحيح واجمع صناديق الكنز.' },
      en: { title: 'Vocabulary Treasure', desc: 'Pick the right meaning and collect the treasure chests.' }, icon: 'treasure' },
    { slug: 'grammar-sprint', subject: 'arabic', ages: [10, 12], difficulty: 'advanced', plays: 3960, rating: 4.5,
      ar: { title: 'إعراب سريع', desc: 'حدّد موقع الكلمة في الجملة في ثوانٍ.' },
      en: { title: 'Grammar Sprint', desc: 'Name the grammatical role of a word in seconds.' }, icon: 'grammar' },
    { slug: 'fill-the-gap', subject: 'arabic', ages: [8, 10], difficulty: 'middle', plays: 6250, rating: 4.6,
      ar: { title: 'املأ الفراغ', desc: 'جمل قصيرة تنقصها كلمة واحدة، والفهم هو المفتاح.' },
      en: { title: 'Fill the Gap', desc: 'Short sentences missing one word. Understanding is the key.' }, icon: 'gap' },
    { slug: 'first-100-words', subject: 'english', ages: [6, 8], difficulty: 'starter', plays: 10120, rating: 4.7,
      ar: { title: 'أول 100 كلمة', desc: 'صورة وصوت وكلمة: أول مئة كلمة إنجليزية.' },
      en: { title: 'First 100 Words', desc: 'Picture, sound and word: the first hundred English words.' }, icon: 'words', featured: true },
    { slug: 'mini-spelling', subject: 'english', ages: [8, 10], difficulty: 'middle', plays: 7180, rating: 4.6,
      ar: { title: 'تهجئة مصغّرة', desc: 'اسمع الكلمة واكتبها حرفًا حرفًا.' },
      en: { title: 'Mini Spelling Bee', desc: 'Hear the word and spell it letter by letter.' }, icon: 'spell' },
    { slug: 'everyday-phrases', subject: 'english', ages: [10, 12], difficulty: 'advanced', plays: 4210, rating: 4.5,
      ar: { title: 'عبارات يومية', desc: 'تعبيرات تستخدمها في المدرسة والبيت والسوق.' },
      en: { title: 'Everyday Phrases', desc: 'Phrases for school, home and the shops.' }, icon: 'chat' },
    { slug: 'patterns', subject: 'logic', ages: [6, 8], difficulty: 'starter', plays: 11230, rating: 4.8,
      ar: { title: 'أنماط ومتتابعات', desc: 'أكمل النمط قبل أن يختفي الشكل التالي.' },
      en: { title: 'Patterns & Sequences', desc: 'Complete the pattern before the next shape disappears.' }, icon: 'pattern' },
    { slug: 'robot-puzzle', subject: 'logic', ages: [8, 10], difficulty: 'middle', plays: 9640, rating: 4.8,
      ar: { title: 'لغز الروبوت', desc: 'أعطِ الروبوت أوامر ليصل إلى الهدف.' },
      en: { title: 'Robot Puzzle', desc: 'Give the robot commands until it reaches the goal.' }, icon: 'robot', featured: true },
    { slug: 'code-basics', subject: 'logic', ages: [10, 12], difficulty: 'advanced', plays: 5320, rating: 4.7,
      ar: { title: 'أساسيات البرمجة', desc: 'حلقات وشروط، بمفهوم واحد في كل مستوى.' },
      en: { title: 'Code Basics', desc: 'Loops and conditions, one idea per level.' }, icon: 'code' },
    { slug: 'memory-match', subject: 'logic', ages: [6, 8], difficulty: 'starter', plays: 14870, rating: 4.9,
      ar: { title: 'طابق الذاكرة', desc: 'اقلب البطاقات وطابق كل عملية بنتيجتها.' },
      en: { title: 'Memory Match', desc: 'Flip the cards and match each sum with its answer.' }, icon: 'memory', featured: true },
    { slug: 'gulf-map', subject: 'social', ages: [8, 10], difficulty: 'middle', plays: 6140, rating: 4.6,
      ar: { title: 'خريطة الخليج', desc: 'ضع كل دولة في مكانها على الخريطة.' },
      en: { title: 'Gulf Map', desc: 'Place each country where it belongs on the map.' }, icon: 'map' },
    { slug: 'timeline', subject: 'social', ages: [10, 12], difficulty: 'advanced', plays: 3380, rating: 4.4,
      ar: { title: 'خط الزمن', desc: 'رتّب الأحداث على خط زمني واحد.' },
      en: { title: 'Timeline', desc: 'Order the events on a single timeline.' }, icon: 'timeline' },
    { slug: 'cities-capitals', subject: 'social', ages: [8, 10], difficulty: 'middle', plays: 7260, rating: 4.5,
      ar: { title: 'مدن وعواصم', desc: 'اربط كل مدينة بعاصمتها وبدولتها.' },
      en: { title: 'Cities & Capitals', desc: 'Link each city to its capital and its country.' }, icon: 'city' },
    { slug: 'directions', subject: 'social', ages: [6, 8], difficulty: 'starter', plays: 5480, rating: 4.5,
      ar: { title: 'اتجاهات وخرائط', desc: 'شمال وجنوب ويمين ويسار في مدينة صغيرة.' },
      en: { title: 'Directions & Maps', desc: 'North, south, left and right in a small town.' }, icon: 'compass' }
  ];

  var JOURNEYS = [
    { slug: 'first-numbers', subject: 'math', ages: [6, 8], games: 12, minutes: 110, accent: 'blue',
      ar: { title: 'رحلة الأرقام الأولى', summary: 'من العدّ إلى الجمع والطرح داخل العشرين، بخطوات قصيرة وواضحة.' },
      en: { title: 'First Numbers', summary: 'From counting to adding and subtracting within 20, in short clear steps.' },
      stages: [ { ar: 'العدّ والتعرف', en: 'Counting & recognition' }, { ar: 'الجمع داخل 10', en: 'Adding within 10' }, { ar: 'الطرح داخل 20', en: 'Subtracting within 20' } ] },
    { slug: 'world-of-fractions', subject: 'math', ages: [8, 10], games: 10, minutes: 95, accent: 'blue',
      ar: { title: 'عالم الكسور', summary: 'الكسور من الحلوى إلى خط الأعداد، ثم المقارنة والجمع.' },
      en: { title: 'World of Fractions', summary: 'Fractions from cake to the number line, then comparing and adding.' },
      stages: [ { ar: 'معنى الكسر', en: 'What a fraction means' }, { ar: 'المقارنة', en: 'Comparing' }, { ar: 'الجمع البسيط', en: 'Simple addition' } ] },
    { slug: 'little-lab', subject: 'science', ages: [6, 8], games: 9, minutes: 80, accent: 'green',
      ar: { title: 'مختبر صغير', summary: 'حواسّ ومادة وحرارة: أول تجارب الطفل داخل المتصفح.' },
      en: { title: 'Little Lab', summary: 'Senses, matter and heat: a child’s first experiments in the browser.' },
      stages: [ { ar: 'الحواس', en: 'The senses' }, { ar: 'المادة وحالاتها', en: 'Matter and its states' }, { ar: 'الحرارة والتبريد', en: 'Heat and cooling' } ] },
    { slug: 'water-and-weather', subject: 'science', ages: [8, 10], games: 11, minutes: 100, accent: 'green',
      ar: { title: 'الماء والطقس', summary: 'دورة الماء والمناخ، مع تجارب توقّع قبل النتيجة.' },
      en: { title: 'Water & Weather', summary: 'The water cycle and climate, with predict-before-you-test experiments.' },
      stages: [ { ar: 'دورة الماء', en: 'The water cycle' }, { ar: 'الطقس', en: 'Weather' }, { ar: 'المناخ', en: 'Climate' } ] },
    { slug: 'my-first-letters', subject: 'arabic', ages: [6, 8], games: 14, minutes: 120, accent: 'coral',
      ar: { title: 'حروفي الأولى', summary: 'أشكال الحروف وأصواتها، ثم أول كلمة يقرأها الطفل بنفسه.' },
      en: { title: 'My First Letters', summary: 'Letter shapes and sounds, then the first word a child reads alone.' },
      stages: [ { ar: 'أصوات الحروف', en: 'Letter sounds' }, { ar: 'المقاطع', en: 'Syllables' }, { ar: 'أول كلمة', en: 'First word' } ] },
    { slug: 'arabic-treasures', subject: 'arabic', ages: [8, 10], games: 12, minutes: 105, accent: 'coral',
      ar: { title: 'كنوز العربية', summary: 'مفردات وتراكيب وفهم مقروء، عبر قصص قصيرة وألعاب.' },
      en: { title: 'Arabic Treasures', summary: 'Vocabulary, structures and reading comprehension through short stories and games.' },
      stages: [ { ar: 'المفردات', en: 'Vocabulary' }, { ar: 'التراكيب', en: 'Sentence structures' }, { ar: 'الفهم المقروء', en: 'Reading comprehension' } ] },
    { slug: 'english-steps', subject: 'english', ages: [8, 10], games: 10, minutes: 90, accent: 'gold',
      ar: { title: 'خطواتي في الإنجليزية', summary: 'من الكلمة إلى الجملة، بسماع واضح وتكرار قصير.' },
      en: { title: 'My English Steps', summary: 'From word to sentence, with clear listening and short repetition.' },
      stages: [ { ar: 'الكلمات', en: 'Words' }, { ar: 'الجملة', en: 'The sentence' }, { ar: 'الحوار', en: 'Dialogue' } ] },
    { slug: 'coders-mind', subject: 'logic', ages: [10, 12], games: 11, minutes: 100, accent: 'teal',
      ar: { title: 'عقل المبرمج', summary: 'تفكير منطقي وحلقات وشروط، بدون كتابة كود معقّد.' },
      en: { title: 'Coder’s Mind', summary: 'Logical thinking, loops and conditions, without heavy code.' },
      stages: [ { ar: 'الترتيب والمنطق', en: 'Order and logic' }, { ar: 'الحلقات', en: 'Loops' }, { ar: 'الشروط', en: 'Conditions' } ] }
  ];

  var TESTIMONIALS = [
    { ar: { quote: 'ابني كان يكره الرياضيات. صار يطلب «لعبة الأرقام» قبل النوم، وأنا أرى تقريرًا واضحًا بما تحسّن.', name: 'أم عبدالله', role: 'ولية أمر — الرياض' },
      en: { quote: 'My son used to hate maths. Now he asks for the numbers game before bed, and I can see exactly what improved.', name: 'Umm Abdullah', role: 'Parent — Riyadh' } },
    { ar: { quote: 'أستخدم المسارات في الحصة القصيرة. عشر دقائق تكفي لشرح فكرة، والتقرير يخبرني من لم يفهم.', name: 'أ. نورة الحربي', role: 'معلمة صف ثالث — جدة' },
      en: { quote: 'I use the journeys in short lessons. Ten minutes is enough to teach an idea, and the report tells me who did not follow.', name: 'Noura Alharbi', role: 'Grade 3 teacher — Jeddah' } },
    { ar: { quote: 'جرّبنا ثلاث منصّات. ميدان الوحيد الذي فتح على أجهزة المدرسة القديمة بدون أعطال.', name: 'م. سامي القحطاني', role: 'منسّق تقنية — مدارس خاصة، الدمام' },
      en: { quote: 'We tried three platforms. Midan was the only one that ran on the school’s old devices without breaking.', name: 'Sami Alqahtani', role: 'IT coordinator — private school, Dammam' } }
  ];

  var FAQS = [
    { ar: { q: 'هل الألعاب مجانية؟', a: 'العب الآن مجانًا وبدون تسجيل. المدارس تحصل على حساب صفّي يشمل التقارير وإدارة الطلاب، ويُتفق على التفاصيل بعد العرض التجريبي.' },
      en: { q: 'Are the games free?', a: 'Play now for free, no sign-up. Schools get a classroom account with reports and student management; details are agreed after the demo.' } },
    { ar: { q: 'هل توجد إعلانات أو مشتريات داخل الألعاب؟', a: 'لا. لا إعلانات ولا مشتريات داخل اللعبة ولا روابط خارجية. جلسة الطفل تبقى داخل ميدان.' },
      en: { q: 'Are there ads or in-game purchases?', a: 'No. No ads, no in-game purchases, no external links. A child’s session stays inside Midan.' } },
    { ar: { q: 'كم يستغرق الطفل في اللعبة الواحدة؟', a: 'بين 5 و10 دقائق، وبحد أقصى 10 أسئلة في الجلسة. النهاية واضحة دائمًا، والنتيجة تُحفظ لتقرير ولي الأمر.' },
      en: { q: 'How long does one game take?', a: 'Five to ten minutes, with a maximum of ten questions per session. There is always a clear ending, and the result feeds the parent report.' } },
    { ar: { q: 'هل يعمل على الجوال والأجهزة اللوحية؟', a: 'نعم، على أي متصفح حديث في الجوال أو اللوحي أو الحاسب. لا يحتاج تحميلًا، ويستهلك بيانات قليلة جدًا.' },
      en: { q: 'Does it work on phones and tablets?', a: 'Yes, in any modern browser on phone, tablet or desktop. No download, and very little data.' } },
    { ar: { q: 'هل المحتوى مرتبط بمناهج الخليج؟', a: 'المسارات مبنية على أهداف مناهج السعودية والإمارات والكويت في الرياضيات والعلوم واللغتين، ومرتّبة حسب العمر والمستوى.' },
      en: { q: 'Is the content tied to Gulf curricula?', a: 'Journeys follow learning objectives from Saudi, Emirati and Kuwaiti curricula in maths, science and languages, sequenced by age and level.' } }
  ];

  var STATS = [
    { value: 24, suffix: '', ar: 'لعبة تعليمية', en: 'learning games' },
    { value: 8,  suffix: '', ar: 'مسارات تعلّم', en: 'learning journeys' },
    { value: 6,  suffix: '', ar: 'مواد دراسية', en: 'subjects' },
    { value: 3,  suffix: '', ar: 'فئات عمرية', en: 'age bands' }
  ];

  window.MIDAN_DATA = {
    subjects: SUBJECTS,
    games: GAMES,
    journeys: JOURNEYS,
    testimonials: TESTIMONIALS,
    faqs: FAQS,
    stats: STATS,
    subject: function (id) {
      for (var i = 0; i < SUBJECTS.length; i++) if (SUBJECTS[i].id === id) return SUBJECTS[i];
      return SUBJECTS[0];
    },
    game: function (slug) {
      for (var i = 0; i < GAMES.length; i++) if (GAMES[i].slug === slug) return GAMES[i];
      return null;
    }
  };
})();
