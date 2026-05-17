import { FarmvilleBackground } from "@/components/FarmvilleBackground";
import { useAppContext } from "@/context/AppContext";
import { Link, Stack } from "expo-router";
import { Text, TouchableOpacity, View } from "react-native";

// ============================================================================
// [1] NotFoundScreen Component
// ============================================================================
// Displays a fallback screen for unresolved or invalid routes.
export default function NotFoundScreen() {
  // --- State Management ---
  const { isDarkMode } = useAppContext();

  // --- Render ---
  return (
    <>
      <Stack.Screen options={{ title: "Oops!", headerShown: false }} />
      <View
        className={`flex-1 items-center justify-center p-5 ${isDarkMode ? "bg-[#0B0F19]" : "bg-[#7DD3FC]"}`}
      >
        <FarmvilleBackground isDarkMode={isDarkMode} />
        <View
          className={`p-8 rounded-[2rem] items-center justify-center z-10 border ${isDarkMode ? "bg-[#1C1917]/90 border-stone-700/50" : "bg-[#FDFBF7]/90 border-emerald-200/60"} shadow-2xl`}
        >
          <Text
            className={`text-2xl font-black mb-6 ${isDarkMode ? "text-stone-100" : "text-stone-800"}`}
          >
            This screen doesn't exist.
          </Text>
          <Link href="/" asChild>
            <TouchableOpacity className="bg-emerald-600 px-6 py-4 rounded-2xl shadow-lg">
              <Text className="text-white font-bold text-base">
                Go to home screen!
              </Text>
            </TouchableOpacity>
          </Link>
        </View>
      </View>
    </>
  );
}
