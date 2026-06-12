import i18n from "i18next";
import { initReactI18next } from "react-i18next";

import en from "./locales/en.json";
import am from "./locales/am.json";
import ti from "./locales/ti.json";
import so from "./locales/so.json";
import ar from "./locales/ar.json";
import bg from "./locales/bg.json";
import bn from "./locales/bn.json";
import es from "./locales/es.json";
import it from "./locales/it.json";
import pa from "./locales/pa.json";
import pl from "./locales/pl.json";
import pt from "./locales/pt.json";
import ro from "./locales/ro.json";
import ur from "./locales/ur.json";
import zh from "./locales/zh.json";
import cs from "./locales/cs.json";
import dr from "./locales/dr.json";
import el from "./locales/el.json";
import fa from "./locales/fa.json";
import fr from "./locales/fr.json";
import gu from "./locales/gu.json";
import hi from "./locales/hi.json";
import hu from "./locales/hu.json";
import ku from "./locales/ku.json";
import lv from "./locales/lv.json";
import ne from "./locales/ne.json";
import ps from "./locales/ps.json";
import ru from "./locales/ru.json";
import sk from "./locales/sk.json";
import sq from "./locales/sq.json";
import ta from "./locales/ta.json";
import tl from "./locales/tl.json";
import tr from "./locales/tr.json";
import uk from "./locales/uk.json";

export const SUPPORTED_LANGUAGES = {
  en: { label: "English", nativeName: "English" },
  am: { label: "Amharic", nativeName: "አማርኛ" },
  ti: { label: "Tigrinya", nativeName: "ትግርኛ" },
  so: { label: "Somali", nativeName: "Soomaali" },
  ar: { label: "Arabic", nativeName: "العربية" },
  bg: { label: "Bulgarian", nativeName: "Български" },
  bn: { label: "Bengali", nativeName: "বাংলা" },
  es: { label: "Spanish", nativeName: "Español" },
  it: { label: "Italian", nativeName: "Italiano" },
  pa: { label: "Punjabi", nativeName: "ਪੰਜਾਬੀ" },
  pl: { label: "Polish", nativeName: "Polski" },
  pt: { label: "Portuguese", nativeName: "Português" },
  ro: { label: "Romanian", nativeName: "Română" },
  ur: { label: "Urdu", nativeName: "اردو" },
  zh: { label: "Chinese", nativeName: "中文" },
  cs: { label: "Czech", nativeName: "Čeština" },
  dr: { label: "Dari", nativeName: "دری" },
  el: { label: "Greek", nativeName: "Ελληνικά" },
  fa: { label: "Persian", nativeName: "فارسی" },
  fr: { label: "French", nativeName: "Français" },
  gu: { label: "Gujarati", nativeName: "ગુજરાતી" },
  hi: { label: "Hindi", nativeName: "हिन्दी" },
  hu: { label: "Hungarian", nativeName: "Magyar" },
  ku: { label: "Kurdish", nativeName: "کوردی" },
  lv: { label: "Latvian", nativeName: "Latviešu" },
  ne: { label: "Nepali", nativeName: "नेपाली" },
  ps: { label: "Pashto", nativeName: "پښتو" },
  ru: { label: "Russian", nativeName: "Русский" },
  sk: { label: "Slovak", nativeName: "Slovenčina" },
  sq: { label: "Albanian", nativeName: "Shqip" },
  ta: { label: "Tamil", nativeName: "தமிழ்" },
  tl: { label: "Filipino", nativeName: "Filipino" },
  tr: { label: "Turkish", nativeName: "Türkçe" },
  uk: { label: "Ukrainian", nativeName: "Українська" },
} as const;

export type SupportedLanguage = keyof typeof SUPPORTED_LANGUAGES;

const resources = {
  en: { translation: en },
  am: { translation: am },
  ti: { translation: ti },
  so: { translation: so },
  ar: { translation: ar },
  bg: { translation: bg },
  bn: { translation: bn },
  es: { translation: es },
  it: { translation: it },
  pa: { translation: pa },
  pl: { translation: pl },
  pt: { translation: pt },
  ro: { translation: ro },
  ur: { translation: ur },
  zh: { translation: zh },
  cs: { translation: cs },
  dr: { translation: dr },
  el: { translation: el },
  fa: { translation: fa },
  fr: { translation: fr },
  gu: { translation: gu },
  hi: { translation: hi },
  hu: { translation: hu },
  ku: { translation: ku },
  lv: { translation: lv },
  ne: { translation: ne },
  ps: { translation: ps },
  ru: { translation: ru },
  sk: { translation: sk },
  sq: { translation: sq },
  ta: { translation: ta },
  tl: { translation: tl },
  tr: { translation: tr },
  uk: { translation: uk },
};

i18n.use(initReactI18next).init({
  resources,
  lng: "en",
  fallbackLng: "en",
  interpolation: {
    escapeValue: false,
  },
  compatibilityJSON: "v4",
});

export default i18n;
