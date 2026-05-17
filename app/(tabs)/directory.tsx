import { Contact, Transaction, useAppContext } from "@/context/AppContext";
import { Feather } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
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
// [1] FarmvilleBackground Component
// ============================================================================
// Renders an animated, farm-themed environmental background.
// It dynamically adjusts elements based on the active theme.
const FarmvilleBackground = ({ isDarkMode }: { isDarkMode: boolean }) => {
  if (isDarkMode) {
    return (
      <View
        key="dark-bg"
        className="absolute top-0 left-0 right-0 bottom-0 bg-[#0B0F19] overflow-hidden"
      >
        {/* Stars */}
        <View
          key="star-1"
          className="absolute top-10 left-10 w-1.5 h-1.5 bg-white rounded-full animate-pulse"
        />
        <View
          key="star-2"
          className="absolute top-20 left-1/4 w-2 h-2 bg-blue-100 rounded-full animate-pulse opacity-80"
        />
        <View
          key="star-3"
          className="absolute top-12 right-24 w-1 h-1 bg-white rounded-full animate-pulse opacity-90"
        />
        <View
          key="star-4"
          className="absolute top-32 right-1/3 w-2 h-2 bg-blue-50 rounded-full animate-pulse opacity-60"
        />
        <View
          key="star-5"
          className="absolute top-1/4 left-1/3 w-2.5 h-2.5 bg-white rounded-full animate-pulse opacity-70"
        />
        <View
          key="star-6"
          className="absolute top-1/3 right-1/4 w-1.5 h-1.5 bg-white rounded-full animate-pulse opacity-80"
        />
        <View
          key="star-7"
          className="absolute top-1/2 left-1/5 w-1 h-1 bg-blue-100 rounded-full animate-pulse opacity-70"
        />
        <View
          key="star-8"
          className="absolute top-2/3 right-1/2 w-2 h-2 bg-white rounded-full animate-pulse opacity-90"
        />
        <View
          key="star-9"
          className="absolute top-3/4 left-3/4 w-1.5 h-1.5 bg-white rounded-full animate-pulse opacity-60"
        />
        <View
          key="star-10"
          className="absolute top-16 left-1/2 w-1 h-1 bg-white rounded-full animate-pulse opacity-80"
        />

        {/* 3D Moon */}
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

        {/* Night Clouds */}
        <View className="absolute top-24 left-[10%] opacity-40">
          <View className="absolute top-8 left-0 w-48 h-16 bg-[#1E293B] rounded-full" />
          <View className="absolute top-6 left-0 w-48 h-16 bg-[#334155] rounded-full" />
          <View className="absolute top-0 left-8 w-24 h-24 bg-[#334155] rounded-full" />
          <View className="absolute top-2 left-24 w-20 h-20 bg-[#334155] rounded-full" />
        </View>

        {/* Distant Mountains */}
        <View className="absolute bottom-[25%] left-[-20%] w-[80%] h-96 bg-[#0F172A] rounded-t-[100%]" />
        <View className="absolute bottom-[20%] right-[-30%] w-[90%] h-[28rem] bg-[#1E293B] rounded-t-[100%]" />
        <View className="absolute bottom-[15%] left-[10%] w-[100%] h-80 bg-[#334155] rounded-t-[100%] opacity-80" />

        {/* Forests & Hills */}
        <View className="absolute bottom-[30%] left-[5%] flex-row items-end opacity-60">
          <View className="w-8 h-24 bg-[#022C22] rounded-t-full -mx-2" />
          <View className="w-10 h-32 bg-[#022C22] rounded-t-full -mx-2" />
          <View className="w-6 h-20 bg-[#022C22] rounded-t-full -mx-2" />
          <View className="w-12 h-28 bg-[#022C22] rounded-t-full -mx-2" />
        </View>
        <View className="absolute bottom-[28%] right-[10%] flex-row items-end opacity-50">
          <View className="w-10 h-28 bg-[#022C22] rounded-t-full -mx-2" />
          <View className="w-8 h-20 bg-[#022C22] rounded-t-full -mx-2" />
          <View className="w-12 h-36 bg-[#022C22] rounded-t-full -mx-2" />
        </View>
        <View className="absolute bottom-5 left-[-30%] w-[160%] h-72 bg-[#064E3B] rounded-t-[100%]" />

        {/* Wheat Field */}
        <View className="absolute bottom-10 right-[-10%] w-[80%] h-48 bg-[#451A03] rounded-t-[100%] opacity-90" />
        <View className="absolute bottom-6 right-[5%] w-[60%] h-40 bg-[#78350F] rounded-t-[100%] opacity-80" />

        {/* Foreground Hills & Trees */}
        <View className="absolute -bottom-16 left-[-20%] w-[140%] h-64 bg-[#022C22] rounded-t-[100%]" />
        <View className="absolute bottom-[5%] left-[10%] flex-row items-end">
          <View className="w-12 h-40 bg-[#020617] rounded-t-full -mx-3" />
          <View className="w-16 h-48 bg-[#022C22] rounded-t-full -mx-3" />
          <View className="w-14 h-36 bg-[#020617] rounded-t-full -mx-3" />
        </View>
      </View>
    );
  }
  return (
    <View
      key="light-bg"
      className="absolute top-0 left-0 right-0 bottom-0 bg-[#7DD3FC] overflow-hidden"
    >
      {/* 3D Sun */}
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

      {/* Distant Mountains */}
      <View className="absolute bottom-[25%] left-[-20%] w-[80%] h-96 bg-[#93C5FD] rounded-t-[100%]" />
      <View className="absolute bottom-[20%] right-[-30%] w-[90%] h-[28rem] bg-[#60A5FA] rounded-t-[100%]" />
      <View className="absolute bottom-[15%] left-[10%] w-[100%] h-80 bg-[#3B82F6] rounded-t-[100%] opacity-80" />

      {/* Forests & Hills */}
      <View className="absolute bottom-[30%] left-[5%] flex-row items-end opacity-70">
        <View className="w-8 h-24 bg-[#059669] rounded-t-full -mx-2" />
        <View className="w-10 h-32 bg-[#047857] rounded-t-full -mx-2" />
        <View className="w-6 h-20 bg-[#10B981] rounded-t-full -mx-2" />
        <View className="w-12 h-28 bg-[#047857] rounded-t-full -mx-2" />
      </View>
      <View className="absolute bottom-[28%] right-[10%] flex-row items-end opacity-80">
        <View className="w-10 h-28 bg-[#047857] rounded-t-full -mx-2" />
        <View className="w-8 h-20 bg-[#059669] rounded-t-full -mx-2" />
        <View className="w-12 h-36 bg-[#064E3B] rounded-t-full -mx-2" />
      </View>
      <View className="absolute bottom-5 left-[-30%] w-[160%] h-72 bg-[#34D399] rounded-t-[100%]" />

      {/* Wheat Fields */}
      <View className="absolute bottom-10 right-[-10%] w-[80%] h-48 bg-[#FBBF24] rounded-t-[100%]" />
      <View className="absolute bottom-6 right-[5%] w-[60%] h-40 bg-[#F59E0B] rounded-t-[100%]" />
      <View className="absolute bottom-12 right-[15%] w-[40%] h-24 bg-[#D97706] rounded-t-[100%] opacity-50" />

      {/* Foreground Hills & Trees */}
      <View className="absolute -bottom-16 left-[-20%] w-[140%] h-64 bg-[#10B981] rounded-t-[100%]" />
      <View className="absolute bottom-[5%] left-[10%] flex-row items-end">
        <View className="w-12 h-40 bg-[#047857] rounded-t-full -mx-3 shadow-lg" />
        <View className="w-16 h-48 bg-[#064E3B] rounded-t-full -mx-3 shadow-lg" />
        <View className="w-14 h-36 bg-[#059669] rounded-t-full -mx-3 shadow-lg" />
      </View>
    </View>
  );
};

