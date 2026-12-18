import { useMutation, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Alert, Share, Text, View } from "react-native";
import { endpoints } from "@/api";
import { errorMessage } from "@/api/client";
import { useT } from "@/i18n";
import { email, whatsapp } from "@/lib/contact";
import { colors, space, text } from "@/theme";
import { Button, ErrorView, Loading } from "@/ui";
import { Field, Sheet } from "@/ui/forms";

/**
 * Send a quotation or a bill: WhatsApp, email (from the server with the Word file, or the
 * phone's mail app), the phone's share menu, or just the link. The server makes the link.
 */
export function SendSheet({ kind, id, visible, onClose }: { kind: "quotation" | "bill"; id: string; visible: boolean; onClose: () => void }) {
  const t = useT();
  const info = useQuery({
    queryKey: ["send", kind, id],
    queryFn: () => (kind === "quotation" ? endpoints.sendQuote(id) : endpoints.sendBill(id)),
    enabled: visible,
    staleTime: 0,
    retry: false,
  });
  const [message, setMessage] = useState("");
  const [phone, setPhone] = useState("");
  const [to, setTo] = useState("");
  // Fill the fields each time the server sends new details (during render, not in an effect).
  const [filledFrom, setFilledFrom] = useState<typeof info.data>(undefined);
  if (info.data && info.data !== filledFrom) {
    setFilledFrom(info.data);
    setMessage(info.data.message);
    setPhone(info.data.phone);
    setTo(info.data.email);
  }

  const sendEmail = useMutation({
    mutationFn: () => endpoints.emailQuote(id, { to, subject: info.data?.emailSubject ?? "", message }),
    onSuccess: () => {
      Alert.alert(t("Email sent"));
      onClose();
    },
    onError: (e) => Alert.alert(t("Email not sent"), errorMessage(e)),
  });

  return (
    <Sheet visible={visible} title={t(kind === "quotation" ? "Send quotation" : "Send bill")} onClose={onClose} tall>
      {info.isPending ? (
        <Loading />
      ) : info.isError ? (
        <ErrorView error={info.error} onRetry={() => info.refetch()} retryLabel={t("Try again")} />
      ) : (
        <>
          <Field label={t("Message")} value={message} onChange={setMessage} multiline />
          <Field label={t("WhatsApp number")} value={phone} onChange={setPhone} keyboard="phone-pad" />
          <Button icon="logo-whatsapp" label={t("Send on WhatsApp")} disabled={!phone} onPress={() => whatsapp(phone, message)} />
          <Field label={t("Email")} value={to} onChange={setTo} keyboard="email-address" />
          <View style={{ flexDirection: "row", gap: space.sm }}>
            {kind === "quotation" && info.data.canEmail ? (
              <View style={{ flex: 1 }}>
                <Button kind="outline" icon="mail-outline" label={t("Email with file")} busy={sendEmail.isPending} disabled={!to} onPress={() => sendEmail.mutate()} />
              </View>
            ) : null}
            <View style={{ flex: 1 }}>
              <Button kind="ghost" icon="open-outline" label={t("Open in my email app")} disabled={!to} onPress={() => email(to, info.data.emailSubject, message)} />
            </View>
          </View>
          <Button kind="ghost" icon="share-outline" label={t("Share…")} onPress={() => Share.share({ message })} />
          <Text style={[text.sub, { color: colors.muted }]}>{t("The link opens without a login and works for {n} days.", { n: info.data.shareDays })}</Text>
        </>
      )}
    </Sheet>
  );
}
