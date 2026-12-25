/* مسار — data
   Every price and opening time below was read on READ_DATE from the source
   named on that row. Nothing here is invented: where a figure could not be
   confirmed from an official page, the row says so (see "reported" and
   "estimated" flags) and the screen shows that label. */

const READ_DATE = "2026-12-25";

const SOURCES = {
  mota: {
    url: "https://www.mota.gov.eg/media/3ptichok/ticket-english-1.pdf",
    name_ar: "وزارة السياحة والآثار — جدول أسعار التذاكر",
    name_en: "Ministry of Tourism and Antiquities — ticket price sheet"
  },
  em_egy: {
    url: "https://egymonuments.gov.eg/museums/egyptian-museum/",
    name_ar: "بوابة وزارة السياحة والآثار — المتحف المصري",
    name_en: "Ministry of Tourism and Antiquities — Egyptian Museum"
  },
  em_coptic: {
    url: "https://egymonuments.gov.eg/museums/the-coptic-museum/",
    name_ar: "بوابة وزارة السياحة والآثار — المتحف القبطي",
    name_en: "Ministry of Tourism and Antiquities — Coptic Museum"
  },
  em_islamic: {
    url: "https://egymonuments.gov.eg/museums/museum-of-islamic-art/",
    name_ar: "بوابة وزارة السياحة والآثار — متحف الفن الإسلامي",
    name_en: "Ministry of Tourism and Antiquities — Museum of Islamic Art"
  },
  em_baron: {
    url: "https://egymonuments.gov.eg/monuments/baron-empain-palace/",
    name_ar: "بوابة وزارة السياحة والآثار — قصر البارون",
    name_en: "Ministry of Tourism and Antiquities — Baron Empain Palace"
  },
  booking_citadel: {
    url: "https://www.egymonuments.com/locations/details/SalahElDin",
    name_ar: "حجز تذاكر وزارة السياحة — قلعة صلاح الدين",
    name_en: "Ministry of Tourism booking site — Salah al-Din Citadel"
  },
  gem_hours: {
    url: "https://tickets.gem.eg/",
    name_ar: "الموقع الرسمي لتذاكر المتحف المصري الكبير",
    name_en: "Grand Egyptian Museum official ticketing site"
  },
  gem_prices: {
    url: "https://english.ahram.org.eg/UI/Front/Inner.aspx?NewsContentID=580158",
    name_ar: "الأهرام أونلاين — زيادة أسعار تذاكر المتحف الكبير من ١ نوفمبر ٢٠٢٦",
    name_en: "Ahram Online — GEM price increase from 1 November 2026"
  },
  tourism_numbers: {
    url: "https://www.experienceegypt.eg/en/usefulinfo",
    name_ar: "هيئة تنشيط السياحة المصرية — أرقام مفيدة",
    name_en: "Egyptian Tourism Authority — useful numbers"
  },
  mota_hotline: {
    url: "https://egymonuments.gov.eg/en/news/hot-line-service-19654",
    name_ar: "وزارة السياحة والآثار — الخط الساخن ١٩٦٥٤",
    name_en: "Ministry of Tourism and Antiquities — hotline 19654"
  },
  govuk: {
    url: "https://www.gov.uk/foreign-travel-advice/egypt/getting-help",
    name_ar: "الإرشادات القنصلية البريطانية لأرقام الطوارئ في مصر",
    name_en: "UK travel advice — emergency numbers in Egypt"
  }
};

/* One line per governorate. Cairo and Giza carry full detail; the rest are a
   record only, exactly as the design says (their pages are next step). */
