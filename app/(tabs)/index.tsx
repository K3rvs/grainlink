import { useAppContext } from "@/context/AppContext";
import MOVIES_DATA from "@/data/my-list-dummy.json";
import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type SortOption = "year" | "rating" | "title";

const GENRES = ["Action", "Sci-Fi", "Drama", "Crime", "Thriller"];

export default function HomeScreen() {
  const { isDarkMode, myList, addToMyList, removeFromMyList } = useAppContext();
  const themeStyles = isDarkMode ? darkStyles : lightStyles;

  const [movies, setMovies] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>("rating");
  const [isLoading, setIsLoading] = useState(true);
  const [featuredMovie, setFeaturedMovie] = useState<any>(null);

  // Animation value for list load
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    loadMovies();
  }, []);

  const loadMovies = () => {
    setIsLoading(true);
    setTimeout(() => {
      const initialSorted = [...MOVIES_DATA.movies].sort(
        (a, b) => b.rating - a.rating,
      );
      setMovies(initialSorted);
      setFeaturedMovie(initialSorted[0]);
      setIsLoading(false);
      animateList();
    }, 1000);
  };

  const animateList = () => {
    fadeAnim.setValue(0);
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();
  };

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      handleSort(sortBy);
      animateList();
      setRefreshing(false);
    }, 1500);
  };

  const handleSort = (type: SortOption) => {
    setSortBy(type);
    const sorted = [...movies].sort((a, b) => {
      if (type === "year") return b.year - a.year;
      if (type === "rating") return b.rating - a.rating;
      return a.title.localeCompare(b.title);
    });
    setMovies(sorted);
  };

  const toggleFavorite = (movie: any) => {
    const isFav = myList.some((m) => m.id === movie.id);
    if (isFav) removeFromMyList(movie.id);
    else addToMyList(movie);
  };

  if (isLoading) {
    return (
      <SafeAreaView style={[styles.container, themeStyles.container]}>
        <View style={styles.loadingContainer}>
          <Text style={[styles.loadingText, themeStyles.text]}>
            Loading movies...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, themeStyles.container]}>
      <ScrollView
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={isDarkMode ? "#fff" : "#000"}
          />
        }
      >
        <View style={styles.header}>
          <View style={styles.headerTopRow}>
            <Text style={[styles.headerTitle, themeStyles.text]}>
              StreamFlix
            </Text>
            <View style={styles.headerIcons}>
              <Feather name="bell" size={24} color={themeStyles.text.color} />
              <Feather
                name="cast"
                size={24}
                color={themeStyles.text.color}
                style={styles.iconSpacing}
              />
            </View>
          </View>
          <View style={styles.sortRow}>
            {(["rating", "year", "title"] as SortOption[]).map((type) => (
              <TouchableOpacity
                key={type}
                onPress={() => handleSort(type)}
                style={[
                  styles.sortBadge,
                  sortBy === type && styles.activeBadge,
                ]}
              >
                <Text
                  style={
                    sortBy === type
                      ? styles.activeBadgeText
                      : themeStyles.subtext
                  }
                >
                  Sort: {type.charAt(0).toUpperCase() + type.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Featured Movie Section */}
        {featuredMovie && (
          <TouchableOpacity
            style={styles.featuredSection}
            onPress={() =>
              router.push({
                pathname: "/[id]" as any,
                params: { id: featuredMovie.id },
              })
            }
          >
            <Image
              source={{ uri: featuredMovie.thumbnail }}
              style={styles.featuredImage}
              resizeMode="cover"
            />
            <View style={styles.featuredOverlay}>
              <Text style={styles.featuredTitle}>{featuredMovie.title}</Text>
              <View style={styles.featuredInfo}>
                <Text style={styles.featuredYear}>{featuredMovie.year}</Text>
                <Text style={styles.featuredRating}>
                  ⭐ {featuredMovie.rating}
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        )}

        {/* Movies List Section */}
        <View style={styles.moviesSection}>
          <Text style={[styles.sectionTitle, themeStyles.text]}>
            All Movies
          </Text>
          <Animated.View style={{ opacity: fadeAnim }}>
            {movies.map((movie) => {
              const isFav = myList.some((m) => m.id === movie.id);
              const mockGenre = GENRES[movie.title.length % GENRES.length];

              return (
                <TouchableOpacity
                  key={movie.id}
                  style={[styles.movieCard, themeStyles.card]}
                  onPress={() =>
                    router.push({
                      pathname: "/[id]" as any,
                      params: { id: movie.id },
                    })
                  }
                >
                  <Image
                    source={{ uri: movie.thumbnail }}
                    style={styles.movieImage}
                  />
                  <View style={styles.movieInfo}>
                    <Text style={[styles.movieTitle, themeStyles.text]}>
                      {movie.title}
                    </Text>
                    <View style={styles.movieDetails}>
                      <Text style={themeStyles.subtext}>{movie.year}</Text>
                      <Text
                        style={[
                          styles.movieGenre,
                          themeStyles.chipBg,
                          themeStyles.text,
                        ]}
                      >
                        {mockGenre}
                      </Text>
                      <Text style={styles.movieRating}>⭐ {movie.rating}</Text>
                    </View>
                  </View>
                  <TouchableOpacity
                    onPress={() => toggleFavorite(movie)}
                    style={styles.favButton}
                  >
                    <Feather
                      name="heart"
                      size={24}
                      color={isFav ? "#E50914" : isDarkMode ? "#fff" : "#000"}
                      fill={isFav ? "#E50914" : "transparent"}
                    />
                  </TouchableOpacity>
                </TouchableOpacity>
              );
            })}
          </Animated.View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// Styles
const styles = StyleSheet.create({
  container: { flex: 1 },
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  loadingText: { fontSize: 18, fontWeight: "600" },
  header: { padding: 16 },
  headerTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  headerTitle: { fontSize: 28, fontWeight: "bold" },
  headerIcons: { flexDirection: "row", alignItems: "center" },
  iconSpacing: { marginLeft: 16 },
  sortRow: { flexDirection: "row", gap: 8 },
  sortBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: "#eee",
  },
  activeBadge: { backgroundColor: "#E50914" },
  activeBadgeText: { color: "#fff", fontWeight: "bold" },
  featuredSection: {
    width: "100%",
    height: 300,
    marginBottom: 24,
    position: "relative",
  },
  featuredImage: { width: "100%", height: "100%" },
  featuredOverlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    padding: 16,
  },
  featuredTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#FFFFFF",
    marginBottom: 8,
  },
  featuredInfo: { flexDirection: "row", alignItems: "center", gap: 16 },
  featuredYear: { fontSize: 14, color: "#CCCCCC" },
  featuredRating: { fontSize: 14, color: "#FFD700", fontWeight: "600" },
  moviesSection: { paddingHorizontal: 16, paddingBottom: 24 },
  sectionTitle: { fontSize: 20, fontWeight: "bold", marginBottom: 16 },
  movieCard: {
    flexDirection: "row",
    borderRadius: 12,
    marginBottom: 16,
    overflow: "hidden",
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  movieImage: { width: 100, height: 150 },
  movieInfo: { flex: 1, padding: 16, justifyContent: "center" },
  movieTitle: { fontSize: 18, fontWeight: "bold", marginBottom: 8 },
  movieDetails: { flexDirection: "row", alignItems: "center", gap: 12 },
  movieGenre: {
    fontSize: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    overflow: "hidden",
  },
  movieRating: { fontSize: 14, color: "#FFD700", fontWeight: "600" },
  favButton: { padding: 16, justifyContent: "center" },
});

const lightStyles = StyleSheet.create({
  container: { backgroundColor: "#fff" },
  card: { backgroundColor: "#F9FAFB" },
  text: { color: "#000" },
  subtext: { color: "#666" },
  chipBg: { backgroundColor: "#E0E0E0" },
});
const darkStyles = StyleSheet.create({
  container: { backgroundColor: "#000" },
  card: { backgroundColor: "#1A1A1A" },
  text: { color: "#fff" },
  subtext: { color: "#aaa" },
  chipBg: { backgroundColor: "#333333" },
});
