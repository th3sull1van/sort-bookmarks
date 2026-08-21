// scripts/build-locales.js
// Generates i18n message dictionaries across 20 global languages.
const fs = require('fs');
const path = require('path');

const locales = {
  // 1. English (Default)
  en: {
    extName: { message: "Bookmark Sorter" },
    extDescription: { message: "Organize and sort your Chrome bookmarks and folders by name, URL, or creation date." },
    appTitle: { message: "Bookmark Sorter" },
    appSubtitle: { message: "Organize your bookmarks and folders" },
    labelTargetFolder: { message: "Where to organize:" },
    optAllBookmarks: { message: "🌐 All Bookmarks" },
    optBookmarksBar: { message: "📌 Bookmarks Bar" },
    optOtherBookmarks: { message: "📁 Other Bookmarks" },
    optMobileBookmarks: { message: "📱 Mobile Bookmarks" },
    labelSortBy: { message: "Sort criteria:" },
    sortTitle: { message: "🔤 Title / Name" },
    sortTitleDesc: { message: "Alphabetical (A-Z)" },
    sortUrl: { message: "🔗 URL / Site" },
    sortUrlDesc: { message: "Group by domain" },
    sortDate: { message: "📅 Date Added" },
    sortDateDesc: { message: "By creation date" },
    labelDirection: { message: "Direction:" },
    dirAsc: { message: "Ascending (A-Z / Oldest)" },
    dirDesc: { message: "Descending (Z-A / Newest)" },
    labelFolderPosition: { message: "Folder Position:" },
    posTop: { message: "Folders on top" },
    posBottom: { message: "Folders at bottom" },
    posMixed: { message: "Mix together" },
    optRecursive: { message: "Include subfolders" },
    optRecursiveDesc: { message: "Apply sorting to all nested levels" },
    optAutoSort: { message: "Auto-Sort in Real-Time" },
    optAutoSortDesc: { message: "Automatically sorts the folder when a new bookmark is added" },
    btnSort: { message: "Sort Bookmarks Now" },
    btnSorting: { message: "Sorting..." },
    statusProcessing: {
      message: "Processing \"$1\"...",
      placeholders: { folder: { content: "$1" } }
    },
    statusSuccess: {
      message: "Success! $1 folder(s) checked and $2 item(s) reorganized.",
      placeholders: { folders: { content: "$1" }, moved: { content: "$2" } }
    },
    statusAlreadySorted: { message: "All set! The bookmarks in this scope are already perfectly sorted." },
    statusCalculating: { message: "Calculating..." },
    badgeStats: {
      message: "$1 bookmarks • $2 folders",
      placeholders: { bookmarks: { content: "$1" }, folders: { content: "$2" } }
    },
    footerText: { message: "Manifest V3 • Safe & Fast" },
    untitled: { message: "Untitled" }
  },

  // 2. Mandarin Chinese Simplified (zh_CN)
  zh_CN: {
    extName: { message: "书签排序器" },
    extDescription: { message: "按名称、网址或添加日期整理和排序您的 Chrome 书签及文件夹。" },
    appTitle: { message: "书签排序器" },
    appSubtitle: { message: "轻松整理您的书签和文件夹" },
    labelTargetFolder: { message: "整理范围：" },
    optAllBookmarks: { message: "🌐 所有书签" },
    optBookmarksBar: { message: "📌 书签栏" },
    optOtherBookmarks: { message: "📁 其他书签" },
    optMobileBookmarks: { message: "📱 移动设备书签" },
    labelSortBy: { message: "排序依据：" },
    sortTitle: { message: "🔤 标题 / 名称" },
    sortTitleDesc: { message: "按字母顺序 (A-Z)" },
    sortUrl: { message: "🔗 网址 / 网站" },
    sortUrlDesc: { message: "按域名分组" },
    sortDate: { message: "📅 添加日期" },
    sortDateDesc: { message: "按创建时间" },
    labelDirection: { message: "排序方向：" },
    dirAsc: { message: "升序 (A-Z / 较早)" },
    dirDesc: { message: "降序 (Z-A / 较新)" },
    labelFolderPosition: { message: "文件夹位置：" },
    posTop: { message: "文件夹置顶" },
    posBottom: { message: "文件夹置底" },
    posMixed: { message: "混合排序" },
    optRecursive: { message: "包含子文件夹" },
    optRecursiveDesc: { message: "将排序应用至所有嵌套层级" },
    optAutoSort: { message: "实时自动排序" },
    optAutoSortDesc: { message: "添加新书签时自动整理所在文件夹" },
    btnSort: { message: "立即排序书签" },
    btnSorting: { message: "正在排序..." },
    statusProcessing: {
      message: "正在处理“$1”...",
      placeholders: { folder: { content: "$1" } }
    },
    statusSuccess: {
      message: "成功！已检查 $1 个文件夹，重新排列 $2 个项目。",
      placeholders: { folders: { content: "$1" }, moved: { content: "$2" } }
    },
    statusAlreadySorted: { message: "太棒了！该范围内的书签已按顺序排列。" },
    statusCalculating: { message: "正在计算..." },
    badgeStats: {
      message: "$1 个书签 • $2 个文件夹",
      placeholders: { bookmarks: { content: "$1" }, folders: { content: "$2" } }
    },
    footerText: { message: "Manifest V3 • 安全快捷" },
    untitled: { message: "未命名" }
  },

  // 3. Hindi (hi)
  hi: {
    extName: { message: "बुकमार्क सॉर्टर" },
    extDescription: { message: "नाम, URL या दिनांक के आधार पर अपने Chrome बुकमार्क और फ़ोल्डर्स को व्यवस्थित करें।" },
    appTitle: { message: "बुकमार्क सॉर्टर" },
    appSubtitle: { message: "अपने बुकमार्क और फ़ोल्डर व्यवस्थित करें" },
    labelTargetFolder: { message: "कहाँ व्यवस्थित करें:" },
    optAllBookmarks: { message: "🌐 सभी बुकमार्क" },
    optBookmarksBar: { message: "📌 बुकमार्क बार" },
    optOtherBookmarks: { message: "📁 अन्य बुकमार्क" },
    optMobileBookmarks: { message: "📱 मोबाइल बुकमार्क" },
    labelSortBy: { message: "सॉर्टिंग का आधार:" },
    sortTitle: { message: "🔤 शीर्षक / नाम" },
    sortTitleDesc: { message: "वर्णानुक्रम (A-Z)" },
    sortUrl: { message: "🔗 URL / साइट" },
    sortUrlDesc: { message: "डोमेन अनुसार" },
    sortDate: { message: "📅 जोड़ने की तारीख" },
    sortDateDesc: { message: "निर्माण तिथि द्वारा" },
    labelDirection: { message: "दिशा:" },
    dirAsc: { message: "आरोही (A-Z / पुराना)" },
    dirDesc: { message: "अवरोही (Z-A / नया)" },
    labelFolderPosition: { message: "फ़ोल्डर की स्थिति:" },
    posTop: { message: "फ़ोल्डर सबसे ऊपर" },
    posBottom: { message: "फ़ोल्डर सबसे नीचे" },
    posMixed: { message: "एक साथ मिलाएं" },
    optRecursive: { message: "सबफ़ोल्डर शामिल करें" },
    optRecursiveDesc: { message: "सभी आंतरिक स्तरों पर लागू करें" },
    optAutoSort: { message: "रीयल-टाइम ऑटो-सॉर्ट" },
    optAutoSortDesc: { message: "नया बुकमार्क जुड़ने पर फ़ोल्डर स्वचालित रूप से सॉर्ट करें" },
    btnSort: { message: "अभी बुकमार्क सॉर्ट करें" },
    btnSorting: { message: "सॉर्ट किया जा रहा है..." },
    statusProcessing: {
      message: "\"$1\" पर कार्रवाई हो रही है...",
      placeholders: { folder: { content: "$1" } }
    },
    statusSuccess: {
      message: "सफलता! $1 फ़ोल्डर जाँचे गए और $2 आइटम पुनर्व्यवस्थित किए गए।",
      placeholders: { folders: { content: "$1" }, moved: { content: "$2" } }
    },
    statusAlreadySorted: { message: "सब तैयार है! इस क्षेत्र के बुकमार्क पहले से ही क्रमबद्ध हैं।" },
    statusCalculating: { message: "गणना हो रही है..." },
    badgeStats: {
      message: "$1 बुकमार्क • $2 फ़ोल्डर",
      placeholders: { bookmarks: { content: "$1" }, folders: { content: "$2" } }
    },
    footerText: { message: "Manifest V3 • सुरक्षित और तेज़" },
    untitled: { message: "शीर्षकहीन" }
  },

  // 4. Spanish (es)
  es: {
    extName: { message: "Organizador de Marcadores" },
    extDescription: { message: "Organiza y ordena tus marcadores y carpetas de Chrome por nombre, URL o fecha de creación." },
    appTitle: { message: "Organizador de Marcadores" },
    appSubtitle: { message: "Organiza tus marcadores y carpetas" },
    labelTargetFolder: { message: "Dónde organizar:" },
    optAllBookmarks: { message: "🌐 Todos los marcadores" },
    optBookmarksBar: { message: "📌 Barra de marcadores" },
    optOtherBookmarks: { message: "📁 Otros marcadores" },
    optMobileBookmarks: { message: "📱 Marcadores del móvil" },
    labelSortBy: { message: "Criterio de ordenación:" },
    sortTitle: { message: "🔤 Título / Nombre" },
    sortTitleDesc: { message: "Orden alfabético (A-Z)" },
    sortUrl: { message: "🔗 URL / Sitio web" },
    sortUrlDesc: { message: "Agrupar por dominio" },
    sortDate: { message: "📅 Fecha de adición" },
    sortDateDesc: { message: "Por fecha de creación" },
    labelDirection: { message: "Dirección:" },
    dirAsc: { message: "Ascendente (A-Z / Antiguo)" },
    dirDesc: { message: "Descendente (Z-A / Reciente)" },
    labelFolderPosition: { message: "Posición de las carpetas:" },
    posTop: { message: "Carpetas al principio" },
    posBottom: { message: "Carpetas al final" },
    posMixed: { message: "Mezclar todo" },
    optRecursive: { message: "Incluir subcarpetas" },
    optRecursiveDesc: { message: "Aplica la ordenación a todos los niveles" },
    optAutoSort: { message: "Auto-ordenar en tiempo real" },
    optAutoSortDesc: { message: "Ordena la carpeta automáticamente al añadir un nuevo marcador" },
    btnSort: { message: "Ordenar Marcadores Ahora" },
    btnSorting: { message: "Ordenando..." },
    statusProcessing: {
      message: "Procesando \"$1\"...",
      placeholders: { folder: { content: "$1" } }
    },
    statusSuccess: {
      message: "¡Éxito! Se revisaron $1 carpeta(s) y se reorganizaron $2 elemento(s).",
      placeholders: { folders: { content: "$1" }, moved: { content: "$2" } }
    },
    statusAlreadySorted: { message: "¡Todo listo! Los marcadores seleccionados ya estaban ordenados." },
    statusCalculating: { message: "Calculando..." },
    badgeStats: {
      message: "$1 marcadores • $2 carpetas",
      placeholders: { bookmarks: { content: "$1" }, folders: { content: "$2" } }
    },
    footerText: { message: "Manifest V3 • Seguro y Rápido" },
    untitled: { message: "Sin título" }
  },

  // 5. French (fr)
  fr: {
    extName: { message: "Trieur de Favoris" },
    extDescription: { message: "Organisez et triez vos favoris et dossiers Chrome par nom, URL ou date de création." },
    appTitle: { message: "Trieur de Favoris" },
    appSubtitle: { message: "Organisez vos favoris et dossiers" },
    labelTargetFolder: { message: "Emplacement à trier :" },
    optAllBookmarks: { message: "🌐 Tous les favoris" },
    optBookmarksBar: { message: "📌 Barre de favoris" },
    optOtherBookmarks: { message: "📁 Autres favoris" },
    optMobileBookmarks: { message: "📱 Favoris mobiles" },
    labelSortBy: { message: "Critère de tri :" },
    sortTitle: { message: "🔤 Titre / Nom" },
    sortTitleDesc: { message: "Ordre alphabétique (A-Z)" },
    sortUrl: { message: "🔗 URL / Site" },
    sortUrlDesc: { message: "Grouper par domaine" },
    sortDate: { message: "📅 Date d'ajout" },
    sortDateDesc: { message: "Par date de création" },
    labelDirection: { message: "Direction :" },
    dirAsc: { message: "Croissant (A-Z / Ancien)" },
    dirDesc: { message: "Décroissant (Z-A / Récent)" },
    labelFolderPosition: { message: "Position des dossiers :" },
    posTop: { message: "Dossiers en haut" },
    posBottom: { message: "Dossiers en bas" },
    posMixed: { message: "Mélanger tout" },
    optRecursive: { message: "Inclure les sous-dossiers" },
    optRecursiveDesc: { message: "Appliquer à tous les sous-niveaux" },
    optAutoSort: { message: "Tri automatique en temps réel" },
    optAutoSortDesc: { message: "Trie automatiquement le dossier lors de l'ajout d'un favori" },
    btnSort: { message: "Trier les Favoris Maintenant" },
    btnSorting: { message: "Tri en cours..." },
    statusProcessing: {
      message: "Traitement de « $1 »...",
      placeholders: { folder: { content: "$1" } }
    },
    statusSuccess: {
      message: "Succès ! $1 dossier(s) vérifié(s) et $2 élément(s) réorganisé(s).",
      placeholders: { folders: { content: "$1" }, moved: { content: "$2" } }
    },
    statusAlreadySorted: { message: "Terminé ! Vos favoris étaient déjà parfaitement triés." },
    statusCalculating: { message: "Calcul en cours..." },
    badgeStats: {
      message: "$1 favoris • $2 dossiers",
      placeholders: { bookmarks: { content: "$1" }, folders: { content: "$2" } }
    },
    footerText: { message: "Manifest V3 • Sûr & Rapide" },
    untitled: { message: "Sans titre" }
  },

  // 6. Arabic (ar) - RTL
  ar: {
    extName: { message: "منظم الإشارات المرجعية" },
    extDescription: { message: "تنظيم وترتيب إشارات Chrome المرجعية والمجلدات حسب الاسم أو الرابط أو تاريخ الإضافة." },
    appTitle: { message: "منظم الإشارات المرجعية" },
    appSubtitle: { message: "تنظيم الإشارات المرجعية والمجلدات بسهولة" },
    labelTargetFolder: { message: "مكان التنظيم:" },
    optAllBookmarks: { message: "🌐 كل الإشارات المرجعية" },
    optBookmarksBar: { message: "📌 شريط الإشارات" },
    optOtherBookmarks: { message: "📁 إشارات أخرى" },
    optMobileBookmarks: { message: "📱 إشارات الجوال" },
    labelSortBy: { message: "معيار الترتيب:" },
    sortTitle: { message: "🔤 العنوان / الاسم" },
    sortTitleDesc: { message: "أبجدياً (أ-ي)" },
    sortUrl: { message: "🔗 الرابط / الموقع" },
    sortUrlDesc: { message: "تجميع حسب النطاق" },
    sortDate: { message: "📅 تاريخ الإضافة" },
    sortDateDesc: { message: "حسب تاريخ الإنشاء" },
    labelDirection: { message: "الاتجاه:" },
    dirAsc: { message: "تصاعدي (أ-ي / الأقدم)" },
    dirDesc: { message: "تنازلي (ي-أ / الأحدث)" },
    labelFolderPosition: { message: "موضع المجلدات:" },
    posTop: { message: "المجلدات في الأعلى" },
    posBottom: { message: "المجلدات في الأسفل" },
    posMixed: { message: "خلط الكل" },
    optRecursive: { message: "تضمين المجلدات الفرعية" },
    optRecursiveDesc: { message: "تطبيق الترتيب على جميع المستويات" },
    optAutoSort: { message: "ترتيب تلقائي في الوقت الفعلي" },
    optAutoSortDesc: { message: "ترتيب المجلد تلقائيًا عند إضافة إشارة مرجعية جديدة" },
    btnSort: { message: "ترتيب الإشارات الآن" },
    btnSorting: { message: "جاري الترتيب..." },
    statusProcessing: {
      message: "جاري معالجة \"$1\"...",
      placeholders: { folder: { content: "$1" } }
    },
    statusSuccess: {
      message: "تم بنجاح! تم فحص $1 مجلد(ات) وإعادة ترتيب $2 عنصر(عناصر).",
      placeholders: { folders: { content: "$1" }, moved: { content: "$2" } }
    },
    statusAlreadySorted: { message: "كل شيء جاهز! الإشارات في هذا النطاق مرتبة بالفعل." },
    statusCalculating: { message: "جاري الحساب..." },
    badgeStats: {
      message: "$1 إشارة • $2 مجلد",
      placeholders: { bookmarks: { content: "$1" }, folders: { content: "$2" } }
    },
    footerText: { message: "Manifest V3 • آمن وسريع" },
    untitled: { message: "بدون عنوان" }
  },

  // 7. Bengali (bn)
  bn: {
    extName: { message: "বুকমার্ক সর্টার" },
    extDescription: { message: "নাম, URL বা তারিখ অনুসারে আপনার Chrome বুকমার্ক এবং ফোল্ডার সাজান।" },
    appTitle: { message: "বুকমার্ক সর্টার" },
    appSubtitle: { message: "আপনার বুকমার্ক এবং ফোল্ডার সাজান" },
    labelTargetFolder: { message: "কোথায় সাজাবেন:" },
    optAllBookmarks: { message: "🌐 সমস্ত বুকমার্ক" },
    optBookmarksBar: { message: "📌 বুকমার্ক বার" },
    optOtherBookmarks: { message: "📁 অন্যান্য বুকমার্ক" },
    optMobileBookmarks: { message: "📱 মোবাইল বুকমার্ক" },
    labelSortBy: { message: "সাজানোর ভিত্তি:" },
    sortTitle: { message: "🔤 শিরোনাম / নাম" },
    sortTitleDesc: { message: "বর্ণানুক্রমিক (A-Z)" },
    sortUrl: { message: "🔗 URL / সাইট" },
    sortUrlDesc: { message: "ডোমেন অনুসারে" },
    sortDate: { message: "📅 যোগ করার তারিখ" },
    sortDateDesc: { message: "তৈরির তারিখ অনুসারে" },
    labelDirection: { message: "দিক:" },
    dirAsc: { message: "আরোহী (A-Z / পুরানো)" },
    dirDesc: { message: "অবরোহী (Z-A / নতুন)" },
    labelFolderPosition: { message: "ফোল্ডারের অবস্থান:" },
    posTop: { message: "ফোল্ডার শীর্ষে" },
    posBottom: { message: "ফোল্ডার নিচে" },
    posMixed: { message: "একসাথে মেশান" },
    optRecursive: { message: "সাবফোল্ডার অন্তর্ভুক্ত করুন" },
    optRecursiveDesc: { message: "সকল অভ্যন্তরীণ স্তরে প্রয়োগ করুন" },
    optAutoSort: { message: "রিয়েল-টাইম স্বয়ংক্রিয় সাজানো" },
    optAutoSortDesc: { message: "নতুন বুকমার্ক যোগ করার সময় ফোল্ডারটি স্বয়ংক্রিয়ভাবে সাজায়" },
    btnSort: { message: "এখনই বুকমার্ক সাজান" },
    btnSorting: { message: "সাজানো হচ্ছে..." },
    statusProcessing: {
      message: "\"$1\" প্রক্রিয়াকরণ করা হচ্ছে...",
      placeholders: { folder: { content: "$1" } }
    },
    statusSuccess: {
      message: "সফল! $1 ফোল্ডার পরীক্ষা এবং $2 আইটেম পুনর্বিন্যাস করা হয়েছে।",
      placeholders: { folders: { content: "$1" }, moved: { content: "$2" } }
    },
    statusAlreadySorted: { message: "সম্পন্ন! এই পরিধির বুকমার্কগুলি ইতিমধ্যে সাজানো ছিল।" },
    statusCalculating: { message: "গণনা করা হচ্ছে..." },
    badgeStats: {
      message: "$1 বুকমার্ক • $2 ফোল্ডার",
      placeholders: { bookmarks: { content: "$1" }, folders: { content: "$2" } }
    },
    footerText: { message: "Manifest V3 • নিরাপদ ও দ্রুত" },
    untitled: { message: "শিরোনামহীন" }
  },

  // 8. Portuguese (pt_BR)
  pt_BR: {
    extName: { message: "Organizador de Marcadores" },
    extDescription: { message: "Organize e ordene seus favoritos do Chrome por nome, URL ou data de adição, com suporte a pastas e subpastas." },
    appTitle: { message: "Organizador de Marcadores" },
    appSubtitle: { message: "Organize seus favoritos e pastas" },
    labelTargetFolder: { message: "Onde organizar:" },
    optAllBookmarks: { message: "🌐 Todos os Marcadores" },
    optBookmarksBar: { message: "📌 Barra de favoritos" },
    optOtherBookmarks: { message: "📁 Outros favoritos" },
    optMobileBookmarks: { message: "📱 Favoritos móveis" },
    labelSortBy: { message: "Critério de ordenação:" },
    sortTitle: { message: "🔤 Título / Nome" },
    sortTitleDesc: { message: "Ordem alfabética (A-Z)" },
    sortUrl: { message: "🔗 URL / Site" },
    sortUrlDesc: { message: "Agrupar por domínio" },
    sortDate: { message: "📅 Data de Adição" },
    sortDateDesc: { message: "Por data de criação" },
    labelDirection: { message: "Direção:" },
    dirAsc: { message: "Crescente (A-Z / Antigo)" },
    dirDesc: { message: "Decrescente (Z-A / Recente)" },
    labelFolderPosition: { message: "Posição das Pastas:" },
    posTop: { message: "Pastas no topo" },
    posBottom: { message: "Pastas no final" },
    posMixed: { message: "Misturar tudo" },
    optRecursive: { message: "Incluir subpastas" },
    optRecursiveDesc: { message: "Aplica a ordenação a todos os níveis internos" },
    optAutoSort: { message: "Ordenação Automática em Tempo Real" },
    optAutoSortDesc: { message: "Organiza a pasta automaticamente ao adicionar um novo favorito" },
    btnSort: { message: "Organizar Marcadores Agora" },
    btnSorting: { message: "Organizando..." },
    statusProcessing: {
      message: "Processando \"$1\"...",
      placeholders: { folder: { content: "$1" } }
    },
    statusSuccess: {
      message: "Sucesso! $1 pasta(s) verificadas e $2 item(ns) reorganizados.",
      placeholders: { folders: { content: "$1" }, moved: { content: "$2" } }
    },
    statusAlreadySorted: { message: "Tudo certo! Os favoritos deste escopo já estavam perfeitamente ordenados." },
    statusCalculating: { message: "Calculando..." },
    badgeStats: {
      message: "$1 favoritos • $2 pastas",
      placeholders: { bookmarks: { content: "$1" }, folders: { content: "$2" } }
    },
    footerText: { message: "Manifest V3 • Seguro e Rápido" },
    untitled: { message: "Sem título" }
  },

  // 9. Russian (ru)
  ru: {
    extName: { message: "Сортировщик Закладок" },
    extDescription: { message: "Организуйте и сортируйте закладки и папки Chrome по имени, URL или дате добавления." },
    appTitle: { message: "Сортировщик Закладок" },
    appSubtitle: { message: "Организуйте свои закладки и папки" },
    labelTargetFolder: { message: "Где сортировать:" },
    optAllBookmarks: { message: "🌐 Все закладки" },
    optBookmarksBar: { message: "📌 Панель закладок" },
    optOtherBookmarks: { message: "📁 Другие закладки" },
    optMobileBookmarks: { message: "📱 Мобильные закладки" },
    labelSortBy: { message: "Критерий сортировки:" },
    sortTitle: { message: "🔤 Название / Имя" },
    sortTitleDesc: { message: "По алфавиту (А-Я)" },
    sortUrl: { message: "🔗 URL / Сайт" },
    sortUrlDesc: { message: "Группировка по домену" },
    sortDate: { message: "📅 Дата добавления" },
    sortDateDesc: { message: "По дате создания" },
    labelDirection: { message: "Направление:" },
    dirAsc: { message: "По возрастанию (А-Я / Старые)" },
    dirDesc: { message: "По убыванию (Я-А / Новые)" },
    labelFolderPosition: { message: "Позиция папок:" },
    posTop: { message: "Папки сверху" },
    posBottom: { message: "Папки снизу" },
    posMixed: { message: "Перемешать всё" },
    optRecursive: { message: "Включая подпапки" },
    optRecursiveDesc: { message: "Применить ко всем уровням вложенности" },
    optAutoSort: { message: "Автосортировка в реальном времени" },
    optAutoSortDesc: { message: "Автоматически упорядочивает папку при добавлении новой закладки" },
    btnSort: { message: "Сортировать закладки" },
    btnSorting: { message: "Сортировка..." },
    statusProcessing: {
      message: "Обработка «$1»...",
      placeholders: { folder: { content: "$1" } }
    },
    statusSuccess: {
      message: "Готово! Проверено папок: $1, перемещено элементов: $2.",
      placeholders: { folders: { content: "$1" }, moved: { content: "$2" } }
    },
    statusAlreadySorted: { message: "Все закладки в выбранной области уже упорядочены." },
    statusCalculating: { message: "Вычисление..." },
    badgeStats: {
      message: "Закладок: $1 • Папок: $2",
      placeholders: { bookmarks: { content: "$1" }, folders: { content: "$2" } }
    },
    footerText: { message: "Manifest V3 • Безопасно и быстро" },
    untitled: { message: "Без названия" }
  },

  // 10. Urdu (ur) - RTL
  ur: {
    extName: { message: "بک مارک ترتیب کار" },
    extDescription: { message: "اپنے کروم بُک مارکس اور فولڈرز کو نام، URL یا تاریخ کے لحاظ سے ترتیب دیں۔" },
    appTitle: { message: "بک مارک ترتیب کار" },
    appSubtitle: { message: "اپنے بُک مارکس اور فولڈرز کو منظم کریں" },
    labelTargetFolder: { message: "کہاں ترتیب دیں:" },
    optAllBookmarks: { message: "🌐 تمام بُک مارکس" },
    optBookmarksBar: { message: "📌 بُک مارکس بار" },
    optOtherBookmarks: { message: "📁 دیگر بُک مارکس" },
    optMobileBookmarks: { message: "📱 موبائل بُک مارکس" },
    labelSortBy: { message: "ترتیب کا معیار:" },
    sortTitle: { message: "🔤 عنوان / نام" },
    sortTitleDesc: { message: "حروف تہجی کے مطابق (A-Z)" },
    sortUrl: { message: "🔗 URL / ویب سائٹ" },
    sortUrlDesc: { message: "ڈومین کے لحاظ سے" },
    sortDate: { message: "📅 شامل کرنے کی تاریخ" },
    sortDateDesc: { message: "تخلیق کی تاریخ کے مطابق" },
    labelDirection: { message: "سمت:" },
    dirAsc: { message: "صعودی (A-Z / پرانا)" },
    dirDesc: { message: "نزولی (Z-A / نیا)" },
    labelFolderPosition: { message: "فولڈرز کی پوزیشن:" },
    posTop: { message: "فولڈرز سب سے اوپر" },
    posBottom: { message: "فولڈرز سب سے نیچے" },
    posMixed: { message: "سب کو ملا دیں" },
    optRecursive: { message: "ذیلی فولڈرز شامل کریں" },
    optRecursiveDesc: { message: "تمام اندرونی سطحوں پر لاگو کریں" },
    optAutoSort: { message: "ریئل ٹائم خودکار ترتیب" },
    optAutoSortDesc: { message: "نیا بُک مارک شامل کرنے پر فولڈر خود بخود ترتیب دیں" },
    btnSort: { message: "ابھی بُک مارکس ترتیب دیں" },
    btnSorting: { message: "ترتیب دی جا رہی ہے..." },
    statusProcessing: {
      message: "\"$1\" پر کام ہو رہا ہے...",
      placeholders: { folder: { content: "$1" } }
    },
    statusSuccess: {
      message: "کامیابی! $1 فولڈرز چیک کیے گئے اور $2 آئٹمز دوبارہ ترتیب دیے گئے۔",
      placeholders: { folders: { content: "$1" }, moved: { content: "$2" } }
    },
    statusAlreadySorted: { message: "سب تیار ہے! اس دائرہ کار کے بُک مارکس پہلے ہی ترتیب شدہ ہیں۔" },
    statusCalculating: { message: "حساب لگایا جا رہا ہے..." },
    badgeStats: {
      message: "$1 بُک مارکس • $2 فولڈرز",
      placeholders: { bookmarks: { content: "$1" }, folders: { content: "$2" } }
    },
    footerText: { message: "Manifest V3 • محفوظ اور تیز" },
    untitled: { message: "بغیر عنوان" }
  },

  // 11. Indonesian (id)
  id: {
    extName: { message: "Pengurut Bookmark" },
    extDescription: { message: "Atur dan urutkan bookmark dan folder Chrome berdasarkan nama, URL, atau tanggal dibuat." },
    appTitle: { message: "Pengurut Bookmark" },
    appSubtitle: { message: "Atur bookmark dan folder Anda" },
    labelTargetFolder: { message: "Lokasi pengurutan:" },
    optAllBookmarks: { message: "🌐 Semua Bookmark" },
    optBookmarksBar: { message: "📌 Bilah Bookmark" },
    optOtherBookmarks: { message: "📁 Bookmark Lainnya" },
    optMobileBookmarks: { message: "📱 Bookmark Seluler" },
    labelSortBy: { message: "Kriteria pengurutan:" },
    sortTitle: { message: "🔤 Judul / Nama" },
    sortTitleDesc: { message: "Alfabetis (A-Z)" },
    sortUrl: { message: "🔗 URL / Situs" },
    sortUrlDesc: { message: "Kelompokkan menurut domain" },
    sortDate: { message: "📅 Tanggal Ditambahkan" },
    sortDateDesc: { message: "Berdasarkan tanggal dibuat" },
    labelDirection: { message: "Arah:" },
    dirAsc: { message: "Menaik (A-Z / Terlama)" },
    dirDesc: { message: "Menurun (Z-A / Terbaru)" },
    labelFolderPosition: { message: "Posisi Folder:" },
    posTop: { message: "Folder di atas" },
    posBottom: { message: "Folder di bawah" },
    posMixed: { message: "Campur semua" },
    optRecursive: { message: "Sertakan subfolder" },
    optRecursiveDesc: { message: "Terapkan ke semua tingkat di dalamnya" },
    optAutoSort: { message: "Pengurutan Otomatis Real-Time" },
    optAutoSortDesc: { message: "Mengurutkan folder secara otomatis saat bookmark baru ditambahkan" },
    btnSort: { message: "Urutkan Bookmark Sekarang" },
    btnSorting: { message: "Mengurutkan..." },
    statusProcessing: {
      message: "Memproses \"$1\"...",
      placeholders: { folder: { content: "$1" } }
    },
    statusSuccess: {
      message: "Berhasil! $1 folder diperiksa dan $2 item diatur ulang.",
      placeholders: { folders: { content: "$1" }, moved: { content: "$2" } }
    },
    statusAlreadySorted: { message: "Selesai! Bookmark dalam cakupan ini sudah tersusun rapi." },
    statusCalculating: { message: "Menghitung..." },
    badgeStats: {
      message: "$1 bookmark • $2 folder",
      placeholders: { bookmarks: { content: "$1" }, folders: { content: "$2" } }
    },
    footerText: { message: "Manifest V3 • Aman & Cepat" },
    untitled: { message: "Tanpa judul" }
  },

  // 12. German (de)
  de: {
    extName: { message: "Lesezeichen-Sortierer" },
    extDescription: { message: "Organisieren und sortieren Sie Ihre Chrome-Lesezeichen und Ordner nach Name, URL oder Erstellungsdatum." },
    appTitle: { message: "Lesezeichen-Sortierer" },
    appSubtitle: { message: "Lesezeichen und Ordner organisieren" },
    labelTargetFolder: { message: "Zu sortierender Bereich:" },
    optAllBookmarks: { message: "🌐 Alle Lesezeichen" },
    optBookmarksBar: { message: "📌 Lesezeichenleiste" },
    optOtherBookmarks: { message: "📁 Weitere Lesezeichen" },
    optMobileBookmarks: { message: "📱 Mobile Lesezeichen" },
    labelSortBy: { message: "Sortierkriterium:" },
    sortTitle: { message: "🔤 Titel / Name" },
    sortTitleDesc: { message: "Alphabetisch (A-Z)" },
    sortUrl: { message: "🔗 URL / Website" },
    sortUrlDesc: { message: "Nach Domain gruppieren" },
    sortDate: { message: "📅 Hinzugefügt am" },
    sortDateDesc: { message: "Nach Erstellungsdatum" },
    labelDirection: { message: "Richtung:" },
    dirAsc: { message: "Aufsteigend (A-Z / Älteste)" },
    dirDesc: { message: "Absteigend (Z-A / Neueste)" },
    labelFolderPosition: { message: "Ordnerposition:" },
    posTop: { message: "Ordner oben" },
    posBottom: { message: "Ordner unten" },
    posMixed: { message: "Alles mischen" },
    optRecursive: { message: "Unterordner einbeziehen" },
    optRecursiveDesc: { message: "Auf alle Unterebenen anwenden" },
    optAutoSort: { message: "Echtzeit-Autosortierung" },
    optAutoSortDesc: { message: "Sortiert den Ordner automatisch, wenn ein neues Lesezeichen hinzugefügt wird" },
    btnSort: { message: "Lesezeichen jetzt sortieren" },
    btnSorting: { message: "Sortiere..." },
    statusProcessing: {
      message: "Verarbeite „$1“...",
      placeholders: { folder: { content: "$1" } }
    },
    statusSuccess: {
      message: "Erfolg! $1 Ordner geprüft und $2 Elemente neu angeordnet.",
      placeholders: { folders: { content: "$1" }, moved: { content: "$2" } }
    },
    statusAlreadySorted: { message: "Alles bereit! Die Lesezeichen in diesem Bereich waren bereits perfekt sortiert." },
    statusCalculating: { message: "Berechne..." },
    badgeStats: {
      message: "$1 Lesezeichen • $2 Ordner",
      placeholders: { bookmarks: { content: "$1" }, folders: { content: "$2" } }
    },
    footerText: { message: "Manifest V3 • Sicher & Schnell" },
    untitled: { message: "Ohne Titel" }
  },

  // 13. Japanese (ja)
  ja: {
    extName: { message: "ブックマーク並べ替え" },
    extDescription: { message: "Chromeのブックマークやフォルダを名前、URL、追加日時順に整理・並べ替えます。" },
    appTitle: { message: "ブックマーク並べ替え" },
    appSubtitle: { message: "ブックマークとフォルダを簡単整理" },
    labelTargetFolder: { message: "並べ替え対象：" },
    optAllBookmarks: { message: "🌐 すべてのブックマーク" },
    optBookmarksBar: { message: "📌 ブックマーク バー" },
    optOtherBookmarks: { message: "📁 その他のブックマーク" },
    optMobileBookmarks: { message: "📱 モバイルのブックマーク" },
    labelSortBy: { message: "並べ替え基準：" },
    sortTitle: { message: "🔤 タイトル / 名前" },
    sortTitleDesc: { message: "五十音・アルファベット順" },
    sortUrl: { message: "🔗 URL / サイト" },
    sortUrlDesc: { message: "ドメインごとにグループ化" },
    sortDate: { message: "📅 追加日時" },
    sortDateDesc: { message: "作成日時順" },
    labelDirection: { message: "並び順：" },
    dirAsc: { message: "昇順 (A-Z / 古い順)" },
    dirDesc: { message: "降順 (Z-A / 新しい順)" },
    labelFolderPosition: { message: "フォルダの位置：" },
    posTop: { message: "フォルダを上に配置" },
    posBottom: { message: "フォルダを下に配置" },
    posMixed: { message: "混在させる" },
    optRecursive: { message: "サブフォルダを含める" },
    optRecursiveDesc: { message: "すべての階層に並べ替えを適用" },
    optAutoSort: { message: "リアルタイム自動並べ替え" },
    optAutoSortDesc: { message: "新しいブックマークが追加された時にフォルダを自動整理" },
    btnSort: { message: "今すぐ並べ替える" },
    btnSorting: { message: "並べ替え中..." },
    statusProcessing: {
      message: "「$1」を処理中...",
      placeholders: { folder: { content: "$1" } }
    },
    statusSuccess: {
      message: "完了！ $1 個のフォルダを確認し、$2 個の項目を並べ替えました。",
      placeholders: { folders: { content: "$1" }, moved: { content: "$2" } }
    },
    statusAlreadySorted: { message: "完了！ この対象のブックマークは既に整列されています。" },
    statusCalculating: { message: "計算中..." },
    badgeStats: {
      message: "$1 個のブックマーク • $2 個のフォルダ",
      placeholders: { bookmarks: { content: "$1" }, folders: { content: "$2" } }
    },
    footerText: { message: "Manifest V3 • 安全＆高速" },
    untitled: { message: "無題" }
  },

  // 14. Marathi (mr)
  mr: {
    extName: { message: "बुकमार्क सॉर्टर" },
    extDescription: { message: "नाव, URL किंवा निर्मिती तारखेनुसार तुमचे Chrome बुकमार्क आणि फोल्डर्स क्रमवारी लावा." },
    appTitle: { message: "बुकमार्क सॉर्टर" },
    appSubtitle: { message: "बुकमार्क आणि फोल्डर व्यवस्थित करा" },
    labelTargetFolder: { message: "कुठे व्यवस्थित करायचे:" },
    optAllBookmarks: { message: "🌐 सर्व बुकमार्क" },
    optBookmarksBar: { message: "📌 बुकमार्क बार" },
    optOtherBookmarks: { message: "📁 इतर बुकमार्क" },
    optMobileBookmarks: { message: "📱 मोबाइल बुकमार्क" },
    labelSortBy: { message: "सॉर्ट करण्याचे निकष:" },
    sortTitle: { message: "🔤 शीर्षक / नाव" },
    sortTitleDesc: { message: "वर्णानुक्रमे (A-Z)" },
    sortUrl: { message: "🔗 URL / वेबसाइट" },
    sortUrlDesc: { message: "डोमेननुसार" },
    sortDate: { message: "📅 जोडल्याची तारीख" },
    sortDateDesc: { message: "निर्मितीच्या तारखेनुसार" },
    labelDirection: { message: "दिशा:" },
    dirAsc: { message: "चढता क्रम (A-Z / जुने)" },
    dirDesc: { message: "उतरता क्रम (Z-A / नवीन)" },
    labelFolderPosition: { message: "फोल्डरची स्थिती:" },
    posTop: { message: "फोल्डर सर्वात वर" },
    posBottom: { message: "फोल्डर खाली" },
    posMixed: { message: "सर्व एकत्र करा" },
    optRecursive: { message: "उप-फोल्डर्स समाविष्ट करा" },
    optRecursiveDesc: { message: "सर्व अंतर्गत स्तरांवर लागू करा" },
    optAutoSort: { message: "रिअल-टाइम ऑटो-सॉर्ट" },
    optAutoSortDesc: { message: "नवीन बुकमार्क जोडल्यावर फोल्डर आपोआप क्रमवारी लावा" },
    btnSort: { message: "आता बुकमार्क क्रमवारी लावा" },
    btnSorting: { message: "क्रमवारी लावत आहे..." },
    statusProcessing: {
      message: "\"$1\" प्रक्रिया करत आहे...",
      placeholders: { folder: { content: "$1" } }
    },
    statusSuccess: {
      message: "यशस्वी! $1 फोल्डर्स तपासले आणि $2 आयटम पुनर्रचना केले.",
      placeholders: { folders: { content: "$1" }, moved: { content: "$2" } }
    },
    statusAlreadySorted: { message: "सर्व काही व्यवस्थित आहे! बुकमार्क आधीपासूनच योग्य क्रमाने आहेत." },
    statusCalculating: { message: "गणना करत आहे..." },
    badgeStats: {
      message: "$1 बुकमार्क • $2 फोल्डर",
      placeholders: { bookmarks: { content: "$1" }, folders: { content: "$2" } }
    },
    footerText: { message: "Manifest V3 • सुरक्षित आणि जलद" },
    untitled: { message: "शीर्षक नसलेले" }
  },

  // 15. Telugu (te)
  te: {
    extName: { message: "బుక్‌మార్క్ సార్టర్" },
    extDescription: { message: "పేరు, URL లేదా తేదీ ఆధారంగా మీ Chrome బుక్‌మార్క్‌లు మరియు ఫోల్డర్‌లను క్రమబద్ధీకరించండి." },
    appTitle: { message: "బుక్‌మార్క్ సార్టర్" },
    appSubtitle: { message: "మీ బుక్‌మార్క్‌లు మరియు ఫోల్డర్‌లను అమర్చండి" },
    labelTargetFolder: { message: "ఎక్కడ నిర్వహించాలి:" },
    optAllBookmarks: { message: "🌐 అన్ని బుక్‌మార్క్‌లు" },
    optBookmarksBar: { message: "📌 బుక్‌మార్క్‌ల బార్" },
    optOtherBookmarks: { message: "📁 ఇతర బుక్‌మార్క్‌లు" },
    optMobileBookmarks: { message: "📱 మొబైల్ బుక్‌మార్క్‌లు" },
    labelSortBy: { message: "క్రమబద్ధీకరణ ప్రమాణం:" },
    sortTitle: { message: "🔤 శీర్షిక / పేరు" },
    sortTitleDesc: { message: "అక్షర క్రమం (A-Z)" },
    sortUrl: { message: "🔗 URL / సైట్" },
    sortUrlDesc: { message: "డొమైన్ వారీగా" },
    sortDate: { message: "📅 జోడించిన తేదీ" },
    sortDateDesc: { message: "సృష్టించిన తేదీ ప్రకారం" },
    labelDirection: { message: "దిశ:" },
    dirAsc: { message: "ఆరోహణ (A-Z / పాతవి)" },
    dirDesc: { message: "అవరోహణ (Z-A / కొత్తవి)" },
    labelFolderPosition: { message: "ఫోల్డర్ స్థానం:" },
    posTop: { message: "ఫోల్డర్‌లు పైభాగంలో" },
    posBottom: { message: "ఫోల్డర్‌లు దిగువన" },
    posMixed: { message: "అన్నీ కలపండి" },
    optRecursive: { message: "సబ్‌ఫోల్డర్‌లను చేర్చండి" },
    optRecursiveDesc: { message: "అన్ని అంతర్గత స్థాయిలకు వర్తింపజేయండి" },
    optAutoSort: { message: "రియల్-టైమ్ ఆటో-సార్ట్" },
    optAutoSortDesc: { message: "కొత్త బుక్‌మార్క్ జోడించినప్పుడు ఫోల్డర్‌ను స్వయంచాలకంగా క్రమబద్ధీకరిస్తుంది" },
    btnSort: { message: "ఇప్పుడే క్రమబద్ధీకరించండి" },
    btnSorting: { message: "క్రమబద్ధీకరిస్తోంది..." },
    statusProcessing: {
      message: "\"$1\" ప్రాసెస్ చేస్తోంది...",
      placeholders: { folder: { content: "$1" } }
    },
    statusSuccess: {
      message: "విజయం! $1 ఫోల్డర్‌లు తనిఖీ చేయబడ్డాయి మరియు $2 అంశాలు పునర్వ్యవస్థీకరించబడ్డాయి.",
      placeholders: { folders: { content: "$1" }, moved: { content: "$2" } }
    },
    statusAlreadySorted: { message: "అన్నీ సిద్ధంగా ఉన్నాయి! ఈ పరిధిలోని బుక్‌మార్క్‌లు ఇప్పటికే క్రమబద్ధీకరించబడ్డాయి." },
    statusCalculating: { message: "లెక్కిస్తోంది..." },
    badgeStats: {
      message: "$1 బుక్‌మార్క్‌లు • $2 ఫోల్డర్‌లు",
      placeholders: { bookmarks: { content: "$1" }, folders: { content: "$2" } }
    },
    footerText: { message: "Manifest V3 • సురక్షితమైన & వేగవంతమైన" },
    untitled: { message: "శీర్షిక లేనిది" }
  },

  // 16. Turkish (tr)
  tr: {
    extName: { message: "Yer İşareti Sıralayıcı" },
    extDescription: { message: "Chrome yer işaretlerinizi ve klasörlerinizi ada, URL'ye veya ekleme tarihine göre düzenleyin ve sıralayın." },
    appTitle: { message: "Yer İşareti Sıralayıcı" },
    appSubtitle: { message: "Yer işaretlerinizi ve klasörlerinizi düzenleyin" },
    labelTargetFolder: { message: "Düzenleme konumu:" },
    optAllBookmarks: { message: "🌐 Tüm Yer İşaretleri" },
    optBookmarksBar: { message: "📌 Yer İşareti Çubuğu" },
    optOtherBookmarks: { message: "📁 Diğer Yer İşaretleri" },
    optMobileBookmarks: { message: "📱 Mobil Yer İşaretleri" },
    labelSortBy: { message: "Sıralama ölçütü:" },
    sortTitle: { message: "🔤 Başlık / Ad" },
    sortTitleDesc: { message: "Alfabetik (A-Z)" },
    sortUrl: { message: "🔗 URL / Site" },
    sortUrlDesc: { message: "Alan adına göre grupla" },
    sortDate: { message: "📅 Eklenme Tarihi" },
    sortDateDesc: { message: "Oluşturma tarihine göre" },
    labelDirection: { message: "Yön:" },
    dirAsc: { message: "Artan (A-Z / En Eski)" },
    dirDesc: { message: "Azalan (Z-A / En Yeni)" },
    labelFolderPosition: { message: "Klasör Konumu:" },
    posTop: { message: "Klasörler üstte" },
    posBottom: { message: "Klasörler altta" },
    posMixed: { message: "Hepsini karıştır" },
    optRecursive: { message: "Alt klasörleri dahil et" },
    optRecursiveDesc: { message: "Tüm alt düzeylere uygula" },
    optAutoSort: { message: "Gerçek Zamanlı Otomatik Sıralama" },
    optAutoSortDesc: { message: "Yeni bir yer işareti eklendiğinde klasörü otomatik olarak sıralar" },
    btnSort: { message: "Yer İşaretlerini Sırala" },
    btnSorting: { message: "Sıralanıyor..." },
    statusProcessing: {
      message: "\"$1\" işleniyor...",
      placeholders: { folder: { content: "$1" } }
    },
    statusSuccess: {
      message: "Başarılı! $1 klasör kontrol edildi ve $2 öğe yeniden düzenlendi.",
      placeholders: { folders: { content: "$1" }, moved: { content: "$2" } }
    },
    statusAlreadySorted: { message: "Harika! Bu kapsamdaki yer işaretleri zaten mükemmel sıralanmış." },
    statusCalculating: { message: "Hesaplanıyor..." },
    badgeStats: {
      message: "$1 yer işareti • $2 klasör",
      placeholders: { bookmarks: { content: "$1" }, folders: { content: "$2" } }
    },
    footerText: { message: "Manifest V3 • Güvenli ve Hızlı" },
    untitled: { message: "Başlıksız" }
  },

  // 17. Tamil (ta)
  ta: {
    extName: { message: "புக்மார்க் வரிசைப்படுத்தி" },
    extDescription: { message: "பெயர், URL அல்லது தேதி வாரியாக உங்கள் Chrome புக்மார்க்குகள் மற்றும் கோப்புறைகளை ஒழுங்கமைக்கவும்." },
    appTitle: { message: "புக்மார்க் வரிசைப்படுத்தி" },
    appSubtitle: { message: "புக்மார்க்குகள் மற்றும் கோப்புறைகளை ஒழுங்கமைக்கவும்" },
    labelTargetFolder: { message: "எங்கு ஒழுங்கமைக்க வேண்டும்:" },
    optAllBookmarks: { message: "🌐 அனைத்து புக்மார்க்குகளும்" },
    optBookmarksBar: { message: "📌 புக்மார்க் பட்டி" },
    optOtherBookmarks: { message: "📁 பிற புக்மார்க்குகள்" },
    optMobileBookmarks: { message: "📱 மொபைல் புக்மார்க்குகள்" },
    labelSortBy: { message: "வரிசைப்படுத்தும் முறை:" },
    sortTitle: { message: "🔤 தலைப்பு / பெயர்" },
    sortTitleDesc: { message: "அகரவரிசை (A-Z)" },
    sortUrl: { message: "🔗 URL / தளம்" },
    sortUrlDesc: { message: "டொமைன் வாரியாக" },
    sortDate: { message: "📅 சேர்க்கப்பட்ட தேதி" },
    sortDateDesc: { message: "உருவாக்கப்பட்ட தேதி வாரியாக" },
    labelDirection: { message: "திசை:" },
    dirAsc: { message: "ஏறுவரிசை (A-Z / பழையது)" },
    dirDesc: { message: "இறங்குவரிசை (Z-A / புதியது)" },
    labelFolderPosition: { message: "கோப்புறையின் நிலை:" },
    posTop: { message: "கோப்புறைகள் மேலே" },
    posBottom: { message: "கோப்புறைகள் கீழே" },
    posMixed: { message: "அனைத்தையும் கலக்கவும்" },
    optRecursive: { message: "துணை கோப்புறைகளைச் சேர்க்கவும்" },
    optRecursiveDesc: { message: "அனைத்து நிலைகளுக்கும் பயன்படுத்தவும்" },
    optAutoSort: { message: "நிகழ்நேர தானியங்கு வரிசைப்படுத்தல்" },
    optAutoSortDesc: { message: "புதிய புக்மார்க் சேர்க்கப்படும்போது கோப்புறையை தானாகவே வரிசைப்படுத்துகிறது" },
    btnSort: { message: "இப்போதே வரிசைப்படுத்தவும்" },
    btnSorting: { message: "வரிசைப்படுத்துகிறது..." },
    statusProcessing: {
      message: "\"$1\" செயலாக்கப்படுகிறது...",
      placeholders: { folder: { content: "$1" } }
    },
    statusSuccess: {
      message: "வெற்றி! $1 கோப்புறைகள் சரிபார்க்கப்பட்டு $2 உருப்படிகள் மாற்றியமைக்கப்பட்டன.",
      placeholders: { folders: { content: "$1" }, moved: { content: "$2" } }
    },
    statusAlreadySorted: { message: "அனைத்தும் தயார்! இந்த பகுதியில் உள்ள புக்மார்க்குகள் ஏற்கனவே சரியாக உள்ளன." },
    statusCalculating: { message: "கணக்கிடுகிறது..." },
    badgeStats: {
      message: "$1 புக்மார்க்குகள் • $2 கோப்புறைகள்",
      placeholders: { bookmarks: { content: "$1" }, folders: { content: "$2" } }
    },
    footerText: { message: "Manifest V3 • பாதுகாப்பானது & விரைவானது" },
    untitled: { message: "தலைப்பற்றது" }
  },

  // 18. Vietnamese (vi)
  vi: {
    extName: { message: "Sắp Xếp Dấu Trang" },
    extDescription: { message: "Sắp xếp dấu trang và thư mục Chrome theo tên, URL hoặc ngày tạo dễ dàng." },
    appTitle: { message: "Sắp Xếp Dấu Trang" },
    appSubtitle: { message: "Quản lý dấu trang và thư mục" },
    labelTargetFolder: { message: "Vị trí sắp xếp:" },
    optAllBookmarks: { message: "🌐 Tất cả dấu trang" },
    optBookmarksBar: { message: "📌 Thanh dấu trang" },
    optOtherBookmarks: { message: "📁 Dấu trang khác" },
    optMobileBookmarks: { message: "📱 Dấu trang di động" },
    labelSortBy: { message: "Tiêu chí sắp xếp:" },
    sortTitle: { message: "🔤 Tiêu đề / Tên" },
    sortTitleDesc: { message: "Theo bảng chữ cái (A-Z)" },
    sortUrl: { message: "🔗 URL / Trang web" },
    sortUrlDesc: { message: "Nhóm theo tên miền" },
    sortDate: { message: "📅 Ngày thêm" },
    sortDateDesc: { message: "Theo ngày tạo" },
    labelDirection: { message: "Thứ tự:" },
    dirAsc: { message: "Tăng dần (A-Z / Cũ nhất)" },
    dirDesc: { message: "Giảm dần (Z-A / Mới nhất)" },
    labelFolderPosition: { message: "Vị trí thư mục:" },
    posTop: { message: "Thư mục ở trên" },
    posBottom: { message: "Thư mục ở dưới" },
    posMixed: { message: "Trộn lẫn tất cả" },
    optRecursive: { message: "Bao gồm thư mục con" },
    optRecursiveDesc: { message: "Áp dụng cho tất cả các cấp bên trong" },
    optAutoSort: { message: "Tự động sắp xếp thời gian thực" },
    optAutoSortDesc: { message: "Tự động sắp xếp lại thư mục khi thêm dấu trang mới" },
    btnSort: { message: "Sắp Xếp Dấu Trang Ngay" },
    btnSorting: { message: "Đang sắp xếp..." },
    statusProcessing: {
      message: "Đang xử lý \"$1\"...",
      placeholders: { folder: { content: "$1" } }
    },
    statusSuccess: {
      message: "Thành công! Đã kiểm tra $1 thư mục và sắp xếp lại $2 mục.",
      placeholders: { folders: { content: "$1" }, moved: { content: "$2" } }
    },
    statusAlreadySorted: { message: "Hoàn tất! Các dấu trang trong phạm vi này đã được sắp xếp chuẩn xác." },
    statusCalculating: { message: "Đang tính toán..." },
    badgeStats: {
      message: "$1 dấu trang • $2 thư mục",
      placeholders: { bookmarks: { content: "$1" }, folders: { content: "$2" } }
    },
    footerText: { message: "Manifest V3 • An toàn & Nhanh chóng" },
    untitled: { message: "Không có tiêu đề" }
  },

  // 19. Korean (ko)
  ko: {
    extName: { message: "북마크 정렬기" },
    extDescription: { message: "Chrome 북마크 및 폴더를 이름, URL 또는 추가된 날짜순으로 정리하고 정렬합니다." },
    appTitle: { message: "북마크 정렬기" },
    appSubtitle: { message: "북마크와 폴더를 간편하게 정리하세요" },
    labelTargetFolder: { message: "정렬 대상:" },
    optAllBookmarks: { message: "🌐 모든 북마크" },
    optBookmarksBar: { message: "📌 북마크바" },
    optOtherBookmarks: { message: "📁 기타 북마크" },
    optMobileBookmarks: { message: "📱 모바일 북마크" },
    labelSortBy: { message: "정렬 기준:" },
    sortTitle: { message: "🔤 제목 / 이름" },
    sortTitleDesc: { message: "가나다/알파벳순 (A-Z)" },
    sortUrl: { message: "🔗 URL / 웹사이트" },
    sortUrlDesc: { message: "도메인별 그룹화" },
    sortDate: { message: "📅 추가된 날짜" },
    sortDateDesc: { message: "생성 날짜순" },
    labelDirection: { message: "정렬 방향:" },
    dirAsc: { message: "오름차순 (A-Z / 이전순)" },
    dirDesc: { message: "내림차순 (Z-A / 최신순)" },
    labelFolderPosition: { message: "폴더 위치:" },
    posTop: { message: "폴더를 맨 위에 배치" },
    posBottom: { message: "폴더를 맨 아래에 배치" },
    posMixed: { message: "모두 섞기" },
    optRecursive: { message: "하위 폴더 포함" },
    optRecursiveDesc: { message: "모든 하위 단계에 정렬 적용" },
    optAutoSort: { message: "실시간 자동 정렬" },
    optAutoSortDesc: { message: "새 북마크 추가 시 해당 폴더를 자동으로 정렬합니다" },
    btnSort: { message: "지금 북마크 정렬하기" },
    btnSorting: { message: "정렬 중..." },
    statusProcessing: {
      message: "\"$1\" 처리 중...",
      placeholders: { folder: { content: "$1" } }
    },
    statusSuccess: {
      message: "성공! $1개 폴더를 확인하고 $2개 항목을 재정렬했습니다.",
      placeholders: { folders: { content: "$1" }, moved: { content: "$2" } }
    },
    statusAlreadySorted: { message: "완료되었습니다! 이 범위의 북마크는 이미 완벽하게 정렬되어 있습니다." },
    statusCalculating: { message: "계산 중..." },
    badgeStats: {
      message: "북마크 $1개 • 폴더 $2개",
      placeholders: { bookmarks: { content: "$1" }, folders: { content: "$2" } }
    },
    footerText: { message: "Manifest V3 • 안전하고 빠름" },
    untitled: { message: "제목 없음" }
  },

  // 20. Italian (it)
  it: {
    extName: { message: "Organizzatore di Preferiti" },
    extDescription: { message: "Organizza e ordina i tuoi preferiti e cartelle di Chrome per nome, URL o data di creazione." },
    appTitle: { message: "Organizzatore di Preferiti" },
    appSubtitle: { message: "Organizza i tuoi preferiti e cartelle" },
    labelTargetFolder: { message: "Dove organizzare:" },
    optAllBookmarks: { message: "🌐 Tutti i preferiti" },
    optBookmarksBar: { message: "📌 Barra dei preferiti" },
    optOtherBookmarks: { message: "📁 Altri preferiti" },
    optMobileBookmarks: { message: "📱 Preferiti su dispositivo mobile" },
    labelSortBy: { message: "Criterio di ordinamento:" },
    sortTitle: { message: "🔤 Titolo / Nome" },
    sortTitleDesc: { message: "Ordine alfabetico (A-Z)" },
    sortUrl: { message: "🔗 URL / Sito web" },
    sortUrlDesc: { message: "Raggruppa per dominio" },
    sortDate: { message: "📅 Data di aggiunta" },
    sortDateDesc: { message: "Per data di creazione" },
    labelDirection: { message: "Direzione:" },
    dirAsc: { message: "Crescente (A-Z / Meno recente)" },
    dirDesc: { message: "Decrescente (Z-A / Più recente)" },
    labelFolderPosition: { message: "Posizione delle cartelle:" },
    posTop: { message: "Cartelle in alto" },
    posBottom: { message: "Cartelle in basso" },
    posMixed: { message: "Mescola tutto" },
    optRecursive: { message: "Includi sottocartelle" },
    optRecursiveDesc: { message: "Applica l'ordinamento a tutti i livelli" },
    optAutoSort: { message: "Ordinamento automatico in tempo reale" },
    optAutoSortDesc: { message: "Ordina automaticamente la cartella quando viene aggiunto un nuovo preferito" },
    btnSort: { message: "Ordina i Preferiti Adesso" },
    btnSorting: { message: "Ordinamento in corso..." },
    statusProcessing: {
      message: "Elaborazione di \"$1\"...",
      placeholders: { folder: { content: "$1" } }
    },
    statusSuccess: {
      message: "Operazione completata! Verificate $1 cartelle e riorganizzati $2 elementi.",
      placeholders: { folders: { content: "$1" }, moved: { content: "$2" } }
    },
    statusAlreadySorted: { message: "Tutto pronto! I preferiti selezionati erano già perfettamente ordinati." },
    statusCalculating: { message: "Calcolo in corso..." },
    badgeStats: {
      message: "$1 preferiti • $2 cartelle",
      placeholders: { bookmarks: { content: "$1" }, folders: { content: "$2" } }
    },
    footerText: { message: "Manifest V3 • Sicuro e Veloce" },
    untitled: { message: "Senza titolo" }
  }
};

const localesDir = path.join(__dirname, '..', '_locales');

if (!fs.existsSync(localesDir)) {
  fs.mkdirSync(localesDir, { recursive: true });
}

let count = 0;
for (const [lang, msgs] of Object.entries(locales)) {
  const langDir = path.join(localesDir, lang);
  if (!fs.existsSync(langDir)) {
    fs.mkdirSync(langDir, { recursive: true });
  }
  const filePath = path.join(langDir, 'messages.json');
  fs.writeFileSync(filePath, JSON.stringify(msgs, null, 2), 'utf-8');
  count++;
}

console.log(`Generated ${count} locale dictionary files in _locales/ successfully!`);