const GOVERNORATES = [
  { id: "cairo", ar: "القاهرة", en: "Cairo", region_ar: "القاهرة الكبرى", region_en: "Greater Cairo", coverage: "detailed",
    line_ar: "قلب القاهرة التاريخي: المتحف المصري، القلعة، شارع المعز، ومجموعة المتاحف.",
    line_en: "The historic core: the Egyptian Museum, the Citadel, Al-Mu'izz Street and the museum district." },
  { id: "giza", ar: "الجيزة", en: "Giza", region_ar: "القاهرة الكبرى", region_en: "Greater Cairo", coverage: "detailed",
    line_ar: "هضبة الأهرام والمتحف المصري الكبير على حدود القاهرة الغربية.",
    line_en: "The Giza plateau and the Grand Egyptian Museum, on the western edge of Cairo." },
  { id: "alexandria", ar: "الإسكندرية", en: "Alexandria", region_ar: "الساحل الشمالي", region_en: "North coast", coverage: "basic",
    line_ar: "مكتبة الإسكندرية وقلعة قايتباي والآثار اليونانية والرومانية.",
    line_en: "The Bibliotheca Alexandrina, Qaitbay Citadel and the Graeco-Roman sites." },
  { id: "luxor", ar: "الأقصر", en: "Luxor", region_ar: "الصعيد", region_en: "Upper Egypt", coverage: "basic",
    line_ar: "الكرنك والأقصر والدير البحري ووادي الملوك.",
    line_en: "Karnak, Luxor Temple, Deir el-Bahari and the Valley of the Kings." },
  { id: "aswan", ar: "أسوان", en: "Aswan", region_ar: "الصعيد", region_en: "Upper Egypt", coverage: "basic",
    line_ar: "معابد فيلة وأبو سمبل والنوبة.",
    line_en: "Philae, Abu Simbel and Nubia." },
  { id: "red-sea", ar: "البحر الأحمر", en: "Red Sea", region_ar: "البحر الأحمر", region_en: "Red Sea", coverage: "basic",
    line_ar: "الغردقة وسفاجا والغوص والشعاب المرجانية.",
    line_en: "Hurghada and Safaga: diving and reefs." },
  { id: "south-sinai", ar: "جنوب سيناء", en: "South Sinai", region_ar: "سيناء", region_en: "Sinai", coverage: "basic",
    line_ar: "شرم الشيخ ودهب وسانت كاترين.",
    line_en: "Sharm el-Sheikh, Dahab and Saint Catherine." },
  { id: "north-sinai", ar: "شمال سيناء", en: "North Sinai", region_ar: "سيناء", region_en: "Sinai", coverage: "basic",
    line_ar: "العريش وساحل شمال سيناء.",
    line_en: "Arish and the north Sinai coast." },
  { id: "matrouh", ar: "مطروح", en: "Matrouh", region_ar: "الساحل الشمالي", region_en: "North coast", coverage: "basic",
    line_ar: "مرسى مطروح وسيوة وسواحل البحر المتوسط.",
    line_en: "Marsa Matrouh, Siwa and the Mediterranean coast." },
  { id: "new-valley", ar: "الوادي الجديد", en: "New Valley", region_ar: "الصحراء الغربية", region_en: "Western Desert", coverage: "basic",
    line_ar: "الواحات الداخلة والخارجة وأديرة الصحراء.",
    line_en: "Dakhla and Kharga oases and the desert monasteries." },
  { id: "beheira", ar: "البحيرة", en: "Beheira", region_ar: "الدلتا", region_en: "Delta", coverage: "basic",
    line_ar: "رشيد وأبو مينا ودير مقار.",
    line_en: "Rosetta, Abu Mina and Deir Macarius." },
  { id: "kafr-el-sheikh", ar: "كفر الشيخ", en: "Kafr el-Sheikh", region_ar: "الدلتا", region_en: "Delta", coverage: "basic",
    line_ar: "تل الفراعين ومتحف كفر الشيخ.",
    line_en: "Tell el-Fara'in and the Kafr el-Sheikh Museum." },
  { id: "gharbia", ar: "الغربية", en: "Gharbia", region_ar: "الدلتا", region_en: "Delta", coverage: "basic",
    line_ar: "طنطا والمحلة الكبرى ومتحف طنطا.",
    line_en: "Tanta, Mahalla and the Tanta Museum." },
  { id: "monufia", ar: "المنوفية", en: "Monufia", region_ar: "الدلتا", region_en: "Delta", coverage: "basic",
    line_ar: "شبين الكوم وقويسنا.",
    line_en: "Shebin el-Kom and Quesna." },
  { id: "qalyubia", ar: "القليوبية", en: "Qalyubia", region_ar: "الدلتا", region_en: "Delta", coverage: "basic",
    line_ar: "بنها وقليوب وأتريب.",
    line_en: "Benha, Qalyub and Atrib." },
  { id: "sharqia", ar: "الشرقية", en: "Sharqia", region_ar: "الدلتا", region_en: "Delta", coverage: "basic",
    line_ar: "الزقازيق وتل بسطة وصان الحجر.",
    line_en: "Zagazig, Tell Basta and San el-Hagar." },
  { id: "dakahlia", ar: "الدقهلية", en: "Dakahlia", region_ar: "الدلتا", region_en: "Delta", coverage: "basic",
    line_ar: "المنصورة وميت غمر وتمي الأمديد.",
    line_en: "Mansoura, Mit Ghamr and Timai el-Amdid." },
  { id: "damietta", ar: "دمياط", en: "Damietta", region_ar: "الدلتا", region_en: "Delta", coverage: "basic",
    line_ar: "دمياط ورأس البر وصناعة الأثاث.",
    line_en: "Damietta, Ras el-Bar and the furniture trade." },
  { id: "port-said", ar: "بورسعيد", en: "Port Said", region_ar: "قناة السويس", region_en: "Suez Canal", coverage: "basic",
    line_ar: "بورسعيد ومتحف بورسعيد القومي.",
    line_en: "Port Said and its national museum." },
  { id: "ismailia", ar: "الإسماعيلية", en: "Ismailia", region_ar: "قناة السويس", region_en: "Suez Canal", coverage: "basic",
    line_ar: "الإسماعيلية ومتحف قناة السويس.",
    line_en: "Ismailia and the Suez Canal Museum." },
  { id: "suez", ar: "السويس", en: "Suez", region_ar: "قناة السويس", region_en: "Suez Canal", coverage: "basic",
    line_ar: "السويس ومتحف السويس القومي.",
    line_en: "Suez and its national museum." },
  { id: "fayoum", ar: "الفيوم", en: "Fayoum", region_ar: "الصعيد", region_en: "Upper Egypt", coverage: "basic",
    line_ar: "قارون ووادي الحيتان وأهرامات هوارة.",
    line_en: "Lake Qarun, Wadi el-Hitan and the Hawara pyramid." },
  { id: "beni-suef", ar: "بني سويف", en: "Beni Suef", region_ar: "الصعيد", region_en: "Upper Egypt", coverage: "basic",
    line_ar: "بني سويف وإهناسيا المدينة.",
    line_en: "Beni Suef and Ihnasya el-Medina." },
  { id: "minya", ar: "المنيا", en: "Minya", region_ar: "الصعيد", region_en: "Upper Egypt", coverage: "basic",
    line_ar: "تل العمارنة وبني حسن ومقابر الصعيد.",
    line_en: "Amarna, Beni Hassan and the Middle Egypt tombs." },
  { id: "asyut", ar: "أسيوط", en: "Asyut", region_ar: "الصعيد", region_en: "Upper Egypt", coverage: "basic",
    line_ar: "أسيوط وأبنوب ودير المحرق.",
    line_en: "Asyut, Abnub and Deir el-Muharraq." },
  { id: "sohag", ar: "سوهاج", en: "Sohag", region_ar: "الصعيد", region_en: "Upper Egypt", coverage: "basic",
    line_ar: "أبيدوس والعبل وأخميم.",
    line_en: "Abydos, El-Araba el-Madfuna and Akhmim." },
  { id: "qena", ar: "قنا", en: "Qena", region_ar: "الصعيد", region_en: "Upper Egypt", coverage: "basic",
    line_ar: "دندرة وقفط ونقادة.",
    line_en: "Dendera, Qift and Naqada." }
];

