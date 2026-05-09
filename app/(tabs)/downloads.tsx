import { useAppContext } from "@/context/AppContext";
import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function DownloadsScreen() {
  const { isDarkMode } = useAppContext();

  return (
    <SafeAreaView className={`flex-1 ${isDarkMode ? "bg-black" : "bg-white"}`}>
      <View
        className={`p-4 border-b ${isDarkMode ? "border-gray-800" : "border-gray-200"}`}
      >
        <Text
          className={`text-2xl font-bold ${isDarkMode ? "text-white" : "text-black"}`}
        >
          Downloads
        </Text>
      </View>

      <View className="flex-1 justify-center items-center p-4">
        <View
          className={`p-6 rounded-full mb-6 ${isDarkMode ? "bg-gray-900" : "bg-gray-100"}`}
        >
          <Feather
            name="download"
            size={48}
            color={isDarkMode ? "#6B7280" : "#9CA3AF"}
          />
        </View>
        <Text
          className={`text-xl font-bold mb-2 ${isDarkMode ? "text-white" : "text-gray-800"}`}
        >
          No downloads yet
        </Text>
        <Text
          className={`text-center mb-8 px-4 ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}
        >
          Movies and shows you download will appear here for offline viewing.
        </Text>

        <TouchableOpacity
          className="bg-red-600 py-3 px-8 rounded-lg flex-row items-center"
          onPress={() => router.push("/")}
        >
          <Text className="text-white font-bold text-base">
            Find Something to Download
          </Text>
        </TouchableOpacity>
      </View>

      {/* Storage Info Section */}
      <View
        className={`p-6 border-t ${isDarkMode ? "border-gray-800 bg-gray-900" : "border-gray-200 bg-gray-50"}`}
      >
        <TouchableOpacity className="flex-row justify-between items-center mb-4">
          <View className="flex-row items-center gap-3">
            <Feather
              name="settings"
              size={20}
              color={isDarkMode ? "#9CA3AF" : "#4B5563"}
            />
            <Text
              className={`font-semibold ${isDarkMode ? "text-gray-300" : "text-gray-700"}`}
            >
              Smart Downloads
            </Text>
          </View>
          <Feather
            name="chevron-right"
            size={20}
            color={isDarkMode ? "#9CA3AF" : "#4B5563"}
          />
        </TouchableOpacity>
        <View className="flex-row items-center gap-3">
          <Feather
            name="hard-drive"
            size={20}
            color={isDarkMode ? "#9CA3AF" : "#4B5563"}
          />
          <Text
            className={`text-sm ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}
          >
            24.5 GB free of 128 GB
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}
