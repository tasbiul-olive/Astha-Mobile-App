import { useRouter } from "expo-router";
import { useState } from "react";
import { useAuth } from "@/auth/store";
import { useT } from "@/i18n";
import { useOutbox } from "@/offline/outbox";
import { hasOld, itemsOf } from "@/offline/outbox-logic";
import { colors } from "@/theme";
import { Card, Row } from "@/ui";

/** Today's line "N saved on this phone, not sent yet"; nothing when the outbox is empty. */
export function OutboxLine() {
  const t = useT();
  const router = useRouter();
  const userId = useAuth((s) => s.user?.id);
  const all = useOutbox((s) => s.items);
  // The time Today opened is enough for the "waited more than 3 days" note.
  const [now] = useState(() => Date.now());
  const items = itemsOf(all, userId);
  if (!items.length) return null;
  const failed = items.filter((i) => i.state === "failed").length;
  const old = hasOld(all, userId, now);
  const sub = failed ? t("{n} couldn't be sent: open to fix", { n: failed }) : old ? t("Some have waited more than 3 days. Connect to the internet to send them.") : t("They are sent when you're online.");
  return (
    <Card>
      <Row
        title={t("{n} saved on this phone, not sent yet", { n: items.length })}
        sub={sub}
        subColor={failed || old ? colors.danger : undefined}
        onPress={() => router.push("/outbox")}
        last
      />
    </Card>
  );
}
