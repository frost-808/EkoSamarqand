/**
 * EkoSamarqand — Pure Vanilla JavaScript Application
 * Zero frameworks, zero external APIs, localStorage persistence.
 */

const STORAGE_KEYS = {
  lang: 'ekosamarqand_lang',
  habits: 'ekosamarqand_habits',
  pledges: 'ekosamarqand_pledges',
  myPledgeIds: 'ekosamarqand_my_pledge_ids',
  myPrivatePledges: 'ekosamarqand_my_private_pledges',
  myPublicPledges: 'ekosamarqand_my_public_pledges',
  challenge: 'ekosamarqand_challenge',
};

/* ===========================
   Firebase Cloud Firestore Setup (Compat CDN)
   =========================== */
const firebaseConfig = {
  apiKey: "AIzaSyAvL2tJjku_P9bk_W4GToXzGdmNBXGMmJ0",
  authDomain: "ekosamarkand.firebaseapp.com",
  projectId: "ekosamarkand",
  storageBucket: "ekosamarkand.firebasestorage.app",
  messagingSenderId: "451124665031",
  appId: "1:451124665031:web:36b1985c1f37849b01fce2"
};

let firestoreDb = null;
let unsubscribePublicFeed = null;
let unsubscribeAllPublic = null;

function initFirebase() {
  if (!window.firebase || typeof window.firebase.initializeApp !== 'function') {
    return null;
  }
  try {
    if (!window.firebase.apps || window.firebase.apps.length === 0) {
      window.firebase.initializeApp(firebaseConfig);
    }
    return window.firebase.firestore();
  } catch (err) {
    console.warn('Firebase initialization skipped:', err);
    return null;
  }
}

/* ===========================
   Trilingual Copy Dictionary (UZ / EN / RU)
   =========================== */
