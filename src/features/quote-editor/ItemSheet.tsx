import { useState } from "react";
import { Text, View } from "react-native";
import { useT } from "@/i18n";
import { formatBdt } from "@/lib/money";
import { colors, text } from "@/theme";
import { Button } from "@/ui";
import { Field, FieldRow, Sheet } from "@/ui/forms";
import { CostSheet } from "./CostSheet";
import { lineAmount, type EditItem } from "./state";

/** Add or change one item. Admins also see "My cost" and the cost calculator. */
export function ItemSheet({
  item,
  isAdmin,
  onSave,
  onDelete,
  onClose,
}: {
  item: EditItem | null;
  isAdmin: boolean;
  onSave: (it: EditItem) => void;
  onDelete: (key: string) => void;
  onClose: () => void;
}) {
  const t = useT();
  const [it, setIt] = useState<EditItem | null>(item);
  const [costOpen, setCostOpen] = useState(false);
  // Opening the sheet on another item starts from that item (set during render, not in an effect).
  const [shownItem, setShownItem] = useState(item);
  if (shownItem !== item) {
    setShownItem(item);
    setIt(item);
  }
  if (!it) return null;
  const set = (k: keyof EditItem) => (v: string) =>
    // Changing the specification here drops the website's formatting for it.
    setIt((x) => (x ? { ...x, [k]: v, ...(k === "specification" ? { specDoc: null } : {}) } : x));

  return (
    <>
      <Sheet
        visible={!!item && !costOpen}
        title={it.title ? it.title : t("New item")}
        onClose={onClose}
        tall
        footer={
          <>
            <View style={{ flex: 1 }}>
              <Button kind="danger" label={t("Remove")} onPress={() => onDelete(it.key)} />
            </View>
            <View style={{ flex: 2 }}>
              <Button label={t("Done")} disabled={!it.title.trim()} onPress={() => onSave(it)} />
            </View>
          </>
        }
      >
        <Field label={t("Item")} value={it.title} onChange={set("title")} placeholder={t("e.g. Wall calendar 2027")} />
        <Field
          label={t("Specification")}
          value={it.specification}
          onChange={set("specification")}
          multiline
          hint={it.specDoc ? t("Formatted on the website. Changing it here keeps the words, not the formatting.") : undefined}
        />
        <FieldRow>
          <Field label={t("Quantity")} value={it.quantity} onChange={set("quantity")} keyboard="decimal-pad" />
          <Field label={t("Unit")} value={it.unit} onChange={set("unit")} />
        </FieldRow>
        <FieldRow>
          <Field label={t("Rate (৳)")} value={it.rate} onChange={set("rate")} keyboard="decimal-pad" money />
          {isAdmin ? <Field label={t("My cost (৳)")} value={it.unitCost} onChange={set("unitCost")} keyboard="decimal-pad" /> : null}
        </FieldRow>
        {isAdmin ? <Button kind="outline" icon="calculator-outline" label={t("Cost calculator")} onPress={() => setCostOpen(true)} /> : null}
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          <Text style={text.sub}>{t("Amount")}</Text>
          <Text style={[text.row, { fontSize: 16, color: colors.ink }]}>{formatBdt(lineAmount(it))}</Text>
        </View>
      </Sheet>
      {isAdmin ? (
        <CostSheet
          visible={costOpen}
          title={it.title}
          quantity={it.quantity}
          saved={it.costCalc}
          onClose={() => setCostOpen(false)}
          onUse={(r) => {
            setIt((x) => (x ? { ...x, quantity: r.quantity || x.quantity, unitCost: r.unitCost, rate: r.rate ?? x.rate, costCalc: r.costCalc } : x));
            setCostOpen(false);
          }}
        />
      ) : null}
    </>
  );
}
