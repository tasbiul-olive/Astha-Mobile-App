import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { translate, type Lang, type Vars } from "./translate";

export { translate, type Lang, type Vars };

type LangState = { lang: Lang; setLang: (l: Lang) => void };

/** The chosen language, kept on the phone between launches. */
export const useLangStore = create<LangState>()(
  persist((set) => ({ lang: "en", setLang: (lang) => set({ lang }) }), {
    name: "astha-lang",
    storage: createJSONStorage(() => AsyncStorage),
  }),
);

/** `const t = useT(); t("Today")`. Re-renders when the language changes. */
export function useT() {
  const lang = useLangStore((s) => s.lang);
  return (key: string, vars?: Vars) => translate(lang, key, vars);
}
