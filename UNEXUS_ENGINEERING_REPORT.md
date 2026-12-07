# التقرير الهندسي والتقني الشامل لمنصة Unexus (سابقاً UniFy)

---

### 1. بطاقة الهوية التقنية للمشروع (Project Technical Identity & Stack)

* **تطور اسم المشروع:** انطلق المشروع باسم **`UniFy`** ثم أُعيدت تسمية الواجهة والهوية البصرية بالكامل إلى **`Unexus`** مع الحفاظ على المعرفات البنيوية الأصلية لضمان استمرارية التشغيل.
* **المؤسسة والدفعة المستهدفة:** القطب الجامعي الثاني (تيكنو) — جامعة عمار ثليجي بالأغواط، قسم الإعلام الآلي، دفعة **`L2DD`** (السداسي الثالث `L2 · S3`).
* **الروابط والمعرفات الإنتاجية:**
  * **رابط الإنتاج الحي (Vercel):** `https://unify-platform-iota.vercel.app`
  * **المستودع البرمجي (GitHub):** `amir-lebbaz/unify-platform`
  * **مشروع الخريطة ثلاثية الأبعاد المرافق (3D Companion):** `https://pole2-techno-3d-campus.vercel.app`
  * **معرف مشروع قاعدة البيانات (Supabase):** `mtuhuzmyhbemdfsbyhpf`
  * **المجلد المحلي:** `c:\Users\amir\OneDrive\Desktop\UniFy`

#### المعمارية والتقنيات المعتمدة (Full Technology Stack)
| الطبقة الهندسية | التقنيات والمكتبات الفعلية (`package.json` & `src/`) | الدور الوظيفي |
| :--- | :--- | :--- |
| **إطار العمل (Frontend)** | `next` (`^15.2.3` — App Router), `react` (`^19.0.0`), `react-dom` (`^19.0.0`), `typescript` (`^5.8.2`) | بناء 21 مساراً ثابتاً وديناميكياً مع دعم كامل للاتجاه من اليمين إلى اليسار (`dir="rtl"`) وخط `IBM_Plex_Sans_Arabic`. |
| **التصميم والأنماط** | `tailwindcss` (`^4.0.14`), `@tailwindcss/postcss`, `lucide-react` (`^0.475.0`), متغيرات CSS دلالية | نظام ألوان مزدوج (`CLARO Light` و`Deep Navy Dark`)، زجاج مصقول (`.glass-surface`)، وحركات GPU (`transform` / `opacity`) مع احترام `prefers-reduced-motion`. |
| **الخلفية وقاعدة البيانات** | `@supabase/supabase-js` (`^2.49.1`), PostgreSQL, Supabase Auth, Realtime, Storage | مصادقة بالبريد الجامعي، تحديثات فورية (`postgres_changes`)، تخزين صور المشاريع والمفقودات (`project-screenshots`, `lost-items-images`)، وسياسات `RLS`. |
| **الخرائط والجيوماتكس** | `leaflet` (`^1.9.4`), `@types/leaflet` (`^1.9.23`), Esri World Imagery & OSM | خريطة القطب الجامعي الثاني بدقة القمر الصناعي، قناع عزل مضلع ثماني الرؤوس، حساب المسافات `haversineMeters`، والربط ثنائي الاتجاه مع الخريطة `3D`. |
| **العمل دون إنترنت وPWA** | `manifest.ts`, `icon.tsx` / `apple-icon.tsx` (`next/og`), `localStorage` (`offlineCache.ts`) | تثبيت التطبيق على الهواتف (`standalone`) وتخزين لقطات محلية آمنة لـ `timetables` و`notifications` و`campus_locations`. |
| **الاختبارات والنشر** | `node --experimental-strip-types --test`, Vercel CLI & GitHub | 5 مجموعات اختبار تضم `13` اختبار وحدة، ونشر إنتاجي مستمر على Vercel. |

---

### 2. التسلسل الزمني الكامل لمراحل تطوير المشروع (Chronological Development Phases)

