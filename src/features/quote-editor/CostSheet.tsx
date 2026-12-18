import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { endpoints } from "@/api";
import { qk } from "@/api/query";
import { useT } from "@/i18n";
import { EMPTY_COST, computeCost, costInputsOf, type CostInputs } from "@/lib/costing";
import { formatBdt } from "@/lib/money";
import { colors, radius, space, text } from "@/theme";
import { Button } from "@/ui";
import { Field, FieldRow, Sheet, TotalLine } from "@/ui/forms";
import { toNumber } from "./state";

export type CostResultPick = { quantity: string; unitCost: string; rate: string | null; costCalc: CostInputs };

/** The website's printing cost calculator (same formula, src/lib/costing.ts). Admins only. */
export function CostSheet({
  visible,
  title,
  quantity,
  saved,
  onUse,
  onClose,
}: {
  visible: boolean;
  title: string;
  quantity: string;
  saved: unknown;
  onUse: (r: CostResultPick) => void;
  onClose: () => void;
}) {
  const t = useT();
  const papers = useQuery({ queryKey: qk.paperPrices, queryFn: endpoints.paperPrices, enabled: visible });
  const [c, setC] = useState<CostInputs>(EMPTY_COST);
  const [margin, setMargin] = useState("30");
  const [paperOpen, setPaperOpen] = useState(false);

  // Each time the sheet opens (or what it opens on changes), start from the saved inputs.
  // Done during render rather than in an effect, so there is no extra render with old values.
  const [openedOn, setOpenedOn] = useState<{ visible: boolean; saved: unknown; quantity: string } | null>(null);
  if (!openedOn || openedOn.visible !== visible || openedOn.saved !== saved || openedOn.quantity !== quantity) {
    setOpenedOn({ visible, saved, quantity });
    if (visible) setC({ ...(costInputsOf(saved) ?? EMPTY_COST), quantity: quantity || costInputsOf(saved)?.quantity || "" });
  }

  const r = useMemo(() => computeCost(c), [c]);
  const m = Math.min(95, Math.max(0, toNumber(margin)));
  const price = r.perPiece ? Math.round((r.perPiece / (1 - m / 100)) * 100) / 100 : 0;
  const set = (k: keyof CostInputs) => (v: string) => setC((x) => ({ ...x, [k]: v }));
  const paper = papers.data?.papers.find((p) => p.id === c.paperId);

  return (
    <Sheet
      visible={visible}
      title={t("Cost calculator")}
      onClose={onClose}
      tall
      footer={
        <>
          <View style={{ flex: 1 }}>
            <Button kind="outline" label={t("Use cost only")} disabled={!r.perPiece} onPress={() => onUse({ quantity: c.quantity, unitCost: String(r.perPiece), rate: null, costCalc: c })} />
          </View>
          <View style={{ flex: 1 }}>
            <Button label={t("Use {v} a piece", { v: formatBdt(price, 2) })} disabled={!price} onPress={() => onUse({ quantity: c.quantity, unitCost: String(r.perPiece), rate: String(price), costCalc: c })} />
          </View>
        </>
      }
    >
      <Text style={text.sub}>{title} · {t("My cost is never printed or shown to staff.")}</Text>
      <FieldRow>
        <Field label={t("Quantity")} value={c.quantity} onChange={set("quantity")} keyboard="numeric" />
        <Field label={t("Pages / piece")} value={c.pagesPerPiece} onChange={set("pagesPerPiece")} keyboard="numeric" />
        <Field label={t("Pages / sheet")} value={c.upsPerSheet} onChange={set("upsPerSheet")} keyboard="numeric" />
      </FieldRow>
      <FieldRow>
        <Field label={t("Wastage %")} value={c.wastagePercent} onChange={set("wastagePercent")} keyboard="numeric" />
        <Field label={t("Colours")} value={c.colours} onChange={set("colours")} keyboard="numeric" />
        <Field label={t("Sides")} value={c.sides} onChange={set("sides")} keyboard="numeric" />
      </FieldRow>
      <View style={{ gap: 4 }}>
        <Text style={text.label}>{t("Paper")}</Text>
        <Pressable onPress={() => setPaperOpen(!paperOpen)} accessibilityRole="button" style={{ minHeight: 48, borderWidth: 1, borderColor: colors.field, borderRadius: 12, padding: 12 }}>
          <Text style={text.body}>{paper ? `${paper.label} · ${formatBdt(paper.pricePerSheet, 2)} ${t("a sheet")}` : t("Choose paper, or type the sheet price below")}</Text>
        </Pressable>
        {paperOpen
          ? (papers.data?.papers ?? []).map((p) => (
              <Pressable
                key={p.id}
                onPress={() => {
                  setC((x) => ({ ...x, paperId: p.id, pricePerSheet: String(p.pricePerSheet) }));
                  setPaperOpen(false);
                }}
                accessibilityRole="button"
                style={{ paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.lineSoft }}
              >
                <Text style={text.body}>
                  {p.label} · {formatBdt(p.pricePerSheet, 2)}
                </Text>
              </Pressable>
            ))
          : null}
      </View>
      <FieldRow>
        <Field label={t("Price a sheet")} value={c.pricePerSheet} onChange={(v) => setC((x) => ({ ...x, pricePerSheet: v, paperId: "" }))} keyboard="decimal-pad" />
        <Field label={t("Plate / colour")} value={c.platePerColour} onChange={set("platePerColour")} keyboard="decimal-pad" />
      </FieldRow>
      <FieldRow>
        <Field label={t("Print / 1,000")} value={c.printPer1000} onChange={set("printPer1000")} keyboard="decimal-pad" />
        <Field label={t("Lamination / sheet")} value={c.laminationPerSheet} onChange={set("laminationPerSheet")} keyboard="decimal-pad" />
      </FieldRow>
      <FieldRow>
        <Field label={t("Binding / pc")} value={c.bindingPerPiece} onChange={set("bindingPerPiece")} keyboard="decimal-pad" />
        <Field label={t("Other / pc")} value={c.otherPerPiece} onChange={set("otherPerPiece")} keyboard="decimal-pad" />
        <Field label={t("Delivery, one-off")} value={c.fixedTotal} onChange={set("fixedTotal")} keyboard="decimal-pad" />
      </FieldRow>
      <View style={{ backgroundColor: colors.canvas, borderRadius: radius.lg, padding: 14 }}>
        <TotalLine label={t("{n} sheets of paper", { n: r.sheets.toLocaleString("en-IN") })} value={formatBdt(r.paper)} />
        <TotalLine label={t("Plates")} value={formatBdt(r.plates)} />
        <TotalLine label={t("Printing")} value={formatBdt(r.printing)} />
        {r.lamination ? <TotalLine label={t("Lamination")} value={formatBdt(r.lamination)} /> : null}
        <TotalLine label={t("Binding, other, delivery")} value={formatBdt(r.binding + r.other)} />
        <View style={{ height: 1, backgroundColor: colors.field, marginVertical: 6 }} />
        <TotalLine label={t("Cost of the job")} value={formatBdt(r.total)} strong />
        <TotalLine label={t("Cost per piece")} value={formatBdt(r.perPiece, 2)} strong color={colors.brand} />
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", gap: space.sm }}>
        <View style={{ width: 110 }}>
          <Field label={t("Margin %")} value={margin} onChange={setMargin} keyboard="numeric" />
        </View>
        <Text style={[text.body, { flex: 1, textAlign: "right" }]}>
          {t("Price with margin")} <Text style={{ fontWeight: "700" }}>{formatBdt(price, 2)}</Text>
        </Text>
      </View>
    </Sheet>
  );
}
