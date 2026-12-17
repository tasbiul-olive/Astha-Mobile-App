import { formatBdt, formatBdtShort } from "@/lib/money";

test("lakh grouping", () => {
  expect(formatBdt(1450000)).toBe("৳14,50,000");
  expect(formatBdt(290)).toBe("৳290");
  expect(formatBdt(1000)).toBe("৳1,000");
  expect(formatBdt(175.44, 2)).toBe("৳175.44");
  expect(formatBdt(12345678)).toBe("৳1,23,45,678");
  expect(formatBdt(-435000)).toBe("−৳4,35,000");
});

test("short form", () => {
  expect(formatBdtShort(1840000)).toBe("৳18.4 L");
  expect(formatBdtShort(1800000)).toBe("৳18 L");
  expect(formatBdtShort(14200000)).toBe("৳1.42 Cr");
  expect(formatBdtShort(86400)).toBe("৳86,400");
});