تم تتبع التطور عبر سجل الـ Git (`2343aa9` إلى `3fdfa37`) وملفات التهجير (`006`–`010`):

* **المرحلة الأولى (`2343aa9` — التأسيس وبناء النسخة الأولية MVP):**
  * تهيئة مشروع `Next.js App Router` وبناء الهيكل الجامع `AppShell.tsx` ونظام المصادقة `AuthContext.tsx` وصفحة `/login`.
  * فرض التحقق من نطاق البريد الجامعي في `universityAuth.ts` (`@etu.lagh-univ.dz` للطلبة و`@lagh-univ.dz` للأساتذة) مع شاشة اختيار الفوج `GroupSelectorModal.tsx` (`فوج 1` إلى `فوج 4`)، وإطلاق الوحدات الأولية للتوقيت، المشاريع، المفقودات، والخريطة، وPWA.

* **المرحلة الثانية (`408286c` و`c513170` — هندسة قاعدة البيانات، جدول L2DD، وخزنة المقاييس، وإعادة التصميم الأولي):**
  * تطبيق التصميم الأولي ثم توسيع قاعدة البيانات عبر `006_l2dd_constraints_and_seed.sql` لدعم الأفواج الأربعة (`1`–`4` و`ALL`)، ويوم السبت (`Saturday`)، وحصص التعويض (`Rattrapage`)، وبذر **43 حصة أسبوعية رسمية** لـ L2DD مع إضافة عمود `module_code`.
  * بناء `l2ddModules.ts` وصفحتي `/vault` و`/vault/[module]` لتنظيم **7 مقاييس** (`algo`, `poo`, `archi`, `si`, `proba`, `methodes`, `gp`) مقسمة إلى `Cours / TD / TP` مع تتبع التقدم في `localStorage`.
  * بناء محرك `offlineCache.ts` ودمجه في `useLiveAcademicData.ts` و`OfflineSnapshotBanner.tsx` لضمان عمل الجداول والإشعارات وقاعات الحرم داخل المدرجات التي تنقطع فيها الشبكة.

* **المرحلة الثالثة (`c513170` ثم `239b06c` — خريطة القطب الجامعي 2D، رادار القاعات الحي، والربط مع 3D):**
  * إزالة إحداثيات القطب الأول الوهمية عبر `007_reset_map_to_pole2.sql` و`008_pole2_strict_bounds_and_delete_policy.sql` (وتفعيل سياسة حذف `campus_locations_authenticated_delete`).
  * إعادة تمركز `campusGeo.ts` على القطب الجامعي الثاني (`33.7769, 2.8253`) مع تعريف مضلع العزل القطري ذي 8 رؤوس `POLE2_CAMPUS_POLYGON` وحدود `POLE2_CAMPUS_BOUNDS` (`maxBoundsViscosity: 1.0`, `minZoom: 15`) وقناع عزل في `CampusSatelliteMap.tsx` و`MiniSatellitePicker.tsx`.
  * عرض الدبابيس الموثقة فقط (`verified_gps === true && latitude !== null && longitude !== null`)، وتقييد وضع الالتقاط الميداني (`التقاط ميداني` برمز `PIN: 2026`)، وبناء رادار القاعات التشاركي `/map/rooms` (`roomRadar.ts` + جدول `room_pulses` بصلاحية زمنية 90 دقيقة).
  * ربط `/map` بالخريطة ثلاثية الأبعاد عبر زر **`جولة ثلاثية الأبعاد (3D)`** في الشريط العلوي وزر **`معاينة 3D`** داخل نافذة المبنى والبطاقة المختارة مع تمرير `returnUrl` و`focus`.

