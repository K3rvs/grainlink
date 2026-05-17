import { AppProvider, useAppContext } from "@/context/AppContext";
import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";
import {
  Stack,
  useRootNavigationState,
  useRouter,
  useSegments,
} from "expo-router";
import { useEffect } from "react";
import { ActivityIndicator, LogBox, View } from "react-native";
import {
  configureReanimatedLogger,
  ReanimatedLogLevel,
} from "react-native-reanimated";
import "../global.css";

LogBox.ignoreLogs(["props.pointerEvents is deprecated"]);

// Disable Reanimated's strict mode to suppress the "Writing to `value` during component render"
// warning caused by NativeWind v4 and React Navigation during theme toggles.
configureReanimatedLogger({
  level: ReanimatedLogLevel.warn,
  strict: false,
});

// ============================================================================
// [1] RootNavigation Component
// ============================================================================
// Manages global routing, theme injection, and authentication state barriers.
function RootNavigation() {
  // --- State Management ---
  const { isAuthenticated, isAuthLoaded, isDarkMode } = useAppContext();
  const router = useRouter();
  const segments = useSegments();
  const rootNavigationState = useRootNavigationState();

  // --- Authentication Barrier Effect ---
  useEffect(() => {
    if (!rootNavigationState?.key || !isAuthLoaded) return;

    const inAuthGroup = segments[0] === "login";

    if (!isAuthenticated && !inAuthGroup) {
      router.replace("/login");
    } else if (isAuthenticated && inAuthGroup) {
      router.replace("/");
    }
  }, [isAuthenticated, isAuthLoaded, segments, rootNavigationState?.key]);

  // --- Render ---
  // Prevent rendering the navigation stack until auth state is securely verified
  if (!isAuthLoaded) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: isDarkMode ? "#0B0F19" : "#7DD3FC",
        }}
      >
        <ActivityIndicator
          size="large"
          color={isDarkMode ? "#6EE7B7" : "#059669"}
        />
      </View>
    );
  }

  return (
    <ThemeProvider value={isDarkMode ? DarkTheme : DefaultTheme}>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: isDarkMode ? "#0B0F19" : "#7DD3FC" },
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="login" options={{ animation: "fade" }} />
        <Stack.Screen
          name="manage-users"
          options={{ animation: "slide_from_right" }}
        />
      </Stack>
    </ThemeProvider>
  );
}

// ============================================================================
// [2] RootLayout Component
// ============================================================================
// The topmost entry point of the Expo Router application, initializing Context.
export default function RootLayout() {
  return (
    <AppProvider>
      <RootNavigation />
    </AppProvider>
  );
}
