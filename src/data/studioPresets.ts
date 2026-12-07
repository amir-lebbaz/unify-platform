import type { StudioProject } from "@/lib/projectScheduler";

export const STUDIO_PRESETS: readonly StudioProject[] = [
  {
    id: "preset-unexus",
    title: "Unexus — منصة القطب 2 تيكنو (L2DD)",
    subtitle: "جامعة عمار ثليجي بالأغواط · الفوج 2",
    badge: "L2DD · الفوج 2",
    group_label: "الفوج 2",
    isPreset: true,
    createdAt: "2026-12-01T09:00:00.000Z",
    roles: [
      { code: "PM", label: "أمير لباز (PM)", memberName: "أمير لباز" },
      { code: "3D", label: "ياسين (3D)", memberName: "ياسين" },
      { code: "Dev", label: "سراج (Dev)", memberName: "سراج" },
      { code: "Admin", label: "الأزهري (Admin)", memberName: "الأزهري" },
      { code: "QA", label: "عبدو (QA)", memberName: "عبدو" },
    ],
    tasks: [
      { id: "A", name: "تحديد المتطلبات وهيكلة قاعدة البيانات", duration: 2, predecessors: [] },
      { id: "B", name: "تطوير النواة والمصادقة الجامعية", duration: 3, predecessors: ["A"] },
      { id: "C", name: "تصميم الواجهة العربية ونظام الألوان", duration: 2, predecessors: ["A"] },
      { id: "D", name: "إعداد جداول L2DD وخزنة المقاييس", duration: 2, predecessors: ["B"] },
      { id: "E", name: "بناء خريطة القطب 2D والمجسم 3D", duration: 4, predecessors: ["B", "C"] },
      { id: "F", name: "تجهيز بوابة الأستاذ والتنبيهات الفورية", duration: 1, predecessors: ["D"] },
      { id: "G", name: "ربط استوديو المشاريع ولوحة الإدارة", duration: 4, predecessors: ["E", "F"] },
      { id: "H", name: "اختبار الجودة الشامل والنشر على Vercel", duration: 2, predecessors: ["G"] },
    ],
    raci: {
      A: { PM: "A", "3D": "C", Dev: "R", Admin: "I", QA: "I" },
      B: { PM: "R", "3D": "I", Dev: "C", Admin: "A", QA: "I" },
      C: { PM: "A", "3D": "C", Dev: "R", Admin: "I", QA: "I" },
      D: { PM: "I", "3D": "C", Dev: "R", Admin: "A", QA: "I" },
      E: { PM: "A", "3D": "R", Dev: "R", Admin: "I", QA: "C" },
      F: { PM: "C", "3D": "I", Dev: "R", Admin: "A", QA: "I" },
      G: { PM: "A", "3D": "I", Dev: "R", Admin: "C", QA: "C" },
      H: { PM: "A", "3D": "C", Dev: "C", Admin: "I", QA: "R" },
    },
    scope: {
      objective:
        "بناء منصة رقمية موحدة لطلبة القطب الجامعي الثاني (تيكنو) بالأغواط تجمع التوقيت الرسمي، الخرائط التفاعلية 2D/3D، وخزنة المقاييس السبعة مع العمل دون إنترنت.",
      deliverables: [
        "بوابة ويب متجاوبة (Next.js + Supabase + PWA) تدعم العربية RTL.",
        "خريطة القطب 2D بـ 30 معلماً موثقاً GPS + صور حية + جولة 3D تفاعلية.",
        "جداول L2DD الرسمية لـ 4 أفواج + فضاء الأستاذ وبث تليغرام.",
        "خزنة الموارد الأكاديمية لـ 7 مقاييس (Cours / TD / TP).",
      ],
      exclusions: [
        "لا تشمل المنصة نظام تسيير النقاط أو المداولات الإدارية الرسمية للجامعة.",
        "لا تشمل تطبيقات أصلية لنظام iOS خارج إطار PWA.",
      ],
    },
    wbs: [
      {
        workId: "1.1",
        description: "المصادقة الجامعية وهيكلة Supabase RLS",
        responsible: "أمير لباز (PM)",
        deliverable: "نواة Auth + جداول محمية بـ RLS",
        acceptanceCriteria: "تسجيل دخول آمن بنطاق @etu.lagh-univ.dz و@lagh-univ.dz",
        cost: "0 DZD (خطة مجانية)",
        milestone: "اليوم 8",
        risk: "تأخر تفعيل سياسات الحماية",
      },
      {
        workId: "1.2",
        description: "خريطة القطب 2D وتثبيت المعالم الـ 30",
        responsible: "سراج (Dev)",
        deliverable: "خريطة Leaflet مع قناع العزل الثماني",
        acceptanceCriteria: "دقة GPS لجميع المعالم الـ 30 بدون دبابيس وهمية",
        cost: "0 DZD",
        milestone: "اليوم 9",
        risk: "عدم دقة GPS داخل المباني",
      },
      {
        workId: "1.3",
        description: "المجسم ثلاثي الأبعاد وجداول L2DD",
        responsible: "ياسين (3D)",
        deliverable: "مشهد WebGL تفاعلي + 43 حصة مجدولة",
        acceptanceCriteria: "تطابق تام مع الجدول الرسمي للأفواج 1–4",
        cost: "0 DZD",
        milestone: "اليوم 9",
        risk: "أداء WebGL على الهواتف الضعيفة",
      },
      {
        workId: "1.4",
        description: "إدارة المحتوى وبوابة الأستاذ",
        responsible: "الأزهري (Admin)",
        deliverable: "لوحة الإدارة + بوابة الموافقات والتحكم بالصفحات",
        acceptanceCriteria: "حماية كاملة بـ RLS وصلاحيات الأدوار",
        cost: "0 DZD",
        milestone: "اليوم 13",
        risk: "تأخر مراجعة الطلبات",
      },
      {
        workId: "1.5",
        description: "اختبار الجودة، التوثيق، والنشر الإنتاجي",
        responsible: "عبدو (QA)",
        deliverable: "تقرير اختبار + إطلاق حي على Vercel",
        acceptanceCriteria: "نجاح البناء الكامل وخلو الواجهة من الأخطاء",
        cost: "0 DZD",
        milestone: "اليوم 15",
        risk: "انقطاع الشبكة أثناء العرض الحي",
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
          caption: "خريطة القطب 2D بـ 30 معلماً موثقاً GPS وقناع العزل الثماني",
          sizeKb: 39.6,
        },
        {
          id: "unexus-p2",
          url: "/landing-previews/map-3d.webp",
          caption: "الجولة التفاعلية ثلاثية الأبعاد لمجسم قطب 2 تيكنو",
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
      reportMarkdown: `## 1. المقدمة والإشكالية
يواجه طلبة السنة الثانية إعلام آلي (L2DD) في القطب الجامعي الثاني (تيكنو) بالأغواط صعوبة في الوصول الموحد إلى الجداول الزمنية المحدثة، مواقع المدرجات والمخابر، والموارد الدراسية المنظمة، خاصة مع ضعف التغطية داخل بعض القاعات.

## 2. الأهداف والمنهجية
- توحيد التوقيت الرسمي للأفواج الأربعة (43 حصة أسبوعية) مع إشعارات التعويض والإلغاء.
- توفير خريطة فضائية 2D مقيدة بحدود القطب 2 (30 معلماً موثقاً) مرتبطة بجولة 3D تفاعلية.
- تطبيق منهجية Gestion de Projets (AON / PERT 1-Based، مخطط GANTT، مصفوفة RACI، وWBS) في تسيير المشروع بين أعضاء الفريق الخمسة.

## 3. الهندسة التقنية
تم بناء المنصة باستخدام Next.js 15 (App Router) وTypeScript وTailwind CSS، مع Supabase للمصادقة الجامعية وسياسات RLS، وLeaflet للخرائط، ونظام Offline-First PWA لحفظ اللقطات محلياً.

## 4. النتائج والخاتمة
حققت المنصة استجابة فورية عبر 24 مساراً إنتاجياً مع نجاح 16 اختبار وحدة، وأتاحت تجربة متكاملة للطلبة والأساتذة على الهاتف والحاسوب.`,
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
