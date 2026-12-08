import type { StudioProject } from "@/lib/projectScheduler";

export const STUDIO_PRESETS: readonly StudioProject[] = [
  {
    id: "preset-unexus",
    title: "Unexus — منصة القطب 2 تيكنو (L2DD)",
    subtitle:
      "منصة جامعية متكاملة لطلبة السنة الثانية إعلام آلي بجامعة عمار ثليجي (الأغواط) تجمع التوقيت الأسبوعي، خريطة القطب 2D/3D، موارد المقاييس، واستوديو إدارة المشاريع.",
    badge: "L2DD · فوج 2",
    group_label: "فوج 2 — L2DD (قسم الإعلام الآلي)",
    isPreset: true,
    createdAt: "2026-12-01T09:00:00.000Z",
    roles: [
      {
        code: "PM",
        label: "أمير (PM / Lead Dev — التطوير الكامل، الاستوديو، الفيديو الترويجي البسيط، النشر والطباعة)",
        memberName: "أمير",
      },
      {
        code: "3D",
        label: "ياسين (3D & Media — الجولة ثلاثية الأبعاد 3D وتصوير المعالم)",
        memberName: "ياسين",
      },
      {
        code: "DS",
        label: "سراج (Design & Media — الهوية البصرية، نقاط خريطة 2D، تصوير المعالم، سيناريو وإنتاج الفيديو الكامل)",
        memberName: "سراج",
      },
      {
        code: "QA",
        label: "الأزهري (QA & Admin — هيكلة المعلومات، اختبار الهاتف، وإدارة المنصة)",
        memberName: "الأزهري",
      },
      {
        code: "CT",
        label: "عبدو (Content — جمع وتنظيم موارد المقاييس الـ 7)",
        memberName: "عبدو",
      },
    ],
    tasks: [
      { id: "A", name: "تحليل المتطلبات وهيكلة قاعدة البيانات", duration: 2, predecessors: [] },
      { id: "B", name: "بناء النواة البرمجية والمصادقة الجامعية والصلاحيات", duration: 2, predecessors: ["A"] },
      { id: "C", name: "تصميم الهوية البصرية وتثبيت إحداثيات خريطة 2D", duration: 2, predecessors: ["A"] },
      { id: "D", name: "هيكلة جداول L2DD وتجميع موارد المقاييس الـ 7", duration: 2, predecessors: ["A"] },
      { id: "E", name: "تطوير استوديو المشاريع (AON / GANTT / RACI / WBS)", duration: 3, predecessors: ["B", "C"] },
      { id: "F", name: "بناء الجولة ثلاثية الأبعاد 3D للقطب 2 تيكنو", duration: 3, predecessors: ["C"] },
      { id: "G", name: "تصوير المعالم والقاعات ميدانياً وإدراجها في الخريطة", duration: 2, predecessors: ["C"] },
      { id: "H", name: "دمج خزنة المواد الدراسية ولوحة تحكم الإدارة", duration: 2, predecessors: ["B", "D"] },
      { id: "I", name: "التكامل الشامل وضبط تصدير التقرير الأكاديمي A4", duration: 2, predecessors: ["E", "F", "H"] },
      { id: "J", name: "كتابة سيناريو الفيديو التقديمي", duration: 1, predecessors: ["A"] },
      { id: "K", name: "إنتاج الفيديو الترويجي البسيط للمنصة", duration: 2, predecessors: ["G", "J"] },
      { id: "L", name: "اختبار الجودة والتوافق على الهاتف والنشر على Vercel", duration: 2, predecessors: ["I"] },
      { id: "M", name: "إعداد وإنتاج الفيديو التقديمي الكامل", duration: 2, predecessors: ["J", "K"] },
      { id: "N", name: "المراجعة النهائية وطباعة التقرير الأكاديمي للمشروع", duration: 1, predecessors: ["L"] },
    ],
    raci: {
      A: { PM: "R", "3D": "C", DS: "C", QA: "A", CT: "I" },
      B: { PM: "R", "3D": "I", DS: "I", QA: "A", CT: "I" },
      C: { PM: "A", "3D": "I", DS: "R", QA: "C", CT: "I" },
      D: { PM: "A", "3D": "I", DS: "I", QA: "C", CT: "R" },
      E: { PM: "R", "3D": "I", DS: "C", QA: "A", CT: "I" },
      F: { PM: "A", "3D": "R", DS: "C", QA: "I", CT: "I" },
      G: { PM: "A", "3D": "R", DS: "R", QA: "I", CT: "I" },
      H: { PM: "R", "3D": "I", DS: "I", QA: "A", CT: "R" },
      I: { PM: "R", "3D": "I", DS: "C", QA: "A", CT: "I" },
      J: { PM: "A", "3D": "I", DS: "R", QA: "C", CT: "I" },
      K: { PM: "R", "3D": "I", DS: "C", QA: "A", CT: "I" },
      L: { PM: "R", "3D": "I", DS: "I", QA: "A", CT: "I" },
      M: { PM: "A", "3D": "C", DS: "R", QA: "I", CT: "I" },
      N: { PM: "R", "3D": "I", DS: "I", QA: "A", CT: "C" },
    },
    scope: {
      objective:
        "بناء منصة جامعية موحدة لطلبة السنة الثانية إعلام آلي (L2DD) في القطب 2 تيكنو بجامعة عمار ثليجي بالأغواط، تجمع التوقيت الأسبوعي الحي، الخريطة التفاعلية 2D/3D، موارد المقاييس الـ 7، واستوديو إدارة المشاريع مع التصدير الأكاديمي A4.",
      deliverables: [
        "بوابة ويب متجاوبة (Next.js + Supabase + PWA) تدعم العربية RTL والهاتف.",
        "خريطة القطب 2D مع صور حقيقية للمعالم والقاعات + جولة 3D تفاعلية (Three.js).",
        "توقيت L2DD الرسمي لـ 4 أفواج مع حساب الحصة القادمة وخزنة 7 مقاييس.",
        "استوديو إدارة المشاريع (1-Based AON / PERT، GANTT، RACI، WBS) ومعرض /showcase وتصدير A4.",
      ],
      exclusions: [
        "لا تشمل المنصة نظام المداولات أو كشوف النقاط الرسمية للجامعة.",
        "لا تشمل تطبيقات أصلية لنظام iOS خارج إطار الويب التفاعلي.",
      ],
    },
    wbs: [
      {
        workId: "WBS-1.1",
        description: "تحليل النطاق وهيكلة النظام — A",
        responsible: "أمير / الأزهري",
        deliverable: "وثيقة المتطلبات ومخطط Supabase",
        acceptanceCriteria: "اعتماد 7 مقاييس و4 أفواج",
        cost: "0 DZD",
        milestone: "اليوم 2",
        risk: "تغيير جداول الحصص أثناء التطوير",
      },
      {
        workId: "WBS-1.2",
        description: "النواة البرمجية والأمان — B",
        responsible: "أمير",
        deliverable: "مصادقة جامعية + RBAC (طالب/أستاذ/إدارة)",
        acceptanceCriteria: "رفض الطلبات غير المصرح بها (401/403)",
        cost: "0 DZD",
        milestone: "اليوم 4",
        risk: "قيود RLS مع صلاحيات الإدارة",
      },
      {
        workId: "WBS-2.1",
        description: "الهوية البصرية وخريطة 2D — C",
        responsible: "سراج",
        deliverable: "دليل بصري + إحداثيات مباني القطب 2",
        acceptanceCriteria: "دقة مواقع المدرجات والقاعات",
        cost: "0 DZD",
        milestone: "اليوم 4",
        risk: "تداخل التسميات على شاشات الهاتف",
      },
      {
        workId: "WBS-2.2",
        description: "الجولة 3D وتصوير المعالم — F, G",
        responsible: "ياسين / سراج",
        deliverable: "بيئة Three.js تفاعلية + صور حقيقية للمعالم",
        acceptanceCriteria: "عمل سلس على المتصفح والهاتف",
        cost: "0 DZD",
        milestone: "اليوم 7",
        risk: "حجم النماذج والصور على الشبكة",
      },
      {
        workId: "WBS-3.1",
        description: "الموارد الدراسية وجداول L2DD — D, H",
        responsible: "عبدو / الأزهري / أمير",
        deliverable: "خزنة 7 مقاييس + جدول توقيت حي + لوحة إدارة",
        acceptanceCriteria: "تغطية Cours/TD/TP وحساب الحصة القادمة",
        cost: "0 DZD",
        milestone: "اليوم 6",
        risk: "نقص بعض سلاسل التمارين الرسمية",
      },
      {
        workId: "WBS-3.2",
        description: "استوديو إدارة المشاريع — E, I",
        responsible: "أمير",
        deliverable: "حساب 1-Based تلقائي + AON/GANTT/RACI + طباعة A4",
        acceptanceCriteria: "مطابقة 100% لقواعد الدرس وتصدير A4 دون قصّ",
        cost: "0 DZD",
        milestone: "اليوم 9",
        risk: "قصّ المخططات العريضة عند الطباعة",
      },
      {
        workId: "WBS-4.1",
        description: "الإنتاج الإعلامي والعرض — J, K, M",
        responsible: "سراج / أمير",
        deliverable: "سيناريو + فيديو ترويجي بسيط (أمير) + فيديو كامل (سراج)",
        acceptanceCriteria: "وضوح الفكرة في أقل من 3 دقائق",
        cost: "0 DZD",
        milestone: "اليوم 10",
        risk: "ضيق وقت المونتاج قبل يوم العرض",
      },
      {
        workId: "WBS-4.2",
        description: "الاختبار والنشر والتسليم — L, N",
        responsible: "أمير / الأزهري",
        deliverable: "نسخة حية على Vercel + تقرير A4 مطبوع",
        acceptanceCriteria: "صفر أخطاء بناء + جاهزية العرض الحي",
        cost: "0 DZD",
        milestone: "اليوم 12",
        risk: "ضعف الإنترنت داخل قاعة العرض",
      },
    ],
    dossier: {
      links: {
        demoUrl: "https://unify-platform-iota.vercel.app",
        repoUrl: "https://github.com/amir-lebbaz/unify-platform",
        videoUrl: "https://unexus-launch-film.vercel.app/",
      },
      photos: [
        {
          id: "unexus-p1",
          url: "/landing-previews/map-2d.webp",
          caption: "خريطة القطب 2D مع إحداثيات المعالم والقاعات",
          sizeKb: 39.6,
        },
        {
          id: "unexus-p2",
          url: "/landing-previews/map-3d.webp",
          caption: "الجولة التفاعلية ثلاثية الأبعاد للقطب 2 تيكنو",
          sizeKb: 27.8,
        },
        {
          id: "unexus-p3",
          url: "/landing-previews/timetables.webp",
          caption: "الجدول الأسبوعي الرسمي لدفعة L2DD للأفواج الأربعة",
          sizeKb: 29.4,
        },
      ],
      pdfUrl: "",
      reportMarkdown: `## 1. ملخص المشروع والمشكلة
يعاني طلبة السنة الثانية إعلام آلي (L2DD) في القطب الجامعي الثاني (تيكنو) بجامعة عمار ثليجي بالأغواط من تشتت الجداول الزمنية وموارد المقاييس بين قنوات متعددة، إضافةً إلى صعوبة تحديد مواقع المدرجات وقاعات الأعمال الموجهة والتطبيقية داخل القطب.

## 2. الحل والوحدات الأساسية
- **التوقيت الحي:** عرض الجدول الأسبوعي للأفواج الأربعة مع حساب «الحصة القادمة» آلياً بتوقيت الجزائر.
- **الخريطة التفاعلية 2D و 3D:** تحديد مواقع المباني والقاعات بدقة مع صور حقيقية وجولة ثلاثية الأبعاد.
- **خزنة المقاييس الـ 7:** تجميع منظم لدروس وسلاسل Cours / TD / TP لكل مقياس.
- **استوديو إدارة المشاريع ومعرض \`/showcase\`:** إدخال مهام أي مشروع فريق لتوليد شبكة \`AON / PERT\`، مخطط \`GANTT\`، مصفوفة \`RACI\`، وقاموس \`WBS\` تلقائياً مع عرض المشاريع المعتمدة في \`/showcase\`.

## 3. توزيع الفريق ومنهجية الـ 12 يوماً
نُفذ المشروع وفق خطة من 14 مهمة (\`A → N\`) خلال \`t_e = 12\` يوماً:
- **أمير (PM / Lead Dev):** التطوير البرمجي الكامل، استوديو المشاريع، الفيديو الترويجي البسيط، النشر وضبط طباعة A4.
- **ياسين (3D & Media):** بناء الجولة ثلاثية الأبعاد (3D) والمشاركة في تصوير المعالم ميدانياً.
- **سراج (Design & Media):** الهوية البصرية، تثبيت نقاط خريطة 2D، تصوير المعالم، وكتابة وإنتاج الفيديو الكامل.
- **الأزهري (QA & Admin):** هيكلة المعلومات، اختبار التوافق على الهاتف، وإدارة المنصة والموافقات.
- **عبدو (Content):** جمع وتنظيم موارد المقاييس الدراسية السبعة.

## 4. النتائج التقنية
تحققت الحماية الكاملة عبر الفصل الصارم للأدوار (\`RBAC\` + \`Supabase\`)، والاستجابة الفورية عبر التخزين المؤقت الذكي، مع تصدير تقارير أكاديمية متكاملة على ورق \`A4\` دون أي قصّ للمخططات.`,
    },
  },
  {
    id: "preset-lecture-ag",
    title: "مثال الدرس الرسمي (A → G, 24 Days)",
    subtitle: "النموذج المرجعي لمقياس Gestion de Projets — حسابات 1-Based مطابقة للسبورة",
    badge: "مثال الدرس",
    isPreset: true,
    createdAt: "2026-12-01T08:00:00.000Z",
    roles: [
      { code: "PM", label: "Project Manager" },
      { code: "Au", label: "Author / Analyst" },
      { code: "Ds", label: "Designer" },
      { code: "Dev", label: "Developer" },
    ],
    tasks: [
      { id: "A", name: "Task A", duration: 3, predecessors: [] },
      { id: "B", name: "Task B", duration: 12, predecessors: [] },
      { id: "C", name: "Task C", duration: 1, predecessors: ["A", "B"] },
      { id: "D", name: "Task D", duration: 6, predecessors: ["B"] },
      { id: "E", name: "Task E", duration: 7, predecessors: ["C"] },
      { id: "F", name: "Task F", duration: 3, predecessors: ["C", "D"] },
      { id: "G", name: "Task G", duration: 3, predecessors: ["F"] },
    ],
    raci: {
      A: { PM: "A", Au: "R", Ds: "I", Dev: "I" },
      B: { PM: "A", Au: "C", Ds: "R", Dev: "I" },
      C: { PM: "R", Au: "A", Ds: "I/C", Dev: "I" },
      D: { PM: "A", Au: "I", Ds: "C", Dev: "R" },
      E: { PM: "A", Au: "R", Ds: "I", Dev: "C" },
      F: { PM: "A", Au: "I", Ds: "I", Dev: "R" },
      G: { PM: "R", Au: "A", Ds: "I", Dev: "C" },
    },
    scope: {
      objective:
        "التحقق الرياضي من مسار المشروع الحرج (Critical Path) وحساب التواريخ المبكرة والمتأخرة باستخدام الترقيم 1-Based المعتمد في المحاضرة.",
      deliverables: [
        "مخطط شبكة الأسبقية AON بالمستويات L0 إلى L5.",
        "مخطط GANTT زمني من اليوم 1 إلى اليوم 24.",
        "المسار الحرج B → D → F → G بطول 24 يوماً.",
      ],
      exclusions: [
        "لا يشمل الحساب الموارد المالية التفصيلية (Earned Value).",
      ],
    },
    wbs: [
      {
        workId: "WBS-1",
        description: "تنفيذ المهام الأولية (A, B)",
        responsible: "PM / Ds",
        deliverable: "مخرجات المستوى L1",
        acceptanceCriteria: "اكتمال B عند اليوم 12",
        cost: "—",
        milestone: "اليوم 12",
        risk: "تأخر B يؤخر كامل المشروع",
      },
      {
        workId: "WBS-2",
        description: "المسار الوسطي (C, D, E, F)",
        responsible: "Dev / Au",
        deliverable: "مخرجات L2 وL3",
        acceptanceCriteria: "اكتمال F عند اليوم 21",
        cost: "—",
        milestone: "اليوم 21",
        risk: "اعتماد مزدوج في F (C وD)",
      },
      {
        workId: "WBS-3",
        description: "الإغلاق النهائي (G)",
        responsible: "PM / Dev",
        deliverable: "التسليم النهائي L4",
        acceptanceCriteria: "t_e = 24 يوماً دون هامش تأخير",
        cost: "—",
        milestone: "اليوم 24",
        risk: "لا يوجد Slack على المسار الحرج",
      },
    ],
  },
];