* **المرحلة الرابعة (`c513170` و`e70d5e6` — فضاء الأستاذ، منسّق التعويض، وجسر البث التلقائي لتليغرام):**
  * فصل تجربة الأستاذ عن الطالب في `AppShell.tsx` (توجيه تلقائي من `/` إلى `/professor/alerts`، وإخفاء مبدّل الأفواج وإظهار شارة `فضاء الأستاذ`).
  * تخصيص `/schedule` للأساتذة بوضع **`جدولي التدريسي (حصصي فقط)`** مع قائمة اختيار الأستاذ وتبديل اختياري للجدول الكامل.
  * تطوير وحدة الأستاذ المعيارية (`ProfessorNav.tsx`): `/professor/alerts` (محصور بإعلانات الأستاذ `author_id === user.id` مع 4 قوالب ذكية)، `/professor/booking` (حجز حصص التعويض الخالية من التعارض عبر `findGroupFreeSlots`)، `/professor/vault` (رفع موارد الخزنة)، و`/professor/import` (مستورد CSV خلال 60 ثانية عبر `csvTimetable.ts` مع دعم BOM العربي).
  * بناء مسار الخادم `/api/telegram/broadcast/route.ts` ومكون `TelegramBroadcastBox.tsx` للتحقق من جلسة الأستاذ (`401`/`403`) وبث التنبيهات بصيغة UTF-8 نظيفة أو توفير معاينة ونسخ فوري.

* **المرحلة الخامسة (`55b2b6b` و`239b06c` — نظام الإدارة المخفي وأرشيف إشعارات الطلبة):**
  * تطبيق التهجيرين `009_admin_role_and_moderation_rls` (توسيع `unify_profiles_role_check` لقبول `'admin'` وإضافة سياسات `projects_admin_delete` و`lost_items_admin_delete` و`room_pulses_admin_delete`) و`010_provision_admin_accounts` (ترقية حساب المالك وإنشاء حساب الإدارة `lazhari.admin@unexus.dz`).
  * تفعيل وضع الإدارة المخفي (`role === 'admin'`) دون أي أزرار ظاهرة للعامة (مع اختصار النقر 5 مرات على `<UnexusLogo />` في `/login` وتعديل `AuthContext.tsx` للسماح بدخول حسابات الإدارة في وضع `signin`):
    * `/projects`: زر **`حذف المشروع`** وحقول إضافية لصاحب المشروع الحقيقي ورابط التواصل/المعاينة في `SubmitProjectModal.tsx`.
    * `/lost-found`: حصر زر **`تأكيد الاسترجاع النهائي`** (`تم الاسترجاع (مؤكّد)`) و**`حذف البلاغ`** بالإدارة، بينما يظهر للطلبة زر **`تواصلت مع المالك (بانتظار تأكيد الإدارة)`** (مع خوارزمية المطابقة الذكية `lostFoundMatcher.ts`).
    * `/map/rooms`: زر **`مسح النبضات`** للإدارة.
  * إضافة جرس التنبيهات للطلبة في `AppShell.tsx` مع عداد غير المقروء وتقسيم `/schedule/alerts` إلى **`إشعارات حديثة (آخر 7 أيام)`** و**`الإشعارات السابقة (الأرشيف)`** وزر **`تحديد الكل كمقروء`**.

* **المرحلة السادسة (`31540f4` -> `e70d5e6` -> `548d773` -> `3fdfa37` — هوية Unexus ونظام التصميم CLARO والحركة المحيطية):**
  * التحول الكامل إلى هوية **`Unexus`** عبر `UnexusLogo.tsx` (درع `U` سداسي + قبعة التخرج + متغيرات `--logo-primary`/`--logo-secondary`) وتحديث `manifest.ts` و`icon.tsx` و`apple-icon.tsx`.
  * اعتماد متغيرات CSS الدلالية في `globals.css` لثيم **`CLARO Light`** (`#F4F7FF`، `#FFFFFF`، `#0864E8`، `#07245F`) وثيم **`Deep Navy Dark`** (`#0A1426`، `#111F38`، `#3B82F6`، `#E4ECFA`) مع سكريبت ما قبل التميه (`THEME_INIT_SCRIPT` في `layout.tsx`) لمنع وميض الثيم.
  * إعادة تصميم `/login` بتخطيط منقسم (`1440px`) مع أسطرلاب مداري تفاعلي (`OrbitalAstrolabe`) وحركة إمالة بالماوس ومبدّل منقسم منزلق، وإنشاء `AmbientBackdrop.tsx` (شبكة إحداثيات، أضواء أورورا `22s`، وبوصلة زاوية تدور `60s` وتختفي في مسارات الخرائط)، وضبط دقة الهواتف (`375px`) ومعالجة محاذاة الصفحة الرئيسية (`3fdfa37`).

