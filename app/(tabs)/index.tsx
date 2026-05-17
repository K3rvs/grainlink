import { Transaction, useAppContext } from "@/context/AppContext";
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
import { FarmvilleBackground } from "@/components/FarmvilleBackground";

// ============================================================================
// [2] Shared Dashboard Components
// ============================================================================
// A beautifully styled Key Performance Indicator (KPI) card supporting varied themes
const KPICard = ({
  title,
  value,
  icon,
  colorTheme,
  isDarkMode,
  platform,
}: any) => {
  const cardBg = isDarkMode ? "bg-[#1C1917]/90" : "bg-[#FDFBF7]/90";
  const baseBorder = isDarkMode ? "border-stone-700/50" : "border-stone-200/60";

  // Color mapping for a variety of aesthetic indicators
  const colors: Record<
    string,
    { bg: string; text: string; icon: string; borderBot: string }
  > = {
    emerald: {
      bg: isDarkMode ? "bg-emerald-900/40" : "bg-emerald-100",
      text: isDarkMode ? "text-emerald-400" : "text-emerald-600",
      icon: isDarkMode ? "#34D399" : "#059669",
      borderBot: isDarkMode ? "#10B981" : "#34D399",
    },
    rose: {
      bg: isDarkMode ? "bg-rose-900/40" : "bg-rose-100",
      text: isDarkMode ? "text-rose-400" : "text-rose-600",
      icon: isDarkMode ? "#FB7185" : "#E11D48",
      borderBot: isDarkMode ? "#E11D48" : "#FB7185",
    },
    indigo: {
      bg: isDarkMode ? "bg-indigo-900/40" : "bg-indigo-100",
      text: isDarkMode ? "text-indigo-400" : "text-indigo-600",
      icon: isDarkMode ? "#818CF8" : "#4F46E5",
      borderBot: isDarkMode ? "#6366F1" : "#818CF8",
    },
    amber: {
      bg: isDarkMode ? "bg-amber-900/40" : "bg-amber-100",
      text: isDarkMode ? "text-amber-400" : "text-amber-600",
      icon: isDarkMode ? "#FBBF24" : "#D97706",
      borderBot: isDarkMode ? "#F59E0B" : "#FBBF24",
    },
  };
  const theme = colors[colorTheme] || colors.emerald;

  return (
    <View
      className={`p-5 m-2 rounded-3xl shadow-xl border border-b-4 ${baseBorder} ${cardBg}`}
      style={{
        width: platform === "web" ? "23%" : "45%",
        minWidth: 150,
        flexGrow: 1,
        borderBottomColor: theme.borderBot,
      }}
    >
      <View
        className={`w-14 h-14 rounded-2xl items-center justify-center mb-4 ${theme.bg}`}
      >
        <Feather name={icon} size={26} color={theme.icon} />
      </View>
      <Text
        className={`text-sm font-bold mb-1 ${isDarkMode ? "text-stone-400" : "text-stone-500"}`}
      >
        {title}
      </Text>
      <Text
        className={`text-2xl font-black ${isDarkMode ? "text-stone-100" : "text-stone-800"}`}
        numberOfLines={1}
        adjustsFontSizeToFit
      >
        {value}
      </Text>
    </View>
  );
};

// Action Button component for the Quick Actions section
const ActionButton = ({
  icon,
  label,
  onPress,
  isDarkMode,
  colorTheme,
}: any) => {
  const colors: Record<
    string,
    { bg: string; icon: string; btnBg: string; border: string }
  > = {
    emerald: {
      bg: isDarkMode ? "bg-emerald-900/50" : "bg-emerald-100",
      icon: isDarkMode ? "#6EE7B7" : "#059669",
      btnBg: isDarkMode ? "bg-emerald-950/40" : "bg-emerald-50/90",
      border: isDarkMode ? "border-emerald-800/50" : "border-emerald-200/60",
    },
    rose: {
      bg: isDarkMode ? "bg-rose-900/50" : "bg-rose-100",
      icon: isDarkMode ? "#FDA4AF" : "#E11D48",
      btnBg: isDarkMode ? "bg-rose-950/40" : "bg-rose-50/90",
      border: isDarkMode ? "border-rose-800/50" : "border-rose-200/60",
    },
    indigo: {
      bg: isDarkMode ? "bg-indigo-900/50" : "bg-indigo-100",
      icon: isDarkMode ? "#A5B4FC" : "#4F46E5",
      btnBg: isDarkMode ? "bg-indigo-950/40" : "bg-indigo-50/90",
      border: isDarkMode ? "border-indigo-800/50" : "border-indigo-200/60",
    },
    amber: {
      bg: isDarkMode ? "bg-amber-900/50" : "bg-amber-100",
      icon: isDarkMode ? "#FCD34D" : "#D97706",
      btnBg: isDarkMode ? "bg-amber-950/40" : "bg-amber-50/90",
      border: isDarkMode ? "border-amber-800/50" : "border-amber-200/60",
    },
  };
  const theme = colors[colorTheme] || colors.emerald;

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      className={`w-[48%] p-4 mb-3 rounded-[1.5rem] items-center justify-center border shadow-sm ${theme.btnBg} ${theme.border}`}
    >
      <View
        className={`w-12 h-12 rounded-full items-center justify-center mb-3 shadow-sm ${theme.bg}`}
      >
        <Feather name={icon} size={22} color={theme.icon} />
      </View>
      <Text
        className={`font-bold text-sm text-center ${isDarkMode ? "text-stone-300" : "text-stone-700"}`}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
};

