/**
 * Qalamdan (قلمدان) - Mock Data Store, JSON Loader & Business Rules Engine
 * Entities: User, Category, Article, ReviewAssignment, Review (Phase 1 ERD)
 * Supports localStorage + window.name mirror for cross-browser file:// compatibility (Firefox/Safari/Chrome/Edge).
 */

const QalamdanData = (function () {
  const STORAGE_KEY = "qalamdan_db_v5";
  const WIN_PREFIX = "QALAMDAN_TAB_STATE_V5:";
  const MIN_REPLACE_DAYS = 15;

  // Fallback seed synced 1-to-1 with data/*.json for direct file:// opening
  const EMBEDDED_SEED = {
  "users": [
    {
      "id": 1,
      "email": "admin@qalamdan.ir",
      "password": "Admin@1234",
      "full_name": "دکتر مریم رضایی",
      "role": "ADMIN",
      "expertise": "مدیریت سیستم‌های اطلاعاتی و علم‌سنجی",
      "affiliation": "دانشگاه صنعتی شریف",
      "is_active": true,
      "created_at": "2026-01-10T08:30:00Z"
    },
    {
      "id": 2,
      "email": "author@qalamdan.ir",
      "password": "Author@1234",
      "full_name": "دکتر علی محمدی",
      "role": "AUTHOR",
      "expertise": "هوش مصنوعی و یادگیری ماشین",
      "affiliation": "دانشگاه تهران",
      "is_active": true,
      "created_at": "2026-01-15T10:00:00Z"
    },
    {
      "id": 3,
      "email": "reviewer1@qalamdan.ir",
      "password": "Review@1234",
      "full_name": "دکتر سارا کریمی",
      "role": "REVIEWER",
      "expertise": "امنیت شبکه و رمزنگاری",
      "affiliation": "دانشگاه صنعتی امیرکبیر",
      "is_active": true,
      "created_at": "2026-01-18T11:20:00Z"
    },
    {
      "id": 4,
      "email": "reviewer2@qalamdan.ir",
      "password": "Review@1234",
      "full_name": "دکتر حسین تقوی",
      "role": "REVIEWER",
      "expertise": "مهندسی نرم‌افزار و معماری وب",
      "affiliation": "دانشگاه علم و صنعت ایران",
      "is_active": true,
      "created_at": "2026-01-20T09:45:00Z"
    },
    {
      "id": 5,
      "email": "reviewer3@qalamdan.ir",
      "password": "Review@1234",
      "full_name": "دکتر نرگس احمدی",
      "role": "REVIEWER",
      "expertise": "پردازش زبان طبیعی و داده‌کاوی",
      "affiliation": "دانشگاه شهید بهشتی",
      "is_active": true,
      "created_at": "2026-02-01T14:15:00Z"
    },
    {
      "id": 6,
      "email": "author2@qalamdan.ir",
      "password": "Author@1234",
      "full_name": "مهندس رضا جلالی",
      "role": "AUTHOR",
      "expertise": "اینترنت اشیا و سامانه‌های نهفته",
      "affiliation": "دانشگاه صنعتی اصفهان",
      "is_active": true,
      "created_at": "2026-02-08T16:00:00Z"
    },
    {
      "id": 7,
      "email": "inactive@qalamdan.ir",
      "password": "User@1234",
      "full_name": "فرهاد ناصری",
      "role": "AUTHOR",
      "expertise": "پایگاه داده و سیستم‌های توزیع‌شده",
      "affiliation": "دانشگاه فردوسی مشهد",
      "is_active": false,
      "created_at": "2026-02-12T12:00:00Z"
    }
  ],
  "categories": [
    {
      "id": 1,
      "title": "هوش مصنوعی و یادگیری ماشین",
      "description": "پژوهش‌های مرتبط با یادگیری عمیق، شبکه‌های عصبی، بینایی ماشین و سامانه‌های هوشمند.",
      "is_active": true
    },
    {
      "id": 2,
      "title": "مهندسی نرم‌افزار و وب",
      "description": "معماری نرم‌افزار، طراحی رابط کاربری، مهندسی نیازمندی‌ها و سامانه‌های تحت وب.",
      "is_active": true
    },
    {
      "id": 3,
      "title": "امنیت اطلاعات و شبکه‌های رایانه‌ای",
      "description": "رمزنگاری، احراز هویت، امنیت برنامه‌های کاربردی و حفاظت از زیرساخت‌های شبکه.",
      "is_active": true
    },
    {
      "id": 4,
      "title": "پردازش زبان طبیعی و داده‌کاوی",
      "description": "تحلیل متون فارسی، استخراج دانش، بازیابی اطلاعات و مدل‌های زبانی.",
      "is_active": true
    },
    {
      "id": 5,
      "title": "اینترنت اشیا و محاسبات ابری",
      "description": "شبکه‌های حسگر، محاسبات لبه‌ای، بهینه‌سازی مصرف انرژی و زیرساخت‌های ابری.",
      "is_active": true
    },
    {
      "id": 6,
      "title": "معماری رایانه و سخت‌افزار",
      "description": "طراحی مدارهای دیجیتال، پردازنده‌های کم‌مصرف و سامانه‌های نهفته.",
      "is_active": true
    }
  ],
  "articles": [
    {
      "id": 1,
      "author_id": 2,
      "category_id": 1,
      "title": "ارزیابی مدل‌های ترنسفورمر سبک برای تحلیل احساسات متون علمی فارسی",
      "abstract": "در این پژوهش، کارایی مدل‌های ترنسفورمر فشرده‌شده در تحلیل نگرش و احساسات متون علمی فارسی بررسی شده است. نتایج آزمایش روی مجموعه داده‌ای شامل ۱۲ هزار چکیده دانشگاهی نشان می‌دهد که استفاده از تقطیر دانش می‌تواند زمان استنتاج را تا ۴۸ درصد کاهش دهد و در عین حال دقت طبقه‌بندی را بالای ۹۱ درصد حفظ کند.",
      "keywords": "ترنسفورمر سبک، پردازش زبان فارسی، تحلیل احساسات، تقطیر دانش",
      "external_link": "https://doi.org/10.22000/qalamdan.2026.101",
      "response_letter": "",
      "status": "ACCEPTED",
      "created_at": "2026-09-01T09:00:00Z",
      "submitted_at": "2026-09-03T11:30:00Z",
      "final_decision_at": "2026-09-18T14:20:00Z",
      "status_history": [
        {
          "status": "DRAFT",
          "timestamp": "2026-09-01T09:00:00Z",
          "note": "ایجاد پیش‌نویس مقاله"
        },
        {
          "status": "PENDING_ASSIGNMENT",
          "timestamp": "2026-09-03T11:30:00Z",
          "note": "ارسال نهایی توسط نویسنده"
        },
        {
          "status": "UNDER_REVIEW",
          "timestamp": "2026-09-05T10:00:00Z",
          "note": "تخصیص ۲ داور توسط مدیر سامانه"
        },
        {
          "status": "ACCEPTED",
          "timestamp": "2026-09-18T14:20:00Z",
          "note": "پذیرش نهایی و انتشار در آرشیو عمومی"
        }
      ]
    },
    {
      "id": 2,
      "author_id": 6,
      "category_id": 3,
      "title": "پروتکل احراز هویت چندعاملی مقاوم در برابر حملات میانی در شبکه‌های دانشگاهی",
      "abstract": "با گسترش سامانه‌های آموزش مجازی و پژوهش آنلاین، حفاظت از نشست‌های کاربری اهمیت دوچندان یافته است. در این مقاله پروتکلی سبک مبتنی بر توکن‌های کوتاه‌مدت و کلیدهای جلسه پویا معرفی می‌شود که بدون تحمیل سربار محاسباتی سنگین، مقاومت بالایی در برابر حملات بازپخش و مرد میانی فراهم می‌کند.",
      "keywords": "احراز هویت چندعاملی، امنیت شبکه، توکن جلسه، شبکه‌های دانشگاهی",
      "external_link": "https://doi.org/10.22000/qalamdan.2026.102",
      "response_letter": "",
      "status": "ACCEPTED",
      "created_at": "2026-09-10T08:15:00Z",
      "submitted_at": "2026-09-12T10:00:00Z",
      "final_decision_at": "2026-09-25T16:10:00Z",
      "status_history": [
        {
          "status": "DRAFT",
          "timestamp": "2026-09-10T08:15:00Z",
          "note": "ایجاد پیش‌نویس مقاله"
        },
        {
          "status": "PENDING_ASSIGNMENT",
          "timestamp": "2026-09-12T10:00:00Z",
          "note": "ارسال نهایی توسط نویسنده"
        },
        {
          "status": "UNDER_REVIEW",
          "timestamp": "2026-09-14T09:30:00Z",
          "note": "تخصیص ۲ داور توسط مدیر سامانه"
        },
        {
          "status": "ACCEPTED",
          "timestamp": "2026-09-25T16:10:00Z",
          "note": "پذیرش نهایی و انتشار در آرشیو عمومی"
        }
      ]
    },
    {
      "id": 3,
      "author_id": 2,
      "category_id": 2,
      "title": "الگوهای معماری سه‌لایه و بهینه‌سازی کوئری‌های رابطه‌ای در سامانه‌های تحت وب",
      "abstract": "این مقاله به بررسی راهکارهای کاهش کوئری‌های تکراری و طراحی استاندارد لایه‌های ارائه، منطق کسب‌وکار و دسترسی به داده در برنامه‌های وب دانشگاهی می‌پردازد. ارزیابی عملی روی پایگاه داده رابطه‌ای نشان داد استفاده از ایندکس‌گذاری هدفمند و بارگذاری پیش‌دستانه زمان پاسخ سرویس‌ها را تا ۶۲ درصد بهبود می‌بخشد.",
      "keywords": "معماری سه‌لایه، بهینه‌سازی کوئری، پایگاه داده رابطه‌ای، مهندسی وب",
      "external_link": "https://doi.org/10.22000/qalamdan.2026.103",
      "response_letter": "",
      "status": "ACCEPTED",
      "created_at": "2026-10-01T12:00:00Z",
      "submitted_at": "2026-10-02T14:00:00Z",
      "final_decision_at": "2026-10-14T11:45:00Z",
      "status_history": [
        {
          "status": "DRAFT",
          "timestamp": "2026-10-01T12:00:00Z",
          "note": "ایجاد پیش‌نویس مقاله"
        },
        {
          "status": "PENDING_ASSIGNMENT",
          "timestamp": "2026-10-02T14:00:00Z",
          "note": "ارسال نهایی توسط نویسنده"
        },
        {
          "status": "UNDER_REVIEW",
          "timestamp": "2026-10-04T08:00:00Z",
          "note": "تخصیص ۲ داور توسط مدیر سامانه"
        },
        {
          "status": "ACCEPTED",
          "timestamp": "2026-10-14T11:45:00Z",
          "note": "پذیرش نهایی و انتشار در آرشیو عمومی"
        }
      ]
    },
    {
      "id": 4,
      "author_id": 3,
      "category_id": 4,
      "title": "استخراج خودکار کلیدواژه‌های تخصصی از چکیده‌های پژوهشی با رویکرد گراف‌محور",
      "abstract": "تولید کلیدواژه‌های دقیق نقش کلیدی در نمایه‌سازی و بازیابی مقالات علمی دارد. در این مطالعه الگوریتمی مبتنی بر گراف هم‌رخدادی واژگان و وزن‌دهی معنایی برای متون فارسی پیشنهاد شده که در مقایسه با روش‌های آماری سنتی، معیار F1 را به میزان ۹.۴ درصد ارتقا می‌دهد.",
      "keywords": "استخراج کلیدواژه، گراف هم‌رخدادی، بازیابی اطلاعات، چکیده‌های فارسی",
      "external_link": "https://doi.org/10.22000/qalamdan.2026.104",
      "response_letter": "",
      "status": "ACCEPTED",
      "created_at": "2026-10-10T09:30:00Z",
      "submitted_at": "2026-10-11T15:00:00Z",
      "final_decision_at": "2026-10-24T13:00:00Z",
      "status_history": [
        {
          "status": "DRAFT",
          "timestamp": "2026-10-10T09:30:00Z",
          "note": "ایجاد پیش‌نویس مقاله"
        },
        {
          "status": "PENDING_ASSIGNMENT",
          "timestamp": "2026-10-11T15:00:00Z",
          "note": "ارسال نهایی توسط نویسنده"
        },
        {
          "status": "UNDER_REVIEW",
          "timestamp": "2026-10-13T10:15:00Z",
          "note": "تخصیص ۲ داور توسط مدیر سامانه"
        },
        {
          "status": "ACCEPTED",
          "timestamp": "2026-10-24T13:00:00Z",
          "note": "پذیرش نهایی و انتشار در آرشیو عمومی"
        }
      ]
    },
    {
      "id": 5,
      "author_id": 2,
      "category_id": 1,
      "title": "تشخیص ناهنجاری در ترافیک سامانه‌های ابری با ترکیب شبکه‌های عصبی بازگشتی",
      "abstract": "تشخیص به‌موقع رفتارهای غیرعادی در زیرساخت‌های ابری از بروز اختلال در سرویس‌ها جلوگیری می‌کند. در این پژوهش معماری ترکیبی مبتنی بر شبکه‌های GRU و مکانیزم توجه ارائه شده و دقت تشخیص روی مجموعه داده‌های شبیه‌سازی‌شده ارزیابی گردیده است.",
      "keywords": "تشخیص ناهنجاری، محاسبات ابری، شبکه‌های عصبی بازگشتی، مکانیزم توجه",
      "external_link": "https://example.org/papers/cloud-anomaly-v1",
      "response_letter": "",
      "status": "REVISION_REQUIRED",
      "created_at": "2026-10-25T10:00:00Z",
      "submitted_at": "2026-10-27T11:00:00Z",
      "final_decision_at": "2026-11-10T15:30:00Z",
      "status_history": [
        {
          "status": "DRAFT",
          "timestamp": "2026-10-25T10:00:00Z",
          "note": "ایجاد پیش‌نویس مقاله"
        },
        {
          "status": "PENDING_ASSIGNMENT",
          "timestamp": "2026-10-27T11:00:00Z",
          "note": "ارسال نهایی توسط نویسنده"
        },
        {
          "status": "UNDER_REVIEW",
          "timestamp": "2026-10-29T09:00:00Z",
          "note": "تخصیص ۲ داور توسط مدیر سامانه"
        },
        {
          "status": "REVISION_REQUIRED",
          "timestamp": "2026-11-10T15:30:00Z",
          "note": "اعلام نظر مدیر: نیازمند اصلاح بر اساس بازخورد داوران"
        }
      ]
    },
    {
      "id": 6,
      "author_id": 2,
      "category_id": 2,
      "title": "طراحی رابط کاربری دسترس‌پذیر و راست‌چین برای پورتال‌های آموزشی دانشگاهی",
      "abstract": "دسترس‌پذیری و خوانایی در سامانه‌های فارسی‌زبان دانشگاهی اغلب کمتر از استانداردهای جهانی مورد توجه قرار می‌گیرد. این مقاله چارچوبی عملی مبتنی بر استاندارد WCAG 2.1 و اصول تایپوگرافی فارسی برای طراحی رابط‌های کاربری واکنش‌گرا ارائه می‌دهد.",
      "keywords": "دسترس‌پذیری وب، طراحی راست‌چین، تجربه کاربری، پورتال دانشگاهی",
      "external_link": "https://example.org/papers/rtl-accessibility",
      "response_letter": "",
      "status": "UNDER_REVIEW",
      "created_at": "2026-11-05T08:40:00Z",
      "submitted_at": "2026-11-06T12:15:00Z",
      "final_decision_at": null,
      "status_history": [
        {
          "status": "DRAFT",
          "timestamp": "2026-11-05T08:40:00Z",
          "note": "ایجاد پیش‌نویس مقاله"
        },
        {
          "status": "PENDING_ASSIGNMENT",
          "timestamp": "2026-11-06T12:15:00Z",
          "note": "ارسال نهایی توسط نویسنده"
        },
        {
          "status": "UNDER_REVIEW",
          "timestamp": "2026-11-08T10:00:00Z",
          "note": "تخصیص ۲ داور توسط مدیر سامانه"
        }
      ]
    },
    {
      "id": 7,
      "author_id": 6,
      "category_id": 5,
      "title": "بهینه‌سازی مصرف انرژی در گره‌های حسگر اینترنت اشیا با الگوریتم‌های فراابتکاری",
      "abstract": "محدودیت منبع تغذیه یکی از چالش‌های اصلی در شبکه‌های حسگر بی‌سیم است. در این مطالعه روش خوشه‌بندی تطبیقی با الگوریتم بهینه‌سازی گرگ خاکستری پیاده‌سازی شده که طول عمر شبکه را در سناریوهای پرتراکم تا ۲۷ درصد افزایش می‌دهد.",
      "keywords": "اینترنت اشیا، بهینه‌سازی انرژی، الگوریتم فراابتکاری، شبکه‌های حسگر",
      "external_link": "https://example.org/papers/iot-energy-gwo",
      "response_letter": "",
      "status": "UNDER_REVIEW",
      "created_at": "2026-11-09T11:20:00Z",
      "submitted_at": "2026-11-10T09:00:00Z",
      "final_decision_at": null,
      "status_history": [
        {
          "status": "DRAFT",
          "timestamp": "2026-11-09T11:20:00Z",
          "note": "ایجاد پیش‌نویس مقاله"
        },
        {
          "status": "PENDING_ASSIGNMENT",
          "timestamp": "2026-11-10T09:00:00Z",
          "note": "ارسال نهایی توسط نویسنده"
        },
        {
          "status": "UNDER_REVIEW",
          "timestamp": "2026-11-12T14:00:00Z",
          "note": "تخصیص ۲ داور توسط مدیر سامانه (هر دو داوری تکمیل شده است)"
        }
      ]
    },
    {
      "id": 8,
      "author_id": 2,
      "category_id": 4,
      "title": "مقایسه روش‌های نمایه‌سازی معنایی در آرشیوهای مقالات علمی",
      "abstract": "جست‌وجوی مبتنی بر تطبیق دقیق واژگان در آرشیوهای علمی اغلب باعث از دست رفتن منابع مرتبط می‌شود. در این تحقیق سه رویکرد نمایه‌سازی معنایی برداری روی مجموعه مقالات فارسی مقایسه شده و موازنه میان دقت بازیابی و هزینه ذخیره‌سازی تحلیل می‌گردد.",
      "keywords": "نمایه‌سازی معنایی، جست‌وجوی برداری، آرشیو مقالات، بازیابی اطلاعات",
      "external_link": "https://example.org/papers/semantic-indexing",
      "response_letter": "",
      "status": "PENDING_ASSIGNMENT",
      "created_at": "2026-11-20T10:10:00Z",
      "submitted_at": "2026-11-22T16:30:00Z",
      "final_decision_at": null,
      "status_history": [
        {
          "status": "DRAFT",
          "timestamp": "2026-11-20T10:10:00Z",
          "note": "ایجاد پیش‌نویس مقاله"
        },
        {
          "status": "PENDING_ASSIGNMENT",
          "timestamp": "2026-11-22T16:30:00Z",
          "note": "ارسال نهایی و در انتظار تخصیص داور"
        }
      ]
    },
    {
      "id": 9,
      "author_id": 3,
      "category_id": 3,
      "title": "تحلیل آسیب‌پذیری‌های نشست در برنامه‌های تک‌صفحه‌ای مدرن",
      "abstract": "نگهداری نادرست توکن‌های دسترسی در سمت کاربر می‌تواند منجر به ربوده‌شدن نشست شود. این مقاله الگوهای ایمن ذخیره‌سازی توکن، محافظت در برابر XSS و سیاست‌های انقضای نشست را در برنامه‌های وب مدرن بررسی می‌کند.",
      "keywords": "امنیت نشست، XSS، برنامه‌های تک‌صفحه‌ای، مدیریت توکن",
      "external_link": "https://example.org/papers/spa-session-security",
      "response_letter": "",
      "status": "PENDING_ASSIGNMENT",
      "created_at": "2026-11-25T13:00:00Z",
      "submitted_at": "2026-11-26T09:45:00Z",
      "final_decision_at": null,
      "status_history": [
        {
          "status": "DRAFT",
          "timestamp": "2026-11-25T13:00:00Z",
          "note": "ایجاد پیش‌نویس مقاله"
        },
        {
          "status": "PENDING_ASSIGNMENT",
          "timestamp": "2026-11-26T09:45:00Z",
          "note": "ارسال نهایی و در انتظار تخصیص داور"
        }
      ]
    },
    {
      "id": 10,
      "author_id": 2,
      "category_id": 2,
      "title": "بررسی شاخص‌های تجربه کاربری در سامانه‌های داوری همتا",
      "abstract": "در این پیش‌نویس پژوهشی، چالش‌های تعامل نویسندگان و داوران با سامانه‌های مدیریت نشریات بررسی شده و پیشنهادهایی برای ساده‌سازی گردش کار ثبت و پیگیری مقالات ارائه می‌شود.",
      "keywords": "تجربه کاربری، داوری همتا، سامانه‌های علمی، طراحی تعاملی",
      "external_link": "https://example.org/papers/peer-review-ux-draft",
      "response_letter": "",
      "status": "DRAFT",
      "created_at": "2026-12-01T15:20:00Z",
      "submitted_at": null,
      "final_decision_at": null,
      "status_history": [
        {
          "status": "DRAFT",
          "timestamp": "2026-12-01T15:20:00Z",
          "note": "ایجاد پیش‌نویس اولیه توسط نویسنده"
        }
      ]
    },
    {
      "id": 11,
      "author_id": 6,
      "category_id": 5,
      "title": "مروری مقدماتی بر فناوری‌های ذخیره‌سازی سنتی بدون ارزیابی تجربی",
      "abstract": "این نوشتار به معرفی کلی دیسک‌های مغناطیسی و روش‌های پشتیبان‌گیری سنتی در شبکه‌های محلی می‌پردازد و تاریخچه کوتاهی از تحول رسانه‌های ذخیره‌سازی ارائه می‌دهد.",
      "keywords": "ذخیره‌سازی داده، پشتیبان‌گیری، شبکه‌های محلی",
      "external_link": "https://example.org/papers/legacy-storage-overview",
      "response_letter": "",
      "status": "REJECTED",
      "created_at": "2026-10-05T07:50:00Z",
      "submitted_at": "2026-10-06T10:00:00Z",
      "final_decision_at": "2026-10-16T12:00:00Z",
      "status_history": [
        {
          "status": "DRAFT",
          "timestamp": "2026-10-05T07:50:00Z",
          "note": "ایجاد پیش‌نویس مقاله"
        },
        {
          "status": "PENDING_ASSIGNMENT",
          "timestamp": "2026-10-06T10:00:00Z",
          "note": "ارسال نهایی توسط نویسنده"
        },
        {
          "status": "UNDER_REVIEW",
          "timestamp": "2026-10-08T11:00:00Z",
          "note": "تخصیص ۲ داور توسط مدیر سامانه"
        },
        {
          "status": "REJECTED",
          "timestamp": "2026-10-16T12:00:00Z",
          "note": "رد نهایی به دلیل فقدان نوآوری پژوهشی و ارزیابی تجربی"
        }
      ]
    },
    {
      "id": 12,
      "author_id": 6,
      "category_id": 1,
      "title": "پیشنهاد چارچوب یادگیری فدرال با حفظ حریم خصوصی برای داده‌های پزشکی",
      "abstract": "اشتراک‌گذاری مستقیم داده‌های بالینی میان مراکز درمانی با محدودیت‌های قانونی و حریم خصوصی روبه‌روست. در این مقاله چارچوب یادگیری فدرال با افزودن نویز تفاضلی تطبیقی معرفی شده که بدون انتقال داده‌های خام، مدل‌های تشخیصی دقیقی آموزش می‌دهد.",
      "keywords": "یادگیری فدرال، حریم خصوصی تفاضلی، هوش مصنوعی پزشکی",
      "external_link": "https://example.org/papers/federated-medical-ai",
      "response_letter": "",
      "status": "UNDER_REVIEW",
      "created_at": "2026-11-28T09:10:00Z",
      "submitted_at": "2026-11-29T11:45:00Z",
      "final_decision_at": null,
      "status_history": [
        {
          "status": "DRAFT",
          "timestamp": "2026-11-28T09:10:00Z",
          "note": "ایجاد پیش‌نویس مقاله"
        },
        {
          "status": "PENDING_ASSIGNMENT",
          "timestamp": "2026-11-29T11:45:00Z",
          "note": "ارسال نهایی توسط نویسنده"
        },
        {
          "status": "UNDER_REVIEW",
          "timestamp": "2026-12-01T10:00:00Z",
          "note": "تخصیص ۲ داور توسط مدیر سامانه"
        }
      ]
    }
  ],
  "review_assignments": [
    {
      "id": 1,
      "article_id": 1,
      "reviewer_id": 3,
      "is_completed": true,
      "assigned_at": "2026-09-05T10:00:00Z"
    },
    {
      "id": 2,
      "article_id": 1,
      "reviewer_id": 5,
      "is_completed": true,
      "assigned_at": "2026-09-05T10:00:00Z"
    },
    {
      "id": 3,
      "article_id": 2,
      "reviewer_id": 3,
      "is_completed": true,
      "assigned_at": "2026-09-14T09:30:00Z"
    },
    {
      "id": 4,
      "article_id": 2,
      "reviewer_id": 4,
      "is_completed": true,
      "assigned_at": "2026-09-14T09:30:00Z"
    },
    {
      "id": 5,
      "article_id": 3,
      "reviewer_id": 4,
      "is_completed": true,
      "assigned_at": "2026-10-04T08:00:00Z"
    },
    {
      "id": 6,
      "article_id": 3,
      "reviewer_id": 5,
      "is_completed": true,
      "assigned_at": "2026-10-04T08:00:00Z"
    },
    {
      "id": 7,
      "article_id": 4,
      "reviewer_id": 4,
      "is_completed": true,
      "assigned_at": "2026-10-13T10:15:00Z"
    },
    {
      "id": 8,
      "article_id": 4,
      "reviewer_id": 5,
      "is_completed": true,
      "assigned_at": "2026-10-13T10:15:00Z"
    },
    {
      "id": 9,
      "article_id": 5,
      "reviewer_id": 3,
      "is_completed": true,
      "assigned_at": "2026-10-29T09:00:00Z"
    },
    {
      "id": 10,
      "article_id": 5,
      "reviewer_id": 4,
      "is_completed": true,
      "assigned_at": "2026-10-29T09:00:00Z"
    },
    {
      "id": 11,
      "article_id": 6,
      "reviewer_id": 3,
      "is_completed": true,
      "assigned_at": "2026-11-08T10:00:00Z"
    },
    {
      "id": 12,
      "article_id": 6,
      "reviewer_id": 4,
      "is_completed": false,
      "assigned_at": "2026-11-08T10:00:00Z"
    },
    {
      "id": 13,
      "article_id": 7,
      "reviewer_id": 3,
      "is_completed": true,
      "assigned_at": "2026-11-12T14:00:00Z"
    },
    {
      "id": 14,
      "article_id": 7,
      "reviewer_id": 5,
      "is_completed": true,
      "assigned_at": "2026-11-12T14:00:00Z"
    },
    {
      "id": 15,
      "article_id": 11,
      "reviewer_id": 4,
      "is_completed": true,
      "assigned_at": "2026-10-08T11:00:00Z"
    },
    {
      "id": 16,
      "article_id": 11,
      "reviewer_id": 5,
      "is_completed": true,
      "assigned_at": "2026-10-08T11:00:00Z"
    },
    {
      "id": 17,
      "article_id": 12,
      "reviewer_id": 3,
      "is_completed": false,
      "assigned_at": "2026-12-01T10:00:00Z"
    },
    {
      "id": 18,
      "article_id": 12,
      "reviewer_id": 5,
      "is_completed": false,
      "assigned_at": "2026-12-01T10:00:00Z"
    }
  ],
  "reviews": [
    {
      "id": 1,
      "assignment_id": 1,
      "score": 9,
      "strengths": "روش‌شناسی دقیق، مجموعه داده فارسی ارزشمند و کاهش ملموس زمان استنتاج.",
      "weaknesses": "می‌توانست مقایسه با یک مدل پایه غیرترنسفورمری نیز اضافه شود.",
      "comments_to_author": "مقاله از کیفیت علمی بالایی برخوردار است و برای انتشار کاملاً مناسب ارزیابی می‌شود.",
      "recommendation": "ACCEPT",
      "submitted_at": "2026-09-12T13:10:00Z"
    },
    {
      "id": 2,
      "assignment_id": 2,
      "score": 9,
      "strengths": "ساختار نگارشی منسجم و تحلیل آماری شفاف در بخش نتایج.",
      "weaknesses": "جزئیات ابرپارامترهای آموزش در جدول پیوست مختصر است.",
      "comments_to_author": "پژوهش ارزشمندی است و با حفظ ساختار فعلی قابلیت پذیرش دارد.",
      "recommendation": "ACCEPT",
      "submitted_at": "2026-09-15T16:40:00Z"
    },
    {
      "id": 3,
      "assignment_id": 3,
      "score": 10,
      "strengths": "مدل امنیتی مستحکم و اثبات رسمی مقاومت در برابر حملات بازپخش.",
      "weaknesses": "ارزیابی مصرف حافظه در سمت کلاینت موبایل به‌صورت خلاصه بیان شده است.",
      "comments_to_author": "پروتکل پیشنهادی کاربردی و نوآورانه است. پذیرش مقاله پیشنهاد می‌شود.",
      "recommendation": "ACCEPT",
      "submitted_at": "2026-09-20T10:25:00Z"
    },
    {
      "id": 4,
      "assignment_id": 4,
      "score": 9,
      "strengths": "معماری پیاده‌سازی شفاف و سازگار با زیرساخت‌های دانشگاهی.",
      "weaknesses": "محدودیت‌های مقیاس‌پذیری در ترافیک همزمان بالا نیاز به توضیح تکمیلی دارد.",
      "comments_to_author": "کاربردی و دقیق تدوین شده است؛ با انتشار مقاله موافقم.",
      "recommendation": "ACCEPT",
      "submitted_at": "2026-09-23T14:50:00Z"
    },
    {
      "id": 5,
      "assignment_id": 5,
      "score": 9,
      "strengths": "ارائه الگوهای عملی بهینه‌سازی ORM همراه با نتایج بنچمارک واقعی.",
      "weaknesses": "مقایسه با موتورهای پایگاه داده غیررابطه‌ای در بخش کارهای مرتبط کمرنگ است.",
      "comments_to_author": "مقاله بسیار منظم و آموزشی است و ارزش علمی مناسبی دارد.",
      "recommendation": "ACCEPT",
      "submitted_at": "2026-10-10T11:00:00Z"
    },
    {
      "id": 6,
      "assignment_id": 6,
      "score": 8,
      "strengths": "تفکیک دقیق لایه‌های معماری و تحلیل جامع شاخص‌های کارایی.",
      "weaknesses": "نمودارهای مقایسه زمان پاسخ می‌توانند با شرح جزئیات بیشتری همراه شوند.",
      "comments_to_author": "کیفیت فنی مناسب است و پذیرش مقاله توصیه می‌شود.",
      "recommendation": "ACCEPT",
      "submitted_at": "2026-10-12T15:30:00Z"
    },
    {
      "id": 7,
      "assignment_id": 7,
      "score": 8,
      "strengths": "ایده گراف هم‌رخدادی برای متون علمی فارسی نوآورانه و دقیق است.",
      "weaknesses": "تأثیر طول چکیده بر پیچیدگی زمانی الگوریتم بررسی نشده است.",
      "comments_to_author": "نتایج تجربی قانع‌کننده است و مقاله شایسته انتشار است.",
      "recommendation": "ACCEPT",
      "submitted_at": "2026-10-19T12:20:00Z"
    },
    {
      "id": 8,
      "assignment_id": 8,
      "score": 7,
      "strengths": "بهبود چشمگیر معیار F1 و ارزیابی روی پیکره معتبر فارسی.",
      "weaknesses": "ارائه کد شبه‌الگوریتم می‌تواند خوانایی مقاله را بیشتر کند.",
      "comments_to_author": "بسیار خوب و مستند؛ پذیرش پیشنهاد می‌شود.",
      "recommendation": "ACCEPT",
      "submitted_at": "2026-10-22T09:15:00Z"
    },
    {
      "id": 9,
      "assignment_id": 9,
      "score": 6,
      "strengths": "موضوع پژوهش به‌روز است و معماری ترکیبی GRU و توجه ایده جالبی دارد.",
      "weaknesses": "مجموعه داده شبیه‌سازی‌شده به‌طور کامل توصیف نشده و نرخ مثبت کاذب گزارش نشده است.",
      "comments_to_author": "لطفاً جدول مشخصات مجموعه داده، معیارهای Precision/Recall و نرخ هشدار کاذب را اضافه کنید.",
      "recommendation": "REVISION_REQUIRED",
      "submitted_at": "2026-11-05T14:00:00Z"
    },
    {
      "id": 10,
      "assignment_id": 10,
      "score": 7,
      "strengths": "توضیح شفاف مدل پیشنهادی و ساختار منظم بخش مرور ادبیات.",
      "weaknesses": "مقایسه با روش‌های جدیدتر سال‌های ۲۰۲۵ و ۲۰۲۶ انجام نشده است.",
      "comments_to_author": "با افزودن دو مرجع جدیدتر در جدول مقایسه و شفاف‌سازی محیط آزمایش، مقاله قابل پذیرش خواهد بود.",
      "recommendation": "REVISION_REQUIRED",
      "submitted_at": "2026-11-08T17:10:00Z"
    },
    {
      "id": 11,
      "assignment_id": 11,
      "score": 8,
      "strengths": "توجه ویژه به استاندارد WCAG 2.1 و چالش‌های واقعی رابط کاربری فارسی.",
      "weaknesses": "تعداد کاربران شرکت‌کننده در آزمون کاربردپذیری اندک است.",
      "comments_to_author": "مقاله مفیدی است؛ پیشنهاد می‌شود جزئیات پرسش‌نامه ارزیابی کاربران تکمیل شود.",
      "recommendation": "ACCEPT",
      "submitted_at": "2026-11-16T10:30:00Z"
    },
    {
      "id": 12,
      "assignment_id": 13,
      "score": 8,
      "strengths": "کاهش قابل‌توجه مصرف انرژی و شبیه‌سازی دقیق در سناریوهای پرتراکم.",
      "weaknesses": "سربار ارتباطی مرحله خوشه‌بندی می‌تواند دقیق‌تر تحلیل شود.",
      "comments_to_author": "نتایج قابل اتکا و ساختار علمی استاندارد است. پذیرش پیشنهاد می‌شود.",
      "recommendation": "ACCEPT",
      "submitted_at": "2026-11-20T13:45:00Z"
    },
    {
      "id": 13,
      "assignment_id": 14,
      "score": 9,
      "strengths": "مقایسه جامع با الگوریتم‌های LEACH و PSO همراه با تحلیل پایداری.",
      "weaknesses": "محدودیت‌های محیط واقعی نسبت به شبیه‌سازی نیاز به یک بند جمع‌بندی دارد.",
      "comments_to_author": "پژوهش منسجم و باکیفیتی است؛ با پذیرش نهایی موافقم.",
      "recommendation": "ACCEPT",
      "submitted_at": "2026-11-23T11:20:00Z"
    },
    {
      "id": 14,
      "assignment_id": 15,
      "score": 3,
      "strengths": "زبان نگارش روان و دسته‌بندی اولیه مفاهیم واضح است.",
      "weaknesses": "فاقد نوآوری علمی، روش‌شناسی پژوهشی و هرگونه ارزیابی تجربی یا داده‌ای است.",
      "comments_to_author": "متن بیشتر جنبه آموزشی و مروری مقدماتی دارد و معیارهای مقاله پژوهشی را برآورده نمی‌کند.",
      "recommendation": "REJECT",
      "submitted_at": "2026-10-12T10:00:00Z"
    },
    {
      "id": 15,
      "assignment_id": 16,
      "score": 4,
      "strengths": "مرور تاریخی مرتب بر فناوری‌های قدیمی ذخیره‌سازی.",
      "weaknesses": "مراجع بسیار قدیمی هستند و هیچ سهم علمی جدیدی ارائه نشده است.",
      "comments_to_author": "متأسفانه در وضعیت فعلی امکان پذیرش مقاله وجود ندارد.",
      "recommendation": "REJECT",
      "submitted_at": "2026-10-14T15:10:00Z"
    }
  ],
  "banned_emails": []
};

  let db = null;

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function normalizeStore(store) {
    if (!store) return clone(EMBEDDED_SEED);
    if (!Array.isArray(store.banned_emails)) store.banned_emails = [];
    if (!Array.isArray(store.users)) store.users = [];
    if (!Array.isArray(store.categories)) store.categories = [];
    if (!Array.isArray(store.articles)) store.articles = [];
    if (!Array.isArray(store.review_assignments)) store.review_assignments = [];
    if (!Array.isArray(store.reviews)) store.reviews = [];
    return store;
  }

  function readTabState() {
    try {
      if (typeof window !== "undefined" && typeof window.name === "string" && window.name.startsWith(WIN_PREFIX)) {
        return JSON.parse(window.name.slice(WIN_PREFIX.length));
      }
    } catch (err) {
      // Ignore invalid window.name
    }
    return {};
  }

  function writeTabState(patch) {
    try {
      if (typeof window === "undefined") return;
      const current = readTabState();
      const merged = Object.assign({}, current, patch);
      window.name = WIN_PREFIX + JSON.stringify(merged);
    } catch (err) {
      // Ignore storage errors
    }
  }

  function saveDb() {
    if (!db) return;
    normalizeStore(db);
    const now = Date.now();
    const payload = { data: db, updatedAt: now };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (err) {
      // Fallback to window.name only
    }
    writeTabState({ db: payload });
  }

  function nextId(list) {
    if (!list || list.length === 0) return 1;
    return Math.max(...list.map((item) => Number(item.id) || 0)) + 1;
  }

  async function loadJsonSeed(rootPrefix = "") {
    try {
      if (typeof window !== "undefined" && window.location && window.location.protocol === "file:") {
        return normalizeStore(clone(EMBEDDED_SEED));
      }
      const [users, categories, articles, review_assignments, reviews] = await Promise.all([
        fetch(rootPrefix + "data/users.json").then((r) => { if (!r.ok) throw new Error(); return r.json(); }),
        fetch(rootPrefix + "data/categories.json").then((r) => { if (!r.ok) throw new Error(); return r.json(); }),
        fetch(rootPrefix + "data/articles.json").then((r) => { if (!r.ok) throw new Error(); return r.json(); }),
        fetch(rootPrefix + "data/review_assignments.json").then((r) => { if (!r.ok) throw new Error(); return r.json(); }),
        fetch(rootPrefix + "data/reviews.json").then((r) => { if (!r.ok) throw new Error(); return r.json(); })
      ]);
      return normalizeStore({ users, categories, articles, review_assignments, reviews, banned_emails: [] });
    } catch (err) {
      return normalizeStore(clone(EMBEDDED_SEED));
    }
  }

  function readLatestStoredDb() {
    let lsPayload = null;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.data && Array.isArray(parsed.data.users)) {
          lsPayload = parsed;
        } else if (parsed && Array.isArray(parsed.users)) {
          lsPayload = { data: parsed, updatedAt: 1 };
        }
      }
    } catch (err) {}

    const tabPayload = readTabState().db || null;
    if (tabPayload && tabPayload.data && Array.isArray(tabPayload.data.users)) {
      if (!lsPayload || (tabPayload.updatedAt || 0) >= (lsPayload.updatedAt || 0)) {
        return normalizeStore(tabPayload.data);
      }
    }
    return lsPayload ? normalizeStore(lsPayload.data) : null;
  }

  async function initDataStore(rootPrefix = "") {
    const existing = readLatestStoredDb();
    if (existing) {
      db = existing;
      saveDb();
      return db;
    }
    db = await loadJsonSeed(rootPrefix);
    saveDb();
    return db;
  }

  async function resetDataStore(rootPrefix = "") {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (err) {}
    db = await loadJsonSeed(rootPrefix);
    writeTabState({ db: { data: db, updatedAt: Date.now() }, session: null });
    saveDb();
    return db;
  }

  function ensureDb() {
    if (!db) {
      db = readLatestStoredDb() || normalizeStore(clone(EMBEDDED_SEED));
    }
    return normalizeStore(db);
  }

  // ===================== PASSWORD STRENGTH EVALUATOR (8..20 chars) =====================
  function evaluatePasswordStrength(password) {
    const pwd = password || "";
    const checks = {
      length: pwd.length >= 8 && pwd.length <= 20,
      minLength: pwd.length >= 8,
      maxLength: pwd.length <= 20,
      upper: /[A-Z]/.test(pwd),
      lower: /[a-z]/.test(pwd),
      number: /[0-9]/.test(pwd),
      special: /[^A-Za-z0-9]/.test(pwd)
    };

    if (pwd.length === 0) {
      return { score: 0, level: "empty", label: "وارد نشده", color: "secondary", acceptable: false, checks };
    }
    if (pwd.length > 20) {
      return { score: 1, level: "too-long", label: "بیش از ۲۰ کاراکتر (غیرقابل قبول)", color: "danger", acceptable: false, checks };
    }

    let score = 0;
    if (checks.length) score += 1;
    if (checks.upper && checks.lower) score += 1;
    if (checks.number) score += 1;
    if (checks.special) score += 1;

    if (pwd.length < 8 || score <= 1) {
      return { score: 1, level: "very-weak", label: "خیلی ضعیف (غیرقابل قبول)", color: "danger", acceptable: false, checks };
    }
    if (score === 2) {
      return { score: 2, level: "weak", label: "ضعیف (غیرقابل قبول)", color: "warning", acceptable: false, checks };
    }
    if (score === 3) {
      return { score: 3, level: "medium", label: "متوسط (قابل قبول)", color: "info", acceptable: true, checks };
    }
    return { score: 4, level: "strong", label: "قوی (بسیار ایمن)", color: "success", acceptable: true, checks };
  }

  // ===================== USERS (FR-01, FR-03, FR-09, BR-01..BR-03) =====================
  function getUsers() {
    return clone(ensureDb().users);
  }

  function getBannedEmails() {
    return clone(ensureDb().banned_emails);
  }

  function isEmailBanned(email) {
    const clean = (email || "").trim().toLowerCase();
    if (!clean) return false;
    return ensureDb().banned_emails.includes(clean);
  }

  function getUserById(id) {
    const found = ensureDb().users.find((u) => Number(u.id) === Number(id));
    return found ? clone(found) : null;
  }

  function getUserByEmail(email) {
    const clean = (email || "").trim().toLowerCase();
    const found = ensureDb().users.find((u) => u.email.toLowerCase() === clean);
    return found ? clone(found) : null;
  }

  function registerUser({ full_name, email, password, password_confirm, expertise, affiliation }) {
    const store = ensureDb();
    const cleanName = (full_name || "").trim();
    const cleanEmail = (email || "").trim().toLowerCase();
    const cleanPass = (password || "").trim();
    const cleanConfirm = (password_confirm !== undefined ? password_confirm : cleanPass).trim();
    const cleanExp = (expertise || "").trim();
    const cleanAff = (affiliation || "").trim();

    if (!cleanName || !cleanEmail || !cleanPass || !cleanExp) {
      return { ok: false, message: "لطفاً تمام فیلدهای اجباری (نام، ایمیل، تخصص و رمز عبور) را تکمیل کنید." };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return { ok: false, message: "قالب ایمیل واردشده معتبر نیست." };
    }
    if (store.banned_emails.includes(cleanEmail)) {
      return { ok: false, message: "این ایمیل توسط مدیر سامانه حذف و مسدود شده است و امکان ثبت‌نام یا ورود ندارد." };
    }
    if (cleanPass.length < 8 || cleanPass.length > 20) {
      return { ok: false, message: "طول رمز عبور باید حداقل ۸ و حداکثر ۲۰ کاراکتر باشد." };
    }
    if (cleanPass !== cleanConfirm) {
      return { ok: false, message: "رمز عبور و تکرار رمز عبور با یکدیگر مطابقت ندارند." };
    }

    const strength = evaluatePasswordStrength(cleanPass);
    if (!strength.acceptable) {
      return {
        ok: false,
        message: `قدرت رمز عبور «${strength.label}» است. رمز عبور باید بین ۸ تا ۲۰ کاراکتر و حداقل در سطح متوسط (ترکیب حروف بزرگ/کوچک، عدد یا نماد) باشد.`
      };
    }

    // BR-01: Unique email across system
    if (store.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      return { ok: false, message: "این ایمیل قبلاً در سامانه ثبت شده است." };
    }

    // BR-02: Default role is always AUTHOR on open registration
    const newUser = {
      id: nextId(store.users),
      email: cleanEmail,
      password: cleanPass,
      full_name: cleanName,
      role: "AUTHOR",
      expertise: cleanExp,
      affiliation: cleanAff || "پژوهشگر مستقل",
      is_active: true,
      created_at: new Date().toISOString()
    };

    store.users.push(newUser);
    saveDb();
    return { ok: true, user: clone(newUser) };
  }

  function updateUserProfile(userId, { full_name, affiliation, expertise }) {
    const store = ensureDb();
    const user = store.users.find((u) => Number(u.id) === Number(userId));
    if (!user) return { ok: false, message: "کاربر مورد نظر یافت نشد." };

    const cleanName = (full_name || "").trim();
    if (!cleanName) return { ok: false, message: "نام و نام خانوادگی نمی‌تواند خالی باشد." };

    user.full_name = cleanName;
    user.affiliation = (affiliation || "").trim();
    user.expertise = (expertise || "").trim();
    saveDb();
    return { ok: true, user: clone(user) };
  }

  function toggleUserActive(targetUserId, actingAdminId) {
    const store = ensureDb();
    if (Number(targetUserId) === Number(actingAdminId)) {
      return { ok: false, message: "مدیر سامانه نمی‌تواند حساب کاربری خودش را غیرفعال کند." };
    }
    const user = store.users.find((u) => Number(u.id) === Number(targetUserId));
    if (!user) return { ok: false, message: "کاربر یافت نشد." };

    user.is_active = !user.is_active;
    saveDb();
    return { ok: true, user: clone(user) };
  }

  function deleteUser(targetUserId, actingAdminId) {
    const store = ensureDb();
    if (Number(targetUserId) === Number(actingAdminId)) {
      return { ok: false, message: "مدیر سامانه نمی‌تواند حساب کاربری خودش را حذف کند." };
    }
    const idx = store.users.findIndex((u) => Number(u.id) === Number(targetUserId));
    if (idx === -1) return { ok: false, message: "کاربر یافت نشد." };
    const user = store.users[idx];
    if (user.role === "ADMIN") {
      return { ok: false, message: "امکان حذف حساب مدیر سامانه وجود ندارد." };
    }

    // Permanently ban this email from logging in or re-registering
    const cleanEmail = user.email.toLowerCase();
    if (!store.banned_emails.includes(cleanEmail)) {
      store.banned_emails.push(cleanEmail);
    }

    // Preserve author name on already-ACCEPTED articles, remove all non-ACCEPTED articles + their assignments & reviews
    const removedArticleIds = new Set();
    store.articles = store.articles.filter((art) => {
      if (Number(art.author_id) !== Number(targetUserId)) return true;
      if (art.status === "ACCEPTED") {
        art.author_name_snapshot = art.author_name_snapshot || user.full_name;
        return true;
      }
      removedArticleIds.add(Number(art.id));
      return false;
    });

    const removedAssignIds = new Set();
    store.review_assignments = store.review_assignments.filter((as) => {
      if (removedArticleIds.has(Number(as.article_id))) {
        removedAssignIds.add(Number(as.id));
        return false;
      }
      // Also remove uncompleted assignments assigned to the deleted reviewer
      if (Number(as.reviewer_id) === Number(targetUserId) && !as.is_completed) {
        removedAssignIds.add(Number(as.id));
        return false;
      }
      return true;
    });

    store.reviews = store.reviews.filter((rev) => !removedAssignIds.has(Number(rev.assignment_id)));

    store.users.splice(idx, 1);
    saveDb();
    return {
      ok: true,
      deletedName: user.full_name,
      deletedEmail: cleanEmail,
      removedArticlesCount: removedArticleIds.size
    };
  }

  function toggleReviewerRole(targetUserId) {
    const store = ensureDb();
    const user = store.users.find((u) => Number(u.id) === Number(targetUserId));
    if (!user) return { ok: false, message: "کاربر یافت نشد." };
    if (user.role === "ADMIN") {
      return { ok: false, message: "تغییر نقش حساب مدیر سامانه مجاز نیست." };
    }
    user.role = user.role === "REVIEWER" ? "AUTHOR" : "REVIEWER";
    saveDb();
    return { ok: true, user: clone(user) };
  }

  // ===================== CATEGORIES (FR-08, BR-14) =====================
  function getCategories(onlyActive = false) {
    const list = ensureDb().categories;
    return clone(onlyActive ? list.filter((c) => c.is_active) : list);
  }

  function getCategoryById(id) {
    const found = ensureDb().categories.find((c) => Number(c.id) === Number(id));
    return found ? clone(found) : null;
  }

  function createCategory({ title, description }) {
    const store = ensureDb();
    const cleanTitle = (title || "").trim();
    const cleanDesc = (description || "").trim();
    if (!cleanTitle) return { ok: false, message: "عنوان دسته‌بندی الزامی است." };

    if (store.categories.some((c) => c.title.trim() === cleanTitle)) {
      return { ok: false, message: "دسته‌بندی با این عنوان از قبل وجود دارد." };
    }

    const cat = {
      id: nextId(store.categories),
      title: cleanTitle,
      description: cleanDesc,
      is_active: true
    };
    store.categories.push(cat);
    saveDb();
    return { ok: true, category: clone(cat) };
  }

  function updateCategory(catId, { title, description }) {
    const store = ensureDb();
    const cat = store.categories.find((c) => Number(c.id) === Number(catId));
    if (!cat) return { ok: false, message: "دسته‌بندی یافت نشد." };

    const cleanTitle = (title || "").trim();
    if (!cleanTitle) return { ok: false, message: "عنوان دسته‌بندی الزامی است." };

    if (store.categories.some((c) => Number(c.id) !== Number(catId) && c.title.trim() === cleanTitle)) {
      return { ok: false, message: "عنوان دسته‌بندی باید یکتا باشد." };
    }

    cat.title = cleanTitle;
    cat.description = (description || "").trim();
    saveDb();
    return { ok: true, category: clone(cat) };
  }

  function toggleCategoryActive(catId) {
    const store = ensureDb();
    const cat = store.categories.find((c) => Number(c.id) === Number(catId));
    if (!cat) return { ok: false, message: "دسته‌بندی یافت نشد." };
    cat.is_active = !cat.is_active;
    saveDb();
    return { ok: true, category: clone(cat) };
  }

  function deleteCategory(catId) {
    const store = ensureDb();
    const hasArticles = store.articles.some((a) => Number(a.category_id) === Number(catId));
    if (hasArticles) {
      return {
        ok: false,
        message: "امکان حذف دسته‌بندی دارای مقاله وجود ندارد؛ در صورت نیاز می‌توانید آن را غیرفعال کنید."
      };
    }
    const idx = store.categories.findIndex((c) => Number(c.id) === Number(catId));
    if (idx === -1) return { ok: false, message: "دسته‌بندی یافت نشد." };
    store.categories.splice(idx, 1);
    saveDb();
    return { ok: true };
  }

  // ===================== ARTICLES (FR-04..FR-07, FR-14, BR-04..BR-06, BR-13) =====================
  function getArticles() {
    return clone(ensureDb().articles);
  }

  function getPublicArticles() {
    return clone(ensureDb().articles.filter((a) => a.status === "ACCEPTED"));
  }

  function getArticleAverageScore(articleId) {
    const store = ensureDb();
    const assignIds = store.review_assignments
      .filter((a) => Number(a.article_id) === Number(articleId))
      .map((a) => Number(a.id));
    const revs = store.reviews.filter((r) => assignIds.includes(Number(r.assignment_id)));
    if (revs.length === 0) return null;
    const sum = revs.reduce((acc, r) => acc + Number(r.score || 0), 0);
    return Number((sum / revs.length).toFixed(2));
  }

  function getFeaturedArticlesByScore(limit = 3) {
    const published = getPublicArticles().map((art) => ({
      ...art,
      avg_score: getArticleAverageScore(art.id)
    }));

    published.sort((a, b) => {
      const scoreA = a.avg_score !== null ? a.avg_score : -1;
      const scoreB = b.avg_score !== null ? b.avg_score : -1;
      if (scoreB !== scoreA) return scoreB - scoreA;
      return new Date(b.final_decision_at || b.submitted_at || 0) - new Date(a.final_decision_at || a.submitted_at || 0);
    });

    return published.slice(0, limit);
  }

  function getArticleById(id) {
    const found = ensureDb().articles.find((a) => Number(a.id) === Number(id));
    return found ? clone(found) : null;
  }

  function getArticlesByAuthor(authorId) {
    return clone(ensureDb().articles.filter((a) => Number(a.author_id) === Number(authorId)));
  }

  function createArticle(authorId, { title, abstract, keywords, category_id, external_link, submit_now }) {
    const store = ensureDb();
    const cleanTitle = (title || "").trim();
    const cleanAbstract = (abstract || "").trim();
    const cleanKeywords = (keywords || "").trim();
    const cleanLink = (external_link || "").trim();
    const catId = Number(category_id);

    if (!cleanTitle || !cleanAbstract || !cleanKeywords || !catId || !cleanLink) {
      return { ok: false, message: "لطفاً تمام فیلدهای مقاله (عنوان، چکیده، کلیدواژه‌ها، دسته‌بندی و لینک منبع) را تکمیل کنید." };
    }

    const now = new Date().toISOString();
    const status = submit_now ? "PENDING_ASSIGNMENT" : "DRAFT";
    const history = [
      { status: "DRAFT", timestamp: now, note: "ایجاد مقاله توسط نویسنده" }
    ];
    if (submit_now) {
      history.push({ status: "PENDING_ASSIGNMENT", timestamp: now, note: "ارسال نهایی مقاله برای تخصیص داور" });
    }

    const article = {
      id: nextId(store.articles),
      author_id: Number(authorId),
      category_id: catId,
      title: cleanTitle,
      abstract: cleanAbstract,
      keywords: cleanKeywords,
      external_link: cleanLink,
      response_letter: "",
      status,
      created_at: now,
      submitted_at: submit_now ? now : null,
      final_decision_at: null,
      status_history: history
    };

    store.articles.unshift(article);
    saveDb();
    return { ok: true, article: clone(article) };
  }

  function updateArticle(articleId, authorId, { title, abstract, keywords, category_id, external_link }) {
    const store = ensureDb();
    const article = store.articles.find((a) => Number(a.id) === Number(articleId));
    if (!article) return { ok: false, message: "مقاله یافت نشد." };
    if (Number(article.author_id) !== Number(authorId)) {
      return { ok: false, message: "شما تنها مجاز به ویرایش مقالات خود هستید." };
    }
    if (article.status !== "DRAFT") {
      return { ok: false, message: "ویرایش مشخصات مقاله پس از ارسال نهایی مجاز نیست." };
    }

    const cleanTitle = (title || "").trim();
    const cleanAbstract = (abstract || "").trim();
    const cleanKeywords = (keywords || "").trim();
    const cleanLink = (external_link || "").trim();
    const catId = Number(category_id);

    if (!cleanTitle || !cleanAbstract || !cleanKeywords || !catId || !cleanLink) {
      return { ok: false, message: "لطفاً تمام فیلدهای اجباری را پر کنید." };
    }

    article.title = cleanTitle;
    article.abstract = cleanAbstract;
    article.keywords = cleanKeywords;
    article.category_id = catId;
    article.external_link = cleanLink;
    saveDb();
    return { ok: true, article: clone(article) };
  }

  function submitDraftArticle(articleId, authorId) {
    const store = ensureDb();
    const article = store.articles.find((a) => Number(a.id) === Number(articleId));
    if (!article) return { ok: false, message: "مقاله یافت نشد." };
    if (Number(article.author_id) !== Number(authorId)) {
      return { ok: false, message: "دسترسی غیرمجاز به مقاله." };
    }
    if (article.status !== "DRAFT") {
      return { ok: false, message: "فقط مقالات در وضعیت پیش‌نویس قابل ارسال نهایی هستند." };
    }

    const now = new Date().toISOString();
    article.status = "PENDING_ASSIGNMENT";
    article.submitted_at = now;
    article.status_history = article.status_history || [];
    article.status_history.push({
      status: "PENDING_ASSIGNMENT",
      timestamp: now,
      note: "ارسال نهایی پیش‌نویس توسط نویسنده"
    });
    saveDb();
    return { ok: true, article: clone(article) };
  }

  // Author can delete own article BEFORE referral to reviewers (DRAFT or PENDING_ASSIGNMENT with no assignments)
  function deleteArticle(articleId, authorId) {
    const store = ensureDb();
    const idx = store.articles.findIndex((a) => Number(a.id) === Number(articleId));
    if (idx === -1) return { ok: false, message: "مقاله یافت نشد." };
    const article = store.articles[idx];
    if (Number(article.author_id) !== Number(authorId)) {
      return { ok: false, message: "دسترسی غیرمجاز به حذف مقاله." };
    }
    const hasAssignments = store.review_assignments.some((as) => Number(as.article_id) === Number(articleId));
    if (!["DRAFT", "PENDING_ASSIGNMENT"].includes(article.status) || hasAssignments) {
      return { ok: false, message: "حذف مقاله توسط نویسنده تنها تا پیش از ارجاع مقاله به داوران مجاز است." };
    }
    store.articles.splice(idx, 1);
    saveDb();
    return { ok: true, deletedTitle: article.title };
  }

  // Admin can delete articles ONLY before referral to reviewers (DRAFT / PENDING_ASSIGNMENT) OR REJECTED
  function adminDeleteArticle(articleId) {
    const store = ensureDb();
    const idx = store.articles.findIndex((a) => Number(a.id) === Number(articleId));
    if (idx === -1) return { ok: false, message: "مقاله یافت نشد." };
    const article = store.articles[idx];
    const allowed = ["DRAFT", "PENDING_ASSIGNMENT", "REJECTED"];
    if (!allowed.includes(article.status)) {
      return {
        ok: false,
        message: "حذف مقاله در این وضعیت مجاز نیست؛ تنها مقالات پیش از ارجاع به داور یا مقالات ردشده قابل حذف هستند."
      };
    }

    const removedAssignIds = new Set();
    store.review_assignments = store.review_assignments.filter((as) => {
      if (Number(as.article_id) === Number(articleId)) {
        removedAssignIds.add(Number(as.id));
        return false;
      }
      return true;
    });
    store.reviews = store.reviews.filter((r) => !removedAssignIds.has(Number(r.assignment_id)));
    store.articles.splice(idx, 1);
    saveDb();
    return { ok: true, deletedTitle: article.title };
  }

  function reviseArticle(articleId, authorId, { abstract, external_link, response_letter }) {
    const store = ensureDb();
    const article = store.articles.find((a) => Number(a.id) === Number(articleId));
    if (!article) return { ok: false, message: "مقاله یافت نشد." };
    if (Number(article.author_id) !== Number(authorId)) {
      return { ok: false, message: "دسترسی غیرمجاز به مقاله." };
    }
    if (article.status !== "REVISION_REQUIRED") {
      return { ok: false, message: "ارسال اصلاحیه فقط برای مقالات در وضعیت «نیازمند اصلاح» مجاز است." };
    }

    const cleanResponse = (response_letter || "").trim();
    const cleanAbstract = (abstract || "").trim();
    const cleanLink = (external_link || "").trim();
    if (!cleanResponse || !cleanAbstract || !cleanLink) {
      return { ok: false, message: "لطفاً چکیده اصلاح‌شده، لینک نسخه جدید و نامه پاسخ به داوران را تکمیل کنید." };
    }

    const now = new Date().toISOString();
    article.abstract = cleanAbstract;
    article.external_link = cleanLink;
    article.response_letter = cleanResponse;
    article.status = "UNDER_REVIEW";
    article.status_history = article.status_history || [];
    article.status_history.push({
      status: "UNDER_REVIEW",
      timestamp: now,
      note: "ارسال نسخه اصلاح‌شده و نامه پاسخ به داوران توسط نویسنده"
    });
    saveDb();
    return { ok: true, article: clone(article) };
  }

  // ===================== ASSIGNMENTS & REVIEWS (FR-10..FR-13, BR-07..BR-12) =====================
  function getAssignments() {
    return clone(ensureDb().review_assignments);
  }

  function getAssignmentsByArticle(articleId) {
    return clone(ensureDb().review_assignments.filter((a) => Number(a.article_id) === Number(articleId)));
  }

  function getAssignmentsByReviewer(reviewerId) {
    return clone(ensureDb().review_assignments.filter((a) => Number(a.reviewer_id) === Number(reviewerId)));
  }

  function getReviews() {
    return clone(ensureDb().reviews);
  }

  function getReviewByAssignment(assignmentId) {
    const found = ensureDb().reviews.find((r) => Number(r.assignment_id) === Number(assignmentId));
    return found ? clone(found) : null;
  }

  function getReviewsForArticle(articleId) {
    const store = ensureDb();
    const assigns = store.review_assignments.filter((a) => Number(a.article_id) === Number(articleId));
    return assigns
      .map((a) => {
        const review = store.reviews.find((r) => Number(r.assignment_id) === Number(a.id));
        const reviewer = store.users.find((u) => Number(u.id) === Number(a.reviewer_id));
        return {
          assignment: clone(a),
          review: review ? clone(review) : null,
          reviewer: reviewer ? clone(reviewer) : null
        };
      })
      .sort((x, y) => Number(x.assignment.id) - Number(y.assignment.id));
  }

  function getAnonymousReviewsForAuthor(articleId) {
    const rows = getReviewsForArticle(articleId).filter((r) => r.review !== null);
    rows.sort((a, b) => new Date(a.review.submitted_at) - new Date(b.review.submitted_at));
    return rows.map((row, index) => ({
      anonymous_label: `داور ${index + 1}`,
      score: row.review.score,
      strengths: row.review.strengths,
      weaknesses: row.review.weaknesses,
      comments_to_author: row.review.comments_to_author,
      recommendation: row.review.recommendation,
      submitted_at: row.review.submitted_at
    }));
  }

  function getDaysSince(isoDate, referenceNowMs = Date.now()) {
    const ts = new Date(isoDate).getTime();
    if (Number.isNaN(ts)) return 0;
    return Math.max(0, Math.floor((referenceNowMs - ts) / (1000 * 60 * 60 * 24)));
  }

  function getAssignmentReplacementStatus(articleId, minDays = MIN_REPLACE_DAYS, referenceNowMs = Date.now()) {
    const store = ensureDb();
    const article = store.articles.find((a) => Number(a.id) === Number(articleId));
    if (!article) return { ok: false, rows: [], replaceableCount: 0 };

    const rows = getReviewsForArticle(articleId).map((row) => {
      const daysElapsed = getDaysSince(row.assignment.assigned_at, referenceNowMs);
      const isCompleted = Boolean(row.assignment.is_completed);
      const canReplace = article.status === "UNDER_REVIEW" && !isCompleted && daysElapsed >= minDays;
      return {
        ...row,
        daysElapsed,
        remainingDays: Math.max(0, minDays - daysElapsed),
        canReplace
      };
    });

    return {
      ok: true,
      article: clone(article),
      minDays,
      rows,
      replaceableCount: rows.filter((r) => r.canReplace).length,
      pendingCount: rows.filter((r) => !r.assignment.is_completed).length
    };
  }

  function replacePendingReviewer(assignmentId, newReviewerId, minDays = MIN_REPLACE_DAYS, referenceNowMs = Date.now()) {
    const store = ensureDb();
    const assignment = store.review_assignments.find((a) => Number(a.id) === Number(assignmentId));
    if (!assignment) return { ok: false, message: "تخصیص داوری یافت نشد." };

    const article = store.articles.find((a) => Number(a.id) === Number(assignment.article_id));
    if (!article || article.status !== "UNDER_REVIEW") {
      return { ok: false, message: "تغییر داور فقط برای مقالات در وضعیت «در حال داوری» مجاز است." };
    }

    if (assignment.is_completed || store.reviews.some((r) => Number(r.assignment_id) === Number(assignment.id))) {
      return { ok: false, message: "این داور پیش‌تر رأی خود را ثبت کرده است؛ رأی وی محفوظ است و امکان جایگزینی او وجود ندارد." };
    }

    const daysElapsed = getDaysSince(assignment.assigned_at, referenceNowMs);
    if (daysElapsed < minDays) {
      return {
        ok: false,
        message: `برای تغییر داور باید حداقل ${minDays} روز از زمان ارجاع گذشته باشد (گذشت فعلی: ${daysElapsed} روز؛ ${minDays - daysElapsed} روز باقی مانده است).`
      };
    }

    const targetRevId = Number(newReviewerId);
    const newRev = store.users.find((u) => Number(u.id) === targetRevId);
    if (!newRev || newRev.role !== "REVIEWER" || !newRev.is_active) {
      return { ok: false, message: "داور جایگزین انتخاب‌شده باید دارای نقش داور و حساب فعال باشد." };
    }
    if (targetRevId === Number(article.author_id)) {
      return { ok: false, message: "امکان تخصیص مقاله به نویسنده همان مقاله وجود ندارد (تضاد منافع)." };
    }

    const alreadyAssigned = store.review_assignments.some(
      (a) => Number(a.article_id) === Number(article.id) && Number(a.reviewer_id) === targetRevId
    );
    if (alreadyAssigned) {
      return { ok: false, message: `داور «${newRev.full_name}» در حال حاضر به این مقاله تخصیص داده شده است.` };
    }

    const oldRev = store.users.find((u) => Number(u.id) === Number(assignment.reviewer_id));
    const now = new Date(referenceNowMs).toISOString();
    assignment.reviewer_id = targetRevId;
    assignment.assigned_at = now;

    article.status_history = article.status_history || [];
    article.status_history.push({
      status: "UNDER_REVIEW",
      timestamp: now,
      note: `جایگزینی داور «${oldRev ? oldRev.full_name : "قبلی"}» با «${newRev.full_name}» توسط مدیر سامانه پس از گذشت ${daysElapsed} روز`
    });

    saveDb();
    return { ok: true, assignment: clone(assignment), newReviewer: clone(newRev) };
  }

  function assignReviewers(articleId, reviewerIds) {
    const store = ensureDb();
    const article = store.articles.find((a) => Number(a.id) === Number(articleId));
    if (!article) return { ok: false, message: "مقاله یافت نشد." };

    if (article.status === "ACCEPTED" || article.status === "REJECTED" || article.status === "DRAFT") {
      return { ok: false, message: "در وضعیت فعلی مقاله امکان تخصیص داور وجود ندارد." };
    }

    const uniqueIds = [...new Set((reviewerIds || []).map((id) => Number(id)).filter((id) => !Number.isNaN(id)))];
    const existingAssigns = store.review_assignments.filter((a) => Number(a.article_id) === Number(articleId));

    const newIds = [];
    for (const rId of uniqueIds) {
      const rev = store.users.find((u) => Number(u.id) === rId);
      if (!rev || rev.role !== "REVIEWER" || !rev.is_active) {
        return { ok: false, message: "همه داوران انتخاب‌شده باید دارای نقش داور و حساب فعال باشند." };
      }
      if (rId === Number(article.author_id)) {
        return { ok: false, message: "تخصیص مقاله به نویسنده همان مقاله مجاز نیست (تضاد منافع)." };
      }
      if (existingAssigns.some((a) => Number(a.reviewer_id) === rId)) {
        return { ok: false, message: `داور «${rev.full_name}» قبلاً به این مقاله تخصیص داده شده است.` };
      }
      newIds.push(rId);
    }

    const totalAfter = existingAssigns.length + newIds.length;
    if (totalAfter < 2) {
      return { ok: false, message: "برای شروع فرآیند داوری باید حداقل ۲ داور فعال به مقاله تخصیص داده شوند." };
    }

    if (newIds.length === 0) {
      return { ok: false, message: "لطفاً حداقل یک داور جدید انتخاب کنید." };
    }

    const now = new Date().toISOString();
    newIds.forEach((rId) => {
      store.review_assignments.push({
        id: nextId(store.review_assignments),
        article_id: Number(articleId),
        reviewer_id: rId,
        is_completed: false,
        assigned_at: now
      });
    });

    if (article.status === "PENDING_ASSIGNMENT") {
      article.status = "UNDER_REVIEW";
      article.status_history = article.status_history || [];
      article.status_history.push({
        status: "UNDER_REVIEW",
        timestamp: now,
        note: `تخصیص ${totalAfter} داور توسط مدیر سامانه و آغاز داوری`
      });
    }

    saveDb();
    return { ok: true, count: newIds.length };
  }

  function submitReview(assignmentId, reviewerId, { score, strengths, weaknesses, comments_to_author, recommendation }) {
    const store = ensureDb();
    const assignment = store.review_assignments.find((a) => Number(a.id) === Number(assignmentId));
    if (!assignment) return { ok: false, message: "تخصیص داوری یافت نشد." };
    if (Number(assignment.reviewer_id) !== Number(reviewerId)) {
      return { ok: false, message: "شما تنها مجاز به ثبت داوری برای مقالات تخصیص‌یافته به خود هستید." };
    }
    if (assignment.is_completed || store.reviews.some((r) => Number(r.assignment_id) === Number(assignmentId))) {
      return { ok: false, message: "فرم داوری این مقاله قبلاً ثبت شده و امکان ویرایش یا ثبت مجدد وجود ندارد." };
    }

    const numericScore = Number(score);
    if (!Number.isInteger(numericScore) || numericScore < 1 || numericScore > 10) {
      return { ok: false, message: "امتیاز داوری باید یک عدد صحیح بین ۱ تا ۱۰ باشد." };
    }
    if (!(strengths || "").trim() || !(weaknesses || "").trim() || !(comments_to_author || "").trim() || !recommendation) {
      return { ok: false, message: "لطفاً نقاط قوت، نقاط ضعف، نظر برای نویسنده و پیشنهاد نهایی را تکمیل کنید." };
    }

    const now = new Date().toISOString();
    const review = {
      id: nextId(store.reviews),
      assignment_id: Number(assignmentId),
      score: numericScore,
      strengths: strengths.trim(),
      weaknesses: weaknesses.trim(),
      comments_to_author: comments_to_author.trim(),
      recommendation,
      submitted_at: now
    };

    store.reviews.push(review);
    assignment.is_completed = true;
    saveDb();
    return { ok: true, review: clone(review) };
  }

  function registerFinalDecision(articleId, decision, note = "") {
    const store = ensureDb();
    const allowed = ["ACCEPTED", "REVISION_REQUIRED", "REJECTED"];
    if (!allowed.includes(decision)) {
      return { ok: false, message: "تصمیم نهایی انتخاب‌شده معتبر نیست." };
    }

    const article = store.articles.find((a) => Number(a.id) === Number(articleId));
    if (!article) return { ok: false, message: "مقاله یافت نشد." };

    if (article.status === "ACCEPTED" || article.status === "REJECTED") {
      return { ok: false, message: "این مقاله قبلاً در وضعیت پایانی قرار گرفته است." };
    }

    const completedCount = store.review_assignments.filter(
      (a) => Number(a.article_id) === Number(articleId) && a.is_completed
    ).length;

    if (completedCount < 2) {
      return {
        ok: false,
        message: `برای ثبت تصمیم نهایی حداقل ۲ داوری تکمیل‌شده نیاز است (تعداد فعلی: ${completedCount}).`
      };
    }

    const now = new Date().toISOString();
    article.status = decision;
    article.final_decision_at = now;
    const labels = {
      ACCEPTED: "پذیرش نهایی مقاله و انتشار در آرشیو عمومی",
      REVISION_REQUIRED: "اعلام نظر نهایی مدیر: نیازمند اصلاح توسط نویسنده",
      REJECTED: "رد نهایی مقاله توسط مدیر سامانه"
    };
    article.status_history = article.status_history || [];
    article.status_history.push({
      status: decision,
      timestamp: now,
      note: note.trim() ? `${labels[decision]} — ${note.trim()}` : labels[decision]
    });
    saveDb();
    return { ok: true, article: clone(article) };
  }

  // ===================== REPORTS (FR-15, RPT-01..RPT-04) =====================
  function getReportData() {
    const store = ensureDb();

    const statuses = ["DRAFT", "PENDING_ASSIGNMENT", "UNDER_REVIEW", "REVISION_REQUIRED", "ACCEPTED", "REJECTED"];
    const statusCounts = statuses.map((st) => ({
      status: st,
      count: store.articles.filter((a) => a.status === st).length
    }));
    const rpt01 = {
      total_articles: store.articles.length,
      breakdown: statusCounts
    };

    const reviewers = store.users.filter((u) => u.role === "REVIEWER");
    const rpt02 = reviewers.map((rev) => {
      const assigns = store.review_assignments.filter((a) => Number(a.reviewer_id) === Number(rev.id));
      const completedAssignIds = assigns.filter((a) => a.is_completed).map((a) => a.id);
      const revReviews = store.reviews.filter((r) => completedAssignIds.includes(r.assignment_id));
      const avgScore = revReviews.length
        ? Number((revReviews.reduce((s, r) => s + Number(r.score), 0) / revReviews.length).toFixed(2))
        : null;
      return {
        reviewer_id: rev.id,
        full_name: rev.full_name,
        expertise: rev.expertise,
        is_active: rev.is_active,
        total_assignments: assigns.length,
        completed_reviews: revReviews.length,
        avg_score: avgScore
      };
    });

    const rpt03 = store.categories.map((cat) => {
      const catArticles = store.articles.filter((a) => Number(a.category_id) === Number(cat.id));
      const accepted = catArticles.filter((a) => a.status === "ACCEPTED").length;
      const rejected = catArticles.filter((a) => a.status === "REJECTED").length;
      const decided = accepted + rejected;
      const acceptanceRate = decided > 0 ? Number(((accepted / decided) * 100).toFixed(1)) : 0;
      return {
        category_id: cat.id,
        title: cat.title,
        is_active: cat.is_active,
        total: catArticles.length,
        accepted,
        rejected,
        acceptance_rate: acceptanceRate
      };
    });

    const decidedArticles = store.articles.filter((a) => a.submitted_at && a.final_decision_at);
    let avgDays = 0;
    if (decidedArticles.length > 0) {
      const totalDays = decidedArticles.reduce((sum, a) => {
        const diffMs = new Date(a.final_decision_at) - new Date(a.submitted_at);
        return sum + Math.max(0, diffMs / (1000 * 60 * 60 * 24));
      }, 0);
      avgDays = Number((totalDays / decidedArticles.length).toFixed(1));
    }
    const avgOverallScore = store.reviews.length
      ? Number((store.reviews.reduce((s, r) => s + Number(r.score), 0) / store.reviews.length).toFixed(2))
      : 0;

    const rpt04 = {
      decided_articles_count: decidedArticles.length,
      avg_review_days: avgDays,
      total_reviews_count: store.reviews.length,
      avg_overall_score: avgOverallScore
    };

    return { rpt01, rpt02, rpt03, rpt04 };
  }

  return {
    readTabState,
    writeTabState,
    initDataStore,
    resetDataStore,
    evaluatePasswordStrength,
    getUsers,
    getBannedEmails,
    isEmailBanned,
    getUserById,
    getUserByEmail,
    registerUser,
    updateUserProfile,
    toggleUserActive,
    deleteUser,
    toggleReviewerRole,
    getCategories,
    getCategoryById,
    createCategory,
    updateCategory,
    toggleCategoryActive,
    deleteCategory,
    getArticles,
    getPublicArticles,
    getArticleAverageScore,
    getFeaturedArticlesByScore,
    getArticleById,
    getArticlesByAuthor,
    createArticle,
    updateArticle,
    submitDraftArticle,
    deleteArticle,
    adminDeleteArticle,
    reviseArticle,
    getAssignments,
    getAssignmentsByArticle,
    getAssignmentsByReviewer,
    getReviews,
    getReviewByAssignment,
    getReviewsForArticle,
    getAnonymousReviewsForAuthor,
    getAssignmentReplacementStatus,
    replacePendingReviewer,
    assignReviewers,
    submitReview,
    registerFinalDecision,
    getReportData
  };
})();
