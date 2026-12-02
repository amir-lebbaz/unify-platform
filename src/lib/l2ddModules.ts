export type ModuleCode =
  | "algo"
  | "poo"
  | "archi"
  | "si"
  | "proba"
  | "methodes"
  | "gp";

export type VaultTab = "Cours" | "TD" | "TP";

export interface L2ddModuleInfo {
  code: ModuleCode;
  name: string;
  arabicName: string;
  components: VaultTab[];
  chapters: Record<VaultTab, string[]>;
}

export const L2DD_MODULES: L2ddModuleInfo[] = [
  {
    code: "algo",
    name: "Algorithmique et SDD 3",
    arabicName: "الخوارزميات وهياكل البيانات 3",
    components: ["Cours", "TD", "TP"],
    chapters: {
      Cours: [
        "1. التعقيد الخوارزمي (Complexité & Notation O)",
        "2. القوائم المترابطة المتقدمة (Listes doublement chaînées)",
        "3. الأشجار الثنائية وأشجار البحث (Arbres Binaires & ABR)",
        "4. أشجار AVL المتوازنة والرسوم البيانية (Graphes)",
      ],
      TD: [
        "Série TD 1 — حساب التعقيد والعودية",
        "Série TD 2 — القوائم والأكداس والأرتال",
        "Série TD 3 — الأشجار الثنائية والاجتياز",
      ],
      TP: [
        "TP 1 — تنفيذ القوائم المترابطة بلغة C",
        "TP 2 — بناء واجتياز شجرة بحث ثنائية (BST)",
        "TP 3 — خوارزميات الفرز السريع والدمج",
      ],
    },
  },
  {
    code: "poo",
    name: "Programmation Orientée Objet",
    arabicName: "البرمجة كائنية التوجه (Java)",
    components: ["Cours", "TP"],
    chapters: {
      Cours: [
        "1. مبادئ الكائنات والأصناف (Classes, Objets, Encapsulation)",
        "2. الوراثة وتعدد الأشكال (Héritage & Polymorphisme)",
        "3. الأصناف المجردة والواجهات (Classes Abstraites & Interfaces)",
        "4. معالجة الاستثناءات والمجموعات (Exceptions & Collections)",
      ],
      TD: [],
      TP: [
        "TP 1 — مدخل إلى Java و JDK",
        "TP 2 — البواني والتغليف (Constructors & Getters/Setters)",
        "TP 3 — تطبيق الوراثة والواجهات (Interfaces)",
      ],
    },
  },
  {
    code: "archi",
    name: "Architecture des ordinateurs",
    arabicName: "بنية الحاسوب (8086 Assembly)",
    components: ["Cours", "TD", "TP"],
    chapters: {
      Cours: [
        "1. معمارية المعالج Intel 8086 والسجلات",
        "2. أنماط العنونة في الذاكرة (Modes d'adressage)",
        "3. مجموعة التعليمات والقفزات (Instructions & Boucles)",
        "4. المقاطعات والمكدس (Pile & Interruptions INT 21h)",
      ],
      TD: [
        "Série TD 1 — تجزئة الذاكرة وحساب العنوان الفيزيائي",
        "Série TD 2 — تعليمات النقل والحساب",
        "Série TD 3 — الحلقات والمكدس",
      ],
      TP: [
        "TP 1 — بيئة EMU8086 وأول برنامج Assembly",
        "TP 2 — العمليات الحسابية وعرض النصوص",
        "TP 3 — معالجة المصفوفات والإجراءات (PROC)",
      ],
    },
  },
  {
    code: "si",
    name: "Système d'information",
    arabicName: "أنظمة المعلومات (Merise & UML)",
    components: ["Cours", "TD"],
    chapters: {
      Cours: [
        "1. مدخل إلى أنظمة المعلومات والمؤسسة",
        "2. النموذج التصوري للمعطيات (MCD — Merise)",
        "3. النموذج المنطقي والفيزيائي للمعطيات (MLD / MPD)",
        "4. تدفقات المعلومات والنموذج المعالجتي (MCT)",
      ],
      TD: [
        "Série TD 1 — استخراج القاموس وتبعيات المعطيات",
        "Série TD 2 — تصميم مخطط MCD كامل",
        "Série TD 3 — التحويل من MCD إلى MLD",
      ],
      TP: [],
    },
  },
  {
    code: "proba",
    name: "Proba stat",
    arabicName: "الاحتمالات والإحصاء",
    components: ["Cours", "TD"],
    chapters: {
      Cours: [
        "1. التوافقيات وحساب الاحتمالات الشرطية",
        "2. المتغيرات العشوائية المتقطعة والمستمرة",
        "3. التوزيعات الاحتمالية الشهيرة (Binomiale, Poisson, Normale)",
        "4. الإحصاء الوصفي والتقدير",
      ],
      TD: [
        "Série TD 1 — التحليل التوافقي ونظرية بايز",
        "Série TD 2 — قوانين التوزيع المتقطعة",
        "Série TD 3 — التوزيع الطبيعي والتقريبات",
      ],
      TP: [],
    },
  },
  {
    code: "methodes",
    name: "Méthodes Numérique",
    arabicName: "الطرق العددية",
    components: ["Cours", "TD"],
    chapters: {
      Cours: [
        "1. تحليل الأخطاء وتقريب الأعداد",
        "2. حل المعادلات غير الخطية (Dichotomie, Newton-Raphson)",
        "3. حل جمل المعادلات الخطية (Gauss, LU, Jacobi)",
        "4. الاستيفاء والتكامل العددي (Lagrange, Trapèzes, Simpson)",
      ],
      TD: [
        "Série TD 1 — حساب الأخطاء وطريقة التنصيف",
        "Série TD 2 — طريقة نيوتن والنقطة الثابتة",
        "Série TD 3 — تصفية غاوس والتكامل العددي",
      ],
      TP: [],
    },
  },
  {
    code: "gp",
    name: "Gestion de projets",
    arabicName: "تسيير المشاريع",
    components: ["Cours", "TD"],
    chapters: {
      Cours: [
        "1. دورة حياة المشروع وتحديد الأهداف (Cahier des charges)",
        "2. تجزئة المهام والتخطيط (WBS & Diagramme de Gantt)",
        "3. طريقة المسار الحرج (PERT & Chemin Critique)",
        "4. إدارة المخاطر والمنهجيات الرشيقة (Agile / Scrum)",
      ],
      TD: [
        "Série TD 1 — بناء هيكل تجزئة العمل (WBS)",
        "Série TD 2 — رسم شبكة PERT وحساب الهوامش",
      ],
      TP: [],
    },
  },
];

export const MODULE_MAP: Record<ModuleCode, L2ddModuleInfo> = L2DD_MODULES.reduce(
  (acc, m) => {
    acc[m.code] = m;
    return acc;
  },
  {} as Record<ModuleCode, L2ddModuleInfo>
);

export function inferModuleCode(
  moduleCode: string | null | undefined,
  subject: string
): ModuleCode {
  if (moduleCode && moduleCode in MODULE_MAP) {
    return moduleCode as ModuleCode;
  }
  const s = subject.toLowerCase();
  if (s.includes("algo") || s.includes("sdd") || s.includes("خوارزم")) return "algo";
  if (s.includes("poo") || s.includes("orient") || s.includes("java") || s.includes("كائنية")) return "poo";
  if (s.includes("archi") || s.includes("8086") || s.includes("بنية")) return "archi";
  if (s.includes("système") || s.includes("systeme") || s.includes("information") || s.includes("أنظمة")) return "si";
  if (s.includes("proba") || s.includes("stat") || s.includes("احتمال")) return "proba";
  if (s.includes("méthode") || s.includes("methode") || s.includes("numér") || s.includes("العددية")) return "methodes";
  return "gp";
}
