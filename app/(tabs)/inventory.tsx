import { FarmvilleBackground } from "@/components/FarmvilleBackground";
import { useAppContext } from "@/context/AppContext";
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
// [2] InventoryContent Component
// ============================================================================
// Contains the main logic and UI for the inventory screen.
// Adapts its layout slightly depending on the platform passed as a prop.
function InventoryContent({ platform }: { platform: "web" | "native" }) {
  // --- State Management ---
  const { isDarkMode, showAlert, inventory, updateInventory } = useAppContext();
  const [searchQuery, setSearchQuery] = useState("");
  const [adjustModalVisible, setAdjustModalVisible] = useState(false);
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [adjustAmount, setAdjustAmount] = useState("");
  const [adjustType, setAdjustType] = useState<"add" | "deduct">("add");
  const [filterLocation, setFilterLocation] = useState("All");
  const [showLocationFilterModal, setShowLocationFilterModal] = useState(false);
  const [currentUserRole, setCurrentUserRole] = useState("Staff");

  // --- Effects ---
  useEffect(() => {
    AsyncStorage.getItem("userRole").then((role) => {
      if (role) setCurrentUserRole(role);
    });
  }, []);

  // --- Derived State (Filtering) ---
  const uniqueLocations = [
    "All",
    ...Array.from(new Set(inventory.map((item) => item.location))),
  ];

  const filtered = inventory.filter((item) => {
    const matchSearch = item.type
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchLocation =
      filterLocation === "All" || item.location === filterLocation;
    return matchSearch && matchLocation;
  });

  const totalStock = filtered.reduce((sum, item) => sum + item.quantity, 0);
  const uniqueTypesCount = new Set(filtered.map(i => i.type)).size;

  // --- Handlers ---
  const openAdjustModal = (item: any) => {
    setSelectedItem(item);
    setAdjustAmount("");
    setAdjustType("add");
    setAdjustModalVisible(true);
  };

  const handleAdjustStock = () => {
    const amount = parseInt(adjustAmount);
    if (!amount || isNaN(amount) || amount <= 0) {
      showAlert(
        "Validation Error",
        "Please enter a valid amount greater than 0.",
      );
      return;
    }

    updateInventory(selectedItem.type, amount, adjustType);
    setAdjustModalVisible(false);
    setSelectedItem(null);
  };

  // --- Theme Variables ---
  const cardBg = isDarkMode ? "bg-[#1C1917]/95" : "bg-[#FDFBF7]/95";
  const text = isDarkMode ? "text-stone-100" : "text-stone-800";
  const placeholderColor = isDarkMode ? "#A8A29E" : "#78716C";
  const iconColor = isDarkMode ? "#A8A29E" : "#78716C";
  const primaryIconColor = isDarkMode ? "#E5E7EB" : "#1F2937";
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
        <Text
          className="text-3xl font-black text-white tracking-tight"
          style={{
            textShadowColor: "rgba(0,0,0,0.6)",
            textShadowOffset: { width: 1, height: 2 },
            textShadowRadius: 4,
          }}
        >
          Inventory
        </Text>
        <Text
          className={`font-bold mt-1 ${isDarkMode ? "text-emerald-300" : "text-emerald-100"}`}
          style={{
            textShadowColor: "rgba(0,0,0,0.5)",
            textShadowOffset: { width: 1, height: 1 },
            textShadowRadius: 2,
          }}
        >
          Stock & Storage
        </Text>

        <View
          className={`flex-row items-center p-3 rounded-2xl border ${borderStyle} shadow-sm ${cardBg} mt-4`}
        >
          <Feather name="search" size={20} color={iconColor} />
          <TextInput
            className={`flex-1 ml-2 font-medium ${text}`}
            placeholder="Filter by rice type..."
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
            className="flex-row pb-3 pl-1"
          >
            <TouchableOpacity
              onPress={() => setShowLocationFilterModal(true)}
              className={`flex-row justify-between items-center px-5 py-3.5 rounded-full border-2 shadow-sm mr-4 ${isDarkMode ? "bg-stone-800/90 border-stone-700" : "bg-white border-amber-100"}`}
            >
              <View className="flex-row items-center overflow-hidden">
                <Feather
                  name="map-pin"
                  size={18}
                  color={isDarkMode ? "#FBBF24" : "#D97706"}
                />
                <Text
                  className={`ml-2.5 font-bold text-sm pr-3 ${isDarkMode ? "text-stone-200" : "text-stone-700"}`}
                  numberOfLines={1}
                >
                  {filterLocation === "All" ? "All Locations" : filterLocation}
                </Text>
              </View>
              <Feather name="chevron-down" size={18} color={isDarkMode ? "#78716C" : "#A8A29E"} />
            </TouchableOpacity>
          </ScrollView>
        </View>

        {/* --- KPI Summary Section --- */}
        <View className="flex-row justify-between mb-5 mt-3 px-1">
          <View
            className={`p-4 rounded-[2rem] border-2 flex-1 mr-1.5 shadow-sm ${isDarkMode ? "bg-amber-900/20 border-amber-800/60" : "bg-amber-50/80 border-amber-200"}`}
          >
            <View className="flex-row items-center mb-1">
              <Feather name="box" size={16} color={isDarkMode ? "#FCD34D" : "#D97706"} />
              <Text
                className={`text-[11px] font-extrabold uppercase tracking-widest ml-1.5 ${isDarkMode ? "text-amber-400" : "text-amber-700"}`}
                numberOfLines={1}
              >
                Total Stock
              </Text>
            </View>
            <Text
              className={`text-xl sm:text-2xl font-black ${isDarkMode ? "text-amber-100" : "text-amber-900"}`}
              numberOfLines={1}
              adjustsFontSizeToFit
            >
              {totalStock.toLocaleString()} kg
            </Text>
          </View>

          <View
            className={`p-4 rounded-[2rem] border-2 flex-1 ml-1.5 shadow-sm ${isDarkMode ? "bg-stone-900/20 border-stone-800/60" : "bg-stone-50/80 border-stone-200"}`}
          >
            <View className="flex-row items-center mb-1">
              <Feather name="layers" size={16} color={isDarkMode ? "#A8A29E" : "#78716C"} />
              <Text
                className={`text-[11px] font-extrabold uppercase tracking-widest ml-1.5 ${isDarkMode ? "text-stone-400" : "text-stone-700"}`}
                numberOfLines={1}
              >
                Categories
              </Text>
            </View>
            <Text
              className={`text-xl sm:text-2xl font-black ${isDarkMode ? "text-stone-100" : "text-stone-900"}`}
              numberOfLines={1}
              adjustsFontSizeToFit
            >
              {uniqueTypesCount}
            </Text>
          </View>
        </View>
      </View>

      {/* --- Inventory List --- */}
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
              No inventory items found.
            </Text>
          </View>
        )}
        {filtered.map((item) => (
          <TouchableOpacity
            key={item.id}
            onPress={() =>
              currentUserRole === "Admin"
                ? openAdjustModal(item)
                : showAlert(
                    "Access Denied",
                    "Only the Mill Manager can adjust inventory stock levels manually.",
                  )
            }
            activeOpacity={currentUserRole === "Admin" ? 0.7 : 1}
            className={`p-5 mb-4 rounded-3xl border ${borderStyle} shadow-lg flex-row justify-between items-center ${cardBg}`}
            style={Platform.OS === "android" ? { elevation: 3 } : {}}
          >
            <View className="flex-row items-center flex-1 pr-2">
              <View
                className={`w-14 h-14 rounded-2xl items-center justify-center mr-4 shadow-sm ${isDarkMode ? "bg-amber-900/40" : "bg-amber-100/80"}`}
              >
                <Feather
                  name="package"
                  size={26}
                  color={isDarkMode ? "#FBBF24" : "#D97706"}
                />
              </View>
              <View className="flex-1">
                <Text
                  className={`text-xl font-extrabold tracking-tight ${text}`}
                  numberOfLines={1}
                >
                  {item.type}
                </Text>
                <View className="flex-row items-center mt-1.5">
                  <Feather
                    name="map-pin"
                    size={12}
                    color={isDarkMode ? "#A8A29E" : "#78716C"}
                  />
                  <Text
                    className={`ml-1 text-sm font-semibold ${isDarkMode ? "text-stone-400" : "text-stone-500"}`}
                    numberOfLines={1}
                  >
                    {item.location}
                  </Text>
                </View>
              </View>
            </View>
            <View className="items-end mr-3">
              <Text
                className={`text-3xl font-black ${isDarkMode ? "text-emerald-400" : "text-emerald-600"}`}
              >
                {item.quantity}
              </Text>
              <Text
                className={`text-[10px] font-bold uppercase tracking-wider ${isDarkMode ? "text-stone-400" : "text-stone-500"}`}
              >
                {item.unit}
              </Text>
            </View>
            {currentUserRole === "Admin" && (
              <View
                className={`pl-4 border-l h-10 justify-center ${isDarkMode ? "border-stone-700/50" : "border-emerald-200"}`}
              >
                <View
                  className={`p-2 rounded-xl ${isDarkMode ? "bg-stone-800" : "bg-emerald-50"}`}
                >
                  <Feather
                    name="edit-2"
                    size={16}
                    color={isDarkMode ? "#6EE7B7" : "#059669"}
                  />
                </View>
              </View>
            )}
          </TouchableOpacity>
        ))}
        <View className="h-6" />
      </ScrollView>

      {/* --- Adjust Stock Modal --- */}
      {(platform === "web" || adjustModalVisible) && (
        <Modal
          visible={adjustModalVisible}
          animationType="fade"
          transparent={true}
          onRequestClose={() => setAdjustModalVisible(false)}
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={{ flex: 1 }}
          >
            <View
              style={{
                flex: 1,
                justifyContent: "center",
                alignItems: "center",
                backgroundColor: "rgba(0,0,0,0.5)",
              }}
              className="p-4"
            >
              <View
                className={`w-full max-w-md rounded-[2rem] shadow-2xl p-6 border ${borderStyle} ${cardBg}`}
              >
                <View
                  className={`flex-row justify-between items-center mb-6 pb-4 border-b ${isDarkMode ? "border-stone-800" : "border-amber-100"}`}
                >
                  <Text className={`text-2xl font-extrabold ${text}`}>
                    Adjust Inventory
                  </Text>
                  <TouchableOpacity
                    onPress={() => setAdjustModalVisible(false)}
                    className={`p-2 rounded-full ${isDarkMode ? "bg-stone-800" : "bg-amber-100"}`}
                  >
                    <Feather name="x" size={28} color={primaryIconColor} />
                  </TouchableOpacity>
                </View>

                {selectedItem && (
                  <ScrollView
                    showsVerticalScrollIndicator={true}
                    indicatorStyle={isDarkMode ? "white" : "black"}
                    keyboardShouldPersistTaps="handled"
                  >
                    <View
                      className={`p-4 mb-6 rounded-2xl border ${isDarkMode ? "border-amber-900/50 bg-amber-900/20" : "border-amber-200 bg-amber-50"}`}
                    >
                      <Text
                        className={`text-lg font-extrabold ${isDarkMode ? "text-amber-400" : "text-amber-700"}`}
                      >
                        {selectedItem.type}
                      </Text>
                      <Text
                        className={`mt-1 font-medium ${isDarkMode ? "text-amber-300" : "text-amber-600"}`}
                      >
                        Current Stock:{" "}
                        <Text className="font-extrabold">
                          {selectedItem.quantity}
                        </Text>{" "}
                        kg
                      </Text>
                    </View>

                    <Text className={`mb-2 font-bold ${text}`}>Action</Text>
                    <View className="flex-row justify-between mb-8">
                      <TouchableOpacity
                        onPress={() => setAdjustType("add")}
                        className={`flex-1 p-3 rounded-xl mr-2 items-center border ${adjustType === "add" ? (isDarkMode ? "bg-amber-900/40 border-amber-500" : "bg-amber-100 border-amber-600") : isDarkMode ? "border-stone-800 bg-stone-900/60" : "border-amber-50 bg-white/60"}`}
                      >
                        <Text
                          className={`font-bold ${adjustType === "add" ? (isDarkMode ? "text-amber-400" : "text-amber-700") : text}`}
                        >
                          Add Stock
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => setAdjustType("deduct")}
                        className={`flex-1 p-3 rounded-xl ml-2 items-center border ${adjustType === "deduct" ? (isDarkMode ? "bg-red-900/40 border-red-500" : "bg-red-100 border-red-600") : isDarkMode ? "border-stone-800 bg-stone-900/60" : "border-amber-50 bg-white/60"}`}
                      >
                        <Text
                          className={`font-bold ${adjustType === "deduct" ? (isDarkMode ? "text-red-400" : "text-red-700") : text}`}
                        >
                          Deduct Stock
                        </Text>
                      </TouchableOpacity>
                    </View>

                    <Text className={`mb-2 font-bold ${text}`}>
                      Amount (kg)
                    </Text>
                    <TextInput
                      className={`p-4 rounded-xl mb-8 border ${isDarkMode ? "border-stone-700 bg-stone-900/60" : "border-amber-100 bg-white/70"} ${text}`}
                      placeholder="e.g., 50"
                      keyboardType="numeric"
                      placeholderTextColor={placeholderColor}
                      value={adjustAmount}
                      onChangeText={setAdjustAmount}
                    />

                    <TouchableOpacity
                      onPress={handleAdjustStock}
                      className="bg-amber-600 p-4 rounded-2xl items-center shadow-lg"
                    >
                      <Text className="text-white text-lg font-extrabold tracking-wide">
                        Save Adjustment
                      </Text>
                    </TouchableOpacity>
                  </ScrollView>
                )}
              </View>
            </View>
          </KeyboardAvoidingView>
        </Modal>
      )}

      {/* --- Filter Dropdown Modals --- */}
      {(platform === "web" || showLocationFilterModal) && (
        <Modal
          visible={showLocationFilterModal}
          transparent
          animationType="fade"
          onRequestClose={() => setShowLocationFilterModal(false)}
        >
          <TouchableOpacity
            activeOpacity={1}
            onPress={() => setShowLocationFilterModal(false)}
            className="flex-1 justify-center items-center bg-black/50 p-4"
          >
            <View
              className={`w-full max-w-sm rounded-[2rem] p-6 shadow-2xl border ${borderStyle} ${cardBg}`}
            >
              <Text className={`text-xl font-extrabold mb-4 ${text}`}>
                Filter by Location
              </Text>
              {uniqueLocations.map((opt) => (
                <TouchableOpacity
                  key={opt}
                  onPress={() => {
                    setFilterLocation(opt);
                    setShowLocationFilterModal(false);
                  }}
                  className={`py-4 border-b ${isDarkMode ? "border-stone-700/50" : "border-amber-100/60"}`}
                >
                  <Text
                    className={`text-lg ${filterLocation === opt ? (isDarkMode ? "text-amber-400 font-bold" : "text-amber-600 font-bold") : text}`}
                  >
                    {opt}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </TouchableOpacity>
        </Modal>
      )}
    </SafeAreaView>
  );
}

// ============================================================================
// [3] Main Inventory Screen Component
// ============================================================================
// Determines the platform and renders the InventoryContent appropriately.
export default function InventoryScreen() {
  if (Platform.OS === "web") {
    return <InventoryContent platform="web" />;
  } else if (Platform.OS === "android" || Platform.OS === "ios") {
    return <InventoryContent platform="native" />;
  }
  return null;
}
