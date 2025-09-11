export default {
  expo: {
    name: "TheCueRoom",
    slug: "thecueroom",
    version: "1.0.0",
    orientation: "portrait",
    icon: "./assets/icon.png",
    userInterfaceStyle: "dark",
    splash: {
      image: "./assets/splash.png", 
      resizeMode: "contain",
      backgroundColor: "#0A0A0A"
    },
    assetBundlePatterns: [
      "**/*"
    ],
    ios: {
      supportsTablet: true,
      bundleIdentifier: "com.thecueroom.app"
    },
    android: {
      adaptiveIcon: {
        foregroundImage: "./assets/adaptive-icon.png",
        backgroundColor: "#0A0A0A"
      },
      package: "com.thecueroom.app"
    },
    web: {
      favicon: "./assets/favicon.png"
    },
    extra: {
      eas: {
        projectId: process.env.EAS_PROJECT_ID || "your-project-id"
      }
    },
    plugins: [
      "expo-font"
    ]
  }
};
