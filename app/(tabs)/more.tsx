import { FarmvilleBackground } from "@/components/FarmvilleBackground";
import { useAppContext } from "@/context/AppContext";
import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import {
  Platform,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// ============================================================================
// [2] MoreContent Component
// ============================================================================
// Contains the main logic and UI for the "More" screen, which holds extra tools.
// Adapts its layout slightly depending on the platform passed as a prop.
function MoreContent({ platform }: { platform: "web" | "native" }) {
  // --- State Management ---
  const { isDarkMode } = useAppContext();
  const router = useRouter();

  // --- Theme Variables ---
  const cardBg = isDarkMode ? "bg-[#1C1917]/95" : "bg-[#FDFBF7]/95";
  const text = isDarkMode ? "text-stone-100" : "text-stone-800";
  const secondaryIconColor = isDarkMode ? "#A8A29E" : "#78350F";
  const borderStyle = isDarkMode
    ? "border-stone-700/50"
    : "border-emerald-200/60";

  // --- Render ---
  return (
    <SafeAreaView
      edges={["top"]}
      className={`flex-1 ${isDarkMode ? "bg-[#0B0F19]" : "bg-[#7DD3FC]"}`}
    >
      <FarmvilleBackground isDarkMode={isDarkMode} />

      {/* --- Header Section --- */}
      <View className={`px-4 pt-4 pb-4 ${platform === "web" ? "pl-20" : ""}`}>
        <Text
          className="text-3xl font-black text-white tracking-tight"
          style={{
            textShadowColor: "rgba(0,0,0,0.6)",
            textShadowOffset: { width: 1, height: 2 },
            textShadowRadius: 4,
          }}
        >
          More
        </Text>
        <Text
          className={`font-bold mt-1 mb-4 ${isDarkMode ? "text-emerald-300" : "text-emerald-100"}`}
          style={{
            textShadowColor: "rgba(0,0,0,0.5)",
            textShadowOffset: { width: 1, height: 1 },
            textShadowRadius: 2,
          }}
        >
          Explore additional tools
        </Text>
      </View>

      {/* --- Navigation Links --- */}
      <ScrollView className="px-4 flex-1" showsVerticalScrollIndicator={false}>
        <TouchableOpacity
          onPress={() => router.push("/operational-costs")}
          activeOpacity={0.7}
          className={`mb-5 rounded-[2rem] border border-l-8 ${isDarkMode ? "border-stone-700/50 border-l-rose-500 bg-stone-900/90" : "border-stone-200/60 border-l-rose-400 bg-white/95"} shadow-md backdrop-blur-md overflow-hidden`}
        >
          <View className="flex-row items-center justify-between p-4">
            <View className="flex-row items-center flex-1 pr-4">
              <View className={`w-14 h-14 rounded-2xl items-center justify-center mr-4 shadow-sm ${isDarkMode ? "bg-rose-900/40" : "bg-rose-100"}`}>
                <Feather name="trending-down" size={24} color={isDarkMode ? "#FB7185" : "#E11D48"} />
              </View>
              <View className="flex-1 px-2 overflow-hidden">
                <Text className={`font-black text-lg tracking-tight ${text}`} numberOfLines={1}>Operational Costs</Text>
                <Text className={`text-xs font-bold mt-0.5 ${isDarkMode ? "text-stone-400" : "text-stone-500"}`} numberOfLines={1}>Log and manage expenses</Text>
              </View>
            </View>
            <View className={`pl-4 border-l justify-center ${isDarkMode ? "border-stone-700/50" : "border-stone-200/60"}`}>
              <View className={`p-2 rounded-xl ${isDarkMode ? "bg-stone-800" : "bg-stone-100"}`}>
                <Feather name="chevron-right" size={20} color={isDarkMode ? "#A8A29E" : "#78716C"} />
              </View>
            </View>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => router.push("/directory")}
          activeOpacity={0.7}
          className={`mb-5 rounded-[2rem] border border-l-8 ${isDarkMode ? "border-stone-700/50 border-l-blue-500 bg-stone-900/90" : "border-stone-200/60 border-l-blue-400 bg-white/95"} shadow-md backdrop-blur-md overflow-hidden`}
        >
          <View className="flex-row items-center justify-between p-4">
            <View className="flex-row items-center flex-1 pr-4">
              <View className={`w-14 h-14 rounded-2xl items-center justify-center mr-4 shadow-sm ${isDarkMode ? "bg-blue-900/40" : "bg-blue-100"}`}>
                <Feather name="users" size={24} color={isDarkMode ? "#60A5FA" : "#2563EB"} />
              </View>
              <View className="flex-1 px-2 overflow-hidden">
                <Text className={`font-black text-lg tracking-tight ${text}`} numberOfLines={1}>Directory</Text>
                <Text className={`text-xs font-bold mt-0.5 ${isDarkMode ? "text-stone-400" : "text-stone-500"}`} numberOfLines={1}>CRM & Contacts</Text>
              </View>
            </View>
            <View className={`pl-4 border-l justify-center ${isDarkMode ? "border-stone-700/50" : "border-stone-200/60"}`}>
              <View className={`p-2 rounded-xl ${isDarkMode ? "bg-stone-800" : "bg-stone-100"}`}>
                <Feather name="chevron-right" size={20} color={isDarkMode ? "#A8A29E" : "#78716C"} />
              </View>
            </View>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => router.push("/profile")}
          activeOpacity={0.7}
          className={`mb-6 rounded-[2rem] border border-l-8 ${isDarkMode ? "border-stone-700/50 border-l-indigo-500 bg-stone-900/90" : "border-stone-200/60 border-l-indigo-400 bg-white/95"} shadow-md backdrop-blur-md overflow-hidden`}
        >
          <View className="flex-row items-center justify-between p-4">
            <View className="flex-row items-center flex-1 pr-4">
              <View className={`w-14 h-14 rounded-2xl items-center justify-center mr-4 shadow-sm ${isDarkMode ? "bg-indigo-900/40" : "bg-indigo-100"}`}>
                <Feather name="settings" size={24} color={isDarkMode ? "#A5B4FC" : "#4F46E5"} />
              </View>
              <View className="flex-1 px-2 overflow-hidden">
                <Text className={`font-black text-lg tracking-tight ${text}`} numberOfLines={1}>Profile & Settings</Text>
                <Text className={`text-xs font-bold mt-0.5 ${isDarkMode ? "text-stone-400" : "text-stone-500"}`} numberOfLines={1}>App preferences & Admin tools</Text>
              </View>
            </View>
            <View className={`pl-4 border-l justify-center ${isDarkMode ? "border-stone-700/50" : "border-stone-200/60"}`}>
              <View className={`p-2 rounded-xl ${isDarkMode ? "bg-stone-800" : "bg-stone-100"}`}>
                <Feather name="chevron-right" size={20} color={isDarkMode ? "#A8A29E" : "#78716C"} />
              </View>
            </View>
          </View>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

// ============================================================================
// [3] Main More Screen Component
// ============================================================================
// Determines the platform and renders the MoreContent appropriately.
export default function MoreScreen() {
  if (Platform.OS === "web") {
    return <MoreContent platform="web" />;
  } else if (Platform.OS === "android" || Platform.OS === "ios") {
    return <MoreContent platform="native" />;
  }
  return null;
}
