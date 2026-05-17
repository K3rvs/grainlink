import React from "react";
import { View } from "react-native";

export const FarmvilleBackground = ({ isDarkMode }: { isDarkMode: boolean }) => {
  if (isDarkMode) {
    return (
      <View
        key="dark-bg"
        className="absolute top-0 left-0 right-0 bottom-0 bg-[#0B0F19] overflow-hidden"
      >
        <View key="star-1" className="absolute top-10 left-10 w-1.5 h-1.5 bg-white rounded-full animate-pulse" />
        <View key="star-2" className="absolute top-20 left-1/4 w-2 h-2 bg-blue-100 rounded-full animate-pulse opacity-80" />
        <View key="star-3" className="absolute top-12 right-24 w-1 h-1 bg-white rounded-full animate-pulse opacity-90" />
        <View key="star-4" className="absolute top-32 right-1/3 w-2 h-2 bg-blue-50 rounded-full animate-pulse opacity-60" />
        <View key="star-5" className="absolute top-1/4 left-1/3 w-2.5 h-2.5 bg-white rounded-full animate-pulse opacity-70" />
        <View key="star-6" className="absolute top-1/3 right-1/4 w-1.5 h-1.5 bg-white rounded-full animate-pulse opacity-80" />
        <View key="star-7" className="absolute top-1/2 left-1/5 w-1 h-1 bg-blue-100 rounded-full animate-pulse opacity-70" />
        <View key="star-8" className="absolute top-2/3 right-1/2 w-2 h-2 bg-white rounded-full animate-pulse opacity-90" />
        <View key="star-9" className="absolute top-3/4 left-3/4 w-1.5 h-1.5 bg-white rounded-full animate-pulse opacity-60" />
        <View key="star-10" className="absolute top-16 left-1/2 w-1 h-1 bg-white rounded-full animate-pulse opacity-80" />

        <View
          className="absolute top-16 right-10 w-28 h-28 bg-stone-300 rounded-full items-center justify-center overflow-hidden"
          style={{
            shadowColor: "#E2E8F0",
            shadowOffset: { width: 0, height: 0 },
            shadowOpacity: 0.6,
            shadowRadius: 40,
            elevation: 20,
          }}
        >
          <View className="absolute top-0 left-2 w-[100px] h-[100px] bg-stone-200 rounded-full" />
          <View className="absolute top-5 left-8 w-6 h-6 bg-stone-400 rounded-full opacity-70" />
          <View className="absolute top-14 left-12 w-10 h-10 bg-stone-400 rounded-full opacity-50" />
          <View className="absolute top-10 right-5 w-5 h-5 bg-stone-400 rounded-full opacity-60" />
        </View>

        <View className="absolute top-24 left-[10%] opacity-40">
          <View className="absolute top-8 left-0 w-48 h-16 bg-[#1E293B] rounded-full" />
          <View className="absolute top-6 left-0 w-48 h-16 bg-[#334155] rounded-full" />
          <View className="absolute top-0 left-8 w-24 h-24 bg-[#334155] rounded-full" />
          <View className="absolute top-2 left-24 w-20 h-20 bg-[#334155] rounded-full" />
        </View>
      </View>
    );
  }
  return (
    <View
      key="light-bg"
      className="absolute top-0 left-0 right-0 bottom-0 bg-[#7DD3FC] overflow-hidden"
    >
      <View
        className="absolute top-16 left-10 w-32 h-32 bg-orange-400 rounded-full items-center justify-center"
        style={{
          shadowColor: "#FEF08A",
          shadowOffset: { width: 0, height: 0 },
          shadowOpacity: 1,
          shadowRadius: 40,
          elevation: 20,
        }}
      >
        <View className="absolute top-1 left-2 w-[116px] h-[116px] bg-yellow-400 rounded-full" />
        <View className="absolute top-3 left-4 w-[100px] h-[100px] bg-yellow-300 rounded-full" />
        <View className="absolute top-6 left-8 w-16 h-16 bg-yellow-100 rounded-full opacity-80" />
      </View>

      <View className="absolute top-20 right-[10%]">
        <View className="absolute top-8 left-0 w-48 h-16 bg-sky-200 rounded-full" />
        <View className="absolute top-6 left-0 w-48 h-16 bg-white rounded-full" />
        <View className="absolute top-0 left-8 w-24 h-24 bg-white rounded-full" />
        <View className="absolute top-2 left-24 w-20 h-20 bg-white rounded-full" />
      </View>
      <View className="absolute top-36 left-[20%] opacity-80">
        <View className="absolute top-6 left-0 w-36 h-12 bg-sky-200 rounded-full" />
        <View className="absolute top-4 left-0 w-36 h-12 bg-white rounded-full" />
        <View className="absolute top-0 left-6 w-16 h-16 bg-white rounded-full" />
        <View className="absolute top-2 left-16 w-14 h-14 bg-white rounded-full" />
      </View>
    </View>
  );
};