/**
 * Placeholder job posts until the jobs API exists (PLAN.md Phase 5).
 * The shape follows the planned `job_posts` table. Rich-text fields (TipTap JSON in the
 * database) are plain paragraphs and bullet lists here. Replace this file with calls to
 * GET /api/v1/jobs and GET /api/v1/jobs/:slug once the backend serves them.
 */

import type { Locale } from '@/i18n/routing'

export type EmploymentType = 'full_time' | 'part_time' | 'contract' | 'internship'
export type JobStatus = 'draft' | 'open' | 'closed'
export type Department = 'operations' | 'engineering' | 'customer_service' | 'it' | 'administration'

type Localized<T> = Record<Locale, T>

export type JobPost = {
  slug: string
  title: Localized<string>
  department: Department
  location: Localized<string>
  employmentType: EmploymentType
  /** Paragraphs */
  description: Localized<string[]>
  /** Bullet points */
  requirements: Localized<string[]>
  vacancies: number
  status: JobStatus
  /** ISO 8601, Cairo time */
  opensAt: string
  closesAt: string
}

export const EMPLOYMENT_TYPES: EmploymentType[] = ['full_time', 'part_time', 'contract', 'internship']
export const DEPARTMENTS: Department[] = ['operations', 'engineering', 'customer_service', 'it', 'administration']