/* The eight places of the prototype. Cairo and Giza only, as the design says.
   hours[].days uses sun..sat. season: "all" | "winter" | "summer" | "ramadan".
   lastEntryEstimated marks a last entry the official page does not state. */
const PLACES = [
  {
    id: "gem", gov: "giza", type: "museum", cat_ar: "آثار مصرية", cat_en: "Egyptian antiquities",
    ar: "المتحف المصري الكبير", en: "Grand Egyptian Museum",
    lat: 29.9936, lng: 31.1196, indoor: true, visitMin: 180, lesserKnown: false,
    desc_ar: "أكبر متحف في العالم مخصص لحضارة واحدة، على بعد كيلومترين من الأهرام. فيه قاعات توت عنخ آمون والقاعات الرئيسية والدرج العظيم ومتحف مراكب خوفو.",
    desc_en: "The largest museum in the world devoted to a single civilisation, two kilometres from the pyramids. It holds the Tutankhamun galleries, the main galleries, the Grand Staircase and the Khufu boats museum.",
    hours: [
      { days: ["sun", "mon", "tue", "thu", "fri"], season: "all", open: "09:00", close: "18:00", lastEntry: "17:00", lastEntryEstimated: false },
      { days: ["sat", "wed"], season: "all", open: "09:00", close: "21:00", lastEntry: "20:00", lastEntryEstimated: false }
    ],
    hoursSource: "gem_hours",
    hoursNote_ar: "المجمع نفسه بيفتح ٨:٣٠ الصبح، والقاعات ٩:٠٠. آخر دخول ساعة قبل قفل القاعات.",
    hoursNote_en: "The complex opens at 8:30 and the galleries at 9:00. Last entry is one hour before the galleries close.",
    prices: [
      { type: "egyptian", amount: 220, source: "gem_prices", date: READ_DATE, official: false,
        note_ar: "السعر المعلن من مجلس إدارة المتحف في أكتوبر ٢٠٢٦ وساري من ١ نوفمبر ٢٠٢٦. صفحة التذاكر الرسمية هي المرجع عند الشراء.",
        note_en: "Announced by the museum board in October 2026, in force from 1 November 2026. The official ticketing page is the reference at purchase." },
      { type: "foreign", amount: 1830, source: "gem_prices", date: READ_DATE, official: false,
        note_ar: "نفس الإعلان. المقيم الأجنبي في مصر له سعر مختلف.",
        note_en: "Same announcement. A foreign resident of Egypt pays a different rate." },
      { type: "student", amount: 110, source: "gem_prices", date: READ_DATE, official: false,
        note_ar: "طالب مصري. الطالب الأجنبي ٩٢٠ جنيهًا.",
        note_en: "Egyptian student. A foreign student pays 920 EGP." }
    ],
    how_ar: "مترو الخط التاني لمحطة الجيزة، وبعدها ١٠ دقائق تاكسي على طريق القاهرة إسكندرية الصحراوي. مدخل الجراج على اليمين بعد وكيل مرسيدس.",
    how_en: "Metro line 2 to Giza station, then a 10-minute taxi up the Cairo-Alexandria desert road. The car park entrance is on the right after the Mercedes dealership.",
    best_ar: "الصبح بدري أو بعد ٤ العصر، والقاعات بتفضل مكيفة في عز الحر.",
    best_en: "Early morning or after 4 pm; the galleries stay air-conditioned in the heat of the day.",
    guide_ar: "ابدأ بالدرج العظيم: تماثيل ضخمة على درجات واسعة، وده أول حاجة الناس بتصوّرها. بعدها انزل لقاعات توت عنخ آمون، وخد وقتك عند القناع الذهبي. لو معاك أطفال، خلي متحف مراكب خوفو في الآخر: أقصر وأهدى. المتحف كبير، فخطّط لساعتين على الأقل، واشرب مية قبل ما تدخل.",
    guide_en: "Start on the Grand Staircase: colossal statues on a wide flight of steps, and the first thing most visitors photograph. Then go down to the Tutankhamun galleries and give the gold mask time. With children, keep the Khufu boats museum for the end: shorter and quieter. The museum is large, plan at least two hours, and drink water before you go in.",
    booking: { provider: "tickets.gem.eg", url: "https://tickets.gem.eg/",
      note_ar: "التذاكر أونلاين فقط بموعد دخول. الموقع الرسمي الوحيد لتذاكر المتحف.",
      note_en: "Tickets are online only, with an entry time. This is the museum's only official ticket site." }
  },
  {
    id: "giza-necropolis", gov: "giza", type: "site", cat_ar: "أهرامات", cat_en: "Pyramids",
    ar: "هضبة الجيزة والأهرامات", en: "Giza plateau and the pyramids",
    lat: 29.9792, lng: 31.1342, indoor: false, visitMin: 150, lesserKnown: false,
    desc_ar: "هضبة الأهرام وأبو الهول ومقابر الدولة القديمة. التذكرة الأساسية بتدخل الهضبة، ودخول جوه هرم خوفو أو خفرع بتذكرة تانية.",
    desc_en: "The pyramid plateau, the Sphinx and the Old Kingdom tombs. The main ticket enters the plateau; going inside the pyramid of Khufu or Khafre is a separate ticket.",
    hours: [
      { days: ["sun", "mon", "tue", "wed", "thu", "fri", "sat"], season: "all", open: "07:00", close: "17:00", lastEntry: "16:00", lastEntryEstimated: true }
    ],
    hoursSource: "mota",
    hoursNote_ar: "وزارة السياحة بتعلن إن الزيارة من ٧ الصبح لـ٥ العصر. آخر دخول ٤ العصر تقدير من التطبيق، مش منشور رسميًا.",
    hoursNote_en: "The ministry publishes 7:00 to 17:00. The 16:00 last entry is the app's estimate, not published by the ministry.",
    prices: [
      { type: "egyptian", amount: 60, source: "mota", date: READ_DATE, official: true,
        note_ar: "تذكرة الهضبة. دخول هرم خوفو من جوه تذكرة منفصلة ١٠٠ جنيه للمصري.",
        note_en: "Plateau ticket. Going inside the pyramid of Khufu is a separate 100 EGP Egyptian ticket." },
      { type: "foreign", amount: 700, source: "mota", date: READ_DATE, official: true,
        note_ar: "تذكرة الهضبة للأجنبي. دخول هرم خوفو من جوه ١٠٠٠ جنيه.",
        note_en: "Plateau ticket for a foreign visitor. Inside the pyramid of Khufu is 1,000 EGP." },
      { type: "student", amount: 30, source: "mota", date: READ_DATE, official: true,
        note_ar: "طالب مصري. الطالب الأجنبي ٣٥٠ جنيهًا.",
        note_en: "Egyptian student. A foreign student pays 350 EGP." }
    ],
    how_ar: "مترو لمحطة الجيزة وبعدها تاكسي أو ميكروباص للهضبة، أو تاكسي مباشر من وسط البلد في حدود ٣٠ دقيقة.",
    how_en: "Metro to Giza station, then a taxi or minibus to the plateau, or a direct taxi from downtown in about 30 minutes.",
    best_ar: "أول الصبح. الشمس والحر بيبقوا أصعب من ١١ لـ٣، والهضبة مكشوفة تمامًا.",
    best_en: "First thing in the morning. Sun and heat are hardest from 11 to 3, and the plateau has no shade.",
    guide_ar: "ادخل من بوابة الهضبة بدري، وابدأ بأبو الهول قبل ما يزحم. بعدها لف حوالين الأهرامات، وخد بالك إن المشي على الرمل طويل: لو معاك حد كبير في السن خد عربية. جوه الهرم حر ورطوبة، ومينفعش للي عنده ضيق نفس. آخر حاجة، منطقة البانوراما في آخر الطريق بتدي أحسن صورة للأهرامات التلاتة مع بعض.",
    guide_en: "Enter the plateau early and see the Sphinx before the crowd. Then walk round the pyramids, but note the sand is a long walk: take the carriage or car if someone in the group is older. Inside the pyramid is hot and humid and not for anyone with breathing trouble. Finish at the panorama point at the end of the road, which gives the best picture of all three pyramids together.",
    booking: null
  },
  {
    id: "egyptian-museum", gov: "cairo", type: "museum", cat_ar: "آثار مصرية", cat_en: "Egyptian antiquities",
    ar: "المتحف المصري بالتحرير", en: "Egyptian Museum, Tahrir",
    lat: 30.0478, lng: 31.2336, indoor: true, visitMin: 120, lesserKnown: false,
    desc_ar: "أقدم متحف أثري في الشرق الأوسط، في ميدان التحرير، وفيه أكبر مجموعة آثار فرعونية في العالم من عصور ما قبل الأسرات لحد العصر اليوناني الروماني.",
    desc_en: "The oldest archaeological museum in the Middle East, on Tahrir Square, holding the largest collection of Pharaonic antiquities in the world, from the Predynastic period to the Graeco-Roman era.",
    hours: [
      { days: ["sun", "mon", "tue", "wed", "thu", "fri", "sat"], season: "all", open: "08:00", close: "17:00", lastEntry: "16:00", lastEntryEstimated: false }
    ],
    hoursSource: "em_egy",
    hoursNote_ar: "شباك التذاكر بيقفل ٤ العصر، والمتحف بيقفل ٥.",
    hoursNote_en: "The ticket window closes at 4 pm and the museum at 5.",
    prices: [
      { type: "egyptian", amount: 30, source: "em_egy", date: READ_DATE, official: true, note_ar: "", note_en: "" },
      { type: "foreign", amount: 550, source: "em_egy", date: READ_DATE, official: true, note_ar: "", note_en: "" },
      { type: "student", amount: 10, source: "em_egy", date: READ_DATE, official: true,
        note_ar: "طالب مصري. الطالب الأجنبي ٢٧٥ جنيهًا.",
        note_en: "Egyptian student. A foreign student pays 275 EGP." }
    ],
    how_ar: "مترو الخط الأول أو التاني لمحطة التحرير، والمتحف على بعد دقيقتين مشي من الميدان.",
    how_en: "Metro line 1 or 2 to Sadat (Tahrir) station; the museum is a two-minute walk from the square.",
    best_ar: "الصبح، قبل مجموعات المدارس. المتحف جوه، فبيصلح في عز الحر.",
    best_en: "Morning, before the school groups. It is indoors, so it works in the heat of the day.",
    guide_ar: "المتحف قديم وترتيبه تاريخي، مش مرتب بالزمن، فخد خريطة من الشباك. ابدأ بقاعة توت عنخ آمون في الدور الأول، وبعدها لف على التوابيت والمومياوات الحيوانية. لو مهتم بالقطع الصغيرة زي لوحة نارمر، اسأل عن القاعة قبل ما تبدأ عشان متلفش كتير.",
    guide_en: "The museum is old and arranged historically rather than chronologically, so take the map at the ticket window. Start with the Tutankhamun room upstairs, then the coffins and animal mummies. If you want the small pieces, such as the Narmer Palette, ask which room before you start so you do not walk the whole building twice.",
    booking: null
  },
  {
    id: "citadel", gov: "cairo", type: "site", cat_ar: "آثار إسلامية", cat_en: "Islamic monuments",
    ar: "قلعة صلاح الدين", en: "Saladin Citadel",
    lat: 30.0299, lng: 31.2614, indoor: false, visitMin: 120, lesserKnown: false,
    desc_ar: "قلعة صلاح الدين الأيوبي فوق جبل المقطم، وفيها جامع محمد علي وقصور ومتاحف صغيرة، ومنها أحسن منظر للقاهرة كلها.",
    desc_en: "Saladin's citadel on the Muqattam ridge, with the Muhammad Ali mosque, palaces and small museums, and the best view over Cairo.",
    hours: [
      { days: ["sun", "mon", "tue", "wed", "thu", "fri", "sat"], season: "winter", open: "08:00", close: "17:00", lastEntry: "16:00", lastEntryEstimated: false },
      { days: ["sun", "mon", "tue", "wed", "thu", "fri", "sat"], season: "summer", open: "09:00", close: "17:00", lastEntry: "16:00", lastEntryEstimated: false },
      { days: ["sun", "mon", "tue", "wed", "thu", "fri", "sat"], season: "ramadan", open: "08:00", close: "17:00", lastEntry: "15:30", lastEntryEstimated: false }
    ],
    hoursSource: "booking_citadel",
    hoursNote_ar: "مواعيد الشتا ٨ الصبح، والصيف ٩، وآخر دخول ٤ العصر. في رمضان آخر دخول ٣:٣٠. دي سطور المواسم، ومش إغلاق.",
    hoursNote_en: "Winter opens at 8, summer at 9, and last entry is 4 pm. In Ramadan last entry is 3:30. These are season rows, not closures.",
    prices: [
      { type: "egyptian", amount: 60, source: "booking_citadel", date: READ_DATE, official: true, note_ar: "", note_en: "" },
      { type: "foreign", amount: 550, source: "booking_citadel", date: READ_DATE, official: true, note_ar: "", note_en: "" },
      { type: "student", amount: 30, source: "booking_citadel", date: READ_DATE, official: true,
        note_ar: "طالب مصري. الطالب الأجنبي ٢٧٥ جنيهًا.",
        note_en: "Egyptian student. A foreign student pays 275 EGP." }
    ],
    how_ar: "تاكسي أو أوبر من وسط البلد في حدود ٢٠ دقيقة، أو مترو لمحطة السيدة زينب وبعدها تاكسي قصير. الدخول من بوابة صلاح سالم.",
    how_en: "A taxi or ride-hail from downtown in about 20 minutes, or metro to Sayeda Zeinab then a short taxi. The entrance is the Salah Salem gate.",
    best_ar: "قبل الغروب، عشان المنظر. الصبح أهدى وأبرد لكن المنظر أحلى بعد العصر.",
    best_en: "Before sunset for the view. Morning is quieter and cooler, but the view is better late afternoon.",
    guide_ar: "ادخل من البوابة الرئيسية واطلع على جامع محمد علي الأول، وبعده متحف الشرطة ومتحف القصر. خد استراحة في الفناء: فيه هواء وقهوة. المنظر من السور الشمالي أحسن حاجة في القلعة، وبتبان منه القاهرة القديمة كلها. الاحتفاظ بالتذكرة مهم لأن الدخول للجامع أحيانًا بيتطلب تذكرة تانية.",
    guide_en: "Enter by the main gate and go up to the Muhammad Ali mosque first, then the police museum and the palace museum. Take a break in the courtyard: there is air and coffee. The view from the northern wall is the best thing in the citadel, with all of old Cairo below. Keep your ticket, as entry to the mosque sometimes needs a separate one.",
    booking: null
  },
  {
    id: "islamic-art", gov: "cairo", type: "museum", cat_ar: "آثار إسلامية", cat_en: "Islamic art",
    ar: "متحف الفن الإسلامي", en: "Museum of Islamic Art",
    lat: 30.0450, lng: 31.2489, indoor: true, visitMin: 90, lesserKnown: true,
    desc_ar: "واحد من أكبر مجموعات الفن الإسلامي في العالم، في ميدان باب الخلق. فيه خشب محفور وخزف ومخطوطات نادرة، ومفتاح الكعبة من العصر المملوكي.",
    desc_en: "One of the largest collections of Islamic art in the world, on Bab el-Khalq square. Carved wood, ceramics and rare manuscripts, including a Mamluk key to the Ka'ba.",
    hours: [
      { days: ["sun", "mon", "tue", "wed", "thu", "fri", "sat"], season: "all", open: "09:00", close: "17:00", lastEntry: "16:00", lastEntryEstimated: false }
    ],
    hoursSource: "em_islamic",
    hoursNote_ar: "شباك التذاكر بيقفل ٤ العصر.",
    hoursNote_en: "The ticket window closes at 4 pm.",
    prices: [
      { type: "egyptian", amount: 20, source: "em_islamic", date: READ_DATE, official: true, note_ar: "", note_en: "" },
      { type: "foreign", amount: 340, source: "em_islamic", date: READ_DATE, official: true, note_ar: "", note_en: "" },
      { type: "student", amount: 10, source: "em_islamic", date: READ_DATE, official: true,
        note_ar: "طالب مصري. الطالب الأجنبي ١٧٠ جنيهًا.",
        note_en: "Egyptian student. A foreign student pays 170 EGP." }
    ],
    how_ar: "مترو لمحطة محمد نجيب أو عطار النبوي، وبعدها ١٠ دقائق مشي. قريب من شارع المعز.",
    how_en: "Metro to Mohamed Naguib or Attaba, then a 10-minute walk. It is close to Al-Mu'izz Street.",
    best_ar: "أي وقت في النهار، الدورين بيتلفوا في ساعة ونص. المكان هادي ومكيف.",
    best_en: "Any time of day; the two floors take about ninety minutes. It is quiet and air-conditioned.",
    guide_ar: "ابدأ من الدور الأرضي: الخشب المحفور والمشربيات، وبعده القاعة الكبرى اللي فيها مفتاح الكعبة. الدور الأول فيه السجاد والخزف، وبينفع تخلصه بسرعة لو وقتك ضيق. المتحف صغير مقارنة بالمتاحف التانية، لكن القطع فيه نادرة، ومناسب لو عايز تخرج من الزحمة.",
    guide_en: "Start on the ground floor with the carved wood and mashrabiya screens, then the main hall with the Ka'ba key. The upper floor holds carpets and ceramics and can be done quickly if time is short. The museum is small next to the others, but the pieces are rare, and it is a good way out of the crowd.",
    booking: null
  },
  {
    id: "coptic-museum", gov: "cairo", type: "museum", cat_ar: "آثار قبطية", cat_en: "Coptic antiquities",
    ar: "المتحف القبطي", en: "Coptic Museum",
    lat: 30.0054, lng: 31.2304, indoor: true, visitMin: 90, lesserKnown: false,
    desc_ar: "أكبر مجموعة آثار قبطية في العالم، جوه حصن بابylon في مصر القديمة، جنب الكنيسة المعلقة. المبنى نفسه أثر.",
    desc_en: "The largest collection of Coptic antiquities in the world, inside the Babylon fortress in Old Cairo next to the Hanging Church. The building itself is a monument.",
    hours: [
      { days: ["sun", "mon", "tue", "wed", "thu", "fri", "sat"], season: "all", open: "09:00", close: "17:00", lastEntry: "16:00", lastEntryEstimated: false }
    ],
    hoursSource: "em_coptic",
    hoursNote_ar: "شباك التذاكر بيقفل ٤ العصر.",
    hoursNote_en: "The ticket window closes at 4 pm.",
    prices: [
      { type: "egyptian", amount: 20, source: "em_coptic", date: READ_DATE, official: true, note_ar: "", note_en: "" },
      { type: "foreign", amount: 280, source: "em_coptic", date: READ_DATE, official: true, note_ar: "", note_en: "" },
      { type: "student", amount: 10, source: "em_coptic", date: READ_DATE, official: true,
        note_ar: "طالب مصري. الطالب الأجنبي ١٤٠ جنيهًا.",
        note_en: "Egyptian student. A foreign student pays 140 EGP." }
    ],
    how_ar: "مترو لمحطة مار جرجس (الخط الأول)، والمتحف على بعد ٥ دقائق مشي جوه مصر القديمة.",
    how_en: "Metro line 1 to Mar Girgis; the museum is a five-minute walk inside Old Cairo.",
    best_ar: "الصبح، وتقدر بعده تزور الكنيسة المعلقة وكنيسة أبو سرجة في نفس المشوار.",
    best_en: "Morning, and you can walk on to the Hanging Church and Abu Serga in the same trip.",
    guide_ar: "المتحف على دورين حوالين فناء، فسهل تلفه. ابدأ بالمخطوطات والأيقونات في الدور الأول، وبعدها الأخشاب والمنسوجات. أهدأ وقت هو الصبح بدري قبل جروبات الرحلات. متنساش تمشي في حوش الحصن، فيه أجزاء من سور بابylon الأصلي.",
    guide_en: "The museum is two floors around a courtyard, so it is easy to cover. Start with the manuscripts and icons upstairs, then the woodwork and textiles. The quietest time is early morning before the tour groups. Do walk the fortress courtyard: parts of the original Babylon wall are there.",
    booking: null
  },
  {
    id: "baron-empain", gov: "cairo", type: "museum", cat_ar: "عمارة حديثة", cat_en: "Modern architecture",
    ar: "قصر البارون إمبان", en: "Baron Empain Palace",
    lat: 30.0866, lng: 31.3300, indoor: true, visitMin: 75, lesserKnown: true,
    desc_ar: "قصر على الطراز الهندي في مصر الجديدة، بناه البارون البلجيكي إدوارد إمبان بين ١٩٠٧ و١٩١١، ومحاط بجنينة. من أشهر مباني القاهرة وأقلها زحمة.",
    desc_en: "An Indian-style palace in Heliopolis, built by the Belgian Baron Edouard Empain between 1907 and 1911, standing in a garden. One of Cairo's most photographed buildings and one of its quietest.",
    hours: [
      { days: ["sun", "mon", "tue", "wed", "thu", "fri", "sat"], season: "all", open: "09:00", close: "18:00", lastEntry: "17:00", lastEntryEstimated: true }
    ],
    hoursSource: "mota",
    hoursNote_ar: "الوزارة بتعلن ٩ الصبح لـ٦ المغرب. آخر دخول ٥ المغرب تقدير من التطبيق.",
    hoursNote_en: "The ministry publishes 9:00 to 18:00. The 17:00 last entry is the app's estimate.",
    prices: [
      { type: "egyptian", amount: 60, source: "mota", date: READ_DATE, official: true,
        note_ar: "تذكرة القصر. دخول بانوراما السطح تذكرة منفصلة ٣٠ جنيهًا للمصري.",
        note_en: "Palace ticket. The roof panorama is a separate 30 EGP Egyptian ticket." },
      { type: "foreign", amount: 220, source: "mota", date: READ_DATE, official: true,
        note_ar: "دخول بانوراما السطح للأجنبي ١٢٠ جنيهًا.",
        note_en: "The roof panorama is 120 EGP for a foreign visitor." },
      { type: "student", amount: 30, source: "mota", date: READ_DATE, official: true,
        note_ar: "طالب مصري. الطالب الأجنبي ١١٠ جنيهات.",
        note_en: "Egyptian student. A foreign student pays 110 EGP." }
    ],
    how_ar: "مترو لمحطة الجيش أو هليوبوليس، وبعدها ٥ دقائق تاكسي. القصر على شارع ابن بطوطة في مصر الجديدة.",
    how_en: "Metro to El-Gish or Heliopolis station, then a five-minute taxi. The palace is on Ibn Battuta Street in Heliopolis.",
    best_ar: "بعد العصر، الجنينة بتبرد والضوء بيبقى أحسن للتصوير.",
    best_en: "Late afternoon: the garden cools and the light is better for pictures.",
    guide_ar: "القصر صغير، فساعة كفاية. ابدأ بالجنينة والواجهة من بره، وبعدها ادخل الدور الأرضي: قاعة الاستقبال وغرفة البلياردو. اطلب بانوراما السطح لو مفتوحة، منها بتشوف مصر الجديدة كلها. المكان مناسب كبديل هادي لو يومك زحمة أو الأماكن الكبيرة مقفولة.",
    guide_en: "The palace is small, an hour is enough. Start with the garden and the facade from outside, then the ground floor: the reception room and the billiard room. Ask for the roof panorama if it is open; it looks over all of Heliopolis. It works well as a quiet substitute when the big sites are crowded or shut.",
    booking: null
  },
  {
    id: "muizz-street", gov: "cairo", type: "site", cat_ar: "آثار إسلامية", cat_en: "Islamic monuments",
    ar: "شارع المعز وبيت السحيمي", en: "Al-Mu'izz Street and Bayt al-Suhaymi",
    lat: 30.0511, lng: 31.2611, indoor: false, visitMin: 90, lesserKnown: true,
    desc_ar: "أطول شارع أثري في القاهرة الفاطمية، فيه بيوت ومدارس ومساجد من العصور الفاطمية والمملوكية والعثمانية. تذكرة الشارع بتشمل بيت السحيمي ووكالة الغوري.",
    desc_en: "The long monumental street of Fatimid Cairo, lined with houses, schools and mosques from the Fatimid, Mamluk and Ottoman periods. The street ticket covers Bayt al-Suhaymi and the Wikala of al-Ghuri.",
    hours: [
      { days: ["sun", "mon", "tue", "wed", "thu", "fri", "sat"], season: "all", open: "09:00", close: "17:00", lastEntry: "16:00", lastEntryEstimated: true }
    ],
    hoursSource: "mota",
    hoursNote_ar: "الوزارة بتعلن ٩ الصبح لـ٥ العصر للمباني اللي بتتزار بتذكرة. الشارع نفسه مفتوح، والمحلات بتفضل فاتحة لآخر اليوم. آخر دخول ٤ تقدير.",
    hoursNote_en: "The ministry publishes 9:00 to 17:00 for the ticketed buildings. The street itself stays open and the shops run late. The 16:00 last entry is the app's estimate.",
    prices: [
      { type: "egyptian", amount: 20, source: "mota", date: READ_DATE, official: true,
        note_ar: "تذكرة الشارع والمباني الداخلة فيها. بيت السحيمي لوحده ١٠ جنيهات للمصري.",
        note_en: "Street and included buildings. Bayt al-Suhaymi on its own is 10 EGP for an Egyptian visitor." },
      { type: "foreign", amount: 220, source: "mota", date: READ_DATE, official: true,
        note_ar: "بيت السحيمي لوحده ٢٢٠ جنيهًا للأجنبي.",
        note_en: "Bayt al-Suhaymi on its own is 220 EGP for a foreign visitor." },
      { type: "student", amount: 10, source: "mota", date: READ_DATE, official: true,
        note_ar: "طالب مصري. الطالب الأجنبي ١١٠ جنيهات.",
        note_en: "Egyptian student. A foreign student pays 110 EGP." }
    ],
    how_ar: "مترو لمحطة عطار النبوي أو الجيش، وبعدها ١٠ دقائق مشي لحد باب الفتوح. الدخول من ناحية الحسين.",
    how_en: "Metro to Attaba or El-Gish, then a ten-minute walk to Bab al-Futuh. Enter from the Hussein side.",
    best_ar: "بعد العصر، الجو بيلطف والشارع بينور. الصبح أهدى للتصوير.",
    best_en: "Late afternoon: it cools down and the street lights come on. Morning is quieter for photographs.",
    guide_ar: "امشي من باب الفتوح ناحية باب زويلة، يعني في اتجاه واحد، ومتلفش. بيت السحيمي أهم وقفة: البيت العثماني بمشربياته وفناءه. بعدها وكالة الغوري وبينها وبين الشارع محلات النحاس. لو دخلت وقت المغرب هتلاقي الشارع مليان، وده أحلى وقت للصورة بس مش للزيارة الهادية.",
    guide_en: "Walk from Bab al-Futuh towards Bab Zuwayla, one direction only, and do not double back. Bayt al-Suhaymi is the main stop: an Ottoman house with mashrabiya screens and a courtyard. Then the Wikala of al-Ghuri, with the copper shops between. If you come at dusk the street is full, which is the best time for a photograph but not for a quiet visit.",
    booking: null
  }
];

