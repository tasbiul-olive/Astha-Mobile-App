import Ionicons from "@expo/vector-icons/Ionicons";
import { Tabs } from "expo-router";
import type { ComponentProps } from "react";
import { useT } from "@/i18n";
import { colors } from "@/theme";

type IconName = ComponentProps<typeof Ionicons>["name"];

const tabIcon =
  (outline: IconName, filled: IconName) =>
  ({ focused, color, size }: { focused: boolean; color: string; size: number }) => <Ionicons name={focused ? filled : outline} size={size} color={color} />;

/** Five tabs, as in the design: Today, Quotes, Jobs, Money, More. */
export default function TabsLayout() {
  const t = useT();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.brand,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelStyle: { fontSize: 11, fontWeight: "600" },
        tabBarStyle: { backgroundColor: colors.white, borderTopColor: colors.line },
      }}
    >
      <Tabs.Screen name="index" options={{ title: t("Today"), tabBarIcon: tabIcon("home-outline", "home") }} />
      <Tabs.Screen name="quotes" options={{ title: t("Quotes"), tabBarIcon: tabIcon("document-text-outline", "document-text") }} />
      <Tabs.Screen name="jobs" options={{ title: t("Jobs"), tabBarIcon: tabIcon("briefcase-outline", "briefcase") }} />
      <Tabs.Screen name="money" options={{ title: t("Money"), tabBarIcon: tabIcon("wallet-outline", "wallet") }} />
      <Tabs.Screen name="more" options={{ title: t("More"), tabBarIcon: tabIcon("grid-outline", "grid") }} />
    </Tabs>
  );
}
