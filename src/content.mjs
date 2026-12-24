// All the words on the site, in both languages. Edit here, then run: node build.mjs

export const links = {
  site: 'https://mohammad-abaalkhail.github.io',
  dawaee: 'https://apps.apple.com/app/id6839890487',
  plugin: 'https://github.com/Mohammad-Abaalkhail/effectcraft-video',
  agensi: 'https://www.agensi.io/skills/effectcraft-video-arabic-caption-video-editing',
  linkedin: 'https://www.linkedin.com/in/mohammad-abaalkhail',
  github: 'https://github.com/Mohammad-Abaalkhail',
  all: 'https://mabaalkhail.carrd.co',
};

const ltr = (s) => `<bdi dir="ltr">${s}</bdi>`;

export const en = {
  lang: 'en', dir: 'ltr', path: '/', locale: 'en_US',
  title: 'Mohammad Ahmad Abaalkhail | AI-Assisted App Builder in Kuwait',
  description: 'Mohammad Ahmad Abaalkhail builds Arabic apps with AI-assisted tools in Kuwait: Dawaee, a medicine reminder that calls you, Hader for teachers, and the Effectcraft-Video plugin.',
  jobTitle: 'AI-Assisted App Builder',
  skip: 'Skip to content',
  other: { label: 'العربية', lang: 'ar', href: '/ar/' },
  nav: { label: 'Main', projects: 'Projects', about: 'About', contact: 'Contact' },
  newTab: 'opens in a new tab',

  hero: {
    name: ['Mohammad Ahmad', 'Abaalkhail'],
    role: 'AI-Assisted App Builder and trainee teacher, Kuwait',
    text: 'I design Arabic apps, build them with AI-assisted tools, and take them all the way to the App Store. My latest app, Dawaee, calls you when your medicine is due. It’s ringing now, so pick up.',
    cta: 'Get Dawaee, free',
    more: 'See all projects',
    note: 'A small web demo of Dawaee’s reminder call. Sound plays only if you answer.',
  },

  call: {
    label: 'Demo of a Dawaee reminder call',
    chip: 'Health reminder call',
    med: 'Metformin',
    dose: '500 mg, after meals',
    incoming: 'Incoming call…',
    answer: 'Answer', decline: 'Decline', snooze: 'Snooze 10 min',
    speech: 'It’s time for your medicine. Metformin, five hundred milligrams, after your meal.',
    caption: 'It’s time for your medicine. Metformin, 500 milligrams, after your meal.',
    take: 'I took it',
    taken: 'Dose logged', takenNote: 'One tap and it’s in your record.',
    missed: 'Not logged yet', missedNote: 'Dawaee follows up after 3 minutes, then again after 6.',
    snoozed: 'Snoozed', snoozedNote: 'It will call again in 10 minutes.',
    again: 'Ring again',
  },

  dawaee: {
    name: 'Dawaee', alt: 'دوائي', status: 'iPhone app, on the App Store',
    text: 'A personal health record for medicines, appointments and allergies. When a dose is due, it calls you and reads the medicine and dose aloud. All of it stays on your phone.',
    facts: [
      ['3 + 6 min', 'Follow-up reminders when a dose isn’t logged'],
      ['Offline', 'No account, no tracking, no internet needed'],
      ['PDF', 'A full report for your doctor, and you choose what it shows'],
      ['AR + EN', 'Fully bilingual, with large text and VoiceOver support'],
    ],
    railLabel: 'Dawaee screenshots',
    shots: [
      ['home', 'Today’s doses and visits', 'Dawaee schedule for today with an appointment and the next Metformin dose'],
      ['add', 'Adding a medicine', 'Dawaee screen for adding a new medicine, step 1 of 10'],
      ['files', 'A file for each condition', 'Dawaee health profiles list with progress for each condition'],
      ['timeline', 'Progress over time', 'Dawaee diabetes profile showing 72 percent recovery progress'],
      ['export', 'Report for the doctor', 'Dawaee screen for exporting a medical report as a PDF'],
    ],
    cta: 'Get it on the App Store',
    spec: 'Free. iPhone, iOS 17 or later. Released 1 December 2026.',
    fine: 'Dawaee is a reminder and organizing tool. It does not replace advice from your doctor or pharmacist.',
  },

  hader: {
    name: 'Hader', alt: 'حاضر', status: 'Mac app, in review with Apple',
    text: 'Classroom management for teachers: attendance, participation, a grade book and printable reports, in a fully Arabic interface.',
    tabsLabel: 'Hader screens',
    tabs: [
      ['home', 'Home', 'Today’s timetable, lessons and classes at a glance.', 'Hader home screen with the day’s lessons and active classes'],
      ['live', 'Live lesson', 'Attendance, lateness and participation points, one click each during the lesson.', 'Hader live lesson screen with a card for each student'],
      ['grades', 'Grades', 'Split the mark into its parts, and each student’s total out of 100 adds itself up.', 'Hader grade book with a row for each student'],
      ['reports', 'Reports', 'A report for the class or a single student, ready to print or save as PDF.', 'Hader class report with averages and attendance'],
    ],
    fine: 'Student names in these screens are samples.',
  },

  plugin: {
    name: 'Effectcraft-Video', alt: '', status: 'Claude Code plugin, free and open source',
    text: 'Describe the video you want in plain language. Claude looks at your footage, plans the edit, and builds a real EffectCraft project you can keep editing by hand.',
    tabsLabel: 'What you can ask for',
    you: 'You ask',
    tabs: [
      ['edit', 'Edit', 'Make a 30-second vertical reel from these clips with this music'],
      ['captions', 'Captions', 'Add TikTok-style captions in Arabic'],
      ['motion', 'Motion graphics', 'Animated lower third for Sara Ahmed'],
      ['color', 'Colour', 'Give it a warm film look'],
    ],
    tracks: { video: 'Video', music: 'Music', captions: 'Captions', titles: 'Titles', color: 'Colour' },
    clip: 'Clip', beat: 'Cut on the beat', lower: 'Lower third', warm: 'Warm film',
    fine: 'An illustration of the edit plan, not a screenshot. Early version, macOS only. An independent plugin, not affiliated with EffectCraft.',
    install: 'Install from a terminal', copy: 'Copy', copied: 'Copied',
    cta: 'View on GitHub', cta2: 'Get it on Agensi',
  },

  me7war: {
    name: 'Me7war', alt: 'محور', status: 'iPhone prototype, withdrawn for redevelopment',
    text: 'Released in May 2026 with a working calendar, the first part of an all-in-one personal platform organised by an AI assistant. I withdrew it because the full vision wasn’t finished.',
    railLabel: 'Me7war screenshots',
    shots: [
      ['home', 'Me7war home screen with calendar, notes and ideas'],
      ['today', 'Me7war view of today’s events'],
      ['month', 'Me7war month calendar'],
      ['new-event', 'Me7war form for adding a new event'],
    ],
  },

  about: {
    title: 'About me',
    gpa: `3.99`, of: 'out of 4.00',
    gpaNote: 'Bachelor’s in Computer Education, College of Basic Education, PAAET',
    text: 'I work on the parts people feel: product design, Arabic user experience, testing, and getting a release through App Store review. AI tools speed up the building, and I decide what gets built and check that it works.',
    vyouth: ['VYouth', 'My graduation project: a smart volunteer platform that connects volunteers, organizations and events. Presented at national and international tech exhibitions.'],
    lists: [
      ['I build with', ['Swift and SwiftUI', 'Claude Code', 'Python', 'FFmpeg']],
      ['I studied', ['PHP', 'MySQL', 'Java', 'C++']],
    ],
    yearTitle: 'My 2026',
    year: [
      ['May', 'Me7war released, later withdrawn'],
      ['1 December', 'Dawaee on the App Store'],
      ['December', 'Hader sent to Apple for review'],
      ['24 December', 'Effectcraft-Video open sourced'],
    ],
  },

  contact: {
    title: 'Get in touch',
    text: 'For work, collaboration, or feedback on one of the apps.',
    rows: [
      ['linkedin', 'LinkedIn', 'Send me a message'],
      ['github', 'GitHub', 'See the code'],
      ['all', 'All my links', 'Everything else in one place'],
    ],
  },
  footer: 'Mohammad Ahmad Abaalkhail, Kuwait',
  top: 'Back to top',
  notFound: ['This page isn’t here', 'The link may be old or mistyped.', 'Go to the home page'],
};