/* Travel times between the eight places: 28 unordered pairs, minutes by car or
   taxi in ordinary traffic. They are the app's own approximations, not a
   published figure, and every screen that shows one labels it approximate. */
const TRAVEL = [
  ["gem", "giza-necropolis", 12],
  ["gem", "egyptian-museum", 30],
  ["gem", "citadel", 40],
  ["gem", "islamic-art", 40],
  ["gem", "coptic-museum", 40],
  ["gem", "baron-empain", 50],
  ["gem", "muizz-street", 45],
  ["giza-necropolis", "egyptian-museum", 35],
  ["giza-necropolis", "citadel", 45],
  ["giza-necropolis", "islamic-art", 45],
  ["giza-necropolis", "coptic-museum", 40],
  ["giza-necropolis", "baron-empain", 55],
  ["giza-necropolis", "muizz-street", 50],
  ["egyptian-museum", "citadel", 20],
  ["egyptian-museum", "islamic-art", 12],
  ["egyptian-museum", "coptic-museum", 20],
  ["egyptian-museum", "baron-empain", 30],
  ["egyptian-museum", "muizz-street", 18],
  ["citadel", "islamic-art", 15],
  ["citadel", "coptic-museum", 25],
  ["citadel", "baron-empain", 35],
  ["citadel", "muizz-street", 12],
  ["islamic-art", "coptic-museum", 15],
  ["islamic-art", "baron-empain", 30],
  ["islamic-art", "muizz-street", 10],
  ["coptic-museum", "baron-empain", 40],
  ["coptic-museum", "muizz-street", 20],
  ["baron-empain", "muizz-street", 35]
];

