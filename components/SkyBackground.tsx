import React from "react";
import { View } from "react-native";

// ============================================================================
// SkyBackground Component
// ============================================================================
// Renders an animated, sky-themed environmental background.
// Specifically tailored for the aesthetic of the Login screen.
export const SkyBackground = ({ isDarkMode }: { isDarkMode: boolean }) => {
  if (isDarkMode) {
    return (
      <View key="dark-bg" className="absolute top-0 left-0 right-0 bottom-0 bg-[#0B0F19] overflow-hidden">
        {/* Enhanced Glowing Stars */}
        <View className="absolute top-[12%] left-[15%] items-center justify-center animate-pulse">
          <View className="absolute w-5 h-[2px] bg-white/40 rounded-full" />
          <View className="absolute w-[2px] h-5 bg-white/40 rounded-full" />
          <View className="w-1.5 h-1.5 bg-white rounded-full" style={{ shadowColor: "#fff", shadowOpacity: 1, shadowRadius: 6, elevation: 5 }} />
        </View>
        <View className="absolute top-[35%] right-[20%] items-center justify-center animate-pulse opacity-80">
          <View className="absolute w-4 h-[1px] bg-blue-200/50 rounded-full" />
          <View className="absolute w-[1px] h-4 bg-blue-200/50 rounded-full" />
          <View className="w-1 h-1 bg-blue-100 rounded-full" style={{ shadowColor: "#BFDBFE", shadowOpacity: 0.8, shadowRadius: 4, elevation: 3 }} />
        </View>
        <View className="absolute top-[18%] right-[40%] items-center justify-center animate-pulse opacity-90">
          <View className="absolute w-6 h-[2px] bg-amber-100/30 rounded-full" />
          <View className="absolute w-[2px] h-6 bg-amber-100/30 rounded-full" />
          <View className="w-2 h-2 bg-amber-50 rounded-full" style={{ shadowColor: "#FEF3C7", shadowOpacity: 1, shadowRadius: 8, elevation: 6 }} />
        </View>
        
        {/* Background Dot Stars */}
        <View className="absolute top-[5%] left-[30%] w-1 h-1 bg-white rounded-full animate-pulse opacity-60" />
        <View className="absolute top-[20%] left-[5%] w-1.5 h-1.5 bg-blue-50 rounded-full animate-pulse opacity-50" />
        <View className="absolute top-[40%] left-[8%] w-1 h-1 bg-white rounded-full animate-pulse opacity-80" />
        <View className="absolute top-[10%] right-[10%] w-1.5 h-1.5 bg-white rounded-full animate-pulse opacity-70" />
        <View className="absolute top-[28%] right-[8%] w-1 h-1 bg-blue-100 rounded-full animate-pulse opacity-60" />
        <View className="absolute top-[45%] right-[30%] w-1.5 h-1.5 bg-white rounded-full animate-pulse opacity-40" />
        <View className="absolute top-[25%] left-[45%] w-1 h-1 bg-white rounded-full animate-pulse opacity-90" />
        <View className="absolute top-[55%] left-[20%] w-1.5 h-1.5 bg-amber-50 rounded-full animate-pulse opacity-50" />
        <View className="absolute top-[60%] right-[15%] w-1 h-1 bg-blue-50 rounded-full animate-pulse opacity-80" />
        <View className="absolute top-[75%] left-[10%] w-1.5 h-1.5 bg-white rounded-full animate-pulse opacity-60" />
        <View className="absolute top-[80%] right-[25%] w-1 h-1 bg-white rounded-full animate-pulse opacity-70" />

        {/* 3D Moon */}
        <View className="absolute top-16 right-10 w-28 h-28 bg-stone-300 rounded-full items-center justify-center overflow-hidden" style={{ shadowColor: "#E2E8F0", shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.6, shadowRadius: 40, elevation: 20 }}>
          <View className="absolute top-0 left-2 w-[100px] h-[100px] bg-stone-200 rounded-full" />
          <View className="absolute top-5 left-8 w-6 h-6 bg-stone-400 rounded-full opacity-70" />
          <View className="absolute top-14 left-12 w-10 h-10 bg-stone-400 rounded-full opacity-50" />
          <View className="absolute top-10 right-5 w-5 h-5 bg-stone-400 rounded-full opacity-60" />
        </View>

        {/* Night Clouds */}
        <View className="absolute top-24 left-[10%] opacity-40">
          <View className="absolute top-8 left-0 w-48 h-16 bg-[#1E293B] rounded-full" />
          <View className="absolute top-6 left-0 w-48 h-16 bg-[#334155] rounded-full" />
          <View className="absolute top-0 left-8 w-24 h-24 bg-[#334155] rounded-full" />
          <View className="absolute top-2 left-24 w-20 h-20 bg-[#334155] rounded-full" />
        </View>
        <View className="absolute top-44 right-[5%] opacity-30 scale-90">
          <View className="absolute top-8 left-0 w-48 h-16 bg-[#0F172A] rounded-full" />
          <View className="absolute top-6 left-0 w-48 h-16 bg-[#1E293B] rounded-full" />
          <View className="absolute top-0 left-8 w-24 h-24 bg-[#1E293B] rounded-full" />
          <View className="absolute top-2 left-24 w-20 h-20 bg-[#1E293B] rounded-full" />
        </View>
        <View className="absolute top-[40%] left-[25%] opacity-20 scale-125">
          <View className="absolute top-6 left-0 w-36 h-12 bg-[#0F172A] rounded-full" />
          <View className="absolute top-4 left-0 w-36 h-12 bg-[#1E293B] rounded-full" />
          <View className="absolute top-0 left-6 w-16 h-16 bg-[#1E293B] rounded-full" />
          <View className="absolute top-2 left-16 w-14 h-14 bg-[#1E293B] rounded-full" />
        </View>
      </View>
    );
  }
  return (
    <View key="light-bg" className="absolute top-0 left-0 right-0 bottom-0 bg-[#7DD3FC] overflow-hidden">
      {/* 3D Sun */}
      <View className="absolute top-16 left-10 w-32 h-32 bg-orange-400 rounded-full items-center justify-center" style={{ shadowColor: "#FEF08A", shadowOffset: { width: 0, height: 0 }, shadowOpacity: 1, shadowRadius: 40, elevation: 20 }}>
        <View className="absolute top-1 left-2 w-[116px] h-[116px] bg-yellow-400 rounded-full" />
        <View className="absolute top-3 left-4 w-[100px] h-[100px] bg-yellow-300 rounded-full" />
        <View className="absolute top-6 left-8 w-16 h-16 bg-yellow-100 rounded-full opacity-80" />
      </View>

      {/* Clouds */}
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
        <View className="absolute top-10 left-[45%] opacity-60 scale-75">
          <View className="absolute top-8 left-0 w-48 h-16 bg-sky-100 rounded-full" />
          <View className="absolute top-6 left-0 w-48 h-16 bg-white rounded-full" />
          <View className="absolute top-0 left-8 w-24 h-24 bg-white rounded-full" />
          <View className="absolute top-2 left-24 w-20 h-20 bg-white rounded-full" />
        </View>
        <View className="absolute top-52 right-[25%] opacity-90 scale-[1.15]">
          <View className="absolute top-6 left-0 w-40 h-14 bg-sky-200 rounded-full" />
          <View className="absolute top-4 left-0 w-40 h-14 bg-white rounded-full" />
          <View className="absolute top-0 left-6 w-20 h-20 bg-white rounded-full" />
          <View className="absolute top-2 left-20 w-16 h-16 bg-white rounded-full" />
        </View>
        <View className="absolute top-64 left-[5%] opacity-70 scale-90">
          <View className="absolute top-6 left-0 w-36 h-12 bg-sky-200 rounded-full" />
          <View className="absolute top-4 left-0 w-36 h-12 bg-white rounded-full" />
          <View className="absolute top-0 left-6 w-16 h-16 bg-white rounded-full" />
          <View className="absolute top-2 left-16 w-14 h-14 bg-white rounded-full" />
        </View>
    </View>
  );
};