// Capacitor shell for the Petals web app — web build stays the source of
// truth (`npm run build` → `dist/`). Native projects are created later with:
//   npm i @capacitor/core @capacitor/cli @capacitor/android @capacitor/ios
//   npx cap add android && npx cap add ios && npx cap sync
// NOTE: intentionally dependency-free so `npm run typecheck` stays green
// before Capacitor is installed. Change `unknown` to `CapacitorConfig`
// after installing `@capacitor/cli`.
const config: unknown = {
  appId: "com.petals.learn",
  appName: "Petals",
  webDir: "dist",
  backgroundColor: "#FFF7F8",
  server: {
    androidScheme: "https",
  },
  android: {
    allowMixedContent: false,
  },
};

export default config;