/* The phrasebook. Fixed text, no connection, opened from the place page and
   from the fair-price panel. */
const PHRASES = [
  { id: "how-much", ar: "بكام؟", en: "How much is it?", ctx_ar: "تذكرة أو مشوار", ctx_en: "ticket or a ride" },
  { id: "meter", ar: "بالعداد لو سمحت.", en: "Use the meter, please.", ctx_ar: "مع السواق", ctx_en: "with a driver" },
  { id: "no-thanks", ar: "لا شكرًا، مش محتاج.", en: "No thank you, I don't need it.", ctx_ar: "لو حد عرض عليك حاجة", ctx_en: "when something is offered" },
  { id: "student", ar: "تذكرة طالب، لو سمحت.", en: "A student ticket, please.", ctx_ar: "على شباك التذاكر", ctx_en: "at the ticket window" },
  { id: "window", ar: "فين شباك التذاكر؟", en: "Where is the ticket window?", ctx_ar: "عند البوابة", ctx_en: "at the gate" },
  { id: "last-entry", ar: "آخر معاد للدخول إمتى؟", en: "What time is the last entry?", ctx_ar: "قبل ما تشتري", ctx_en: "before you buy" },
  { id: "paid", ar: "أنا دفعت المبلغ المكتوب على الشباك.", en: "I paid the amount written at the ticket window.", ctx_ar: "لو حد طلب أكتر", ctx_en: "if someone asks for more" },
  { id: "receipt", ar: "ممكن فاتورة أو تذكرة؟", en: "Can I have a receipt or a ticket?", ctx_ar: "بعد ما تدفع", ctx_en: "after you pay" },
  { id: "guide-no", ar: "شكرًا، مش محتاج مرشد.", en: "Thank you, I don't need a guide.", ctx_ar: "لو حد عرض يرشدك", ctx_en: "if a guide is offered" },
  { id: "gate-check", ar: "هتأكد من الشباك بنفسي.", en: "I will check at the ticket window myself.", ctx_ar: "لو حد قال المكان مقفول", ctx_en: "if you are told the place is shut" },
  { id: "where-here", ar: "إحنا فين على الخريطة؟", en: "Where are we on the map?", ctx_ar: "لما تتوه", ctx_en: "when you are lost" },
  { id: "water", ar: "مية، لو سمحت.", en: "Water, please.", ctx_ar: "في الحر", ctx_en: "in the heat" }
];