const I18N = {
  uz: {
    htmlLang: 'uz',
    pageTitle: 'EkoSamarqand — Ekologik xabardorlik va amaliy qadamlar',
    metaDescription:
      "Samarqand yoshlari va aholisi uchun suvni tejash, plastikni kamaytirish, havo sifati va yashil hududlar bo'yicha interaktiv qo'llanma.",
    heroImgAlt:
      "Samarqanddagi chinorlar bilan o'ralgan yashil xiyobon va Registon gumbazlari",
    skipLink: "Asosiy kontentga o'tish",
    navIssues: 'Muammolar',
    navHabits: 'Amaliy yechimlar',
    navQuiz: 'Sinov',
    navPledge: "Eko-va'da",
    langSwitcherAria: 'Tilni tanlash',
    menuOpenAria: 'Menyuni ochish',
    menuCloseAria: 'Menyuni yopish',
    unitWater: 'L',
    unitKg: 'kg',
    unitKwh: 'kWh',
    chartSavingsDataset: 'Bir oylik samara',
    qrBoxAria: 'Sahifa havolasining QR-kodi',
    mapAria: 'Samarqand interaktiv ekologik xaritasi',
    mapListAria: "Xarita nuqtalari ro'yxati",
    pledgeChipsAria: "Tavsiya etilgan va'dalar",
    chartPledgesAria: "Eko-va'dalar toifalari grafigi",
    chartHabitsAria: 'Bir oylik ekologik tejamkorlik grafigi',

    heroEyebrow: 'Samarqand · Ekologik tashabbus · 2026/2027',
    heroTitle: 'Yashil Samarqand bugungi ongli qadamlarimizdan boshlanadi.',
    heroLead:
      "Zarafshon suvi, shahar havosi, plastik chiqindilarni kamaytirish va qadimiy chinorlar soyasini asrash — har bir mahalla, oila va yoshning qo'lida.",
    heroPrimaryCta: 'Kundalik odatlarni boshlash',
    heroSecondaryCta: 'Muammolar bilan tanishish',
    fact1Label: "Asosiy ekologik yo'nalish",
    fact2Label: 'Kundalik tejamkor odatlar',
    fact3Label: 'Bilimni tekshirish savollari',
    fact4Label: "Jami berilgan eko-va'dalar",

    issuesEyebrow: '01 · Mahalliy va global kontekst',
    issuesTitle: 'Muammolar',
    issuesDesc:
      "Samarqand va O'zbekiston oldidagi eng dolzarb to'rt ekologik masala. Har bir kartani bosing va amaliy tavsiyalar bilan tanishing.",
    readMoreBtn: 'Batafsil',
    modalTipsHeading: 'Samarqandda nima qilish mumkin?',
    modalGoHabits: "Amaliy odatlarga o'tish",
    closeBtn: 'Yopish',

    habitsEyebrow: '02 · Kundalik odatlar kuzatuvchisi',
    habitsTitle: 'Amaliy yechimlar',
    habitsDesc:
      "O'zingiz bajara oladigan kichik odatlarni belgilang va bir oy ichida tabiatga ko'rsatadigan taxminiy foydangizni ko'ring.",
    selectAll: 'Barchasini belgilash',
    clearAll: 'Tozalash',
    selectedLabel: 'tanlandi',
    impactEyebrow: 'Bir oylik taxminiy samara',
    impactTitle: 'Sizning hissangiz',
    impactProgressLabel: 'Bajarilgan odatlar ulushi',
    metricPlasticLabel: 'Tejalgan plastik idish va paket',
    metricPlasticSub: 'Dona / oyiga',
    metricWaterLabel: 'Tejalgan toza ichimlik suvi',
    metricWaterSub: 'Litr / oyiga',
    metricCo2Label: 'Kamaytirilgan CO₂ chiqindisi',
    metricCo2Sub: 'Kilogramm / oyiga',
    metricEnergyLabel: 'Tejalgan elektr energiyasi',
    metricEnergySub: 'kVt·soat / oyiga',
    impactEmptyMsg:
      "Hisob-kitobni ko'rish uchun chap ro'yxatdan kamida bitta kundalik odatni tanlang. Tanlovingiz brauzer xotirasida saqlanadi.",
    impactActiveMsg:
      "Ajoyib qadam! Tanlangan odatlar bir yil davomida bajarilsa, ta'sir 12 baravar ortadi.",
    impactFullMsg:
      "Barakalla! Barcha 8 ta odatni muntazam bajarish shahrimiz tabiatini asrashga ulkan hissa qo'shadi.",

    engageEyebrow: "03 · Bilim va shaxsiy mas'uliyat",
    engageTitle: 'Sinov va Ishtirok',
    engageDesc:
      "Besh savollik qisqa sinov orqali ekologik bilimlaringizni tekshiring va Samarqand uchun o'z shaxsiy eko-va'dangizni qoldiring.",
    quizHeading: 'Ekologik sinov',
    quizSubheading: '5 ta savol · darhol tushuntirish bilan',
    quizCorrectTag: "To'g'ri",
    quizWrongTag: "Noto'g'ri",
    quizNextBtn: 'Keyingi savol',
    quizFinishBtn: "Natijani ko'rish",
    quizRetryBtn: 'Qayta boshlash',
    quizScoreTitleHigh: "A'lo daraja! Ekologiya bilimdoni",
    quizScoreTitleMid: 'Yaxshi natija! Yana biroz mashq',
    quizScoreTitleLow: "Boshlanish uchun yaxshi! Qo'llanmani ko'rib chiqing",
    quizScoreDescHigh:
      "Siz Samarqand va O'zbekiston ekologiyasi haqida chuqur tushunchaga egasiz. Endi bu bilimlarni do'stlaringiz va oilangiz bilan ulashing.",
    quizScoreDescMid:
      "Ko'plab muhim jihatlarni to'g'ri topdingiz. Yuqoridagi Muammolar bo'limidagi tafsilotlar bilimingizni yanada boyitadi.",
    quizScoreDescLow:
      "Xavotir olmang — har bir savol ortida foydali ma'lumot bor. Muammolar bo'limini o'qib, yana bir bor urinib ko'ring.",
    quizScoreLabel: "to'g'ri javob",

    pledgeHeading: "Eko-va'da",
    pledgeSubheading: 'Samarqand uchun bitta aniq majburiyat',
    pledgeCountLabel: "va'da",
    labelName: 'Ismingiz',
    placeholderName: 'Masalan: Madina Karimova',
    labelNeighborhood: 'Mahalla yoki tuman',
    placeholderNeighborhood: 'Masalan: Qorasuv, Sartepo, Registon...',
    labelCommitment: "Asosiy va'dangiz",
    placeholderCommitment: "O'z ekologik va'dangizni yozing yoki quyidagi tavsiyalardan birini tanlang...",
    suggestionsLabel: 'Tavsiyalar',
    labelVisibility: "Ko'rinish",
    visPublic: 'Ommaviy',
    visPrivate: 'Shaxsiy',
    visPublicHint: "Umumiy ro'yxatda hamma ko'rishi mumkin.",
    visPrivateHint: "Faqat sizga ko'rinadi — boshqa tashrif buyuruvchilardan yashirin.",
    pledgeSubmit: "Eko-va'dani qoldirish",
    recentPledgesTitle: "So'nggi va'dalar",
    storageNote: 'Jonli yangilanadi',
    badgeMe: 'Men',
    badgePrivate: 'Shaxsiy',
    publicFeedDivider: "Boshqa ommaviy va'dalar",
    errNameRequired: 'Iltimos, ismingizni kiriting.',
    errNeighborhoodRequired: 'Iltimos, mahalla yoki tumaningizni yozing.',
    errCommitmentRequired: "Iltimos, kamida 5 ta belgidan iborat va'da yozing.",
    labelCategory: "Yo'nalish",
    errCategoryRequired: "Iltimos, yo'nalishni tanlang.",
    pledgeSubmitting: 'Yuborilmoqda...',
    pledgeSavedPublic: "Rahmat! Ommaviy eko-va'dangiz yuqoriga qadaldi va barchaga jonli ko'rsatilmoqda.",
    pledgeSavedPrivate: "Saqlandi! Shaxsiy va'dangiz faqat sizga ko'rinadi.",
    pledgeSaveError: "Ommaviy va'dani yuborib bo'lmadi. Internet aloqasini tekshiring va qayta urinib ko'ring.",
    pledgeOfflineMsg: "Jonli ulanish vaqtincha mavjud emas. Oflayn rejimda faqat saqlangan va'dalaringiz ko'rsatilmoqda.",
    pledgeEmptyPublic: "Hozircha ommaviy va'dalar yo'q. Birinchi bo'lib o'z va'dangizni qoldiring!",
    pledgeLoading: "Jonli va'dalar yuklanmoqda...",
    timeJustNow: 'Hozirgina',
    timeMinutesAgo: 'daqiqa oldin',
    timeHoursAgo: 'soat oldin',
    timeYesterday: 'Kecha',
    timeDaysAgo: 'kun oldin',

    footerProject: 'EkoSamarqand',
    footerPrivacy:
      "Barcha ma'lumotlar qurilmangizda saqlanadi · Ro'yxatdan o'tish va API kalit talab etilmaydi.",

    filterAll: 'Barchasi',
    catWater: 'Suv',
    catPlastic: 'Plastik',
    catAir: 'Havo',
    catGreen: 'Yashil hudud',
    catEnergy: 'Energiya',
    catMobility: 'Harakat',

    navMap: 'Xarita',
    navMapFull: 'Eko-Xarita',
    navCalc: 'Kalkulyator',
    navCalcFull: 'Eko-Kalkulyator',
    navMyths: 'Afsona yoki Haqiqat?',
    navChallenge: 'Challenge',
    navChallengeFull: 'Haftalik Challenge',
    navStats: 'Statistika',
    navAbout: 'Biz haqimizda',

    mapEyebrow: '03 · Interaktiv shahar xaritasi',
    mapTitle: 'Samarqand Eko-Xaritasi',
    mapDesc:
      "Samarqanddagi asosiy yashil hududlar, saralash nuqtalari va eko-tadbir joylari. Nuqtani bosib foydali tavsiya bilan tanishing.",
    mapCatAll: 'Barchasi',
    mapCatGreen: 'Yashil hududlar',
    mapCatRecycle: 'Saralash nuqtalari',
    mapCatEvents: 'Eko-tadbirlar',
    mapListTitle: "Joylar ro'yxati",
    mapDisclaimer:
      'Saralash va tadbir nuqtalari "(namuna nuqta — yangilanmoqda)" sifatida belgilangan; tasdiqlangan manzillar bilan yangilab boriladi.',
    mapSuggestNote:
      "Yangi yashil hudud, saralash nuqtasi yoki eko-tadbir bilsangiz, xaritaga qo'shishimiz uchun yuboring.",
    mapSuggestBtn: '+ Yangi nuqta taklif qilish',
    mapFallbackText:
      "Xarita yuklanmadi. Internet aloqasini tekshiring yoki o'ngdagi ro'yxatdan foydalaning.",
    mapSampleNote: '(namuna nuqta — yangilanmoqda)',

    calcEyebrow: "04 · Kundalik ta'sirni baholash",
    calcTitle: 'Shaxsiy Eko-Kalkulyator',
    calcDesc:
      "Besh oddiy savolga javob berib, shaxsiy Eko-ballingizni (0–100) bilib oling va eng zaif odatlaringiz bo'yicha 3 ta amaliy tavsiya oling.",
    calcWaterLabel: 'Kunlik suv ishlatish (daqiqa dush/suv)',
    calcPlasticLabel: 'Haftalik bir martalik plastik (dona)',
    calcTransportLabel: 'Kundalik transport turi',
    calcTransWalk: 'Piyoda / velosiped',
    calcTransTransit: 'Jamoat transporti',
    calcTransCar: 'Shaxsiy avtomobil',
    calcEnergyLabel: 'Elektr energiyasini tejash odati',
    calcEnergyHigh: 'Yuqori',
    calcEnergyMed: "O'rtacha",
    calcEnergyLow: 'Past',
    calcSortLabel: 'Chiqindilarni saralash odati',
    calcSortAlways: 'Doim',
    calcSortSometimes: "Ba'zan",
    calcSortNo: "Yo'q",
    calcScoreEyebrow: 'Sizning natijangiz',
    calcTierPrefix: 'Eko-ball darajasi',
    calcTierHero: 'Yashil qahramon',
    calcTierGood: "Yaxshi yo'lda",
    calcTierStart: 'Boshlanishi',
    calcTipsHeading: 'Siz uchun 3 ta shaxsiy tavsiya',
    calcUnitMin: 'daq',
    calcUnitPcs: 'dona',

    mythsEyebrow: '05 · Keng tarqalgan fikrlar',
    mythsTitle: 'Afsona yoki Haqiqat?',
    mythsDesc:
      'Har bir kartani bosing va ekologik fikrlarning qaysi biri ilmiy haqiqat, qaysi biri esa afsona ekanini bilib oling.',
    mythsReset: 'Hammasini yopish',
    mythLabel: 'Afsona',
    factLabel: 'Haqiqat',
    mythFrontHint: "Javobni ko'rish uchun bosing",
    mythBackHint: 'Yana yopish uchun bosing',

    challengeEyebrow: '06 · Haftalik missiyalar va nishonlar',
    challengeTitle: 'Haftalik Eko-Challenge',
    challengeDesc:
      "Ushbu hafta uchun 4 ta amaliy vazifani bajaring va virtual ekologik nishonlarni qo'lga kiriting. Natija brauzeringizda saqlanadi.",
    challengeReset: 'Haftani yangilash',
    challengeProgressLabel: 'Haftalik jarayon',
    badgesTitle: 'Ochilgan nishonlar',
    badgeUnlocked: 'Ochilgan',
    badgeLocked: 'Kutilmoqda',

    statsEyebrow: "07 · Ma'lumotlar va vizual tahlil",
    statsTitle: 'Statistika va Grafiklar',
    statsDesc:
      "Jamoa eko-va'dalari bo'yicha jonli taqsimot hamda 5 ta oddiy odat bir oyda beradigan taxminiy tejamkorlik ko'rsatkichlari.",
    chartPledgesTitle: "Eko-va'dalar yo'nalishlari",
    chartPledgesSub: "Yangi eko-va'da qoldirilganda darhol yangilanadi",
    chartSavingsTitle: 'Bir oylik taxminiy tejamkorlik',
    chartSavingsSub:
      "5 ta asosiy odat bo'yicha 1 o'quvchi uchun taxminiy (namunaviy) hisob-kitob",
    chartFootnote:
      "Eslatma: ustunlar oson taqqoslash uchun moslashtirilgan; aniq birliklar (dona, litr, kg CO₂, kVt·s) kursor olib borilganda ko'rsatiladi.",
    chartCatWater: 'Suv',
    chartCatPlastic: 'Plastik/Chiqindi',
    chartCatGreen: 'Yashil hudud',
    chartCatTransport: 'Transport',
    chartCatOther: 'Boshqa',
    engageEyebrow: "08 · Bilim va shaxsiy mas'uliyat",

    aboutEyebrow: '09 · Loyiha maqsadi va muallif',
    aboutTitle: 'Biz haqimizda va Ulashish',
    aboutDesc:
      "EkoSamarqand — ekologiya bo'yicha xabardorlikni oshiruvchi ochiq ta'lim platformasi.",
    missionTitle: 'Loyiha maqsadi',
    missionText:
      "Maqsadim — Samarqand yoshlari va aholisiga ekologik muammolarni sodda, mahalliy misollar orqali tushuntirish hamda har kungi kichik tejamkor odatlarni boshlashga ilhomlantirish. Sayt to'liq brauzerda ishlaydi va barcha foydalanuvchilar uchun bepul ochiq.",
    authorLabel: 'Muallif',
    teamRole1: 'Dasturlash, dizayn va kontent',
    shareTitle: 'Ulashish va fikr-mulohaza',
    shareDesc:
      "Loyihani do'stlaringiz va yaqinlaringizga yuboring yoki QR-kodni skaner qilib oching.",
    shareTelegram: "Telegram'da ulashish",
    shareCopy: 'Havolani nusxalash',
    feedbackBtn: 'Fikr-mulohaza qoldirish',
    qrTitle: 'QR-kod',
    qrCaption: "Telefon kamerasi bilan skaner qilib EkoSamarqand'ni oching.",
    toastCopied: 'Havola nusxalandi!',
    toastCopyFail: 'Havolani nusxalab bo‘lmadi.',
    shareMessage:
      "EkoSamarqand — Samarqand yoshlari uchun ekologik xabardorlik va amaliy qadamlar platformasi!",
  },
  en: {
    htmlLang: 'en',
    pageTitle: 'EkoSamarqand — Ecological Awareness & Daily Action',
    metaDescription:
      'An interactive guide for Samarkand residents and youth on water conservation, plastic reduction, air quality, and urban green spaces.',
    heroImgAlt:
      'Green avenue lined with plane trees and Registan domes in Samarkand',
    skipLink: 'Skip to main content',
    navIssues: 'Issues',
    navHabits: 'Eco-Habits',
    navQuiz: 'Quiz',
    navPledge: 'Eco-Pledge',
    langSwitcherAria: 'Choose language',
    menuOpenAria: 'Open navigation menu',
    menuCloseAria: 'Close navigation menu',
    unitWater: 'L',
    unitKg: 'kg',
    unitKwh: 'kWh',
    chartSavingsDataset: 'Monthly savings',
    qrBoxAria: 'QR code for page link',
    mapAria: 'Interactive ecological map of Samarkand',
    mapListAria: 'Map locations list',
    pledgeChipsAria: 'Suggested eco-pledges',
    chartPledgesAria: 'Eco-pledge categories chart',
    chartHabitsAria: 'Estimated monthly eco-savings chart',

    heroEyebrow: 'Samarkand · Ecological Initiative · 2026/2027',
    heroTitle: 'A greener Samarkand begins with our daily choices today.',
    heroLead:
      'Protecting Zarafshan water, keeping urban air clean, reducing single-use plastic, and caring for our historic plane trees starts with every neighborhood, family, and student.',
    heroPrimaryCta: 'Start daily eco-habits',
    heroSecondaryCta: 'Explore local issues',
    fact1Label: 'Core environmental themes',
    fact2Label: 'Practical daily eco-habits',
    fact3Label: 'Interactive quiz questions',
    fact4Label: 'Total eco-pledges recorded',

    issuesEyebrow: '01 · Local & Global Context',
    issuesTitle: 'Environmental Issues',
    issuesDesc:
      'Four urgent ecological priorities for Samarkand and Uzbekistan. Open any card to explore key context and practical local steps.',
    readMoreBtn: 'Read guide',
    modalTipsHeading: 'What can we do in Samarkand?',
    modalGoHabits: 'Go to habit tracker',
    closeBtn: 'Close',

    habitsEyebrow: '02 · Daily Habit Tracker',
    habitsTitle: 'Practical Solutions',
    habitsDesc:
      'Check off realistic everyday actions and estimate your positive monthly impact on plastic waste, water, CO₂, and energy.',
    selectAll: 'Select all',
    clearAll: 'Reset',
    selectedLabel: 'selected',
    impactEyebrow: 'Estimated monthly impact',
    impactTitle: 'Your contribution',
    impactProgressLabel: 'Habits adopted',
    metricPlasticLabel: 'Plastic bottles & bags avoided',
    metricPlasticSub: 'Items / month',
    metricWaterLabel: 'Fresh water conserved',
    metricWaterSub: 'Liters / month',
    metricCo2Label: 'CO₂ emissions avoided',
    metricCo2Sub: 'Kilograms / month',
    metricEnergyLabel: 'Electricity saved',
    metricEnergySub: 'kWh / month',
    impactEmptyMsg:
      'Check at least one daily habit on the left to calculate your estimated monthly savings. Choices stay saved in your browser.',
    impactActiveMsg:
      'Great momentum! Keeping these habits for a full year multiplies your impact by 12.',
    impactFullMsg:
      'Outstanding! Practicing all 8 habits consistently makes a meaningful difference for Samarkand.',

    engageEyebrow: '03 · Knowledge & Commitment',
    engageTitle: 'Quiz & Participation',
    engageDesc:
      'Test your ecology knowledge with a 5-question quiz and leave a personal eco-pledge for your neighborhood in Samarkand.',
    quizHeading: 'Ecology Quiz',
    quizSubheading: '5 questions · instant explanations',
    quizCorrectTag: 'Correct',
    quizWrongTag: 'Not quite',
    quizNextBtn: 'Next question',
    quizFinishBtn: 'View score',
    quizRetryBtn: 'Retake quiz',
    quizScoreTitleHigh: 'Excellent! Ecology Champion',
    quizScoreTitleMid: 'Good work! Keep exploring',
    quizScoreTitleLow: 'Good start! Review the guides',
    quizScoreDescHigh:
      'You have a strong grasp of environmental issues in Samarkand and Uzbekistan. Share these facts with friends and family.',
    quizScoreDescMid:
      'You got many key concepts right. Check the Environmental Issues guides above to strengthen the rest.',
    quizScoreDescLow:
      'Every question teaches something useful. Read the local guides above and try the quiz again.',
    quizScoreLabel: 'correct answers',

    pledgeHeading: 'Eco-Pledge',
    pledgeSubheading: 'One clear commitment for Samarkand',
    pledgeCountLabel: 'pledges',
    labelName: 'Your name',
    placeholderName: 'Example: Madina Karimova',
    labelNeighborhood: 'Neighborhood or district',
    placeholderNeighborhood: 'Example: Qorasuv, Sartepo, Registon...',
    labelCommitment: 'Your commitment',
    placeholderCommitment: 'Write your own eco-pledge or pick a suggestion below...',
    suggestionsLabel: 'Suggestions',
    labelVisibility: 'Visibility',
    visPublic: 'Public',
    visPrivate: 'Private',
    visPublicHint: 'Visible to everyone in the public feed.',
    visPrivateHint: 'Saved only for you — hidden from other visitors.',
    pledgeSubmit: 'Submit Eco-Pledge',
    recentPledgesTitle: 'Recent pledges',
    storageNote: 'Live updates',
    badgeMe: 'Me',
    badgePrivate: 'Private',
    publicFeedDivider: 'Recent public pledges',
    errNameRequired: 'Please enter your name.',
    errNeighborhoodRequired: 'Please enter your neighborhood or district.',
    errCommitmentRequired: 'Please write a pledge (at least 5 characters).',
    labelCategory: 'Category',
    errCategoryRequired: 'Please select a category.',
    pledgeSubmitting: 'Saving...',
    pledgeSavedPublic: 'Thank you! Your public eco-pledge is pinned at the top and live for everyone.',
    pledgeSavedPrivate: 'Saved! Your private pledge is visible only to you.',
    pledgeSaveError: 'Could not save your public pledge. Please check your connection and try again.',
    pledgeOfflineMsg: 'Live connection is temporarily unavailable. Showing your saved pledges offline.',
    pledgeEmptyPublic: 'No public pledges yet. Be the first to share one!',
    pledgeLoading: 'Loading live pledges...',
    timeJustNow: 'Just now',
    timeMinutesAgo: 'min ago',
    timeHoursAgo: 'hr ago',
    timeYesterday: 'Yesterday',
    timeDaysAgo: 'days ago',

    footerProject: 'EkoSamarqand',
    footerPrivacy:
      'All data stays locally in your browser · No logins or external API keys required.',

    filterAll: 'All',
    catWater: 'Water',
    catPlastic: 'Plastic',
    catAir: 'Air',
    catGreen: 'Green Spaces',
    catEnergy: 'Energy',
    catMobility: 'Mobility',

    navMap: 'Map',
    navMapFull: 'Eco-Map',
    navCalc: 'Calculator',
    navCalcFull: 'Eco-Calculator',
    navMyths: 'Myth or Fact?',
    navChallenge: 'Challenge',
    navChallengeFull: 'Weekly Challenge',
    navStats: 'Stats',
    navAbout: 'About',

    mapEyebrow: '03 · Interactive city map',
    mapTitle: 'Samarkand Eco-Map',
    mapDesc:
      'Key green parks, sample sorting points, and community eco-event spots in Samarkand. Select a pin for a practical local tip.',
    mapCatAll: 'All',
    mapCatGreen: 'Green spaces',
    mapCatRecycle: 'Sorting points',
    mapCatEvents: 'Eco-events',
    mapListTitle: 'Locations list',
    mapDisclaimer:
      'Sample recycling and event pins are marked "(sample point — updating)" until verified addresses are added.',
    mapSuggestNote:
      'Know a green space, sorting point, or eco-event? Suggest it to be added to the map.',
    mapSuggestBtn: '+ Suggest a location',
    mapFallbackText:
      'Map could not load. Please check your connection or browse the list on the right.',
    mapSampleNote: '(sample point — updating)',

    calcEyebrow: '04 · Daily footprint check',
    calcTitle: 'Personal Eco-Calculator',
    calcDesc:
      'Answer five quick prompts to calculate your live Eco-Score (0–100) and receive 3 personalized tips for your weakest habits.',
    calcWaterLabel: 'Daily water usage (shower/tap minutes)',
    calcPlasticLabel: 'Weekly single-use plastics (items)',
    calcTransportLabel: 'Daily transport mode',
    calcTransWalk: 'Walk / bike',
    calcTransTransit: 'Public transit',
    calcTransCar: 'Private car',
    calcEnergyLabel: 'Electricity-saving habit',
    calcEnergyHigh: 'High',
    calcEnergyMed: 'Medium',
    calcEnergyLow: 'Low',
    calcSortLabel: 'Waste-sorting habit',
    calcSortAlways: 'Always',
    calcSortSometimes: 'Sometimes',
    calcSortNo: 'Never',
    calcScoreEyebrow: 'Your result',
    calcTierPrefix: 'Eco-Score tier',
    calcTierHero: 'Green Champion',
    calcTierGood: 'On the Right Path',
    calcTierStart: 'Just Getting Started',
    calcTipsHeading: '3 personalized tips for you',
    calcUnitMin: 'min',
    calcUnitPcs: 'pcs',

    mythsEyebrow: '05 · Common misconceptions',
    mythsTitle: 'Myth or Fact?',
    mythsDesc:
      'Tap or click any card to reveal whether each everyday environmental claim is a myth or a fact.',
    mythsReset: 'Reset cards',
    mythLabel: 'Myth',
    factLabel: 'Fact',
    mythFrontHint: 'Tap to reveal answer',
    mythBackHint: 'Tap to flip back',

    challengeEyebrow: '06 · Weekly missions & badges',
    challengeTitle: 'Weekly Eco-Challenge',
    challengeDesc:
      'Complete 4 practical missions this week to unlock virtual eco-badges. Progress is saved locally in your browser.',
    challengeReset: 'Reset week',
    challengeProgressLabel: 'Weekly progress',
    badgesTitle: 'Unlocked badges',
    badgeUnlocked: 'Unlocked',
    badgeLocked: 'Locked',

    statsEyebrow: '07 · Data & visual insights',
    statsTitle: 'Statistics & Charts',
    statsDesc:
      'Live distribution of submitted eco-pledges and illustrative monthly savings per student from 5 everyday habits.',
    chartPledgesTitle: 'Eco-Pledge categories',
    chartPledgesSub: 'Updates live whenever a new pledge is submitted',
    chartSavingsTitle: 'Estimated monthly savings',
    chartSavingsSub:
      'Illustrative monthly estimates per student for 5 basic habits',
    chartFootnote:
      'Note: bars are scaled for easy visual comparison; hover any bar to see exact units (items, liters, kg CO₂, kWh).',
    chartCatWater: 'Water',
    chartCatPlastic: 'Plastic/Waste',
    chartCatGreen: 'Green spaces',
    chartCatTransport: 'Transport',
    chartCatOther: 'Other',
    engageEyebrow: '08 · Knowledge & Commitment',

    aboutEyebrow: '09 · Mission & Author',
    aboutTitle: 'About & Share',
    aboutDesc:
      'EkoSamarqand is an open educational platform raising awareness about ecology and daily sustainability.',
    missionTitle: 'Project mission',
    missionText:
      'My goal is to explain local ecological challenges through clear Samarkand examples and encourage small, practical daily habits. Everything runs directly in the browser with no logins or paid API keys.',
    authorLabel: 'Author',
    teamRole1: 'Development, design & content',
    shareTitle: 'Share & feedback',
    shareDesc:
      'Share EkoSamarqand with friends and family or scan the QR code below.',
    shareTelegram: 'Share on Telegram',
    shareCopy: 'Copy link',
    feedbackBtn: 'Leave feedback',
    qrTitle: 'QR-kod',
    qrCaption: 'Scan with your phone camera to open EkoSamarqand.',
    toastCopied: 'Link copied to clipboard!',
    toastCopyFail: 'Could not copy link.',
    shareMessage:
      'EkoSamarqand — ecological awareness and daily action platform for Samarkand youth!',
  },
  ru: {
    htmlLang: 'ru',
    pageTitle: 'EkoSamarqand — Экологическая осведомлённость и действия',
    metaDescription:
      'Интерактивный гид для жителей и молодёжи Самарканда по бережному отношению к воде, сокращению пластика, качеству воздуха и зелёным зонам.',
    heroImgAlt:
      'Зелёная аллея с чинарами и купола Регистана в Самарканде',
    skipLink: 'Перейти к основному содержимому',
    navIssues: 'Проблемы',
    navHabits: 'Эко-привычки',
    navQuiz: 'Викторина',
    navPledge: 'Эко-обещание',
    langSwitcherAria: 'Выбрать язык',
    menuOpenAria: 'Открыть меню',
    menuCloseAria: 'Закрыть меню',
    unitWater: 'л',
    unitKg: 'кг',
    unitKwh: 'кВт·ч',
    chartSavingsDataset: 'Экономия за месяц',
    qrBoxAria: 'QR-код ссылки на страницу',
    mapAria: 'Интерактивная экологическая карта Самарканда',
    mapListAria: 'Список мест на карте',
    pledgeChipsAria: 'Предлагаемые эко-обещания',
    chartPledgesAria: 'Диаграмма категорий эко-обещаний',
    chartHabitsAria: 'График ежемесячной эко-экономии',

    heroEyebrow: 'Самарканд · Экологическая инициатива · 2026/2027',
    heroTitle: 'Зелёный Самарканд начинается с наших осознанных шагов сегодня.',
    heroLead:
      'Беречь воды Зарафшана, сохранять чистый воздух, сокращать одноразовый пластик и заботиться о древних чинарах — в руках каждой махалли, семьи и каждого жителя.',
    heroPrimaryCta: 'Начать эко-привычки',
    heroSecondaryCta: 'Изучить проблемы',
    fact1Label: 'Ключевых эко-направлений',
    fact2Label: 'Ежедневных эко-привычек',
    fact3Label: 'Вопросов эко-викторины',
    fact4Label: 'Всего эко-обещаний',

    issuesEyebrow: '01 · Местный и глобальный контекст',
    issuesTitle: 'Экологические проблемы',
    issuesDesc:
      'Четыре актуальных экологических вопроса для Самарканда и Узбекистана. Нажмите на любую карточку, чтобы узнать подробности и практические советы.',
    readMoreBtn: 'Подробнее',
    modalTipsHeading: 'Что можно сделать в Самарканде?',
    modalGoHabits: 'Перейти к привычкам',
    closeBtn: 'Закрыть',

    habitsEyebrow: '02 · Трекер ежедневных привычек',
    habitsTitle: 'Ежедневные эко-привычки',
    habitsDesc:
      'Отмечайте простые действия на каждый день и узнайте свою примерную экономию воды, пластика, CO₂ и электроэнергии за месяц.',
    selectAll: 'Выбрать все',
    clearAll: 'Сбросить',
    selectedLabel: 'выбрано',
    impactEyebrow: 'Примерный эффект за месяц',
    impactTitle: 'Ваш вклад',
    impactProgressLabel: 'Освоенные привычки',
    metricPlasticLabel: 'Сэкономлено пластиковых бутылок и пакетов',
    metricPlasticSub: 'Штук / месяц',
    metricWaterLabel: 'Сэкономлено чистой питьевой воды',
    metricWaterSub: 'Литров / месяц',
    metricCo2Label: 'Сокращено выбросов CO₂',
    metricCo2Sub: 'Килограммов / месяц',
    metricEnergyLabel: 'Сэкономлено электроэнергии',
    metricEnergySub: 'кВт·ч / месяц',
    impactEmptyMsg:
      'Выберите хотя бы одну ежедневную привычку слева, чтобы увидеть примерный расчёт за месяц. Выбор сохраняется в браузере.',
    impactActiveMsg:
      'Отличный шаг! Если придерживаться этих привычек весь год, ваш вклад увеличится в 12 раз.',
    impactFullMsg:
      'Прекрасный результат! Регулярное выполнение всех 8 привычек — огромный вклад в природу Самарканда.',

    engageEyebrow: '08 · Знания и личная ответственность',
    engageTitle: 'Викторина и участие',
    engageDesc:
      'Проверьте свои знания в короткой викторине из 5 вопросов и оставьте личное эко-обещание для Самарканда.',
    quizHeading: 'Эко-викторина',
    quizSubheading: '5 вопросов · мгновенные пояснения',
    quizCorrectTag: 'Верно',
    quizWrongTag: 'Неверно',
    quizNextBtn: 'Следующий вопрос',
    quizFinishBtn: 'Посмотреть результат',
    quizRetryBtn: 'Пройти заново',
    quizScoreTitleHigh: 'Отлично! Настоящий знаток экологии',
    quizScoreTitleMid: 'Хороший результат! Ещё немного практики',
    quizScoreTitleLow: 'Хорошее начало! Загляните в справочник',
    quizScoreDescHigh:
      'Вы отлично разбираетесь в экологических вопросах Самарканда и Узбекистана. Поделитесь этими фактами с друзьями и близкими.',
    quizScoreDescMid:
      'Вы правильно ответили на многие важные вопросы. Карточки в разделе «Экологические проблемы» помогут узнать ещё больше.',
    quizScoreDescLow:
      'Не переживайте — за каждым вопросом стоит полезный факт. Просмотрите раздел выше и попробуйте пройти викторину снова.',
    quizScoreLabel: 'правильных ответов',

    pledgeHeading: 'Эко-обещание',
    pledgeSubheading: 'Одно конкретное обязательство для Самарканда',
    pledgeCountLabel: 'обещаний',
    labelName: 'Ваше имя',
    placeholderName: 'Например: Мадина Каримова',
    labelNeighborhood: 'Махалля или район',
    placeholderNeighborhood: 'Например: Корасув, Сартепо, Регистан...',
    labelCommitment: 'Ваше эко-обещание',
    placeholderCommitment:
      'Напишите своё эко-обещание или выберите один из вариантов ниже...',
    suggestionsLabel: 'Подсказки',
    labelVisibility: 'Видимость',
    visPublic: 'Публичное',
    visPrivate: 'Личное',
    visPublicHint: 'Видно всем в общей ленте.',
    visPrivateHint: 'Сохраняется только для вас — скрыто от других посетителей.',
    pledgeSubmit: 'Оставить эко-обещание',
    recentPledgesTitle: 'Последние обещания',
    storageNote: 'Обновляется в реальном времени',
    badgeMe: 'Я',
    badgePrivate: 'Личное',
    publicFeedDivider: 'Другие публичные обещания',
    errNameRequired: 'Пожалуйста, введите ваше имя.',
    errNeighborhoodRequired: 'Пожалуйста, укажите махаллю или район.',
    errCommitmentRequired: 'Пожалуйста, напишите обещание (минимум 5 символов).',
    labelCategory: 'Категория',
    errCategoryRequired: 'Пожалуйста, выберите категорию.',
    pledgeSubmitting: 'Сохранение...',
    pledgeSavedPublic: 'Спасибо! Ваше публичное эко-обещание закреплено сверху и видно всем.',
    pledgeSavedPrivate: 'Сохранено! Ваше личное обещание видно только вам.',
    pledgeSaveError: 'Не удалось отправить публичное обещание. Проверьте подключение и попробуйте снова.',
    pledgeOfflineMsg: 'Онлайн-подключение временно недоступно. Показаны ваши сохранённые обещания.',
    pledgeEmptyPublic: 'Пока нет публичных обещаний. Станьте первым!',
    pledgeLoading: 'Загрузка обещаний...',
    timeJustNow: 'Только что',
    timeMinutesAgo: 'мин. назад',
    timeHoursAgo: 'ч. назад',
    timeYesterday: 'Вчера',
    timeDaysAgo: 'дн. назад',

    footerProject: 'EkoSamarqand',
    footerPrivacy:
      'Все данные хранятся на вашем устройстве · Без регистрации и API-ключей.',

    filterAll: 'Все',
    catWater: 'Вода',
    catPlastic: 'Пластик',
    catAir: 'Воздух',
    catGreen: 'Зелёные зоны',
    catEnergy: 'Энергия',
    catMobility: 'Транспорт',

    navMap: 'Карта',
    navMapFull: 'Эко-карта',
    navCalc: 'Калькулятор',
    navCalcFull: 'Эко-калькулятор',
    navMyths: 'Миф или правда?',
    navChallenge: 'Челлендж',
    navChallengeFull: 'Недельный челлендж',
    navStats: 'Статистика',
    navAbout: 'О проекте',

    mapEyebrow: '03 · Интерактивная карта города',
    mapTitle: 'Эко-карта Самарканда',
    mapDesc:
      'Основные зелёные зоны, пункты сортировки и места эко-мероприятий в Самарканде. Нажмите на точку, чтобы увидеть полезный совет.',
    mapCatAll: 'Все',
    mapCatGreen: 'Зелёные зоны',
    mapCatRecycle: 'Пункты сортировки',
    mapCatEvents: 'Эко-мероприятия',
    mapListTitle: 'Список мест',
    mapDisclaimer:
      'Точки сортировки и мероприятий отмечены как «(пример точки — обновляется)» до добавления проверенных адресов.',
    mapSuggestNote:
      'Знаете зелёную зону, пункт сортировки или эко-мероприятие? Предложите точку для карты.',
    mapSuggestBtn: '+ Предложить точку',
    mapFallbackText:
      'Карта не загрузилась. Проверьте подключение к интернету или воспользуйтесь списком справа.',
    mapSampleNote: '(пример точки — обновляется)',

    calcEyebrow: '04 · Оценка ежедневного следа',
    calcTitle: 'Личный эко-калькулятор',
    calcDesc:
      'Ответьте на пять простых вопросов, чтобы узнать свой эко-балл (0–100) и получить 3 персональных совета по слабым привычкам.',
    calcWaterLabel: 'Ежедневный расход воды (минут душа/крана)',
    calcPlasticLabel: 'Одноразовый пластик в неделю (шт.)',
    calcTransportLabel: 'Основной вид транспорта',
    calcTransWalk: 'Пешком / велосипед',
    calcTransTransit: 'Общественный транспорт',
    calcTransCar: 'Личный автомобиль',
    calcEnergyLabel: 'Привычка экономить электричество',
    calcEnergyHigh: 'Высокая',
    calcEnergyMed: 'Средняя',
    calcEnergyLow: 'Низкая',
    calcSortLabel: 'Сортировка отходов',
    calcSortAlways: 'Всегда',
    calcSortSometimes: 'Иногда',
    calcSortNo: 'Нет',
    calcScoreEyebrow: 'Ваш результат',
    calcTierPrefix: 'Уровень эко-балла',
    calcTierHero: 'Зелёный герой',
    calcTierGood: 'На верном пути',
    calcTierStart: 'Начало пути',
    calcTipsHeading: '3 персональных совета для вас',
    calcUnitMin: 'мин',
    calcUnitPcs: 'шт.',

    mythsEyebrow: '05 · Распространённые заблуждения',
    mythsTitle: 'Миф или правда?',
    mythsDesc:
      'Нажмите на любую карточку, чтобы узнать, является ли популярное экологическое утверждение мифом или правдой.',
    mythsReset: 'Закрыть все',
    mythLabel: 'Миф',
    factLabel: 'Правда',
    mythFrontHint: 'Нажмите, чтобы увидеть ответ',
    mythBackHint: 'Нажмите, чтобы закрыть',

    challengeEyebrow: '06 · Недельные миссии и значки',
    challengeTitle: 'Еженедельный эко-челлендж',
    challengeDesc:
      'Выполните 4 практических задания на этой неделе и откройте виртуальные эко-значки. Прогресс сохраняется в браузере.',
    challengeReset: 'Сбросить неделю',
    challengeProgressLabel: 'Прогресс недели',
    badgesTitle: 'Открытые значки',
    badgeUnlocked: 'Открыт',
    badgeLocked: 'Ожидается',

    statsEyebrow: '07 · Данные и визуализация',
    statsTitle: 'Статистика и графики',
    statsDesc:
      'Живое распределение отправленных эко-обещаний и примерная экономия ресурсов за месяц от 5 базовых привычек.',
    chartPledgesTitle: 'Направления эко-обещаний',
    chartPledgesSub: 'Обновляется мгновенно при добавлении нового обещания',
    chartSavingsTitle: 'Примерная экономия за месяц',
    chartSavingsSub:
      'Ориентировочный расчёт на одного человека для 5 базовых привычек',
    chartFootnote:
      'Примечание: столбцы приведены к удобному масштабу для сравнения; точные значения (шт., литры, кг CO₂, кВт·ч) отображаются при наведении.',
    chartCatWater: 'Вода',
    chartCatPlastic: 'Пластик/Отходы',
    chartCatGreen: 'Зелёные зоны',
    chartCatTransport: 'Транспорт',
    chartCatOther: 'Другое',

    aboutEyebrow: '09 · Цель проекта и автор',
    aboutTitle: 'О проекте и поделиться',
    aboutDesc:
      'EkoSamarqand — открытая образовательная платформа, повышающая осведомлённость об экологии.',
    missionTitle: 'Цель проекта',
    missionText:
      'Моя цель — просто и на местных примерах Самарканда объяснить экологические вызовы и вдохновить на небольшие ежедневные эко-привычки. Сайт полностью работает в браузере и открыт бесплатно для всех.',
    authorLabel: 'Автор',
    teamRole1: 'Разработка, дизайн и контент',
    shareTitle: 'Поделиться и отзыв',
    shareDesc:
      'Отправьте проект друзьям и близким или отсканируйте QR-код камерой телефона.',
    shareTelegram: 'Поделиться в Telegram',
    shareCopy: 'Скопировать ссылку',
    feedbackBtn: 'Оставить отзыв',
    qrTitle: 'QR-код',
    qrCaption: 'Отсканируйте камерой телефона, чтобы открыть EkoSamarqand.',
    toastCopied: 'Ссылка скопирована!',
    toastCopyFail: 'Не удалось скопировать ссылку.',
    shareMessage:
      'EkoSamarqand — платформа экологической осведомлённости и практических шагов для жителей Самарканда!',
  },
};

