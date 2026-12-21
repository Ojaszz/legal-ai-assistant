// Lightweight i18n for Legal AI Assistant — English / Hindi / Marathi.
// Plain key -> string dictionaries plus a `t(language, key, vars)` helper that
// falls back to English and interpolates `{name}` placeholders.

// NOTE: this module must stay dependency-free of AppContext to avoid a
// circular import (AppContext also imports `t` from here). Screens shadow
// `language` from useAppContext and bind `t` themselves.

export const LANGUAGES = [
  { id: 'English', native: 'English', tagline: 'Your intelligent legal companion' },
  { id: 'Hindi', native: 'हिन्दी', tagline: 'आपका बुद्धिमान कानूनी साथी' },
  { id: 'Marathi', native: 'मराठी', tagline: 'तुमचा बुद्धिमान कायदेशीर सोबती' },
];

const en = {
  // Tabs
  'tab.home': 'Home',
  'tab.chat': 'Chat',
  'tab.ocr': 'OCR',
  'tab.history': 'History',
  'tab.profile': 'Profile',

  // Errors / banners
  'err.rateLimit': 'All free Gemini models are out of their daily limit (resets ~24h). Showing a built-in reply.',
  'chat.switchedModel': '{skippedModel} hit its daily limit — switched to {nextModel}.',
  'chat.switchedDeprecated': '{skippedModel} is no longer available — switched to {nextModel}.',
  'err.noKey': 'No Gemini key set — showing a built-in reply. Add a free key in .env for live answers.',
  'err.timeout': 'AI response timed out — showing a built-in reply. Check your connection and try Retry.',
  'err.model404': 'Gemini models unavailable — showing a built-in reply. Update EXPO_PUBLIC_GEMINI_MODEL in .env.',
  'err.status': 'Gemini returned an error ({status}) — showing a built-in reply.',
  'err.network': 'Network error — showing a built-in reply. Check your connection and try Retry.',

  // Login
  'login.appName': 'Legal AI Assistant',
  'login.tagline': 'Your intelligent legal companion',
  'login.email': 'Email',
  'login.password': 'Password',
  'login.emailPlaceholder': 'Enter your email',
  'login.passwordPlaceholder': 'Enter your password',
  'login.forgotPassword': 'Forgot Password?',
  'login.submit': 'Login',
  'login.noAccount': "Don't have an account? ",
  'login.createAccount': 'Create Account',
  'login.demoNote':
    'Local demo auth — data stays on this device. Production apps need a real backend.',
  'login.errorEmail': 'Enter a valid email address.',
  'login.errorPassword': 'Password must be at least 6 characters.',

  // Home
  'home.welcome': 'Welcome back, {name}!',
  'home.subtitle': 'How can I assist you today?',
  'home.searchPlaceholder': 'Search legal topics, documents...',
  'home.latestOcr': 'Latest Scan',
  'home.feature.chat': 'AI Chatbot',
  'home.feature.chatSub': 'Ask legal questions and get instant answers',
  'home.feature.scan': 'OCR Scan Document',
  'home.feature.scanSub': 'Scan and extract text from documents',
  'home.feature.summarize': 'Summarize Legal Document',
  'home.feature.summarizeSub': 'Get key points and summaries instantly',
  'home.feature.history': 'Previous Searches',
  'home.feature.historySub': 'View your past search history',
  'home.profile': 'Profile',
  'home.profileSub': 'Manage your account and preferences',

  // Chat
  'chat.title': 'Legal Chat',
  'chat.subtitle': 'Ask questions or continue from your latest OCR scan.',
  'chat.placeholder': 'Type your message...',
  'chat.thinking': 'Thinking…',
  'chat.tryAsking': 'Try asking something like:',
  'chat.prompt.summarize': 'Summarize this contract',
  'chat.prompt.section14': 'Explain Section 14',
  'chat.prompt.risks': 'Find legal risks',

  // OCR intake
  'ocr.title': 'OCR Scan',
  'ocr.camera': 'Camera',
  'ocr.photos': 'Photos',
  'ocr.uploadPdf': 'Upload PDF',
  'ocr.lastResult': 'Last Result',
  'ocr.selectedLabel': 'Selected Document',
  'ocr.selectedEmpty': 'No file selected yet',
  'ocr.selectedHint': 'Choose a source above to prepare the scan.',
  'ocr.scanButton': 'Scan Document',
  'ocr.preparing': 'Preparing...',
  'ocr.hint': 'The scan flows into the summary, chat, and history automatically.',

  // Scanning
  'scan.steps.read': 'Reading file',
  'scan.steps.extract': 'Extracting text',
  'scan.steps.summarize': 'Generating summary',
  'scan.failed': 'Analysis failed',
  'scan.failedHint': 'The document could not be analyzed. Retry or pick a different file.',
  'scan.progressHint':
    'Sending the document to the AI model for text extraction and a legal summary.',
  'scan.footNote': 'This can take a few seconds on the free tier.',
  'scan.alertTitle': 'Scan failed',
  'scan.goBack': 'Go Back',
  'scan.retry': 'Retry',

  // Summary
  'summary.title': 'Document Summary',
  'summary.source': 'Source',
  'summary.keyPoints': 'Key Points',
  'summary.risks': 'Risks',
  'summary.clauses': 'Important Clauses',
  'summary.extracted': 'Extracted Text',
  'summary.download': 'Download',
  'summary.askInChat': 'Ask in Chat',

  // History
  'history.title': 'Previous Searches',
  'history.allDates': 'All Dates',
  'history.empty': 'No search history yet.',
  'history.count': '{count} saved {entry} on this device.',
  'history.countOne': 'entry',
  'history.countOther': 'entries',
  'history.kind.chat': 'Chat query',
  'history.kind.ocr': 'Document scan',
  'history.reopen': 'tap to reopen',
  'history.noSummary': 'No saved summary',

  // Profile
  'profile.title': 'Profile',
  'profile.editHint': 'Tap the checkmark to save.',
  'profile.language': 'Language',
  'profile.privacy': 'Privacy & Security',
  'profile.aiModel': 'AI Model',
  'profile.help': 'Help & Support',
  'profile.about': 'About Legal AI Assistant',
  'profile.logout': 'Logout',
  'profile.updated': 'Profile Updated',
  'profile.updatedMsg': 'Your name and email are saved on this device.',

  // Privacy & Security
  'privacy.title': 'Privacy & Security',
  'privacy.privacy': 'Privacy',
  'privacy.security': 'Security',
  'privacy.permissions': 'App Permissions',
  'privacy.clearChat': 'Clear Chat History',
  'privacy.clearSearch': 'Clear Search History',
  'privacy.manageData': 'Manage Data',
  'privacy.changePassword': 'Change Password',
  'privacy.twoFA': 'Two-Factor Authentication',
  'privacy.camera': 'Camera',
  'privacy.storage': 'Storage',
  'privacy.allowed': 'Allowed',
  'privacy.denied': 'Denied',
  'privacy.set': 'Set',
  'privacy.notSet': 'Not set',
  'privacy.savePassword': 'Save Password',
  'privacy.pwNote': 'Stored locally on this device only.',

  // Language screen
  'lang.title': 'Language',
  'lang.preview': 'Preview',
};

