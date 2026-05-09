import { useAppContext } from "@/context/AppContext";
import { Feather } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Dimensions,
    Image,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";

const { width } = Dimensions.get("window");
const CARD_WIDTH = (width - 48) / 2;

export default function MyListScreen() {
  const { myList, removeFromMyList, isDarkMode } = useAppContext();
  const themeStyles = isDarkMode ? darkStyles : lightStyles;

  const [selectedMovie, setSelectedMovie] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Simulate a loading delay as requested in the lab
  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  const embedUri = selectedMovie?.youtubeTrailerId
    ? `https://www.youtube.com/embed/${selectedMovie.youtubeTrailerId}?autoplay=1&playsinline=1&rel=0&modestbranding=1`
    : null;

  // Render Loading State
  if (isLoading) {
    return (
      <SafeAreaView style={[styles.container, themeStyles.container]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#E50914" />
          <Text style={[styles.loadingText, themeStyles.text]}>Loading your list...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, themeStyles.container]}>
      <View style={styles.header}>
        <Text style={[styles.headerTitle, themeStyles.text]}>My List</Text>
        <Text style={themeStyles.subtext}>
          {myList.length} items saved locally
        </Text>
      </View>

      {myList.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Feather
            name="bookmark"
            size={48}
            color={themeStyles.subtext.color}
          />
          <Text style={[styles.emptyText, themeStyles.subtext]}>
            No movies saved yet.
          </Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.grid}>
          {myList.map((movie) => (
            <View key={movie.id} style={styles.cardContainer}>
              <View style={styles.imageWrapper}>
                <Image
                  source={{ uri: movie.thumbnail }}
                  style={styles.thumbnail}
                />
                <View style={styles.ratingBadge}>
                  <Text style={styles.ratingText}>⭐ {movie.rating}</Text>
                </View>
                <TouchableOpacity
                  style={styles.removeBtn}
                  onPress={() => removeFromMyList(movie.id)}
                >
                  <Feather name="trash-2" size={16} color="#fff" />
                </TouchableOpacity>
              </View>
              
              <Text
                style={[styles.movieTitle, themeStyles.text]}
                numberOfLines={1}
              >
                {movie.title}
              </Text>
              <Text style={[styles.movieSub, themeStyles.subtext]}>
                {movie.year} • {movie.duration}
              </Text>
              <TouchableOpacity
                style={styles.playBtn}
                onPress={() => setSelectedMovie(movie)}
              >
                <Feather name="play" size={14} color="#fff" />
                <Text style={styles.playText}>Play</Text>
              </TouchableOpacity>
            </View>
          ))}
        </ScrollView>
      )}

      {/* Trailer Modal with Error Boundary logic */}
      <Modal
        visible={!!selectedMovie}
        animationType="slide"
        presentationStyle="fullScreen"
      >
        <SafeAreaView style={styles.modalSafe}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{selectedMovie?.title}</Text>
            <TouchableOpacity onPress={() => setSelectedMovie(null)}>
              <Feather name="x" size={28} color="#fff" />
            </TouchableOpacity>
          </View>
          {embedUri ? (
            <WebView
              source={{ uri: embedUri }}
              style={styles.webview}
              allowsFullscreenVideo
              allowsInlineMediaPlayback
              mediaPlaybackRequiresUserAction={false}
              javaScriptEnabled
              domStorageEnabled
            />
          ) : (
            <View style={styles.errorContainer}>
              <Feather name="video-off" size={48} color="#fff" />
              <Text style={styles.errorText}>
                Trailer not available for this title.
              </Text>
            </View>
          )}
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

// Styles
const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { padding: 16 },
  headerTitle: { fontSize: 28, fontWeight: "bold" },
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  loadingText: { marginTop: 16, fontSize: 16, fontWeight: "600" },
  emptyContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  emptyText: { marginTop: 16, fontSize: 16 },
  grid: { flexDirection: "row", flexWrap: "wrap", padding: 16, gap: 16 },
  cardContainer: { width: CARD_WIDTH, marginBottom: 16 },
  imageWrapper: { position: "relative", width: "100%", aspectRatio: 2 / 3, marginBottom: 8 },
  thumbnail: { width: "100%", height: "100%", borderRadius: 8 },
  ratingBadge: {
    position: "absolute",
    top: 8,
    left: 8,
    backgroundColor: "rgba(0,0,0,0.7)",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  ratingText: { color: "#FFD700", fontSize: 12, fontWeight: "bold" },
  removeBtn: {
    position: "absolute",
    top: 8,
    right: 8,
    backgroundColor: "rgba(229,9,20,0.8)",
    padding: 6,
    borderRadius: 20,
  },
  movieTitle: { fontWeight: "bold", marginBottom: 6 },
  movieSub: { fontSize: 12, marginBottom: 8 },
  playBtn: {
    flexDirection: "row",
    backgroundColor: "#333",
    padding: 8,
    borderRadius: 6,
    justifyContent: "center",
    alignItems: "center",
  },
  playText: { color: "#fff", marginLeft: 4, fontWeight: "600", fontSize: 12 },
  modalSafe: { flex: 1, backgroundColor: "#000" },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 16,
  },
  modalTitle: { color: "#fff", fontSize: 20, fontWeight: "bold" },
  webview: { flex: 1, backgroundColor: "#000" },
  errorContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  errorText: { color: "#fff", marginTop: 16, fontSize: 18 },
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