/* ===========================
   Core Data: Issues
   =========================== */
const ISSUES = [
  {
    id: 'water',
    index: '01',
    category: 'water',
    image: '/src/assets/images/issue_water_zarafshon_1797832517901.jpg',
    uz: {
      meta: '01 · Suv resurslari',
      title: 'Suvni tejash va ariqlarni asrash',
      shortDesc:
        "O'zbekiston yarim qurg'oqchil mintaqada joylashgan. Samarqandning hayot manbai bo'lgan Zarafshon daryosi va ichki ariqlar suvidan oqilona foydalanish barchamiz uchun muhim.",
      statLabel: 'Mintaqaviy asosiy ulush',
      statValue: "~90% qishloq xo'jaligiga",
      tipPreview: "Tish yuvganda jo'mrakni yoping",
      alt: "Samarqand bog'ida toshli ariqdan oqayotgan tiniq suv",
      fullSummary:
        "Markaziy Osiyoda iqlim isishi tufayli muzliklar qisqarib bormoqda va suv tanqisligi xavfi oshmoqda. Kundalik maishiy suv isrofgarchiligini kamaytirish orqali har bir oila o'z mahallasida muhim o'zgarish qila oladi.",
      statCaption: "O'zbekistonda chuchuk suv iste'molining qariyb 90 foizi qishloq xo'jaligi hissasiga to'g'ri keladi, ammo uydagi tejamkorlik ham muhim.",
      tips: [
        "Tish yuvayotganda yoki idish sovunlayotganda suv jo'mragini o'chirib qo'ying — daqiqasiga 6–8 litr suv tejaladi.",
        "Hovli va daraxtlarni jazirama kunduzi emas, erta tongda yoki quyosh botgandan keyin sug'oring.",
        "Oqayotgan jo'mrak va quvurlarni vaqtida ta'mirlating hamda ko'cha va ariqlarga chiqindi tashlamang.",
      ],
    },
    en: {
      meta: '01 · Water Resources',
      title: 'Water Conservation & Clean Canals',
      shortDesc:
        'Uzbekistan lies in a semi-arid region. Using water wisely from the Zarafshan river basin and keeping neighborhood irrigation canals (ariqs) clean protects our future.',
      statLabel: 'Regional water share',
      statValue: '~90% agriculture use',
      tipPreview: 'Turn off taps while brushing',
      alt: 'Clear water flowing through a stone-lined ariq canal in a Samarkand garden',
      fullSummary:
        'Rising temperatures across Central Asia accelerate glacier melt and increase seasonal water stress. Even modest household habits reduce pressure on municipal water supply and build a culture of stewardship.',
      statCaption: 'Roughly 90% of freshwater withdrawals in Uzbekistan support agriculture, while urban conservation cuts unnecessary waste and pumping energy.',
      tips: [
        'Turn off the tap while brushing teeth or scrubbing dishes to save 6–8 liters every minute.',
        'Water courtyards and saplings early in the morning or after sunset to minimize evaporation.',
        'Report leaking pipes quickly and keep street ariqs clear of trash so trees stay irrigated.',
      ],
    },
    ru: {
      meta: '01 · Водные ресурсы',
      title: 'Бережное отношение к воде и чистые арыки',
      shortDesc:
        'Узбекистан расположен в полузасушливом регионе. Разумное использование воды бассейна Зарафшана и чистота городских арыков важны для будущего каждого.',
      statLabel: 'Основная доля потребления',
      statValue: '~90% сельское хозяйство',
      tipPreview: 'Закрывайте кран при чистке зубов',
      alt: 'Чистая вода в каменном арыке в саду Самарканда',
      fullSummary:
        'Потепление климата в Центральной Азии ускоряет таяние ледников и усиливает дефицит воды. Даже простые бытовые привычки снижают нагрузку на городские сети и формируют культуру бережливости.',
      statCaption:
        'Около 90% пресной воды в Узбекистане расходуется на сельское хозяйство, однако экономия воды дома тоже помогает снижать потери и энергозатраты.',
      tips: [
        'Закрывайте кран, когда чистите зубы или намыливаете посуду — это экономит 6–8 литров в минуту.',
        'Поливайте двор и саженцы рано утром или после заката, чтобы уменьшить испарение.',
        'Своевременно чините протекающие краны и не бросайте мусор в уличные арыки.',
      ],
    },
  },
  {
    id: 'plastic',
    index: '02',
    category: 'plastic',
    image: '/src/assets/images/issue_plastic_bazaar_1797832520598.jpg',
    uz: {
      meta: '02 · Chiqindilar va qayta ishlash',
      title: 'Bir martalik plastikni kamaytirish',
      shortDesc:
        "Bozor va do'konlarda har kuni ishlatiladigan polietilen paketlar hamda plastik idishlar yuzlab yillar davomida tabiatda parchalanmaydi.",
      statLabel: 'Parchalanish muddati',
      statValue: '400+ yil',
      tipPreview: "Bozorga matoli sumka bilan boring",
      alt: "O'zbek bozorida to'qima savatlar va matoli sumkadagi meva va nonlar",
      fullSummary:
        "Samarqanddagi gavjum bozorlar va mahallalarda kichik qulaylik uchun beriladigan yupqa paketlar shamol bilan ko'chalar, ariqlar va chetki dalalarga tarqalib, tuproq va suvni ifloslantiradi.",
      statCaption: "Oddiy plastik idish tabiatda to'liq parchalanishi uchun 400 yildan ortiq vaqt ketadi.",
      tips: [
        "Siyob yoki mahallangiz bozoriga borganda o'zingiz bilan qayta ishlatiladigan matoli xalta (eko-sumka) oling.",
        "Maktab va mashg'ulotlarga bir martalik idish o'rniga ko'p marta ishlatiladigan termos yoki shisha oling.",
        "Qog'oz, plastik idish (PET) va batareyalarni alohida yig'ib, qayta ishlash punktlariga topshiring.",
      ],
    },
    en: {
      meta: '02 · Waste & Recycling',
      title: 'Reducing Single-Use Plastic',
      shortDesc:
        'Thin plastic bags and beverage bottles used once at markets and cafes persist in soil and canals for centuries.',
      statLabel: 'Decomposition time',
      statValue: '400+ years',
      tipPreview: 'Bring a cloth bag to markets',
      alt: 'Fresh produce and flatbread in woven wicker baskets and reusable cotton bags at an Uzbek market',
      fullSummary:
        'Across busy Samarkand bazaars and neighborhoods, lightweight plastic bags quickly blow into streets, ditches, and farmland. Shifting to durable everyday carriers stops waste at its source.',
      statCaption: 'A single plastic bottle can remain in the environment for more than 400 years, breaking down into microplastics.',
      tips: [
        'Carry a foldable cloth tote bag when shopping at Siyob Bazaar or neighborhood corner stores.',
        'Bring a reusable steel or glass bottle to school and sports instead of buying bottled water daily.',
        'Separate clean PET bottles and paper at home so they can reach local recycling collection points.',
      ],
    },
    ru: {
      meta: '02 · Отходы и переработка',
      title: 'Сокращение одноразового пластика',
      shortDesc:
        'Тонкие полиэтиленовые пакеты и пластиковые бутылки, используемые один раз на рынках и в кафе, разлагаются в природе сотни лет.',
      statLabel: 'Срок разложения',
      statValue: '400+ лет',
      tipPreview: 'Ходите на рынок с тканевой сумкой',
      alt: 'Свежие фрукты и лепёшки в плетёных корзинах и тканевых сумках на узбекском рынке',
      fullSummary:
        'На оживлённых рынках и улицах Самарканда лёгкие пакеты быстро разносит ветер — они попадают в арыки, почву и поля. Многоразовые сумки помогают остановить загрязнение в самом источнике.',
      statCaption:
        'Обычная пластиковая бутылка остаётся в природе более 400 лет, постепенно распадаясь на микропластик.',
      tips: [
        'Берите на Сиабский рынок и в магазины складную тканевую эко-сумку.',
        'Носите с собой многоразовую бутылку или термос вместо ежедневной покупки воды в пластике.',
        'Собирайте чистые ПЭТ-бутылки, бумагу и батарейки отдельно для сдачи в пункты переработки.',
      ],
    },
  },
  {
    id: 'air',
    index: '03',
    category: 'air',
    image: '/src/assets/images/issue_air_skyline_1797832518869.jpg',
    uz: {
      meta: '03 · Havo sifati va iqlim',
      title: 'Toza havo va transport madaniyati',
      shortDesc:
        "Shahar ichidagi tirbandliklar, avtomobil tutuni va chang zarralari (PM2.5) ayniqsa bolalar hamda keksalarning sog'lig'iga ta'sir qiladi.",
      statLabel: 'Qisqa masofa uchun yechim',
      statValue: '2 km piyoda',
      tipPreview: "Jamoat transporti va piyoda yurish",
      alt: "Tepalikdagi yashil bog'dan Samarqand manzarasi va Zarafshon tog'lari",
      fullSummary:
        "O'zbekistonning quruq iqlimida tabiiy chang ko'p bo'ladi. Bunga transport chiqindilari, qurilish changi va barg-xazon yoqish qo'shilganda havo sifati yanada pasayadi.",
      statCaption: "2 km gacha bo'lgan masofani mashina o'rniga piyoda yoki jamoat transportida bosib o'tish tutunni sezilarli kamaytiradi.",
      tips: [
        "Maktab, kutubxona yoki yaqin do'konlarga piyoda, velosipedda yoki tramvay/avtobusda qatnang.",
        "Kuzda tushgan barg va maishiy chiqindilarni aslo yoqmang — bu zaharli tutun manbaidir.",
        "Xonani shamollatish uchun ertalabki salqin soatlarni tanlang va xonadon atrofiga chang ushlovchi daraxt eking.",
      ],
    },
    en: {
      meta: '03 · Air Quality & Climate',
      title: 'Clean Air & Sustainable Mobility',
      shortDesc:
        'Traffic exhaust, construction dust, and fine particles (PM2.5) affect respiratory health—especially for children and older residents.',
      statLabel: 'Smart short-trip habit',
      statValue: '2 km on foot',
      tipPreview: 'Walk, cycle, or ride transit',
      alt: 'Clear morning view of Samarkand skyline and distant Zarafshan mountains from a green hillside park',
      fullSummary:
        'Uzbekistan already experiences natural dust events due to its dry climate. Adding vehicle exhaust and open leaf-burning pushes urban air pollution higher during calm days.',
      statCaption: 'Choosing to walk, bike, or take the tram/bus for trips under 2 km cuts local tailpipe emissions right away.',
      tips: [
        'Walk, cycle, or use Samarkand public buses and trams for short school and neighborhood errands.',
        'Never burn fallen autumn leaves or household waste—composting keeps smoke out of neighborhood air.',
        'Ventilate rooms during crisp morning hours and support green buffers around schools and courtyards.',
      ],
    },
    ru: {
      meta: '03 · Качество воздуха и климат',
      title: 'Чистый воздух и культура транспорта',
      shortDesc:
        'Городские пробки, выхлопные газы и мелкая пыль (PM2.5) особенно влияют на здоровье детей и пожилых жителей.',
      statLabel: 'Решение для коротких поездок',
      statValue: '2 км пешком',
      tipPreview: 'Ходите пешком или пользуйтесь транспортом',
      alt: 'Ясный утренний вид на Самарканд и горы Зарафшана с зелёного холма',
      fullSummary:
        'В засушливом климате Узбекистана природная пыль возникает часто. Выхлопы автомобилей, строительная пыль и сжигание листьев дополнительно ухудшают качество воздуха.',
      statCaption:
        'Замена поездки на автомобиле прогулкой пешком или общественным транспортом на дистанциях до 2 км сразу снижает местные выбросы.',
      tips: [
        'На короткие расстояния ходите пешком, ездите на велосипеде или выбирайте автобус и трамвай.',
        'Никогда не сжигайте опавшие листья и бытовой мусор — лучше делать компост для почвы.',
        'Проветривайте комнаты в прохладные утренние часы и поддерживайте озеленение дворов.',
      ],
    },
  },
  {
    id: 'green',
    index: '04',
    category: 'green',
    image: '/src/assets/images/issue_urban_chinor_1797832518790.jpg',
    uz: {
      meta: '04 · Shahar ekologiyasi',
      title: 'Yashil hududlar va chinorlar soyasi',
      shortDesc:
        "Daraxtlar yozgi jaziramada shahar haroratini pasaytiradi, changni ushlab qoladi va Samarqandning tarixiy qiyofasini asraydi.",
      statLabel: 'Soya berish samarasi',
      statValue: '−2 dan 4°C gacha',
      tipPreview: 'Ekilgan ko‘chatlarni parvarishlang',
      alt: "Samarqanddagi qadimiy chinorlar soyasidagi yashil xiyobon va tosh yo'lak",
      fullSummary:
        "Yangi binolar va asfalt maydonlar ko'paygani sari shaharda issiqlik oroli ta'siri kuchaymoqda. Bir dona ko'chat ekishning o'zi yetarli emas — uni kamida 2–3 yil davomida muntazam parvarishlash lozim.",
      statCaption: "Soya beruvchi daraxtlar zich bo'lgan xiyobonlarda yozgi harorat ochiq asfalt ko'chalarga qaraganda 2–4°C ga past bo'ladi.",
      tips: [
        "Mahalla yoki maktab hasharida iqlimga mos chinor, zarang, qayrag'och yoki tut ko'chatlarini tanlang.",
        "Ekilgan ko'chatni shunchaki tashlab qo'ymang — yozda muntazam sug'orish uchun sinf yoki qo'shnilar navbatini tuzing.",
        "Mavjud bog'lar va qadimiy daraxtlarni shikastlashdan asrang; daraxt kesish holatlariga befarq bo'lmang.",
      ],
    },
    en: {
      meta: '04 · Urban Ecology',
      title: 'Urban Green Spaces & Shade Trees',
      shortDesc:
        'Mature trees cool hot summer streets, filter airborne dust, and preserve Samarkand’s historic garden character.',
      statLabel: 'Natural cooling effect',
      statValue: '−2 to 4°C shade',
      tipPreview: 'Care for young saplings',
      alt: 'Shaded stone park path beneath ancient oriental plane trees in Samarkand',
      fullSummary:
        'Expanding asphalt and concrete amplify summer urban heat. Planting trees is only the first step—survival in Samarkand’s dry summers depends on consistent care during the first two to three years.',
      statCaption: 'Tree-lined avenues can feel 2 to 4°C cooler than exposed asphalt intersections during peak summer heat.',
      tips: [
        'Choose climate-resilient species like oriental plane (chinor), elm, maple, or mulberry for local planting drives.',
        'Organize a student or neighbor watering schedule for newly planted saplings throughout summer.',
        'Protect existing parks and mature street trees from damage and illegal pruning.',
      ],
    },
    ru: {
      meta: '04 · Городская экология',
      title: 'Зелёные зоны и тень чинар',
      shortDesc:
        'Деревья снижают летнюю жару на улицах, задерживают пыль и сохраняют исторический облик зелёного Самарканда.',
      statLabel: 'Эффект охлаждения',
      statValue: '−2 до 4°C в тени',
      tipPreview: 'Ухаживайте за молодыми саженцами',
      alt: 'Тенистая каменная аллея под древними чинарами в Самарканде',
      fullSummary:
        'Рост числа зданий и асфальтированных площадок усиливает эффект городского теплового острова. Посадить дерево — лишь первый шаг: в сухом лете Самарканда саженцам нужен регулярный полив минимум 2–3 года.',
      statCaption:
        'На тенистых зелёных аллеях в летний зной температура воздуха на 2–4°C ниже, чем на открытом асфальте.',
      tips: [
        'Выбирайте устойчивые к климату породы: чинар, вяз, клён или тутовник.',
        'Договоритесь с соседями о графике полива молодых саженцев в летние месяцы.',
        'Берегите существующие парки и старые деревья от повреждений и незаконной вырубки.',
      ],
    },
  },
];

