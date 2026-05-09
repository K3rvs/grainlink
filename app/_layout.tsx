import { AppProvider, useAppContext } from "@/context/AppContext";
import {
  Stack,
  useRootNavigationState,
  useRouter,
  useSegments,
} from "expo-router";
import { useEffect } from "react";
import "../global.css";

function RootNavigation() {
  const { isAuthenticated, isDarkMode } = useAppContext();
  const router = useRouter();
  const segments = useSegments();
  const rootNavigationState = useRootNavigationState();

  useEffect(() => {
    if (!rootNavigationState?.key) return;

    // Programmatically redirect users based on their auth status
    setTimeout(() => {
      if (!isAuthenticated && segments[0] !== "login") {
        router.replace("/login");
      } else if (isAuthenticated && segments[0] === "login") {
        router.replace("/");
      }
    }, 0);
  }, [isAuthenticated, segments, rootNavigationState?.key]);

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: isDarkMode ? "#000" : "#fff" },
      }}
    >
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="login" options={{ animation: "fade" }} />
      <Stack.Screen name="[id]" options={{ presentation: "modal" }} />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AppProvider>
      <RootNavigation />
    </AppProvider>
  );
}
