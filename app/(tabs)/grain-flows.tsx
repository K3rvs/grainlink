import { FarmvilleBackground } from "@/components/FarmvilleBackground";
import { GrainFlow, useAppContext } from "@/context/AppContext";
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
// [2] GrainFlowContent Component
// ============================================================================
function GrainFlowContent({ platform }: { platform: "web" | "native" }) {
  // --- State Management ---
  const {
    isDarkMode,
    showAlert,
    grainFlows,
    addGrainFlow,
    deleteGrainFlow,
    updateInventory,
    addExpense,
    inventory,
  } = useAppContext();
  const [modalVisible, setModalVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterDate, setFilterDate] = useState("All");
  const [filterProduct, setFilterProduct] = useState("All");
  const [filterType, setFilterType] = useState("All");
  const [showDateFilterModal, setShowDateFilterModal] = useState(false);
  const [showProductFilterModal, setShowProductFilterModal] = useState(false);
  const [showTypeFilterModal, setShowTypeFilterModal] = useState(false);
  const [showCustomDateModal, setShowCustomDateModal] = useState(false);
  const [customDateRange, setCustomDateRange] = useState({
    start: "",
    end: "",
  });
  const [generatedId, setGeneratedId] = useState("");
  const [viewFlow, setViewFlow] = useState<GrainFlow | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(
    null,
  );

  const [currentUser, setCurrentUser] = useState("System Auto");
  const [currentUserRole, setCurrentUserRole] = useState("Staff");

  const [newFlow, setNewFlow] = useState({
    flowType: "Buy from a client" as
      | "Buy from a client"
      | "Own Farm"
      | "Sell Inventory",
    source: "",
    contactNumber: "",
    staff: "",
    staffPosition: "Mill Operator",
    productType: "Paddy rice",
    quantity: "",
    cost: "",
    date: new Date().toISOString().split("T")[0],
  });

  // --- Effects ---
  useEffect(() => {
    AsyncStorage.getItem("userName").then((name) => {
      if (name) setCurrentUser(name);
    });
    AsyncStorage.getItem("userRole").then((role) => {
      if (role) setCurrentUserRole(role);
    });
  }, []);

  // --- Derived State ---
  const filteredFlows = grainFlows.filter((flow) => {
    const matchSearch = flow.source
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchProduct =
      filterProduct === "All" || flow.productType === filterProduct;
    const matchType = filterType === "All" || flow.flowType === filterType;

    let matchDate = true;
    if (filterDate !== "All") {
      const txDate = new Date(flow.date);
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
    return matchSearch && matchProduct && matchDate && matchType;
  });

  const totalVolumeIn = filteredFlows
    .filter((f) => f.flowType !== "Sell Inventory")
    .reduce((sum, flow) => sum + flow.quantity, 0);

  const totalVolumeOut = filteredFlows
    .filter((f) => f.flowType === "Sell Inventory")
    .reduce((sum, flow) => sum + flow.quantity, 0);

  const totalSpent = filteredFlows
    .filter((f) => f.flowType === "Buy from a client")
    .reduce((sum, flow) => sum + flow.cost, 0);

  const totalRevenue = filteredFlows
    .filter((f) => f.flowType === "Sell Inventory")
    .reduce((sum, flow) => sum + flow.cost, 0);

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

  const openModal = () => {
    // Get local date to avoid UTC rollover mismatches
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, "0");
    const dd = String(today.getDate()).padStart(2, "0");
    const uniqueSuffix = Date.now().toString().slice(-4);
    setGeneratedId(`GF-${yyyy}${mm}${dd}-${uniqueSuffix}`);
    setModalVisible(true);
  };

  const handleAddFlow = () => {
    const qty = parseInt(newFlow.quantity);
    const cost = parseInt(newFlow.cost) || 0;

    if (!qty || isNaN(qty) || qty <= 0) {
      showAlert("Validation Error", "Please enter a valid quantity.");
      return;
    }

    if (newFlow.flowType === "Sell Inventory") {
      const item = inventory.find(
        (i) =>
          i.type.toLowerCase() ===
          (newFlow.productType || "Paddy rice").toLowerCase(),
      );
      if (!item || item.quantity < qty) {
        showAlert(
          "Validation Error",
          "Not enough stock in inventory for this sale.",
        );
        return;
      }
    }

    if (
      (newFlow.flowType === "Buy from a client" ||
        newFlow.flowType === "Sell Inventory") &&
      (!newFlow.source || !newFlow.cost || !newFlow.productType)
    ) {
      showAlert(
        "Validation Error",
        "This transaction requires client/source name, product type, and price.",
      );
      return;
    }
    if (!newFlow.staff) {
      showAlert(
        "Validation Error",
        "Please enter the staff who handled the transaction.",
      );
      return;
    }

    const flow: GrainFlow = {
      id: generatedId,
      flowType: newFlow.flowType,
      source: newFlow.flowType === "Own Farm" ? "Own Harvest" : newFlow.source,
      contactNumber: newFlow.contactNumber,
      staff: newFlow.staff,
      staffPosition: newFlow.staffPosition,
      productType:
        newFlow.flowType === "Own Farm" ? "Paddy rice" : newFlow.productType,
      quantity: qty,
      cost: newFlow.flowType === "Own Farm" ? 0 : cost,
      date: newFlow.date || new Date().toISOString().split("T")[0],
      insertedBy: currentUser,
      insertedByRole: currentUserRole,
    };

    addGrainFlow(flow);

    if (newFlow.flowType === "Sell Inventory") {
      updateInventory(flow.productType || "Paddy rice", qty, "deduct");
    } else {
      updateInventory(flow.productType || "Paddy rice", qty, "add");
    }

    // Deduct money if purchasing
    if (newFlow.flowType === "Buy from a client") {
      addExpense({
        id: `${generatedId}-exp`,
        description: `Purchased ${flow.productType} from ${newFlow.source}`,
        amount: cost,
        category: "Other",
        date: newFlow.date || new Date().toISOString().split("T")[0],
      });
    }

    setModalVisible(false);
    setNewFlow({
      flowType: "Buy from a client",
      source: "",
      contactNumber: "",
      staff: "",
      staffPosition: "Mill Operator",
      productType: "Paddy rice",
      quantity: "",
      cost: "",
      date: new Date().toISOString().split("T")[0],
    });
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
              Grain Flow
            </Text>
            <Text
              className={`font-bold mt-1 ${isDarkMode ? "text-emerald-300" : "text-emerald-100"}`}
              style={{
                textShadowColor: "rgba(0,0,0,0.5)",
                textShadowOffset: { width: 1, height: 1 },
                textShadowRadius: 2,
              }}
            >
              Palay Purchases & Harvests
            </Text>
          </View>
          <TouchableOpacity
            onPress={openModal}
            className="bg-blue-600 p-2 rounded-full shadow-lg"
          >
            <Feather name="download" size={24} color="#fff" />
          </TouchableOpacity>
        </View>

        <View
          className={`flex-row items-center p-3 rounded-2xl border ${borderStyle} shadow-sm ${cardBg} mt-2`}
        >
          <Feather name="search" size={20} color={iconColor} />
          <TextInput
            className={`flex-1 ml-2 font-medium ${text}`}
            placeholder="Search by client/source name..."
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
              onPress={() => setShowProductFilterModal(true)}
              className={`flex-row justify-between items-center px-4 py-3 rounded-xl border shadow-sm mr-3 ${isDarkMode ? "bg-stone-800 border-stone-700" : "bg-white border-emerald-100"}`}
            >
              <View className="flex-row items-center overflow-hidden">
                <Feather
                  name="package"
                  size={16}
                  color={isDarkMode ? "#6EE7B7" : "#059669"}
                />
                <Text
                  className={`ml-2 font-bold text-sm pr-3 ${isDarkMode ? "text-stone-200" : "text-stone-700"}`}
                  numberOfLines={1}
                >
                  {filterProduct === "All" ? "All Products" : filterProduct}
                </Text>
              </View>
              <Feather name="chevron-down" size={16} color={iconColor} />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setShowTypeFilterModal(true)}
              className={`flex-row justify-between items-center px-4 py-3 rounded-xl border shadow-sm mr-2 ${isDarkMode ? "bg-stone-800 border-stone-700" : "bg-white border-emerald-100"}`}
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
                  {filterType === "All" ? "All Types" : filterType}
                </Text>
              </View>
              <Feather name="chevron-down" size={16} color={iconColor} />
            </TouchableOpacity>
          </ScrollView>
        </View>

        {/* --- KPI Summary Section --- */}
        <View className="flex-row flex-wrap justify-between mb-2 mt-3 px-1">
          <View className={`p-3 rounded-[1.5rem] border w-[48%] mb-3 shadow-sm ${isDarkMode ? "bg-emerald-900/30 border-emerald-800" : "bg-emerald-50 border-emerald-200"}`}>
            <View className="flex-row items-center mb-1">
              <Feather name="download-cloud" size={14} color={isDarkMode ? "#34D399" : "#059669"} />
              <Text className={`text-[10px] font-extrabold uppercase tracking-widest ml-1.5 ${isDarkMode ? "text-emerald-400" : "text-emerald-700"}`} numberOfLines={1}>Volume In</Text>
            </View>
            <Text className={`text-lg sm:text-xl font-black ${isDarkMode ? "text-emerald-100" : "text-emerald-900"}`} numberOfLines={1} adjustsFontSizeToFit>{totalVolumeIn.toLocaleString()} kg</Text>
          </View>

          <View className={`p-3 rounded-[1.5rem] border w-[48%] mb-3 shadow-sm ${isDarkMode ? "bg-amber-900/30 border-amber-800" : "bg-amber-50 border-amber-200"}`}>
            <View className="flex-row items-center mb-1">
              <Feather name="upload-cloud" size={14} color={isDarkMode ? "#FBBF24" : "#D97706"} />
              <Text className={`text-[10px] font-extrabold uppercase tracking-widest ml-1.5 ${isDarkMode ? "text-amber-400" : "text-amber-700"}`} numberOfLines={1}>Volume Out</Text>
            </View>
            <Text className={`text-lg sm:text-xl font-black ${isDarkMode ? "text-amber-100" : "text-amber-900"}`} numberOfLines={1} adjustsFontSizeToFit>{totalVolumeOut.toLocaleString()} kg</Text>
          </View>

          <View className={`p-3 rounded-[1.5rem] border w-[48%] shadow-sm ${isDarkMode ? "bg-rose-900/30 border-rose-800" : "bg-rose-50 border-rose-200"}`}>
            <View className="flex-row items-center mb-1">
              <Feather name="trending-down" size={14} color={isDarkMode ? "#FB7185" : "#E11D48"} />
              <Text className={`text-[10px] font-extrabold uppercase tracking-widest ml-1.5 ${isDarkMode ? "text-rose-400" : "text-rose-700"}`} numberOfLines={1}>Total Spent</Text>
            </View>
            <Text className={`text-lg sm:text-xl font-black ${isDarkMode ? "text-rose-100" : "text-rose-900"}`} numberOfLines={1} adjustsFontSizeToFit>₱{totalSpent.toLocaleString()}</Text>
          </View>

          <View className={`p-3 rounded-[1.5rem] border w-[48%] shadow-sm ${isDarkMode ? "bg-blue-900/30 border-blue-800" : "bg-blue-50 border-blue-200"}`}>
            <View className="flex-row items-center mb-1">
              <Feather name="trending-up" size={14} color={isDarkMode ? "#60A5FA" : "#2563EB"} />
              <Text className={`text-[10px] font-extrabold uppercase tracking-widest ml-1.5 ${isDarkMode ? "text-blue-400" : "text-blue-700"}`} numberOfLines={1}>Total Revenue</Text>
            </View>
            <Text className={`text-lg sm:text-xl font-black ${isDarkMode ? "text-blue-100" : "text-blue-900"}`} numberOfLines={1} adjustsFontSizeToFit>₱{totalRevenue.toLocaleString()}</Text>
          </View>
        </View>

        <Text
          className={`text-sm mb-2 font-medium px-2 mt-2 ${isDarkMode ? "text-stone-400" : "text-stone-500"}`}
        >
          Showing {filteredFlows.length} log
          {filteredFlows.length !== 1 ? "s" : ""}
        </Text>
      </View>

      <ScrollView className="px-4" showsVerticalScrollIndicator={false}>
        {filteredFlows.length === 0 && (
          <View
            className={`py-10 items-center justify-center rounded-[2rem] border ${borderStyle} ${cardBg}`}
          >
            <Feather
              name="inbox"
              size={48}
              color={iconColor}
              style={{ marginBottom: 16 }}
            />
            <Text className={`text-lg font-bold ${text}`}>No logs found.</Text>
          </View>
        )}
        {filteredFlows.map((flow) => {
          let typeColorConfig = {
            border: isDarkMode ? "#10B981" : "#059669",
            bg: isDarkMode ? "bg-emerald-900/40" : "bg-emerald-100",
            icon: isDarkMode ? "#34D399" : "#059669",
            iconName: "home" as any,
            tagBg: isDarkMode ? "bg-emerald-900/50" : "bg-emerald-100",
            tagText: isDarkMode ? "text-emerald-400" : "text-emerald-700"
          };
          if (flow.flowType === "Buy from a client") {
            typeColorConfig = {
              border: isDarkMode ? "#3B82F6" : "#2563EB",
              bg: isDarkMode ? "bg-blue-900/40" : "bg-blue-100",
              icon: isDarkMode ? "#60A5FA" : "#2563EB",
              iconName: "shopping-cart" as any,
              tagBg: isDarkMode ? "bg-blue-900/50" : "bg-blue-100",
              tagText: isDarkMode ? "text-blue-400" : "text-blue-700"
            };
          } else if (flow.flowType === "Sell Inventory") {
            typeColorConfig = {
              border: isDarkMode ? "#F59E0B" : "#D97706",
              bg: isDarkMode ? "bg-amber-900/40" : "bg-amber-100",
              icon: isDarkMode ? "#FBBF24" : "#D97706",
              iconName: "truck" as any,
              tagBg: isDarkMode ? "bg-amber-900/50" : "bg-amber-100",
              tagText: isDarkMode ? "text-amber-400" : "text-amber-700"
            };
          }

          return (
          <View
            key={flow.id}
              className={`mb-4 rounded-[1.5rem] border border-l-8 ${borderStyle} shadow-md ${cardBg}`}
              style={[
                Platform.OS === "android" ? { elevation: 3 } : {},
                { borderLeftColor: typeColorConfig.border }
              ]}
          >
              <View className="flex-row items-stretch justify-between p-4">
              <TouchableOpacity
                  className="flex-1 flex-row pr-3 items-center"
                onPress={() => setViewFlow(flow)}
                activeOpacity={0.7}
              >
                  <View className={`w-12 h-12 rounded-2xl items-center justify-center mr-3 ${typeColorConfig.bg}`}>
                    <Feather name={typeColorConfig.iconName} size={22} color={typeColorConfig.icon} />
                  </View>
                  <View className="flex-1 justify-center">
                    <Text className={`text-lg font-black tracking-tight mb-1 ${text}`} numberOfLines={1}>
                    {flow.source}
                  </Text>
                    <View className="flex-row flex-wrap items-center mb-1">
                      <View className={`px-2 py-0.5 rounded-md ${typeColorConfig.tagBg}`}>
                        <Text className={`text-[10px] font-black uppercase tracking-wider ${typeColorConfig.tagText}`}>
                      {flow.flowType}
                    </Text>
                  </View>
                </View>
                    <View className="flex-row items-center mt-0.5">
                      <Feather name="clock" size={12} color={isDarkMode ? "#78716C" : "#A8A29E"} />
                      <Text className={`ml-1.5 text-xs font-bold ${isDarkMode ? "text-stone-400" : "text-stone-500"}`} numberOfLines={1}>
                        {flow.date} • {flow.quantity} kg ({flow.productType || "Paddy rice"})
                      </Text>
                    </View>
                  </View>
              </TouchableOpacity>

              <View
                  className={`items-end justify-between border-l pl-4 py-1 ${isDarkMode ? "border-stone-700/50" : "border-emerald-100/60"}`}
              >
                {flow.flowType === "Sell Inventory" ? (
                    <Text className="text-emerald-500 font-black text-xl tracking-tight">
                    +₱{flow.cost.toLocaleString()}
                  </Text>
                ) : flow.flowType === "Buy from a client" ? (
                    <Text className="text-red-500 font-black text-xl tracking-tight">
                    -₱{flow.cost.toLocaleString()}
                  </Text>
                ) : (
                  <View />
                )}
                {currentUserRole === "Admin" && (
                  <TouchableOpacity
                    onPress={() => setShowDeleteConfirm(flow.id)}
                      className={`p-2 rounded-full mt-3 ${isDarkMode ? "bg-red-900/20" : "bg-red-50"}`}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  >
                    <Feather
                      name="trash-2"
                      size={16}
                      color={isDarkMode ? "#F87171" : "#EF4444"}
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

      {(platform === "web" || modalVisible) && (
        <Modal
          visible={modalVisible}
          animationType="fade"
          transparent={true}
          onRequestClose={() => setModalVisible(false)}
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.6)" }}
          >
            <SafeAreaView className="flex-1 w-full justify-center items-center p-4">
              <View
                className={`w-full ${platform === "web" ? "max-w-3xl" : "max-w-md"} p-6 rounded-[2rem] shadow-2xl border ${borderStyle} ${cardBg} max-h-[95%]`}
              >
                <View
                  className={`flex-row justify-between items-center mb-6 pb-4 border-b ${isDarkMode ? "border-stone-800" : "border-emerald-100"}`}
                >
                  <Text className={`text-2xl font-extrabold ${text}`}>
                    Log Grain Flow
                  </Text>
                  <TouchableOpacity
                    onPress={() => setModalVisible(false)}
                    className={`p-2 rounded-full ${isDarkMode ? "bg-stone-800" : "bg-emerald-100"}`}
                  >
                    <Feather name="x" size={24} color={text} />
                  </TouchableOpacity>
                </View>
                <ScrollView
                  showsVerticalScrollIndicator={false}
                  keyboardShouldPersistTaps="handled"
                >
                  <View
                    className={`p-4 rounded-2xl mb-4 items-center flex-row justify-between border ${isDarkMode ? "bg-stone-800/80 border-stone-700" : "bg-stone-100 border-stone-200"}`}
                  >
                    <Text
                      className={`font-bold text-sm uppercase tracking-widest ${isDarkMode ? "text-stone-400" : "text-stone-500"}`}
                    >
                      Flow ID
                    </Text>
                    <Text className={`font-black text-xl ${text}`}>
                      {generatedId}
                    </Text>
                  </View>

                  <Text className={`mb-2 font-bold ${text}`}>Flow Type</Text>
                  <View className="flex-row justify-between mb-4">
                    {([
                      { type: "Buy from a client", icon: "shopping-cart", colorConfig: "blue" },
                      { type: "Own Farm", icon: "home", colorConfig: "emerald" },
                      { type: "Sell Inventory", icon: "truck", colorConfig: "amber" }
                    ] as const).map(({ type, icon, colorConfig }) => {
                      const isSelected = newFlow.flowType === type;
                      let btnClass = isDarkMode ? "border-stone-800 bg-stone-900/60" : "border-emerald-50 bg-white/60";
                      let txtClass = text;
                      let iconColor = isDarkMode ? "#A8A29E" : "#78716C";

                      if (isSelected) {
                        if (colorConfig === "blue") {
                          btnClass = isDarkMode ? "bg-blue-900/40 border-blue-500" : "bg-blue-100 border-blue-600";
                          txtClass = isDarkMode ? "text-blue-400" : "text-blue-700";
                          iconColor = isDarkMode ? "#60A5FA" : "#2563EB";
                        } else if (colorConfig === "emerald") {
                          btnClass = isDarkMode ? "bg-emerald-900/40 border-emerald-500" : "bg-emerald-100 border-emerald-600";
                          txtClass = isDarkMode ? "text-emerald-400" : "text-emerald-700";
                          iconColor = isDarkMode ? "#34D399" : "#059669";
                        } else {
                          btnClass = isDarkMode ? "bg-amber-900/40 border-amber-500" : "bg-amber-100 border-amber-600";
                          txtClass = isDarkMode ? "text-amber-400" : "text-amber-700";
                          iconColor = isDarkMode ? "#FBBF24" : "#D97706";
                        }
                      }

                      return (
                        <TouchableOpacity
                          key={type}
                          onPress={() =>
                            setNewFlow({
                              ...newFlow,
                              flowType: type,
                              source: type === "Own Farm" ? "Own Harvest" : "",
                              cost: type === "Own Farm" ? "0" : newFlow.cost,
                            })
                          }
                          className={`flex-1 p-3 rounded-xl mx-1 items-center justify-center border ${btnClass}`}
                        >
                          <Feather name={icon as any} size={20} color={iconColor} style={{ marginBottom: 4 }} />
                          <Text className={`font-bold text-center text-[10px] leading-tight ${txtClass}`}>
                            {type}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>

                  {newFlow.flowType === "Buy from a client" ? (
                    <View
                      className={`mb-6 p-3 rounded-xl border flex-row items-center ${isDarkMode ? "bg-blue-900/20 border-blue-900/50" : "bg-blue-50 border-blue-200"}`}
                    >
                      <Feather
                        name="info"
                        size={16}
                        color={isDarkMode ? "#60A5FA" : "#2563EB"}
                        style={{ marginRight: 8 }}
                      />
                      <Text
                        className={`text-xs flex-1 ${isDarkMode ? "text-blue-400" : "text-blue-700"}`}
                      >
                        The rice mill will buy from a client. These would lead
                        to more stocks on items in the inventory page. However,
                        these would also apply to the expenses page since the
                        rice mill has to pay the client/seller.
                      </Text>
                    </View>
                  ) : newFlow.flowType === "Own Farm" ? (
                    <View
                      className={`mb-6 p-3 rounded-xl border flex-row items-center ${isDarkMode ? "bg-emerald-900/20 border-emerald-900/50" : "bg-emerald-50 border-emerald-200"}`}
                    >
                      <Feather
                        name="info"
                        size={16}
                        color={isDarkMode ? "#34D399" : "#059669"}
                        style={{ marginRight: 8 }}
                      />
                      <Text
                        className={`text-xs flex-1 ${isDarkMode ? "text-emerald-400" : "text-emerald-700"}`}
                      >
                        A mill manager/ mill staff will register the paddy rice
                        harvested from the rice mill's own farm.
                      </Text>
                    </View>
                  ) : (
                    <View
                      className={`mb-6 p-3 rounded-xl border flex-row items-center ${isDarkMode ? "bg-amber-900/20 border-amber-900/50" : "bg-amber-50 border-amber-200"}`}
                    >
                      <Feather
                        name="info"
                        size={16}
                        color={isDarkMode ? "#FBBF24" : "#D97706"}
                        style={{ marginRight: 8 }}
                      />
                      <Text
                        className={`text-xs flex-1 ${isDarkMode ? "text-amber-400" : "text-amber-700"}`}
                      >
                        The rice mill will sell the items in the inventory to a
                        client/buyer. These would lead to profit. However, these
                        would also reflect on the stocks on items in the
                        inventory.
                      </Text>
                    </View>
                  )}

                  <View
                    className={
                      platform === "web" ? "flex-row flex-wrap -mx-3" : ""
                    }
                  >
                    <View className={platform === "web" ? "w-1/2 px-3" : ""}>
                      <Text className={`mb-2 font-bold ${text}`}>
                        Staff Handled
                      </Text>
                      <TextInput
                        className={`p-4 rounded-xl mb-4 border ${isDarkMode ? "border-stone-700 bg-stone-900/60" : "border-emerald-100 bg-white/70"} ${text}`}
                        placeholder="Name of staff"
                        placeholderTextColor={placeholderColor}
                        value={newFlow.staff}
                        onChangeText={(val) =>
                          setNewFlow({ ...newFlow, staff: val })
                        }
                      />
                    </View>
                    <View className={platform === "web" ? "w-1/2 px-3" : ""}>
                      <Text className={`mb-2 font-bold ${text}`}>
                        Staff Position
                      </Text>
                      <View className="flex-row justify-between mb-4">
                        {["Mill Manager", "Mill Operator"].map((pos) => (
                          <TouchableOpacity
                            key={pos}
                            onPress={() =>
                              setNewFlow({ ...newFlow, staffPosition: pos })
                            }
                            className={`flex-1 p-4 rounded-xl mx-1 items-center border ${newFlow.staffPosition === pos ? (isDarkMode ? "bg-emerald-900/40 border-emerald-500" : "bg-emerald-100 border-emerald-600") : isDarkMode ? "border-stone-800 bg-stone-900/60" : "border-emerald-50 bg-white/60"}`}
                          >
                            <Text
                              className={`font-bold ${newFlow.staffPosition === pos ? (isDarkMode ? "text-emerald-400" : "text-emerald-700") : text}`}
                            >
                              {pos}
                            </Text>
                          </TouchableOpacity>
                        ))}
                      </View>
                    </View>
                  </View>

                  {newFlow.flowType !== "Own Farm" && (
                    <View
                      className={
                        platform === "web" ? "flex-row flex-wrap -mx-3" : ""
                      }
                    >
                      <View className={platform === "web" ? "w-1/2 px-3" : ""}>
                        <Text className={`mb-2 font-bold ${text}`}>
                          Client's Name
                        </Text>
                        <TextInput
                          className={`p-4 rounded-xl mb-4 border ${isDarkMode ? "border-stone-700 bg-stone-900/60" : "border-emerald-100 bg-white/70"} ${text}`}
                          placeholder="e.g., Juan Dela Cruz"
                          placeholderTextColor={placeholderColor}
                          value={newFlow.source}
                          onChangeText={(val) =>
                            setNewFlow({ ...newFlow, source: val })
                          }
                        />
                      </View>
                      <View className={platform === "web" ? "w-1/2 px-3" : ""}>
                        <Text className={`mb-2 font-bold ${text}`}>
                          Contact Number
                        </Text>
                        <TextInput
                          className={`p-4 rounded-xl mb-4 border ${isDarkMode ? "border-stone-700 bg-stone-900/60" : "border-emerald-100 bg-white/70"} ${text}`}
                          placeholder="e.g., 0912 345 6789"
                          keyboardType="phone-pad"
                          placeholderTextColor={placeholderColor}
                          value={newFlow.contactNumber}
                          onChangeText={(val) =>
                            setNewFlow({ ...newFlow, contactNumber: val })
                          }
                        />
                      </View>
                    </View>
                  )}

                  <Text className={`mb-2 font-bold mt-2 ${text}`}>
                    Product Type
                  </Text>
                  {newFlow.flowType !== "Own Farm" ? (
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={true}
                      indicatorStyle={isDarkMode ? "white" : "black"}
                      className="mb-4 pb-2"
                    >
                      {[
                        "Standard milled rice",
                        "Premium milled rice",
                        "Broken milled rice",
                        "Rice husk",
                        "Rice bran",
                        "Paddy rice",
                      ].map((type) => (
                        <TouchableOpacity
                          key={type}
                          onPress={() =>
                            setNewFlow({ ...newFlow, productType: type })
                          }
                          className={`px-5 py-3.5 rounded-xl mr-3 border ${newFlow.productType === type ? (isDarkMode ? "bg-indigo-900/40 border-indigo-500" : "bg-indigo-100 border-indigo-600") : isDarkMode ? "border-stone-800 bg-stone-900/60" : "border-emerald-50 bg-white/60"}`}
                        >
                          <Text
                            className={`font-bold ${newFlow.productType === type ? (isDarkMode ? "text-indigo-400" : "text-indigo-700") : text}`}
                          >
                            {type}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  ) : (
                    <TextInput
                      className={`p-4 rounded-xl mb-4 border ${isDarkMode ? "border-stone-700 bg-stone-800/80 text-stone-400" : "border-emerald-200/60 bg-emerald-50 text-stone-500"} font-bold`}
                      value="Paddy rice"
                      editable={false}
                    />
                  )}

                  <View
                    className={
                      platform === "web" ? "flex-row flex-wrap -mx-3" : ""
                    }
                  >
                    <View className={platform === "web" ? "w-1/2 px-3" : ""}>
                      <Text className={`mb-2 font-bold ${text}`}>
                        Amount (kg)
                      </Text>
                      <TextInput
                        className={`p-4 rounded-xl mb-4 border ${isDarkMode ? "border-stone-700 bg-stone-900/60" : "border-emerald-100 bg-white/70"} ${text}`}
                        placeholder="e.g., 100"
                        keyboardType="numeric"
                        placeholderTextColor={placeholderColor}
                        value={newFlow.quantity}
                        onChangeText={(val) =>
                          setNewFlow({ ...newFlow, quantity: val })
                        }
                      />
                    </View>
                    {newFlow.flowType !== "Own Farm" && (
                      <View className={platform === "web" ? "w-1/2 px-3" : ""}>
                        <Text className={`mb-2 font-bold ${text}`}>
                          Price (₱)
                        </Text>
                        <TextInput
                          className={`p-4 rounded-xl mb-4 border ${isDarkMode ? "border-stone-700 bg-stone-900/60" : "border-emerald-100 bg-white/70"} ${text}`}
                          placeholder="e.g., 15000"
                          keyboardType="numeric"
                          placeholderTextColor={placeholderColor}
                          value={newFlow.cost}
                          onChangeText={(val) =>
                            setNewFlow({ ...newFlow, cost: val })
                          }
                        />
                      </View>
                    )}
                    <View className={platform === "web" ? "w-1/2 px-3" : ""}>
                      <Text className={`mb-2 font-bold ${text}`}>Date</Text>
                      <TextInput
                        className={`p-4 rounded-xl mb-4 border ${isDarkMode ? "border-stone-700 bg-stone-900/60" : "border-emerald-100 bg-white/70"} ${text}`}
                        placeholder="YYYY-MM-DD"
                        placeholderTextColor={placeholderColor}
                        value={newFlow.date}
                        onChangeText={(val) =>
                          setNewFlow({ ...newFlow, date: val })
                        }
                      />
                    </View>
                  </View>

                  <View
                    className={`mb-4 items-center flex-row justify-center space-x-2 pt-6 border-t ${isDarkMode ? "border-stone-800" : "border-stone-200"}`}
                  >
                    <Text
                      className={`font-semibold ${isDarkMode ? "text-stone-400" : "text-stone-500"}`}
                    >
                      Inserted By:
                    </Text>
                    <View
                      className={`px-3 py-1.5 rounded-md ${isDarkMode ? "bg-stone-800" : "bg-stone-200"}`}
                    >
                      <Text className={`font-black text-xs uppercase ${text}`}>
                        {currentUser} (
                        {currentUserRole === "Admin"
                          ? "Mill Manager"
                          : "Mill Operator"}
                        )
                      </Text>
                    </View>
                  </View>

                  <TouchableOpacity
                    onPress={handleAddFlow}
                    className="bg-blue-600 p-4 rounded-2xl items-center shadow-lg mt-4"
                  >
                    <Text className="text-white text-lg font-extrabold tracking-wide">
                      Save Log
                    </Text>
                  </TouchableOpacity>
                </ScrollView>
              </View>
            </SafeAreaView>
          </KeyboardAvoidingView>
        </Modal>
      )}

      {/* --- View Grain Flow Details Modal --- */}
      {(platform === "web" || !!viewFlow) && (
        <Modal
          transparent
          visible={!!viewFlow}
          animationType="fade"
          onRequestClose={() => setViewFlow(null)}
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
              {viewFlow && (
                <ScrollView showsVerticalScrollIndicator={true}>
                  <View
                    className={`flex-row justify-between items-center mb-6 pb-4 border-b ${isDarkMode ? "border-stone-800" : "border-emerald-100"}`}
                  >
                    <Text className={`text-2xl font-extrabold ${text}`}>
                      Flow Details
                    </Text>
                    <TouchableOpacity
                      onPress={() => setViewFlow(null)}
                      className={`p-2 rounded-full ${isDarkMode ? "bg-stone-800" : "bg-emerald-100"}`}
                    >
                      <Feather name="x" size={24} color={text} />
                    </TouchableOpacity>
                  </View>
                  <View className="mb-6 space-y-3">
                    <View className="flex-row justify-between mb-2 border-b pb-2 border-dashed border-stone-500/30">
                      <Text
                        className={`text-sm uppercase font-bold tracking-widest ${isDarkMode ? "text-stone-500" : "text-stone-400"}`}
                      >
                        Log ID
                      </Text>
                      <Text className={`font-black ${text}`}>
                        {viewFlow.id}
                      </Text>
                    </View>
                    <Text
                      className={`text-base ${isDarkMode ? "text-stone-400" : "text-stone-500"}`}
                    >
                      Type:{" "}
                      <Text className={`font-semibold ${text}`}>
                        {viewFlow.flowType}
                      </Text>
                    </Text>
                    <Text
                      className={`text-base ${isDarkMode ? "text-stone-400" : "text-stone-500"}`}
                    >
                      {viewFlow.flowType === "Buy from a client"
                        ? "Client Name: "
                        : "Source: "}
                      <Text className={`font-semibold ${text}`}>
                        {viewFlow.source}
                      </Text>
                    </Text>
                    {viewFlow.flowType === "Buy from a client" &&
                      viewFlow.contactNumber && (
                        <Text
                          className={`text-base ${isDarkMode ? "text-stone-400" : "text-stone-500"}`}
                        >
                          Contact Number:{" "}
                          <Text className={`font-semibold ${text}`}>
                            {viewFlow.contactNumber}
                          </Text>
                        </Text>
                      )}
                    <Text
                      className={`text-base ${isDarkMode ? "text-stone-400" : "text-stone-500"}`}
                    >
                      Product Type:{" "}
                      <Text className={`font-semibold ${text}`}>
                        {viewFlow.productType || "Paddy rice"}
                      </Text>
                    </Text>
                    <Text
                      className={`text-base ${isDarkMode ? "text-stone-400" : "text-stone-500"}`}
                    >
                      Quantity:{" "}
                      <Text className={`font-semibold ${text}`}>
                        +{viewFlow.quantity} kg
                      </Text>
                    </Text>
                    {viewFlow.flowType === "Sell Inventory" ? (
                      <Text
                        className={`text-base mt-2 ${isDarkMode ? "text-stone-400" : "text-stone-500"}`}
                      >
                        Revenue:{" "}
                        <Text className={`font-black text-xl text-emerald-500`}>
                          +₱{viewFlow.cost.toLocaleString()}
                        </Text>
                      </Text>
                    ) : viewFlow.flowType === "Buy from a client" ? (
                      <Text
                        className={`text-base mt-2 ${isDarkMode ? "text-stone-400" : "text-stone-500"}`}
                      >
                        Total Price:{" "}
                        <Text className={`font-black text-xl text-red-500`}>
                          -₱{viewFlow.cost.toLocaleString()}
                        </Text>
                      </Text>
                    ) : null}
                    <Text
                      className={`text-base ${isDarkMode ? "text-stone-400" : "text-stone-500"}`}
                    >
                      Date Logged:{" "}
                      <Text className={`font-semibold ${text}`}>
                        {viewFlow.date}
                      </Text>
                    </Text>
                    {viewFlow.staff && (
                      <Text
                        className={`text-base ${isDarkMode ? "text-stone-400" : "text-stone-500"} mt-2`}
                      >
                        Handled By:{" "}
                        <Text className={`font-semibold ${text}`}>
                          {viewFlow.staff} ({viewFlow.staffPosition})
                        </Text>
                      </Text>
                    )}
                    {viewFlow.insertedBy && (
                      <Text
                        className={`text-sm italic ${isDarkMode ? "text-stone-500" : "text-stone-400"} mt-4 border-t border-dashed pt-4 ${isDarkMode ? "border-stone-800" : "border-stone-300"}`}
                      >
                        Logged By System User: {viewFlow.insertedBy} (
                        {viewFlow.insertedByRole === "Admin"
                          ? "Mill Manager"
                          : viewFlow.insertedByRole === "Staff"
                            ? "Mill Operator"
                            : "System"}
                        )
                      </Text>
                    )}
                  </View>
                </ScrollView>
              )}
            </View>
          </View>
        </Modal>
      )}

      {/* --- Delete Confirmation Modal --- */}
      {(platform === "web" || showDeleteConfirm) && (
        <Modal
          transparent
          visible={!!showDeleteConfirm}
          animationType="fade"
          onRequestClose={() => setShowDeleteConfirm(null)}
        >
          <View
            style={{
              flex: 1,
              justifyContent: "center",
              alignItems: "center",
              backgroundColor: "rgba(0,0,0,0.6)",
              padding: 16,
            }}
          >
            <View
              className={`w-full max-w-sm p-6 rounded-2xl shadow-lg ${isDarkMode ? "bg-stone-800" : "bg-white"}`}
            >
              <Text className={`text-xl font-bold mb-2 ${text}`}>
                Delete Log
              </Text>
              <Text
                className={`text-base mb-6 ${isDarkMode ? "text-stone-300" : "text-stone-600"}`}
              >
                Are you sure you want to delete this grain flow log?
              </Text>
              <View className="flex-row justify-end mt-2">
                <TouchableOpacity
                  onPress={() => setShowDeleteConfirm(null)}
                  className={`px-4 py-2 rounded-lg ml-3 ${isDarkMode ? "bg-stone-700" : "bg-stone-200"}`}
                >
                  <Text
                    className={`font-bold ${!isDarkMode ? "text-stone-800" : "text-white"}`}
                  >
                    Cancel
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => {
                    if (showDeleteConfirm) deleteGrainFlow(showDeleteConfirm);
                    setShowDeleteConfirm(null);
                  }}
                  className="px-4 py-2 rounded-lg ml-3 bg-red-500"
                >
                  <Text className="font-bold text-white">Delete</Text>
                </TouchableOpacity>
              </View>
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
                  className={`py-4 border-b ${isDarkMode ? "border-stone-700/50" : "border-emerald-100/60"}`}
                >
                  <Text
                    className={`text-lg ${filterDate === opt ? (isDarkMode ? "text-emerald-400 font-bold" : "text-emerald-600 font-bold") : text}`}
                  >
                    {opt === "Custom" ? "Custom Range..." : opt}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </TouchableOpacity>
        </Modal>
      )}

      {(platform === "web" || showProductFilterModal) && (
        <Modal
          visible={showProductFilterModal}
          transparent
          animationType="fade"
          onRequestClose={() => setShowProductFilterModal(false)}
        >
          <TouchableOpacity
            activeOpacity={1}
            onPress={() => setShowProductFilterModal(false)}
            className="flex-1 justify-center items-center bg-black/50 p-4"
          >
            <View
              className={`w-full max-w-sm rounded-[2rem] p-6 shadow-2xl border ${borderStyle} ${cardBg}`}
            >
              <Text className={`text-xl font-extrabold mb-4 ${text}`}>
                Filter by Product
              </Text>
              {[
                "All",
                "Standard milled rice",
                "Premium milled rice",
                "Broken milled rice",
                "Rice husk",
                "Rice bran",
                "Paddy rice",
              ].map((opt) => (
                <TouchableOpacity
                  key={opt}
                  onPress={() => {
                    setFilterProduct(opt);
                    setShowProductFilterModal(false);
                  }}
                  className={`py-4 border-b ${isDarkMode ? "border-stone-700/50" : "border-emerald-100/60"}`}
                >
                  <Text
                    className={`text-lg ${filterProduct === opt ? (isDarkMode ? "text-indigo-400 font-bold" : "text-indigo-600 font-bold") : text}`}
                  >
                    {opt}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </TouchableOpacity>
        </Modal>
      )}

      {(platform === "web" || showTypeFilterModal) && (
        <Modal
          visible={showTypeFilterModal}
          transparent
          animationType="fade"
          onRequestClose={() => setShowTypeFilterModal(false)}
        >
          <TouchableOpacity
            activeOpacity={1}
            onPress={() => setShowTypeFilterModal(false)}
            className="flex-1 justify-center items-center bg-black/50 p-4"
          >
            <View
              className={`w-full max-w-sm rounded-[2rem] p-6 shadow-2xl border ${borderStyle} ${cardBg}`}
            >
              <Text className={`text-xl font-extrabold mb-4 ${text}`}>
                Filter by Inflow Type
              </Text>
              {["All", "Buy from a client", "Own Farm", "Sell Inventory"].map(
                (opt) => (
                  <TouchableOpacity
                    key={opt}
                    onPress={() => {
                      setFilterType(opt);
                      setShowTypeFilterModal(false);
                    }}
                    className={`py-4 border-b ${isDarkMode ? "border-stone-700/50" : "border-emerald-100/60"}`}
                  >
                    <Text
                      className={`text-lg ${filterType === opt ? (isDarkMode ? "text-emerald-400 font-bold" : "text-emerald-600 font-bold") : text}`}
                    >
                      {opt}
                    </Text>
                  </TouchableOpacity>
                ),
              )}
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
                className={`flex-row justify-between items-center mb-6 pb-4 border-b ${isDarkMode ? "border-stone-800" : "border-emerald-100"}`}
              >
                <View className="flex-row items-center">
                  <Feather
                    name="calendar"
                    size={24}
                    color={isDarkMode ? "#6EE7B7" : "#059669"}
                    className="mr-3"
                  />
                  <Text className={`text-xl font-extrabold ${text}`}>
                    Custom Date Range
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => setShowCustomDateModal(false)}
                  className={`p-2 rounded-full ${isDarkMode ? "bg-stone-800" : "bg-emerald-100"}`}
                >
                  <Feather name="x" size={20} color={text} />
                </TouchableOpacity>
              </View>

              <Text className={`mb-2 font-bold ${text}`}>Start Date</Text>
              <View
                className={`flex-row items-center rounded-xl mb-4 border ${isDarkMode ? "border-stone-700 bg-stone-900/60" : "border-emerald-100 bg-white/70"}`}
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
                className={`flex-row items-center rounded-xl mb-8 border ${isDarkMode ? "border-stone-700 bg-stone-900/60" : "border-emerald-100 bg-white/70"}`}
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
                  className="flex-1 bg-emerald-600 p-4 rounded-2xl items-center shadow-lg"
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
// [3] Main Grain Flow Screen Component
// ============================================================================
export default function GrainFlowScreen() {
  if (Platform.OS === "web") {
    return <GrainFlowContent platform="web" />;
  } else if (Platform.OS === "android" || Platform.OS === "ios") {
    return <GrainFlowContent platform="native" />;
  }
  return null;
}