/* ===========================
   Core Data: Daily Eco-Habits
   =========================== */
const HABITS = [
  {
    id: 'cloth-bag',
    category: 'plastic',
    plastic: 25,
    water: 0,
    co2: 0.8,
    energy: 0,
    uz: {
      title: "Bozor va do'konga matoli sumka bilan borish",
      desc: "Har safar yupqa polietilen paket olish o'rniga bitta mustahkam xaltadan foydalanish.",
      impactHint: '~25 paket · 0.8 kg CO₂ / oy',
    },
    en: {
      title: 'Bring a reusable cloth bag to markets',
      desc: 'Skip single-use plastic checkout bags during weekly grocery and bazaar trips.',
      impactHint: '~25 bags · 0.8 kg CO₂ / mo',
    },
    ru: {
      title: 'Брать на рынок и в магазин тканевую сумку',
      desc: 'Используйте одну прочную сумку вместо тонких одноразовых пакетов.',
      impactHint: '~25 пакетов · 0.8 кг CO₂ / мес',
    },
  },
  {
    id: 'reusable-bottle',
    category: 'plastic',
    plastic: 20,
    water: 60,
    co2: 1.6,
    energy: 0,
    uz: {
      title: 'Ko‘p marta ishlatiladigan suv idishi olib yurish',
      desc: "Maktab va ko'chaga termos yoki shisha olib, plastik butilka xaridini to'xtatish.",
      impactHint: '~20 butilka · 60 L suv / oy',
    },
    en: {
      title: 'Carry a reusable water bottle',
      desc: 'Refill your own bottle at home or school instead of buying single-use PET bottles.',
      impactHint: '~20 bottles · 60 L water / mo',
    },
    ru: {
      title: 'Носить многоразовую бутылку для воды',
      desc: 'Наполняйте свой термос или бутылку вместо покупки воды в пластике.',
      impactHint: '~20 бутылок · 60 л воды / мес',
    },
  },
  {
    id: 'shorter-shower',
    category: 'water',
    plastic: 0,
    water: 600,
    co2: 2.5,
    energy: 8,
    uz: {
      title: 'Dush vaqtini 5 daqiqagacha qisqartirish',
      desc: "Issiq suvni tejash nafaqat suv zaxirasini, balki uni isitishga ketadigan energiyani ham asraydi.",
      impactHint: '600 L suv · 8 kWh / oy',
    },
    en: {
      title: 'Keep showers within 5 minutes',
      desc: 'Shortening daily hot showers saves both clean municipal water and heating energy.',
      impactHint: '600 L water · 8 kWh / mo',
    },
    ru: {
      title: 'Сократить время душа до 5 минут',
      desc: 'Более короткий тёплый душ экономит и чистую воду, и энергию на её подогрев.',
      impactHint: '600 л воды · 8 кВт·ч / мес',
    },
  },
  {
    id: 'tap-off',
    category: 'water',
    plastic: 0,
    water: 360,
    co2: 0.3,
    energy: 0,
    uz: {
      title: "Tish yuvganda va sovunlaganda jo'mrakni yopish",
      desc: "Kuniga atigi 2 daqiqa suvni o'chirib qo'yish oyda yuzlab litr toza suvni saqlaydi.",
      impactHint: '360 L suv / oy',
    },
    en: {
      title: 'Turn off the tap while brushing teeth',
      desc: 'Closing the faucet for just two minutes a day saves hundreds of liters monthly.',
      impactHint: '360 L water / mo',
    },
    ru: {
      title: 'Закрывать кран во время чистки зубов',
      desc: 'Всего 2 минуты закрытого крана в день экономят сотни литров воды в месяц.',
      impactHint: '360 л воды / мес',
    },
  },
  {
    id: 'walk-transit',
    category: 'mobility',
    plastic: 0,
    water: 0,
    co2: 14,
    energy: 0,
    uz: {
      title: 'Qisqa masofalarga piyoda yoki avtobusda borish',
      desc: "Haftasiga kamida 3 marta mashina o'rniga piyoda, velosiped yoki jamoat transportini tanlash.",
      impactHint: '14 kg CO₂ / oy',
    },
    en: {
      title: 'Walk, cycle, or ride transit for short trips',
      desc: 'Swap at least three short car rides a week for walking, cycling, tram, or bus.',
      impactHint: '14 kg CO₂ / mo',
    },
    ru: {
      title: 'Ходить пешком или ездить на автобусе на короткие дистанции',
      desc: 'Замените хотя бы 3 короткие поездки на машине в неделю прогулкой, велосипедом или транспортом.',
      impactHint: '14 кг CO₂ / мес',
    },
  },
  {
    id: 'unplug-lights',
    category: 'energy',
    plastic: 0,
    water: 0,
    co2: 5.5,
    energy: 18,
    uz: {
      title: "Chiroq va zaryadlovchilarni o'chirib qo'yish",
      desc: "Xonadan chiqqanda yorug'likni o'chirish va foydalanilmayotgan qurilmalarni tarmoqdan uzish.",
      impactHint: '18 kWh · 5.5 kg CO₂ / oy',
    },
    en: {
      title: 'Turn off unused lights and chargers',
      desc: 'Switch off lights when leaving rooms and unplug idle standby electronics.',
      impactHint: '18 kWh · 5.5 kg CO₂ / mo',
    },
    ru: {
      title: 'Выключать свет и ненужные зарядки',
      desc: 'Гасите свет при выходе из комнаты и отключайте зарядные устройства из розетки.',
      impactHint: '18 кВт·ч · 5.5 кг CO₂ / мес',
    },
  },
  {
    id: 'sort-waste',
    category: 'plastic',
    plastic: 12,
    water: 0,
    co2: 2.2,
    energy: 4,
    uz: {
      title: "Qog'oz va plastik chiqindilarni alohida yig'ish",
      desc: "Uyda oddiy ikki bo'limli savat tashkil qilib, toza qayta ishlanadigan materiallarni ajratish.",
      impactHint: '12 dona · 2.2 kg CO₂ / oy',
    },
    en: {
      title: 'Sort paper and clean plastic at home',
      desc: 'Keep a separate bin for clean recyclables so useful material stays out of landfills.',
      impactHint: '12 items · 2.2 kg CO₂ / mo',
    },
    ru: {
      title: 'Собирать бумагу и пластик отдельно',
      desc: 'Организуйте дома отдельный контейнер для чистого вторсырья.',
      impactHint: '12 шт. · 2.2 кг CO₂ / мес',
    },
  },
  {
    id: 'care-plants',
    category: 'water',
    plastic: 0,
    water: 180,
    co2: 1.0,
    energy: 0,
    uz: {
      title: "Ko'chatlarni tongda yoki kechqurun sug'orish",
      desc: "Salqin vaqtda sug'orish bug'lanishni kamaytiradi va daraxtlarning yaxshi o'sishiga yordam beradi.",
      impactHint: '180 L suv / oy',
    },
    en: {
      title: 'Water plants early morning or evening',
      desc: 'Watering during cooler hours cuts evaporation and keeps young trees healthier.',
      impactHint: '180 L water / mo',
    },
    ru: {
      title: 'Поливать саженцы утром или вечером',
      desc: 'Полив в прохладное время снижает испарение и помогает деревьям лучше расти.',
      impactHint: '180 л воды / мес',
    },
  },
];

/* ===========================
   Core Data: 5-Question Quiz
   =========================== */
const QUIZ_QUESTIONS = [
  {
    uz: {
      question: "O'zbekistonda chuchuk suv zaxiralarining eng katta qismi qaysi sohaga sarflanadi?",
      options: [
        'Maishiy ichimlik suvi',
        "Qishloq xo'jaligi va sug'orish",
        'Avtomobil yuvish shoxobchalari',
        'Sanoat sovitish tizimlari',
      ],
      explanation:
        "O'zbekistonda chuchuk suvning qariyb 90 foizi qishloq xo'jaligi va sug'orishga ketadi. Shunga qaramay, uyda suvni tejash shahar tarmoqlariga tushadigan yukni kamaytiradi.",
    },
    en: {
      question: 'Which sector accounts for the largest share of freshwater use in Uzbekistan?',
      options: [
        'Household drinking water',
        'Agriculture and irrigation',
        'Car wash services',
        'Industrial cooling',
      ],
      explanation:
        'Roughly 90% of freshwater withdrawals in Uzbekistan support agriculture. Household conservation still reduces pumping energy and protects local reserves.',
    },
    ru: {
      question: 'На какую отрасль приходится наибольшая доля расхода пресной воды в Узбекистане?',
      options: [
        'Бытовая питьевая вода',
        'Сельское хозяйство и орошение',
        'Автомойки',
        'Промышленное охлаждение',
      ],
      explanation:
        'Около 90% пресной воды в Узбекистане расходуется на сельское хозяйство и полив. При этом экономия воды дома снижает нагрузку на городские сети.',
    },
    correctIndex: 1,
  },
  {
    uz: {
      question: 'Oddiy bir martalik plastik butilka tabiatda taxminan qancha vaqtda parchalanadi?',
      options: ['5–10 yil', '30–50 yil', '400 yildan ortiq', '1–2 yil'],
      explanation:
        "Plastik butilkalar 400 yildan ortiq saqlanib qoladi va vaqt o'tishi bilan tuproq hamda suvga aralashadigan mikroplastikka aylanadi.",
    },
    en: {
      question: 'Roughly how long does a single-use plastic bottle take to break down in nature?',
      options: ['5–10 years', '30–50 years', 'Over 400 years', '1–2 years'],
      explanation:
        'Plastic bottles persist for more than 400 years, gradually fragmenting into microplastics that contaminate soil and waterways.',
    },
    ru: {
      question: 'Сколько примерно времени разлагается обычная пластиковая бутылка в природе?',
      options: ['5–10 лет', '30–50 лет', 'Более 400 лет', '1–2 года'],
      explanation:
        'Пластиковые бутылки сохраняются в природе более 400 лет и постепенно превращаются в микропластик, загрязняющий почву и воду.',
    },
    correctIndex: 2,
  },
  {
    uz: {
      question: "Nima uchun kuzda to'kilgan barg-xazonlarni yoqmaslik kerak?",
      options: [
        "Chunki barglar yoqilganda zaharli tutun va PM2.5 zarralari chiqadi",
        'Chunki ular tez yonmaydi',
        "Chunki barglar yo'l harakatini yengillashtiradi",
        'Chunki tutun faqat tunda tarqaladi',
      ],
      explanation:
        "Barg va chiqindilarni yoqish havoni zararli tutun va mayda zarrachalar bilan to'ldiradi. Eng to'g'ri yo'l — barglardan kompost tayyorlab, tuproqni boyitishdir.",
    },
    en: {
      question: 'Why should fallen autumn leaves never be burned in neighborhoods?',
      options: [
        'Burning releases harmful smoke and fine PM2.5 particles',
        'Dry leaves refuse to catch fire',
        'Smoke helps cool the evening air',
        'Particles only travel far at night',
      ],
      explanation:
        'Open leaf-burning fills streets with irritating smoke and dangerous PM2.5 dust. Composting returns those nutrients back to garden soil safely.',
    },
    ru: {
      question: 'Почему нельзя сжигать опавшие осенние листья во дворах и на улицах?',
      options: [
        'При горении выделяется вредный дым и мелкие частицы PM2.5',
        'Сухие листья плохо горят',
        'Дым охлаждает вечерний воздух',
        'Частицы распространяются только ночью',
      ],
      explanation:
        'Сжигание листьев и мусора наполняет воздух токсичным дымом и частицами PM2.5. Лучшее решение — компостировать листья и обогащать почву.',
    },
    correctIndex: 0,
  },
  {
    uz: {
      question: "Daraxtga boy yashil xiyobonlar yozda ochiq asfalt ko'chadan qanchalik salqinroq bo'ladi?",
      options: ['Farqi sezilmaydi', 'Taxminan 2–4°C ga salqinroq', '15°C ga sovuqroq', "Issiqroq bo'ladi"],
      explanation:
        "Daraxtlar soyasi va barglardan namlik bug'lanishi tufayli yashil hududlarda harorat ochiq asfaltga nisbatan 2–4°C ga past bo'ladi.",
    },
    en: {
      question: 'How much cooler can a shaded tree-lined avenue feel compared to open asphalt in summer?',
      options: ['No noticeable difference', 'Around 2–4°C cooler', '15°C colder', 'Warmer than asphalt'],
      explanation:
        'Through shade and evapotranspiration, mature urban tree canopies lower summer ambient heat by roughly 2 to 4°C.',
    },
    ru: {
      question: 'Насколько прохладнее тенистая зелёная аллея по сравнению с открытым асфальтом летом?',
      options: ['Разницы почти нет', 'Примерно на 2–4°C прохладнее', 'На 15°C холоднее', 'Теплее асфальта'],
      explanation:
        'Благодаря тени и испарению влаги листьями температура на зелёных аллеях примерно на 2–4°C ниже, чем на открытом асфальте.',
    },
    correctIndex: 1,
  },
  {
    uz: {
      question: "Yozda ko'chat va gullarni sug'orish uchun eng samarali vaqt qaysi?",
      options: ['Soat 13:00–15:00 oralig‘ida', 'Erta tongda yoki quyosh botgandan keyin', 'Faqat haftaning oxirida', "Istalgan vaqtda bir xil"],
      explanation:
        "Jazirama tush paytida suvning katta qismi bug'lanib ketadi. Erta tongda yoki kechqurun sug'orish suvni tejaydi va ildizlarga to'liq yetib boradi.",
    },
    en: {
      question: 'When is the most water-efficient time to water young trees and gardens in summer?',
      options: ['Between 1:00 and 3:00 PM', 'Early morning or after sunset', 'Only on weekends', 'Midday or evening makes no difference'],
      explanation:
        'During peak afternoon heat much of the water evaporates before reaching roots. Cooler morning or evening hours make every liter count.',
    },
    ru: {
      question: 'Какое время лучше всего подходит для полива саженцев и цветов летом?',
      options: ['С 13:00 до 15:00', 'Рано утром или после заката', 'Только по выходным', 'Время суток не имеет значения'],
      explanation:
        'В дневной зной большая часть воды испаряется, не дойдя до корней. Утренний или вечерний полив экономит воду и питает растения.',
    },
    correctIndex: 1,
  },
];

/* ===========================
   Pledge Commitments & Seed
   =========================== */
const PLEDGE_CATEGORIES = [
  { id: 'water', color: '#1d6b7d', labelKey: 'chartCatWater' },
  { id: 'waste', color: '#1f4d3a', labelKey: 'chartCatPlastic' },
  { id: 'green', color: '#6b8e78', labelKey: 'chartCatGreen' },
  { id: 'transport', color: '#b4691e', labelKey: 'chartCatTransport' },
  { id: 'other', color: '#94a096', labelKey: 'chartCatOther' },
];

const PLEDGE_OPTIONS = [
  {
    id: 'no-bag',
    category: 'waste',
    uz: "Bozorga doimo matoli sumka bilan boraman",
    en: 'I will bring a reusable cloth bag to markets',
    ru: 'Всегда буду ходить на рынок с тканевой сумкой',
  },
  {
    id: 'save-water',
    category: 'water',
    uz: "Suvni tejayman va ariqlarni toza tutaman",
    en: 'I will conserve water and keep canals clean',
    ru: 'Буду беречь воду и следить за чистотой арыков',
  },
  {
    id: 'plant-care',
    category: 'green',
    uz: "Ekkan ko'chatlarimni yoz davomida parvarishlayman",
    en: 'I will care for newly planted saplings all summer',
    ru: 'Буду ухаживать за посаженными саженцами всё лето',
  },
  {
    id: 'walk-more',
    category: 'transport',
    uz: "Yaqin masofalarga piyoda yoki jamoat transportida boraman",
    en: 'I will walk or use public transit for short trips',
    ru: 'На короткие расстояния буду ходить пешком или ездить на транспорте',
  },
  {
    id: 'recycle',
    category: 'waste',
    uz: "Uyda qog'oz va plastik chiqindilarni alohida yig'aman",
    en: 'I will separate paper and plastic waste at home',
    ru: 'Дома буду собирать бумагу и пластик отдельно',
  },
];

const SEED_NOW = Date.now();
const INITIAL_PLEDGES = [
  {
    id: 'seed-1',
    name: 'Dilnoza R.',
    neighborhood: 'Universitet xiyoboni',
    commitmentId: 'no-bag',
    visibility: 'public',
    createdAt: SEED_NOW - 18 * 60 * 1000,
  },
  {
    id: 'seed-2',
    name: 'Sardor T.',
    neighborhood: 'Qorasuv',
    commitmentId: 'walk-more',
    visibility: 'public',
    createdAt: SEED_NOW - 2 * 60 * 60 * 1000,
  },
  {
    id: 'seed-3',
    name: 'Aziza M.',
    neighborhood: "Bog'ishamol",
    commitmentId: 'recycle',
    visibility: 'public',
    createdAt: SEED_NOW - 5 * 60 * 60 * 1000,
  },
  {
    id: 'seed-4',
    name: 'Bekzod K.',
    neighborhood: 'Sartepo',
    commitmentId: 'save-water',
    visibility: 'public',
    createdAt: SEED_NOW - 26 * 60 * 60 * 1000,
  },
  {
    id: 'seed-5',
    name: 'Laylo N.',
    neighborhood: 'Registon',
    commitmentId: 'plant-care',
    visibility: 'public',
    createdAt: SEED_NOW - 3 * 24 * 60 * 60 * 1000,
  },
];

/* ===========================
   App State
   =========================== */