const hi = {
  'tab.home': 'होम',
  'tab.chat': 'चैट',
  'tab.ocr': 'OCR',
  'tab.history': 'इतिहास',
  'tab.profile': 'प्रोफ़ाइल',

  'err.rateLimit': 'सभी फ्री Gemini मॉडल की दैनिक सीमा पूरी हो गई (~24 घंटे में रीसेट)। बिल्ट-इन उत्तर दिखाया जा रहा है।',
  'chat.switchedModel': '{skippedModel} की दैनिक सीमा पूरी हो गई — {nextModel} पर स्विच किया गया।',
  'chat.switchedDeprecated': '{skippedModel} अब उपलब्ध नहीं है — {nextModel} पर स्विच किया गया।',
  'err.noKey': 'कोई API कुंजी नहीं — बिल्ट-इन उत्तर दिखाया जा रहा है। लाइव उत्तर के लिए .env में मुफ़्त कुंजी जोड़ें।',
  'err.timeout': 'AI का उत्तर समय-सीमा पार कर गया — बिल्ट-इन उत्तर दिखाया जा रहा है। कनेक्शन जाँचें और Retry दबाएँ।',
  'err.model404': 'Gemini मॉडल उपलब्ध नहीं — बिल्ट-इन उत्तर दिखाया जा रहा है। .env में EXPO_PUBLIC_GEMINI_MODEL अपडेट करें।',
  'err.status': 'Gemini ने त्रुटि लौटाई ({status}) — बिल्ट-इन उत्तर दिखाया जा रहा है।',
  'err.network': 'नेटवर्क त्रुटि — बिल्ट-इन उत्तर दिखाया जा रहा है। कनेक्शन जाँचें और Retry दबाएँ।',

  'login.appName': 'Legal AI Assistant',
  'login.tagline': 'आपका बुद्धिमान कानूनी साथी',
  'login.email': 'ईमेल',
  'login.password': 'पासवर्ड',
  'login.emailPlaceholder': 'अपना ईमेल दर्ज करें',
  'login.passwordPlaceholder': 'अपना पासवर्ड दर्ज करें',
  'login.forgotPassword': 'पासवर्ड भूल गए?',
  'login.submit': 'लॉगिन',
  'login.noAccount': 'खाता नहीं है? ',
  'login.createAccount': 'खाता बनाएं',
  'login.demoNote': 'स्थानीय डेमो लॉगिन — डेटा इसी डिवाइस पर रहता है। असली ऐप को बैकएंड की ज़रूरत होती है।',
  'login.errorEmail': 'मान्य ईमेल पता दर्ज करें।',
  'login.errorPassword': 'पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।',

  'home.welcome': '{name}, फिर से स्वागत है!',
  'home.subtitle': 'आज मैं कैसे मदद कर सकता हूँ?',
  'home.searchPlaceholder': 'कानूनी विषय, दस्तावेज़ खोजें...',
  'home.latestOcr': 'नवीनतम स्कैन',
  'home.feature.chat': 'AI चैटबॉट',
  'home.feature.chatSub': 'कानूनी सवाल पूछें और तुरंत जवाब पाएं',
  'home.feature.scan': 'कागदपत्र स्कैन',
  'home.feature.scanSub': 'दस्तावेज़ों से टेक्स्ट स्कैन और निकालें',
  'home.feature.summarize': 'दस्तावेज़ का सारांश',
  'home.feature.summarizeSub': 'मुख्य बिंदु और सारांश तुरंत पाएं',
  'home.feature.history': 'पिछली खोजें',
  'home.feature.historySub': 'अपनी पिछली खोजें देखें',
  'home.profile': 'प्रोफ़ाइल',
  'home.profileSub': 'अपना खाता और पसंद प्रबंधित करें',

  'chat.title': 'कानूनी चैट',
  'chat.subtitle': 'सवाल पूछें या अपना नवीनतम स्कैन जारी रखें।',
  'chat.placeholder': 'अपना संदेश लिखें...',
  'chat.thinking': 'सोच रहा है…',
  'chat.tryAsking': 'ऐसा कुछ पूछें:',
  'chat.prompt.summarize': 'इस अनुबंध का सारांश दें',
  'chat.prompt.section14': 'धारा 14 समझाएं',
  'chat.prompt.risks': 'कानूनी जोखिम खोजें',

  'ocr.title': 'OCR स्कैन',
  'ocr.camera': 'कैमरा',
  'ocr.photos': 'फ़ोटो',
  'ocr.uploadPdf': 'PDF अपलोड करें',
  'ocr.lastResult': 'पिछला परिणाम',
  'ocr.selectedLabel': 'चयनित दस्तावेज़',
  'ocr.selectedEmpty': 'अभी कोई फ़ाइल नहीं चुनी गई',
  'ocr.selectedHint': 'स्कैन के लिए ऊपर कोई स्रोत चुनें।',
  'ocr.scanButton': 'दस्तावेज़ स्कैन करें',
  'ocr.preparing': 'तैयार हो रहा है...',
  'ocr.hint': 'स्कैन अपने-आप सारांश, चैट और इतिहास में चला जाता है।',

  'scan.steps.read': 'फ़ाइल पढ़ रहे हैं',
  'scan.steps.extract': 'टेक्स्ट निकाल रहे हैं',
  'scan.steps.summarize': 'सारांश बना रहे हैं',
  'scan.failed': 'विश्लेषण विफल',
  'scan.failedHint': 'दस्तावेज़ का विश्लेषण नहीं हो सका। दोबारा कोशिश करें या दूसरी फ़ाइल चुनें।',
  'scan.progressHint': 'दस्तावेज़ को टेक्स्ट निकालने और कानूनी सारांश के लिए AI मॉडल को भेजा जा रहा है।',
  'scan.footNote': 'फ्री टियर पर इसमें कुछ सेकंड लग सकते हैं।',
  'scan.alertTitle': 'स्कैन विफल',
  'scan.goBack': 'वापस जाएँ',
  'scan.retry': 'पुनः प्रयास करें',

  'summary.title': 'दस्तावेज़ सारांश',
  'summary.source': 'स्रोत',
  'summary.keyPoints': 'मुख्य बिंदु',
  'summary.risks': 'जोखिम',
  'summary.clauses': 'महत्वपूर्ण धाराएँ',
  'summary.extracted': 'निकाला गया टेक्स्ट',
  'summary.download': 'डाउनलोड',
  'summary.askInChat': 'चैट में पूछें',

  'history.title': 'पिछली खोजें',
  'history.allDates': 'सभी तिथियाँ',
  'history.empty': 'अभी कोई खोज इतिहास नहीं।',
  'history.count': '{count} सहेजी गईं।',
  'history.countOne': 'प्रविष्टि',
  'history.countOther': 'प्रविष्टियाँ',
  'history.kind.chat': 'चैट प्रश्न',
  'history.kind.ocr': 'दस्तावेज़ स्कैन',
  'history.reopen': 'खोलने के लिए टैप करें',
  'history.noSummary': 'कोई सहेजा सारांश नहीं',

  'profile.title': 'प्रोफ़ाइल',
  'profile.editHint': 'सहेजने के लिए चेकमार्क पर टैप करें।',
  'profile.language': 'भाषा',
  'profile.privacy': 'गोपनीयता और सुरक्षा',
  'profile.aiModel': 'AI मॉडल',
  'profile.help': 'सहायता और सहारा',
  'profile.about': 'Legal AI Assistant के बारे में',
  'profile.logout': 'लॉग आउट',
  'profile.updated': 'प्रोफ़ाइल अपडेट हुई',
  'profile.updatedMsg': 'आपका नाम और ईमेल इस डिवाइस पर सहेज लिए गए हैं।',

  'privacy.title': 'गोपनीयता और सुरक्षा',
  'privacy.privacy': 'गोपनीयता',
  'privacy.security': 'सुरक्षा',
  'privacy.permissions': 'ऐप अनुमतियाँ',
  'privacy.clearChat': 'चैट इतिहास साफ़ करें',
  'privacy.clearSearch': 'खोज इतिहास साफ़ करें',
  'privacy.manageData': 'डेटा प्रबंधित करें',
  'privacy.changePassword': 'पासवर्ड बदलें',
  'privacy.twoFA': 'दो-चरणीय सत्यापन',
  'privacy.camera': 'कैमरा',
  'privacy.storage': 'स्टोरेज',
  'privacy.allowed': 'अनुमति है',
  'privacy.denied': 'अस्वीकृत',
  'privacy.set': 'सेट',
  'privacy.notSet': 'सेट नहीं',
  'privacy.savePassword': 'पासवर्ड सहेजें',
  'privacy.pwNote': 'केवल इसी डिवाइस पर स्थानीय रूप से सहेजा गया।',

  'lang.title': 'भाषा',
  'lang.preview': 'पूर्वावलोकन',
};