// ============================================================================
// [2] DirectoryContent Component
// ============================================================================
// Contains the main logic and UI for the directory screen.
// Adapts its layout slightly depending on the platform passed as a prop.
function DirectoryContent({ platform }: { platform: "web" | "native" }) {
  // --- State Management ---
  const {
    isDarkMode,
    contacts,
    transactions,
    showAlert,
    updateContact,
    deleteContact,
    addContact,
  } = useAppContext();
  const [modalVisible, setModalVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({ name: "", role: "", phone: "" });
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [addForm, setAddForm] = useState({
    name: "",
    role: "Farmer",
    phone: "",
  });
  const [filterRole, setFilterRole] = useState("All");
  const [showRoleFilterModal, setShowRoleFilterModal] = useState(false);
  const [currentUserRole, setCurrentUserRole] = useState("Staff"); // Secure by default
  const router = useRouter();

  // --- Effects ---
  useEffect(() => {
    AsyncStorage.getItem("userRole").then((role) => {
      if (role) setCurrentUserRole(role);
    });
  }, []);

  // --- Derived State ---
  // Filter contacts based on search query
  const filteredContacts = contacts.filter((c) => {
    const matchSearch = c.name
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchRole = filterRole === "All" || c.role === filterRole;
    return matchSearch && matchRole;
  });

  // Memoized derived state for filtering transactions related to the selected contact
  const contactTransactions = useMemo(() => {
    if (!selectedContact) return [];
    return transactions.filter(
      (tx) => tx.farmer.toLowerCase() === selectedContact.name.toLowerCase(),
    );
  }, [selectedContact, transactions]);

  // --- Handlers ---
  // Handle opening the contact details modal
  const handleView = (contact: Contact) => {
    setSelectedContact(contact);
    setModalVisible(true);
    setIsEditing(false);
    setShowDeleteConfirm(false);
  };

  const handleEdit = () => {
    if (selectedContact) {
      setEditForm({
        name: selectedContact.name,
        role: selectedContact.role,
        phone: selectedContact.phone,
      });
      setIsEditing(true);
    }
  };

  const handleSaveEdit = () => {
    if (!editForm.name || !editForm.phone) {
      showAlert("Validation Error", "Name and phone number are required.");
      return;
    }
    const updated = {
      ...selectedContact!,
      name: editForm.name,
      role: editForm.role,
      phone: editForm.phone,
    };
    updateContact(updated);
    setSelectedContact(updated);
    setIsEditing(false);
    showAlert("Success", "Contact updated successfully.");
  };

  const handleAddContact = () => {
    if (!addForm.name || !addForm.phone) {
      showAlert("Validation Error", "Name and contact number are required.");
      return;
    }
    addContact({
      id: Date.now().toString() + "c",
      name: addForm.name,
      role: addForm.role,
      phone: addForm.phone,
    });
    setShowAddModal(false);
    setAddForm({ name: "", role: "Farmer", phone: "" });
    showAlert("Success", "Contact added successfully.");
  };

  const confirmDeleteContact = () => {
    setShowDeleteConfirm(true);
  };

  // --- Theme Variables ---
  const cardBg = isDarkMode ? "bg-[#1C1917]/95" : "bg-[#FDFBF7]/95";
  const text = isDarkMode ? "text-stone-100" : "text-stone-800";
  const iconColor = isDarkMode ? "#A8A29E" : "#78350F";
  const placeholderColor = isDarkMode ? "#A8A29E" : "#78716C";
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

      {/* Header & Search Section */}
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
              numberOfLines={1}
            >
              Directory
            </Text>
            <Text
              className={`font-bold mt-1 ${isDarkMode ? "text-emerald-300" : "text-emerald-100"}`}
              style={{
                textShadowColor: "rgba(0,0,0,0.5)",
                textShadowOffset: { width: 1, height: 1 },
                textShadowRadius: 2,
              }}
              numberOfLines={1}
            >
              CRM & Contacts
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => setShowAddModal(true)}
            className="bg-emerald-600 p-2 rounded-full shadow-lg"
          >
            <Feather name="plus" size={24} color="#fff" />
          </TouchableOpacity>
        </View>

        <View
          className={`flex-row items-center p-3 rounded-2xl border ${borderStyle} shadow-sm ${cardBg} mt-2`}
        >
          <Feather
            name="search"
            size={20}
            color={isDarkMode ? "#A8A29E" : "#78716C"}
          />
          <TextInput
            className={`flex-1 ml-2 font-medium ${text}`}
            placeholder="Search contacts..."
            placeholderTextColor={isDarkMode ? "#A8A29E" : "#78716C"}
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
              onPress={() => setShowRoleFilterModal(true)}
              className={`flex-row justify-between items-center px-4 py-3 rounded-xl border shadow-sm mr-3 ${isDarkMode ? "bg-stone-800 border-stone-700" : "bg-white border-emerald-100"}`}
            >
              <View className="flex-row items-center overflow-hidden">
                <Feather
                  name="users"
                  size={16}
                  color={isDarkMode ? "#6EE7B7" : "#059669"}
                />
                <Text
                  className={`ml-2 font-bold text-sm pr-3 ${isDarkMode ? "text-stone-200" : "text-stone-700"}`}
                  numberOfLines={1}
                >
                  {filterRole === "All" ? "All Roles" : filterRole}
                </Text>
              </View>
              <Feather name="chevron-down" size={16} color={iconColor} />
            </TouchableOpacity>
          </ScrollView>
        </View>

        <Text
          className={`text-sm mb-2 font-medium px-2 mt-2 ${isDarkMode ? "text-stone-400" : "text-stone-500"}`}
        >
          Showing {filteredContacts.length} contact
          {filteredContacts.length !== 1 ? "s" : ""}
        </Text>
      </View>

      {/* Contact List */}
      <ScrollView
        className="px-4"
        showsVerticalScrollIndicator={true}
        indicatorStyle={isDarkMode ? "white" : "black"}
        contentContainerStyle={{ paddingBottom: 120 }}
      >
        {filteredContacts.length === 0 && (
          <View
            className={`py-10 items-center justify-center rounded-[2rem] border ${borderStyle} ${cardBg}`}
          >
            <Feather
              name="users"
              size={48}
              color={iconColor}
              style={{ marginBottom: 16 }}
            />
            <Text className={`text-lg font-bold ${text}`}>
              No contacts found.
            </Text>
          </View>
        )}
        {filteredContacts.map((contact) => (
          <View
            key={contact.id}
            className={`mb-4 rounded-3xl border ${borderStyle} shadow-lg ${cardBg}`}
            style={Platform.OS === "android" ? { elevation: 3 } : {}}
          >
            <TouchableOpacity
              onPress={() => handleView(contact)}
              activeOpacity={0.7}
              className="flex-row items-center justify-between p-5"
            >
              <View className="flex-row items-center flex-1 pr-2">
                <View
                  className={`w-14 h-14 rounded-2xl items-center justify-center mr-4 shadow-sm ${isDarkMode ? "bg-emerald-900/40" : "bg-emerald-100/80"}`}
                >
                  <Text
                    className={`text-2xl font-black ${isDarkMode ? "text-emerald-400" : "text-emerald-700"}`}
                  >
                    {contact.name.charAt(0)}
                  </Text>
                </View>
                <View className="flex-1">
                  <Text
                    className={`text-xl font-extrabold tracking-tight ${text}`}
                    numberOfLines={1}
                  >
                    {contact.name}
                  </Text>
                  <View
                    className={`self-start px-2 py-0.5 rounded-lg mt-1 mb-1.5 ${isDarkMode ? "bg-emerald-900/40" : "bg-emerald-100/60"}`}
                  >
                    <Text
                      className={`text-[10px] font-black uppercase tracking-wider ${isDarkMode ? "text-emerald-400" : "text-emerald-700"}`}
                    >
                      {contact.role}
                    </Text>
                  </View>
                  <View className="flex-row items-center mt-0.5">
                    <Feather
                      name="phone"
                      size={12}
                      color={isDarkMode ? "#A8A29E" : "#78716C"}
                    />
                    <Text
                      className={`ml-1.5 text-xs font-semibold ${isDarkMode ? "text-stone-400" : "text-stone-500"}`}
                      numberOfLines={1}
                    >
                      {contact.phone}
                    </Text>
                  </View>
                </View>
              </View>
              <View
                className={`pl-4 border-l h-10 justify-center ${isDarkMode ? "border-stone-700/50" : "border-emerald-200"}`}
              >
                <Feather name="chevron-right" size={20} color={iconColor} />
              </View>
            </TouchableOpacity>
          </View>
        ))}
        <View className="h-6" />
      </ScrollView>

      {/* Contact Details Modal */}
      {(platform === "web" || modalVisible) && (
        <Modal
          transparent
          visible={modalVisible}
          animationType="fade"
          onRequestClose={() => {
            setModalVisible(false);
            setIsEditing(false);
            setShowDeleteConfirm(false);
          }}
        >
          <View
            style={{
              flex: 1,
              justifyContent: "center",
              alignItems: "center",
              backgroundColor: "rgba(0,0,0,0.5)",
              padding: 16,
            }}
          >
            <View
              className={`w-full max-w-md p-6 rounded-[2rem] shadow-2xl border ${isDarkMode ? "border-stone-700 bg-[#1C1917]" : "border-emerald-200 bg-[#FDFBF7]"}`}
            >
              {selectedContact && (
                <ScrollView showsVerticalScrollIndicator={false}>
                  <View
                    className={`flex-row justify-between items-center mb-6 pb-4 border-b ${isDarkMode ? "border-stone-800" : "border-emerald-100"}`}
                  >
                    <Text className={`text-2xl font-extrabold ${text}`}>
                      Contact Details
                    </Text>
                    <TouchableOpacity
                      onPress={() => {
                        setModalVisible(false);
                        setIsEditing(false);
                        setShowDeleteConfirm(false);
                      }}
                      className={`p-2 rounded-full ${isDarkMode ? "bg-stone-800" : "bg-emerald-100"}`}
                    >
                      <Feather name="x" size={24} color={text} />
                    </TouchableOpacity>
                  </View>

                  <View className="mb-4 space-y-2">
                    {isEditing ? (
                      <View className="space-y-3">
                        <Text className={`font-bold ${text}`}>Name</Text>
                        <TextInput
                          className={`p-3 rounded-xl border ${borderStyle} ${text}`}
                          value={editForm.name}
                          onChangeText={(t) =>
                            setEditForm({ ...editForm, name: t })
                          }
                        />
                        <Text className={`font-bold ${text}`}>Role</Text>
                        <TextInput
                          className={`p-3 rounded-xl border ${borderStyle} ${text}`}
                          value={editForm.role}
                          onChangeText={(t) =>
                            setEditForm({ ...editForm, role: t })
                          }
                        />
                        <Text className={`font-bold ${text}`}>Phone</Text>
                        <TextInput
                          className={`p-3 rounded-xl border ${borderStyle} ${text}`}
                          value={editForm.phone}
                          keyboardType="phone-pad"
                          onChangeText={(t) =>
                            setEditForm({ ...editForm, phone: t })
                          }
                        />
                        <View className="flex-row justify-between mt-2">
                          <TouchableOpacity
                            onPress={() => setIsEditing(false)}
                            className={`flex-1 p-3 mr-2 rounded-xl items-center ${isDarkMode ? "bg-stone-800" : "bg-stone-200"}`}
                          >
                            <Text className={`font-bold ${text}`}>Cancel</Text>
                          </TouchableOpacity>
                          <TouchableOpacity
                            onPress={handleSaveEdit}
                            className="flex-1 p-3 ml-2 rounded-xl items-center bg-emerald-600 shadow-sm"
                          >
                            <Text className="font-bold text-white">Save</Text>
                          </TouchableOpacity>
                        </View>
                      </View>
                    ) : (
                      <>
                        <Text className={`text-lg font-bold ${text}`}>
                          {selectedContact.name}
                        </Text>
                        <Text
                          className={`text-base font-medium ${isDarkMode ? "text-stone-400" : "text-stone-600"}`}
                        >
                          {selectedContact.role}
                        </Text>
                        <Text
                          className={`text-base font-medium ${isDarkMode ? "text-stone-400" : "text-stone-600"}`}
                        >
                          {selectedContact.phone}
                        </Text>
                        {currentUserRole === "Admin" && (
                          <View className="flex-row justify-between mt-4 pt-4 border-t border-dashed border-stone-500/30">
                            <TouchableOpacity
                              onPress={handleEdit}
                              className={`flex-1 flex-row justify-center items-center p-3 mr-2 rounded-xl ${isDarkMode ? "bg-stone-800" : "bg-emerald-50"}`}
                            >
                              <Feather
                                name="edit-2"
                                size={18}
                                color={isDarkMode ? "#6EE7B7" : "#059669"}
                              />
                              <Text
                                className={`ml-2 font-bold ${isDarkMode ? "text-emerald-400" : "text-emerald-700"}`}
                              >
                                Edit
                              </Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                              onPress={confirmDeleteContact}
                              className={`flex-1 flex-row justify-center items-center p-3 ml-2 rounded-xl ${isDarkMode ? "bg-red-900/30" : "bg-red-50"}`}
                            >
                              <Feather
                                name="trash-2"
                                size={18}
                                color={isDarkMode ? "#F87171" : "#EF4444"}
                              />
                              <Text
                                className={`ml-2 font-bold ${isDarkMode ? "text-red-400" : "text-red-600"}`}
                              >
                                Delete
                              </Text>
                            </TouchableOpacity>
                          </View>
                        )}
                      </>
                    )}
                  </View>

                  {contactTransactions.length > 0 && (
                    <View
                      className={`mt-4 border-t ${isDarkMode ? "border-stone-800" : "border-emerald-100"} pt-4`}
                    >
                      <Text className={`text-lg font-bold mb-2 ${text}`}>
                        Milling History
                      </Text>
                      <View style={{ maxHeight: 200 }}>
                        <ScrollView nestedScrollEnabled>
                          {contactTransactions.map((tx: Transaction) => (
                            <TouchableOpacity
                              key={tx.id}
                              onPress={() => {
                                setModalVisible(false);
                                router.push({
                                  pathname: "/(tabs)/milling-logs",
                                  params: { viewTxId: tx.id },
                                });
                              }}
                              className={`p-3 mb-2 rounded-xl border ${isDarkMode ? "border-stone-700 bg-stone-900" : "border-emerald-100 bg-white"}`}
                            >
                              <View className="flex-row justify-between">
                                <Text className={`${text} font-semibold`}>
                                  {tx.date}
                                </Text>
                                <Text
                                  className={`font-bold ${isDarkMode ? "text-emerald-400" : "text-emerald-600"}`}
                                >
                                  ₱{tx.fee.toLocaleString()}
                                </Text>
                              </View>
                              <Text
                                className={`mt-1 text-sm ${isDarkMode ? "text-stone-400" : "text-stone-500"}`}
                              >
                                {tx.quantity} kg - {tx.status}
                              </Text>
                            </TouchableOpacity>
                          ))}
                        </ScrollView>
                      </View>
                    </View>
                  )}
                </ScrollView>
              )}
            </View>

            {/* Delete Confirmation Overlay */}
            {showDeleteConfirm && selectedContact && (
              <View
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  backgroundColor: "rgba(0,0,0,0.6)",
                  justifyContent: "center",
                  alignItems: "center",
                  padding: 16,
                  zIndex: 100,
                }}
              >
                <View
                  className={`w-full max-w-sm p-6 rounded-2xl shadow-lg ${isDarkMode ? "bg-stone-800" : "bg-white"}`}
                >
                  <Text className={`text-xl font-bold mb-2 ${text}`}>
                    Delete Contact
                  </Text>
                  <Text
                    className={`text-base mb-6 ${isDarkMode ? "text-stone-300" : "text-stone-600"}`}
                  >
                    Are you sure you want to delete {selectedContact.name}?
                  </Text>
                  <View className="flex-row justify-end mt-2">
                    <TouchableOpacity
                      onPress={() => setShowDeleteConfirm(false)}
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
                        if (selectedContact) deleteContact(selectedContact.id);
                        setModalVisible(false);
                        setShowDeleteConfirm(false);
                        setSelectedContact(null);
                      }}
                      className="px-4 py-2 rounded-lg ml-3 bg-red-500"
                    >
                      <Text className="font-bold text-white">Delete</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            )}
          </View>
        </Modal>
      )}

      {/* Add Contact Modal */}
      {(platform === "web" || showAddModal) && (
        <Modal
          transparent
          visible={showAddModal}
          animationType="fade"
          onRequestClose={() => setShowAddModal(false)}
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.6)" }}
          >
            <SafeAreaView className="flex-1 w-full justify-center items-center p-4">
              <View
                className={`w-full max-w-md p-6 rounded-[2rem] shadow-2xl border ${isDarkMode ? "border-stone-700 bg-[#1C1917]" : "border-emerald-200 bg-[#FDFBF7]"}`}
              >
                <View
                  className={`flex-row justify-between items-center mb-6 pb-4 border-b ${isDarkMode ? "border-stone-800" : "border-emerald-100"}`}
                >
                  <Text className={`text-2xl font-extrabold ${text}`}>
                    Add New Contact
                  </Text>
                  <TouchableOpacity
                    onPress={() => setShowAddModal(false)}
                    className={`p-2 rounded-full ${isDarkMode ? "bg-stone-800" : "bg-emerald-100"}`}
                  >
                    <Feather name="x" size={24} color={text} />
                  </TouchableOpacity>
                </View>

                <ScrollView showsVerticalScrollIndicator={false}>
                  <Text className={`mb-2 font-bold ${text}`}>Name</Text>
                  <TextInput
                    className={`p-4 rounded-xl mb-4 border ${borderStyle} ${text}`}
                    placeholder="e.g., Juan Dela Cruz"
                    placeholderTextColor={placeholderColor}
                    value={addForm.name}
                    onChangeText={(val) =>
                      setAddForm({ ...addForm, name: val })
                    }
                  />

                  <Text className={`mb-2 font-bold ${text}`}>
                    Contact Number
                  </Text>
                  <TextInput
                    className={`p-4 rounded-xl mb-4 border ${borderStyle} ${text}`}
                    placeholder="e.g., 0912 345 6789"
                    keyboardType="phone-pad"
                    placeholderTextColor={placeholderColor}
                    value={addForm.phone}
                    onChangeText={(val) =>
                      setAddForm({ ...addForm, phone: val })
                    }
                  />

                  <Text className={`mb-2 font-bold ${text}`}>Role</Text>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    className="mb-6"
                  >
                    {["Farmer", "Buyer", "Supplier"].map((r) => (
                      <TouchableOpacity
                        key={r}
                        onPress={() => setAddForm({ ...addForm, role: r })}
                        className={`px-5 py-3 rounded-xl mr-3 border ${addForm.role === r ? (isDarkMode ? "bg-emerald-900/40 border-emerald-500" : "bg-emerald-100 border-emerald-600") : isDarkMode ? "border-stone-800 bg-stone-900/60" : "border-emerald-50 bg-white/60"}`}
                      >
                        <Text
                          className={`font-bold ${addForm.role === r ? (isDarkMode ? "text-emerald-400" : "text-emerald-700") : text}`}
                        >
                          {r}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>

                  <TouchableOpacity
                    onPress={handleAddContact}
                    className="bg-emerald-600 p-4 rounded-2xl items-center shadow-lg"
                  >
                    <Text className="text-white text-lg font-extrabold tracking-wide">
                      Save Contact
                    </Text>
                  </TouchableOpacity>
                </ScrollView>
              </View>
            </SafeAreaView>
          </KeyboardAvoidingView>
        </Modal>
      )}

      {/* --- Filter Dropdown Modals --- */}
      {(platform === "web" || showRoleFilterModal) && (
        <Modal
          visible={showRoleFilterModal}
          transparent
          animationType="fade"
          onRequestClose={() => setShowRoleFilterModal(false)}
        >
          <TouchableOpacity
            activeOpacity={1}
            onPress={() => setShowRoleFilterModal(false)}
            className="flex-1 justify-center items-center bg-black/50 p-4"
          >
            <View
              className={`w-full max-w-sm rounded-[2rem] p-6 shadow-2xl border ${borderStyle} ${cardBg}`}
            >
              <Text className={`text-xl font-extrabold mb-4 ${text}`}>
                Filter by Role
              </Text>
              {["All", "Farmer", "Buyer", "Supplier"].map((opt) => (
                <TouchableOpacity
                  key={opt}
                  onPress={() => {
                    setFilterRole(opt);
                    setShowRoleFilterModal(false);
                  }}
                  className={`py-4 border-b ${isDarkMode ? "border-stone-700/50" : "border-emerald-100/60"}`}
                >
                  <Text
                    className={`text-lg ${filterRole === opt ? (isDarkMode ? "text-emerald-400 font-bold" : "text-emerald-600 font-bold") : text}`}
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
// [3] Main Directory Screen Component
// ============================================================================
// Determines the platform and renders the DirectoryContent appropriately.
export default function DirectoryScreen() {
  if (Platform.OS === "web") {
    return <DirectoryContent platform="web" />;
  } else if (Platform.OS === "android" || Platform.OS === "ios") {
    return <DirectoryContent platform="native" />;
  }
  return null;
}