export const ar = {
  lang: 'ar', dir: 'rtl', path: '/ar/', locale: 'ar_KW',
  title: 'محمد أحمد أباالخيل | تطبيقات عربية بمساعدة الذكاء الاصطناعي',
  description: 'محمد أحمد أباالخيل يبني تطبيقات عربية من الكويت بمساعدة الذكاء الاصطناعي: «دوائي» الذي يتصل بك وقت الدواء، و«حاضر» للمعلمين، وإضافة Effectcraft-Video لمونتاج الفيديو.',
  jobTitle: 'بناء التطبيقات بمساعدة الذكاء الاصطناعي',
  skip: 'انتقل إلى المحتوى',
  other: { label: 'English', lang: 'en', href: '/' },
  nav: { label: 'القائمة الرئيسية', projects: 'المشاريع', about: 'عنّي', contact: 'تواصل' },
  newTab: 'يفتح في تبويب جديد',

  hero: {
    name: ['محمد أحمد', 'أباالخيل'],
    role: 'أبني تطبيقات بمساعدة الذكاء الاصطناعي، وأتدرّب على التدريس في الكويت',
    text: 'أصمّم تطبيقات عربية وأوصلها إلى App Store. آخرها «دوائي»، يتصل بك وقت الدواء. وهو يتصل الآن، جرّب وردّ عليه.',
    cta: 'حمّل «دوائي» مجاناً',
    more: 'شاهد كل المشاريع',
    note: 'تجربة مصغّرة لمكالمة التذكير في «دوائي». لا يعمل الصوت إلا إذا رددت.',
  },

  call: {
    label: 'تجربة مكالمة تذكير من تطبيق دوائي',
    chip: 'مكالمة تذكير صحي',
    med: 'ميتفورمين',
    dose: '500 ملغ، بعد الأكل',
    incoming: 'اتصال وارد…',
    answer: 'رد', decline: 'رفض', snooze: 'غفوة 10 دقائق',
    speech: 'حان وقت دوائك. ميتفورمين، خمسمئة ملليغرام، بعد الأكل.',
    caption: 'حان وقت دوائك. ميتفورمين، 500 ملليغرام، بعد الأكل.',
    take: 'أخذت الجرعة',
    taken: 'تم تسجيل الجرعة', takenNote: 'ضغطة واحدة وتنحفظ في سجلك.',
    missed: 'لم تُسجَّل الجرعة', missedNote: 'يذكّرك «دوائي» بعد 3 دقائق، ثم بعد 6.',
    snoozed: 'غفوة', snoozedNote: 'سيتصل بك مرة ثانية بعد 10 دقائق.',
    again: 'أعد الاتصال',
  },

  dawaee: {
    name: 'دوائي', alt: 'Dawaee', status: 'تطبيق آيفون، متوفر على App Store',
    text: 'سجل صحي شخصي للأدوية والمواعيد والحساسية. إذا حان وقت الجرعة يتصل بك ويقرأ لك اسم الدواء والجرعة بصوت واضح. وكل بياناتك تبقى على جهازك.',
    facts: [
      ['3 ثم 6 دقائق', 'تذكير يتكرر إذا لم تُسجَّل الجرعة'],
      ['بدون إنترنت', 'بدون حساب وبدون تتبّع'],
      ['PDF', 'تقرير كامل لطبيبك، وأنت تختار ما يظهر فيه'],
      ['عربي + EN', 'باللغتين بالكامل، مع دعم الخط الكبير وVoiceOver'],
    ],
    railLabel: 'لقطات من تطبيق دوائي',
    shots: [
      ['home', 'جرعات اليوم ومواعيده', 'جدول اليوم في دوائي وفيه موعد وجرعة الميتفورمين القادمة'],
      ['add', 'إضافة دواء', 'شاشة إضافة دواء جديد في دوائي، الخطوة 1 من 10'],
      ['files', 'ملف لكل حالة', 'قائمة الملفات الصحية في دوائي مع نسبة التحسن لكل حالة'],
      ['timeline', 'التحسّن مع الوقت', 'ملف السكري في دوائي ونسبة التحسن 72 بالمئة'],
      ['export', 'تقرير للطبيب', 'شاشة تصدير التقرير الطبي بصيغة PDF في دوائي'],
    ],
    cta: 'حمّله من App Store',
    spec: `مجاني. آيفون بنظام ${ltr('iOS 17')} أو أحدث. صدر في 1 ديسمبر 2026.`,
    fine: '«دوائي» أداة تذكير وتنظيم، ولا يغني عن استشارة الطبيب أو الصيدلي.',
  },

  hader: {
    name: 'حاضر', alt: 'Hader', status: 'تطبيق ماك، قيد مراجعة Apple',
    text: 'إدارة الفصل للمعلمين: الحضور والمشاركة ورصد الدرجات وتقارير جاهزة للطباعة، بواجهة عربية بالكامل.',
    tabsLabel: 'شاشات حاضر',
    tabs: [
      ['home', 'الرئيسية', 'جدول اليوم وحصصك وصفوفك من أول نظرة.', 'الشاشة الرئيسية في حاضر وفيها حصص اليوم والصفوف النشطة'],
      ['live', 'الحصة المباشرة', 'الحضور والتأخر ونقاط المشاركة بضغطة أثناء الحصة.', 'شاشة الحصة المباشرة في حاضر وفيها بطاقة لكل طالب'],
      ['grades', 'الدرجات', 'وزّع درجة المادة على بنودها، ويُحسب مجموع كل طالب من 100.', 'رصد الدرجات في حاضر، صف لكل طالب'],
      ['reports', 'التقارير', 'تقرير للصف أو لطالب واحد، جاهز للطباعة أو الحفظ PDF.', 'تقرير متابعة الصف في حاضر مع المتوسطات والحضور'],
    ],
    fine: 'أسماء الطلاب في هذه الشاشات للعرض فقط.',
  },

  plugin: {
    name: 'Effectcraft-Video', alt: '', status: `إضافة لـ ${ltr('Claude Code')}، مجانية ومفتوحة المصدر`,
    text: 'توصف الفيديو الذي تريده بكلامك، فيشاهد Claude مقاطعك ويخطط المونتاج ويبني مشروع EffectCraft حقيقياً تكمل عليه بيدك.',
    tabsLabel: 'ماذا تطلب منها',
    you: 'طلبك',
    tabs: [
      ['edit', 'مونتاج', 'سوّ لي ريل عمودي 30 ثانية من هالمقاطع على هالموسيقى'],
      ['captions', 'كابشن', 'ضيف كابشن عربي بستايل تيك توك'],
      ['motion', 'موشن', 'اسم متحرك أسفل الشاشة لسارة أحمد'],
      ['color', 'ألوان', 'عطه لون سينمائي دافي'],
    ],
    tracks: { video: 'الفيديو', music: 'الموسيقى', captions: 'الكابشن', titles: 'العناوين', color: 'الألوان' },
    clip: 'مقطع', beat: 'قص على الإيقاع', lower: 'اسم المتحدث', warm: 'لون دافئ',
    fine: 'رسم توضيحي لخطة المونتاج وليس لقطة شاشة. نسخة مبكرة تعمل على الماك فقط. إضافة مستقلة لا تتبع EffectCraft.',
    install: 'التثبيت من الطرفية', copy: 'نسخ', copied: 'تم النسخ',
    cta: 'شاهدها على GitHub', cta2: 'حمّلها من Agensi',
  },

  me7war: {
    name: 'محور', alt: 'Me7war', status: 'نموذج أولي للآيفون، مسحوب لإعادة التطوير',
    text: 'صدر في مايو 2026 بتقويم يعمل، وهو أول جزء من منصة شخصية شاملة ينظّمها مساعد ذكي. سحبته لأن الفكرة الكاملة لم تكتمل بعد.',
    railLabel: 'لقطات من تطبيق محور',
    shots: [
      ['home', 'الشاشة الرئيسية في محور: التقويم والملاحظات والأفكار'],
      ['today', 'مواعيد اليوم في محور'],
      ['month', 'تقويم الشهر في محور'],
      ['new-event', 'نموذج إضافة حدث جديد في محور'],
    ],
  },

  about: {
    title: 'عنّي',
    gpa: '3.99', of: 'من 4.00',
    gpaNote: 'بكالوريوس حاسوب، كلية التربية الأساسية، الهيئة العامة للتعليم التطبيقي والتدريب',
    text: 'أركّز على ما يحسّ به المستخدم: تصميم المنتج، وتجربة الاستخدام العربية، والاختبار، وإيصال الإصدار عبر مراجعة App Store. أدوات الذكاء الاصطناعي تسرّع البناء، وأنا أقرر ما يُبنى وأتأكد أنه يعمل.',
    vyouth: ['VYouth', 'مشروع تخرجي: منصة تطوع ذكية تربط المتطوعين والجهات والفعاليات. عُرض في معارض تقنية محلية ودولية.'],
    lists: [
      ['أبني باستخدام', ['Swift وSwiftUI', 'Claude Code', 'Python', 'FFmpeg']],
      ['درست', ['PHP', 'MySQL', 'Java', ltr('C++')]],
    ],
    yearTitle: 'خلال 2026',
    year: [
      ['مايو', 'صدور «محور»، ثم سحبه لاحقاً'],
      ['1 ديسمبر', '«دوائي» على App Store'],
      ['ديسمبر', 'إرسال «حاضر» إلى مراجعة Apple'],
      ['24 ديسمبر', 'نشر Effectcraft-Video مفتوح المصدر'],
    ],
  },

  contact: {
    title: 'تواصل معي',
    text: 'للعمل أو التعاون أو ملاحظاتك على أحد التطبيقات.',
    rows: [
      ['linkedin', 'LinkedIn', 'أرسل لي رسالة'],
      ['github', 'GitHub', 'شاهد الكود'],
      ['all', 'كل روابطي', 'بقية حساباتي في مكان واحد'],
    ],
  },
  footer: 'محمد أحمد أباالخيل، الكويت',
  top: 'إلى الأعلى',
  notFound: ['الصفحة غير موجودة', 'قد يكون الرابط قديماً أو مكتوباً بشكل خاطئ.', 'إلى الصفحة الرئيسية'],
};
