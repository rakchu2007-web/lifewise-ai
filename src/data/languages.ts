import type { LanguageCode } from "../types/journey";

export interface LanguageConfig {
  code: LanguageCode;
  label: string;
  nativeLabel: string;
  description: string;
  speechLang: string;
  ttsLang: string;
  welcomeGreeting: string;
  welcomeSubtext: string;
  micPromptHint: string;
  sampleVoicePrompts: string[];
}

export const LANGUAGES: LanguageConfig[] = [
  {
    code: "en",
    label: "English",
    nativeLabel: "Indian English",
    description: "Clear, everyday English for college students and fresh graduates",
    speechLang: "en-IN",
    ttsLang: "en-IN",
    welcomeGreeting:
      "Hi! Welcome to LIFEWISE AI. Tell me what you need help with.",
    welcomeSubtext:
      "Speak naturally about your degree, career confusion, or job goals. I will ask one simple question at a time.",
    micPromptHint: "Tap the microphone and speak naturally",
    sampleVoicePrompts: [
      "I'm a final-year student. I want an IT job, but I don't know what skills to learn.",
      "I graduated 6 months ago in B.Com and feel stuck finding my first job.",
      "I want to prepare for data analyst roles, but I only have a smartphone at home.",
    ],
  },
  {
    code: "tanglish",
    label: "Tanglish",
    nativeLabel: "Tamil + English",
    description: "Natural Tamil-English mix just like everyday college conversation",
    speechLang: "en-IN",
    ttsLang: "en-IN",
    welcomeGreeting:
      "Hi! Welcome to LIFEWISE AI. Tell me what you need help with. Ungalukku enna career help venum nu free-aa sollunga.",
    welcomeSubtext:
      "Neenga Tamil-um English-um mix panni pesalam. Oru oru kelviyaa kettu ungalukku clear roadmap ready pannuren.",
    micPromptHint: "Mic-ai press panni free-aa pesunga",
    sampleVoicePrompts: [
      "Naan final year B.Sc CS student. Enakku IT job venum, aana enna skills padikkanum nu theriyala.",
      "Enakku coding konjam kashtamaa irukku. Non-coding IT roles pathi sollunga.",
      "College mudichitu 4 months aachu, interview English pesurathukku bayamaa irukku.",
    ],
  },
  {
    code: "hinglish",
    label: "Hinglish",
    nativeLabel: "Hindi + English",
    description: "Comfortable Hindi-English mix for everyday guidance",
    speechLang: "en-IN",
    ttsLang: "hi-IN",
    welcomeGreeting:
      "Hi! Welcome to LIFEWISE AI. Tell me what you need help with. Aapko kis career ya job help ki zaroorat hai, bina jhijhak batayein.",
    welcomeSubtext:
      "Aap Hindi aur English mila kar baat kar sakte hain. Main ek-ek aasaan sawaal pooch kar aapka roadmap banaunga.",
    micPromptHint: "Mic dabaiye aur aaram se boliye",
    sampleVoicePrompts: [
      "Main final year student hoon. Mujhe IT job chahiye par samajh nahi aa raha kaunse skills seekhoon.",
      "Maine B.Com complete kiya hai, lekin first job ke liye resume aur skills kaise banayein?",
      "Mujhe paid courses afford nahi kar sakta, free mein job ready kaise banoon?",
    ],
  },
  {
    code: "ta",
    label: "Tamil",
    nativeLabel: "தமிழ்",
    description: "தமிழில் தெளிவான வழிகாட்டுதல் மற்றும் எளிய படிகள்",
    speechLang: "ta-IN",
    ttsLang: "ta-IN",
    welcomeGreeting:
      "வணக்கம்! LIFEWISE AI-க்கு வரவேற்கிறோம். உங்களுக்கு என்ன உதவி வேண்டும் என்பதைச் சொல்லுங்கள்.",
    welcomeSubtext:
      "உங்கள் படிப்பு, வேலை ஆசை அல்லது குழப்பத்தைப் பற்றி இயல்பாகப் பேசுங்கள். நான் ஒரு கேள்வியாகக் கேட்டு வழிகாட்டுவேன்.",
    micPromptHint: "மைக் பட்டனை அழுத்தி இயல்பாகப் பேசுங்கள்",
    sampleVoicePrompts: [
      "நான் இறுதி ஆண்டு மாணவன். எனக்கு ஐடி வேலை வேண்டும், ஆனால் என்ன திறன்களைக் கற்றுக்கொள்வது என்று தெரியவில்லை.",
      "நான் கல்லூரி முடித்து வேலை தேடுகிறேன், எங்கிருந்து தொடங்குவது என்று குழப்பமாக உள்ளது.",
      "என்னிடம் லேப்டாப் இல்லை, மொபைல் வழியாக வேலைக்கு தயாராக முடியுமா?",
    ],
  },
  {
    code: "hi",
    label: "Hindi",
    nativeLabel: "हिन्दी",
    description: "सरल हिन्दी में व्यक्तिगत करियर और कौशल मार्गदर्शन",
    speechLang: "hi-IN",
    ttsLang: "hi-IN",
    welcomeGreeting:
      "नमस्ते! LIFEWISE AI में आपका स्वागत है। बताइए आपको किस चीज़ में मदद चाहिए।",
    welcomeSubtext:
      "अपनी पढ़ाई, करियर की उलझन या नौकरी के लक्ष्य के बारे में सहजता से बोलें। मैं एक-एक करके आसान सवाल पूछूँगा।",
    micPromptHint: "माइक बटन दबाएँ और स्वाभाविक रूप से बोलें",
    sampleVoicePrompts: [
      "मैं अंतिम वर्ष का छात्र हूँ। मुझे आईटी की नौकरी चाहिए, लेकिन मुझे नहीं पता कौन से कौशल सीखूँ।",
      "मैंने स्नातक पूरा कर लिया है और पहली नौकरी की तैयारी कैसे शुरू करूँ, समझ नहीं आ रहा।",
      "अंग्रेज़ी इंटरव्यू में मुझे घबराहट होती है, मैं अपनी तैयारी कैसे सुधारूँ?",
    ],
  },
];

export function getLanguageConfig(code: LanguageCode): LanguageConfig {
  return LANGUAGES.find((l) => l.code === code) ?? LANGUAGES[0];
}