/* Emergency numbers, each with its source. The hospital and the pharmacy for
   Cairo and Giza are NOT recorded yet: the app says so instead of guessing. */
const EMERGENCY = [
  { id: "tourist-police", kind: "police", number: "126",
    name_ar: "شرطة السياحة والآثار", name_en: "Tourist police",
    source: "tourism_numbers", date: READ_DATE },
  { id: "police", kind: "police", number: "122",
    name_ar: "الشرطة", name_en: "Police",
    source: "govuk", date: READ_DATE },
  { id: "ambulance", kind: "ambulance", number: "123",
    name_ar: "الإسعاف", name_en: "Ambulance",
    source: "tourism_numbers", date: READ_DATE },
  { id: "hotline", kind: "hotline", number: "19654",
    name_ar: "الخط الساخن لوزارة السياحة والآثار", name_en: "Ministry of Tourism and Antiquities hotline",
    source: "mota_hotline", date: READ_DATE }
];

const EMERGENCY_MISSING = {
  ar: "مستشفى وصيدلية في القاهرة والجيزة لسه مش مسجلين. الأرقام اللي فوق هي المؤكدة من مصدر رسمي.",
  en: "The hospital and the pharmacy for Cairo and Giza are not recorded yet. The numbers above are the ones confirmed from an official source."
};