* **المرحلة السابعة (ضمان الجودة، الأمان، والنشر السحابي المستمر):**
  * كتابة وتشغيل 4 ملفات اختبار وحدة (`universityAuth.test.ts`, `roomRadar.test.ts`, `lostFoundMatcher.test.ts`, `csvTimetable.test.ts`) بإجمالي **13 اختباراً ناجحاً** عبر `npm test`.
  * تدقيق ملفات `.gitignore` (استبعاد `.env` و`.env.local` و`.vercel`) وخلو الكود من الأسرار، وبناء **21 مساراً** عبر `next build` ونشرها على Vercel (`https://unify-platform-iota.vercel.app`) مع فحص استجابات HTTPS (`200` للصفحات و`401` للحماية).

---

### 3. الجرد الشامل لبنية المشروع الحالية (Complete Inventory of Current System)

#### أ. جدول المسارات والصفحات (All 21 App Routes)
| المسار (Route) | الأدوار المستهدفة | الوظيفة الدقيقة |
| :--- | :--- | :--- |
| `/` | `student`, `admin` (الأستاذ يُحوّل تلقائياً) | الرئيسية التفاعلية الذكية (وضع الدوام: الحصة القادمة + رادار القاعات؛ وضع المراجعة المسائية: خزنة المقاييس + الامتحانات + المشاريع). |
| `/login` | الجميع (غير المسجلين) | بوابة الدخول والتسجيل الجامعي بتصميم الأسطرلاب المداري واختصار الإدارة المخفي (5 نقرات). |
| `/schedule` | `student`, `professor`, `admin` | الجدول الأسبوعي الرسمي (تصفية بالأفواج والنوع للطلبة؛ وضع `جدولي التدريسي` للأساتذة) مع دعم الطباعة/PDF. |
| `/schedule/alerts` | `student`, `admin` | أرشيف إشعارات الطلبة (آخر 7 أيام + الأرشيف السابق، تصفية بالتصنيف والفوج، وزر تحديد الكل كمقروء). |
| `/vault` | `student`, `professor`, `admin` | دليل خزنة مقاييس السداسي (7 مقاييس L2DD مع نسب الإنجاز المحلية). |
| `/vault/[module]` | `student`, `professor`, `admin` | صفحة المقياس التفصيلية (`Cours / TD / TP`) مع موارد الأساتذة وقائمة مراجعة الفصول. |
| `/map` | `student`, `professor`, `admin` | خريطة القطب الجامعي الثاني 2D مقيدة بحدود القطب، روابط 3D (`جولة ثلاثية الأبعاد` و`معاينة 3D`)، ووضع `التقاط ميداني` للأساتذة والإدارة. |
| `/map/rooms` | `student`, `professor`, `admin` | رادار القاعات الحي التشاركي (3 طبقات: أُلغيت للتو، نبض الطلبة الحي، قاعات مشغولة) مع زر `مسح النبضات` للإدارة. |
| `/projects` | `student`, `professor`, `admin` | معرض مشاريع الطلبة مع البحث والفرز والتصويت، ونشر مشاريع جديدة (وإدارة الحذف والتنسيب لـ `admin`). |
| `/projects/[id]` | `student`, `professor`, `admin` | صفحة التفاصيل الكاملة للمشروع ومعرض الصور والروابط والتصويت. |
| `/lost-found` | `student`, `professor`, `admin` | منصة المفقودات والموجودات مع المطابقة الجغرافية/النصية الذكية (`تطابق محتمل`) وتأكيد الاسترجاع الحصري للإدارة. |
| `/professor` | `professor` | نقطة الدخول الرئيسية لفضاء الأستاذ (توجيه/عرض أدوات الأستاذ). |
| `/professor/alerts` | `professor` | لوحة نشر الإعلانات وإلغاء الحصص (4 قوالب سريعة + إعلانات الأستاذ فقط + البث لتليغرام). |
| `/professor/booking` | `professor` | منسّق التعويض الذكي لحجز حصص `Rattrapage` في الأوقات الخالية من أي تعارض. |
| `/professor/vault` | `professor` | رفع وإدارة روابط وملاحظات موارد الخزنة التعليمية. |
| `/professor/import` | `professor` | استيراد جدول التوقيت عبر CSV مع معاينة الأخطاء والتحقق الفوري قبل الإدراج. |
| `/api/telegram/broadcast` | `professor` (API محمي بـ Bearer Token) | نقطة نهاية خادم للتحقق من هوية الأستاذ وبث التنبيهات إلى قناة تليغرام الدفعة. |
| `/manifest.webmanifest` | النظام / PWA | ملف بيان تطبيق الويب التقدمي (`Unexus`). |
| `/icon` و`/apple-icon` | النظام / المتصفح | توليد أيقونات `Unexus` الديناميكية بدقة PNG (`64×64` و`180×180`). |
| `/_not-found` | الجميع | صفحة خطأ `404` مخصصة بهوية `Unexus`. |

