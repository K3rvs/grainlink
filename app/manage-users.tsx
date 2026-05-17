import { useAppContext } from "@/context/AppContext";
import { Feather } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Redirect, useRouter } from "expo-router";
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
import { FarmvilleBackground } from "@/components/FarmvilleBackground";

// ============================================================================
// [1] ManageUsersScreen Component
// ============================================================================
// Provides the Admin an interface to view, edit, and delete staff accounts.
export default function ManageUsersScreen() {
  // --- State Management ---
  const { isDarkMode, showAlert, isAuthenticated } = useAppContext();

  if (!isAuthenticated) {
    return <Redirect href="/login" />;
  }

  const router = useRouter();
  const [users, setUsers] = useState<any[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [currentLoggedUser, setCurrentLoggedUser] = useState("");

  // --- Effects & Async Data Fetching ---
  const loadUsers = async () => {
    try {
      const content = await AsyncStorage.getItem("users.json");
      if (content) {
        setUsers(JSON.parse(content));
      }
      const loggedInUser = await AsyncStorage.getItem("userName");
      if (loggedInUser) {
        setCurrentLoggedUser(loggedInUser);
      }
    } catch (error) {
      console.error("Failed to load users", error);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  // --- User Operation Handlers ---
  const handleEdit = (user: any) => {
    setSelectedUser({ ...user });
    setShowPassword(false);
    setShowDeleteConfirm(false);
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!selectedUser.username || !selectedUser.password) {
      showAlert("Validation Error", "Username and password cannot be empty.");
      return;
    }

    try {
      // Map updated roles internally
      const roleId = selectedUser.role === "Admin" ? 1 : 2;
      const finalUser = { ...selectedUser, role_id: roleId };

      const originalUser = users.find(
        (u) => String(u.id) === String(finalUser.id),
      );
      const loggedInUserName = await AsyncStorage.getItem("userName");

      const finalUsers = users.map((u) =>
        String(u.id) === String(finalUser.id) ? finalUser : u,
      );

      await AsyncStorage.setItem("users.json", JSON.stringify(finalUsers));

      // Update the session if the edited user was the one currently logged in
      const isCurrentUser =
        (originalUser &&
          currentLoggedUser &&
          originalUser.username.trim().toLowerCase() ===
            currentLoggedUser.trim().toLowerCase()) ||
        (originalUser &&
          loggedInUserName &&
          originalUser.username.trim().toLowerCase() ===
            loggedInUserName.trim().toLowerCase()) ||
        (loggedInUserName &&
          finalUser.username.trim().toLowerCase() ===
            loggedInUserName.trim().toLowerCase());

      if (isCurrentUser) {
        await AsyncStorage.setItem("userName", finalUser.username);
        await AsyncStorage.setItem("userRole", finalUser.role);
        setCurrentLoggedUser(finalUser.username);
      }

      setUsers(finalUsers);
      setModalVisible(false);

      showAlert("Success", "User credentials updated successfully!");
    } catch (error) {
      console.error("Failed to update user", error);
      showAlert("Error", "An error occurred while saving the changes.");
    }
  };

  const confirmDelete = async () => {
    try {
      const finalUsers = users.filter((u) => u.id !== selectedUser.id);
      await AsyncStorage.setItem("users.json", JSON.stringify(finalUsers));
      setUsers(finalUsers);
      setModalVisible(false);
      setShowDeleteConfirm(false);
      showAlert("Success", "User deleted successfully!");
    } catch (error) {
      console.error("Failed to delete user", error);
      showAlert("Error", "An error occurred while deleting the user.");
    }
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
    <SafeAreaView className="flex-1">
      <FarmvilleBackground isDarkMode={isDarkMode} />

      <View className="flex-row items-center px-4 pt-4 pb-6">
        <TouchableOpacity
          onPress={() => router.navigate("/profile")}
          className={`p-3 mr-4 rounded-xl ${isDarkMode ? "bg-[#1C1917]/80" : "bg-white/80"} shadow-sm`}
        >
          <Feather
            name="arrow-left"
            size={24}
            color={isDarkMode ? "#FFFFFF" : "#1C1917"}
          />
        </TouchableOpacity>
        <View className="flex-1">
          <Text
            className="text-3xl font-black text-white tracking-tight"
            style={{
              textShadowColor: "rgba(0,0,0,0.6)",
              textShadowOffset: { width: 1, height: 2 },
              textShadowRadius: 4,
            }}
            numberOfLines={1}
          >
            Manage Users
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
            View and update staff credentials
          </Text>
        </View>
      </View>

      <ScrollView className="px-4 flex-1" showsVerticalScrollIndicator={false}>
        {users.length === 0 ? (
          <View
            className={`py-10 items-center justify-center rounded-[2rem] border ${borderStyle} ${cardBg}`}
          >
            <Feather
              name="users"
              size={48}
              color={secondaryIconColor}
              style={{ marginBottom: 16 }}
            />
            <Text className={`text-lg font-bold ${text}`}>
              No registered users found.
            </Text>
          </View>
        ) : (
          users.map((user, index) => (
            <TouchableOpacity
              key={user.id || user.username || index}
              onPress={() => handleEdit(user)}
              className={`p-5 mb-4 rounded-[2rem] border ${borderStyle} shadow-xl flex-row justify-between items-center ${cardBg}`}
            >
              <View className="flex-row items-center flex-1 pr-4">
                <View
                  className={`w-14 h-14 rounded-2xl items-center justify-center mr-4 ${isDarkMode ? "bg-emerald-900/40" : "bg-emerald-100/60"}`}
                >
                  <Feather
                    name={user.role === "Admin" ? "shield" : "user"}
                    size={24}
                    color={isDarkMode ? "#6EE7B7" : "#059669"}
                  />
                </View>
                <View className="flex-1 overflow-hidden">
                  <Text
                    className={`text-xl font-bold ${text}`}
                    numberOfLines={1}
                  >
                    {user.username}
                  </Text>
                  <Text
                    className={`text-sm mt-1 font-semibold ${isDarkMode ? "text-emerald-400" : "text-emerald-700"}`}
                    numberOfLines={1}
                  >
                    {user.role === "Admin" ? "Mill Manager" : "Mill Operator"}
                  </Text>
                </View>
              </View>
              <View
                className={`p-2 rounded-xl ${isDarkMode ? "bg-stone-800/50" : "bg-emerald-50/50"}`}
              >
                <Feather name="edit-2" size={20} color={secondaryIconColor} />
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      <Modal
        visible={modalVisible}
        animationType="fade"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.7)" }}>
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={{
              flex: 1,
              justifyContent: "center",
              alignItems: "center",
              padding: 16,
            }}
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
                  Edit Credentials
                </Text>
                <TouchableOpacity
                  onPress={() => setModalVisible(false)}
                  className={`p-2 rounded-full ${isDarkMode ? "bg-stone-800" : "bg-emerald-100"}`}
                >
                  <Feather name="x" size={24} color={text} />
                </TouchableOpacity>
              </View>

              {selectedUser && (
                <ScrollView
                  showsVerticalScrollIndicator={false}
                  keyboardShouldPersistTaps="handled"
                >
                  <Text className={`mb-2 font-semibold ${text}`}>Username</Text>
                  <TextInput
                    className={`p-4 rounded-xl mb-4 border ${isDarkMode ? "border-stone-700 bg-stone-900/60" : "border-emerald-100 bg-white/70"} ${text}`}
                    value={selectedUser.username}
                    onChangeText={(val) =>
                      setSelectedUser({ ...selectedUser, username: val })
                    }
                    autoCapitalize="none"
                    placeholderTextColor={secondaryIconColor}
                  />

                  <Text className={`mb-2 font-semibold ${text}`}>Password</Text>
                  <View
                    className={`flex-row items-center rounded-xl mb-6 border ${isDarkMode ? "border-stone-700 bg-stone-900/60" : "border-emerald-100 bg-white/70"}`}
                  >
                    <TextInput
                      className={`flex-1 p-4 ${text}`}
                      value={selectedUser.password}
                      onChangeText={(val) =>
                        setSelectedUser({ ...selectedUser, password: val })
                      }
                      secureTextEntry={!showPassword}
                      placeholderTextColor={secondaryIconColor}
                    />
                    <TouchableOpacity
                      className="pr-4 py-4"
                      onPress={() => setShowPassword(!showPassword)}
                    >
                      <Feather
                        name={showPassword ? "eye" : "eye-off"}
                        size={20}
                        color={secondaryIconColor}
                      />
                    </TouchableOpacity>
                  </View>

                  <Text className={`mb-2 font-semibold ${text}`}>Role</Text>
                  <View className="flex-row justify-between mb-8">
                    <TouchableOpacity
                      onPress={() =>
                        setSelectedUser({ ...selectedUser, role: "Admin" })
                      }
                      className={`flex-1 p-3.5 rounded-full mr-2 items-center border-2 ${selectedUser.role === "Admin" ? (isDarkMode ? "bg-violet-900/40 border-violet-500" : "bg-violet-100 border-violet-500") : isDarkMode ? "border-stone-800 bg-stone-900/60" : "border-stone-200 bg-white"}`}
                    >
                      <Text
                        className={`font-black ${selectedUser.role === "Admin" ? (isDarkMode ? "text-violet-400" : "text-violet-700") : text}`}
                      >
                        Manager
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() =>
                        setSelectedUser({ ...selectedUser, role: "Staff" })
                      }
                      className={`flex-1 p-3.5 rounded-full ml-2 items-center border-2 ${selectedUser.role === "Staff" ? (isDarkMode ? "bg-emerald-900/40 border-emerald-500" : "bg-emerald-100 border-emerald-500") : isDarkMode ? "border-stone-800 bg-stone-900/60" : "border-stone-200 bg-white"}`}
                    >
                      <Text
                        className={`font-black ${selectedUser.role === "Staff" ? (isDarkMode ? "text-emerald-400" : "text-emerald-700") : text}`}
                      >
                        Operator
                      </Text>
                    </TouchableOpacity>
                  </View>

                  <TouchableOpacity
                    onPress={handleSave}
                    className="bg-emerald-600 p-4 rounded-2xl items-center shadow-md mb-4"
                  >
                    <Text className="text-white text-lg font-bold">
                      Save Changes
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => setShowDeleteConfirm(true)}
                    className={`p-4 rounded-2xl items-center border ${isDarkMode ? "border-red-900/80 bg-red-900/20" : "border-red-200 bg-red-50"}`}
                  >
                    <Text className="text-red-500 text-lg font-bold">
                      Delete User
                    </Text>
                  </TouchableOpacity>
                </ScrollView>
              )}
            </View>
          </KeyboardAvoidingView>

          {/* Delete Confirmation Overlay */}
          {showDeleteConfirm && selectedUser && (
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
                  Delete User
                </Text>
                <Text
                  className={`text-base mb-6 ${isDarkMode ? "text-stone-300" : "text-stone-600"}`}
                >
                  Are you sure you want to delete {selectedUser.username}?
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
                    onPress={confirmDelete}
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
    </SafeAreaView>
  );
}
