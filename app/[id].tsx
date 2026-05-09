import { useAppContext } from "@/context/AppContext";
import MOVIES_DATA from "@/data/my-list-dummy.json";
import { Feather } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React from "react";
import {
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

export default function MovieDetailScreen() {
  const { id } = useLocalSearchParams();
  const { isDarkMode, myList, addToMyList, removeFromMyList } = useAppContext();
  const themeStyles = isDarkMode ? darkStyles : lightStyles;

  const movie = MOVIES_DATA.movies.find((m) => m.id === id);
  const isFav = myList.some((m) => m.id === id);

  if (!movie) {
    return (
      <View style={[styles.center, themeStyles.container]}>
        <Text style={themeStyles.text}>Movie not found.</Text>
        <TouchableOpacity
          onPress={() => router.back()}
          style={{ marginTop: 20 }}
        >
          <Text style={{ color: "#E50914" }}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const toggleFav = () =>
    isFav ? removeFromMyList(movie.id) : addToMyList(movie);

  return (
    <View style={[styles.container, themeStyles.container]}>
      <ScrollView>
        <View style={styles.imageContainer}>
          <Image source={{ uri: movie.thumbnail }} style={styles.heroImage} />
          <View style={styles.overlay} />
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => router.back()}
          >
            <Feather name="chevron-down" size={32} color="#fff" />
          </TouchableOpacity>
        </View>

        <View style={styles.content}>
          <Text style={[styles.title, themeStyles.text]}>{movie.title}</Text>
          <View style={styles.metaRow}>
            <Text style={styles.matchText}>98% Match</Text>
            <Text style={themeStyles.subtext}>{movie.year}</Text>
            <Text style={themeStyles.subtext}>{movie.duration}</Text>
            <View style={styles.ratingBadge}>
              <Text style={styles.ratingText}>⭐ {movie.rating}</Text>
            </View>
          </View>

          <TouchableOpacity style={styles.playBtn}>
            <Feather name="play" size={24} color="#000" />
            <Text style={styles.playBtnText}>Play</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.downloadBtn, themeStyles.btnBg]}
            onPress={toggleFav}
          >
            <Feather
              name={isFav ? "check" : "plus"}
              size={24}
              color={themeStyles.text.color}
            />
            <Text style={[styles.downloadBtnText, themeStyles.text]}>
              {isFav ? "Added to My List" : "Add to My List"}
            </Text>
          </TouchableOpacity>

          <Text style={[styles.description, themeStyles.text]}>
            Experience the brilliant storytelling and breathtaking visuals of{" "}
            {movie.title}. This critically acclaimed masterpiece explores
            complex themes that will keep you on the edge of your seat.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

// Styles
const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  container: { flex: 1 },
  imageContainer: { position: "relative", width: "100%", height: 400 },
  heroImage: { width: "100%", height: "100%", resizeMode: "cover" },
  overlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 100,
    backgroundColor: "transparent",
  }, // Use a gradient library here if preferred
  backBtn: {
    position: "absolute",
    top: 50,
    right: 20,
    backgroundColor: "rgba(0,0,0,0.5)",
    borderRadius: 20,
    padding: 4,
  },
  content: { padding: 16 },
  title: { fontSize: 32, fontWeight: "bold", marginBottom: 8 },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 24,
  },
  matchText: { color: "#4ADE80", fontWeight: "bold" },
  ratingBadge: {
    backgroundColor: "#333",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  ratingText: { color: "#FFD700", fontSize: 12 },
  playBtn: {
    backgroundColor: "#fff",
    flexDirection: "row",
    justifyContent: "center",
    padding: 12,
    borderRadius: 4,
    marginBottom: 12,
  },
  playBtnText: {
    color: "#000",
    fontWeight: "bold",
    fontSize: 16,
    marginLeft: 8,
  },
  downloadBtn: {
    flexDirection: "row",
    justifyContent: "center",
    padding: 12,
    borderRadius: 4,
    marginBottom: 24,
  },
  downloadBtnText: { fontWeight: "bold", fontSize: 16, marginLeft: 8 },
  description: { fontSize: 16, lineHeight: 24, opacity: 0.8 },
});

const lightStyles = StyleSheet.create({
  container: { backgroundColor: "#fff" },
  text: { color: "#000" },
  subtext: { color: "#666" },
  btnBg: { backgroundColor: "#eee" },
});
const darkStyles = StyleSheet.create({
  container: { backgroundColor: "#000" },
  text: { color: "#fff" },
  subtext: { color: "#aaa" },
  btnBg: { backgroundColor: "#333" },
});
