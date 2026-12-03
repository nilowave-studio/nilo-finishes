/* Nilo Finishes - part 3: verified contractors/suppliers directory + store deals sources.
   Every entry was checked against the company's official website on 2026-12-03.
   No ratings or claims are published without a verifiable source. */
'use strict';

const DIR_REVIEW = '2026-12-03';

const CONTRACTORS = [
  {
    name: 'هوم دايمنشن',
    kind: 'شركة تشطيبات تسليم مفتاح',
    areas: 'الشيخ زايد · التجمع الخامس',
    services: 'تشطيب فلل وشقق وبنتهاوس ومقرات إدارية تسليم مفتاح بإشراف هندسي يومي، مع ضمان مكتوب 3 سنوات على التنفيذ حسب موقعهم.',
    phones: ['01040455678'],
    web: 'https://www.home-dimension.com',
    src: 'home-dimension.com'
  },
  {
    name: 'إيجي آرت ديكو',
    kind: 'شركة تشطيبات وديكور',
    areas: 'القاهرة الجديدة والتجمع الخامس · الشيخ زايد · العاصمة الإدارية · زهراء المعادي · مدينتي · الشروق · العبور',
    services: 'تشطيب الشقق والفيلات والمقرات الإدارية والتجارية، تصنيع مطابخ ودريسنج روم، وتصميم داخلي.',
    phones: ['01500047279'],
    web: 'https://egartdeco.com',
    src: 'egartdeco.com'
  },
  {
    name: 'سيجما للتشطيبات والديكور',
    kind: 'شركة تشطيبات وأحجار',
    areas: 'القاهرة الجديدة',
    services: 'تشطيبات وديكورات داخلية وخارجية، وتوريد وتركيب الأحجار الطبيعية والصناعية (حجر هاشمي، أبيض أزازي، بازلت).',
    phones: ['01080230003', '01151714188'],
    web: 'https://segma-decor.com',
    src: 'segma-decor.com'
  },
  {
    name: 'Damage Restoration Group',
    kind: 'مقاول تشطيبات وترميم',
    areas: 'الإسكندرية وضواحيها',
    services: 'تشطيبات داخلية وديكورات منزلية وأعمال ترميم بخبرة محلية في الإسكندرية، مع معاينة مجانية.',
    phones: ['0354328761'],
    web: 'https://damagerestorationgroup.com',
    src: 'damagerestorationgroup.com'
  },
  {
    name: 'Pioneers Engineering',
    kind: 'شركة هندسة ومقاولات',
    areas: 'المنصورة (شارع عمر بنك مصر) · القاهرة (شارع جامعة الدول العربية)',
    services: 'تصميم معماري وإنشائي وتنفيذ من أول الأرض حتى تسليم المفتاح، مع معاينة مجانية من الموقع.',
    phones: [],
    web: 'https://pioneers-engineering.com',
    src: 'pioneers-engineering.com'
  }
];

const SUPPLIERS = [
  {
    name: 'علوان للسيراميك والبورسلين',
    what: 'سيراميك وبورسلين وأدوات صحية وخلاطات وسخانات، مع فروع ومتجر أونلاين.',
    contact: 'الخط الساخن: 19616',
    areas: 'الشيخ زايد (وصلة دهشور) · دمياط (طريق المنصورة)',
    web: 'https://elwan.eg',
    src: 'elwan.eg'
  },
  {
    name: 'سيراميكا كليوباترا',
    what: 'سيراميك وبورسلين وأدوات صحية من أكبر المصنعين في مصر، مع متجر أونلاين.',
    contact: 'الخط الساخن: 19119',
    areas: 'العاشر من رمضان (المصنع) · فروع ومتجر أونلاين لكل المحافظات',
    web: 'https://www.cleopatraceramics.com/ar/',
    src: 'cleopatraceramics.com'
  },
  {
    name: 'ليسيكو مصر',
    what: 'أدوات صحية وخزف صحي، مع دعم فني وخدمة عملاء على مدار الساعة.',
    contact: 'داخل مصر: 19883',
    areas: 'خورشيد - البحيرة (المقر) · شبكة موزعين في المحافظات',
    web: 'https://lecico.com/ar/support',
    src: 'lecico.com'
  },
  {
    name: 'دهانات جوتن مصر (المهندس جوتن)',
    what: 'دهانات داخلية وخارجية وديكورية، مع خدمة استشارة الألوان.',
    contact: '02 4880 9999',
    areas: 'التجمع الخامس (المقر الرئيسي) · شبكة موزعين',
    web: 'https://www.jotun.com/eg-ar/decorative/',
    src: 'jotun.com'
  },
  {
    name: 'دهانات سكيب SCIB',
    what: 'دهانات داخلية وخارجية وتشطيبات خشب ومعدن بأكثر من 2200 لون.',
    contact: '16815 (من 10 ص إلى 7 م)',
    areas: 'شبكة موزعين معتمدين في المحافظات',
    web: 'https://www.scibpaints.com/ar/',
    src: 'scibpaints.com'
  }
];

const DEALS = [
  {
    store: 'علوان للسيراميك والبورسلين',
    title: 'عروض ديسمبر',
    desc: 'خصومات شهرية على أقسام السيراميك والبورسلين والأدوات الصحية والسخانات، منشورة بأسعار قبل وبعد الخصم على الموقع الرسمي.',
    url: 'https://elwan.eg/',
    src: 'elwan.eg'
  },
  {
    store: 'أحمد السلاب',
    title: 'صفحة العروض والخصومات',
    desc: 'صفحة ثابتة للعروض على الخلاطات والبورسلين ومستلزمات الحمام والمطبخ بخصومات تتجاوز 30% على أصناف كثيرة.',
    url: 'https://www.ahmedelsallab.com/ar/offers-and-discounts.html',
    src: 'ahmedelsallab.com'
  },
  {
    store: 'متجر سيراميكا كليوباترا',
    title: 'شحن قياسي مجاني للطلبات الأونلاين',
    desc: 'التوصيل القياسي مجاني للطلبات من المتجر الرسمي، مع اختيار المحافظة لمعرفة الأصناف المتاحة للشحن في منطقتك.',
    url: 'https://www.cleopatraceramics.store/',
    src: 'cleopatraceramics.store'
  }
];