const JOBS: JobPost[] = [
  {
    slug: 'train-operator-line-3',
    title: { en: 'Train Operator, Line 3', ar: 'سائق قطار – الخط الثالث' },
    department: 'operations',
    location: { en: 'Adly Mansour Depot, Line 3', ar: 'ورشة عدلي منصور – الخط الثالث' },
    employmentType: 'full_time',
    description: {
      en: [
        'Drive Line 3 trains safely and on time between Adly Mansour and Kit Kat, following signalling rules and operating procedures. You will complete a paid training programme and get your driving licence before you carry passengers.',
        'Operators work rotating shifts, including early mornings, nights, weekends and public holidays.',
      ],
      ar: [
        'قيادة قطارات الخط الثالث بأمان وفي المواعيد المحددة بين عدلي منصور والكيت كات، مع الالتزام بقواعد الإشارات وإجراءات التشغيل. ستحصل على برنامج تدريبي مدفوع الأجر وترخيص القيادة قبل بدء الخدمة مع الركاب.',
        'يعمل السائقون بنظام الورديات المتناوبة، بما في ذلك الفترات الصباحية المبكرة والليلية وعطلات نهاية الأسبوع والعطلات الرسمية.',
      ],
    },
    requirements: {
      en: [
        'Industrial secondary school diploma or higher',
        'Aged 21 to 35',
        'Pass the medical, eyesight and aptitude tests',
        'Completed or exempted from military service (male applicants)',
        'Willing to work rotating shifts',
      ],
      ar: [
        'دبلوم المدارس الثانوية الصناعية أو مؤهل أعلى',
        'السن من 21 إلى 35 عامًا',
        'اجتياز الكشف الطبي وفحص النظر واختبارات القدرات',
        'أداء الخدمة العسكرية أو الإعفاء منها (للمتقدمين الذكور)',
        'الاستعداد للعمل بنظام الورديات المتناوبة',
      ],
    },
    vacancies: 12,
    status: 'open',
    opensAt: '2026-12-01T00:00:00+02:00',
    closesAt: '2027-01-31T23:59:59+02:00',
  },
  {
    slug: 'signalling-maintenance-engineer',
    title: { en: 'Signalling Maintenance Engineer', ar: 'مهندس صيانة إشارات' },
    department: 'engineering',
    location: { en: 'Cairo (Lines 1 and 2)', ar: 'القاهرة (الخطان الأول والثاني)' },
    employmentType: 'full_time',
    description: {
      en: [
        'Inspect, maintain and fix faults in the signalling and train protection systems on Lines 1 and 2, so trains keep running safely and on time.',
        'You will plan preventive maintenance, respond to faults day and night, and keep accurate maintenance records.',
      ],
      ar: [
        'فحص وصيانة أنظمة الإشارات وحماية القطارات على الخطين الأول والثاني وإصلاح أعطالها، لضمان سير القطارات بأمان وانتظام.',
        'ستتولى تخطيط الصيانة الوقائية والاستجابة للأعطال ليلًا ونهارًا والاحتفاظ بسجلات صيانة دقيقة.',
      ],
    },
    requirements: {
      en: [
        'Bachelor’s degree in electrical, electronics or communications engineering',
        'At least 3 years’ experience in railway signalling or industrial control systems',
        'Good English for reading technical documents',
        'Available for night work and on-call duty',
        'Member of the Egyptian Engineers Syndicate',
      ],
      ar: [
        'بكالوريوس الهندسة الكهربائية أو الإلكترونية أو الاتصالات',
        'خبرة لا تقل عن 3 سنوات في أنظمة إشارات السكك الحديدية أو أنظمة التحكم الصناعي',
        'إجادة اللغة الإنجليزية لقراءة الوثائق الفنية',
        'الاستعداد للعمل الليلي والمناوبات',
        'عضوية نقابة المهندسين المصرية',
      ],
    },
    vacancies: 4,
    status: 'open',
    opensAt: '2026-12-10T00:00:00+02:00',
    closesAt: '2027-01-20T23:59:59+02:00',
  },
  {
    slug: 'station-customer-service-agent',
    title: { en: 'Station Customer Service Agent', ar: 'موظف خدمة عملاء بالمحطات' },
    department: 'customer_service',
    location: { en: 'Stations across Greater Cairo', ar: 'محطات مختلفة بالقاهرة الكبرى' },
    employmentType: 'full_time',
    description: {
      en: [
        'Be the first point of contact for passengers: help them buy tickets and subscriptions, plan journeys and find their way around the station.',
        'Assist passengers with disabilities, older passengers and families, and report incidents to the station supervisor.',
      ],
      ar: [
        'كن أول من يستقبل الركاب: ساعدهم في شراء التذاكر والاشتراكات وتخطيط رحلاتهم والتنقل داخل المحطة.',
        'قدّم المساعدة لذوي الإعاقة وكبار السن والعائلات، وأبلغ مشرف المحطة بأي حوادث.',
      ],
    },
    requirements: {
      en: [
        'University degree or above-intermediate qualification',
        'Excellent spoken Arabic; English is a plus',
        'Patient, polite and calm under pressure',
        'Willing to work shifts at any station',
      ],
      ar: [
        'مؤهل عالٍ أو فوق متوسط',
        'مهارات تواصل ممتازة باللغة العربية، وإجادة الإنجليزية ميزة إضافية',
        'الصبر واللباقة والهدوء تحت الضغط',
        'الاستعداد للعمل بنظام الورديات في أي محطة',
      ],
    },
    vacancies: 25,
    status: 'open',
    opensAt: '2026-12-15T00:00:00+02:00',
    closesAt: '2027-02-15T23:59:59+02:00',
  },
  {
    slug: 'traction-power-technician',
    title: { en: 'Traction Power Technician', ar: 'فني كهرباء جر' },
    department: 'engineering',
    location: { en: 'El-Mounib Depot, Line 2', ar: 'ورشة المنيب – الخط الثاني' },
    employmentType: 'full_time',
    description: {
      en: [
        'Maintain the substations and third-rail power supply that run Line 2 trains.',
        'You will carry out scheduled inspections, isolate equipment safely for maintenance and repair faults on medium- and low-voltage equipment.',
      ],
      ar: [
        'صيانة محطات المحولات ومنظومة القضيب الثالث التي تغذي قطارات الخط الثاني بالكهرباء.',
        'ستقوم بالفحوصات الدورية وعزل المعدات بأمان أثناء الصيانة وإصلاح أعطال معدات الجهد المتوسط والمنخفض.',
      ],
    },
    requirements: {
      en: [
        'Industrial secondary school diploma (electrical) or industrial institute diploma',
        'At least 2 years’ experience in electrical maintenance',
        'Knowledge of electrical safety and isolation procedures',
        'Physically fit for field work',
      ],
      ar: [
        'دبلوم المدارس الثانوية الصناعية (قسم كهرباء) أو معهد فني صناعي',
        'خبرة لا تقل عن عامين في الصيانة الكهربائية',
        'معرفة بقواعد السلامة الكهربائية وإجراءات العزل',
        'لياقة بدنية مناسبة للعمل الميداني',
      ],
    },
    vacancies: 8,
    status: 'open',
    opensAt: '2026-12-05T00:00:00+02:00',
    closesAt: '2027-01-10T23:59:59+02:00',
  },
  {
    slug: 'software-developer-passenger-information',
    title: { en: 'Software Developer, Passenger Information', ar: 'مطور برمجيات – أنظمة معلومات الركاب' },
    department: 'it',
    location: { en: 'Head office, Cairo', ar: 'المقر الرئيسي، القاهرة' },
    employmentType: 'contract',
    description: {
      en: [
        'Build and maintain the systems that tell passengers what is happening: station displays, service alerts, the website and the route planner. You will work with operations staff to turn live service information into clear messages in Arabic and English.',
        'This is a 12-month contract, with the option to renew.',
      ],
      ar: [
        'تطوير وصيانة الأنظمة التي تُطلع الركاب على حالة الخدمة: شاشات المحطات وتنبيهات الخدمة والموقع الإلكتروني ومخطط الرحلات. ستعمل مع فرق التشغيل لتحويل معلومات الخدمة الفورية إلى رسائل واضحة بالعربية والإنجليزية.',
        'عقد لمدة 12 شهرًا قابل للتجديد.',
      ],
    },
    requirements: {
      en: [
        'Bachelor’s degree in computer science, engineering or a related field',
        'At least 2 years building web applications with TypeScript',
        'Experience with PostgreSQL and REST APIs',
        'Understanding of accessibility and right-to-left (Arabic) interfaces',
      ],
      ar: [
        'بكالوريوس علوم الحاسب أو الهندسة أو مجال ذي صلة',
        'خبرة عامين على الأقل في تطوير تطبيقات الويب باستخدام TypeScript',
        'خبرة في PostgreSQL وواجهات REST البرمجية',
        'فهم لمعايير إتاحة الوصول وواجهات الكتابة من اليمين إلى اليسار',
      ],
    },
    vacancies: 2,
    status: 'open',
    opensAt: '2026-12-18T00:00:00+02:00',
    closesAt: '2027-01-25T23:59:59+02:00',
  },
  {
    slug: 'engineering-summer-internship-2027',
    title: { en: 'Engineering Summer Internship 2027', ar: 'برنامج التدريب الصيفي للمهندسين 2027' },
    department: 'engineering',
    location: { en: 'Depots and stations, Cairo', ar: 'ورش ومحطات المترو، القاهرة' },
    employmentType: 'internship',
    description: {
      en: [
        'An eight-week summer programme for engineering students. Interns rotate through rolling stock, signalling, power and track maintenance, working alongside Cairo Metro engineers on real projects.',
        'The internship runs from July to August 2027. A transport allowance is paid.',
      ],
      ar: [
        'برنامج صيفي لمدة ثمانية أسابيع لطلاب كليات الهندسة. يتنقل المتدربون بين أقسام صيانة القطارات والإشارات والكهرباء والسكة، ويعملون جنبًا إلى جنب مع مهندسي مترو القاهرة في مشروعات حقيقية.',
        'يمتد التدريب من يوليو إلى أغسطس 2027، مع صرف بدل انتقال.',
      ],
    },
    requirements: {
      en: [
        'Third- or fourth-year student in electrical, mechanical, civil or communications engineering',
        'Good academic record',
        'Available full time for the whole programme',
      ],
      ar: [
        'طالب بالفرقة الثالثة أو الرابعة بأقسام الهندسة الكهربائية أو الميكانيكية أو المدنية أو الاتصالات',
        'تقدير دراسي جيد',
        'التفرغ الكامل طوال مدة البرنامج',
      ],
    },
    vacancies: 30,
    status: 'open',
    opensAt: '2026-12-15T00:00:00+02:00',
    closesAt: '2027-03-31T23:59:59+02:00',
  },
  {
    slug: 'ticket-office-clerk-part-time',
    title: { en: 'Ticket Office Clerk (Part-time)', ar: 'موظف شباك تذاكر (دوام جزئي)' },
    department: 'customer_service',
    location: { en: 'Line 3 stations', ar: 'محطات الخط الثالث' },
    employmentType: 'part_time',
    description: {
      en: [
        'Sell tickets and subscription cards, take cash and card payments accurately, and help passengers choose the right ticket.',
        'Shifts are 4 to 6 hours, in the morning or evening.',
      ],
      ar: [
        'بيع التذاكر وكروت الاشتراك، وتحصيل المدفوعات النقدية والإلكترونية بدقة، ومساعدة الركاب في اختيار التذكرة المناسبة.',
        'مدة الوردية من 4 إلى 6 ساعات، صباحية أو مسائية.',
      ],
    },
    requirements: {
      en: ['Intermediate qualification or higher', 'Accurate with numbers and cash', 'Basic computer skills'],
      ar: ['مؤهل متوسط على الأقل', 'الدقة في الحسابات والتعامل مع النقدية', 'مهارات أساسية في استخدام الحاسب'],
    },
    vacancies: 10,
    status: 'open',
    opensAt: '2026-12-20T00:00:00+02:00',
    closesAt: '2027-02-01T23:59:59+02:00',
  },
  {
    slug: 'procurement-officer',
    title: { en: 'Procurement Officer', ar: 'أخصائي مشتريات' },
    department: 'administration',
    location: { en: 'Head office, Cairo', ar: 'المقر الرئيسي، القاهرة' },
    employmentType: 'full_time',
    description: {
      en: [
        'Buy spare parts, equipment and services in line with the Public Procurement Law (No. 182 of 2018).',
        'You will prepare tenders, evaluate offers and follow up with suppliers on delivery.',
      ],
      ar: [
        'إدارة عمليات شراء قطع الغيار والمعدات والخدمات وفقًا لقانون التعاقدات الحكومية رقم 182 لسنة 2018.',
        'ستتولى إعداد المناقصات وتقييم العروض ومتابعة التوريد مع الموردين.',
      ],
    },
    requirements: {
      en: [
        'Bachelor’s degree in commerce or business administration',
        'At least 3 years’ experience in procurement, preferably in the public sector',
        'Knowledge of Law No. 182 of 2018',
        'Good Excel skills',
      ],
      ar: [
        'بكالوريوس التجارة أو إدارة الأعمال',
        'خبرة لا تقل عن 3 سنوات في المشتريات، ويُفضل في القطاع الحكومي',
        'معرفة بقانون التعاقدات الحكومية رقم 182 لسنة 2018',
        'إجادة استخدام Excel',
      ],
    },
    vacancies: 1,
    status: 'open',
    opensAt: '2026-12-12T00:00:00+02:00',
    closesAt: '2027-01-15T23:59:59+02:00',
  },
  {
    // Closed: not listed and its page returns 404, like the planned public API (open jobs only)
    slug: 'senior-accountant',
    title: { en: 'Senior Accountant', ar: 'محاسب أول' },
    department: 'administration',
    location: { en: 'Head office, Cairo', ar: 'المقر الرئيسي، القاهرة' },
    employmentType: 'full_time',
    description: {
      en: ['Prepare monthly accounts and support the annual budget.'],
      ar: ['إعداد الحسابات الشهرية والمساهمة في إعداد الموازنة السنوية.'],
    },
    requirements: {
      en: ['Bachelor’s degree in commerce (accounting)', 'At least 5 years’ experience'],
      ar: ['بكالوريوس التجارة (شعبة محاسبة)', 'خبرة لا تقل عن 5 سنوات'],
    },
    vacancies: 1,
    status: 'closed',
    opensAt: '2026-10-01T00:00:00+02:00',
    closesAt: '2026-11-15T23:59:59+02:00',
  },
]

/** Open jobs, closing soonest first */
export function getOpenJobs(): JobPost[] {
  return JOBS.filter((job) => job.status === 'open').sort((a, b) => a.closesAt.localeCompare(b.closesAt))
}

export function getOpenJob(slug: string): JobPost | undefined {
  return JOBS.find((job) => job.slug === slug && job.status === 'open')
}

/** Day-first dates in both languages, like the home page (31 January 2027), in Cairo time */
export function formatJobDate(iso: string, locale: Locale) {
  return new Intl.DateTimeFormat(locale === 'en' ? 'en-GB' : 'ar', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Africa/Cairo',
  }).format(new Date(iso))
}
