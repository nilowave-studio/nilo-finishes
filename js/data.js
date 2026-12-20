// App version (also in sw.js CACHE and js/shell.js VERSION)
window.NF_VERSION = '1.25.35';
/* Nilo Finishes - materials database
   Prices are indicative EGP ranges collected from published Egyptian sources,
   each item carries its own review date. Sources are named per item. */
'use strict';

const PHASES = [
  'التأسيس والمحارة',
  'العزل',
  'الأرضيات',
  'الحوائط والدهانات',
  'الأسقف',
  'الألوميتال والأبواب',
  'الصحي',
  'الكهرباء والإضاءة',
  'المطبخ',
  'أخرى'
];

const CATS = [
  { id: 'paints',    name: 'الدهانات',            icon: 'paint' },
  { id: 'ceramic',   name: 'السيراميك والبورسلين', icon: 'tiles' },
  { id: 'stone',     name: 'الرخام والجرانيت',     icon: 'stone' },
  { id: 'parquet',   name: 'الباركيه و HDF',       icon: 'wood' },
  { id: 'walls',     name: 'ورق الحائط',           icon: 'roll' },
  { id: 'ceilings',  name: 'الأسقف والجبس بورد',   icon: 'ceiling' },
  { id: 'aluminium', name: 'الألوميتال',           icon: 'window' },
  { id: 'doors',     name: 'الأبواب',              icon: 'door' },
  { id: 'kitchens',  name: 'المطابخ',              icon: 'kitchen' },
  { id: 'sanitary',  name: 'الأدوات الصحية',       icon: 'bath' },
  { id: 'electrical',name: 'الكهرباء',             icon: 'bolt' },
  { id: 'lighting',  name: 'الإضاءة',              icon: 'bulb' },
  { id: 'insulation',name: 'العزل',                icon: 'shield' },
  { id: 'raw',       name: 'خامات أساسية',         icon: 'bricks' }
];

