import { FarmvilleBackground } from "@/components/FarmvilleBackground";
import { useAppContext } from "@/context/AppContext";
import { Feather } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { usePathname, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
    Modal,
    Platform,
    ScrollView,
    Image,
    Switch,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// ============================================================================
// [2] ProfileContent Component
// ============================================================================
// Contains the main logic and UI for the profile and settings screen.
// Adapts its layout slightly depending on the platform passed as a prop.
function ProfileContent({ platform }: { platform: "web" | "native" }) {
  // --- State Management ---
  const { isDarkMode, toggleTheme, logout, showAlert } = useAppContext();
  const [role, setRole] = useState<"Admin" | "Staff">("Admin");
  const [userName, setUserName] = useState("User");
  const [reportModalVisible, setReportModalVisible] = useState(false);
  const [activeReport, setActiveReport] = useState("");
  const router = useRouter();
  const pathname = usePathname();

  // --- Effects ---
  // Load authenticated user role from AsyncStorage
  useEffect(() => {
    if (pathname === "/profile") {
      AsyncStorage.getItem("userRole").then((storedRole) => {
        if (storedRole) {
          setRole(storedRole as "Admin" | "Staff");
        }
      });
      AsyncStorage.getItem("userName").then((storedName) => {
        if (storedName) {
          setUserName(storedName);
        }
      });
    }
  }, [pathname]);

  // --- Handlers ---
  const handleLogout = () => {
    const performLogout = async () => {
      await AsyncStorage.removeItem("userRole");
      await AsyncStorage.removeItem("userName");
      logout();
      router.replace("/login");
    };

    // Centralized Custom Alert Validation Mechanism
    showAlert("Log Out", "Are you sure you want to log out of GrainLink?", [
      { text: "Cancel", style: "cancel" },
      { text: "Log Out", style: "destructive", onPress: performLogout },
    ]);
  };

  const generateReport = (type: string) => {
    setActiveReport(type);
    setReportModalVisible(true);
  };

  // --- Theme Variables ---
  const cardBg = isDarkMode ? "bg-[#1C1917]/95" : "bg-[#FDFBF7]/95";
  const text = isDarkMode ? "text-stone-100" : "text-stone-800";
  const secondaryIconColor = isDarkMode ? "#A8A29E" : "#78350F";
  const borderStyle = isDarkMode
    ? "border-stone-700/50"
    : "border-emerald-200/60";

  // --- Render ---
  return (
    <SafeAreaView edges={["top"]} className="flex-1">
      <FarmvilleBackground isDarkMode={isDarkMode} />

      {/* --- Main Profile Content --- */}
      <ScrollView
        className={`p-4 flex-1 ${platform === "web" ? "pl-20" : ""}`}
        showsVerticalScrollIndicator={false}
      >
        <View className="items-center mt-6 mb-8">
          <View className="w-28 h-28 bg-emerald-500 border-4 border-white/90 rounded-full items-center justify-center mb-4 shadow-2xl overflow-hidden">
            <Image source={require("@/assets/images/farmer-icon.png")} style={{ width: "100%", height: "100%" }} resizeMode="cover" />
          </View>
          <Text
            className="text-4xl font-black text-white tracking-tight text-center"
            style={{
              textShadowColor: "rgba(0,0,0,0.6)",
              textShadowOffset: { width: 1, height: 2 },
              textShadowRadius: 4,
            }}
            numberOfLines={1}
            adjustsFontSizeToFit
          >
            {userName}
          </Text>
          <View
            className={`px-5 py-2 rounded-full mt-2 border-2 shadow-sm ${isDarkMode ? "bg-emerald-900/40 border-emerald-800" : "bg-emerald-100/60 border-emerald-200"}`}
          >
            <Text
              className={`text-sm uppercase tracking-widest font-black ${isDarkMode ? "text-emerald-400" : "text-emerald-700"}`}
            >
              {role === "Admin" ? "Mill Manager" : "Mill Operator"}
            </Text>
          </View>
        </View>

        <Text className={`text-xl font-extrabold mb-4 px-2 ${text}`}>
          General Settings
        </Text>

        <View className={`mb-6 rounded-[2rem] border border-l-8 ${isDarkMode ? "border-stone-700/50 border-l-sky-500 bg-stone-900/90" : "border-stone-200/60 border-l-sky-400 bg-white/95"} shadow-md backdrop-blur-md overflow-hidden`}>
          <View className="flex-row items-center justify-between p-4">
            <View className="flex-row items-center flex-1 pr-4">
              <View className={`w-14 h-14 rounded-2xl items-center justify-center mr-4 shadow-sm ${isDarkMode ? "bg-sky-900/40" : "bg-sky-100"}`}>
                <Feather name={isDarkMode ? "moon" : "sun"} size={24} color={isDarkMode ? "#38BDF8" : "#0284C7"} />
              </View>
              <View className="flex-1 px-2 overflow-hidden">
                  <Text className={`font-black text-lg tracking-tight ${text}`} numberOfLines={1}>Dark Mode</Text>
                  <Text className={`text-xs font-bold mt-0.5 ${isDarkMode ? "text-stone-400" : "text-stone-500"}`} numberOfLines={1}>{isDarkMode ? "Night time" : "Daylight"}</Text>
              </View>
            </View>
            <Switch
              value={isDarkMode}
              onValueChange={toggleTheme}
              trackColor={{ true: "#10B981", false: "#D6D3D1" }}
              thumbColor={"#ffffff"}
            />
          </View>
        </View>

        {role === "Admin" && (
          <>
            <Text className={`text-xl font-extrabold mb-4 px-2 mt-2 ${text}`}>
              Rice Mill Administration
            </Text>

            <TouchableOpacity onPress={() => router.push("/manage-users")} activeOpacity={0.7} className={`mb-5 rounded-[2rem] border border-l-8 ${isDarkMode ? "border-stone-700/50 border-l-violet-500 bg-stone-900/90" : "border-stone-200/60 border-l-violet-500 bg-white/95"} shadow-md backdrop-blur-md overflow-hidden`}>
               <View className="flex-row items-center justify-between p-4">
                  <View className="flex-row items-center flex-1 pr-4">
                     <View className={`w-14 h-14 rounded-2xl items-center justify-center mr-4 shadow-sm ${isDarkMode ? "bg-violet-900/40" : "bg-violet-100"}`}>
                        <Feather name="users" size={24} color={isDarkMode ? "#A78BFA" : "#7C3AED"} />
                     </View>
                     <View className="flex-1 px-2 overflow-hidden">
                         <Text className={`font-black text-lg tracking-tight ${text}`} numberOfLines={1}>Manage User Accounts</Text>
                         <Text className={`text-xs font-bold mt-0.5 ${isDarkMode ? "text-stone-400" : "text-stone-500"}`} numberOfLines={1}>Add, edit, or remove staff members</Text>
                     </View>
                  </View>
                  <View className={`pl-4 border-l justify-center ${isDarkMode ? "border-stone-700/50" : "border-stone-200/60"}`}>
                     <View className={`p-2 rounded-xl ${isDarkMode ? "bg-stone-800" : "bg-stone-100"}`}>
                        <Feather name="chevron-right" size={20} color={isDarkMode ? "#A8A29E" : "#78716C"} />
                     </View>
                  </View>
               </View>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => generateReport("Daily Yield Report")} activeOpacity={0.7} className={`mb-5 rounded-[2rem] border border-l-8 ${isDarkMode ? "border-stone-700/50 border-l-amber-500 bg-stone-900/90" : "border-stone-200/60 border-l-amber-500 bg-white/95"} shadow-md backdrop-blur-md overflow-hidden`}>
               <View className="flex-row items-center justify-between p-4">
                  <View className="flex-row items-center flex-1 pr-4">
                     <View className={`w-14 h-14 rounded-2xl items-center justify-center mr-4 shadow-sm ${isDarkMode ? "bg-amber-900/40" : "bg-amber-100"}`}>
                        <Feather name="sun" size={24} color={isDarkMode ? "#FBBF24" : "#D97706"} />
                     </View>
                     <View className="flex-1 px-2 overflow-hidden">
                         <Text className={`font-black text-lg tracking-tight ${text}`} numberOfLines={1}>Daily Yield Report</Text>
                         <Text className={`text-xs font-bold mt-0.5 ${isDarkMode ? "text-stone-400" : "text-stone-500"}`} numberOfLines={1}>Review today's processing totals</Text>
                     </View>
                  </View>
                  <View className={`pl-4 border-l justify-center ${isDarkMode ? "border-stone-700/50" : "border-stone-200/60"}`}>
                     <View className={`p-2 rounded-xl ${isDarkMode ? "bg-stone-800" : "bg-stone-100"}`}>
                        <Feather name="chevron-right" size={20} color={isDarkMode ? "#A8A29E" : "#78716C"} />
                     </View>
                  </View>
               </View>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => generateReport("Weekly Harvest")} activeOpacity={0.7} className={`mb-5 rounded-[2rem] border border-l-8 ${isDarkMode ? "border-stone-700/50 border-l-orange-500 bg-stone-900/90" : "border-stone-200/60 border-l-orange-500 bg-white/95"} shadow-md backdrop-blur-md overflow-hidden`}>
               <View className="flex-row items-center justify-between p-4">
                  <View className="flex-row items-center flex-1 pr-4">
                     <View className={`w-14 h-14 rounded-2xl items-center justify-center mr-4 shadow-sm ${isDarkMode ? "bg-orange-900/40" : "bg-orange-100"}`}>
                        <Feather name="calendar" size={24} color={isDarkMode ? "#FB923C" : "#EA580C"} />
                     </View>
                     <View className="flex-1 px-2 overflow-hidden">
                         <Text className={`font-black text-lg tracking-tight ${text}`} numberOfLines={1}>Weekly Harvest</Text>
                         <Text className={`text-xs font-bold mt-0.5 ${isDarkMode ? "text-stone-400" : "text-stone-500"}`} numberOfLines={1}>Weekly milling and yield summary</Text>
                     </View>
                  </View>
                  <View className={`pl-4 border-l justify-center ${isDarkMode ? "border-stone-700/50" : "border-stone-200/60"}`}>
                     <View className={`p-2 rounded-xl ${isDarkMode ? "bg-stone-800" : "bg-stone-100"}`}>
                        <Feather name="chevron-right" size={20} color={isDarkMode ? "#A8A29E" : "#78716C"} />
                     </View>
                  </View>
               </View>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => generateReport("Monthly Ledger")} activeOpacity={0.7} className={`mb-6 rounded-[2rem] border border-l-8 ${isDarkMode ? "border-stone-700/50 border-l-emerald-500 bg-stone-900/90" : "border-stone-200/60 border-l-emerald-500 bg-white/95"} shadow-md backdrop-blur-md overflow-hidden`}>
               <View className="flex-row items-center justify-between p-4">
                  <View className="flex-row items-center flex-1 pr-4">
                     <View className={`w-14 h-14 rounded-2xl items-center justify-center mr-4 shadow-sm ${isDarkMode ? "bg-emerald-900/40" : "bg-emerald-100"}`}>
                        <Feather name="book-open" size={24} color={isDarkMode ? "#34D399" : "#059669"} />
                     </View>
                     <View className="flex-1 px-2 overflow-hidden">
                         <Text className={`font-black text-lg tracking-tight ${text}`} numberOfLines={1}>Monthly Ledger</Text>
                         <Text className={`text-xs font-bold mt-0.5 ${isDarkMode ? "text-stone-400" : "text-stone-500"}`} numberOfLines={1}>Full financial and inventory logs</Text>
                     </View>
                  </View>
                  <View className={`pl-4 border-l justify-center ${isDarkMode ? "border-stone-700/50" : "border-stone-200/60"}`}>
                     <View className={`p-2 rounded-xl ${isDarkMode ? "bg-stone-800" : "bg-stone-100"}`}>
                        <Feather name="chevron-right" size={20} color={isDarkMode ? "#A8A29E" : "#78716C"} />
                     </View>
                  </View>
               </View>
            </TouchableOpacity>
          </>
        )}

        <TouchableOpacity onPress={handleLogout} activeOpacity={0.7} className={`mb-10 rounded-[2rem] border border-l-8 ${isDarkMode ? "border-stone-700/50 border-l-red-500 bg-stone-900/90" : "border-stone-200/60 border-l-red-500 bg-white/95"} shadow-md backdrop-blur-md overflow-hidden`}>
           <View className="flex-row items-center justify-between p-4">
              <View className="flex-row items-center flex-1 pr-4">
                 <View className={`w-14 h-14 rounded-2xl items-center justify-center mr-4 shadow-sm ${isDarkMode ? "bg-red-900/40" : "bg-red-100"}`}>
                    <Feather name="log-out" size={24} color={isDarkMode ? "#F87171" : "#DC2626"} />
                 </View>
                 <View className="flex-1 px-2 overflow-hidden">
                     <Text className={`font-black text-lg tracking-tight ${isDarkMode ? "text-red-400" : "text-red-600"}`}>Log Out</Text>
                     <Text className={`text-xs font-bold mt-0.5 ${isDarkMode ? "text-stone-400" : "text-stone-500"}`}>Securely end your session</Text>
                 </View>
              </View>
           </View>
        </TouchableOpacity>
      </ScrollView>

      {/* --- Center Popup for Financial Report --- */}
      {(platform === "web" || reportModalVisible) && (
        <Modal
          visible={reportModalVisible}
          animationType="fade"
          transparent={true}
          onRequestClose={() => setReportModalVisible(false)}
        >
          <View
            style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.7)" }}
            className="justify-center items-center p-4"
          >
            <View
              className={`w-full max-w-md p-6 rounded-[2rem] shadow-2xl border-2 ${isDarkMode ? "border-stone-700/60 bg-[#1C1917]" : "border-emerald-200 bg-[#FDFBF7]"}`}
            >
              <View
                className={`flex-row justify-between items-center mb-6 pb-4 border-b ${isDarkMode ? "border-stone-800" : "border-emerald-100"}`}
              >
                <Text
                  className={`text-2xl font-extrabold ${text} flex-1 mr-4`}
                  numberOfLines={1}
                >
                  {activeReport}
                </Text>
                <TouchableOpacity
                  onPress={() => setReportModalVisible(false)}
                  className={`p-2 rounded-full ${isDarkMode ? "bg-stone-800" : "bg-emerald-100"}`}
                >
                  <Feather name="x" size={24} color={text} />
                </TouchableOpacity>
              </View>

              <ScrollView showsVerticalScrollIndicator={false}>
                <View
                  className={`p-6 rounded-[2rem] border-2 ${isDarkMode ? "border-stone-800 bg-stone-950/50" : "border-emerald-200/60 bg-emerald-50/50"} shadow-sm mb-6`}
                >
                  <Text
                    className={`text-center text-sm font-extrabold uppercase mb-4 tracking-widest ${isDarkMode ? "text-emerald-500" : "text-emerald-700"}`}
                  >
                    GrainLink Farm Summary
                  </Text>

                  <View
                    className={`flex-row justify-between py-3 border-b ${isDarkMode ? "border-stone-800/80" : "border-emerald-200"}`}
                  >
                    <Text
                      className={`font-semibold flex-1 ${isDarkMode ? "text-stone-400" : "text-stone-600"}`}
                      numberOfLines={1}
                    >
                      Total Yield / Fees
                    </Text>
                    <Text className={`font-bold ${text}`}>₱245,000</Text>
                  </View>
                  <View
                    className={`flex-row justify-between py-3 border-b ${isDarkMode ? "border-stone-800/80" : "border-emerald-200"}`}
                  >
                    <Text
                      className={`font-semibold flex-1 ${isDarkMode ? "text-stone-400" : "text-stone-600"}`}
                      numberOfLines={1}
                    >
                      Operational Costs
                    </Text>
                    <Text className={`font-bold text-red-500`}>-₱42,000</Text>
                  </View>
                  <View className="flex-row justify-between py-4 mt-2">
                    <Text
                      className={`text-lg font-extrabold flex-1 ${text}`}
                      numberOfLines={1}
                    >
                      Net Profit
                    </Text>
                    <Text
                      className={`text-xl font-black ${isDarkMode ? "text-emerald-400" : "text-emerald-600"}`}
                    >
                      ₱203,000
                    </Text>
                  </View>
                </View>

                <Text
                  className={`text-sm mb-6 text-center font-medium px-2 ${isDarkMode ? "text-stone-400" : "text-stone-500"}`}
                >
                  This document is auto-generated by the GrainLink System and
                  reflects records up to {new Date().toLocaleDateString()}.
                </Text>

                <View className="flex-row justify-center space-x-4">
                  <TouchableOpacity
                    className="flex-1 bg-emerald-600 p-4 rounded-2xl items-center flex-row justify-center mx-1 shadow-md"
                    onPress={() => {
                      setReportModalVisible(false);
                      showAlert("Success", "Report downloaded successfully.");
                    }}
                  >
                    <Feather name="download" size={20} color="#fff" />
                    <Text
                      className="text-white text-base font-bold ml-2"
                      numberOfLines={1}
                    >
                      Download
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    className={`flex-1 p-4 rounded-2xl items-center flex-row justify-center mx-1 shadow-sm ${isDarkMode ? "bg-stone-800" : "bg-emerald-100"}`}
                    onPress={() => {
                      setReportModalVisible(false);
                      showAlert("Success", "Report sent to printer queue.");
                    }}
                  >
                    <Feather name="printer" size={20} color={text} />
                    <Text
                      className={`text-base font-bold ml-2 ${text}`}
                      numberOfLines={1}
                    >
                      Print
                    </Text>
                  </TouchableOpacity>
                </View>
              </ScrollView>
            </View>
          </View>
        </Modal>
      )}
    </SafeAreaView>
  );
}

// ============================================================================
// [3] Main Profile Screen Component
// ============================================================================
// Determines the platform and renders the ProfileContent appropriately.
export default function ProfileScreen() {
  if (Platform.OS === "web") {
    return <ProfileContent platform="web" />;
  } else if (Platform.OS === "android" || Platform.OS === "ios") {
    return <ProfileContent platform="native" />;
  }
  return null;
}
