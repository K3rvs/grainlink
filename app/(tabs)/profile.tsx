import { useAppContext } from "@/context/AppContext";
import { Feather } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants from "expo-constants";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const AVATARS = [
  "https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=200",
  "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200",
  "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200",
];

type MembershipPlan = "Free" | "Standard" | "Premium";

interface ProfileUser {
  plan: MembershipPlan;
  renewsOn: string;
}

interface ProfileStats {
  myListCount: number;
  downloadsCount: number;
  watchHours: number;
}

const DUMMY_USER: ProfileUser = {
  plan: "Premium",
  renewsOn: "May 15, 2026",
};

const DUMMY_STATS: ProfileStats = {
  myListCount: 24,
  downloadsCount: 5,
  watchHours: 142,
};

export default function ProfileScreen() {
  const { isDarkMode, toggleTheme, logout } = useAppContext();
  const themeStyles = isDarkMode ? darkStyles : lightStyles;

  const [name, setName] = useState("Student Name");
  const [email, setEmail] = useState("student@example.com");
  const [avatarIndex, setAvatarIndex] = useState(0);
  const [wifiOnly, setWifiOnly] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [autoplayEnabled, setAutoplayEnabled] = useState(true);

  const [langModalVisible, setLangModalVisible] = useState(false);
  const [language, setLanguage] = useState("English");

  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editName, setEditName] = useState(name);
  const [editEmail, setEditEmail] = useState(email);

  useEffect(() => {
    AsyncStorage.getItem("settings_wifi").then((v) =>
      setWifiOnly(v === "true"),
    );
    AsyncStorage.getItem("settings_lang").then((v) => {
      if (v) setLanguage(v);
    });
  }, []);

  const toggleWifi = (val: boolean) => {
    setWifiOnly(val);
    AsyncStorage.setItem("settings_wifi", val.toString());
  };

  const changeLanguage = (lang: string) => {
    setLanguage(lang);
    AsyncStorage.setItem("settings_lang", lang);
    setLangModalVisible(false);
  };

  const openEditModal = () => {
    setEditName(name);
    setEditEmail(email);
    setEditModalVisible(true);
  };

  const saveProfile = () => {
    setName(editName);
    setEmail(editEmail);
    setEditModalVisible(false);
  };

  const handleLogout = () => {
    Alert.alert("Log Out", "Are you sure you want to log out?", [
      { text: "Cancel", style: "cancel" },
      { text: "Log Out", style: "destructive", onPress: logout },
    ]);
  };

  return (
    <SafeAreaView style={[styles.container, themeStyles.container]}>
      <ScrollView>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() =>
              setAvatarIndex((prev) => (prev + 1) % AVATARS.length)
            }
          >
            <Image
              source={{ uri: AVATARS[avatarIndex] }}
              style={styles.avatar}
            />
            <View style={styles.editAvatarBadge}>
              <Feather name="refresh-cw" size={14} color="#fff" />
            </View>
          </TouchableOpacity>
          <Text style={[styles.name, themeStyles.text]}>{name}</Text>
          <Text style={themeStyles.subtext}>{email}</Text>
        </View>

        {/* Membership Card */}
        <View style={[styles.membershipCard, themeStyles.card]}>
          <View>
            <Text style={themeStyles.subtext}>Current Plan</Text>
            <Text style={[styles.planName, themeStyles.text]}>
              {DUMMY_USER.plan}
            </Text>
          </View>
          <View style={{ alignItems: "flex-end" }}>
            <View style={styles.premiumBadge}>
              <Text style={styles.premiumBadgeText}>PRO</Text>
            </View>
            <Text style={[themeStyles.subtext, { marginTop: 4, fontSize: 12 }]}>
              Renews: {DUMMY_USER.renewsOn}
            </Text>
          </View>
        </View>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <View style={[styles.statBox, themeStyles.card]}>
            <Text style={[styles.statNumber, themeStyles.text]}>
              {DUMMY_STATS.myListCount}
            </Text>
            <Text style={[styles.statLabel, themeStyles.subtext]}>My List</Text>
          </View>
          <View style={[styles.statBox, themeStyles.card]}>
            <Text style={[styles.statNumber, themeStyles.text]}>
              {DUMMY_STATS.downloadsCount}
            </Text>
            <Text style={[styles.statLabel, themeStyles.subtext]}>Downloads</Text>
          </View>
          <View style={[styles.statBox, themeStyles.card]}>
            <Text style={[styles.statNumber, themeStyles.text]}>
              {DUMMY_STATS.watchHours}h
            </Text>
            <Text style={[styles.statLabel, themeStyles.subtext]}>Watched</Text>
          </View>
        </View>

        {/* Settings List */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, themeStyles.text]}>
            Account & Preferences
          </Text>

          <TouchableOpacity style={[styles.row, themeStyles.row]} onPress={openEditModal}>
            <View style={styles.rowLeft}>
              <Feather name="user" size={20} color={themeStyles.subtext.color} />
              <Text style={[themeStyles.text, styles.rowText]}>Edit Profile</Text>
            </View>
            <Feather name="chevron-right" size={20} color={themeStyles.subtext.color} />
          </TouchableOpacity>

          <View style={[styles.row, themeStyles.row]}>
            <View style={styles.rowLeft}>
              <Feather name="moon" size={20} color={themeStyles.subtext.color} />
              <Text style={[themeStyles.text, styles.rowText]}>Dark Mode</Text>
            </View>
            <Switch value={isDarkMode} onValueChange={toggleTheme} />
          </View>

          <View style={[styles.row, themeStyles.row]}>
            <View style={styles.rowLeft}>
              <Feather name="bell" size={20} color={themeStyles.subtext.color} />
              <Text style={[themeStyles.text, styles.rowText]}>Notifications</Text>
            </View>
            <Switch value={notificationsEnabled} onValueChange={setNotificationsEnabled} />
          </View>

          <View style={[styles.row, themeStyles.row]}>
            <View style={styles.rowLeft}>
              <Feather name="play-circle" size={20} color={themeStyles.subtext.color} />
              <Text style={[themeStyles.text, styles.rowText]}>Autoplay Trailers</Text>
            </View>
            <Switch value={autoplayEnabled} onValueChange={setAutoplayEnabled} />
          </View>

          <View style={[styles.row, themeStyles.row]}>
            <View style={styles.rowLeft}>
              <Feather name="wifi" size={20} color={themeStyles.subtext.color} />
              <Text style={[themeStyles.text, styles.rowText]}>Wi-Fi Only Downloads</Text>
            </View>
            <Switch value={wifiOnly} onValueChange={toggleWifi} />
          </View>

          <TouchableOpacity
            style={[styles.row, themeStyles.row]}
            onPress={() => setLangModalVisible(true)}
          >
            <View style={styles.rowLeft}>
              <Feather name="globe" size={20} color={themeStyles.subtext.color} />
              <Text style={[themeStyles.text, styles.rowText]}>Language</Text>
            </View>
            <View style={styles.rowRight}>
              <Text style={themeStyles.subtext}>{language} </Text>
              <Feather name="chevron-right" size={20} color="#999" />
            </View>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, themeStyles.text]}>About</Text>
          <TouchableOpacity
            style={[styles.row, themeStyles.row]}
            onPress={() => Alert.alert("Privacy Policy", "This is a dummy privacy policy for the lab.")}
          >
            <View style={styles.rowLeft}>
              <Feather name="shield" size={20} color={themeStyles.subtext.color} />
              <Text style={[themeStyles.text, styles.rowText]}>Privacy Policy</Text>
            </View>
            <Feather name="chevron-right" size={20} color={themeStyles.subtext.color} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.row, themeStyles.row]}
            onPress={() => Alert.alert("Help & Support", "This is dummy support content for the lab.")}
          >
            <View style={styles.rowLeft}>
              <Feather name="help-circle" size={20} color={themeStyles.subtext.color} />
              <Text style={[themeStyles.text, styles.rowText]}>Help & Support</Text>
            </View>
            <Feather name="chevron-right" size={20} color={themeStyles.subtext.color} />
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>

        <Text style={styles.versionText}>
          App Version {Constants.expoConfig?.version || "1.0.0"}
        </Text>
      </ScrollView>

      {/* Language Modal */}
      <Modal visible={langModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, themeStyles.modal]}>
            <Text style={[styles.modalTitle, themeStyles.text]}>
              Select Language
            </Text>
            {["English", "Spanish", "French", "Tagalog"].map((lang) => (
              <TouchableOpacity
                key={lang}
                style={styles.langOpt}
                onPress={() => changeLanguage(lang)}
              >
                <Text style={themeStyles.text}>{lang}</Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity
              style={styles.closeBtn}
              onPress={() => setLangModalVisible(false)}
            >
              <Text style={styles.closeBtnText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Edit Profile Modal */}
      <Modal visible={editModalVisible} transparent animationType="slide" onRequestClose={() => setEditModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, themeStyles.modal]}>
            <Text style={[styles.modalTitle, themeStyles.text]}>Edit Profile</Text>
            
            <Text style={[styles.inputLabel, themeStyles.text]}>Name</Text>
            <TextInput
              style={[styles.input, themeStyles.input]}
              value={editName}
              onChangeText={setEditName}
              placeholderTextColor={themeStyles.subtext.color}
            />
            
            <Text style={[styles.inputLabel, themeStyles.text]}>Email</Text>
            <TextInput
              style={[styles.input, themeStyles.input]}
              value={editEmail}
              onChangeText={setEditEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              placeholderTextColor={themeStyles.subtext.color}
            />

            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setEditModalVisible(false)}>
                <Text style={[styles.cancelBtnText, themeStyles.text]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={saveProfile}>
                <Text style={styles.saveBtnText}>Save Changes</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

// Styles
const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { alignItems: "center", padding: 24, paddingBottom: 16 },
  avatar: { width: 100, height: 100, borderRadius: 50 },
  editAvatarBadge: {
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: "#E50914",
    padding: 8,
    borderRadius: 20,
  },
  name: { fontSize: 24, fontWeight: "bold", marginTop: 16, marginBottom: 4 },
  membershipCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginHorizontal: 16,
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  planName: { fontSize: 20, fontWeight: "bold", marginTop: 4 },
  premiumBadge: { backgroundColor: "#E50914", paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 },
  premiumBadgeText: { color: "#fff", fontWeight: "bold", fontSize: 12 },
  statsRow: { flexDirection: "row", marginHorizontal: 16, gap: 12 },
  statBox: { flex: 1, padding: 16, borderRadius: 12, alignItems: "center" },
  statNumber: { fontSize: 22, fontWeight: "bold", marginBottom: 4 },
  statLabel: { fontSize: 12, fontWeight: "600" },
  section: { marginTop: 24, paddingBottom: 8 },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginHorizontal: 16,
    marginBottom: 8,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
  },
  rowLeft: { flexDirection: "row", alignItems: "center" },
  rowText: { marginLeft: 12, fontSize: 16 },
  rowRight: { flexDirection: "row", alignItems: "center" },
  logoutBtn: {
    margin: 24,
    padding: 16,
    backgroundColor: "rgba(229,9,20,0.1)",
    borderRadius: 8,
    alignItems: "center",
  },
  logoutText: { color: "#E50914", fontWeight: "bold", fontSize: 16 },
  versionText: { textAlign: "center", color: "#999", marginBottom: 32 },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    padding: 20,
  },
  modalContent: { borderRadius: 16, padding: 24 },
  modalTitle: { fontSize: 20, fontWeight: "bold", marginBottom: 16 },
  inputLabel: { fontSize: 14, fontWeight: "600", marginBottom: 8, marginTop: 12 },
  input: { borderWidth: 1, borderRadius: 8, padding: 12, fontSize: 16 },
  modalActions: { flexDirection: "row", justifyContent: "flex-end", marginTop: 24, gap: 12 },
  cancelBtn: { paddingVertical: 12, paddingHorizontal: 16, borderRadius: 8 },
  cancelBtnText: { fontSize: 16, fontWeight: "600" },
  saveBtn: { backgroundColor: "#E50914", paddingVertical: 12, paddingHorizontal: 16, borderRadius: 8 },
  saveBtnText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
  langOpt: {
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  closeBtn: { marginTop: 24, alignItems: "center" },
  closeBtnText: { color: "#E50914", fontWeight: "bold", fontSize: 16 },
});

const lightStyles = StyleSheet.create({
  container: { backgroundColor: "#fff" },
  text: { color: "#000" },
  subtext: { color: "#666" },
  row: { borderBottomColor: "#F3F4F6" },
  card: { backgroundColor: "#F9FAFB" },
  modal: { backgroundColor: "#fff" },
  input: { borderColor: "#ccc", color: "#000" },
});
const darkStyles = StyleSheet.create({
  container: { backgroundColor: "#000" },
  text: { color: "#fff" },
  subtext: { color: "#aaa" },
  row: { borderBottomColor: "#1F2937" },
  card: { backgroundColor: "#1A1A1A" },
  modal: { backgroundColor: "#1A1A1A" },
  input: { borderColor: "#333", color: "#fff" },
});
