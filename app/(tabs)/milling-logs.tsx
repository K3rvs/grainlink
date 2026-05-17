import { FarmvilleBackground } from "@/components/FarmvilleBackground";
import { Transaction, useAppContext } from "@/context/AppContext";
import { Feather } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useLocalSearchParams } from "expo-router";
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
// [2] IncomeContent Component
// ============================================================================
// Contains the main logic and UI for the milling logs/income screen.
// Adapts its layout slightly depending on the platform passed as a prop.
function IncomeContent({ platform }: { platform: "web" | "native" }) {
  // --- State Management ---
  const {
    isDarkMode,
    showAlert,
    transactions,
    addTransaction,
    deleteTransaction,
    updateInventory,
    contacts,
    addContact,
    updateContact,
    inventory,
  } = useAppContext();
  const params = useLocalSearchParams();
  const [searchQuery, setSearchQuery] = useState("");

  // --- Filter States ---
  const [filterDate, setFilterDate] = useState("All");
  const [filterRice, setFilterRice] = useState("All");
  const [filterType, setFilterType] = useState("All");
  const [showDateFilterModal, setShowDateFilterModal] = useState(false);
  const [showRiceFilterModal, setShowRiceFilterModal] = useState(false);
  const [showTypeFilterModal, setShowTypeFilterModal] = useState(false);
  const [showCustomDateModal, setShowCustomDateModal] = useState(false);
  const [customDateRange, setCustomDateRange] = useState({
    start: "",
    end: "",
  });

  const [modalVisible, setModalVisible] = useState(false);
  const [modalStep, setModalStep] = useState<1 | 2>(1);
  const [generatedId, setGeneratedId] = useState("");
  const [currentUser, setCurrentUser] = useState("System Auto");
  const [currentUserRole, setCurrentUserRole] = useState("Staff");

  const [viewTx, setViewTx] = useState<Transaction | null>(null);
  const [handledViewTxId, setHandledViewTxId] = useState<string | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(
    null,
  );

  const [newTx, setNewTx] = useState({
    farmer: "",
    contactNumber: "",
    staff: "",
    staffPosition: "Mill Operator",
    paddyRice: "",
    quantity: "",
    serviceFeePerKg: "7.5",
    riceType: "Standard milled rice",
    riceHusk: "",
    riceBran: "",
    status: "Completed" as "Completed" | "Pending",
    millingType: "Client" as "Client" | "Personal",
    date: new Date().toISOString().split("T")[0],
  });

  // --- Effects ---
  useEffect(() => {
    // Load the person inserting the log dynamically
    AsyncStorage.getItem("userName").then((name) => {
      if (name) setCurrentUser(name);
    });
    AsyncStorage.getItem("userRole").then((role) => {
      if (role) setCurrentUserRole(role);
    });

    if (
      params.viewTxId &&
      params.viewTxId !== handledViewTxId &&
      transactions.length > 0
    ) {
      const txToView = transactions.find((tx) => tx.id === params.viewTxId);
      if (txToView) {
        setViewTx(txToView);
        setHandledViewTxId(params.viewTxId as string);
      }
    }
  }, [params.viewTxId, transactions, handledViewTxId]);

  // --- Derived State (Filtering & Calculations) ---
  const filtered = transactions.filter((t) => {
    const matchSearch = t.farmer
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchRice = filterRice === "All" || t.riceType === filterRice;
    const matchType = filterType === "All" || t.millingType === filterType;

    let matchDate = true;
    if (filterDate !== "All") {
      const txDate = new Date(t.date);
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
        // Ensure valid date comparison
        if (!isNaN(start.getTime()) && !isNaN(end.getTime())) {
          matchDate = txDate >= start && txDate <= end;
        }
      }
    }
    return matchSearch && matchRice && matchDate && matchType;
  });

  const paddyRiceParsed = parseFloat(newTx.paddyRice) || 0;
  const totalKg = filtered.reduce((sum, tx) => sum + tx.quantity, 0);
  const qtyParsed = parseFloat(newTx.quantity) || 0;
  const feePerKgParsed = parseFloat(newTx.serviceFeePerKg) || 0;
  const calculatedTotalFee = paddyRiceParsed * feePerKgParsed;

  // --- Handlers ---
  const openModal = () => {
    setGeneratedId("ML-" + Date.now().toString().slice(-6));
    // Get local date to avoid UTC rollover mismatches
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, "0");
    const dd = String(today.getDate()).padStart(2, "0");
    const uniqueSuffix = Date.now().toString().slice(-4);

    setGeneratedId(`ML-${yyyy}${mm}${dd}-${uniqueSuffix}`);
    setModalStep(1);
    setModalVisible(true);
  };

  const handleStepSelection = (type: "Client" | "Personal") => {
    setNewTx({
      ...newTx,
      millingType: type,
      farmer: type === "Personal" ? "Own Farm" : "",
    });
    setModalStep(2);
  };

  const handleSelectDateFilter = (option: string) => {
    setShowDateFilterModal(false);
    if (option === "Custom") {
      setShowCustomDateModal(true);
    } else {
      setFilterDate(option);
    }
  };

  const applyCustomDate = () => {
    if (!customDateRange.start || !customDateRange.end) {
      showAlert("Validation Error", "Please provide both start and end dates.");
      return;
    }
    setFilterDate("Custom");
    setShowCustomDateModal(false);
  };

  const handlePaddyRiceChange = (val: string) => {
    const paddy = parseFloat(val);
    if (isNaN(paddy) || paddy < 0) {
      setNewTx({
        ...newTx,
        paddyRice: val,
        quantity: "",
        riceHusk: "",
        riceBran: "",
      });
      return;
    }
    const calc = (p: number, m: number) =>
      parseFloat((p * m).toFixed(2)).toString();
    setNewTx({
      ...newTx,
      paddyRice: val,
      quantity: calc(paddy, 0.7),
      riceHusk: calc(paddy, 0.2),
      riceBran: calc(paddy, 0.1),
    });
  };

  const handleAdd = () => {
    if (
      (newTx.millingType === "Client" && !newTx.farmer) ||
      !newTx.paddyRice ||
      !newTx.quantity ||
      !newTx.staff ||
      !newTx.date
    ) {
      showAlert(
        "Validation Error",
        "Please fill in all required operational fields.",
      );
      return;
    }

    if (newTx.millingType === "Personal") {
      const paddyStock = inventory.find(
        (i) => i.type.toLowerCase() === "paddy rice",
      );
      if (!paddyStock || paddyStock.quantity < paddyRiceParsed) {
        showAlert(
          "Validation Error",
          "Not enough Paddy rice in inventory for this operation.",
        );
        return;
      }
    }

    const huskQtyParsed = parseFloat(newTx.riceHusk) || 0;
    const branQtyParsed = parseFloat(newTx.riceBran) || 0;

    const tx = {
      id: generatedId,
      farmer: newTx.farmer,
      quantity: qtyParsed,
      paddyRice: paddyRiceParsed,
      date: newTx.date,
      serviceFeePerKg: feePerKgParsed,
      fee: newTx.millingType === "Personal" ? 0 : calculatedTotalFee,
      riceType: newTx.riceType,
      riceHusk: huskQtyParsed,
      riceBran: branQtyParsed,
      status: newTx.status,
      contactNumber: newTx.contactNumber,
      staff: newTx.staff,
      staffPosition: newTx.staffPosition,
      millingType: newTx.millingType,
      insertedBy: currentUser,
      insertedByRole: currentUserRole,
    };
    addTransaction(tx);

    // If they mill their own palay, deduct un-milled and add processed rice to inventory
    if (newTx.millingType === "Personal") {
      updateInventory("Paddy rice", paddyRiceParsed, "deduct");
      updateInventory(
        newTx.riceType || "Premium milled rice",
        qtyParsed,
        "add",
      );

      // Store by-products into inventory only for Own Farm
      if (huskQtyParsed > 0) updateInventory("Rice husk", huskQtyParsed, "add");
      if (branQtyParsed > 0) updateInventory("Rice bran", branQtyParsed, "add");
    } else {
      // Client Flow: Save/update contact
      const existingContact = contacts.find(
        (c) => c.name.toLowerCase() === newTx.farmer.toLowerCase(),
      );
      if (!existingContact) {
        addContact({
          id: Date.now().toString() + "c",
          name: newTx.farmer,
          role: "Farmer",
          phone: newTx.contactNumber,
        });
      } else if (
        newTx.contactNumber &&
        existingContact.phone !== newTx.contactNumber
      ) {
        updateContact({ ...existingContact, phone: newTx.contactNumber });
      }
    }

    setModalVisible(false);
    setNewTx({
      farmer: "",
      contactNumber: "",
      staff: "",
      staffPosition: "Mill Operator",
      paddyRice: "",
      quantity: "",
      serviceFeePerKg: "7.5",
      riceHusk: "",
      riceBran: "",
      riceType: "Standard milled rice",
      status: "Completed",
      millingType: "Client",
      date: new Date().toISOString().split("T")[0],
    });
  };

  const confirmDeleteTransaction = (id: string) => {
    setShowDeleteConfirm(id);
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
              Milling Logs
            </Text>
            <Text
              className={`font-bold mt-1 ${isDarkMode ? "text-emerald-300" : "text-emerald-100"}`}
              style={{
                textShadowColor: "rgba(0,0,0,0.5)",
                textShadowOffset: { width: 1, height: 1 },
                textShadowRadius: 2,
              }}
            >
              Income & Processed Volume
            </Text>
          </View>
          <TouchableOpacity
            onPress={openModal}
            className="bg-emerald-600 p-2 rounded-full shadow-lg"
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
            placeholder="Search by farmer name..."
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

        {/* --- Dropdown Filters --- */}
        <View className="mt-4">
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            className="flex-row pb-2"
          >
            {/* Date Filter */}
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
              <Feather
                name="chevron-down"
                size={16}
                color={isDarkMode ? "#A8A29E" : "#78716C"}
              />
            </TouchableOpacity>

            {/* Rice Filter */}
            <TouchableOpacity
              onPress={() => setShowRiceFilterModal(true)}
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
                  {filterRice === "All" ? "All Rice" : filterRice}
                </Text>
              </View>
              <Feather
                name="chevron-down"
                size={16}
                color={isDarkMode ? "#A8A29E" : "#78716C"}
              />
            </TouchableOpacity>

            {/* Milling Type Filter */}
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
              <Feather
                name="chevron-down"
                size={16}
                color={isDarkMode ? "#A8A29E" : "#78716C"}
              />
            </TouchableOpacity>
          </ScrollView>
        </View>

        {/* --- KPI Summary Section --- */}
        <View className="flex-row justify-between mb-4 mt-3 px-1">
          <View
            className={`p-3 rounded-[1.5rem] border flex-1 mr-1.5 shadow-sm ${isDarkMode ? "bg-emerald-900/30 border-emerald-800" : "bg-emerald-50 border-emerald-200"}`}
          >
            <View className="flex-row items-center mb-1">
              <Feather
                name="dollar-sign"
                size={12}
                color={isDarkMode ? "#34D399" : "#059669"}
              />
              <Text
                className={`text-[10px] font-extrabold uppercase tracking-widest ml-1 ${isDarkMode ? "text-emerald-400" : "text-emerald-700"}`}
                numberOfLines={1}
              >
                Revenue
              </Text>
            </View>
            <Text
              className={`text-lg sm:text-xl font-black ${isDarkMode ? "text-emerald-100" : "text-emerald-900"}`}
              numberOfLines={1}
              adjustsFontSizeToFit
            >
              ₱{filtered.reduce((sum, tx) => sum + tx.fee, 0).toLocaleString()}
            </Text>
          </View>

          <View
            className={`p-3 rounded-[1.5rem] border flex-1 mx-1.5 shadow-sm ${isDarkMode ? "bg-indigo-900/30 border-indigo-800" : "bg-indigo-50 border-indigo-200"}`}
          >
            <View className="flex-row items-center mb-1">
              <Feather
                name="package"
                size={12}
                color={isDarkMode ? "#818CF8" : "#4F46E5"}
              />
              <Text
                className={`text-[10px] font-extrabold uppercase tracking-widest ml-1 ${isDarkMode ? "text-indigo-400" : "text-indigo-700"}`}
                numberOfLines={1}
              >
                Volume
              </Text>
            </View>
            <Text
              className={`text-lg sm:text-xl font-black ${isDarkMode ? "text-indigo-100" : "text-indigo-900"}`}
              numberOfLines={1}
              adjustsFontSizeToFit
            >
              {totalKg.toLocaleString()} kg
            </Text>
          </View>

          <View
            className={`p-3 rounded-[1.5rem] border flex-1 ml-1.5 shadow-sm ${isDarkMode ? "bg-amber-900/30 border-amber-800" : "bg-amber-50 border-amber-200"}`}
          >
            <View className="flex-row items-center mb-1">
              <Feather
                name="file-text"
                size={12}
                color={isDarkMode ? "#FBBF24" : "#D97706"}
              />
              <Text
                className={`text-[10px] font-extrabold uppercase tracking-widest ml-1 ${isDarkMode ? "text-amber-400" : "text-amber-700"}`}
                numberOfLines={1}
              >
                Logs
              </Text>
            </View>
            <Text
              className={`text-lg sm:text-xl font-black ${isDarkMode ? "text-amber-100" : "text-amber-900"}`}
              numberOfLines={1}
              adjustsFontSizeToFit
            >
              {filtered.length}
            </Text>
          </View>
        </View>
      </View>

      {/* --- Income / Milling Logs List --- */}
      <ScrollView
        className="px-4"
        showsVerticalScrollIndicator={true}
        indicatorStyle={isDarkMode ? "white" : "black"}
        contentContainerStyle={{ paddingBottom: 120 }}
      >
        {filtered.length === 0 && (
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
              No incomes found.
            </Text>
          </View>
        )}
        {filtered.map((tx) => {
          const isPersonal = tx.millingType === "Personal";
          const leftBorderColor = isPersonal
            ? isDarkMode
              ? "#6366F1"
              : "#4F46E5"
            : isDarkMode
              ? "#10B981"
              : "#059669";
          const itemShadow = isDarkMode
            ? "shadow-black/50"
            : "shadow-stone-200/50";

          let riceColorBg = isDarkMode ? "bg-stone-800/80" : "bg-stone-100";
          let riceColorText = isDarkMode ? "text-stone-300" : "text-stone-700";

          if (tx.riceType === "Premium milled rice") {
            riceColorBg = isDarkMode ? "bg-fuchsia-900/40" : "bg-fuchsia-100";
            riceColorText = isDarkMode
              ? "text-fuchsia-300"
              : "text-fuchsia-700";
          } else if (tx.riceType === "Standard milled rice") {
            riceColorBg = isDarkMode ? "bg-sky-900/40" : "bg-sky-100";
            riceColorText = isDarkMode ? "text-sky-300" : "text-sky-700";
          } else if (tx.riceType === "Broken milled rice") {
            riceColorBg = isDarkMode ? "bg-orange-900/40" : "bg-orange-100";
            riceColorText = isDarkMode ? "text-orange-300" : "text-orange-700";
          }

          return (
            <View
              key={tx.id}
              className={`mb-4 rounded-[1.5rem] border border-l-8 ${borderStyle} ${itemShadow} ${cardBg}`}
              style={[
                Platform.OS === "android" ? { elevation: 3 } : {},
                { borderLeftColor: leftBorderColor },
              ]}
            >
              <View className="flex-row items-stretch justify-between p-4">
                <TouchableOpacity
                  className="flex-1 flex-row pr-3"
                  onPress={() => setViewTx(tx)}
                  activeOpacity={0.7}
                >
                  <View
                    className={`w-14 h-14 rounded-2xl items-center justify-center mr-4 shadow-sm ${tx.millingType === "Personal" ? (isDarkMode ? "bg-indigo-900/50" : "bg-indigo-100") : isDarkMode ? "bg-emerald-900/50" : "bg-emerald-100"}`}
                  >
                    <Feather
                      name={tx.millingType === "Personal" ? "home" : "user"}
                      size={26}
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
                  <View className="flex-1 justify-center">
                    <Text
                      className={`text-lg font-black ${text} tracking-tight mb-1`}
                      numberOfLines={1}
                    >
                      {tx.farmer}
                    </Text>
                    <View className="flex-row flex-wrap items-center mb-1.5">
                      {tx.millingType === "Personal" && (
                        <View
                          className={`px-2 py-0.5 rounded-md mr-2 ${isDarkMode ? "bg-indigo-900/80" : "bg-indigo-200"}`}
                        >
                          <Text
                            className={`text-[10px] font-bold uppercase tracking-wider ${isDarkMode ? "text-indigo-200" : "text-indigo-800"}`}
                          >
                            Own Palay
                          </Text>
                        </View>
                      )}
                      <View
                        className={`px-2 py-0.5 rounded-md mr-2 ${riceColorBg}`}
                      >
                        <Text
                          className={`text-[10px] font-bold uppercase tracking-wider ${riceColorText}`}
                        >
                          {tx.riceType || "N/A"}
                        </Text>
                      </View>
                    </View>
                    <View className="flex-row items-center mt-1">
                      <Feather
                        name="clock"
                        size={12}
                        color={isDarkMode ? "#78716C" : "#A8A29E"}
                      />
                      <Text
                        className={`ml-1.5 text-xs font-bold ${isDarkMode ? "text-stone-400" : "text-stone-500"}`}
                      >
                        {tx.date} • {tx.quantity} kg
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>

                <View
                  className={`items-end justify-between border-l pl-4 py-1 ${isDarkMode ? "border-stone-700/50" : "border-emerald-100/60"}`}
                >
                  <View className="items-end">
                    {tx.millingType === "Client" ? (
                      <Text
                        className={`font-black text-xl tracking-tight ${isDarkMode ? "text-emerald-400" : "text-emerald-600"}`}
                      >
                        +₱{tx.fee.toLocaleString()}
                      </Text>
                    ) : (
                      <Text
                        className={`font-black text-sm tracking-widest uppercase mt-1 ${isDarkMode ? "text-indigo-400" : "text-indigo-600"}`}
                      >
                        Internal
                      </Text>
                    )}
                    <View
                      className={`px-2 py-0.5 mt-1.5 rounded-md ${tx.status === "Completed" ? (isDarkMode ? "bg-emerald-900/40" : "bg-emerald-100") : isDarkMode ? "bg-amber-900/40" : "bg-amber-100"}`}
                    >
                      <Text
                        className={`text-[10px] font-black uppercase tracking-wider ${tx.status === "Completed" ? (isDarkMode ? "text-emerald-400" : "text-emerald-700") : isDarkMode ? "text-amber-400" : "text-amber-700"}`}
                      >
                        {tx.status}
                      </Text>
                    </View>
                  </View>
                  {currentUserRole === "Admin" && (
                    <TouchableOpacity
                      onPress={() => confirmDeleteTransaction(tx.id)}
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
      </ScrollView>

      {/* --- Log Transaction Modal --- */}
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
                className={`w-full ${modalStep === 1 ? "max-w-md" : platform === "web" ? "max-w-3xl" : "max-w-md"} p-6 rounded-[2rem] shadow-2xl border ${borderStyle} ${cardBg} max-h-[95%]`}
              >
                <View
                  className={`flex-row justify-between items-center mb-6 pb-4 border-b ${isDarkMode ? "border-stone-800" : "border-emerald-100"}`}
                >
                  <Text className={`text-xl font-extrabold ${text}`}>
                    {modalStep === 1
                      ? "Select Log Type"
                      : newTx.millingType === "Client"
                        ? "Client Milling Form"
                        : "Own Farm Milling Form"}
                  </Text>
                  <TouchableOpacity
                    onPress={() => {
                      setModalVisible(false);
                      setModalStep(1);
                    }}
                    className={`p-2 rounded-full ${isDarkMode ? "bg-stone-800" : "bg-emerald-100"}`}
                  >
                    <Feather name="x" size={24} color={text} />
                  </TouchableOpacity>
                </View>

                {modalStep === 1 ? (
                  <View className="py-4">
                    <TouchableOpacity
                      onPress={() => handleStepSelection("Client")}
                      className={`p-6 mb-5 rounded-[2rem] border-2 items-center shadow-lg ${isDarkMode ? "border-emerald-700/60 bg-emerald-900/30" : "border-emerald-300 bg-emerald-50/80"}`}
                    >
                      <Feather
                        name="users"
                        size={36}
                        color={isDarkMode ? "#6EE7B7" : "#059669"}
                        className="mb-2"
                      />
                      <Text
                        className={`text-xl font-black ${isDarkMode ? "text-emerald-400" : "text-emerald-700"}`}
                      >
                        Client
                      </Text>
                      <Text
                        className={`text-center mt-1 text-sm ${isDarkMode ? "text-stone-400" : "text-stone-500"}`}
                      >
                        Log milling services done for external farmers for a
                        fee.
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={() => handleStepSelection("Personal")}
                      className={`p-6 rounded-[2rem] border-2 items-center shadow-lg ${isDarkMode ? "border-indigo-700/60 bg-indigo-900/30" : "border-indigo-300 bg-indigo-50/80"}`}
                    >
                      <Feather
                        name="home"
                        size={36}
                        color={isDarkMode ? "#A5B4FC" : "#4F46E5"}
                        className="mb-2"
                      />
                      <Text
                        className={`text-xl font-black ${isDarkMode ? "text-indigo-400" : "text-indigo-700"}`}
                      >
                        Own Farm
                      </Text>
                      <Text
                        className={`text-center mt-1 text-sm ${isDarkMode ? "text-stone-400" : "text-stone-500"}`}
                      >
                        Log processing of your own palay into rice stocks.
                      </Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <ScrollView
                    showsVerticalScrollIndicator={true}
                    keyboardShouldPersistTaps="handled"
                    contentContainerStyle={
                      platform === "web" ? { paddingHorizontal: 12 } : {}
                    }
                  >
                    <View
                      className={`p-4 rounded-2xl mb-4 items-center flex-row justify-between border ${isDarkMode ? "bg-stone-800/80 border-stone-700" : "bg-stone-100 border-stone-200"}`}
                    >
                      <Text
                        className={`font-bold text-sm uppercase tracking-widest ${isDarkMode ? "text-stone-400" : "text-stone-500"}`}
                      >
                        Milling ID
                      </Text>
                      <Text className={`font-black text-xl ${text}`}>
                        {generatedId}
                      </Text>
                    </View>

                    {newTx.millingType === "Client" ? (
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
                          The stock on items in the inventory will not be
                          affected since the products are owned by the client.
                          Service fee will be charged.
                        </Text>
                      </View>
                    ) : (
                      <View
                        className={`mb-6 p-3 rounded-xl border flex-row items-center ${isDarkMode ? "bg-indigo-900/20 border-indigo-900/50" : "bg-indigo-50 border-indigo-200"}`}
                      >
                        <Feather
                          name="info"
                          size={16}
                          color={isDarkMode ? "#818CF8" : "#4F46E5"}
                          style={{ marginRight: 8 }}
                        />
                        <Text
                          className={`text-xs flex-1 ${isDarkMode ? "text-indigo-400" : "text-indigo-700"}`}
                        >
                          Milled rice, rice husk, and rice bran will go to the
                          inventory. There will be no profit here since it came
                          from the farm itself.
                        </Text>
                      </View>
                    )}

                    {/* 2-Column Grid Wrapper for Web */}
                    <View
                      className={
                        platform === "web" ? "flex-row flex-wrap -mx-3" : ""
                      }
                    >
                      {newTx.millingType === "Client" && (
                        <>
                          <View
                            className={platform === "web" ? "w-1/2 px-3" : ""}
                          >
                            <Text className={`mb-2 font-bold ${text}`}>
                              Client Name
                            </Text>
                            <TextInput
                              className={`p-4 rounded-xl mb-4 border ${isDarkMode ? "border-stone-700 bg-stone-900/60" : "border-emerald-100 bg-white/70"} ${text}`}
                              placeholder="Enter client name"
                              placeholderTextColor={placeholderColor}
                              value={newTx.farmer}
                              onChangeText={(val) =>
                                setNewTx({ ...newTx, farmer: val })
                              }
                            />
                          </View>
                          <View
                            className={platform === "web" ? "w-1/2 px-3" : ""}
                          >
                            <Text className={`mb-2 font-bold ${text}`}>
                              Contact Number
                            </Text>
                            <TextInput
                              className={`p-4 rounded-xl mb-4 border ${isDarkMode ? "border-stone-700 bg-stone-900/60" : "border-emerald-100 bg-white/70"} ${text}`}
                              placeholder="e.g., 0912 345 6789"
                              placeholderTextColor={placeholderColor}
                              keyboardType="phone-pad"
                              value={newTx.contactNumber}
                              onChangeText={(val) =>
                                setNewTx({ ...newTx, contactNumber: val })
                              }
                            />
                          </View>
                        </>
                      )}

                      <View className={platform === "web" ? "w-1/2 px-3" : ""}>
                        <Text className={`mb-2 font-bold ${text}`}>
                          Person Handled
                        </Text>
                        <TextInput
                          className={`p-4 rounded-xl mb-4 border ${isDarkMode ? "border-stone-700 bg-stone-900/60" : "border-emerald-100 bg-white/70"} ${text}`}
                          placeholder="Name of operator/staff"
                          placeholderTextColor={placeholderColor}
                          value={newTx.staff}
                          onChangeText={(val) =>
                            setNewTx({ ...newTx, staff: val })
                          }
                        />
                      </View>

                      <View className={platform === "web" ? "w-1/2 px-3" : ""}>
                        <Text className={`mb-2 font-bold ${text}`}>
                          Position
                        </Text>
                        <View className="flex-row justify-between mb-4">
                          {["Mill Manager", "Mill Operator"].map((pos) => (
                            <TouchableOpacity
                              key={pos}
                              onPress={() =>
                                setNewTx({ ...newTx, staffPosition: pos })
                              }
                              className={`flex-1 p-4 rounded-xl mx-1 items-center border ${newTx.staffPosition === pos ? (isDarkMode ? "bg-emerald-900/40 border-emerald-500" : "bg-emerald-100 border-emerald-600") : isDarkMode ? "border-stone-800 bg-stone-900/60" : "border-emerald-50 bg-white/60"}`}
                            >
                              <Text
                                className={`font-bold ${newTx.staffPosition === pos ? (isDarkMode ? "text-emerald-400" : "text-emerald-700") : text}`}
                              >
                                {pos}
                              </Text>
                            </TouchableOpacity>
                          ))}
                        </View>
                      </View>
                    </View>

                    {/* Full width Rice Type */}
                    <Text className={`mb-2 font-bold mt-2 ${text}`}>
                      Rice Type
                    </Text>
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      className="mb-4"
                    >
                      {[
                        "Standard milled rice",
                        "Premium milled rice",
                        "Broken milled rice",
                      ].map((type) => (
                        <TouchableOpacity
                          key={type}
                          onPress={() => {
                            let fee = "7.5";
                            if (type === "Premium milled rice") fee = "10";
                            if (type === "Broken milled rice") fee = "5";
                            setNewTx({
                              ...newTx,
                              riceType: type,
                              serviceFeePerKg: fee,
                            });
                          }}
                          className={`px-5 py-3.5 rounded-xl mr-3 border ${newTx.riceType === type ? (isDarkMode ? "bg-indigo-900/40 border-indigo-500" : "bg-indigo-100 border-indigo-600") : isDarkMode ? "border-stone-800 bg-stone-900/60" : "border-emerald-50 bg-white/60"}`}
                        >
                          <Text
                            className={`font-bold ${newTx.riceType === type ? (isDarkMode ? "text-indigo-400" : "text-indigo-700") : text}`}
                          >
                            {type}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </ScrollView>

                    <View
                      className={
                        platform === "web"
                          ? "flex-row flex-wrap -mx-3 items-start mt-2"
                          : "flex-row justify-between mb-4 mt-2"
                      }
                    >
                      <View
                        className={
                          platform === "web" ? "w-1/2 px-3" : "flex-1 mr-2"
                        }
                      >
                        <Text className={`mb-2 font-bold ${text}`}>
                          Paddy Rice (kg)
                        </Text>
                        <TextInput
                          className={`p-4 rounded-xl mb-4 border ${isDarkMode ? "border-stone-700 bg-stone-900/60" : "border-emerald-100 bg-white/70"} ${text}`}
                          placeholder="e.g., 100"
                          keyboardType="numeric"
                          placeholderTextColor={placeholderColor}
                          value={newTx.paddyRice}
                          onChangeText={handlePaddyRiceChange}
                        />
                      </View>
                      <View
                        className={
                          platform === "web" ? "w-1/2 px-3" : "flex-1 ml-2"
                        }
                      >
                        <Text className={`mb-2 font-bold ${text}`}>
                          Milled Rice (kg) - Auto
                        </Text>
                        <TextInput
                          className={`p-4 rounded-xl mb-4 border ${isDarkMode ? "border-stone-700 bg-stone-800/80 text-stone-400" : "border-emerald-200/60 bg-emerald-50 text-stone-500"} font-bold`}
                          placeholder="0"
                          value={newTx.quantity}
                          editable={false}
                        />
                      </View>
                    </View>

                    <View
                      className={
                        platform === "web"
                          ? "flex-row flex-wrap -mx-3 items-start"
                          : "flex-row justify-between mb-4"
                      }
                    >
                      <View
                        className={
                          platform === "web" ? "w-1/2 px-3" : "flex-1 mr-2"
                        }
                      >
                        <Text className={`mb-2 font-bold ${text}`}>
                          Rice Husk (kg) - Auto
                        </Text>
                        <TextInput
                          className={`p-4 rounded-xl mb-4 border ${isDarkMode ? "border-stone-700 bg-stone-800/80 text-stone-400" : "border-emerald-200/60 bg-emerald-50 text-stone-500"} font-bold`}
                          placeholder="0"
                          value={newTx.riceHusk}
                          editable={false}
                        />
                      </View>
                      <View
                        className={
                          platform === "web" ? "w-1/2 px-3" : "flex-1 ml-2"
                        }
                      >
                        <Text className={`mb-2 font-bold ${text}`}>
                          Rice Bran (kg) - Auto
                        </Text>
                        <TextInput
                          className={`p-4 rounded-xl mb-4 border ${isDarkMode ? "border-stone-700 bg-stone-800/80 text-stone-400" : "border-emerald-200/60 bg-emerald-50 text-stone-500"} font-bold`}
                          placeholder="0"
                          value={newTx.riceBran}
                          editable={false}
                        />
                      </View>
                    </View>

                    <View
                      className={
                        platform === "web"
                          ? "flex-row flex-wrap -mx-3 items-start"
                          : ""
                      }
                    >
                      {newTx.millingType === "Client" && (
                        <View
                          className={platform === "web" ? "w-1/2 px-3" : ""}
                        >
                          <Text className={`mb-2 font-bold ${text}`}>
                            Service Fee / kg of Paddy (₱)
                          </Text>
                          <TextInput
                            className={`p-4 rounded-xl mb-4 border ${isDarkMode ? "border-stone-700 bg-stone-900/60" : "border-emerald-100 bg-white/70"} ${text}`}
                            placeholder="e.g., 5"
                            keyboardType="numeric"
                            placeholderTextColor={placeholderColor}
                            value={newTx.serviceFeePerKg}
                            onChangeText={(val) =>
                              setNewTx({ ...newTx, serviceFeePerKg: val })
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
                          value={newTx.date}
                          onChangeText={(val) =>
                            setNewTx({ ...newTx, date: val })
                          }
                        />
                      </View>
                    </View>

                    {newTx.millingType === "Client" && (
                      <View
                        className={`p-6 rounded-2xl mb-6 mt-2 flex-row justify-between items-center border shadow-sm ${isDarkMode ? "bg-emerald-950/30 border-emerald-900/50" : "bg-emerald-50 border-emerald-200"}`}
                      >
                        <Text
                          className={`text-lg font-bold ${isDarkMode ? "text-stone-300" : "text-stone-700"}`}
                        >
                          Total Calculated Fee
                        </Text>
                        <Text
                          className={`text-3xl font-black ${isDarkMode ? "text-emerald-400" : "text-emerald-700"}`}
                        >
                          ₱{calculatedTotalFee.toLocaleString()}
                        </Text>
                      </View>
                    )}

                    <View
                      className={`mb-6 items-center flex-row justify-center space-x-2 pt-6 border-t ${isDarkMode ? "border-stone-800" : "border-stone-200"}`}
                    >
                      <Text
                        className={`font-semibold ${isDarkMode ? "text-stone-400" : "text-stone-500"}`}
                      >
                        Inserted By:
                      </Text>
                      <View
                        className={`px-3 py-1.5 rounded-md ${isDarkMode ? "bg-stone-800" : "bg-stone-200"}`}
                      >
                        <Text
                          className={`font-black text-xs uppercase ${text}`}
                        >
                          {currentUser} (
                          {currentUserRole === "Admin"
                            ? "Mill Manager"
                            : "Mill Operator"}
                          )
                        </Text>
                      </View>
                    </View>

                    <TouchableOpacity
                      onPress={handleAdd}
                      className="bg-emerald-600 p-5 rounded-2xl items-center shadow-lg mb-2"
                    >
                      <Text className="text-white text-xl font-extrabold tracking-wide">
                        Save Log
                      </Text>
                    </TouchableOpacity>
                  </ScrollView>
                )}
              </View>
            </SafeAreaView>
          </KeyboardAvoidingView>
        </Modal>
      )}

      {/* --- View Transaction Details Modal --- */}
      {(platform === "web" || !!viewTx) && (
        <Modal
          transparent
          visible={!!viewTx}
          animationType="fade"
          onRequestClose={() => {
            setViewTx(null);
            setModalStep(1);
          }}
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
              {viewTx && (
                <ScrollView showsVerticalScrollIndicator={true}>
                  <View
                    className={`flex-row justify-between items-center mb-6 pb-4 border-b ${isDarkMode ? "border-stone-800" : "border-emerald-100"}`}
                  >
                    <Text className={`text-2xl font-extrabold ${text}`}>
                      Milling Log Details
                    </Text>
                    <TouchableOpacity
                      onPress={() => setViewTx(null)}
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
                      <Text className={`font-black ${text}`}>{viewTx.id}</Text>
                    </View>

                    <Text
                      className={`text-base ${isDarkMode ? "text-stone-400" : "text-stone-500"}`}
                    >
                      {viewTx.millingType === "Client"
                        ? "Client Name: "
                        : "Source: "}
                      <Text className={`font-semibold ${text}`}>
                        {viewTx.farmer}
                      </Text>
                    </Text>
                    {viewTx.millingType === "Client" &&
                      viewTx.contactNumber && (
                        <Text
                          className={`text-base ${isDarkMode ? "text-stone-400" : "text-stone-500"}`}
                        >
                          Contact Number:{" "}
                          <Text className={`font-semibold ${text}`}>
                            {viewTx.contactNumber}
                          </Text>
                        </Text>
                      )}
                    <Text
                      className={`text-base ${isDarkMode ? "text-stone-400" : "text-stone-500"}`}
                    >
                      Quantity Processed:{" "}
                      <Text className={`font-semibold ${text}`}>
                        {viewTx.quantity} kg
                      </Text>
                    </Text>
                    <Text
                      className={`text-base ${isDarkMode ? "text-stone-400" : "text-stone-500"}`}
                    >
                      Rice Type:{" "}
                      <Text className={`font-semibold ${text}`}>
                        {viewTx.riceType || "N/A"}
                      </Text>
                    </Text>
                    <Text
                      className={`text-base ${isDarkMode ? "text-stone-400" : "text-stone-500"}`}
                    >
                      Rice Husk:{" "}
                      <Text className={`font-semibold ${text}`}>
                        {viewTx.riceHusk || 0} kg
                      </Text>
                    </Text>
                    <Text
                      className={`text-base ${isDarkMode ? "text-stone-400" : "text-stone-500"}`}
                    >
                      Rice Bran:{" "}
                      <Text className={`font-semibold ${text}`}>
                        {viewTx.riceBran || 0} kg
                      </Text>
                    </Text>
                    {viewTx.millingType === "Client" ? (
                      <>
                        <Text
                          className={`text-base ${isDarkMode ? "text-stone-400" : "text-stone-500"}`}
                        >
                          Rate / kg (Paddy):{" "}
                          <Text className={`font-semibold ${text}`}>
                            ₱{viewTx.serviceFeePerKg || 0}
                          </Text>
                        </Text>
                        <Text
                          className={`text-base mt-2 ${isDarkMode ? "text-stone-400" : "text-stone-500"}`}
                        >
                          Total Fee:{" "}
                          <Text
                            className={`font-black text-xl ${isDarkMode ? "text-emerald-400" : "text-emerald-600"}`}
                          >
                            ₱{viewTx.fee.toLocaleString()}
                          </Text>
                        </Text>
                      </>
                    ) : (
                      <Text
                        className={`text-sm mt-2 italic ${isDarkMode ? "text-stone-500" : "text-stone-400"}`}
                      >
                        * Internal processing (No profit generated)
                      </Text>
                    )}
                    <Text
                      className={`text-base ${isDarkMode ? "text-stone-400" : "text-stone-500"}`}
                    >
                      Date Logged:{" "}
                      <Text className={`font-semibold ${text}`}>
                        {viewTx.date}
                      </Text>
                    </Text>
                    {viewTx.staff && (
                      <Text
                        className={`text-base ${isDarkMode ? "text-stone-400" : "text-stone-500"} mt-2`}
                      >
                        Handled By:{" "}
                        <Text className={`font-semibold ${text}`}>
                          {viewTx.staff} ({viewTx.staffPosition})
                        </Text>
                      </Text>
                    )}
                    {viewTx.insertedBy && (
                      <Text
                        className={`text-sm italic ${isDarkMode ? "text-stone-500" : "text-stone-400"} mt-4 border-t border-dashed pt-4 ${isDarkMode ? "border-stone-800" : "border-stone-300"}`}
                      >
                        Logged By System User: {viewTx.insertedBy} (
                        {viewTx.insertedByRole === "Admin"
                          ? "Mill Manager"
                          : viewTx.insertedByRole === "Staff"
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
                Are you sure you want to delete this milling log?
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
                    if (showDeleteConfirm) deleteTransaction(showDeleteConfirm);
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

      {/* --- Filter By Date Dropdown Modal --- */}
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

      {/* --- Filter By Rice Dropdown Modal --- */}
      {(platform === "web" || showRiceFilterModal) && (
        <Modal
          visible={showRiceFilterModal}
          transparent
          animationType="fade"
          onRequestClose={() => setShowRiceFilterModal(false)}
        >
          <TouchableOpacity
            activeOpacity={1}
            onPress={() => setShowRiceFilterModal(false)}
            className="flex-1 justify-center items-center bg-black/50 p-4"
          >
            <View
              className={`w-full max-w-sm rounded-[2rem] p-6 shadow-2xl border ${borderStyle} ${cardBg}`}
            >
              <Text className={`text-xl font-extrabold mb-4 ${text}`}>
                Filter by Rice Type
              </Text>
              {[
                "All",
                "Standard milled rice",
                "Premium milled rice",
                "Broken milled rice",
              ].map((opt) => (
                <TouchableOpacity
                  key={opt}
                  onPress={() => {
                    setFilterRice(opt);
                    setShowRiceFilterModal(false);
                  }}
                  className={`py-4 border-b ${isDarkMode ? "border-stone-700/50" : "border-emerald-100/60"}`}
                >
                  <Text
                    className={`text-lg ${filterRice === opt ? (isDarkMode ? "text-indigo-400 font-bold" : "text-indigo-600 font-bold") : text}`}
                  >
                    {opt}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </TouchableOpacity>
        </Modal>
      )}

      {/* --- Filter By Milling Type Dropdown Modal --- */}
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
                Filter by Log Type
              </Text>
              {["All", "Client", "Personal"].map((opt) => (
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
                    {opt === "Personal"
                      ? "Own Farm"
                      : opt === "Client"
                        ? "Client Form"
                        : "All Types"}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </TouchableOpacity>
        </Modal>
      )}

      {/* --- Custom Date Range Calendar Modal --- */}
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
// [3] Main Income Screen Component
// ============================================================================
// Determines the platform and renders the IncomeContent appropriately.
export default function IncomeScreen() {
  if (Platform.OS === "web") {
    return <IncomeContent platform="web" />;
  } else if (Platform.OS === "android" || Platform.OS === "ios") {
    return <IncomeContent platform="native" />;
  }
  return null;
}
