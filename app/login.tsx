import { useAppContext } from "@/context/AppContext";
import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function LoginScreen() {
  const { login, isDarkMode } = useAppContext();
  const themeStyles = isDarkMode ? darkStyles : lightStyles;

  return (
    <SafeAreaView style={[styles.container, themeStyles.container]}>
      <View style={styles.content}>
        <Feather name="video" size={64} color="#E50914" />
        <Text style={[styles.title, themeStyles.text]}>StreamFlix</Text>
        <Text style={[styles.subtitle, themeStyles.subtext]}>
          Watch anywhere. Cancel anytime.
        </Text>

        <TouchableOpacity style={styles.button} onPress={login}>
          <Text style={styles.buttonText}>Sign In / Get Started</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center" },
  content: { alignItems: "center", padding: 24, width: "100%" },
  title: { fontSize: 36, fontWeight: "bold", marginTop: 16 },
  subtitle: { fontSize: 16, marginTop: 8, marginBottom: 48 },
  button: {
    backgroundColor: "#E50914",
    width: "100%",
    padding: 16,
    borderRadius: 8,
    alignItems: "center",
  },
  buttonText: { color: "#fff", fontSize: 18, fontWeight: "bold" },
});

const lightStyles = StyleSheet.create({
  container: { backgroundColor: "#fff" },
  text: { color: "#000" },
  subtext: { color: "#666" },
});
const darkStyles = StyleSheet.create({
  container: { backgroundColor: "#000" },
  text: { color: "#fff" },
  subtext: { color: "#aaa" },
});
