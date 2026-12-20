/* Nilo Finishes shell: offline registration, install prompt, in-app updates, motion layer.
   Mirrors the Nilo Freelance v6 shell behavior, Arabic-only. */
(function () {
  'use strict';

  var VERSION = '1.25.36';

  /* What's new: per-version Arabic changelog shown in the Updates card. */
  var UPDATES_LOG = [
    { v: '1.25.36', d: '2026-12-20', items: ['الأقسام اللي آخر مراجعة ليها أقدم من ٩٠ يوم رجعت في جدول تاني «أسعار محتاجة تحديث» بتاريخها، بدل ما تختفي — ومش داخلة في المؤشر العام'] },
    { v: '1.25.35', d: '2026-12-20', items: ['جدول المؤشر بقى يعلّم القسم اللي عدّى عليه أكتر من ٣٠ يوم «لم تُراجع» وميدخلش في المؤشر العام، والأقدم من ٩٠ يوم اتشال من الجدول'] },
    { v: '1.25.34', d: '2026-12-20', items: ['صفحة المؤشر بقت تقول بصراحة إنها نقطة بداية سلسلة أسبوعية مش قراءة سوق، وكل مراجعة بتضيف نقطة'] },
    { v: '1.25.33', d: '2026-12-20', items: ['مؤشر الأسعار بقى محسوب من بنود المكتبة نفسها: منتصف كل بند مقابل منتصفه يوم خط الأساس، متوسطًا داخل كل فئة ثم بين الفئات، بدل رقم مكتوب بالإيد. وخط الأساس بقى ١٩ ديسمبر ٢٠٢٦، أول مراجعة بأسعار متحققة لكل بند'] },
    { v: '1.25.32', d: '2026-12-19', items: ['شريط التنقل السفلي معتم 100% (كان لون السمة 94% والباقي شفاف)'] },
    { v: '1.25.31', d: '2026-12-19', items: ['شريط التنقل السفلي بقى معتم بالكامل وحد ذهبي رفيع فوقه، فمابقاش نص الصفحة يبان من وراه'] },
    { v: '1.25.30', d: '2026-12-19', items: ['شريط «ثبّت Nilo Finishes» بقى جزء من الصفحة فوق المحتوى بدل ما يكون عايم فوقه ويغطي البنود والقائمة الجانبية'] },
    { v: '1.25.29', d: '2026-12-19', items: ['الواجهة الإنجليزية بقت تغطي كل صفحات الأدوات كمان: النصوص اللي كانت بتفضل عربي جوه الـ78 أداة اتترجمت'] },
    { v: '1.25.28', d: '2026-12-19', items: ['إدارة الموقع تفتح مباشرة بعد التحديث (كانت صفحة فاضية بخطأ جافاسكربت)', 'قالب 100م²: 60 شيكارة أسمنت = 3 طن بدل ما كانت بتتحسب 60 طن - الميزانية نزلت من 315-472 ألف لـ153-243 ألف، والمشاريع المحفوظة القديمة اتصلحت', 'كل حاسبة بترفض المدخل الفاضي أو السالب أو النص وتوري رسالة تحت الحقل بدل نتيجة صفر', 'حاسبة الكهرباء بقت تحسب النقاط حسب مساحة الشقة (100م² = 70-90 نقطة) مش عدد الغرف بس', 'قائمة المشتريات بقت مجمعة حسب مرحلة التنفيذ زي النسخة المطبوعة', 'يمكنك تعديل الكمية والمصنعية لأي بند داخل المشروع، وتعديل اسم المشروع بعد إنشائه', 'التواريخ بقت بتوقيت الجهاز مش UTC (كانت بتسجل يوم فات من 12 لـ2 صباحًا)', 'رابط العميل مابقاش يغيّر أرقام اسم المشروع', 'زر الرجوع في الصفحات الفرعية بقى بيقول اسم الصفحة اللي هيفتحها', 'مربعات الاختيار في قائمة المشتريات رجعت صغيرة، والقائمة الجانبية بقت بتتحرك لوحدها في الشاشات القصيرة', 'شريط التثبيت وشريط التنقل السفلي مابقوش يغطوا المحتوى', 'الواجهة الإنجليزية بقت تترجم المكتبة والخامات والمشاريع والحاسبات كمان، مش التنقل بس'] },
    { v: '1.25.27', d: '2026-12-19', items: ['مراجعة أسعار الأسبوع (١٩ ديسمبر ٢٠٢٦): تصحيح مدى الأسمنت لأربع ماركات ٢٨٥٠–٤٠٣٠ ← ٣٨٥٠–٤٠٣٠؛ الجبس ٢١٠٠ ← ٢٠٥٠–٢١٠٠؛ بقية البنود المراجعة ثابتة'] },
    { v: '1.25.26', d: '2026-12-14', items: ['مراجعة أسعار الأسبوع (١٤ ديسمبر): مفيش تغيير في الأسعار — الأسمنت والسيراميك والدهانات والرمل والطوب والجبس زي الأسبوع اللي فات، وتواريخ المراجعة اتحدثت'] },
    { v: '1.25.25', d: '2026-12-09', items: ['فتح بند من لينك فيه مسافة بقى يشتغل (كان بيرجّع للمكتبة)، والبحث عن البنود بقى بيتجاهل المسافات وحالة الحروف'] },
    { v: '1.25.24', d: '2026-12-07', items: ['مؤشر الأسعار صار يوضح أنه نسبي (بداية التتبع = 100) مع تاريخ آخر مراجعة', 'بانر التثبيت في الرئيسية يظهر بعد تمرير صف الأرقام بدل ما يغطيه'] },
    { v: '1.25.23', d: '2026-12-07', items: ['مراجعة أسعار الأسبوع: ارتفع الأسمنت (حلوان 4030 والعسكري 3850 ج للطن) وباقي الأسعار ثابتة، ومؤشر الأسعار صار 100.1'] },
    { v: '1.25.17', d: '2026-12-05', items: ['لون تحديد النص بقى ذهبي بهوية نيلو بدل الأزرق الافتراضي في كل التطبيقات'] },
    { v: '1.25.16', d: '2026-12-05', items: ['صفحة مشاريعي: زر «مشروع جديد» بيفتح خانة اسم داخل الصفحة بدل نافذة المتصفح (كانت مش بتفتح على الآيفون المثبّت)، وصف أزرار صفحة المشروع بيلفّ على سطرين بدل ما يخرج بره الشاشة'] },
    { v: '1.25.15', d: '2026-12-05', items: ['«أضف إلى المشروع»: كتابة اسم المشروع الجديد بقت داخل الصفحة بدل نافذة المتصفح، فالإضافة بتشتغل على الآيفون والموبايل'] },
    { v: '1.25.14', d: '2026-12-05', items: ['صفحة جديدة «كيفية الاستخدام» في تبويب المزيد: فيديو قصير بلا صوت وأربع خطوات'] },
    { v: '1.25.13', d: '2026-12-05', items: ['الهوية البصرية مطابقة لموقع نيلو الآن: الخط العربي Noto Sans Arabic واللاتيني Inter وCormorant Garamond للعناوين، وألوان اللوحات والنصوص والحدود الذهبية بنفس قيم الموقع بالضبط'] },
    { v: '1.25.11', d: '2026-12-04', items: ['سطر واضح في صفحة عن التطبيق: كل ما تحفظه يبقى على جهازك، وزر «احذف بياناتي» يمسح كل ما حفظته في التطبيق'] },
    { v: '1.25.9', d: '2026-12-04', items: ['شاشة تحميل جديدة: أسطوانة دهان ترسم خطّ الذهب تحت اسم التطبيق وهو يفتح'] },
    { v: '1.25.8', d: '2026-12-04', items: ['ضربات فرشاة طلاء مبلل تتبع إصبعك أو المؤشر بألوان الذهب والكحلي وألوان خامات التشطيب، ثم تجف وتتلاشى وحدها'] },
    { v: '1.25.5', d: '2026-12-04', items: ['تذييل جديد في نهاية الصفحات: موجة النيل والشمس بهوية نيلو للتشطيبات'] },
    { v: '1.25.3', d: '2026-12-03', items: ['إصلاح اختفاء الشعارات: إزالة حركات الشفافية والضبابية'] },
    { v: '1.25.2', d: '2026-12-03', items: ['شعار الشريط العلوي: بيت صغير مع الموجة الذهبية'] },
    { v: '1.25.1', d: '2026-12-03', items: ['شعار جديد في الرئيسية: بيت ذهبي متحرك مع شريط قياس بدل الشمس'] },
    { v: '1.25.0', d: '2026-12-03', items: ['إضافة Nilo Cars إلى روابط تطبيقات نيلو بأيقونة خاصة'] },
    { v: '1.24.0', d: '2026-12-03', items: ['مقايسة سريعة: أسئلة بسيطة خطوة بخطوة (المساحة، المستوى، التكسير، السباكة، الكهرباء، الأرضيات، الدهانات، الجبس، المطبخ، الحمامات) وتقدير مبدئي من/إلى، مع أسعار قابلة للتعديل تبقى على جهازك.', 'احفظ المقايسة كمشروع أو PDF أو واتساب.', 'المشروع النشط: أضف نتيجة أي حاسبة أو المقايسة السريعة للمشروع فيظهر مجموعها في المشروع وعرض السعر.'] },
    { v: '1.23.1', d: '2026-12-03', items: ['تذييل القائمة الجانبية بتصميم جديد: روابط تطبيقات نيلو كبطاقات واضحة بأيقونات، وسطر الهوية أجمل.'] },
    { v: '1.23.0', d: '2026-12-03', items: ['بواقي الخامات: سجّل الخامات المتبقية من كل مشروع بقيمتها وتقدير بيعها', 'سجل أوامر التغيير: كل تعديل على النطاق بأثره على التكلفة وحالة موافقة العميل وملخص واتساب جاهز', 'سجل ألوان الشقة: ماركة وكود لون كل غرفة للإصلاحات المستقبلية', 'منحنى أسعار الخامات: تطور سعر أي خامة من سجلك الميداني على خط زمني'] },
    { v: '1.22.5', d: '2026-12-03', items: ['أيقونات حقيقية ليوتيوب وإنستجرام وتيك توك ومتاجر Gumroad وPayhip وKo-fi في صفحة عن التطبيق'] },
    { v: '1.22.4', d: '2026-12-03', items: ['شارة «قيد التطوير» مثل باقي تطبيقات نيلو', 'روابط Nilowave الرسمية فقط في صفحة عن التطبيق: يوتيوب وإنستجرام وتيك توك ومتاجر Gumroad وPayhip وKo-fi'] },
    { v: '1.22.3', d: '2026-12-03', items: ['إصلاح: هوية مستقلة للتطبيق حتى يعمل جنبًا إلى جنب مع باقي تطبيقات نيلو دون تعارض'] },
    { v: '1.22.2', d: '2026-12-03', items: ['رابط إلى تطبيق الدورات المجانية Nilo Courses في القائمة وصفحة عن التطبيق', 'اسم التطبيق على الشاشة الرئيسية: Nilo Finishes'] },
    { v: '1.22.0', d: '2026-12-03', items: ['حاسبة الألوميتال: مساحة الشبابيك والأبواب والزجاج وطول القطاعات والتكلفة التقريبية.', 'سجل ملاحظات الموردين: دوّن السعر والتأخير والجودة لكل مورد.', 'تذكيرات الصيانة بعد التسليم: فحوصات بعد 3 و6 و12 شهرًا مع قوائم الفحص ورسالة للعميل.', 'مقارنة شقتين: الأرخص فعلًا بعد التشطيب.', 'أخطاء التشطيب الشائعة وكيف تتجنبها.'] },
    { v: '1.21.0', d: '2026-12-03', items: ['معاينة شقة جديدة: سجّل القياسات والملاحظات وحوّلها لمشروع بضغطة.', 'يومية الموقع في رابط العميل: آخر 14 يومية تظهر في صفحة المشاركة.', 'أسئلة التفاوض مع المقاول: 13 سؤالًا بالإجابة المثلى قبل التوقيع.', 'حاسبة ورق الحائط: الرولات بالأطوال والارتفاع وتكرار النقشة.', 'حاسبة HDF وباركيه: الألواح والكراتين والوزرة.', 'مبدل التطبيقات: رابط Nilo Freelance أسفل القائمة.'] },
    { v: '1.20.0', d: '2026-12-03', items: ['جدول توريدات الموقع: مواعيد وصول الخامات لكل مرحلة مع تذكير قبلها بيوم.', 'حاسبة الجبس بورد: الألواح والشاسيه من المساحة بالهالك - استرشادي.', 'تقرير العميل الأسبوعي: ملخص من يومية الموقع جاهز للإرسال واتساب.', 'حاسبة عزل الحمامات: كمية العزل الأسمنتي بالمساحة والطبقات - استرشادي.', 'تقدير نقل الخامات: بالحمولة والمسافة والدور - استرشادي.'] },
    { v: '1.19.0', d: '2026-12-03', items: ['أثاث على المخطط: أداة أثاث في مصمم المخطط بعشر قطع بمقاسات قياسية قابلة للسحب.', 'إضافة خامة بالكود: كل خامة لها كود مختصر تضيفها به مباشرة لأي مشروع.', 'تنبيه ارتفاع أسعار خامات المشروع: حدّك المئوي مقابل لقطتك المعتمدة.', 'قائمة استلام الشقة من المطور: 13 نقطة فحص قبل التوقيع.', 'لوحتا ستايل جديدتان: لوفت صناعي وبوهو دافئ.'] },
    { v: '1.18.0', d: '2026-12-03', items: ['مشاركة المشروع مع العميل: رابط قراءة فقط بملخص المشروع وبنوده وتقدم مراحله مع رمز مربع وزر واتساب.', 'تصدير مشروع واحد JSON واستيراده من صفحة النسخ الاحتياطي.', 'تقرير نهاية المشروع يشمل الآن صور التوثيق قبل وبعد.', 'لوحة أرباح المشاريع: التكلفة والقيمة والربح المتوقع لكل مشروع مع هامش كل بند.', 'صفحة المقاول: هويتك وأعمالك وتقييمات عملائك في صفحة واحدة.'] },
    { v: '1.17.1', d: '2026-12-03', items: ['إصلاح: شريط التثبيت لم يعد يغطي أزرار الصفحة - يفسح لها مساحة أسفل المحتوى ويظل قابلًا للإغلاق.'] },
    { v: '1.17.0', d: '2026-12-03', items: ['قائمة المشتريات تتبع المشترى: علّم كل بند اشتريته مع عداد تقدم.', 'مقارنة عرضين بندًا ببند: نفس البند من مقاولين ومن الأرخص في كل بند وفي الإجمالي.', 'سعر المورد مقابل نطاق المكتبة: داخل النطاق أو أعلى أو أقل بنسبة مئوية في مقارنة الموردين.', 'مقارنة مستويات التشطيب: سوبر لوكس ولوكس للمتر جنبًا إلى جنب لمدينتك مع فرق التكلفة.', 'مقارنة الأسعار بين المدن: أسعارك المسجلة مجمعة بمدينة كل مورد.'] },
    { v: '1.16.0', d: '2026-12-03', items: ['حاسبة الدهانات والسيراميك: كميات بالهالك وعدد العبوات والكراتين - استرشادي.', 'حاسبة الأحمال الكهربائية: إجمالي واط الأجهزة وقاطع ومقطع سلك مقترحان - استرشادي.', 'تقدير مدة التشطيب: مدة كل مرحلة تقريبًا حسب مساحة الوحدة وحجم الطاقم.', '«هل نسيت شيئًا؟»: أكثر البنود نسيانًا في كل مرحلة وتُحفظ علاماتك على جهازك.', 'حاسبة التقسيط تدعم الفائدة السنوية (Flat) بالفعل من الإصدار السابق.'] },
    { v: '1.15.0', d: '2026-12-03', items: ['جدول جانت: مراحل مشروعك على خط زمني بتاريخ بداية وتسليم متوقع من مدد المراحل.', 'تذكير الدفعات المستحقة: كل دفعات مشاريعك مرتبة بالأقرب مع تنبيه للمتأخر وزر تذكير واتساب.', 'دفتر يومية الموقع: سجّل إنجاز كل يوم ونسبة التقدم والملاحظات.', 'مصاريف الموقع وعهدة العمال: مصاريف يومية وعهدة كل عامل وما صرفه منها.', 'تتبع عيوب الموقع: كل عيب بصورة ومرحلة وحالة حتى إصلاحه.'] },
    { v: '1.14.0', d: '2026-12-03', items: ['واجهة إنجليزية: بدّل اللغة من حول ← اللغة - تترجم التنقل وقائمة الأدوات والرئيسية والأزرار الشائعة مع اتجاه يسار، ويبقى المحتوى التفصيلي بالعربية.', 'وضع فاتح وداكن: موجود من حول ← المظهر مع ست سمات، والداكن بهوية نايلو ويف هو الافتراضي.'] },
    { v: '1.13.0', d: '2026-12-03', items: ['التسليم والضمانات: سجّل تسليم كل مشروع وتابع ضمان الصنعة لكل مرحلة بعدّاد يوضح الساري والمنتهي، مع سجل صيانة للمشروع.', 'تقييم العميل: وثّق تقييم عميلك بالنجوم وكلمته بعد التسليم.', 'تقرير نهاية المشروع PDF: يجمع القيمة والدفعات والضمانات وتقييم العميل بترويسة شركتك.'] },
    { v: '1.12.0', d: '2026-12-03', items: ['حاسبة الخرسانة والمباني: شكاير الأسمنت وأمتار الرمل والسن وكيلوات الحديد وعدد الطوب من الأبعاد بنسب استرشادية.', 'مولّد جدول الكميات BOQ: جدول بنود كامل مجمع بالمراحل من مشروعك - تصدير Excel أو طباعة PDF للمناقصات.', 'حاسبة العملات: سعر الخامة المستوردة بالجنيه بعد الجمارك والشحن، بأسعار صرف تحدّثها بنفسك.'] },
    { v: '1.11.1', d: '2026-12-03', items: ['إصلاح: فتح مقارنة الأسعار أو التصدير قبل زيارة سجل الأسعار كان يظهر صفحة فارغة.'] },
    { v: '1.11.0', d: '2026-12-03', items: ['موردون وتقييماتهم: دليلك الشخصي للمخازن بهواتفهم وتقييمك بالنجوم بعد كل تعامل.', 'مقارنة أسعار الموردين: نفس الخامة عند كل مورد مرتبة من الأرخص، مع تنبيه عند ارتفاع أو انخفاض السعر.', 'تصدير Excel: عرض سعر أي مشروع وسجل الأسعار وقائمة مورديك ملفات Excel حقيقية.'] },
    { v: '1.10.0', d: '2026-12-03', items: ['المساعد الذكي: اسأل بالعربية عن أي خامة أو أداة فيجيب من بيانات جهازك ويوصّلك لصفحتها.', 'مولّد العقود: عقد مقاولة جاهز للطباعة ببيانات شركتك ومراحل مشروعك ودفعاته وضمانه.', 'قارن عروض المقاولين: سجّل العروض المستلمة بسعر المتر وقارنها بالنطاق المنشور لكل مدينة.', 'سجل الأسعار الميداني: وثّق سعر أي خامة بصورة من المخزن وتاريخها، مع تذكير بالمراجعة الأسبوعية.', 'النسخ الاحتياطي: صدّر كل بياناتك ملفًا واحدًا واسترجعه على أي جهاز.', 'مؤشر الاتصال: يظهر عند انقطاع الإنترنت - والتطبيق كاملًا يعمل بدونه.'] },
    { v: '1.9.0', d: '2026-12-03', items: ['حاسبة الكهرباء: عدد النقاط العادية والثقيلة والقواطع وأمبير القاطع الرئيسي وأطوال الأسلاك، مع مصنعيتها بأسعار المكتبة.', 'حاسبة السباكة: نقاط التغذية والصرف وأطوال المواسير ومساحة العزل.', 'حاسبة التكييف: الحمولة الحرارية بالـ BTU مع معاملات الطابق الأخير والواجهة والمطبخ، والقدرة المقترحة بالحصان واستهلاكها الشهري.', 'حاسبة الإضاءة: اللومن المطلوب لكل نوع غرفة وعدد السبوتات وتكلفتها.', 'القياس بالكاميرا: صوّر وحدّد مرجعًا تعرف مقاسه (باب أو بلاطة أو ورقة) ثم قِس أي بعد على الصورة.', 'شكل تركيب الأرضيات: توزيع البلاط كاملًا ومقصوصًا لأربعة أشكال تركيب مع نسبة الهادر لكل شكل.', 'لوحات ألوان (مود بورد): أربع لوحات جاهزة بأكواد جوتن الحقيقية تُنسخ وتُشارك.', 'تكلفة المتر بالمحافظة: إجمالي التشطيب على المفتاح لمساحتك في كل مدينة، مع توزيع استرشادي على المراحل.'] },
    { v: '1.8.0', d: '2026-12-03', items: ['إدارة الموقع لكل مشروع: مراحل تنفيذ بترتيب التشطيب المعتاد مع نسبة إنجاز، ودفعات مربوطة بها.', 'تذكير العميل بالدفعة برسالة واتساب جاهزة على هاتفه المسجل.', 'قوالب وحدات: قالبان جاهزان لشقتي 100م و150م، واحفظ أي مشروع كقالب للوحدات المشابهة.', 'مشاريعي الآن لوحة متابعة: حالة كل مشروع (نشط/مكتمل/مؤرشف)، اسم العميل، وإجماليات عبر كل المشاريع.', 'صور قبل وبعد وأثناء العمل مصغرة ومحفوظة على جهازك، مع ملاحظات الموقع بتواريخها.', 'حضور العمال باليوم وأجورهم: سجّل الحضور والصرف واعرف المستحق لكل عامل، وانسخ كشف واتساب.', 'مصمم المخطط 2D: تراجع وإعادة متعددة المستويات (حتى 50 خطوة) بأزرار أعلى الرسم واختصاري Ctrl+Z وCtrl+Y.'] },
    { v: '1.7.0', d: '2026-12-03', items: ['مقارنة الباقات: نفس مشروعك بثلاث باقات - اقتصادي ومتوسط وفاخر - مرحلة بمرحلة من أسعار مكتبتك.', 'فواتير بهوية شركتك مع ض.ق.م (نسبتك من إعدادات وضع المقاول) تصدر من سجل المستندات.', 'رابط اعتماد للعميل: يفتح عرض السعر ويعتمده برسالة واتساب جاهزة لك.', 'توقيع العميل بالإصبع على المستند، يُحفظ ويُطبع على الفاتورة.', 'قائمة مشتريات لكل مشروع مجمعة حسب قسم المورد، تُطبع أو تُنسخ واتساب.', 'سجّل التكلفة الفعلية لأي بند وشاهد الفرق عن التقديري لحظيًا.', 'تقرير الربح المتوقع لكل مستند في وضع المقاول.'] },
    { v: '1.6.0', d: '2026-12-03', items: ['مصمم المخطط 2D: ارسم مخطط شقتك على شبكة مترية - غرف بأبعادها ومساحاتها، جدران بأطوالها، قياس بين أي نقطتين، قلم حر وملاحظات نصية.', 'الكميات التلقائية من الرسم: أرضيات ودهان حوائط وأسقف ومحيط الوزرة، مع نسبة الهالك التي تحددها.', 'عرض 3D مبسط يحوّل غرف المخطط إلى مجسم بارتفاع الحوائط.', 'تصدير المخطط PNG أو PDF أو ملف DXF يفتح في برامج الرسم الهندسي.', 'شارك المخطط برمز QR أو رابط - المخطط كله داخل الرابط ولا يُرفع شيء.', 'حدّد أي عنصر وحرّكه أو احذفه مع تراجع، واحفظ أكثر من مخطط على جهازك.'] },
    { v: '1.5.2', d: '2026-12-03', items: ['إصلاح: زر «حدّث الآن» لا يظهر إلا عند توفر تحديث فعلًا.'] },
    { v: '1.5.1', d: '2026-12-03', items: ['قسم التحديثات أصبح أوضح: حالة التحقق والنتيجة تظهران داخل البطاقة مباشرة.', 'شارة ذهبية على تبويب "المزيد" عند توفر تحديث جديد.', 'قائمة "ما الجديد" بأهم مزايا كل إصدار وتاريخه.', 'زر "حدّث الآن" يجلب أحدث نسخة فورًا ويبقي بياناتك كما هي.', 'إصلاح انقطاع بطاقة التحديثات خلف شريط التبويبات السفلي.'] },
    { v: '1.5.0', d: '2026-12-03', items: ['ترتيب شبكة الأقسام وتوسيط زر الرئيسية في الشريط السفلي.'] },
    { v: '1.4.0', d: '2026-12-03', items: ['كل ما كان "قريبًا" أصبح يعمل: المفضلة، وروابط المشاركة، وتنبيهات الأسعار، وملخص الأسعار، ومسرد المصطلحات والنصائح، وتقييماتك الخاصة، وتلوين صورة الغرفة، ووضع المقاول الكامل.', 'أقسام قابلة للطي وقسم جديد لروابطنا وتطبيقاتنا.'] },
    { v: '1.3.1', d: '2026-12-03', items: ['تحسين التخزين المؤقت وفتح الروابط المشاركة.'] },
    { v: '1.3.0', d: '2026-12-03', items: ['طبقة حركة أغنى: شمس متحركة وأمواج متدفقة وانتقالات متتابعة بين الصفحات.', 'دليل مقاولين موثق وعروض محلات بدل صفحات "قريبًا".'] },
    { v: '1.2.0', d: '2026-12-03', items: ['شريط علوي وبحث عام في كل المحتوى وصفحة "المزيد".', 'شاشة رئيسية بأسلوب نايلو ويف.'] }
  ];

  function reducedMotion() {
    try { return window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; }
  }

  /* ---------- service worker: offline + updates ---------- */
  var refreshing = false;

  function showUpdateBanner() {
    document.body.classList.add('has-update');
    setUpd('available');
    if (document.getElementById('upd-banner')) return;
    var b = document.createElement('div');
    b.id = 'upd-banner'; b.className = 'upd-banner';
    b.innerHTML = '<span>يتوفر تحديث جديد للتطبيق.</span><button type="button" class="btn primary small" id="upd-go">حدّث الآن</button>';
    document.body.appendChild(b);
    document.getElementById('upd-go').addEventListener('click', applyUpdate);
  }

  /* Inline status in the Updates card: checking / latest / available / updating / error. */
  function setUpd(state, note) {
    var st = document.getElementById('upd-status');
    if (!st) return;
    var chk = document.getElementById('nf-check-updates'), now = document.getElementById('nf-update-now');
    if (chk) chk.disabled = (state === 'checking' || state === 'updating');
    if (now) now.hidden = (state !== 'available');
    st.hidden = false;
    if (state === 'checking') { st.className = 'upd-status info'; st.innerHTML = '<span class="upd-spin"></span><span>جارٍ التحقق من التحديثات…</span>'; }
    else if (state === 'latest') { st.className = 'upd-status ok'; st.innerHTML = '<span class="upd-mark">✓</span><span>أنت على أحدث إصدار</span>'; }
    else if (state === 'available') { st.className = 'upd-status info'; st.innerHTML = '<span class="upd-dot"></span><span>يتوفر تحديث جديد</span>'; }
    else if (state === 'updating') { st.className = 'upd-status info'; st.innerHTML = '<span class="upd-spin"></span><span>جارٍ تنزيل التحديث وتثبيته…</span><span class="upd-bar"><i></i></span>'; }
    else { st.className = 'upd-status err'; st.innerHTML = '<span class="upd-mark">!</span><span>' + (note || 'تعذّر التحقق الآن. تحقق من الاتصال وحاول مرة أخرى.') + '</span>'; }
  }

  function checkUpdates() {
    if (!('serviceWorker' in navigator) || location.protocol.indexOf('http') !== 0) { setUpd('latest'); return; }
    setUpd('checking');
    navigator.serviceWorker.getRegistration().then(function (reg) {
      if (!reg) { setUpd('latest'); return; }
      var had = !!reg.waiting;
      reg.update().then(function () {
        setTimeout(function () {
          if (reg.waiting || had) showUpdateBanner(); else setUpd('latest');
        }, 1500);
      }).catch(function () { setUpd('error'); });
    }).catch(function () { setUpd('error'); });
  }

  /* Force the newest service worker + cache now. User data (IndexedDB/localStorage) is never touched. */
  function applyUpdate() {
    setUpd('updating');
    if (!('serviceWorker' in navigator)) { location.reload(); return; }
    navigator.serviceWorker.getRegistration().then(function (reg) {
      if (reg && reg.waiting) { refreshing = true; reg.waiting.postMessage('SKIP_WAITING'); setTimeout(function () { location.reload(); }, 6000); }
      else if (reg) {
        reg.update().then(function () {
          setTimeout(function () {
            if (reg.waiting) { refreshing = true; reg.waiting.postMessage('SKIP_WAITING'); setTimeout(function () { location.reload(); }, 6000); }
            else location.reload();
          }, 1500);
        }).catch(function () { location.reload(); });
      } else location.reload();
    }).catch(function () { location.reload(); });
  }

  function watchReg(reg) {
    if (!reg) return;
    if (reg.waiting) showUpdateBanner();
    reg.addEventListener('updatefound', function () {
      var w = reg.installing; if (!w) return;
      w.addEventListener('statechange', function () {
        if (w.state === 'installed' && navigator.serviceWorker.controller) showUpdateBanner();
      });
    });
  }

  function initSW() {
    if (!('serviceWorker' in navigator) || location.protocol.indexOf('http') !== 0) return;
    navigator.serviceWorker.register('sw.js').then(function (reg) {
      watchReg(reg);
      reg.update().catch(function () {});
    }).catch(function () {});
    navigator.serviceWorker.addEventListener('controllerchange', function () { if (refreshing) location.reload(); });
    setInterval(function () {
      navigator.serviceWorker.getRegistration().then(function (reg) { if (reg) reg.update().catch(function () {}); }).catch(function () {});
    }, 30 * 60 * 1000);
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) navigator.serviceWorker.getRegistration().then(function (reg) { if (reg) reg.update().catch(function () {}); }).catch(function () {});
    });
  }

  /* ---------- install prompt ---------- */
  var DISMISS_KEY = 'nf-install-dismissed', INSTALLED_KEY = 'nf-installed';
  var deferred = null;

  function isInstalled() {
    try {
      if (window.matchMedia && matchMedia('(display-mode: standalone)').matches) return true;
      if (window.navigator.standalone === true) return true;
      if (localStorage.getItem(INSTALLED_KEY) === '1') return true;
    } catch (e) {}
    return false;
  }
  function isDismissed() { try { return localStorage.getItem(DISMISS_KEY) === '1'; } catch (e) { return false; } }
  function isIOS() {
    var ua = navigator.userAgent || '';
    return /iPad|iPhone|iPod/.test(ua) || (ua.indexOf('Macintosh') > 0 && 'ontouchend' in document);
  }

  function hideInstallBanner() { var b = document.getElementById('install-banner'); if (b) b.remove(); document.body.classList.remove('ib-on'); }

  /* Home screen: hold the banner back until the user scrolls past the stats row (.nh-stats), then keep it until dismissed or installed. */
  var statsPassed = false;
  function releaseBanner(b) { statsPassed = true; b.classList.remove('ib-wait'); document.body.classList.add('ib-on'); }
  function gateBanner(b) {
    var row = document.querySelector('.nh-stats');
    if (statsPassed || !row || !('IntersectionObserver' in window)) { releaseBanner(b); return; }
    b.classList.add('ib-wait');
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting && e.boundingClientRect.top < 0) { io.disconnect(); releaseBanner(b); }
      });
    });
    io.observe(row);
    window.addEventListener('hashchange', function onHash() {
      if (!document.getElementById('install-banner')) { window.removeEventListener('hashchange', onHash); io.disconnect(); return; }
      if (!document.querySelector('.nh-stats')) { window.removeEventListener('hashchange', onHash); io.disconnect(); releaseBanner(b); }
    });
  }

  function showInstallBanner() {
    if (isInstalled() || isDismissed()) return false;
    if (document.getElementById('install-banner')) return true;
    var b = document.createElement('div');
    b.id = 'install-banner'; b.className = 'install-banner'; b.setAttribute('role', 'dialog');
    b.innerHTML =
      '<div class="ib-text"><b>ثبّت Nilo Finishes</b><small>مجانًا، يعمل دون اتصال، ولا يحتاج حسابًا.</small></div>' +
      '<button type="button" class="btn primary small" id="ib-now">تثبيت</button>' +
      '<button type="button" class="ib-x" id="ib-x" aria-label="إغلاق">×</button>';
    /* In-flow at the top of the page: a fixed banner sat over the content and over the
       sidebar on short windows, whatever the bottom reserve was. */
    b.className = 'install-banner ib-inline';
    var host = document.querySelector('.content') || document.body;
    host.insertBefore(b, host.firstChild);
    document.body.classList.remove('ib-on');
    document.getElementById('ib-x').addEventListener('click', function () {
      try { localStorage.setItem(DISMISS_KEY, '1'); } catch (e) {}
      hideInstallBanner();
    });
    document.getElementById('ib-now').addEventListener('click', function () {
      if (deferred) {
        var d = deferred; deferred = null;
        d.prompt();
        if (d.userChoice && d.userChoice.then) d.userChoice.then(function (r) { if (r && r.outcome === 'accepted') hideInstallBanner(); });
        return;
      }
      showHowTo();
    });
    return true;
  }

  function showHowTo() {
    hideInstallBanner();
    var steps = isIOS()
      ? ['افتح قائمة المشاركة في سفاري (زر المربع والسهم).', 'اختر «إضافة إلى الشاشة الرئيسية».', 'اضغط «إضافة».']
      : ['افتح قائمة المتصفح (النقاط الثلاث).', 'اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».', 'اضغط «تثبيت».'];
    var ov = document.createElement('div');
    ov.id = 'ib-howto';
    ov.style.cssText = 'position:fixed;inset:0;z-index:70;background:rgba(4,8,16,.7);display:flex;align-items:center;justify-content:center;padding:18px';
    ov.innerHTML = '<div class="card" style="max-width:420px;width:100%">' +
      '<div class="card-h"><h3>طريقة التثبيت</h3></div>' +
      '<ol class="ib-steps">' + steps.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ol>' +
      '<div style="margin-top:14px;text-align:left"><button type="button" class="btn primary small" id="ib-ok">فهمت</button></div></div>';
    document.body.appendChild(ov);
    function close() { ov.remove(); }
    document.getElementById('ib-ok').addEventListener('click', close);
    ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
  }

  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; showInstallBanner(); });
  window.addEventListener('appinstalled', function () {
    deferred = null;
    try { localStorage.setItem(INSTALLED_KEY, '1'); } catch (e) {}
    hideInstallBanner();
  });

  /* ---------- motion: count-up stats + bar fill (skipped under reduced motion) ---------- */
  function animateStats() {
    if (reducedMotion()) return;
    document.querySelectorAll('.content .stat b').forEach(function (el) {
      if (el.dataset.anim) return; el.dataset.anim = '1';
      var text = el.textContent, finals = [], orig = [];
      if (/\d{4}-\d{1,2}-\d{1,2}/.test(text)) { el.dataset.anim = '1'; return; } /* dates are not counters */
      if (/[A-Za-z\u0600-\u06FF]/.test(text)) return; /* names, codes and Arabic-month dates are not counters */
      text.replace(/[\d,]+(\.\d+)?/g, function (m) { orig.push(m); finals.push(parseFloat(m.replace(/,/g, ''))); });
      if (!finals.length) return;
      var start = null, dur = 850;
      function fmtv(v, o) { var d = (o.split('.')[1] || '').length; return v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }); }
      function frame(ts) {
        if (!start) start = ts;
        var k = Math.min(1, (ts - start) / dur), e = 1 - Math.pow(1 - k, 3), i = 0;
        el.textContent = text.replace(/[\d,]+(\.\d+)?/g, function () { var v = finals[i] * e; return fmtv(v, orig[i++]); });
        if (k < 1) requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    });
    document.querySelectorAll('.content .bar i').forEach(function (el) {
      if (el.dataset.anim) return; el.dataset.anim = '1';
      var w = el.style.width || '0%';
      el.style.transition = 'none'; el.style.width = '0';
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          el.style.transition = 'width .9s cubic-bezier(.2,.7,.2,1)';
          el.style.width = w;
        });
      });
    });
  }

  /* Run motion after every render: observe #app content swaps. */
  var appEl = document.getElementById('app');
  if (appEl && window.MutationObserver) {
    new MutationObserver(function () { animateStats(); }).observe(appEl, { childList: true });
  }

  /* ---------- updates card (rendered inside the About view) ---------- */
  function updatesCard() {
    var log = UPDATES_LOG.map(function (e) {
      return '<div class="upd-v"><b>v' + e.v + '</b> <small>' + e.d + '</small><ul>' + e.items.map(function (i) { return '<li>' + i + '</li>'; }).join('') + '</ul></div>';
    }).join('');
    return '<div class="card" id="upd-card"><div class="card-h"><h3>التحديثات</h3></div>' +
      '<div class="kv"><span>الإصدار الحالي</span><b>v' + VERSION + '</b></div>' +
      '<p class="muted">يتحقق التطبيق من التحديثات تلقائيًا عند الفتح وكل ٣٠ دقيقة. بياناتك تبقى على جهازك مع كل تحديث.</p>' +
      '<div class="upd-status" id="upd-status" hidden></div>' +
      '<div class="row"><button type="button" class="btn ghost" id="nf-check-updates">التحقق من التحديثات</button>' +
      '<button type="button" class="btn primary" id="nf-update-now" hidden>حدّث الآن</button></div>' +
      '<details class="upd-log"><summary>ما الجديد</summary>' + log + '</details></div>';
  }

  document.addEventListener('click', function (e) {
    if (!e.target) return;
    if (e.target.id === 'nf-check-updates') checkUpdates();
    else if (e.target.id === 'nf-update-now') applyUpdate();
  });

  /* ---------- boot ---------- */
  initSW();
  animateStats();
  setTimeout(showInstallBanner, 1800);
  /* If the first load landed on #/about before the patch, re-render once. */
  if (location.hash.replace(/^#\/?/, '') === 'about' && typeof route === 'function') route();

  window.NiloShell = {
    version: VERSION,
    showInstall: showInstallBanner,
    hideInstall: hideInstallBanner,
    isInstalled: isInstalled,
    isIOS: isIOS,
    reducedMotion: reducedMotion,
    native: function () { return !!deferred; },
    howTo: showHowTo,
    showUpdate: showUpdateBanner,
    updatesCard: updatesCard
  };
})();
