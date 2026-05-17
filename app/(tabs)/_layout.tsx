import { useAppContext } from "@/context/AppContext";
import { Feather } from "@expo/vector-icons";
import { Redirect, Tabs, usePathname, useRouter } from "expo-router";
import { useState } from "react";
import { Image, Platform, Text, TouchableOpacity, View } from "react-native";

import { FarmvilleBackground } from "@/components/FarmvilleBackground";

// ============================================================================
// [2] WebSidebar Component
// ============================================================================
// A custom collapsible navigation sidebar designed specifically for Desktop/Web.
// It replaces the traditional bottom tab bar to fully utilize horizontal screen space.
function WebSidebar() {
  // --- State Management ---
  const { isDarkMode } = useAppContext();
  const [isCollapsed, setIsCollapsed] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  // --- Theme Variables ---
  const iconColor = isDarkMode ? "#D1D5DB" : "#064E3B";
  const inactiveIconColor = isDarkMode ? "#A8A29E" : "#78716C";
  const textTheme = isDarkMode ? "text-stone-100" : "text-stone-800";
  const logoColor = isDarkMode ? "text-emerald-400" : "text-emerald-700";

  // --- Derived Navigation Items ---
  // Define navigation routes mapped to their respective icons and display labels
  const navItems = [
    { name: "index", label: "Dashboard", icon: "home" },
    { name: "milling-logs", label: "Milling Logs", icon: "trending-up" },
    { name: "grain-flows", label: "Grain Flows", icon: "download" },
    {
      name: "operational-costs",
      label: "Operational Costs",
      icon: "trending-down",
    },
    { name: "inventory", label: "Inventory", icon: "archive" },
    { name: "directory", label: "Directory", icon: "users" },
    { name: "profile", label: "Settings", icon: "settings" },
  ] as const;

  // --- Render ---
  return (
    <>
      {/* Backdrop for closing when clicking outside the expanded drawer */}
      {!isCollapsed && (
        <TouchableOpacity
          activeOpacity={1}
          onPress={() => setIsCollapsed(true)}
          className="absolute top-0 bottom-0 left-0 right-0 bg-black/40 z-40"
          style={
            Platform.OS === "web"
              ? ({ position: "fixed", width: "100vw", height: "100vh" } as any)
              : {}
          }
        />
      )}
      <View
        {...(Platform.OS === "web"
          ? {}
          : { pointerEvents: isCollapsed ? "box-none" : "auto" })}
        className={`absolute left-0 top-0 bottom-0 py-6 overflow-hidden ${
          isCollapsed
            ? "w-20 bg-transparent border-transparent items-center px-2"
            : `w-64 px-5 border-r shadow-2xl`
        }`}
        style={
          Platform.OS === "web"
            ? ({
                transition: "width 0.3s ease",
                pointerEvents: isCollapsed ? "none" : "auto",
                zIndex: 50,
              } as any)
            : ({ transition: "all 0.3s ease", zIndex: 50 } as any)
        }
      >
        {!isCollapsed && (
          <View className="absolute top-0 left-0 right-0 bottom-0">
            <FarmvilleBackground isDarkMode={isDarkMode} />
          </View>
        )}

        <View
          className={`flex-row items-center mb-10 z-10 ${
            isCollapsed ? "justify-center w-full" : "justify-between w-full"
          }`}
        >
          {!isCollapsed && (
            <View className="flex-row items-center flex-1">
              <Image
                source={require("@/assets/images/icon.png")}
                style={{ width: 32, height: 32, marginRight: 8 }}
                resizeMode="contain"
              />
              <Text
                className={`text-3xl font-extrabold ${logoColor} tracking-tight`}
                numberOfLines={1}
                style={{ flexShrink: 1 }}
              >
                GrainLink
              </Text>
            </View>
          )}
          <TouchableOpacity
            onPress={() => setIsCollapsed(!isCollapsed)}
            className={`p-2 rounded-xl shadow-sm border ${
              isCollapsed
                ? isDarkMode
                  ? "bg-stone-800/80 border-stone-700 backdrop-blur-sm"
                  : "bg-white/80 border-stone-200 backdrop-blur-sm"
                : isDarkMode
                  ? "bg-emerald-900/40 border-transparent"
                  : "bg-emerald-100/80 border-transparent"
            }`}
            style={
              Platform.OS === "web" && isCollapsed
                ? ({ pointerEvents: "auto" } as any)
                : undefined
            }
          >
            <Feather
              name="menu"
              size={24}
              color={
                isCollapsed ? (isDarkMode ? "#D1D5DB" : "#374151") : iconColor
              }
            />
          </TouchableOpacity>
        </View>

        {!isCollapsed &&
          navItems.map((item) => {
            const isActive =
              pathname === `/${item.name}` ||
              (pathname === "/" && item.name === "index");

            let activeBg = isDarkMode
              ? "bg-emerald-900/60 border border-emerald-500/30"
              : "bg-emerald-100 border border-emerald-200";
            let activeIcon = isDarkMode ? "#34D399" : "#059669";
            let activeText = isDarkMode
              ? "text-emerald-400"
              : "text-emerald-700";

            if (isActive) {
              if (item.name === "milling-logs") {
                activeBg = isDarkMode
                  ? "bg-blue-900/60 border border-blue-500/30"
                  : "bg-blue-100 border border-blue-200";
                activeIcon = isDarkMode ? "#60A5FA" : "#2563EB";
                activeText = isDarkMode ? "text-blue-400" : "text-blue-700";
              } else if (item.name === "grain-flows") {
                activeBg = isDarkMode
                  ? "bg-amber-900/60 border border-amber-500/30"
                  : "bg-amber-100 border border-amber-200";
                activeIcon = isDarkMode ? "#FBBF24" : "#D97706";
                activeText = isDarkMode ? "text-amber-400" : "text-amber-700";
              } else if (item.name === "operational-costs") {
                activeBg = isDarkMode
                  ? "bg-rose-900/60 border border-rose-500/30"
                  : "bg-rose-100 border border-rose-200";
                activeIcon = isDarkMode ? "#FB7185" : "#E11D48";
                activeText = isDarkMode ? "text-rose-400" : "text-rose-700";
              } else if (item.name === "inventory") {
                activeBg = isDarkMode
                  ? "bg-indigo-900/60 border border-indigo-500/30"
                  : "bg-indigo-100 border border-indigo-200";
                activeIcon = isDarkMode ? "#818CF8" : "#4F46E5";
                activeText = isDarkMode ? "text-indigo-400" : "text-indigo-700";
              } else if (item.name === "directory") {
                activeBg = isDarkMode
                  ? "bg-cyan-900/60 border border-cyan-500/30"
                  : "bg-cyan-100 border border-cyan-200";
                activeIcon = isDarkMode ? "#22D3EE" : "#0891B2";
                activeText = isDarkMode ? "text-cyan-400" : "text-cyan-700";
              } else if (item.name === "profile") {
                activeBg = isDarkMode
                  ? "bg-fuchsia-900/60 border border-fuchsia-500/30"
                  : "bg-fuchsia-100 border border-fuchsia-200";
                activeIcon = isDarkMode ? "#E879F9" : "#C026D3";
                activeText = isDarkMode
                  ? "text-fuchsia-400"
                  : "text-fuchsia-700";
              }
            }

            return (
              <TouchableOpacity
                key={item.name}
                onPress={() => {
                  router.push(item.name === "index" ? "/" : `/${item.name}`);
                  setIsCollapsed(true); // Always auto-close on selection to fit the overlay pattern
                }}
                className={`flex-row items-center p-3 mb-4 rounded-2xl w-full z-10 transition-colors ${
                  isActive
                    ? activeBg
                    : isDarkMode
                      ? "bg-stone-800/40 hover:bg-stone-700/80 border border-transparent"
                      : "bg-white/40 hover:bg-white/80 border border-transparent"
                }`}
              >
                <View
                  className={`w-10 h-10 rounded-xl items-center justify-center mr-3 shadow-sm ${isActive ? (isDarkMode ? "bg-black/20" : "bg-white/60") : isDarkMode ? "bg-stone-800/80" : "bg-stone-100"}`}
                >
                  <Feather
                    name={item.icon}
                    size={20}
                    color={isActive ? activeIcon : inactiveIconColor}
                  />
                </View>
                <Text
                  className={`font-bold text-base whitespace-nowrap overflow-hidden ${
                    isActive ? activeText : textTheme
                  }`}
                  numberOfLines={1}
                  style={{ flexShrink: 1 }}
                >
                  {item.label}
                </Text>
              </TouchableOpacity>
            );
          })}
      </View>
    </>
  );
}