#### ب. جدول جداول قاعدة البيانات وسياسات الحماية (Supabase Tables & RLS)
| الجدول (`public.*`) | الأعمدة الأساسية | صلاحيات الأدوار (`student` / `professor` / `admin`) |
| :--- | :--- | :--- |
| `unify_profiles` | `id`, `email`, `full_name`, `role` (`student\|professor\|admin`), `group_number`, `created_at` | قراءة للمسجلين؛ إدراج وتحديث للمستخدم على ملفه الشخصي فقط. |
| `timetables` | `id`, `module_code`, `subject`, `session_type`, `group_number`, `day_of_week`, `start_time`, `end_time`, `room`, `professor`, `status`, `status_note`, `updated_at` | قراءة للجميع؛ إدراج وتحديث للأساتذة/المصادقين (الإلغاء، التعويض، واستيراد CSV). |
| `notifications` | `id`, `title`, `body`, `category`, `target_group`, `author_id`, `author_name`, `author_role`, `event_date`, `resource_url`, `template_type`, `created_at` | قراءة للطلبة حسب الفوج؛ نشر وتعديل وحذف للأساتذة على إعلاناتهم. |
| `vault_resources` | `id`, `module_code`, `component_type`, `title`, `resource_url`, `notes`, `author_id`, `author_name`, `is_official`, `created_at` | قراءة للجميع؛ نشر وإدارة رسمية من الأساتذة. |
| `campus_locations` | `id`, `name`, `category`, `description`, `floor_or_zone`, `x_percent`, `y_percent`, `latitude`, `longitude`, `room_code`, `verified_gps`, `updated_at` | قراءة للجميع؛ إدراج/تحديث وحذف (`campus_locations_authenticated_delete`) عبر الالتقاط الميداني للأساتذة والإدارة. |
| `room_pulses` | `id`, `room_code`, `status` (`FREE\|OCCUPIED`), `reporter_id`, `reporter_name`, `created_at`, `expires_at` | قراءة وإدراج للمصادقين؛ حذف حصري للإدارة (`room_pulses_admin_delete`). |
| `projects` | `id`, `title`, `description`, `department`, `academic_year`, `team_members`, `tech_stack`, `demo_url`, `repo_url`, `cover_image_url`, `screenshots`, `author_id`, `upvotes_count`, `featured`, `created_at` | قراءة ونشر وتصويت للجميع؛ حذف حصري للإدارة (`projects_admin_delete`). |
| `lost_items` | `id`, `title`, `description`, `item_type` (`LOST\|FOUND`), `location`, `contact_info`, `image_url`, `status` (`ACTIVE\|RESOLVED`), `latitude`, `longitude`, `author_id`, `author_name`, `category`, `resolved_at`, `created_at` | قراءة وإبلاغ للجميع؛ تأكيد الاسترجاع النهائي والحذف (`lost_items_admin_delete`) حصرياً للإدارة في الواجهة وRLS. |