function safeReadJSON(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function safeWriteJSON(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

const SUPPORTED_LANGS = ['uz', 'en', 'ru'];

const storedLang = (() => {
  try {
    const val = window.localStorage.getItem(STORAGE_KEYS.lang);
    return SUPPORTED_LANGS.includes(val) ? val : 'uz';
  } catch {
    return 'uz';
  }
})();

const storedMyIds = safeReadJSON(STORAGE_KEYS.myPledgeIds, []);
const storedChallenge = safeReadJSON(STORAGE_KEYS.challenge, []);
const myIdSet = new Set(Array.isArray(storedMyIds) ? storedMyIds : []);

function normalizeTimestamp(ts) {
  if (typeof ts === 'number' && !Number.isNaN(ts)) return ts;
  if (ts && typeof ts.toMillis === 'function') return ts.toMillis();
  if (ts && typeof ts.seconds === 'number') return ts.seconds * 1000;
  return Date.now();
}

function normalizePledgeRecord(raw, idFallback) {
  const id = raw && raw.id ? String(raw.id) : idFallback;
  const text =
    (raw && typeof raw.text === 'string' && raw.text.trim()) ||
    (raw && typeof raw.commitmentText === 'string' && raw.commitmentText.trim()) ||
    '';
  return {
    id,
    name: raw && raw.name ? String(raw.name) : '',
    neighborhood:
      id === 'seed-3'
        ? "Bog'ishamol"
        : raw && raw.neighborhood
          ? String(raw.neighborhood)
          : '',
    text,
    commitmentText: text,
    commitmentId: raw && raw.commitmentId ? raw.commitmentId : null,
    category: raw && raw.category ? String(raw.category) : null,
    visibility: raw && raw.visibility === 'private' ? 'private' : 'public',
    createdAt: normalizeTimestamp(raw && raw.createdAt),
  };
}

// Load dedicated local lists for the current user's private & own public pledges
let loadedPrivatePledges = safeReadJSON(STORAGE_KEYS.myPrivatePledges, null);
let loadedMyPublicPledges = safeReadJSON(STORAGE_KEYS.myPublicPledges, null);

// Migrate any legacy user-created pledges from the old localStorage key once
if (!Array.isArray(loadedPrivatePledges) || !Array.isArray(loadedMyPublicPledges)) {
  const legacyAll = safeReadJSON(STORAGE_KEYS.pledges, []);
  const legacyArr = Array.isArray(legacyAll) ? legacyAll : [];
  if (!Array.isArray(loadedPrivatePledges)) {
    loadedPrivatePledges = legacyArr
      .filter((entry) => entry && entry.visibility === 'private' && myIdSet.has(entry.id))
      .map((entry, idx) => normalizePledgeRecord(entry, `priv-legacy-${idx}`));
    safeWriteJSON(STORAGE_KEYS.myPrivatePledges, loadedPrivatePledges);
  }
  if (!Array.isArray(loadedMyPublicPledges)) {
    loadedMyPublicPledges = legacyArr
      .filter((entry) => entry && entry.visibility !== 'private' && myIdSet.has(entry.id))
      .map((entry, idx) => normalizePledgeRecord(entry, `pub-legacy-${idx}`));
    safeWriteJSON(STORAGE_KEYS.myPublicPledges, loadedMyPublicPledges);
  }
}

const state = {
  lang: storedLang,
  issueFilter: 'all',
  habitFilter: 'all',
  selectedHabits: new Set(safeReadJSON(STORAGE_KEYS.habits, ['cloth-bag', 'tap-off'])),
  mapFilter: 'all',
  activeMapSpotId: null,
  flippedMyths: new Set(),
  challengeDone: new Set(Array.isArray(storedChallenge) ? storedChallenge : []),
  quizIndex: 0,
  quizScore: 0,
  quizAnsweredIndex: null,
  quizCompleted: false,
  selectedPledgeCategory: null,
  myPrivatePledges: loadedPrivatePledges.map((entry, idx) =>
    normalizePledgeRecord({ ...entry, visibility: 'private' }, `priv-${idx}`)
  ),
  myPublicPledges: loadedMyPublicPledges.map((entry, idx) =>
    normalizePledgeRecord({ ...entry, visibility: 'public' }, `pub-${idx}`)
  ),
  livePublicFeed: [],
  allPublicPledges: [],
  firestoreStatus: 'loading', // 'loading' | 'live' | 'offline'
  hasAllPublicSnapshot: false,
  myPledgeIds: myIdSet,
};

function t(key) {
  return I18N[state.lang][key] || I18N.uz[key] || key;
}

/* ===========================
   DOM Helpers (Zero innerHTML XSS)
   =========================== */
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

/* ===========================
   Static Text Translation
   =========================== */
function applyTranslations() {
  const dict = I18N[state.lang];
  document.documentElement.lang = dict.htmlLang;
  document.title = dict.pageTitle;

  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc && dict.metaDescription) metaDesc.setAttribute('content', dict.metaDescription);
  const ogTitle = document.querySelector('meta[property="og:title"]');
  if (ogTitle) ogTitle.setAttribute('content', dict.pageTitle);
  const ogDesc = document.querySelector('meta[property="og:description"]');
  if (ogDesc && dict.metaDescription) ogDesc.setAttribute('content', dict.metaDescription);

  const heroImg = document.querySelector('.hero-img');
  if (heroImg && dict.heroImgAlt) heroImg.setAttribute('alt', dict.heroImgAlt);

  document.querySelectorAll('[data-i18n]').forEach((node) => {
    const key = node.getAttribute('data-i18n');
    if (key && dict[key]) {
      node.textContent = dict[key];
    }
  });

  const langSwitcher = document.getElementById('lang-switcher');
  if (langSwitcher) {
    langSwitcher.setAttribute('aria-label', dict.langSwitcherAria);
    langSwitcher.querySelectorAll('.lang-option').forEach((btn) => {
      const isCurrent = btn.getAttribute('data-lang') === state.lang;
      btn.classList.toggle('is-active', isCurrent);
      btn.setAttribute('aria-pressed', isCurrent ? 'true' : 'false');
    });
  }

  const menuBtn = document.getElementById('menu-toggle');
  if (menuBtn) {
    const expanded = menuBtn.getAttribute('aria-expanded') === 'true';
    menuBtn.setAttribute('aria-label', expanded ? dict.menuCloseAria : dict.menuOpenAria);
  }

  const ariaBindings = [
    ['eco-map', dict.mapAria],
    ['map-spots-list', dict.mapListAria],
    ['pledge-suggestions', dict.pledgeChipsAria],
    ['share-qr', dict.qrBoxAria],
    ['pledges-doughnut-chart', dict.chartPledgesAria],
    ['habits-bar-chart', dict.chartHabitsAria],
    ['modal-close', dict.closeBtn],
  ];
  ariaBindings.forEach(([id, label]) => {
    const target = document.getElementById(id);
    if (target && label) target.setAttribute('aria-label', label);
  });

  const nameInput = document.getElementById('pledge-name');
  if (nameInput) nameInput.placeholder = dict.placeholderName;

  const neighborhoodInput = document.getElementById('pledge-neighborhood');
  if (neighborhoodInput) neighborhoodInput.placeholder = dict.placeholderNeighborhood;

  const commitmentInput = document.getElementById('pledge-action');
  if (commitmentInput) {
    commitmentInput.placeholder = dict.placeholderCommitment;
    // If textarea exactly matches a preset suggestion in any language, switch it smoothly
    const currentVal = commitmentInput.value.trim();
    const matchedPreset = PLEDGE_OPTIONS.find((opt) =>
      SUPPORTED_LANGS.some((code) => opt[code] === currentVal)
    );
    if (matchedPreset) {
      commitmentInput.value = matchedPreset[state.lang];
    }
  }

  renderPledgeSuggestions();
  renderPledgeCategorySelector();
  updateVisibilityHint();
  renderIssueFilters();
  renderIssuesGrid();
  renderHabitFilters();
  renderHabitsList();
  updateImpactSummary();
  renderMapFilters();
  renderMapMarkersAndList();
  updateCalculator();
  renderMythCards();
  renderChallenge();
  renderCharts();
  renderQuiz();
  renderPledges();
  updateShareLinks();
}

/* ===========================
   Section 1: Issues & Modal
   =========================== */
function renderIssueFilters() {
  const container = document.getElementById('issue-filters');
  if (!container) return;
  container.replaceChildren();

  const filters = [
    { id: 'all', label: t('filterAll') },
    { id: 'water', label: t('catWater') },
    { id: 'plastic', label: t('catPlastic') },
    { id: 'air', label: t('catAir') },
    { id: 'green', label: t('catGreen') },
  ];

  filters.forEach((filter) => {
    const btn = el(
      'button',
      `filter-btn${state.issueFilter === filter.id ? ' is-active' : ''}`,
      filter.label
    );
    btn.type = 'button';
    btn.setAttribute('role', 'tab');
    btn.setAttribute('aria-selected', state.issueFilter === filter.id ? 'true' : 'false');
    btn.addEventListener('click', () => {
      state.issueFilter = filter.id;
      renderIssueFilters();
      renderIssuesGrid();
    });
    container.appendChild(btn);
  });
}

function renderIssuesGrid() {
  const grid = document.getElementById('issues-grid');
  if (!grid) return;
  grid.replaceChildren();

  const items =
    state.issueFilter === 'all'
      ? ISSUES
      : ISSUES.filter((issue) => issue.category === state.issueFilter);

  items.forEach((issue) => {
    const copy = issue[state.lang];
    const card = el('article', 'issue-card');

    const media = el('div', 'issue-card-media');
    const fallback = el('div', 'media-fallback');
    fallback.setAttribute('aria-hidden', 'true');
    fallback.appendChild(el('span', '', copy.title));

    const img = el('img', 'issue-card-img');
    img.src = issue.image;
    img.alt = copy.alt;
    img.loading = 'lazy';
    img.setAttribute('referrerpolicy', 'no-referrer');
    img.addEventListener('error', () => {
      img.style.display = 'none';
    });

    media.append(fallback, img);

    const body = el('div', 'issue-card-body');
    body.appendChild(el('p', 'issue-meta', copy.meta));
    body.appendChild(el('h3', 'issue-card-title', copy.title));
    body.appendChild(el('p', 'issue-card-desc', copy.shortDesc));

    const statRow = el('div', 'issue-card-stat');
    statRow.appendChild(el('span', 'issue-stat-label', copy.statLabel));
    statRow.appendChild(el('span', 'issue-stat-val', copy.statValue));
    body.appendChild(statRow);

    const footer = el('div', 'issue-card-footer');
    footer.appendChild(el('span', 'issue-tip-preview', copy.tipPreview));

    const openBtn = el('button', 'issue-open-btn', t('readMoreBtn'));
    openBtn.type = 'button';
    openBtn.addEventListener('click', () => openIssueModal(issue));
    footer.appendChild(openBtn);

    body.appendChild(footer);
    card.append(media, body);
    grid.appendChild(card);
  });
}

function openIssueModal(issue) {
  const modal = document.getElementById('issue-modal');
  if (!modal) return;
  const copy = issue[state.lang];

  const img = document.getElementById('modal-image');
  img.src = issue.image;
  img.alt = copy.alt;
  img.style.display = 'block';
  img.onerror = () => {
    img.style.display = 'none';
  };

  document.getElementById('modal-eyebrow').textContent = copy.meta;
  document.getElementById('modal-title').textContent = copy.title;
  document.getElementById('modal-summary').textContent = copy.fullSummary;
  document.getElementById('modal-stat-value').textContent = copy.statValue;
  document.getElementById('modal-stat-caption').textContent = copy.statCaption;

  const tipsList = document.getElementById('modal-tips-list');
  tipsList.replaceChildren();
  copy.tips.forEach((tip) => {
    tipsList.appendChild(el('li', '', tip));
  });

  if (typeof modal.showModal === 'function') {
    modal.showModal();
  } else {
    modal.setAttribute('open', '');
  }
}

function closeIssueModal() {
  const modal = document.getElementById('issue-modal');
  if (!modal) return;
  if (typeof modal.close === 'function') {
    modal.close();
  } else {
    modal.removeAttribute('open');
  }
}

/* ===========================
   Section 2: Daily Eco-Habits
   =========================== */
function renderHabitFilters() {
  const container = document.getElementById('habit-filters');
  if (!container) return;
  container.replaceChildren();

  const filters = [
    { id: 'all', label: t('filterAll') },
    { id: 'water', label: t('catWater') },
    { id: 'plastic', label: t('catPlastic') },
    { id: 'energy', label: t('catEnergy') },
    { id: 'mobility', label: t('catMobility') },
  ];

  filters.forEach((filter) => {
    const btn = el(
      'button',
      `filter-btn${state.habitFilter === filter.id ? ' is-active' : ''}`,
      filter.label
    );
    btn.type = 'button';
    btn.setAttribute('role', 'tab');
    btn.setAttribute('aria-selected', state.habitFilter === filter.id ? 'true' : 'false');
    btn.addEventListener('click', () => {
      state.habitFilter = filter.id;
      renderHabitFilters();
      renderHabitsList();
    });
    container.appendChild(btn);
  });
}

function renderHabitsList() {
  const list = document.getElementById('habits-list');
  if (!list) return;
  list.replaceChildren();

  const visible =
    state.habitFilter === 'all'
      ? HABITS
      : HABITS.filter((h) => h.category === state.habitFilter);

  visible.forEach((habit) => {
    const copy = habit[state.lang];
    const checked = state.selectedHabits.has(habit.id);
    const label = el('label', `habit-item${checked ? ' is-checked' : ''}`);

    const checkbox = el('input', 'habit-checkbox');
    checkbox.type = 'checkbox';
    checkbox.checked = checked;
    checkbox.addEventListener('change', () => {
      if (checkbox.checked) {
        state.selectedHabits.add(habit.id);
      } else {
        state.selectedHabits.delete(habit.id);
      }
      label.classList.toggle('is-checked', checkbox.checked);
      safeWriteJSON(STORAGE_KEYS.habits, Array.from(state.selectedHabits));
      updateImpactSummary();
    });

    const content = el('span', 'habit-content');
    content.appendChild(el('span', 'habit-title', copy.title));
    content.appendChild(el('span', 'habit-desc', copy.desc));
    content.appendChild(el('span', 'habit-meta', copy.impactHint));

    label.append(checkbox, content);
    list.appendChild(label);
  });
}

function updateImpactSummary() {
  let plastic = 0;
  let water = 0;
  let co2 = 0;
  let energy = 0;

  HABITS.forEach((habit) => {
    if (state.selectedHabits.has(habit.id)) {
      plastic += habit.plastic;
      water += habit.water;
      co2 += habit.co2;
      energy += habit.energy;
    }
  });

  const count = state.selectedHabits.size;
  const total = HABITS.length;
  const pct = Math.round((count / total) * 100);

  document.getElementById('habit-selection-summary').textContent = `${count} / ${total} ${t('selectedLabel')}`;
  document.getElementById('impact-percent').textContent = `${pct}%`;
  document.getElementById('impact-progress-fill').style.width = `${pct}%`;

  document.getElementById('impact-plastic').textContent = `${plastic}`;
  document.getElementById('impact-water').textContent = `${water.toLocaleString()} ${t('unitWater')}`;
  document.getElementById('impact-co2').textContent = `${co2.toFixed(1)} ${t('unitKg')}`;
  document.getElementById('impact-energy').textContent = `${energy} ${t('unitKwh')}`;

  const msgEl = document.getElementById('impact-message');
  if (count === 0) {
    msgEl.textContent = t('impactEmptyMsg');
  } else if (count === total) {
    msgEl.textContent = t('impactFullMsg');
  } else {
    msgEl.textContent = t('impactActiveMsg');
  }
}

/* ===========================
   Section 3A: Interactive Quiz
   =========================== */
function renderQuiz() {
  const body = document.getElementById('quiz-body');
  const counter = document.getElementById('quiz-counter');
  const fill = document.getElementById('quiz-progress-fill');
  if (!body || !counter || !fill) return;

  body.replaceChildren();
  const total = QUIZ_QUESTIONS.length;

  if (state.quizCompleted) {
    counter.textContent = `${total} / ${total}`;
    fill.style.width = '100%';

    const result = el('div', 'quiz-result');
    result.appendChild(
      el('p', 'quiz-result-score tabular', `${state.quizScore} / ${total}`)
    );

    let titleKey = 'quizScoreTitleLow';
    let descKey = 'quizScoreDescLow';
    if (state.quizScore >= 4) {
      titleKey = 'quizScoreTitleHigh';
      descKey = 'quizScoreDescHigh';
    } else if (state.quizScore >= 3) {
      titleKey = 'quizScoreTitleMid';
      descKey = 'quizScoreDescMid';
    }

    result.appendChild(el('h4', 'quiz-result-title', t(titleKey)));
    result.appendChild(el('p', 'quiz-result-copy', t(descKey)));

    const retryBtn = el('button', 'btn btn-primary', t('quizRetryBtn'));
    retryBtn.type = 'button';
    retryBtn.addEventListener('click', () => {
      state.quizIndex = 0;
      state.quizScore = 0;
      state.quizAnsweredIndex = null;
      state.quizCompleted = false;
      renderQuiz();
    });
    result.appendChild(retryBtn);
    body.appendChild(result);
    return;
  }

  const current = QUIZ_QUESTIONS[state.quizIndex];
  const copy = current[state.lang];
  const isAnswered = state.quizAnsweredIndex !== null;

  counter.textContent = `${state.quizIndex + 1} / ${total}`;
  fill.style.width = `${Math.round(((state.quizIndex + 1) / total) * 100)}%`;

  body.appendChild(el('h4', 'quiz-question-text', copy.question));

  const optionsWrap = el('div', 'quiz-options');
  const letters = ['A', 'B', 'C', 'D'];

  copy.options.forEach((optText, idx) => {
    const btn = el('button', 'quiz-option-btn');
    btn.type = 'button';
    btn.disabled = isAnswered;

    btn.appendChild(el('span', 'quiz-option-index', letters[idx]));
    btn.appendChild(el('span', '', optText));

    if (isAnswered) {
      if (idx === current.correctIndex) {
        btn.classList.add('is-correct');
        btn.appendChild(el('span', 'quiz-option-status', `✓ ${t('quizCorrectTag')}`));
      } else if (idx === state.quizAnsweredIndex) {
        btn.classList.add('is-wrong');
        btn.appendChild(el('span', 'quiz-option-status', `× ${t('quizWrongTag')}`));
      }
    }

    btn.addEventListener('click', () => {
      if (state.quizAnsweredIndex !== null) return;
      state.quizAnsweredIndex = idx;
      if (idx === current.correctIndex) {
        state.quizScore += 1;
      }
      renderQuiz();
    });

    optionsWrap.appendChild(btn);
  });

  body.appendChild(optionsWrap);

  if (isAnswered) {
    const isRight = state.quizAnsweredIndex === current.correctIndex;
    const exp = el('div', `quiz-explanation${isRight ? '' : ' is-wrong'}`);
    exp.appendChild(
      el(
        'span',
        'quiz-explanation-label',
        isRight ? t('quizCorrectTag') : t('quizWrongTag')
      )
    );
    exp.appendChild(document.createTextNode(copy.explanation));
    body.appendChild(exp);

    const actions = el('div', 'quiz-actions');
    const isLast = state.quizIndex === total - 1;
    const nextBtn = el(
      'button',
      'btn btn-primary',
      isLast ? t('quizFinishBtn') : t('quizNextBtn')
    );
    nextBtn.type = 'button';
    nextBtn.addEventListener('click', () => {
      if (isLast) {
        state.quizCompleted = true;
      } else {
        state.quizIndex += 1;
        state.quizAnsweredIndex = null;
      }
      renderQuiz();
    });
    actions.appendChild(nextBtn);
    body.appendChild(actions);
  }
}

/* ===========================
   Section 3B: Eco-Pledge Wall
   =========================== */
function getPledgeCategoryMeta(catId) {
  const normalized = catId === 'plastic' ? 'waste' : catId;
  return (
    PLEDGE_CATEGORIES.find((cat) => cat.id === normalized) ||
    PLEDGE_CATEGORIES[PLEDGE_CATEGORIES.length - 1]
  );
}

function renderPledgeCategorySelector() {
  const container = document.getElementById('pledge-category-group');
  const errCat = document.getElementById('error-category');
  if (!container) return;

  container.setAttribute('aria-label', t('labelCategory'));
  container.replaceChildren();

  PLEDGE_CATEGORIES.forEach((cat) => {
    const isSelected = state.selectedPledgeCategory === cat.id;
    const btn = el(
      'button',
      `pledge-cat-pill cat-${cat.id}${isSelected ? ' is-selected' : ''}`
    );
    btn.type = 'button';
    btn.dataset.category = cat.id;
    btn.setAttribute('role', 'radio');
    btn.setAttribute('aria-checked', isSelected ? 'true' : 'false');

    const dot = el('span', 'pledge-cat-dot');
    dot.style.backgroundColor = cat.color;
    dot.setAttribute('aria-hidden', 'true');
    btn.append(dot, el('span', '', t(cat.labelKey)));

    btn.addEventListener('click', () => {
      state.selectedPledgeCategory = cat.id;
      if (errCat) errCat.textContent = '';
      renderPledgeCategorySelector();
    });
    container.appendChild(btn);
  });
}

function renderPledgeSuggestions() {
  const container = document.getElementById('pledge-suggestions');
  const textarea = document.getElementById('pledge-action');
  const errCommit = document.getElementById('error-commitment');
  const errCat = document.getElementById('error-category');
  if (!container || !textarea) return;

  const currentText = textarea.value.trim();
  container.replaceChildren();

  PLEDGE_OPTIONS.forEach((opt) => {
    const label = opt[state.lang];
    const chip = el(
      'button',
      `pledge-chip${currentText === label ? ' is-selected' : ''}`,
      label
    );
    chip.type = 'button';
    chip.setAttribute('aria-pressed', currentText === label ? 'true' : 'false');
    chip.addEventListener('click', () => {
      textarea.value = label;
      if (errCommit) errCommit.textContent = '';
      if (opt.category) {
        state.selectedPledgeCategory = opt.category;
        if (errCat) errCat.textContent = '';
        renderPledgeCategorySelector();
      }
      syncSuggestionChipStates();
      textarea.focus();
    });
    container.appendChild(chip);
  });
}

function syncSuggestionChipStates() {
  const container = document.getElementById('pledge-suggestions');
  const textarea = document.getElementById('pledge-action');
  if (!container || !textarea) return;

  const currentText = textarea.value.trim();
  container.querySelectorAll('.pledge-chip').forEach((chip) => {
    const isMatch = chip.textContent === currentText;
    chip.classList.toggle('is-selected', isMatch);
    chip.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
  });
}

function getSelectedVisibility() {
  const checked = document.querySelector('input[name="visibility"]:checked');
  return checked && checked.value === 'private' ? 'private' : 'public';
}

function updateVisibilityHint() {
  const hint = document.getElementById('visibility-hint');
  if (!hint) return;
  hint.textContent =
    getSelectedVisibility() === 'private' ? t('visPrivateHint') : t('visPublicHint');
}

function createLockIcon() {
  const svgNS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('width', '11');
  svg.setAttribute('height', '11');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2.2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');

  const rect = document.createElementNS(svgNS, 'rect');
  rect.setAttribute('x', '3');
  rect.setAttribute('y', '11');
  rect.setAttribute('width', '18');
  rect.setAttribute('height', '11');
  rect.setAttribute('rx', '2');
  rect.setAttribute('ry', '2');

  const path = document.createElementNS(svgNS, 'path');
  path.setAttribute('d', 'M7 11V7a5 5 0 0 1 10 0v4');

  svg.append(rect, path);
  return svg;
}

function formatRelativeTime(timestamp) {
  const millis = normalizeTimestamp(timestamp);
  const diffSec = Math.max(0, Math.floor((Date.now() - millis) / 1000));
  if (diffSec < 60) return t('timeJustNow');

  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} ${t('timeMinutesAgo')}`;

  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours} ${t('timeHoursAgo')}`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return t('timeYesterday');
  return `${diffDays} ${t('timeDaysAgo')}`;
}