/* calc types:
   paint     -> room dims + coats + primer + ceiling, bucket sizes
   floor     -> room dims + waste %, price per m2
   wallpaper -> wall dims, roll coverage
   ceiling   -> room dims, price per m2 (usually incl. installation)
   aluminium -> openings count x W x H, price per m2
   count     -> quantity x price per piece
   points    -> electrical points x price per point
   meter     -> linear meters x price per meter (kitchens)
   area      -> direct area m2 x price per m2
*/
const ITEMS = [
  /* ---------------- الدهانات ---------------- */
  { id: 'paint-plastic-mat', cat: 'paints', phase: 'الحوائط والدهانات', calc: 'paint',
    name: 'دهان بلاستيك مطفي داخلي', brands: ['GLC سوبر داي تون 3030', 'جوتن', 'سايبس'],
    unit: 'عبوة 14 كجم', min: 200, max: 420, date: '19 ديسمبر 2026', src: 'بورصة البناء',
    size: 14, coverage: 8,
    desc: 'الدهان الأشهر للحوائط الداخلية. مطفي، اقتصادي، ويصلح لغرف النوم والمعيشة.' },
  { id: 'paint-acrylic-half', cat: 'paints', phase: 'الحوائط والدهانات', calc: 'paint',
    name: 'دهان أكريليك نصف لمعة', brands: ['GLC 7070 أكريليك', 'جوتن', 'كابسي'],
    unit: 'عبوة 15 كجم', min: 751, max: 1250, date: '19 ديسمبر 2026', src: 'بورصة البناء',
    size: 15, coverage: 8,
    desc: 'نصف لمعة قابل للغسيل، مناسب داخليًا وخارجيًا وللأماكن كثيرة الاستخدام.' },
  { id: 'paint-quarter', cat: 'paints', phase: 'الحوائط والدهانات', calc: 'paint',
    name: 'دهان ربع لمعة', brands: ['GLC ربع لمعة'],
    unit: 'عبوة 15 كجم', min: 950, max: 1200, date: '19 ديسمبر 2026', src: 'بورصة البناء',
    size: 15, coverage: 8,
    desc: 'لمعان خفيف أنيق للمنازل والمكاتب، أسهل في التنظيف من المطفي.' },
  { id: 'paint-exterior', cat: 'paints', phase: 'الحوائط والدهانات', calc: 'paint',
    name: 'دهان أكريليك خارجي مقاوم', brands: ['GLC أكريليك 20000'],
    unit: 'عبوة 15 كجم', min: 1790, max: 1800, date: '19 ديسمبر 2026', src: 'بورصة البناء',
    size: 15, coverage: 8,
    desc: 'مقاومة عالية للعوامل الجوية، للواجهات والأسطح المعرضة للشمس والمطر.' },
  { id: 'paint-local', cat: 'paints', phase: 'الحوائط والدهانات', calc: 'paint',
    name: 'بلاستيك محلي اقتصادي', brands: ['ماركات محلية متنوعة'],
    unit: 'بستلة 9 لتر', min: 250, max: 800, date: 'نوفمبر 2026', src: 'بورصة البناء',
    size: 9, coverage: 8, est: true,
    desc: 'الخيار الأرخص. الجودة تختلف كثيرًا من ماركة لأخرى، جرّب عينة أولًا. (سعر تقديري)' },
  { id: 'paint-imported', cat: 'paints', phase: 'الحوائط والدهانات', calc: 'paint',
    name: 'بلاستيك مستورد', brands: ['حسب الماركة واللون'],
    unit: 'بستلة 11 كجم', min: 1400, max: 2350, date: 'نوفمبر 2026', src: 'بورصة البناء',
    size: 11, coverage: 9, est: true,
    desc: 'تغطية وثبات ألوان أعلى. السعر يتغير حسب الماركة واللون. (سعر تقديري)' },
  { id: 'paint-sealer', cat: 'paints', phase: 'الحوائط والدهانات', calc: 'count',
    name: 'سيلر مائي داخلي (بريمر)', brands: ['GLC سيلر مائي'],
    unit: 'بستلة 7.5 لتر', min: 419, max: 419, date: 'ديسمبر 2026', src: 'أحمد السلاب',
    desc: 'طبقة أساس قبل الدهان تثبّت السطح وتقلل استهلاك الدهان. بستلة 7.5 لتر تغطي حوالي 75 م².' },

  /* ---------------- السيراميك والبورسلين ---------------- */
  { id: 'ceramic-1', cat: 'ceramic', phase: 'الأرضيات', calc: 'floor',
    name: 'سيراميك أرضيات فرز أول', brands: ['ليسيكو', 'كليوباترا', 'إينوفا'],
    unit: 'م²', min: 80, max: 190, date: '19 ديسمبر 2026', src: 'بورصة البناء',
    desc: 'أفضل فرز: مقاسات منتظمة ولون ثابت. ميلو بيج كليوباترا 60×30 حوالي 183 ج/م² في المعارض.' },
  { id: 'ceramic-2', cat: 'ceramic', phase: 'الأرضيات', calc: 'floor',
    name: 'سيراميك أرضيات فرز ثاني', brands: ['جرانيتو', 'مارسيليا', 'اليجانت'],
    unit: 'م²', min: 80, max: 189, date: '19 ديسمبر 2026', src: 'بورصة البناء',
    desc: 'فروق بسيطة في الفرز بسعر أقل، مناسب للغرف الداخلية.' },
  { id: 'ceramic-3', cat: 'ceramic', phase: 'الأرضيات', calc: 'floor',
    name: 'سيراميك فرز ثالث اقتصادي', brands: ['ماركات متنوعة'],
    unit: 'م²', min: 43, max: 80, date: '19 ديسمبر 2026', src: 'بورصة البناء', est: true,
    desc: 'الأقل سعرًا. راجع الفرز والمقاسات بنفسك قبل الشراء. (سعر تقديري)' },
  { id: 'porcelain-lux', cat: 'ceramic', phase: 'الأرضيات', calc: 'floor',
    name: 'بورسلين فاخر / مقاسات كبيرة', brands: ['الجوهرة', 'بورسلين 60×120 وأكبر'],
    unit: 'م²', min: 190, max: 508, date: '2 ديسمبر 2026', src: 'بورصة البناء + المشرقي',
    desc: 'بورسلين الجوهرة 60×120 فرز ثالث يبدأ من 273 ج/م² تقريبًا، والمقاسات الكبيرة أعلى.' },
  { id: 'ceramic-wall', cat: 'ceramic', phase: 'الأرضيات', calc: 'floor',
    name: 'سيراميك حوائط حمامات ومطابخ', brands: ['كليوباترا', 'الجوهرة', 'رويال'],
    unit: 'م²', min: 70, max: 300, date: '2 ديسمبر 2026', src: 'المشرقي',
    desc: 'يُحسب على محيط الغرفة × الارتفاع مع خصم الأبواب والشبابيك.' },

  /* ---------------- الرخام والجرانيت ---------------- */
  { id: 'marble-galala', cat: 'stone', phase: 'الأرضيات', calc: 'floor',
    name: 'رخام جلالة', brands: ['جلالة عادي', 'جلالة لايت', 'جلالة بفص'],
    unit: 'م²', min: 440, max: 560, date: '28 نوفمبر 2026', src: 'الجمهور العقاري',
    desc: 'جلالة عادي 440، لايت 517، بفص 508-560 ج/م². من أشهر الرخام المصري للأرضيات.' },
  { id: 'marble-triesta', cat: 'stone', phase: 'الأرضيات', calc: 'floor',
    name: 'رخام تريستا', brands: ['تريستا'],
    unit: 'م²', min: 585, max: 628, date: '28 نوفمبر 2026', src: 'الجمهور العقاري',
    desc: 'رخام بيج هادئ مناسب للريسبشن والمداخل.' },
  { id: 'granite-aswan', cat: 'stone', phase: 'الأرضيات', calc: 'floor',
    name: 'جرانيت أحمر أسوان', brands: ['أسوان'],
    unit: 'م²', min: 643, max: 643, date: '28 نوفمبر 2026', src: 'الجمهور العقاري',
    desc: 'جرانيت مصري صلب يتحمل الاستخدام الشاق والمداخل.' },
  { id: 'granite-halaye b', cat: 'stone', phase: 'الأرضيات', calc: 'floor',
    name: 'جرانيت حلايب', brands: ['حلايب'],
    unit: 'م²', min: 628, max: 628, date: '28 نوفمبر 2026', src: 'الجمهور العقاري',
    desc: 'لون غامق عملي للمداخل والسلالم.' },
  { id: 'granite-ghazal', cat: 'stone', phase: 'الأرضيات', calc: 'floor',
    name: 'جرانيت غزال', brands: ['فردي غزال'],
    unit: 'م²', min: 538, max: 538, date: '28 نوفمبر 2026', src: 'الجمهور العقاري',
    desc: 'أقل الجرانيت المصري سعرًا في القائمة، مناسب للمساحات الكبيرة.' },

  /* ---------------- الباركيه و HDF ---------------- */
  { id: 'hdf-turkish', cat: 'parquet', phase: 'الأرضيات', calc: 'floor',
    name: 'أرضيات HDF تركي', brands: ['ماركات تركية متنوعة'],
    unit: 'م²', min: 450, max: 750, date: 'مايو 2026', src: 'جولدن وود',
    desc: 'مظهر خشب طبيعي بسعر أقل. خامة فقط بدون تركيب.' },
  { id: 'hdf-german', cat: 'parquet', phase: 'الأرضيات', calc: 'floor',
    name: 'أرضيات HDF ألماني', brands: ['Kronotex', 'Swiss Krono'],
    unit: 'م²', min: 650, max: 950, date: 'مايو 2026', src: 'جولدن وود',
    desc: 'أعلى تحملًا ومقاومة للخدش، خامة فقط بدون تركيب.' },
  { id: 'hdf-installed', cat: 'parquet', phase: 'الأرضيات', calc: 'floor',
    name: 'HDF شامل التركيب', brands: ['حسب الماركة'],
    unit: 'م²', min: 750, max: 1200, date: 'مايو 2026', src: 'جولدن وود',
    desc: 'سعر توريد وتركيب شامل الفواصل والوزرات تقريبًا.' },

  /* ---------------- ورق الحائط ---------------- */
  { id: 'wallpaper-local', cat: 'walls', phase: 'الحوائط والدهانات', calc: 'wallpaper',
    name: 'ورق حائط محلي', brands: ['ماركات محلية'],
    unit: 'رول', min: 700, max: 1200, date: 'مارس 2026', src: 'kaydc',
    labor: { min: 50, max: 120, unit: 'م²' },
    desc: 'الرول يغطي حوالي 5-6 م². مناسب لغرف النوم والممرات. التركيب 50-120 ج للمتر.' },
  { id: 'wallpaper-vinyl', cat: 'walls', phase: 'الحوائط والدهانات', calc: 'wallpaper',
    name: 'ورق حائط فينيل قابل للغسيل', brands: ['فينيل', 'فايبرجلاس'],
    unit: 'رول', min: 1200, max: 2500, date: 'مارس 2026', src: 'kaydc',
    labor: { min: 50, max: 120, unit: 'م²' },
    desc: 'يتحمل التنظيف والرطوبة، مناسب للمطابخ والأماكن كثيرة الاستخدام. المستورد يصل لـ 3000 ج.' },
  { id: 'wallpaper-imported', cat: 'walls', phase: 'الحوائط والدهانات', calc: 'wallpaper',
    name: 'ورق حائط مستورد فاخر', brands: ['ماركات مستوردة'],
    unit: 'رول', min: 1800, max: 4000, date: 'مارس 2026', src: 'kaydc',
    labor: { min: 50, max: 150, unit: 'م²' },
    desc: 'تصميمات وخامات أعلى. الأنواع ثلاثية الأبعاد والمخصصة قد تصل إلى 9000 ج للرول.' },

  /* ---------------- الأسقف والجبس بورد ---------------- */
  { id: 'gypsum-simple', cat: 'ceilings', phase: 'الأسقف', calc: 'ceiling',
    name: 'سقف جبس بورد عادي (بيت نور)', brands: ['ألواح جبس محلية ومستوردة'],
    unit: 'م²', min: 330, max: 380, date: '2026', src: 'تشطيبات بلس',
    desc: 'بيت نور جانبي 30-40 سم. السعر شامل الخامة والتركيب.' },
  { id: 'gypsum-flat', cat: 'ceilings', phase: 'الأسقف', calc: 'ceiling',
    name: 'سقف جبس بورد فلات كامل', brands: ['ألواح جبس محلية ومستوردة'],
    unit: 'م²', min: 490, max: 550, date: '2026', src: 'تشطيبات بلس',
    desc: 'سقف مستوي كامل، شامل الخامة والتركيب.' },
  { id: 'gypsum-cove', cat: 'ceilings', phase: 'الأسقف', calc: 'ceiling',
    name: 'سقف إضاءة مخفية (كوف لايت)', brands: ['ألواح جبس محلية ومستوردة'],
    unit: 'م²', min: 550, max: 750, date: '2026', src: 'تشطيبات بلس',
    desc: 'بروفايلات إضاءة مخفية، شامل الخامة والتركيب. شائع للريسبشن وغرف النوم.' },
  { id: 'gypsum-moisture', cat: 'ceilings', phase: 'الأسقف', calc: 'ceiling',
    name: 'جبس بورد مقاوم للرطوبة', brands: ['ألواح خضراء مقاومة'],
    unit: 'م²', min: 550, max: 600, date: '2026', src: 'تشطيبات بلس',
    desc: 'للحمامات والمطابخ، شامل الخامة والتركيب.' },
  { id: 'gypsum-partition', cat: 'ceilings', phase: 'الأسقف', calc: 'ceiling',
    name: 'قواطيع جبس بورد للحوائط', brands: ['ألواح جبس محلية ومستوردة'],
    unit: 'م²', min: 450, max: 550, date: '2026', src: 'تشطيبات بلس',
    desc: 'قواطيع داخلية خفيفة وسريعة التنفيذ، شامل الخامة والتركيب.' },

  /* ---------------- الألوميتال ---------------- */
  { id: 'al-ps-single', cat: 'aluminium', phase: 'الألوميتال والأبواب', calc: 'aluminium',
    name: 'شباك ألوميتال PS زجاج سنجل', brands: ['قطاع PS'],
    unit: 'م²', min: 2200, max: 3600, date: 'سبتمبر 2026', src: 'إيجي تال',
    desc: 'الخيار الاقتصادي للشبابيك الصغيرة والمتوسطة، زجاج مفرد.' },
  { id: 'al-ps-double', cat: 'aluminium', phase: 'الألوميتال والأبواب', calc: 'aluminium',
    name: 'شباك ألوميتال PS زجاج دبل', brands: ['قطاع PS'],
    unit: 'م²', min: 2800, max: 4200, date: 'سبتمبر 2026', src: 'إيجي تال',
    desc: 'عزل صوتي وحراري أفضل مع زجاج مزدوج.' },
  { id: 'al-jumbo', cat: 'aluminium', phase: 'الألوميتال والأبواب', calc: 'aluminium',
    name: 'شباك ألوميتال جامبو', brands: ['قطاع جامبو'],
    unit: 'م²', min: 4000, max: 6000, date: 'سبتمبر 2026', src: 'إيجي تال',
    desc: 'للفتحات الكبيرة والضلف الأوسع، قطاعات وبكرات أقوى.' },
  { id: 'al-tango', cat: 'aluminium', phase: 'الألوميتال والأبواب', calc: 'aluminium',
    name: 'شباك ألوميتال تانجو / أنظمة ثقيلة', brands: ['قطاع تانجو'],
    unit: 'م²', min: 4500, max: 6500, date: 'سبتمبر 2026', src: 'إيجي تال',
    desc: 'أعلى في قوة القطاع والتشطيب.' },
  { id: 'al-imported', cat: 'aluminium', phase: 'الألوميتال والأبواب', calc: 'aluminium',
    name: 'أنظمة مستوردة عازلة', brands: ['أنظمة مستوردة'],
    unit: 'م²', min: 5000, max: 7500, date: 'سبتمبر 2026', src: 'إيجي تال',
    desc: 'عزل متقدم للصوت والحرارة مع إكسسوارات عالية الجودة.' },

  /* ---------------- الأبواب ---------------- */
  { id: 'door-melamine', cat: 'doors', phase: 'الألوميتال والأبواب', calc: 'count',
    name: 'باب داخلي ميلامين', brands: ['باري وود'],
    unit: 'باب', min: 6050, max: 6500, date: '15 أكتوبر 2026', src: 'صناع المال / شبانة ستورز',
    desc: 'مقاس معروض 2.15 م × 80-90 سم. تحقق مما يشمله السعر: الحلق والإكسسوارات والتركيب.' },
  { id: 'door-cpl', cat: 'doors', phase: 'الألوميتال والأبواب', calc: 'count',
    name: 'باب داخلي CPL', brands: ['باري وود'],
    unit: 'باب', min: 6999, max: 6999, date: '15 أكتوبر 2026', src: 'صناع المال / شبانة ستورز',
    desc: 'تشطيب CPL مقاوم للخدش، مقاسات 2.15 م × 80-90 سم.' },
  { id: 'door-wpc', cat: 'doors', phase: 'الألوميتال والأبواب', calc: 'count',
    name: 'باب WPC', brands: ['ماركات متنوعة'],
    unit: 'باب', min: 7250, max: 7250, date: '15 أكتوبر 2026', src: 'صناع المال / شبانة ستورز',
    desc: 'مقاوم جيد للرطوبة، مناسب للحمامات. ليس خشبًا طبيعيًا بالكامل.' },
  { id: 'door-ukrainian', cat: 'doors', phase: 'الألوميتال والأبواب', calc: 'count',
    name: 'باب تجميع أوكراني', brands: ['تجميع أوكراني'],
    unit: 'باب', min: 7700, max: 7700, date: '15 أكتوبر 2026', src: 'صناع المال / شبانة ستورز',
    desc: 'السعر مرتبط بالموديل والمقاس والتجهيزات لدى البائع.' },
  { id: 'door-muski-mdf', cat: 'doors', phase: 'الألوميتال والأبواب', calc: 'count',
    name: 'باب موسكي + MDF مغلف', brands: ['El Salam'],
    unit: 'باب', min: 8820, max: 8820, date: '15 أكتوبر 2026', src: 'صناع المال / مصطفى السلاب',
    desc: 'إطار خشب موسكي وحشو هني كومب وطبقة MDF مغلفة، السعر المعروض شامل الإطار والإكسسوارات والتركيب.' },
  { id: 'door-hpl', cat: 'doors', phase: 'الألوميتال والأبواب', calc: 'count',
    name: 'باب HPL فاخر', brands: ['طارق السلاب'],
    unit: 'باب', min: 13500, max: 13500, date: '15 أكتوبر 2026', src: 'صناع المال / طارق السلاب',
    desc: 'تشطيب HPL عالي المقاومة، موديلات متعددة.' },

  /* ---------------- المطابخ ---------------- */
  { id: 'kitchen-aluminium', cat: 'kitchens', phase: 'المطبخ', calc: 'meter',
    name: 'مطبخ ألوميتال', brands: ['ورش محلية'],
    unit: 'متر طولي', min: 3900, max: 5500, date: '2026', src: 'كايا',
    desc: 'متين ومقاوم للرطوبة وسهل التنظيف. مطبخ 3 متر يتراوح إجمالًا بين 4500-7000 ج للمتر مع إكسسوارات أفضل.' },
  { id: 'kitchen-hpl', cat: 'kitchens', phase: 'المطبخ', calc: 'meter',
    name: 'مطبخ HPL / MDF', brands: ['ورش محلية'],
    unit: 'متر طولي', min: 4300, max: 6000, date: '2026', src: 'كايا',
    desc: 'الأكثر انتشارًا: توازن جيد بين السعر والجودة، ألوان كثيرة.' },
  { id: 'kitchen-pvc', cat: 'kitchens', phase: 'المطبخ', calc: 'meter',
    name: 'مطبخ PVC', brands: ['ورش محلية'],
    unit: 'متر طولي', min: 5500, max: 8000, date: '2026', src: 'كايا',
    desc: 'مقاوم للرطوبة وعملي، ويشمل بعض العروض التصنيع والتركيب.' },
  { id: 'kitchen-woodmetal', cat: 'kitchens', phase: 'المطبخ', calc: 'meter',
    name: 'مطبخ خشمونيوم', brands: ['ورش محلية'],
    unit: 'متر طولي', min: 4500, max: 8000, date: '2026', src: 'كايا',
    desc: 'شكل الخشب الدافئ مع متانة الألوميتال.' },
  { id: 'kitchen-acrylic', cat: 'kitchens', phase: 'المطبخ', calc: 'meter',
    name: 'مطبخ أكريليك', brands: ['ورش محلية'],
    unit: 'متر طولي', min: 6500, max: 13000, date: '2026', src: 'كايا',
    desc: 'لمعان عصري ومقاومة للخدش. اللامع 7000-9000 والفاخر يتجاوز 12000 ج للمتر.' },

  /* ---------------- الأدوات الصحية ---------------- */
  { id: 'sanitary-mikavit', cat: 'sanitary', phase: 'الصحي', calc: 'count',
    name: 'طقم حمام اقتصادي (قاعدة + حوض)', brands: ['ميكافيت'],
    unit: 'طقم', min: 2922, max: 5335, date: '1 ديسمبر 2026', src: 'المشرقي',
    desc: 'أرخص اختيار: طقم ميكافيت كامل بحوض 50 سم من 2922 ج.' },
  { id: 'sanitary-ideal', cat: 'sanitary', phase: 'الصحي', calc: 'count',
    name: 'طقم حمام ايديال ستاندرد', brands: ['ايديال ستاندرد'],
    unit: 'طقم', min: 6037, max: 11235, date: '1 ديسمبر 2026', src: 'المشرقي',
    desc: 'الماركة المصرية الأشهر، قطع غيار متوفرة في كل مكان.' },
  { id: 'sanitary-sanipure', cat: 'sanitary', phase: 'الصحي', calc: 'count',
    name: 'طقم حمام ساني بيور', brands: ['ساني بيور'],
    unit: 'طقم', min: 5957, max: 14613, date: '1 ديسمبر 2026', src: 'المشرقي',
    desc: 'تشكيلة واسعة من الاقتصادي للفاخر.' },
  { id: 'sanitary-duravit', cat: 'sanitary', phase: 'الصحي', calc: 'count',
    name: 'طقم حمام ديورافيت', brands: ['ديورافيت'],
    unit: 'طقم', min: 8152, max: 18536, date: '1 ديسمبر 2026', src: 'المشرقي',
    desc: 'جودة أعلى وتصميمات حديثة.' },
  { id: 'sanitary-roca', cat: 'sanitary', phase: 'الصحي', calc: 'count',
    name: 'طقم حمام روكا', brands: ['روكا'],
    unit: 'طقم', min: 10924, max: 49585, date: '1 ديسمبر 2026', src: 'المشرقي',
    desc: 'الفئة الفاخرة، تصل الموديلات الأعلى إلى 49585 ج.' },

  /* ---------------- الكهرباء ---------------- */
  { id: 'elec-point-normal', cat: 'electrical', phase: 'الكهرباء والإضاءة', calc: 'points',
    name: 'نقطة كهرباء تأسيس (إنارة / بريزة / مفتاح)', brands: ['مصنعية كهربائي'],
    unit: 'نقطة', min: 80, max: 180, date: 'أغسطس 2026', src: 'kaydc',
    desc: 'مصنعية التأسيس للنقطة العادية بدون الخامات. نقاط التشطيب (تركيب مفتاح أو بريزة) 40-100 ج.' },
  { id: 'elec-point-heavy', cat: 'electrical', phase: 'الكهرباء والإضاءة', calc: 'points',
    name: 'نقطة أحمال عالية (تكييف / سخان / فرن)', brands: ['مصنعية كهربائي'],
    unit: 'نقطة', min: 150, max: 350, date: 'أغسطس 2026', src: 'kaydc',
    desc: 'نقاط الأجهزة الثقيلة تحتاج سلكًا أسمك ومفتاحًا مستقلًا. مصنعية فقط بدون الخامات.' },

  /* ---------------- الإضاءة ---------------- */
  { id: 'light-spot', cat: 'lighting', phase: 'الكهرباء والإضاءة', calc: 'count',
    name: 'سبوت ليد داخلي', brands: ['صفا للاضاءة', 'ماركات متنوعة'],
    unit: 'قطعة', min: 150, max: 350, date: '2026', src: 'صفا للاضاءة',
    desc: 'سبوت ليد متحرك يبدأ من حوالي 250 ج. السعر يختلف حسب القدرة والتشطيب.', est: true },
  { id: 'light-chandelier', cat: 'lighting', phase: 'الكهرباء والإضاءة', calc: 'count',
    name: 'نجفة ليد', brands: ['وهج', 'ماركات متنوعة'],
    unit: 'قطعة', min: 2000, max: 8000, date: 'مايو 2026', src: 'وهج',
    desc: 'النجف الليد يبدأ من حوالي 2000 ج للتصميمات الاقتصادية ويزيد مع الخامة والحجم والإضافات الذكية.', est: true },

  /* ---------------- العزل ---------------- */
  { id: 'ins-bitumen', cat: 'insulation', phase: 'العزل', calc: 'area',
    name: 'عزل مائي بيتوميني للأسطح (لفائف)', brands: ['لفائف بيتومينية'],
    unit: 'م²', min: 160, max: 210, date: '2026', src: 'Rapid Engineering',
    desc: 'توريد وتركيب. سطح 100 م² يكلف إجمالًا 16000-21000 ج تقريبًا.' },
  { id: 'ins-cement', cat: 'insulation', phase: 'العزل', calc: 'area',
    name: 'عزل أسمنتي (حمامات وخزانات)', brands: ['مواد عزل أسمنتية'],
    unit: 'م²', min: 170, max: 230, date: '2026', src: 'Rapid Engineering',
    desc: 'شامل تجهيز السطح ومعالجة الشروخ قبل التنفيذ.' },
  { id: 'ins-foam', cat: 'insulation', phase: 'العزل', calc: 'area',
    name: 'عزل فوم بولي يوريثان (مائي + حراري)', brands: ['فوم رش'],
    unit: 'م²', min: 480, max: 650, date: '2026', src: 'Rapid Engineering',
    desc: 'عزل مزدوج للمياه والحرارة. سطح 100 م² يكلف 48000-65000 ج تقريبًا.' },

  /* ---------------- خامات أساسية ---------------- */
  { id: 'raw-cement', cat: 'raw', phase: 'التأسيس والمحارة', calc: 'count',
    name: 'أسمنت رمادي 42.5 (٤ ماركات)', brands: ['السويس', 'حلوان', 'العسكري', 'المخصوص'],
    unit: 'طن', min: 3850, max: 4030, date: '19 ديسمبر 2026', src: 'بورصة البناء',
    desc: 'مدى أسعار أربع ماركات محددة في هذا البند، للطن: السويس 3880، حلوان 4030، العسكري 3850، المخصوص 3880 ج.م. الأسعار من بورصة البناء.' },
  { id: 'raw-gypsum', cat: 'raw', phase: 'التأسيس والمحارة', calc: 'count',
    name: 'جبس محارة', brands: ['جبسينا'],
    unit: 'طن', min: 2050, max: 2100, date: '19 ديسمبر 2026', src: 'بورصة البناء',
    desc: 'جبس المحارة الأساسي قبل الدهانات.' },
  { id: 'raw-sand', cat: 'raw', phase: 'التأسيس والمحارة', calc: 'count',
    name: 'رمل', brands: ['محاجر محلية'],
    unit: 'م³', min: 125, max: 125, date: '19 ديسمبر 2026', src: 'بورصة البناء',
    desc: 'سعر المتر المكعب للخلطات والمحارة.' },
  { id: 'raw-bricks', cat: 'raw', phase: 'التأسيس والمحارة', calc: 'count',
    name: 'طوب طفلي مثقب 24×11×6', brands: ['مصانع محلية'],
    unit: 'ألف طوبة', min: 3100, max: 3100, date: '19 ديسمبر 2026', src: 'بورصة البناء',
    desc: 'الطوب الطفلي الأشهر للمباني الداخلية.' }
];

const DISCLAIMER = 'الأسعار استرشادية من مصادر منشورة وليست نهائية: تختلف من محل لآخر ومن محافظة لأخرى، وتتغير حسب النوع والماركة ودرجة الفرز وحجم الكمية. راجع السعر مع المورد قبل الشراء.';

/* Version drift guard: the number the UI shows must match the build stamp in index.html.
   Silent when they agree, never throws, never blocks. */
(function () {
  function check() {
    try {
      var el = document.querySelector('script[src*="js/app.js"], script[src*="js/shell.js"], script[src*="js/main.js"]');
      if (!el) return;
      var m = /[?&]v=([0-9][0-9.]*)/.exec(el.getAttribute('src') || '');
      var shown = window.NILO_VERSION || window.NF_VERSION || (window.NiloData && window.NiloData.VERSION) || '';
      if (m && shown && m[1] !== String(shown)) {
        console.warn('[Nilowave] version drift: build ' + m[1] + ' but app version ' + shown + ' - bump js/data.js with the cache-busters');
      }
    } catch (e) {}
  }
  try {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', check);
    else check();
  } catch (e) {}
})();