// ============================================================================
// [3] Main TabLayout Component
// ============================================================================
// Acts as the root navigator for the authenticated portion of the app.
// It dynamically serves the appropriate layout based on the user's platform.
export default function TabLayout() {
  const { isDarkMode, isAuthenticated } = useAppContext();

  // --- 3.1 Authentication Check ---
  // Security measure: Redirect unauthenticated users back to the Login screen.
  if (!isAuthenticated) {
    return <Redirect href="/login" />;
  }

  // --- 3.2 Desktop / Web Layout ---
  // Implements a sidebar navigation pattern with a hidden default tab bar to
  // provide an optimized, expansive layout for desktop environments.
  if (Platform.OS === "web") {
    return (
      <View
        className={`flex-row flex-1 h-screen relative ${isDarkMode ? "bg-[#0B0F19]" : "bg-[#7DD3FC]"}`}
      >
        {/* Main Content Area: Renders the active screen/tab without standard tab bar */}
        <View className="flex-1 overflow-hidden">
          <Tabs
            screenOptions={{
              headerShown: false,
              tabBarStyle: { display: "none" },
            }}
          />
        </View>

        {/* Desktop Navigation Sidebar */}
        <WebSidebar />
      </View>
    );
  }

  // --- 3.3 Mobile Native Layout (Expo Go / Android / iOS) ---
  // Implements a modern floating bottom tab bar for touch-friendly navigation
  // perfectly optimized for mobile devices.
  else if (Platform.OS === "android" || Platform.OS === "ios") {
    return (
      <Tabs
        screenOptions={{
          tabBarActiveTintColor: isDarkMode ? "#FFFFFF" : "#000000",
          tabBarInactiveTintColor: isDarkMode ? "#6B7280" : "#9CA3AF",
          headerShown: false,
          tabBarShowLabel: false,
          tabBarStyle: {
            backgroundColor: isDarkMode ? "#1C1917" : "#FDFBF7",
            borderTopColor: isDarkMode ? "#292524" : "#E7E5E4",
            borderTopWidth: 1,
            height: Platform.OS === "ios" ? 85 : 75,
            paddingBottom: Platform.OS === "ios" ? 25 : 12,
            paddingTop: 12,
            elevation: 15,
            shadowColor: isDarkMode ? "#000" : "#78716C",
            shadowOffset: { width: 0, height: -4 },
            shadowOpacity: 0.1,
            shadowRadius: 12,
          },
          tabBarItemStyle: {
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
          },
        }}
      >
        {/* Registered Tab Screens */}
        <Tabs.Screen
          name="index"
          options={{
            title: "Dashboard",
            tabBarIcon: ({ focused }) => (
              <View
                className={`items-center justify-center w-12 h-12 rounded-2xl transition-all ${focused ? (isDarkMode ? "bg-emerald-900/50" : "bg-emerald-100") : "bg-transparent"}`}
              >
                <Feather
                  name="home"
                  size={24}
                  color={
                    focused
                      ? isDarkMode
                        ? "#34D399"
                        : "#059669"
                      : isDarkMode
                        ? "#A8A29E"
                        : "#78716C"
                  }
                />
                {focused && (
                  <View className="w-1.5 h-1.5 rounded-full bg-emerald-500 absolute -bottom-3" />
                )}
              </View>
            ),
          }}
        />
        <Tabs.Screen
          name="milling-logs"
          options={{
            title: "Milling Logs",
            tabBarIcon: ({ focused }) => (
              <View
                className={`items-center justify-center w-12 h-12 rounded-2xl transition-all ${focused ? (isDarkMode ? "bg-blue-900/50" : "bg-blue-100") : "bg-transparent"}`}
              >
                <Feather
                  name="activity"
                  size={24}
                  color={
                    focused
                      ? isDarkMode
                        ? "#60A5FA"
                        : "#2563EB"
                      : isDarkMode
                        ? "#A8A29E"
                        : "#78716C"
                  }
                />
                {focused && (
                  <View className="w-1.5 h-1.5 rounded-full bg-blue-500 absolute -bottom-3" />
                )}
              </View>
            ),
          }}
        />
        <Tabs.Screen
          name="grain-flows"
          options={{
            title: "Grain Flows",
            tabBarIcon: ({ focused }) => (
              <View
                className={`items-center justify-center w-12 h-12 rounded-2xl transition-all ${focused ? (isDarkMode ? "bg-amber-900/50" : "bg-amber-100") : "bg-transparent"}`}
              >
                <Feather
                  name="plus-square"
                  size={24}
                  color={
                    focused
                      ? isDarkMode
                        ? "#FBBF24"
                        : "#D97706"
                      : isDarkMode
                        ? "#A8A29E"
                        : "#78716C"
                  }
                />
                {focused && (
                  <View className="w-1.5 h-1.5 rounded-full bg-amber-500 absolute -bottom-3" />
                )}
              </View>
            ),
          }}
        />
        <Tabs.Screen
          name="inventory"
          options={{
            title: "Inventory",
            tabBarIcon: ({ focused }) => (
              <View
                className={`items-center justify-center w-12 h-12 rounded-2xl transition-all ${focused ? (isDarkMode ? "bg-indigo-900/50" : "bg-indigo-100") : "bg-transparent"}`}
              >
                <Feather
                  name="box"
                  size={24}
                  color={
                    focused
                      ? isDarkMode
                        ? "#818CF8"
                        : "#4F46E5"
                      : isDarkMode
                        ? "#A8A29E"
                        : "#78716C"
                  }
                />
                {focused && (
                  <View className="w-1.5 h-1.5 rounded-full bg-indigo-500 absolute -bottom-3" />
                )}
              </View>
            ),
          }}
        />
        <Tabs.Screen
          name="directory"
          options={{
            href: null,
          }}
        />
        <Tabs.Screen
          name="more"
          options={{
            title: "More",
            tabBarIcon: ({ focused }) => (
              <View
                className={`items-center justify-center w-12 h-12 rounded-2xl transition-all ${focused ? (isDarkMode ? "bg-rose-900/50" : "bg-rose-100") : "bg-transparent"}`}
              >
                <Feather
                  name="menu"
                  size={24}
                  color={
                    focused
                      ? isDarkMode
                        ? "#FB7185"
                        : "#E11D48"
                      : isDarkMode
                        ? "#A8A29E"
                        : "#78716C"
                  }
                />
                {focused && (
                  <View className="w-1.5 h-1.5 rounded-full bg-rose-500 absolute -bottom-3" />
                )}
              </View>
            ),
          }}
        />
        <Tabs.Screen name="profile" options={{ href: null }} />
        <Tabs.Screen name="operational-costs" options={{ href: null }} />
      </Tabs>
    );
  }

  // --- 3.4 Fallback ---
  return null;
}