function getCommitmentDisplayText(entry) {
  if (entry.text && entry.text.trim()) {
    return entry.text.trim();
  }
  if (entry.commitmentText && entry.commitmentText.trim()) {
    return entry.commitmentText.trim();
  }
  const match = PLEDGE_OPTIONS.find((o) => o.id === entry.commitmentId);
  if (match) return match[state.lang];
  return PLEDGE_OPTIONS[0][state.lang];
}

function isUserPledge(entry) {
  return state.myPledgeIds.has(entry.id);
}

function getAllPublicCombined() {
  const map = new Map();
  if (state.hasAllPublicSnapshot) {
    state.allPublicPledges.forEach((entry) => map.set(entry.id, entry));
  } else {
    state.livePublicFeed.forEach((entry) => map.set(entry.id, entry));
  }
  state.myPublicPledges.forEach((entry) => {
    if (!map.has(entry.id)) {
      map.set(entry.id, entry);
    }
  });
  return Array.from(map.values());
}

function getMyPinnedPledges() {
  const map = new Map();
  // Prefer freshest Firestore timestamps when a user's own public pledge is in live snapshots
  const liveById = new Map();
  state.livePublicFeed.forEach((entry) => liveById.set(entry.id, entry));
  state.allPublicPledges.forEach((entry) => liveById.set(entry.id, entry));

  state.myPrivatePledges.forEach((entry) => map.set(entry.id, entry));
  state.myPublicPledges.forEach((entry) => {
    const liveVersion = liveById.get(entry.id);
    map.set(entry.id, liveVersion ? { ...entry, ...liveVersion, id: entry.id } : entry);
  });

  // Also capture any Firestore public doc matching stored user IDs
  liveById.forEach((entry, id) => {
    if (state.myPledgeIds.has(id) && !map.has(id)) {
      map.set(id, entry);
    }
  });

  return Array.from(map.values()).sort(
    (a, b) => normalizeTimestamp(b.createdAt) - normalizeTimestamp(a.createdAt)
  );
}

function createPledgeListItem(entry, isMine) {
  const li = el('li', `pledge-list-item${isMine ? ' is-mine' : ''}`);
  const top = el('div', 'pledge-item-top');

  const authorBlock = el('div', 'pledge-author-block');
  authorBlock.appendChild(el('span', 'pledge-author', entry.name));
  authorBlock.appendChild(
    el(
      'span',
      'pledge-meta-row',
      `${entry.neighborhood} · ${formatRelativeTime(entry.createdAt)}`
    )
  );
  top.appendChild(authorBlock);

  if (isMine) {
    const badges = el('div', 'pledge-badges');
    badges.appendChild(el('span', 'pledge-badge pledge-badge-me', t('badgeMe')));
    if (entry.visibility === 'private') {
      const privBadge = el('span', 'pledge-badge pledge-badge-private');
      privBadge.appendChild(createLockIcon());
      privBadge.appendChild(el('span', '', t('badgePrivate')));
      badges.appendChild(privBadge);
    }
    top.appendChild(badges);
  }

  li.appendChild(top);
  li.appendChild(el('p', 'pledge-text', getCommitmentDisplayText(entry)));

  const catKey = classifyPledgeCategory(entry);
  const catMeta = getPledgeCategoryMeta(catKey);
  const catBadge = el('span', `pledge-card-cat cat-${catMeta.id}`);
  const catDot = el('span', 'pledge-cat-dot');
  catDot.style.backgroundColor = catMeta.color;
  catDot.setAttribute('aria-hidden', 'true');
  catBadge.append(catDot, el('span', '', t(catMeta.labelKey)));
  li.appendChild(catBadge);

  return li;
}

function updateLiveIndicator() {
  const noteEl = document.getElementById('pledge-live-note');
  if (!noteEl) return;
  noteEl.textContent = t('storageNote');
  noteEl.classList.toggle('is-live', state.firestoreStatus === 'live');
}

function renderPledges() {
  const countEl = document.getElementById('pledge-count');
  const heroCountEl = document.getElementById('hero-pledge-count');
  const listEl = document.getElementById('pledge-list');
  if (!listEl) return;

  updateLiveIndicator();

  // Current user's own pledges (both private from localStorage and own public) pinned at top
  const myPledges = getMyPinnedPledges();

  // Live public pledges from Firestore, strictly excluding the user's own pinned IDs
  const otherPublicPledges = [...state.livePublicFeed]
    .filter((entry) => entry.visibility !== 'private' && !isUserPledge(entry))
    .sort((a, b) => normalizeTimestamp(b.createdAt) - normalizeTimestamp(a.createdAt))
    .slice(0, 5);

  // Total live count: all public pledges in Firestore + this user's private pledges
  const totalPublic = getAllPublicCombined().length;
  const visibleTotal = totalPublic + state.myPrivatePledges.length;

  if (countEl) countEl.textContent = String(visibleTotal);
  if (heroCountEl) heroCountEl.textContent = String(visibleTotal);

  listEl.replaceChildren();

  myPledges.forEach((entry) => {
    listEl.appendChild(createPledgeListItem(entry, true));
  });

  if (myPledges.length > 0 && otherPublicPledges.length > 0) {
    listEl.appendChild(el('li', 'pledge-feed-divider', t('publicFeedDivider')));
  }

  if (otherPublicPledges.length > 0) {
    otherPublicPledges.forEach((entry) => {
      listEl.appendChild(createPledgeListItem(entry, false));
    });
  } else if (state.firestoreStatus === 'loading') {
    listEl.appendChild(el('li', 'pledge-feed-status', t('pledgeLoading')));
  } else if (state.firestoreStatus === 'offline') {
    listEl.appendChild(el('li', 'pledge-feed-status', t('pledgeOfflineMsg')));
  } else if (myPledges.length === 0) {
    listEl.appendChild(el('li', 'pledge-feed-status', t('pledgeEmptyPublic')));
  }

  // Keep doughnut chart synced live with Firestore data + own private pledges
  renderPledgesDoughnutChart();
}

function subscribeToFirestorePledges() {
  if (!firestoreDb) {
    state.firestoreStatus = 'offline';
    renderPledges();
    return;
  }

  if (unsubscribePublicFeed) unsubscribePublicFeed();
  if (unsubscribeAllPublic) unsubscribeAllPublic();

  const attachFallbackFeed = () => {
    unsubscribePublicFeed = firestoreDb
      .collection('pledges')
      .orderBy('createdAt', 'desc')
      .limit(25)
      .onSnapshot(
        (snapshot) => {
          const items = [];
          snapshot.forEach((doc) => {
            const data = doc.data();
            if (data && data.visibility === 'public') {
              items.push(normalizePledgeRecord({ id: doc.id, ...data }, doc.id));
            }
          });
          state.livePublicFeed = items.slice(0, 5);
          state.firestoreStatus = 'live';
          renderPledges();
        },
        () => {
          state.firestoreStatus = 'offline';
          renderPledges();
        }
      );
  };

  // Primary real-time listener for latest 5 public pledges
  unsubscribePublicFeed = firestoreDb
    .collection('pledges')
    .where('visibility', '==', 'public')
    .orderBy('createdAt', 'desc')
    .limit(5)
    .onSnapshot(
      (snapshot) => {
        const items = [];
        snapshot.forEach((doc) => {
          items.push(normalizePledgeRecord({ id: doc.id, ...doc.data() }, doc.id));
        });
        state.livePublicFeed = items;
        state.firestoreStatus = 'live';
        renderPledges();
      },
      (err) => {
        if (err && err.code === 'failed-precondition') {
          // Composite index not yet created; gracefully listen ordered by createdAt and filter client-side
          attachFallbackFeed();
          return;
        }
        state.firestoreStatus = 'offline';
        renderPledges();
      }
    );

  // Lightweight live listener across all public pledges for accurate total counter & doughnut chart
  unsubscribeAllPublic = firestoreDb
    .collection('pledges')
    .where('visibility', '==', 'public')
    .onSnapshot(
      (snapshot) => {
        const items = [];
        snapshot.forEach((doc) => {
          items.push(normalizePledgeRecord({ id: doc.id, ...doc.data() }, doc.id));
        });
        state.allPublicPledges = items;
        state.hasAllPublicSnapshot = true;
        if (state.firestoreStatus !== 'live') {
          state.firestoreStatus = 'live';
        }
        renderPledges();
      },
      () => {
        // Keep current feed snapshot counts if query fails
        renderPledges();
      }
    );
}

async function handlePledgeSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const submitBtn = form ? form.querySelector('button[type="submit"]') : null;
  const nameInput = document.getElementById('pledge-name');
  const hoodInput = document.getElementById('pledge-neighborhood');
  const commitmentInput = document.getElementById('pledge-action');
  const errorName = document.getElementById('error-name');
  const errorHood = document.getElementById('error-neighborhood');
  const errorCommit = document.getElementById('error-commitment');
  const errorCategory = document.getElementById('error-category');
  const feedback = document.getElementById('pledge-feedback');

  const name = nameInput.value.trim();
  const neighborhood = hoodInput.value.trim();
  const commitmentText = commitmentInput.value.trim();
  const visibility = getSelectedVisibility();
  const selectedCategory = state.selectedPledgeCategory;

  errorName.textContent = '';
  errorHood.textContent = '';
  errorCommit.textContent = '';
  if (errorCategory) errorCategory.textContent = '';
  feedback.textContent = '';

  const validCategoryIds = PLEDGE_CATEGORIES.map((c) => c.id);
  let hasError = false;
  if (name.length < 2) {
    errorName.textContent = t('errNameRequired');
    hasError = true;
  }
  if (neighborhood.length < 2) {
    errorHood.textContent = t('errNeighborhoodRequired');
    hasError = true;
  }
  if (commitmentText.length < 5) {
    errorCommit.textContent = t('errCommitmentRequired');
    hasError = true;
  }
  if (!selectedCategory || !validCategoryIds.includes(selectedCategory)) {
    if (errorCategory) errorCategory.textContent = t('errCategoryRequired');
    hasError = true;
  }
  if (hasError) {
    if (name.length < 2) nameInput.focus();
    else if (neighborhood.length < 2) hoodInput.focus();
    else if (commitmentText.length < 5) commitmentInput.focus();
    else {
      const firstPill = document.querySelector('#pledge-category-group .pledge-cat-pill');
      if (firstPill) firstPill.focus();
    }
    return;
  }

  const matchedPreset = PLEDGE_OPTIONS.find((opt) =>
    SUPPORTED_LANGS.some((code) => opt[code] === commitmentText)
  );
  const safeName = name.slice(0, 48);
  const safeNeighborhood = neighborhood.slice(0, 60);
  const safeText = commitmentText.slice(0, 180);
  const category = selectedCategory;

  // PRIVATE pledge: strictly localStorage only — NEVER send to Firestore
  if (visibility === 'private') {
    const newId = `private-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const privatePledge = normalizePledgeRecord(
      {
        id: newId,
        name: safeName,
        neighborhood: safeNeighborhood,
        text: safeText,
        commitmentId: matchedPreset ? matchedPreset.id : null,
        category,
        visibility: 'private',
        createdAt: Date.now(),
      },
      newId
    );

    state.myPrivatePledges = [privatePledge, ...state.myPrivatePledges];
    state.myPledgeIds.add(newId);

    safeWriteJSON(STORAGE_KEYS.myPrivatePledges, state.myPrivatePledges);
    safeWriteJSON(STORAGE_KEYS.myPledgeIds, Array.from(state.myPledgeIds));
    renderPledges();

    nameInput.value = '';
    hoodInput.value = '';
    commitmentInput.value = '';
    state.selectedPledgeCategory = null;
    renderPledgeCategorySelector();
    syncSuggestionChipStates();
    feedback.textContent = t('pledgeSavedPrivate');
    return;
  }

  // PUBLIC pledge: save to Cloud Firestore and keep returned doc ID locally
  if (!firestoreDb) {
    feedback.textContent = t('pledgeSaveError');
    return;
  }

  const origLabel = submitBtn ? submitBtn.textContent : '';
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = t('pledgeSubmitting');
  }

  try {
    const docRef = await firestoreDb.collection('pledges').add({
      name: safeName,
      neighborhood: safeNeighborhood,
      text: safeText,
      category,
      visibility: 'public',
      createdAt: window.firebase.firestore.FieldValue.serverTimestamp(),
    });

    const localCopy = normalizePledgeRecord(
      {
        id: docRef.id,
        name: safeName,
        neighborhood: safeNeighborhood,
        text: safeText,
        commitmentId: matchedPreset ? matchedPreset.id : null,
        category,
        visibility: 'public',
        createdAt: Date.now(),
      },
      docRef.id
    );

    state.myPublicPledges = [
      localCopy,
      ...state.myPublicPledges.filter((item) => item.id !== docRef.id),
    ];
    state.myPledgeIds.add(docRef.id);

    safeWriteJSON(STORAGE_KEYS.myPublicPledges, state.myPublicPledges);
    safeWriteJSON(STORAGE_KEYS.myPledgeIds, Array.from(state.myPledgeIds));
    renderPledges();

    nameInput.value = '';
    hoodInput.value = '';
    commitmentInput.value = '';
    state.selectedPledgeCategory = null;
    renderPledgeCategorySelector();
    syncSuggestionChipStates();
    feedback.textContent = t('pledgeSavedPublic');
  } catch (err) {
    console.warn('Firestore pledge write failed:', err);
    feedback.textContent = t('pledgeSaveError');
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = t('pledgeSubmit') || origLabel;
    }
  }
}

/* ===========================
   Navigation & Event Wiring
   =========================== */
function setupNavigation() {
  const menuBtn = document.getElementById('menu-toggle');
  const mobileNav = document.getElementById('mobile-nav');

  if (menuBtn && mobileNav) {
    const closeMenu = () => {
      menuBtn.setAttribute('aria-expanded', 'false');
      menuBtn.setAttribute('aria-label', t('menuOpenAria'));
      mobileNav.hidden = true;
    };

    menuBtn.addEventListener('click', () => {
      const willOpen = mobileNav.hidden;
      mobileNav.hidden = !willOpen;
      menuBtn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
      menuBtn.setAttribute('aria-label', willOpen ? t('menuCloseAria') : t('menuOpenAria'));
    });

    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !mobileNav.hidden) closeMenu();
    });
  }

  // Highlight active section nav link
  const sectionIds = [
    'muammolar',
    'eko-xarita',
    'kalkulyator',
    'challenge',
    'sinov-va-ishtirok',
  ];
  const navLinks = Array.from(document.querySelectorAll('.main-nav .nav-link'));

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            navLinks.forEach((link) => {
              link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`);
            });
          }
        });
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );

    sectionIds.forEach((id) => {
      const sec = document.getElementById(id);
      if (sec) observer.observe(sec);
    });
  }
}

/* ===========================
   NEW SECTION 3: Samarkand Eco-Map (Leaflet + OSM)
   =========================== */
