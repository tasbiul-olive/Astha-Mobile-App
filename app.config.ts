import type { ConfigContext, ExpoConfig } from "expo/config";

/**
 * app.json, plus the one setting that has to come from the build's environment: the Firebase
 * file Android needs for push alerts. It is not in the repo (.gitignore); EAS gives it to the
 * build as the file variable GOOGLE_SERVICES_JSON (docs/knowledge-base/release.md).
 */
export default ({ config }: ConfigContext): ExpoConfig => ({
  ...(config as ExpoConfig),
  android: {
    ...config.android,
    ...(process.env.GOOGLE_SERVICES_JSON ? { googleServicesFile: process.env.GOOGLE_SERVICES_JSON } : {}),
  },
});