#### ج. المكونات الأساسية (`src/components/`)
* **`AppShell.tsx`:** الغلاف الموحّد؛ يدير شريط التنقل العائم (5 تبويبات حسب الدور)، رأس الهاتف الثابت (`60px`)، مبدّل الثيم، جرس الإشعارات، شارة الفوج/`فضاء الأستاذ`/`وضع الإدارة`.
* **`UnexusLogo.tsx`:** الشعار المتجهي المتكيف مع الثيمين (`full`, `icon`, `watermark`).
* **`AmbientBackdrop.tsx`:** الخلفية الهندسية المحيطية (الشبكة المتدرجة، الأضواء المتنفسة، والبوصلة الزاوية التي تختفي في صفحات الخريطة).
* **`CampusSatelliteMap.tsx` & `MiniSatellitePicker.tsx`:** محركا `Leaflet` بقناع العزل الثماني `#07245F`، إقفال الحدود والزوم، وروابط `معاينة 3D`.
* **`ProfessorNav.tsx` & `TelegramBroadcastBox.tsx`:** شريط تبويبات الأستاذ ومكون تفعيل ومعاينة/نسخ بث تليغرام.
* **`GroupSelectorModal.tsx` & `OfflineSnapshotBanner.tsx`:** نافذة اختيار الفوج الأولية ولافتة العمل دون اتصال.
* **`SessionCard.tsx` & `NotificationCard.tsx`:** بطاقات عرض الحصص والإعلانات والعداد التنازلي للفروض.
* **`ProjectCard.tsx`, `ProjectDetailModal.tsx`, `SubmitProjectModal.tsx`:** بطاقات ومعاينة ونشر المشاريع (مع أزرار الإدارة).
* **`LostItemCard.tsx` & `ReportLostItemModal.tsx`:** بطاقات البلاغات وشارات التطابق المحتمل ونموذج الإبلاغ المزود بالخريطة المصغرة.

---

### 4. نقاط القوة الهندسية والتنافسية للمشروع (Key Engineering & UX Differentiators)

1. **صمود حقيقي دون إنترنت (Offline-First Resilience):** حفظ اللقطات في `localStorage` داخل `useEffect` يمنح الطالب وصولاً مستمراً لجدول التوقيت والإشعارات وقاعات الحرم حتى داخل المدرجات ضعيفة التغطية، دون أي أخطاء Hydration.
2. **أمان مبني على الأدوار وسياسات RLS:** فصل صارم بين الطالب والأستاذ والإدارة المخفية (`unify_profiles.role` + `auth.uid()` + حماية مسار `/api/telegram/broadcast` برمز Bearer)، مما يمنع العبث ببلاغات المفقودات أو نبض القاعات أو المشاريع.
3. **تكامل مكاني هجين (2D Satellite + 3D Campus):** قفل جغرافي دقيق على القطب الثاني بالأغواط (`POLE2_CAMPUS_POLYGON`) مع إزالة الدبابيس الوهمية وربط مباشر بالمباني والقاعات في الخريطة ثلاثية الأبعاد عبر `returnUrl` و`focus`.
4. **أتمتة مؤسسية للأساتذة:** مستورد CSV في 60 ثانية، منسّق تعويض خالٍ من التعارضات، وبث موحّد لقناة تليغرام الدفعة مع معاينة ونسخ بضغطة واحدة.
5. **نظام تصميم CLARO المزدوج والحركة المحيطية:** تجربة بصرية عالية الحرفية تدعم الثيمين الفاتح والداكن بدون إجهاد بصري، مع تناسق كامل على شاشات الهواتف (`375px`) وخلو تام من التمرير الأفقي.