const MAP_SPOTS = [
  {
    id: 'uni-boulevard',
    category: 'green',
    isSample: false,
    coords: [39.6476, 66.9682],
    uz: {
      name: 'Universitet xiyoboni',
      tip: "Qadimiy chinorlar soyasidagi xiyobon — piyoda yurish va yozgi jaziramadan saqlanish uchun eng qulay maskan.",
    },
    en: {
      name: 'University Boulevard',
      tip: 'A historic avenue shaded by ancient plane trees—ideal for walking and cooling off naturally in summer.',
    },
    ru: {
      name: 'Университетский бульвар',
      tip: 'Исторический бульвар в тени древних чинар — отличное место для пеших прогулок и прохлады летом.',
    },
  },
  {
    id: 'central-park',
    category: 'green',
    isSample: false,
    coords: [39.6524, 66.9565],
    uz: {
      name: "Markaziy bog' (A. Navoiy bog'i)",
      tip: "Shahar havosini tozalovchi yirik yashil hudud. Dam olishda o'zingiz bilan chiqindini olib keting.",
    },
    en: {
      name: 'Central Park (Navoi Park)',
      tip: 'A major urban green lung filtering dust and heat. Remember to pack out any litter after visiting.',
    },
    ru: {
      name: 'Центральный парк (парк им. А. Навои)',
      tip: 'Крупная зелёная зона, очищающая городской воздух. Не оставляйте после себя мусор.',
    },
  },
  {
    id: 'registan-gardens',
    category: 'green',
    isSample: false,
    coords: [39.6548, 66.9757],
    uz: {
      name: 'Registon atrofi xiyobonlari',
      tip: "Tarixiy maydon atrofidagi maysazor va daraxtlarni asrang; ko'p marta ishlatiladigan suv idishi bilan sayr qiling.",
    },
    en: {
      name: 'Registan Square Gardens',
      tip: 'Respect the landscaped gardens around the square and carry a refillable bottle while exploring.',
    },
    ru: {
      name: 'Скверы вокруг Регистана',
      tip: 'Берегите газоны и деревья у исторической площади и берите на прогулку многоразовую бутылку.',
    },
  },
  {
    id: 'afrosiyob-hill',
    category: 'green',
    isSample: false,
    coords: [39.6626, 66.9877],
    uz: {
      name: 'Shohizinda va Afrosiyob tepaligi',
      tip: "Ochiq yashil hududda tabiatni kuzatish va changdan xoli tonggi sayrlar uchun qulay joy.",
    },
    en: {
      name: 'Shah-i-Zinda & Afrosiyob Ridge',
      tip: 'An elevated green outlook suited for crisp morning walks and protecting native hillside flora.',
    },
    ru: {
      name: 'Шахи-Зинда и холм Афросиаб',
      tip: 'Открытая зелёная возвышенность для утренних прогулок на свежем воздухе и бережного отношения к природе.',
    },
  },
  {
    id: 'siyob-recycle',
    category: 'recycle',
    isSample: true,
    coords: [39.6612, 66.9794],
    uz: {
      name: 'Siab bozori atrofi',
      tip: "Bozorga matoli sumka bilan boring va plastik paketlarni rad eting.",
    },
    en: {
      name: 'Near Siyob Bazaar',
      tip: 'Bring reusable cloth bags when shopping for fresh produce and skip disposable plastic bags.',
    },
    ru: {
      name: 'Район Сиабского базара',
      tip: 'Берите на рынок тканевую сумку и отказывайтесь от одноразовых пластиковых пакетов.',
    },
  },
  {
    id: 'qorasuv-recycle',
    category: 'recycle',
    isSample: true,
    coords: [39.6870, 66.9495],
    uz: {
      name: 'Qorasuv massivi',
      tip: "Qog'oz va toza PET idishlarni uyda alohida yig'ib, qayta ishlashga tayyorlang.",
    },
    en: {
      name: 'Qorasuv Residential District',
      tip: 'Separate clean PET bottles and paper at home to make neighborhood recycling easier.',
    },
    ru: {
      name: 'Массив Корасув',
      tip: 'Собирайте бумагу и чистые ПЭТ-бутылки дома отдельно для дальнейшей переработки.',
    },
  },
  {
    id: 'youth-eco-hub',
    category: 'events',
    isSample: true,
    coords: [39.6730, 66.9630],
    uz: {
      name: 'Yoshlar eko-klubi',
      tip: "Yoshlar bilan ko'chat ekish, chiqindi saralash va eko-viktorinalar tashkil qilish uchun tashabbus markazi.",
    },
    en: {
      name: 'Youth Eco-Club',
      tip: 'A community initiative hub for tree planting, recycling drives, and local awareness events.',
    },
    ru: {
      name: 'Молодёжный эко-клуб',
      tip: 'Инициативное пространство для посадки деревьев, сортировки отходов и эко-викторин.',
    },
  },
  {
    id: 'sartepo-hashar',
    category: 'events',
    isSample: true,
    coords: [39.6335, 66.9125],
    uz: {
      name: 'Sartepo massivi — Mahalla hashari',
      tip: "Ariqlarni tozalash va ekilgan yosh daraxtlarni tongda sug'orish bo'yicha qo'shnilar aksiyasi.",
    },
    en: {
      name: 'Sartepo District — Community Hashar',
      tip: 'Local clean-up gatherings to keep neighborhood canals clear and water young saplings.',
    },
    ru: {
      name: 'Массив Сартепо — Хашар махалли',
      tip: 'Соседская акция по очистке арыков и утреннему поливу молодых деревьев.',
    },
  },
];

let ecoMap = null;
let ecoMarkerLayer = null;
const ecoMarkersById = new Map();

function getMapCategoryLabel(cat) {
  if (cat === 'green') return t('mapCatGreen');
  if (cat === 'recycle') return t('mapCatRecycle');
  return t('mapCatEvents');
}

function getMapCategoryColor(cat) {
  if (cat === 'green') return '#1f4d3a';
  if (cat === 'recycle') return '#1d6b7d';
  return '#b4691e';
}

function initEcoMap() {
  const mapEl = document.getElementById('eco-map');
  const fallbackEl = document.getElementById('eco-map-fallback');
  if (!mapEl) return;

  if (!window.L) {
    mapEl.hidden = true;
    if (fallbackEl) fallbackEl.hidden = false;
    return;
  }

  try {
    ecoMap = window.L.map(mapEl, {
      center: [39.6542, 66.9597],
      zoom: 13,
      scrollWheelZoom: false,
    });

    window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
      attribution: '&copy; OpenStreetMap',
    }).addTo(ecoMap);

    ecoMarkerLayer = window.L.layerGroup().addTo(ecoMap);
    renderMapFilters();
    renderMapMarkersAndList();
  } catch {
    mapEl.hidden = true;
    if (fallbackEl) fallbackEl.hidden = false;
  }
}

function renderMapFilters() {
  const container = document.getElementById('map-filters');
  if (!container) return;
  container.replaceChildren();

  const filters = [
    { id: 'all', label: t('mapCatAll') },
    { id: 'green', label: t('mapCatGreen') },
    { id: 'recycle', label: t('mapCatRecycle') },
    { id: 'events', label: t('mapCatEvents') },
  ];

  filters.forEach((filter) => {
    const btn = el(
      'button',
      `filter-btn${state.mapFilter === filter.id ? ' is-active' : ''}`,
      filter.label
    );
    btn.type = 'button';
    btn.setAttribute('role', 'tab');
    btn.setAttribute('aria-selected', state.mapFilter === filter.id ? 'true' : 'false');
    btn.addEventListener('click', () => {
      state.mapFilter = filter.id;
      renderMapFilters();
      renderMapMarkersAndList();
    });
    container.appendChild(btn);
  });
}

function buildMapPopupNode(spot) {
  const copy = spot[state.lang];
  const wrap = el('div', 'map-popup');
  wrap.appendChild(el('h4', 'map-popup-title', copy.name));
  wrap.appendChild(el('p', 'map-popup-meta', getMapCategoryLabel(spot.category)));
  wrap.appendChild(el('p', 'map-popup-tip', copy.tip));
  if (spot.isSample) {
    wrap.appendChild(el('span', 'map-popup-note', t('mapSampleNote')));
  }
  return wrap;
}

function renderMapMarkersAndList() {
  const listEl = document.getElementById('map-spots-list');
  const countEl = document.getElementById('map-list-count');
  const spots =
    state.mapFilter === 'all'
      ? MAP_SPOTS
      : MAP_SPOTS.filter((s) => s.category === state.mapFilter);

  if (countEl) countEl.textContent = String(spots.length);

  ecoMarkersById.clear();
  if (ecoMarkerLayer && window.L) {
    ecoMarkerLayer.clearLayers();
    spots.forEach((spot) => {
      const color = getMapCategoryColor(spot.category);
      const icon = window.L.divIcon({
        className: 'eco-marker-wrapper',
        html: `<div class="eco-marker-pin" style="background-color:${color}"></div>`,
        iconSize: [18, 18],
        iconAnchor: [9, 9],
        popupAnchor: [0, -10],
      });

      const marker = window.L.marker(spot.coords, { icon }).bindPopup(buildMapPopupNode(spot));
      marker.on('click', () => {
        state.activeMapSpotId = spot.id;
        syncActiveMapListItem();
      });
      marker.addTo(ecoMarkerLayer);
      ecoMarkersById.set(spot.id, marker);
    });
  }

  if (listEl) {
    listEl.replaceChildren();
    spots.forEach((spot) => {
      const copy = spot[state.lang];
      const li = document.createElement('li');
      const btn = el(
        'button',
        `map-spot-btn${state.activeMapSpotId === spot.id ? ' is-active' : ''}`
      );
      btn.type = 'button';
      btn.dataset.spotId = spot.id;
      btn.appendChild(el('span', 'map-spot-name', copy.name));

      const catLine = spot.isSample
        ? `${getMapCategoryLabel(spot.category)} · ${t('mapSampleNote')}`
        : getMapCategoryLabel(spot.category);
      btn.appendChild(el('span', 'map-spot-cat', catLine));

      btn.addEventListener('click', () => {
        state.activeMapSpotId = spot.id;
        syncActiveMapListItem();
        if (ecoMap && ecoMarkersById.has(spot.id)) {
          ecoMap.setView(spot.coords, 14, { animate: true });
          ecoMarkersById.get(spot.id).openPopup();
        }
      });

      li.appendChild(btn);
      listEl.appendChild(li);
    });
  }
}

function syncActiveMapListItem() {
  document.querySelectorAll('.map-spot-btn').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.spotId === state.activeMapSpotId);
  });
}

/* ===========================
   NEW SECTION 4: Eco-Calculator
   =========================== */
const CALC_TIPS = {
  water: {
    uz: "Dush vaqtini 5–7 daqiqagacha qisqartiring va sovunlaganda jo'mrakni yoping.",
    en: 'Keep showers to 5–7 minutes and close the tap while lathering.',
    ru: 'Сократите душ до 5–7 минут и закрывайте кран, когда намыливаетесь.',
  },
  plastic: {
    uz: "Bozor va do'konga matoli sumka hamda ko'p marta ishlatiladigan suv idishi bilan boring.",
    en: 'Carry a cloth tote bag and reusable bottle to eliminate single-use plastics.',
    ru: 'Берите с собой тканевую сумку и многоразовую бутылку, чтобы отказаться от одноразового пластика.',
  },
  transport: {
    uz: "2 km gacha bo'lgan masofalarda mashina o'rniga piyoda, velosiped yoki avtobusni tanlang.",
    en: 'Choose walking, cycling, or public transit for short trips under 2 km.',
    ru: 'На расстояниях до 2 км выбирайте прогулку, велосипед или общественный транспорт.',
  },
  energy: {
    uz: "Xonadan chiqqanda chiroqni o'chiring va bo'sh turgan zaryadlovchilarni rozetkadan uzing.",
    en: 'Switch off lights when leaving rooms and unplug idle chargers.',
    ru: 'Выключайте свет, выходя из комнаты, и отключайте ненужные зарядки из розетки.',
  },
  sort: {
    uz: "Uyda qog'oz va toza plastik butilkalar uchun alohida oddiy savat tashkil qiling.",
    en: 'Keep a separate home bin for clean paper and recyclable PET bottles.',
    ru: 'Поставьте дома отдельный контейнер для бумаги и чистых ПЭТ-бутылок.',
  },
};

function updateCalculator() {
  const waterSlider = document.getElementById('calc-water');
  const plasticSlider = document.getElementById('calc-plastic');
  const waterVal = document.getElementById('calc-water-val');
  const plasticVal = document.getElementById('calc-plastic-val');
  const scoreEl = document.getElementById('calc-score');
  const ringFill = document.getElementById('calc-ring-fill');
  const barFill = document.getElementById('calc-bar-fill');
  const tierBadge = document.getElementById('calc-tier-badge');
  const tipsList = document.getElementById('calc-tips-list');

  if (!waterSlider || !plasticSlider || !scoreEl) return;

  const waterMin = Number(waterSlider.value);
  const plasticPcs = Number(plasticSlider.value);
  const transport =
    document.querySelector('input[name="calcTransport"]:checked')?.value || 'transit';
  const energy =
    document.querySelector('input[name="calcEnergy"]:checked')?.value || 'medium';
  const sort =
    document.querySelector('input[name="calcSort"]:checked')?.value || 'sometimes';

  if (waterVal) waterVal.textContent = `${waterMin} ${t('calcUnitMin')}`;
  if (plasticVal) plasticVal.textContent = `${plasticPcs} ${t('calcUnitPcs')}`;

  // Scores out of respective maxima summing to 100
  const waterScore = Math.round(
    waterMin <= 5 ? 20 : Math.max(2, 20 - ((waterMin - 5) / 25) * 18)
  );
  const plasticScore = Math.round(Math.max(0, 20 - (plasticPcs / 40) * 20));
  const transportScore = transport === 'walk' ? 25 : transport === 'transit' ? 17 : 5;
  const energyScore = energy === 'high' ? 15 : energy === 'medium' ? 9 : 3;
  const sortScore = sort === 'always' ? 20 : sort === 'sometimes' ? 11 : 2;

  const totalScore = Math.min(
    100,
    Math.max(0, waterScore + plasticScore + transportScore + energyScore + sortScore)
  );

  scoreEl.textContent = String(totalScore);

  const circumference = 2 * Math.PI * 68;
  const offset = circumference - (totalScore / 100) * circumference;
  if (ringFill) {
    ringFill.style.strokeDasharray = `${circumference}`;
    ringFill.style.strokeDashoffset = `${offset}`;
  }
  if (barFill) {
    barFill.style.width = `${totalScore}%`;
  }

  if (tierBadge) {
    if (totalScore >= 75) {
      tierBadge.textContent = t('calcTierHero');
    } else if (totalScore >= 45) {
      tierBadge.textContent = t('calcTierGood');
    } else {
      tierBadge.textContent = t('calcTierStart');
    }
  }

  // Sort habits by biggest gap to max score and display top 3 tips
  const gaps = [
    { key: 'water', gap: 20 - waterScore },
    { key: 'plastic', gap: 20 - plasticScore },
    { key: 'transport', gap: 25 - transportScore },
    { key: 'energy', gap: 15 - energyScore },
    { key: 'sort', gap: 20 - sortScore },
  ].sort((a, b) => b.gap - a.gap);

  if (tipsList) {
    tipsList.replaceChildren();
    gaps.slice(0, 3).forEach((item) => {
      tipsList.appendChild(el('li', '', CALC_TIPS[item.key][state.lang]));
    });
  }
}

/* ===========================
   NEW SECTION 5: Myth or Fact 3D Flip Cards
   =========================== */
const MYTH_CARDS = [
  {
    id: 'myth-leaves',
    isFact: false,
    uz: {
      statement: 'Xazonni yoqish zararsiz va yerga foydali',
      explanation:
        "Yoqilgan barglar zaharli tutun va PM2.5 zarralarini havoga chiqaradi. Eng foydali yo'l — xazondan kompost tayyorlash.",
    },
    en: {
      statement: 'Burning fallen leaves is harmless and good for soil',
      explanation:
        'Burning leaves releases toxic smoke and fine PM2.5 dust. Composting turns them into safe garden nutrients instead.',
    },
    ru: {
      statement: 'Сжигание опавших листьев безопасно и полезно для почвы',
      explanation:
        'При сжигании листьев выделяются токсичный дым и частицы PM2.5. Лучше использовать листья для компоста.',
    },
  },
  {
    id: 'myth-paper-cup',
    isFact: false,
    uz: {
      statement: "Qog'oz stakan har doim plastikdan ekologikroq",
      explanation:
        "Bir martalik qog'oz stakanlarning ichi suv o'tkazmasligi uchun yupqa plastik qatlam bilan qoplangan, shuning uchun ularni qayta ishlash qiyin.",
    },
    en: {
      statement: 'Paper cups are always more eco-friendly than plastic',
      explanation:
        'Most disposable paper cups are lined inside with a thin layer of plastic film, making them hard to recycle.',
    },
    ru: {
      statement: 'Бумажные стаканчики всегда экологичнее пластиковых',
      explanation:
        'Внутри одноразовых бумажных стаканчиков обычно есть тонкий слой пластика, поэтому их сложно перерабатывать.',
    },
  },
  {
    id: 'myth-charger',
    isFact: true,
    uz: {
      statement: 'Telefon zaryadlovchisini rozetkada qoldirish tok yeydi',
      explanation:
        "Ha! Hatto telefon ulanmagan bo'lsa ham, zaryadlovchi kichik miqdorda energiya sarflab turadi. Ishlatmaganda uzib qo'ying.",
    },
    en: {
      statement: 'Leaving a phone charger plugged in still uses electricity',
      explanation:
        'Yes—even without a phone attached, idle chargers draw standby power. Unplugging them saves energy over time.',
    },
    ru: {
      statement: 'Оставленная в розетке зарядка всё равно потребляет энергию',
      explanation:
        'Да! Даже без подключённого телефона зарядное устройство потребляет немного электричества в режиме ожидания.',
    },
  },
  {
    id: 'myth-ariq',
    isFact: false,
    uz: {
      statement: "Ariqlarga tashlangan mayda chiqindi tez yo'qoladi",
      explanation:
        "Plastik, qog'oz o'ram va mayda chiqindilar ariqlarni to'sib qo'yadi, daraxtlar sug'orilishiga xalaqit beradi va tuproqni ifloslaydi.",
    },
    en: {
      statement: 'Small litter tossed into irrigation canals disappears quickly',
      explanation:
        'Wrappers and plastics clog street ariqs, block water from reaching shade trees, and pollute nearby soil.',
    },
    ru: {
      statement: 'Мелкий мусор в арыках быстро исчезает сам по себе',
      explanation:
        'Обёртки и пластик засоряют арыки, мешают воде доходить до деревьев и загрязняют почву.',
    },
  },
  {
    id: 'myth-tote',
    isFact: true,
    uz: {
      statement:
        'Matoli sumka bitta plastik paketdan yuzlab marta ko‘proq xizmat qiladi',
      explanation:
        "Bitta mustahkam matoli xalta yillar davomida ishlaydi va yuzlab bir martalik paket chiqindisini oldini oladi.",
    },
    en: {
      statement: 'A cloth tote bag lasts hundreds of times longer than a plastic bag',
      explanation:
        'One sturdy cotton bag replaces hundreds of disposable shopping bags over several years of regular market trips.',
    },
    ru: {
      statement: 'Тканевая сумка служит в сотни раз дольше пластикового пакета',
      explanation:
        'Одна прочная хлопковая сумка заменяет сотни одноразовых пакетов за несколько лет походов на рынок.',
    },
  },
  {
    id: 'myth-glass',
    isFact: true,
    uz: {
      statement: 'Shisha cheksiz marta qayta ishlanishi mumkin',
      explanation:
        "Shisha sifatini yo'qotmasdan qayta-qayta eritilib yangi idishga aylantirilishi mumkin, bu xomashyo va energiyani tejaydi.",
    },
    en: {
      statement: 'Glass can be recycled endlessly without losing quality',
      explanation:
        'Unlike paper or plastic, glass can be melted and reshaped repeatedly while preserving its purity and strength.',
    },
    ru: {
      statement: 'Стекло можно перерабатывать бесконечно без потери качества',
      explanation:
        'В отличие от бумаги или пластика, стекло переплавляется снова и снова без ухудшения свойств и экономит сырьё.',
    },
  },
];