/* The white-taxi meter tariff for Cairo, as the governorate announced it on
   10 December 2026: 17 EGP to open the meter including the first kilometre,
   then 4.5 EGP a kilometre. The governorate's own published sheet (12 March
   2026) still carries the older 15 + 4 figures, so both are kept here. */
SOURCES.taxi_cairo = {
  url: "https://www.youm7.com/story/2026/12/10/%D8%AA%D8%B9%D8%AF%D9%8A%D9%84-%D8%AA%D8%B9%D8%B1%D9%8A%D9%81%D8%A9-%D8%A7%D9%84%D8%B1%D9%83%D9%88%D8%A8-%D9%81%D9%89-%D8%A7%D9%84%D9%82%D8%A7%D9%87%D8%B1%D8%A9-%D8%B9%D9%82%D8%A8-%D9%82%D8%B1%D8%A7%D8%B1-%D8%AA%D8%AD%D8%B1%D9%8A%D9%83-%D8%A3%D8%B3%D8%B9%D8%A7%D8%B1-%D8%A7%D9%84%D9%88%D9%82%D9%88%D8%AF/7650097",
  name_ar: "اليوم السابع — تعريفة التاكسي الأبيض بالقاهرة من ١٠ ديسمبر ٢٠٢٦",
  name_en: "Youm7 — Cairo white-taxi tariff from 10 December 2026"
};
SOURCES.taxi_cairo_pdf = {
  url: "https://www.cairo.gov.eg/media/i0dhrtqy/taxiiii.pdf",
  name_ar: "محافظة القاهرة — ورقة تعريفة التاكسي (١٢ مارس ٢٠٢٦)",
  name_en: "Cairo Governorate — taxi tariff sheet (12 March 2026)"
};

const TAXI_TARIFF = {
  base: 17, baseKm: 1, perKm: 4.5, waitingHour: 35,
  source: "taxi_cairo", date: "2026-12-10",
  /* the road is longer than the straight line; this factor is the app's own
     assumption and is printed next to every estimate it produces */
  roadFactor: 1.3
};
