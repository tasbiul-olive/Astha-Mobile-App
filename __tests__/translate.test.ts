import { translate } from "@/i18n/translate";

test("English is the key; Bangla from the web and phone words; unknown stays English", () => {
  expect(translate("en", "Today")).toBe("Today");
  expect(translate("bn", "Today")).toBe("আজ");
  expect(translate("bn", "Bills overdue")).toBe("মেয়াদ পেরোনো বিল"); // from the web's bn.ts
  expect(translate("bn", "Something new")).toBe("Something new");
});

test("fills {name}", () => {
  expect(translate("en", "Good morning, {name}", { name: "Rahim" })).toBe("Good morning, Rahim");
  expect(translate("bn", "{n} days late", { n: 3 })).toBe("3 দিন দেরি");
});