// ============================================================================
// [3] DashboardContent Component
// ============================================================================
// Contains the main logic and UI for the dashboard overview screen.
// Adapts its layout slightly depending on the platform passed as a prop.
function DashboardContent({ platform }: { platform: "web" | "native" }) {
  // --- State Management ---
  const { isDarkMode, transactions, expenses, grainFlows, inventory } =
    useAppContext();
  const router = useRouter();

  // --- Derived State (Calculations) ---
  const totalProfit =
    transactions.reduce((sum, tx) => sum + tx.fee, 0) +
    grainFlows
      .filter((f) => f.flowType === "Sell Inventory")
      .reduce((sum, f) => sum + f.cost, 0);
  const outstandingExpenses = expenses.reduce(
    (sum, exp) => sum + exp.amount,
    0,
  );
  const netRevenue = totalProfit - outstandingExpenses;
  const totalStock = inventory.reduce((sum, item) => sum + item.quantity, 0);

  // Get up to 15 most recent transactions to allow scrolling
  const recentTransactions = transactions.slice(0, 15);

  // --- Theme Variables ---
  const cardBg = isDarkMode ? "bg-[#1C1917]/95" : "bg-[#FDFBF7]/95";
  const text = isDarkMode ? "text-stone-100" : "text-stone-800";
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

      {/* Subtle overlay to ensure dashboard UI elements pop */}
      <View
        className={`absolute inset-0 ${isDarkMode ? "bg-black/20" : "bg-white/10"}`}
        pointerEvents="none"
      />

      <ScrollView
        className="flex-1 p-4"
        showsVerticalScrollIndicator={true}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {/* --- Header Section --- */}
        <View className={`mb-6 mt-2 ${platform === "web" ? "pl-20" : ""}`}>
          <View
            className={`p-6 rounded-[2rem] border shadow-xl flex-row items-center justify-between overflow-hidden ${isDarkMode ? "bg-[#1C1917]/80 border-stone-700/50" : "bg-white/80 border-stone-200/60"}`}
          >
            <View className="flex-1 z-10 pr-4">
              <Text
                className={`text-3xl font-black tracking-tight mb-1 ${isDarkMode ? "text-white" : "text-stone-800"}`}
              >
                Dashboard Overview
              </Text>
              <Text
                className={`font-bold text-sm ${isDarkMode ? "text-emerald-400" : "text-emerald-600"}`}
              >
                Welcome back to your GrainLink Workspace
              </Text>
            </View>
            <View
              className={`w-14 h-14 rounded-2xl items-center justify-center shadow-inner ${isDarkMode ? "bg-emerald-900/50" : "bg-emerald-100/80"}`}
            >
              <Feather
                name="bar-chart-2"
                size={28}
                color={isDarkMode ? "#34D399" : "#059669"}
              />
            </View>
          </View>
        </View>

        {/* --- KPI Stats Section --- */}
        <View className="flex-row flex-wrap justify-center mb-6">
          <KPICard
            title="Total Profit"
            value={`₱${totalProfit.toLocaleString()}`}
            icon="trending-up"
            colorTheme="emerald"
            isDarkMode={isDarkMode}
            platform={platform}
          />
          <KPICard
            title="Total Expenses"
            value={`₱${outstandingExpenses.toLocaleString()}`}
            icon="trending-down"
            colorTheme="rose"
            isDarkMode={isDarkMode}
            platform={platform}
          />
          <KPICard
            title="Net Revenue"
            value={`₱${netRevenue.toLocaleString()}`}
            icon="dollar-sign"
            colorTheme="indigo"
            isDarkMode={isDarkMode}
            platform={platform}
          />
          <KPICard
            title="Total Inventory"
            value={`${totalStock.toLocaleString()} kg`}
            icon="box"
            colorTheme="amber"
            isDarkMode={isDarkMode}
            platform={platform}
          />
        </View>

        {/* --- Split Layout Section --- */}
        <View
          className={platform === "web" ? "flex-row px-2" : "flex-col px-1"}
        >
          {/* Left Column (Web) / Top (Native): Quick Actions */}
          <View className={platform === "web" ? "w-5/12 pr-4" : "w-full mb-8"}>
            <Text className={`text-xl font-black mb-4 px-2 ${text}`}>
              Quick Actions
            </Text>
            <View className="flex-row flex-wrap justify-between">
              <ActionButton
                icon="file-plus"
                label="Log Income"
                colorTheme="emerald"
                isDarkMode={isDarkMode}
                onPress={() => router.push("/milling-logs")}
              />
              <ActionButton
                icon="minus-circle"
                label="Log Expense"
                colorTheme="rose"
                isDarkMode={isDarkMode}
                onPress={() => router.push("/operational-costs")}
              />
              <ActionButton
                icon="truck"
                label="Grain Flows"
                colorTheme="indigo"
                isDarkMode={isDarkMode}
                onPress={() => router.push("/grain-flows")}
              />
              <ActionButton
                icon="users"
                label="Directory"
                colorTheme="amber"
                isDarkMode={isDarkMode}
                onPress={() => router.push("/directory")}
              />
            </View>
          </View>

          {/* Right Column (Web) / Bottom (Native): Recent Transactions */}
          <View className={platform === "web" ? "w-7/12 pl-4" : "w-full"}>
            <View className="flex-row justify-between items-center mb-4 px-2">
              <Text className={`text-xl font-black ${text}`}>
                Recent Activity
              </Text>
              <TouchableOpacity onPress={() => router.push("/milling-logs")}>
                <Text
                  className={`font-bold ${isDarkMode ? "text-emerald-400" : "text-emerald-600"}`}
                >
                  See All
                </Text>
              </TouchableOpacity>
            </View>

            {recentTransactions.length === 0 ? (
              <View
                className={`py-12 items-center justify-center rounded-[2rem] border ${borderStyle} ${cardBg}`}
              >
                <Feather
                  name="activity"
                  size={48}
                  color={isDarkMode ? "#57534E" : "#D6D3D1"}
                  className="mb-4"
                />
                <Text className={`text-lg font-bold ${text}`}>
                  No recent activity.
                </Text>
              </View>
            ) : (
              <ScrollView
                style={{ maxHeight: 350 }}
                showsVerticalScrollIndicator={true}
                nestedScrollEnabled={true}
                indicatorStyle={isDarkMode ? "white" : "black"}
                className="pr-2"
              >
                {recentTransactions.map((tx: Transaction) => {
                  const leftBorderColor =
                    tx.millingType === "Personal"
                      ? isDarkMode
                        ? "#6366F1"
                        : "#818CF8"
                      : isDarkMode
                        ? "#10B981"
                        : "#34D399";
                  return (
                    <View
                      key={tx.id}
                      className={`p-4 mb-3 rounded-3xl border border-l-4 shadow-md flex-row justify-between items-center ${cardBg} ${borderStyle}`}
                      style={{ borderLeftColor: leftBorderColor }}
                    >
                      <View className="flex-row items-center flex-1 pr-2">
                        <View
                          className={`w-12 h-12 rounded-2xl items-center justify-center mr-3 ${tx.millingType === "Personal" ? (isDarkMode ? "bg-indigo-900/40" : "bg-indigo-100") : isDarkMode ? "bg-emerald-900/40" : "bg-emerald-100"}`}
                        >
                          <Feather
                            name={
                              tx.millingType === "Personal" ? "home" : "user"
                            }
                            size={22}
                            color={
                              tx.millingType === "Personal"
                                ? isDarkMode
                                  ? "#818CF8"
                                  : "#4F46E5"
                                : isDarkMode
                                  ? "#34D399"
                                  : "#059669"
                            }
                          />
                        </View>
                        <View className="flex-1">
                          <Text
                            className={`text-base font-bold ${text}`}
                            numberOfLines={1}
                          >
                            {tx.farmer}
                          </Text>
                          <Text
                            className={`text-xs mt-0.5 font-semibold ${isDarkMode ? "text-stone-400" : "text-stone-500"}`}
                          >
                            {tx.date} • {tx.quantity} kg
                          </Text>
                        </View>
                      </View>
                      <View className="items-end">
                        {tx.millingType === "Client" ? (
                          <Text
                            className={`text-base font-black ${isDarkMode ? "text-emerald-400" : "text-emerald-600"}`}
                          >
                            +₱{tx.fee.toLocaleString()}
                          </Text>
                        ) : (
                          <Text
                            className={`text-sm font-black ${isDarkMode ? "text-indigo-400" : "text-indigo-600"}`}
                          >
                            Internal
                          </Text>
                        )}
                        <View
                          className={`px-2 py-0.5 mt-1.5 rounded-md ${tx.status === "Completed" ? (isDarkMode ? "bg-emerald-900/50" : "bg-emerald-100") : isDarkMode ? "bg-amber-900/50" : "bg-amber-100"}`}
                        >
                          <Text
                            className={`text-[10px] font-black uppercase tracking-widest ${tx.status === "Completed" ? (isDarkMode ? "text-emerald-400" : "text-emerald-700") : isDarkMode ? "text-amber-400" : "text-amber-700"}`}
                          >
                            {tx.status}
                          </Text>
                        </View>
                      </View>
                    </View>
                  );
                })}
              </ScrollView>
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// ============================================================================
// [4] Main Dashboard Screen Component
// ============================================================================
// Determines the platform and renders the DashboardContent appropriately.
export default function DashboardScreen() {
  if (Platform.OS === "web") {
    return <DashboardContent platform="web" />;
  } else if (Platform.OS === "android" || Platform.OS === "ios") {
    return <DashboardContent platform="native" />;
  }
  return null;
}