function renderMythCards() {
  const grid = document.getElementById('flip-grid');
  const progress = document.getElementById('myths-progress');
  if (!grid) return;

  if (progress) {
    progress.textContent = `${state.flippedMyths.size} / ${MYTH_CARDS.length}`;
  }

  grid.replaceChildren();
  MYTH_CARDS.forEach((card, idx) => {
    const copy = card[state.lang];
    const isFlipped = state.flippedMyths.has(card.id);

    const btn = el('button', `flip-card${isFlipped ? ' is-flipped' : ''}`);
    btn.type = 'button';
    btn.setAttribute('aria-pressed', isFlipped ? 'true' : 'false');

    const inner = el('span', 'flip-card-inner');

    // Front face
    const front = el('span', 'flip-card-front');
    front.appendChild(el('span', 'flip-index', `0${idx + 1}`));
    front.appendChild(el('span', 'flip-statement', copy.statement));
    front.appendChild(el('span', 'flip-cta', t('mythFrontHint')));

    // Back face
    const back = el('span', `flip-card-back ${card.isFact ? 'is-fact' : 'is-myth'}`);
    const verdict = el(
      'span',
      'flip-verdict',
      card.isFact ? `✓ ${t('factLabel')}` : `× ${t('mythLabel')}`
    );
    back.appendChild(verdict);
    back.appendChild(el('span', 'flip-explanation', copy.explanation));
    back.appendChild(el('span', 'flip-back-hint', t('mythBackHint')));

    inner.append(front, back);
    btn.appendChild(inner);

    btn.addEventListener('click', () => {
      if (state.flippedMyths.has(card.id)) {
        state.flippedMyths.delete(card.id);
      } else {
        state.flippedMyths.add(card.id);
      }
      btn.classList.toggle('is-flipped');
      btn.setAttribute('aria-pressed', state.flippedMyths.has(card.id) ? 'true' : 'false');
      if (progress) {
        progress.textContent = `${state.flippedMyths.size} / ${MYTH_CARDS.length}`;
      }
    });

    grid.appendChild(btn);
  });
}

/* ===========================
   NEW SECTION 6: Weekly Eco-Challenge & Badges
   =========================== */
const WEEKLY_MISSIONS = [
  {
    id: 'plastic-free-3',
    badgeIcon: 'leaf',
    uz: {
      title: '3 kun plastiksiz',
      impact: "Taxminan 6–9 dona bir martalik paket va idish tejaladi.",
      badge: 'Plastik kurashchisi',
    },
    en: {
      title: '3 days plastic-free',
      impact: 'Avoids roughly 6–9 single-use plastic bags and bottles.',
      badge: 'Plastic Fighter',
    },
    ru: {
      title: '3 дня без пластика',
      impact: 'Помогает избежать около 6–9 одноразовых пакетов и бутылок.',
      badge: 'Борец с пластиком',
    },
  },
  {
    id: 'save-10l',
    badgeIcon: 'drop',
    uz: {
      title: '10 litr suv tejash',
      impact: "Jo'mrakni o'z vaqtida yopib, bir kunda 10 L+ toza suv saqlanadi.",
      badge: "Suv qo'riqchisi",
    },
    en: {
      title: 'Save 10 liters of water',
      impact: 'Closing taps promptly saves 10+ liters of fresh water in a single day.',
      badge: 'Water Guardian',
    },
    ru: {
      title: 'Сэкономить 10 литров воды',
      impact: 'Вовремя закрывая кран, можно сберечь более 10 л чистой воды за день.',
      badge: 'Хранитель воды',
    },
  },
  {
    id: 'walk-short',
    badgeIcon: 'step',
    uz: {
      title: 'Qisqa masofaga piyoda yurish',
      impact: "Mashina o'rniga piyoda yurish havoni toza saqlaydi va sog'liq uchun foydali.",
      badge: 'Yashil qadam',
    },
    en: {
      title: 'Walk a short distance',
      impact: 'Walking instead of driving keeps local air cleaner and boosts daily health.',
      badge: 'Green Step',
    },
    ru: {
      title: 'Пройти короткую дистанцию пешком',
      impact: 'Прогулка вместо поездки на машине сохраняет воздух чистым и полезна для здоровья.',
      badge: 'Зелёный шаг',
    },
  },
  {
    id: 'invite-friends',
    badgeIcon: 'users',
    uz: {
      title: "2 ta do'stni EkoSamarqand'ga taklif qilish",
      impact: "Ekologik odatlarni ko'proq yoshlarga yetkazish orqali ta'sir kengayadi.",
      badge: 'Eko-elchi',
    },
    en: {
      title: 'Invite 2 friends to EkoSamarqand',
      impact: 'Sharing practical eco-habits multiplies our positive community impact.',
      badge: 'Eco-Ambassador',
    },
    ru: {
      title: 'Пригласить 2 друзей в EkoSamarqand',
      impact: 'Делясь простыми эко-привычками, мы увеличиваем общий вклад.',
      badge: 'Эко-посол',
    },
  },
];

function createBadgeSvg(iconName) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('width', '22');
  svg.setAttribute('height', '22');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');

  const path = document.createElementNS(ns, 'path');
  if (iconName === 'drop') {
    path.setAttribute('d', 'M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z');
  } else if (iconName === 'step') {
    path.setAttribute('d', 'M13 4v16M7 8l6-4 6 4M6 16l7 4 5-4');
  } else if (iconName === 'users') {
    path.setAttribute('d', 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.87');
  } else {
    path.setAttribute('d', 'M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z');
  }
  svg.appendChild(path);
  return svg;
}

function renderChallenge() {
  const listEl = document.getElementById('missions-list');
  const badgesGrid = document.getElementById('badges-grid');
  const progressText = document.getElementById('challenge-progress-text');
  const progressFill = document.getElementById('challenge-progress-fill');
  const badgesCount = document.getElementById('badges-count');

  const doneCount = state.challengeDone.size;
  const total = WEEKLY_MISSIONS.length;
  const pct = Math.round((doneCount / total) * 100);

  if (progressText) progressText.textContent = `${doneCount} / ${total} · ${pct}%`;
  if (progressFill) progressFill.style.width = `${pct}%`;
  if (badgesCount) badgesCount.textContent = `${doneCount} / ${total}`;

  if (listEl) {
    listEl.replaceChildren();
    WEEKLY_MISSIONS.forEach((mission) => {
      const copy = mission[state.lang];
      const done = state.challengeDone.has(mission.id);

      const label = el('label', `mission-item${done ? ' is-done' : ''}`);
      const checkbox = el('input', 'habit-checkbox');
      checkbox.type = 'checkbox';
      checkbox.checked = done;
      checkbox.addEventListener('change', () => {
        if (checkbox.checked) state.challengeDone.add(mission.id);
        else state.challengeDone.delete(mission.id);
        safeWriteJSON(STORAGE_KEYS.challenge, Array.from(state.challengeDone));
        renderChallenge();
      });

      const content = el('span', 'mission-content');
      content.appendChild(el('span', 'mission-title', copy.title));
      content.appendChild(el('span', 'mission-impact', copy.impact));

      label.append(checkbox, content);
      listEl.appendChild(label);
    });
  }

  if (badgesGrid) {
    badgesGrid.replaceChildren();
    WEEKLY_MISSIONS.forEach((mission) => {
      const copy = mission[state.lang];
      const unlocked = state.challengeDone.has(mission.id);

      const card = el('div', `badge-card${unlocked ? ' is-unlocked' : ''}`);
      const iconWrap = el('div', 'badge-icon-wrap');
      iconWrap.appendChild(createBadgeSvg(mission.badgeIcon));
      card.appendChild(iconWrap);
      card.appendChild(el('span', 'badge-name', copy.badge));
      card.appendChild(
        el('span', 'badge-status', unlocked ? `✓ ${t('badgeUnlocked')}` : t('badgeLocked'))
      );
      badgesGrid.appendChild(card);
    });
  }
}

/* ===========================
   NEW SECTION 7: Statistics & Charts (Chart.js)
   =========================== */
let pledgesChartInstance = null;
let habitsChartInstance = null;

function classifyPledgeCategory(entry) {
  const validCategories = ['water', 'waste', 'green', 'transport', 'other'];
  if (entry && entry.category === 'plastic') return 'waste';
  if (entry && validCategories.includes(entry.category)) return entry.category;
  if (entry && entry.commitmentId === 'save-water') return 'water';
  if (entry && (entry.commitmentId === 'no-bag' || entry.commitmentId === 'recycle')) return 'waste';
  if (entry && entry.commitmentId === 'plant-care') return 'green';
  if (entry && entry.commitmentId === 'walk-more') return 'transport';

  const txt = `${(entry && (entry.text || entry.commitmentText)) || ''}`.toLowerCase();
  if (/suv|ariq|dush|jo'mrak|water|tap|shower|canal|вод|арык|душ|кран/.test(txt)) return 'water';
  if (/plastik|paket|sumka|chiqindi|qog'oz|plastic|bag|recycl|waste|bottle|пластик|пакет|сумк|отход|бумаг|бутыл|мусор/.test(txt)) return 'waste';
  if (/daraxt|ko'chat|bog'|chinor|yashil|tree|plant|sapling|green|park|дерев|сажен|парк|зелен|зелён|сквер|чинар/.test(txt)) return 'green';
  if (/piyoda|avtobus|velosiped|transport|mashina|walk|bike|bus|tram|transit|пешком|автобус|велосипед|транспорт|машин|трамва/.test(txt)) return 'transport';
  return 'other';
}

function getPledgeCategoryCounts() {
  const counts = { water: 0, waste: 0, green: 0, transport: 0, other: 0 };
  const publicPledges = getAllPublicCombined();
  publicPledges.forEach((entry) => {
    counts[classifyPledgeCategory(entry)] += 1;
  });
  return counts;
}

function renderPledgesDoughnutChart() {
  const canvas = document.getElementById('pledges-doughnut-chart');
  const summaryEl = document.getElementById('pledges-chart-summary');
  if (!canvas) return;

  const counts = getPledgeCategoryCounts();
  const labels = PLEDGE_CATEGORIES.map((cat) => t(cat.labelKey));
  const values = PLEDGE_CATEGORIES.map((cat) => counts[cat.id] || 0);
  const colors = PLEDGE_CATEGORIES.map((cat) => cat.color);

  if (summaryEl) {
    summaryEl.replaceChildren();
    labels.forEach((lbl, idx) => {
      const row = el('div', 'chart-legend-item');
      const nameWrap = el('span', 'chart-legend-name');
      const dot = el('span', 'chart-legend-dot');
      dot.style.backgroundColor = colors[idx];
      nameWrap.append(dot, el('span', '', lbl));
      row.append(nameWrap, el('strong', 'tabular', String(values[idx])));
      summaryEl.appendChild(row);
    });
  }

  if (!window.Chart) return;

  if (pledgesChartInstance) {
    pledgesChartInstance.data.labels = labels;
    pledgesChartInstance.data.datasets[0].data = values;
    pledgesChartInstance.update();
    return;
  }

  pledgesChartInstance = new window.Chart(canvas, {
    type: 'doughnut',
    data: {
      labels,
      datasets: [
        {
          data: values,
          backgroundColor: colors,
          borderWidth: 2,
          borderColor: '#ffffff',
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '62%',
      plugins: {
        legend: { display: false },
      },
    },
  });
}

function renderHabitsBarChart() {
  const canvas = document.getElementById('habits-bar-chart');
  if (!canvas || !window.Chart) return;

  const labelsByLang = {
    uz: ['Plastik idish', 'Suv (×10 L)', 'CO₂ (kg)', 'Elektr (kVt·s)', 'Saralash'],
    en: ['Plastic bottles', 'Water (×10 L)', 'CO₂ (kg)', 'Energy (kWh)', 'Sorted items'],
    ru: ['Пластик', 'Вода (×10 л)', 'CO₂ (кг)', 'Энергия (кВт·ч)', 'Сортировка'],
  };

  const rawValuesByLang = {
    uz: ['25 dona / oy', '360 litr / oy', '14 kg CO₂ / oy', '18 kVt·soat / oy', '12 dona / oy'],
    en: ['25 items / mo', '360 liters / mo', '14 kg CO₂ / mo', '18 kWh / mo', '12 items / mo'],
    ru: ['25 шт. / мес', '360 литров / мес', '14 кг CO₂ / мес', '18 кВт·ч / мес', '12 шт. / мес'],
  };

  const labels = labelsByLang[state.lang] || labelsByLang.uz;
  const rawValues = rawValuesByLang[state.lang] || rawValuesByLang.uz;
  const scaledValues = [25, 36, 14, 18, 12];
  const datasetLabel = t('chartSavingsDataset');

  if (habitsChartInstance) {
    habitsChartInstance.data.labels = labels;
    habitsChartInstance.data.datasets[0].label = datasetLabel;
    habitsChartInstance.options.plugins.tooltip.callbacks.label = (ctx) => rawValues[ctx.dataIndex];
    habitsChartInstance.update();
    return;
  }

  habitsChartInstance = new window.Chart(canvas, {
    type: 'bar',
    data: {
      labels,
      datasets: [
        {
          label: datasetLabel,
          data: scaledValues,
          backgroundColor: ['#1f4d3a', '#1d6b7d', '#5d846c', '#b4691e', '#84a38f'],
          borderRadius: 6,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (ctx) => rawValues[ctx.dataIndex],
          },
        },
      },
      scales: {
        y: {
          beginAtZero: true,
          grid: { color: 'rgba(23, 37, 29, 0.08)' },
          ticks: { color: '#5d6f64' },
        },
        x: {
          grid: { display: false },
          ticks: { color: '#485b50', font: { size: 11 } },
        },
      },
    },
  });
}

function renderCharts() {
  renderPledgesDoughnutChart();
  renderHabitsBarChart();
}

/* ===========================
   NEW SECTION 9: Share & QR Code
   =========================== */
let toastTimer = null;

function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.hidden = false;
  if (toastTimer) window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toast.hidden = true;
  }, 2600);
}

function updateShareLinks() {
  const url = window.location.href;
  const tgLink = document.getElementById('share-telegram');
  if (tgLink) {
    tgLink.href = `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(
      t('shareMessage')
    )}`;
  }
}

function initQrCode() {
  const container = document.getElementById('share-qr');
  if (!container) return;
  container.replaceChildren();

  if (!window.QRCode) {
    container.appendChild(el('span', 'pledge-storage-note', 'QR'));
    return;
  }

  try {
    // eslint-disable-next-line no-new
    new window.QRCode(container, {
      text: window.location.href,
      width: 98,
      height: 98,
      colorDark: '#1f4d3a',
      colorLight: '#ffffff',
    });
  } catch {
    container.appendChild(el('span', 'pledge-storage-note', 'QR'));
  }
}

async function handleCopyLink() {
  const url = window.location.href;
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(url);
      showToast(t('toastCopied'));
      return;
    }
  } catch {
    // Fall through to execCommand fallback
  }

  try {
    const temp = document.createElement('textarea');
    temp.value = url;
    temp.setAttribute('readonly', '');
    temp.style.position = 'absolute';
    temp.style.left = '-9999px';
    document.body.appendChild(temp);
    temp.select();
    document.execCommand('copy');
    document.body.removeChild(temp);
    showToast(t('toastCopied'));
  } catch {
    showToast(t('toastCopyFail'));
  }
}

function init() {
  const langSwitcher = document.getElementById('lang-switcher');
  if (langSwitcher) {
    langSwitcher.querySelectorAll('.lang-option').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextLang = btn.getAttribute('data-lang');
        if (!SUPPORTED_LANGS.includes(nextLang) || nextLang === state.lang) return;
        state.lang = nextLang;
        try {
          window.localStorage.setItem(STORAGE_KEYS.lang, state.lang);
        } catch {
          // Ignore storage errors
        }
        const feedback = document.getElementById('pledge-feedback');
        if (feedback) feedback.textContent = '';
        applyTranslations();
      });
    });
  }

  const selectAllBtn = document.getElementById('habits-select-all');
  if (selectAllBtn) {
    selectAllBtn.addEventListener('click', () => {
      HABITS.forEach((h) => state.selectedHabits.add(h.id));
      safeWriteJSON(STORAGE_KEYS.habits, Array.from(state.selectedHabits));
      renderHabitsList();
      updateImpactSummary();
    });
  }

  const resetBtn = document.getElementById('habits-reset');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      state.selectedHabits.clear();
      safeWriteJSON(STORAGE_KEYS.habits, []);
      renderHabitsList();
      updateImpactSummary();
    });
  }

  // Calculator listeners
  const calcWater = document.getElementById('calc-water');
  const calcPlastic = document.getElementById('calc-plastic');
  if (calcWater) calcWater.addEventListener('input', updateCalculator);
  if (calcPlastic) calcPlastic.addEventListener('input', updateCalculator);
  document
    .querySelectorAll('input[name="calcTransport"], input[name="calcEnergy"], input[name="calcSort"]')
    .forEach((radio) => {
      radio.addEventListener('change', updateCalculator);
    });

  // Flip cards reset
  const mythsReset = document.getElementById('myths-reset');
  if (mythsReset) {
    mythsReset.addEventListener('click', () => {
      state.flippedMyths.clear();
      renderMythCards();
    });
  }

  // Weekly challenge reset
  const challengeReset = document.getElementById('challenge-reset');
  if (challengeReset) {
    challengeReset.addEventListener('click', () => {
      state.challengeDone.clear();
      safeWriteJSON(STORAGE_KEYS.challenge, []);
      renderChallenge();
    });
  }

  // Share copy button
  const shareCopyBtn = document.getElementById('share-copy');
  if (shareCopyBtn) {
    shareCopyBtn.addEventListener('click', handleCopyLink);
  }

  const pledgeForm = document.getElementById('pledge-form');
  if (pledgeForm) {
    pledgeForm.addEventListener('submit', handlePledgeSubmit);
  }

  const commitmentInput = document.getElementById('pledge-action');
  if (commitmentInput) {
    commitmentInput.addEventListener('input', syncSuggestionChipStates);
  }

  document.querySelectorAll('input[name="visibility"]').forEach((radio) => {
    radio.addEventListener('change', updateVisibilityHint);
  });

  // Modal close handlers
  const modal = document.getElementById('issue-modal');
  const modalClose = document.getElementById('modal-close');
  const modalDismiss = document.getElementById('modal-dismiss');
  const modalActionLink = document.getElementById('modal-action-link');

  if (modalClose) modalClose.addEventListener('click', closeIssueModal);
  if (modalDismiss) modalDismiss.addEventListener('click', closeIssueModal);
  if (modalActionLink) modalActionLink.addEventListener('click', closeIssueModal);
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeIssueModal();
    });
  }

  // Hero image error fallback
  const heroImg = document.querySelector('.hero-img');
  if (heroImg) {
    heroImg.addEventListener('error', () => {
      heroImg.style.display = 'none';
    });
  }

  firestoreDb = initFirebase();
  setupNavigation();
  applyTranslations();
  subscribeToFirestorePledges();
  initEcoMap();
  initQrCode();

  // Keep relative timestamps fresh
  window.setInterval(() => {
    renderPledges();
  }, 30000);
}

document.addEventListener('DOMContentLoaded', init);