const mr = {
  'tab.home': 'होम',
  'tab.chat': 'चॅट',
  'tab.ocr': 'OCR',
  'tab.history': 'इतिहास',
  'tab.profile': 'प्रोफाइल',

  'err.rateLimit': 'सर्व फ्री Gemini मॉडेलची दैनिक मर्यादा संपली (~२४ तासांनी रीसेट). बिल्ट-इन उत्तर दाखवले जात आहे.',
  'chat.switchedModel': '{skippedModel} ची दैनिक मर्यादा संपली — {nextModel} वर स्विच केले.',
  'chat.switchedDeprecated': '{skippedModel} आता उपलब्ध नाही — {nextModel} वर स्विच केले.',
  'err.noKey': 'API किल्ली नाही — बिल्ट-इन उत्तर दाखवले जात आहे. लाइव्ह उत्तरांसाठी .env मध्ये मोफत किल्ली जोडा.',
  'err.timeout': 'AI उत्तराची वेळ संपली — बिल्ट-इन उत्तर दाखवले जात आहे. कनेक्शन तपासा आणि Retry दाबा.',
  'err.model404': 'Gemini मॉडेल उपलब्ध नाही — बिल्ट-इन उत्तर दाखवले जात आहे. .env मध्ये EXPO_PUBLIC_GEMINI_MODEL अपडेट करा.',
  'err.status': 'Gemini ने त्रुटी दिली ({status}) — बिल्ट-इन उत्तर दाखवले जात आहे.',
  'err.network': 'नेटवर्क त्रुटी — बिल्ट-इन उत्तर दाखवले जात आहे. कनेक्शन तपासा आणि Retry दाबा.',

  'login.appName': 'Legal AI Assistant',
  'login.tagline': 'तुमचा बुद्धिमान कायदेशीर सोबती',
  'login.email': 'ईमेल',
  'login.password': 'पासवर्ड',
  'login.emailPlaceholder': 'तुमचा ईमेल प्रविष्ट करा',
  'login.passwordPlaceholder': 'तुमचा पासवर्ड प्रविष्ट करा',
  'login.forgotPassword': 'पासवर्ड विसरलात?',
  'login.submit': 'लॉगिन',
  'login.noAccount': 'खाते नाही? ',
  'login.createAccount': 'खाते तयार करा',
  'login.demoNote': 'स्थानिक डेमो लॉगिन — डेटा याच डिव्हाइसवर राहतो. वास्तविक अ‍ॅपला बॅकएंड लागतो.',
  'login.errorEmail': 'वैध ईमेल पत्ता प्रविष्ट करा.',
  'login.errorPassword': 'पासवर्ड किमान ६ अक्षरांचा असावा.',

  'home.welcome': '{name}, पुन्हा स्वागत आहे!',
  'home.subtitle': 'आज मी कशी मदत करू?',
  'home.searchPlaceholder': 'कायदेशीर विषय, कागदपत्रे शोधा...',
  'home.latestOcr': 'अलीकडील स्कॅन',
  'home.feature.chat': 'AI चॅटबॉट',
  'home.feature.chatSub': 'कायदेशीर प्रश्न विचारा आणि त्वरित उत्तरे मिळवा',
  'home.feature.scan': 'कागदपत्र स्कॅन',
  'home.feature.scanSub': 'कागदपत्रांतून मजकूर स्कॅन व काढा',
  'home.feature.summarize': 'कागदपत्राचा सारांश',
  'home.feature.summarizeSub': 'मुख्य मुद्दे आणि सारांश त्वरित मिळवा',
  'home.feature.history': 'मागील शोध',
  'home.feature.historySub': 'तुमचा मागील शोध इतिहास पहा',
  'home.profile': 'प्रोफाइल',
  'home.profileSub': 'तुमचे खाते आणि प्राधान्ये व्यवस्थापित करा',

  'chat.title': 'कायदेशीर चॅट',
  'chat.subtitle': 'प्रश्न विचारा किंवा तुमच्या अलीकडील स्कॅनवरून पुढे सुरू ठेवा.',
  'chat.placeholder': 'तुमचा संदेश लिहा...',
  'chat.thinking': 'विचार करत आहे…',
  'chat.tryAsking': 'असे काही विचारा:',
  'chat.prompt.summarize': 'या कराराचा सारांश द्या',
  'chat.prompt.section14': 'कलम १४ समजावून सांगा',
  'chat.prompt.risks': 'कायदेशीर धोके शोधा',

  'ocr.title': 'OCR स्कॅन',
  'ocr.camera': 'कॅमेरा',
  'ocr.photos': 'फोटो',
  'ocr.uploadPdf': 'PDF अपलोड करा',
  'ocr.lastResult': 'मागील निकाल',
  'ocr.selectedLabel': 'निवडलेला कागदपत्र',
  'ocr.selectedEmpty': 'अजून फाइल निवडलेली नाही',
  'ocr.selectedHint': 'स्कॅनसाठी वर कोणतेही स्रोत निवडा.',
  'ocr.scanButton': 'कागदपत्र स्कॅन करा',
  'ocr.preparing': 'तयार होत आहे...',
  'ocr.hint': 'स्कॅन आपोआप सारांश, चॅट आणि इतिहासात जातो.',

  'scan.steps.read': 'फाइल वाचत आहे',
  'scan.steps.extract': 'मजकूर काढत आहे',
  'scan.steps.summarize': 'सारांश तयार करत आहे',
  'scan.failed': 'विश्लेषण अयशस्वी',
  'scan.failedHint': 'कागदपत्राचे विश्लेषण होऊ शकले नाही. पुन्हा प्रयत्न करा किंवा दुसरी फाइल निवडा.',
  'scan.progressHint': 'कागदपत्र मजकूर काढण्यासाठी व कायदेशीर सारांशासाठी AI मॉडेलला पाठवले जात आहे.',
  'scan.footNote': 'फ्री टियरवर यास काही सेकंद लागू शकतात.',
  'scan.alertTitle': 'स्कॅन अयशस्वी',
  'scan.goBack': 'मागे जा',
  'scan.retry': 'पुन्हा प्रयत्न करा',

  'summary.title': 'कागदपत्र सारांश',
  'summary.source': 'स्रोत',
  'summary.keyPoints': 'मुख्य मुद्दे',
  'summary.risks': 'धोके',
  'summary.clauses': 'महत्त्वाचे कलम',
  'summary.extracted': 'काढलेला मजकूर',
  'summary.download': 'डाउनलोड',
  'summary.askInChat': 'चॅटमध्ये विचारा',

  'history.title': 'मागील शोध',
  'history.allDates': 'सर्व तारखा',
  'history.empty': 'अजून शोध इतिहास नाही.',
  'history.count': '{count} जतन केले.',
  'history.countOne': 'नोंद',
  'history.countOther': 'नोंदी',
  'history.kind.chat': 'चॅट प्रश्न',
  'history.kind.ocr': 'कागदपत्र स्कॅन',
  'history.reopen': 'उघडण्यासाठी टॅप करा',
  'history.noSummary': 'जतन केलेला सारांश नाही',

  'profile.title': 'प्रोफाइल',
  'profile.editHint': 'जतन करण्यासाठी चेकमार्कवर टॅप करा.',
  'profile.language': 'भाषा',
  'profile.privacy': 'गोपनीयता आणि सुरक्षा',
  'profile.aiModel': 'AI मॉडेल',
  'profile.help': 'मदत आणि सहाय्य',
  'profile.about': 'Legal AI Assistant बद्दल',
  'profile.logout': 'लॉगआउट',
  'profile.updated': 'प्रोफाइल अपडेट',
  'profile.updatedMsg': 'तुमचे नाव आणि ईमेल या डिव्हाइसवर जतन केले आहेत.',

  'privacy.title': 'गोपनीयता आणि सुरक्षा',
  'privacy.privacy': 'गोपनीयता',
  'privacy.security': 'सुरक्षा',
  'privacy.permissions': 'अ‍ॅप परवानग्या',
  'privacy.clearChat': 'चॅट इतिहास साफ करा',
  'privacy.clearSearch': 'शोध इतिहास साफ करा',
  'privacy.manageData': 'डेटा व्यवस्थापित करा',
  'privacy.changePassword': 'पासवर्ड बदला',
  'privacy.twoFA': 'दोन-घटक प्रमाणीकरण',
  'privacy.camera': 'कॅमेरा',
  'privacy.storage': 'स्टोरेज',
  'privacy.allowed': 'परवानगी आहे',
  'privacy.denied': 'नाकारले',
  'privacy.set': 'सेट',
  'privacy.notSet': 'सेट नाही',
  'privacy.savePassword': 'पासवर्ड जतन करा',
  'privacy.pwNote': 'फक्त याच डिव्हाइसवर स्थानिकरित्या जतन केले.',

  'lang.title': 'भाषा',
  'lang.preview': 'पूर्वावलोकन',
};

// Keyed by the language display names used throughout the app (AppContext's
// `language` state and LANGUAGES[].id), NOT by dictionary codes — so a lookup
// like t('Hindi', 'tab.home') resolves directly.
const translations = { English: en, Hindi: hi, Marathi: mr };

export function t(language, key, vars = {}) {
  const dict = translations[language] || translations.English;
  let str = dict[key];
  if (str === undefined) str = translations.English[key];
  if (str === undefined) return key;
  Object.keys(vars).forEach((name) => {
    str = str.split(`{${name}}`).join(String(vars[name]));
  });
  return str;
}

// Hook: bind `t` to a language. Callers pass the current language from
// useAppContext(), keeping this module free of that import (avoiding a cycle).
export function useI18n(language) {
  return { language, t: (key, vars) => t(language, key, vars) };
}