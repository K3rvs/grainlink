import { FarmvilleBackground } from "@/components/FarmvilleBackground";
import { Expense, useAppContext } from "@/context/AppContext";
import { Feather } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useEffect, useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// ============================================================================
// [2] OperationalCostsContent Component
// ============================================================================
// Contains the main logic and UI for the operational costs screen.
// Adapts its layout slightly depending on the platform passed as a prop.
function OperationalCostsContent({ platform }: { platform: "web" | "native" }) {
  // --- State Management ---
  const { isDarkMode, showAlert, expenses, addExpense, deleteExpense } =
    useAppContext();
  const [searchQuery, setSearchQuery] = useState("");
  const [expenseModalVisible, setExpenseModalVisible] = useState(false);
  const [viewExp, setViewExp] = useState<Expense | null>(null);
  const [filterDate, setFilterDate] = useState("All");
  const [filterCategory, setFilterCategory] = useState("All");
  const [showDateFilterModal, setShowDateFilterModal] = useState(false);
  const [showCategoryFilterModal, setShowCategoryFilterModal] = useState(false);
  const [showCustomDateModal, setShowCustomDateModal] = useState(false);
  const [customDateRange, setCustomDateRange] = useState({
    start: "",
    end: "",
  });
  const [currentUserRole, setCurrentUserRole] = useState("Staff");

  // --- Effects ---
  useEffect(() => {
    AsyncStorage.getItem("userRole").then((role) => {
      if (role) setCurrentUserRole(role);
    });
  }, []);

  const [newExp, setNewExp] = useState({
    description: "",
    amount: "",
    category: "Water Bill",
    date: new Date().toISOString().split("T")[0],
  });

  // --- Derived State (Filtering & Calculations) ---
  const filteredExpenses = expenses.filter((e) => {
    const matchSearch = e.description
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchCategory =
      filterCategory === "All" || e.category === filterCategory;

    let matchDate = true;
    if (filterDate !== "All") {
      const txDate = new Date(e.date);
      const today = new Date();
      if (filterDate === "Today") {
        matchDate = txDate.toDateString() === today.toDateString();
      } else if (filterDate === "This Week") {
        const firstDay = new Date(
          today.setDate(today.getDate() - today.getDay()),
        );
        matchDate = txDate >= firstDay;
      } else if (filterDate === "This Month") {
        matchDate =
          txDate.getMonth() === today.getMonth() &&
          txDate.getFullYear() === today.getFullYear();
      } else if (filterDate === "This Year") {
        matchDate = txDate.getFullYear() === today.getFullYear();
      } else if (filterDate === "Custom") {
        const start = new Date(customDateRange.start);
        const end = new Date(customDateRange.end);
        if (!isNaN(start.getTime()) && !isNaN(end.getTime())) {
          matchDate = txDate >= start && txDate <= end;
        }
      }
    }
    return matchSearch && matchCategory && matchDate;
  });

  const totalExpenseAmount = filteredExpenses.reduce(
    (sum, exp) => sum + exp.amount,
    0,
  );

  // --- Handlers ---
  const handleSelectDateFilter = (option: string) => {
    setShowDateFilterModal(false);
    if (option === "Custom") setShowCustomDateModal(true);
    else setFilterDate(option);
  };
  const applyCustomDate = () => {
    if (!customDateRange.start || !customDateRange.end)
      return showAlert("Validation Error", "Please provide both dates.");
    setFilterDate("Custom");
    setShowCustomDateModal(false);
  };

  const handleAddExpense = () => {
    if (!newExp.description || !newExp.amount || !newExp.date) {
      showAlert("Validation Error", "Please fill in all required fields.");
      return;
    }
    const exp: Expense = {
      id: Date.now().toString(),
      description: newExp.description,
      amount: parseInt(newExp.amount) || 0,
      date: newExp.date || new Date().toISOString().split("T")[0],
      category: newExp.category,
    };
    addExpense(exp);
    setExpenseModalVisible(false);
    setNewExp({
      description: "",
      amount: "",
      category: "Water Bill",
      date: new Date().toISOString().split("T")[0],
    });
  };

  const confirmDeleteExpense = (id: string) => {
    showAlert(
      "Delete Cost",
      "Are you sure you want to delete this operational cost?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => deleteExpense(id),
        },
      ],
    );
  };

  // --- Theme Variables ---
  const cardBg = isDarkMode ? "bg-[#1C1917]/95" : "bg-[#FDFBF7]/95";
  const text = isDarkMode ? "text-stone-100" : "text-stone-800";
  const placeholderColor = isDarkMode ? "#A8A29E" : "#78716C";
  const iconColor = isDarkMode ? "#A8A29E" : "#78716C";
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

      {/* --- Header & Search Section --- */}
      <View className={`px-4 pt-4 pb-2 ${platform === "web" ? "pl-20" : ""}`}>
        <View className="flex-row justify-between items-center mb-4">
          <View>
            <Text
              className="text-3xl font-black text-white tracking-tight"
              style={{
                textShadowColor: "rgba(0,0,0,0.6)",
                textShadowOffset: { width: 1, height: 2 },
                textShadowRadius: 4,
              }}
            >
              Operational Costs
            </Text>
            <Text
              className={`font-bold mt-1 ${isDarkMode ? "text-emerald-300" : "text-emerald-100"}`}
              style={{
                textShadowColor: "rgba(0,0,0,0.5)",
                textShadowOffset: { width: 1, height: 1 },
                textShadowRadius: 2,
              }}
            >
              Manage your expenses
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => setExpenseModalVisible(true)}
            className="bg-rose-600 p-2 rounded-full shadow-lg"
          >
            <Feather name="plus" size={24} color="#fff" />
          </TouchableOpacity>
        </View>

        <View
          className={`flex-row items-center p-3 rounded-2xl border ${borderStyle} shadow-sm ${cardBg} mt-2`}
        >
          <Feather name="search" size={20} color={iconColor} />
          <TextInput
            className={`flex-1 ml-2 font-medium ${text}`}
            placeholder="Search by expense description..."
            placeholderTextColor={placeholderColor}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery("")}>
              <Feather name="x-circle" size={20} color={iconColor} />
            </TouchableOpacity>
          )}
        </View>

        <View className="mt-4">
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            className="flex-row pb-2"
          >
            <TouchableOpacity
              onPress={() => setShowDateFilterModal(true)}
              className={`flex-row justify-between items-center px-4 py-3 rounded-xl border shadow-sm mr-3 ${isDarkMode ? "bg-stone-800 border-stone-700" : "bg-white border-emerald-100"}`}
            >
              <View className="flex-row items-center overflow-hidden">
                <Feather
                  name="calendar"
                  size={16}
                  color={isDarkMode ? "#6EE7B7" : "#059669"}
                />
                <Text
                  className={`ml-2 font-bold text-sm pr-3 ${isDarkMode ? "text-stone-200" : "text-stone-700"}`}
                  numberOfLines={1}
                >
                  {filterDate === "Custom" ? "Custom Range" : filterDate}
                </Text>
              </View>
              <Feather name="chevron-down" size={16} color={iconColor} />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setShowCategoryFilterModal(true)}
              className={`flex-row justify-between items-center px-4 py-3 rounded-xl border shadow-sm mr-3 ${isDarkMode ? "bg-stone-800 border-stone-700" : "bg-white border-emerald-100"}`}
            >
              <View className="flex-row items-center overflow-hidden">
                <Feather
                  name="layers"
                  size={16}
                  color={isDarkMode ? "#6EE7B7" : "#059669"}
                />
                <Text
                  className={`ml-2 font-bold text-sm pr-3 ${isDarkMode ? "text-stone-200" : "text-stone-700"}`}
                  numberOfLines={1}
                >
                  {filterCategory === "All" ? "All Categories" : filterCategory}
                </Text>
              </View>
              <Feather name="chevron-down" size={16} color={iconColor} />
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>

      {/* --- Expenses List --- */}
      <ScrollView
        className="px-4"
        showsVerticalScrollIndicator={true}
        indicatorStyle={isDarkMode ? "white" : "black"}
        contentContainerStyle={{ paddingBottom: 120 }}
      >
        {filteredExpenses.length === 0 && (
          <View
            className={`py-10 items-center justify-center rounded-[2rem] border ${borderStyle} ${cardBg}`}
          >
            <Feather
              name="inbox"
              size={48}
              color={iconColor}
              style={{ marginBottom: 16 }}
            />
            <Text className={`text-lg font-bold ${text}`}>
              No operational costs found.
            </Text>
          </View>
        )}
        {filteredExpenses.map((exp: Expense) => {
          let catConfig = {
            border: isDarkMode ? "#FB7185" : "#E11D48",
            bg: isDarkMode ? "bg-rose-900/40" : "bg-rose-100",
            icon: isDarkMode ? "#FDA4AF" : "#E11D48",
            iconName: "tag" as any,
            tagBg: isDarkMode
              ? "bg-rose-900/50 border-rose-800"
              : "bg-rose-100 border-rose-200",
            tagText: isDarkMode ? "text-rose-300" : "text-rose-700",
          };

          if (exp.category === "Water Bill") {
            catConfig = {
              border: isDarkMode ? "#38BDF8" : "#0284C7",
              bg: isDarkMode ? "bg-sky-900/40" : "bg-sky-100",
              icon: isDarkMode ? "#7DD3FC" : "#0284C7",
              iconName: "droplet",
              tagBg: isDarkMode
                ? "bg-sky-900/50 border-sky-800"
                : "bg-sky-100 border-sky-200",
              tagText: isDarkMode ? "text-sky-300" : "text-sky-700",
            };
          } else if (exp.category === "Electric Bill") {
            catConfig = {
              border: isDarkMode ? "#FBBF24" : "#D97706",
              bg: isDarkMode ? "bg-amber-900/40" : "bg-amber-100",
              icon: isDarkMode ? "#FCD34D" : "#D97706",
              iconName: "zap",
              tagBg: isDarkMode
                ? "bg-amber-900/50 border-amber-800"
                : "bg-amber-100 border-amber-200",
              tagText: isDarkMode ? "text-amber-300" : "text-amber-700",
            };
          } else if (exp.category === "Fertilizer") {
            catConfig = {
              border: isDarkMode ? "#34D399" : "#059669",
              bg: isDarkMode ? "bg-emerald-900/40" : "bg-emerald-100",
              icon: isDarkMode ? "#6EE7B7" : "#059669",
              iconName: "feather",
              tagBg: isDarkMode
                ? "bg-emerald-900/50 border-emerald-800"
                : "bg-emerald-100 border-emerald-200",
              tagText: isDarkMode ? "text-emerald-300" : "text-emerald-700",
            };
          } else if (exp.category === "Maintenance") {
            catConfig = {
              border: isDarkMode ? "#FB923C" : "#EA580C",
              bg: isDarkMode ? "bg-orange-900/40" : "bg-orange-100",
              icon: isDarkMode ? "#FDBA74" : "#EA580C",
              iconName: "tool",
              tagBg: isDarkMode
                ? "bg-orange-900/50 border-orange-800"
                : "bg-orange-100 border-orange-200",
              tagText: isDarkMode ? "text-orange-300" : "text-orange-700",
            };
          } else if (exp.category === "Logistics") {
            catConfig = {
              border: isDarkMode ? "#818CF8" : "#4F46E5",
              bg: isDarkMode ? "bg-indigo-900/40" : "bg-indigo-100",
              icon: isDarkMode ? "#A5B4FC" : "#4F46E5",
              iconName: "truck",
              tagBg: isDarkMode
                ? "bg-indigo-900/50 border-indigo-800"
                : "bg-indigo-100 border-indigo-200",
              tagText: isDarkMode ? "text-indigo-300" : "text-indigo-700",
            };
          }

          const activeCardBg = isDarkMode ? "bg-stone-900/90" : "bg-white/95";

          return (
            <View
              key={exp.id}
              className={`mb-5 rounded-[2rem] border border-l-8 ${borderStyle} shadow-md ${activeCardBg} backdrop-blur-md overflow-hidden`}
              style={[
                Platform.OS === "android" ? { elevation: 3 } : {},
                { borderLeftColor: catConfig.border },
              ]}
            >
              <View className="flex-row items-stretch justify-between p-4">
                <TouchableOpacity
                  className="flex-1 flex-row pr-3 items-center"
                  onPress={() => setViewExp(exp)}
                  activeOpacity={0.7}
                >
                  <View
                    className={`w-14 h-14 rounded-2xl items-center justify-center mr-4 shadow-sm ${catConfig.bg}`}
                  >
                    <Feather
                      name={catConfig.iconName}
                      size={24}
                      color={catConfig.icon}
                    />
                  </View>
                  <View className="flex-1 justify-center">
                    <Text
                      className={`text-lg font-black tracking-tight mb-1.5 ${text}`}
                      numberOfLines={1}
                    >
                      {exp.description}
                    </Text>
                    <View className="flex-row flex-wrap items-center mb-2">
                      <View
                        className={`px-3 py-1 rounded-full border ${catConfig.tagBg}`}
                      >
                        <Text
                          className={`text-[10px] font-black uppercase tracking-wider ${catConfig.tagText}`}
                        >
                          {exp.category}
                        </Text>
                      </View>
                    </View>
                    <View className="flex-row items-center mt-0.5">
                      <Feather
                        name="calendar"
                        size={12}
                        color={isDarkMode ? "#78716C" : "#A8A29E"}
                      />
                      <Text
                        className={`ml-1.5 text-xs font-bold ${isDarkMode ? "text-stone-400" : "text-stone-500"}`}
                      >
                        {exp.date}
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
                <View
                  className={`items-end justify-between border-l ${isDarkMode ? "border-stone-700/50" : "border-rose-100/60"} pl-4 py-1`}
                >
                  <Text className="text-rose-500 font-black text-xl tracking-tight">
                    -₱{exp.amount.toLocaleString()}
                  </Text>
                  {currentUserRole === "Admin" && (
                    <TouchableOpacity
                      onPress={() => confirmDeleteExpense(exp.id)}
                      className={`p-2 rounded-full mt-3 ${isDarkMode ? "bg-rose-900/20" : "bg-rose-50"}`}
                      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    >
                      <Feather
                        name="trash-2"
                        size={16}
                        color={isDarkMode ? "#FB7185" : "#E11D48"}
                      />
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            </View>
          );
        })}
        <View className="h-6" />
      </ScrollView>

      {/* --- Log Expense Modal --- */}
      {(platform === "web" || expenseModalVisible) && (
        <Modal
          visible={expenseModalVisible}
          animationType="fade"
          transparent={true}
          onRequestClose={() => setExpenseModalVisible(false)}
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.6)" }}
          >
            <SafeAreaView className="flex-1 w-full justify-center items-center p-4">
              <View
                className={`w-full max-w-md p-6 rounded-[2rem] shadow-2xl border ${borderStyle} ${cardBg} max-h-[95%]`}
              >
                <View
                  className={`flex-row justify-between items-center mb-6 pb-4 border-b ${isDarkMode ? "border-stone-800" : "border-rose-100"}`}
                >
                  <Text className={`text-2xl font-extrabold ${text}`}>
                    Log Operational Cost
                  </Text>
                  <TouchableOpacity
                    onPress={() => setExpenseModalVisible(false)}
                    className={`p-2 rounded-full ${isDarkMode ? "bg-stone-800" : "bg-rose-100"}`}
                  >
                    <Feather name="x" size={24} color={text} />
                  </TouchableOpacity>
                </View>
                <ScrollView
                  showsVerticalScrollIndicator={false}
                  keyboardShouldPersistTaps="handled"
                >
                  <Text className={`mb-2 font-bold ${text}`}>
                    Expense Description
                  </Text>
                  <TextInput
                    className={`p-4 rounded-xl mb-4 border ${isDarkMode ? "border-stone-700 bg-stone-900/60" : "border-rose-100 bg-white/70"} ${text}`}
                    placeholder="e.g., Equipment Maintenance"
                    placeholderTextColor={placeholderColor}
                    value={newExp.description}
                    onChangeText={(val) =>
                      setNewExp({ ...newExp, description: val })
                    }
                  />
                  <Text className={`mb-2 font-bold ${text}`}>Category</Text>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={true}
                    indicatorStyle={isDarkMode ? "white" : "black"}
                    className="mb-4 pb-2"
                    contentContainerStyle={{
                      flexDirection: "row",
                      alignItems: "center",
                    }}
                  >
                    {[
                      "Water Bill",
                      "Electric Bill",
                      "Fertilizer",
                      "Maintenance",
                      "Logistics",
                      "Other",
                    ].map((cat) => {
                      const isSelected = newExp.category === cat;
                      let btnClass = isDarkMode
                        ? "border-stone-800 bg-stone-900/60"
                        : "border-stone-200/60 bg-white/60";
                      let txtClass = text;
                      if (isSelected) {
                        if (cat === "Water Bill") {
                          btnClass = isDarkMode
                            ? "bg-sky-900/40 border-sky-500"
                            : "bg-sky-100 border-sky-600";
                          txtClass = isDarkMode
                            ? "text-sky-400"
                            : "text-sky-700";
                        } else if (cat === "Electric Bill") {
                          btnClass = isDarkMode
                            ? "bg-amber-900/40 border-amber-500"
                            : "bg-amber-100 border-amber-600";
                          txtClass = isDarkMode
                            ? "text-amber-400"
                            : "text-amber-700";
                        } else if (cat === "Fertilizer") {
                          btnClass = isDarkMode
                            ? "bg-emerald-900/40 border-emerald-500"
                            : "bg-emerald-100 border-emerald-600";
                          txtClass = isDarkMode
                            ? "text-emerald-400"
                            : "text-emerald-700";
                        } else if (cat === "Maintenance") {
                          btnClass = isDarkMode
                            ? "bg-orange-900/40 border-orange-500"
                            : "bg-orange-100 border-orange-600";
                          txtClass = isDarkMode
                            ? "text-orange-400"
                            : "text-orange-700";
                        } else if (cat === "Logistics") {
                          btnClass = isDarkMode
                            ? "bg-indigo-900/40 border-indigo-500"
                            : "bg-indigo-100 border-indigo-600";
                          txtClass = isDarkMode
                            ? "text-indigo-400"
                            : "text-indigo-700";
                        } else {
                          btnClass = isDarkMode
                            ? "bg-rose-900/40 border-rose-500"
                            : "bg-rose-100 border-rose-600";
                          txtClass = isDarkMode
                            ? "text-rose-400"
                            : "text-rose-700";
                        }
                      }
                      return (
                        <TouchableOpacity
                          key={cat}
                          onPress={() =>
                            setNewExp({ ...newExp, category: cat })
                          }
                          className={`px-5 py-3.5 rounded-full mr-3 border ${btnClass}`}
                        >
                          <Text className={`font-bold ${txtClass}`}>{cat}</Text>
                        </TouchableOpacity>
                      );
                    })}
                  </ScrollView>
                  <View
                    className={
                      platform === "web"
                        ? "flex-row flex-wrap -mx-3 items-start mt-4"
                        : "mt-4"
                    }
                  >
                    <View className={platform === "web" ? "w-1/2 px-3" : ""}>
                      <Text className={`mb-2 font-bold ${text}`}>
                        Amount (₱)
                      </Text>
                      <TextInput
                        className={`p-4 rounded-xl mb-4 border ${isDarkMode ? "border-stone-700 bg-stone-900/60" : "border-rose-100 bg-white/70"} ${text}`}
                        placeholder="e.g., 5000"
                        keyboardType="numeric"
                        placeholderTextColor={placeholderColor}
                        value={newExp.amount}
                        onChangeText={(val) =>
                          setNewExp({ ...newExp, amount: val })
                        }
                      />
                    </View>
                    <View className={platform === "web" ? "w-1/2 px-3" : ""}>
                      <Text className={`mb-2 font-bold ${text}`}>Date</Text>
                      <TextInput
                        className={`p-4 rounded-xl mb-8 border ${isDarkMode ? "border-stone-700 bg-stone-900/60" : "border-rose-100 bg-white/70"} ${text}`}
                        placeholder="YYYY-MM-DD"
                        placeholderTextColor={placeholderColor}
                        value={newExp.date}
                        onChangeText={(val) =>
                          setNewExp({ ...newExp, date: val })
                        }
                      />
                    </View>
                  </View>
                  <TouchableOpacity
                    onPress={handleAddExpense}
                    className="bg-rose-600 p-4 rounded-2xl items-center shadow-lg"
                  >
                    <Text className="text-white text-lg font-extrabold tracking-wide">
                      Save Expense
                    </Text>
                  </TouchableOpacity>
                </ScrollView>
              </View>
            </SafeAreaView>
          </KeyboardAvoidingView>
        </Modal>
      )}

      {/* --- View Expense Details Modal --- */}
      {(platform === "web" || !!viewExp) && (
        <Modal
          transparent
          visible={!!viewExp}
          animationType="fade"
          onRequestClose={() => setViewExp(null)}
        >
          <View
            style={{
              flex: 1,
              justifyContent: "center",
              alignItems: "center",
              backgroundColor: "rgba(0,0,0,0.7)",
              padding: 16,
            }}
          >
            <View
              className={`w-full max-w-md p-6 rounded-[2rem] shadow-2xl border ${borderStyle} ${cardBg}`}
            >
              {viewExp && (
                <>
                  <View
                    className={`flex-row justify-between items-center mb-6 pb-4 border-b ${isDarkMode ? "border-stone-800" : "border-rose-100"}`}
                  >
                    <Text className={`text-2xl font-extrabold ${text}`}>
                      Expense Details
                    </Text>
                    <TouchableOpacity
                      onPress={() => setViewExp(null)}
                      className={`p-2 rounded-full ${isDarkMode ? "bg-stone-800" : "bg-rose-100"}`}
                    >
                      <Feather name="x" size={24} color={text} />
                    </TouchableOpacity>
                  </View>
                  <View className="mb-6 space-y-3">
                    <Text
                      className={`text-base ${isDarkMode ? "text-stone-400" : "text-stone-500"}`}
                    >
                      Description:{" "}
                      <Text className={`font-semibold ${text}`}>
                        {viewExp.description}
                      </Text>
                    </Text>
                    <Text
                      className={`text-base ${isDarkMode ? "text-stone-400" : "text-stone-500"}`}
                    >
                      Category:{" "}
                      <Text className={`font-semibold ${text}`}>
                        {viewExp.category}
                      </Text>
                    </Text>
                    <Text
                      className={`text-base ${isDarkMode ? "text-stone-400" : "text-stone-500"}`}
                    >
                      Amount:{" "}
                      <Text className={`font-black text-lg text-rose-500`}>
                        -₱{viewExp.amount.toLocaleString()}
                      </Text>
                    </Text>
                    <Text
                      className={`text-base ${isDarkMode ? "text-stone-400" : "text-stone-500"}`}
                    >
                      Date:{" "}
                      <Text className={`font-semibold ${text}`}>
                        {viewExp.date}
                      </Text>
                    </Text>
                  </View>
                </>
              )}
            </View>
          </View>
        </Modal>
      )}

      {/* --- Filter Dropdown Modals --- */}
      {(platform === "web" || showDateFilterModal) && (
        <Modal
          visible={showDateFilterModal}
          transparent
          animationType="fade"
          onRequestClose={() => setShowDateFilterModal(false)}
        >
          <TouchableOpacity
            activeOpacity={1}
            onPress={() => setShowDateFilterModal(false)}
            className="flex-1 justify-center items-center bg-black/50 p-4"
          >
            <View
              className={`w-full max-w-sm rounded-[2rem] p-6 shadow-2xl border ${borderStyle} ${cardBg}`}
            >
              <Text className={`text-xl font-extrabold mb-4 ${text}`}>
                Filter by Date
              </Text>
              {[
                "All",
                "Today",
                "This Week",
                "This Month",
                "This Year",
                "Custom",
              ].map((opt) => (
                <TouchableOpacity
                  key={opt}
                  onPress={() => handleSelectDateFilter(opt)}
                  className={`py-4 border-b ${isDarkMode ? "border-stone-700/50" : "border-rose-100/60"}`}
                >
                  <Text
                    className={`text-lg ${filterDate === opt ? (isDarkMode ? "text-rose-400 font-bold" : "text-rose-600 font-bold") : text}`}
                  >
                    {opt === "Custom" ? "Custom Range..." : opt}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </TouchableOpacity>
        </Modal>
      )}

      {(platform === "web" || showCategoryFilterModal) && (
        <Modal
          visible={showCategoryFilterModal}
          transparent
          animationType="fade"
          onRequestClose={() => setShowCategoryFilterModal(false)}
        >
          <TouchableOpacity
            activeOpacity={1}
            onPress={() => setShowCategoryFilterModal(false)}
            className="flex-1 justify-center items-center bg-black/50 p-4"
          >
            <View
              className={`w-full max-w-sm rounded-[2rem] p-6 shadow-2xl border ${borderStyle} ${cardBg}`}
            >
              <Text className={`text-xl font-extrabold mb-4 ${text}`}>
                Filter by Category
              </Text>
              {[
                "All",
                "Water Bill",
                "Electric Bill",
                "Fertilizer",
                "Maintenance",
                "Logistics",
                "Other",
              ].map((opt) => {
                let activeText = isDarkMode
                  ? "text-rose-400 font-bold"
                  : "text-rose-600 font-bold";
                if (opt === "Water Bill")
                  activeText = isDarkMode
                    ? "text-sky-400 font-bold"
                    : "text-sky-600 font-bold";
                else if (opt === "Electric Bill")
                  activeText = isDarkMode
                    ? "text-amber-400 font-bold"
                    : "text-amber-600 font-bold";
                else if (opt === "Fertilizer")
                  activeText = isDarkMode
                    ? "text-emerald-400 font-bold"
                    : "text-emerald-600 font-bold";
                else if (opt === "Maintenance")
                  activeText = isDarkMode
                    ? "text-orange-400 font-bold"
                    : "text-orange-600 font-bold";
                else if (opt === "Logistics")
                  activeText = isDarkMode
                    ? "text-indigo-400 font-bold"
                    : "text-indigo-600 font-bold";

                return (
                  <TouchableOpacity
                    key={opt}
                    onPress={() => {
                      setFilterCategory(opt);
                      setShowCategoryFilterModal(false);
                    }}
                    className={`py-4 border-b ${isDarkMode ? "border-stone-700/50" : "border-rose-100/60"}`}
                  >
                    <Text
                      className={`text-lg ${filterCategory === opt ? activeText : text}`}
                    >
                      {opt}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </TouchableOpacity>
        </Modal>
      )}

      {(platform === "web" || showCustomDateModal) && (
        <Modal
          visible={showCustomDateModal}
          transparent
          animationType="fade"
          onRequestClose={() => setShowCustomDateModal(false)}
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={{
              flex: 1,
              backgroundColor: "rgba(0,0,0,0.6)",
              justifyContent: "center",
              alignItems: "center",
              padding: 16,
            }}
          >
            <View
              className={`w-full max-w-md p-6 rounded-[2rem] shadow-2xl border ${borderStyle} ${cardBg}`}
            >
              <View
                className={`flex-row justify-between items-center mb-6 pb-4 border-b ${isDarkMode ? "border-stone-800" : "border-rose-100"}`}
              >
                <View className="flex-row items-center">
                  <Feather
                    name="calendar"
                    size={24}
                    color={isDarkMode ? "#FDA4AF" : "#E11D48"}
                    className="mr-3"
                  />
                  <Text className={`text-xl font-extrabold ${text}`}>
                    Custom Date Range
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => setShowCustomDateModal(false)}
                  className={`p-2 rounded-full ${isDarkMode ? "bg-stone-800" : "bg-rose-100"}`}
                >
                  <Feather name="x" size={20} color={text} />
                </TouchableOpacity>
              </View>

              <Text className={`mb-2 font-bold ${text}`}>Start Date</Text>
              <View
                className={`flex-row items-center rounded-xl mb-4 border ${isDarkMode ? "border-stone-700 bg-stone-900/60" : "border-rose-100 bg-white/70"}`}
              >
                <TextInput
                  className={`flex-1 p-4 ${text}`}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor={placeholderColor}
                  value={customDateRange.start}
                  onChangeText={(val) =>
                    setCustomDateRange({ ...customDateRange, start: val })
                  }
                />
                <View className="pr-4 py-4">
                  <Feather
                    name="chevrons-right"
                    size={20}
                    color={placeholderColor}
                  />
                </View>
              </View>

              <Text className={`mb-2 font-bold ${text}`}>End Date</Text>
              <View
                className={`flex-row items-center rounded-xl mb-8 border ${isDarkMode ? "border-stone-700 bg-stone-900/60" : "border-rose-100 bg-white/70"}`}
              >
                <TextInput
                  className={`flex-1 p-4 ${text}`}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor={placeholderColor}
                  value={customDateRange.end}
                  onChangeText={(val) =>
                    setCustomDateRange({ ...customDateRange, end: val })
                  }
                />
                <View className="pr-4 py-4">
                  <Feather
                    name="chevrons-left"
                    size={20}
                    color={placeholderColor}
                  />
                </View>
              </View>

              <View className="flex-row space-x-3">
                <TouchableOpacity
                  onPress={() => setShowCustomDateModal(false)}
                  className={`flex-1 p-4 rounded-2xl items-center border ${isDarkMode ? "border-stone-700 bg-stone-800" : "border-stone-300 bg-stone-200"}`}
                >
                  <Text className={`text-base font-bold ${text}`}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={applyCustomDate}
                  className="flex-1 bg-rose-600 p-4 rounded-2xl items-center shadow-lg"
                >
                  <Text className="text-white text-base font-extrabold tracking-wide">
                    Apply
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </KeyboardAvoidingView>
        </Modal>
      )}
    </SafeAreaView>
  );
}

// ============================================================================
// [3] Main Operational Costs Screen Component
// ============================================================================
// Determines the platform and renders the OperationalCostsContent appropriately.
export default function OperationalCostsScreen() {
  if (Platform.OS === "web") {
    return <OperationalCostsContent platform="web" />;
  } else if (Platform.OS === "android" || Platform.OS === "ios") {
    return <OperationalCostsContent platform="native" />;
  }
  return null;
}
