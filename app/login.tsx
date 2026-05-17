import { SkyBackground } from "@/components/SkyBackground";
import { useAppContext } from "@/context/AppContext";
import { Feather } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Redirect } from "expo-router";
import React, { useState } from "react";
import {
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Image,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// ============================================================================
// [1] Main Login Screen Component
// ============================================================================
// Handles user authentication (login and registration) for the GrainLink App.
export default function LoginScreen() {
  // --- State Management & Context ---
  const { login, isDarkMode, showAlert, isAuthenticated } = useAppContext();

  if (isAuthenticated) {
    return <Redirect href="/" />;
  }

  // --- Form States ---
  const [authMode, setAuthMode] = useState<"login" | "signup">("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState<"Admin" | "Staff">("Admin");

  // --- Handlers ---
  const handleAuth = async () => {
    const trimmedUsername = username.trim();

    if (!trimmedUsername || !password) {
      showAlert("Validation Error", "Please enter both username and password.");
      return;
    }

    try {
      let users: any[] = [];

      // Load existing users from local storage (simulating a file)
      const content = await AsyncStorage.getItem("users.json");
      if (content) {
        users = JSON.parse(content || "[]");
      }

      if (authMode === "login") {
        // Authenticate User
        const user = users.find(
          (u) =>
            u.username.toLowerCase() === trimmedUsername.toLowerCase() &&
            u.password === password,
        );

        if (user) {
          await AsyncStorage.setItem("userRole", user.role); // Save role for the session
          await AsyncStorage.setItem("userName", user.username); // Save username for profile
          login();
        } else {
          showAlert("Error", "Invalid username or password.");
        }
      } else if (authMode === "signup") {
        // Register New User
        const userExists = users.some(
          (u) => u.username.toLowerCase() === trimmedUsername.toLowerCase(),
        );

        if (userExists) {
          showAlert("Error", "Username already exists.");
          return;
        }

        // Simulate MySQL Relational Database ID generation
        const nextId =
          users.length > 0 ? Math.max(...users.map((u) => u.id || 0)) + 1 : 1;
        const roleId = role === "Admin" ? 1 : 2; // 1 = Admin, 2 = Staff

        users.push({
          id: nextId,
          role_id: roleId,
          username: trimmedUsername,
          password,
          role,
        });
        await AsyncStorage.setItem("users.json", JSON.stringify(users));

        showAlert("Success", "Account created successfully! Please log in.");

        setAuthMode("login");
        setPassword("");
      }
    } catch (error) {
      console.error("Auth error:", error);
      showAlert("Error", "An error occurred during authentication.");
    }
  };

  // --- Theme Variables ---
  const text = isDarkMode ? "text-stone-100" : "text-stone-800";
  const cardBg = isDarkMode ? "bg-[#1C1917]/95" : "bg-[#FDFBF7]/95";
  const borderStyle = isDarkMode
    ? "border-stone-700/50"
    : "border-emerald-200/60";
  const placeholderColor = isDarkMode ? "#A8A29E" : "#78716C";

  // --- Render ---
  return (
    <SafeAreaView style={styles.container}>
      <SkyBackground isDarkMode={isDarkMode} />
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1 w-full justify-center"
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.content}>
            <View className="w-24 h-24 bg-emerald-500 border-4 border-white/90 rounded-full items-center justify-center shadow-2xl overflow-hidden">
              <Image source={require("@/assets/images/icon.png")} style={{ width: "70%", height: "70%" }} resizeMode="contain" />
            </View>
            <Text
              className="text-5xl font-black text-white tracking-tight mt-4"
              style={{
                textShadowColor: "rgba(0,0,0,0.6)",
                textShadowOffset: { width: 1, height: 2 },
                textShadowRadius: 4,
              }}
            >
              GrainLink
            </Text>
            <Text
              className={`text-lg mt-2 mb-8 text-center px-4 font-bold ${isDarkMode ? "text-emerald-300" : "text-emerald-100"}`}
              style={{
                textShadowColor: "rgba(0,0,0,0.5)",
                textShadowOffset: { width: 1, height: 1 },
                textShadowRadius: 2,
              }}
            >
              Smart Rice Mill Management System
            </Text>

            <View
              className={`w-full max-w-md p-6 rounded-[2rem] border ${borderStyle} shadow-2xl ${cardBg} backdrop-blur-md`}
            >
              <Text className={`text-2xl font-black mb-6 text-center ${text}`}>
                {authMode === "login" ? "Sign In" : "Create Account"}
              </Text>

              <Text className={`mb-2 font-bold ${text}`}>Username</Text>
              <TextInput
                className={`p-4 rounded-xl mb-4 border ${isDarkMode ? "border-stone-700 bg-stone-900/60" : "border-emerald-100 bg-white/70"} ${text}`}
                placeholder="Enter username"
                placeholderTextColor={placeholderColor}
                value={username}
                onChangeText={setUsername}
                autoCapitalize="none"
                autoCorrect={false}
              />

              <Text className={`mb-2 font-bold ${text}`}>Password</Text>
              <View
                className={`flex-row items-center rounded-xl mb-6 border ${isDarkMode ? "border-stone-700 bg-stone-900/60" : "border-emerald-100 bg-white/70"}`}
              >
                <TextInput
                  className={`flex-1 p-4 ${text}`}
                  placeholder="Enter password"
                  placeholderTextColor={placeholderColor}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                />
                <TouchableOpacity
                  className="pr-4 py-4"
                  onPress={() => setShowPassword(!showPassword)}
                >
                  <Feather
                    name={showPassword ? "eye" : "eye-off"}
                    size={20}
                    color={placeholderColor}
                  />
                </TouchableOpacity>
              </View>

              {authMode !== "login" && (
                <>
                  <Text className={`mb-2 font-bold ${text}`}>Role</Text>
                  <View className="flex-row justify-between mb-8">
                    <TouchableOpacity
                      onPress={() => setRole("Admin")}
                      className={`flex-1 p-3 rounded-xl mr-2 items-center border ${role === "Admin" ? (isDarkMode ? "bg-emerald-900/40 border-emerald-500" : "bg-emerald-100 border-emerald-600") : isDarkMode ? "border-stone-800 bg-stone-900/60" : "border-emerald-50 bg-white/60"}`}
                    >
                      <Text
                        className={`font-bold ${role === "Admin" ? (isDarkMode ? "text-emerald-400" : "text-emerald-700") : text}`}
                      >
                        Mill Manager
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => setRole("Staff")}
                      className={`flex-1 p-3 rounded-xl ml-2 items-center border ${role === "Staff" ? (isDarkMode ? "bg-emerald-900/40 border-emerald-500" : "bg-emerald-100 border-emerald-600") : isDarkMode ? "border-stone-800 bg-stone-900/60" : "border-emerald-50 bg-white/60"}`}
                    >
                      <Text
                        className={`font-bold ${role === "Staff" ? (isDarkMode ? "text-emerald-400" : "text-emerald-700") : text}`}
                      >
                        Mill Operator
                      </Text>
                    </TouchableOpacity>
                  </View>
                </>
              )}

              <TouchableOpacity
                className="bg-emerald-600 w-full p-4 rounded-2xl items-center mt-2 shadow-lg"
                onPress={handleAuth}
              >
                <Text className="text-white text-lg font-extrabold tracking-wide">
                  {authMode === "login" ? "Login" : "Sign Up"}
                </Text>
              </TouchableOpacity>

              <View className="mt-6 flex-row justify-center">
                {authMode !== "login" && (
                  <TouchableOpacity
                    onPress={() => {
                      setAuthMode("login");
                      setPassword("");
                    }}
                    className="mx-3"
                  >
                    <Text
                      className={`text-base font-bold ${isDarkMode ? "text-stone-400" : "text-stone-500"}`}
                    >
                      Sign In Instead
                    </Text>
                  </TouchableOpacity>
                )}
                {authMode !== "signup" && (
                  <TouchableOpacity
                    onPress={() => {
                      setAuthMode("signup");
                      setPassword("");
                    }}
                    className="mx-3"
                  >
                    <Text
                      className={`text-base font-bold ${isDarkMode ? "text-stone-400" : "text-stone-500"}`}
                    >
                      Sign Up
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// --- Styles ---
const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center" },
  scrollContent: { flexGrow: 1, justifyContent: "center" },
  content: { alignItems: "center", padding: 24, width: "100%" },
});
