import { useAppContext } from "@/context/AppContext";
import MOVIES_DATA from "@/data/my-list-dummy.json";
import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const GENRES = ["Action", "Sci-Fi", "Drama", "Crime", "Thriller"];
const QUICK_SEARCHES = ["Batman", "Sci-Fi", "1994", "Nolan"];

export default function SearchScreen() {
  const { isDarkMode } = useAppContext();
  const themeStyles = isDarkMode ? darkStyles : lightStyles;

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);

  const filteredMovies = useMemo(() => {
    return MOVIES_DATA.movies.filter((movie) => {
      const matchesSearch = movie.title
        .toLowerCase()
        .includes(searchQuery.toLowerCase());
      // For dummy data, if genre isn't in JSON, we mock it based on title or random
      const mockGenre = GENRES[movie.title.length % GENRES.length];
      const matchesGenre =
        selectedGenres.length === 0 || selectedGenres.includes(mockGenre);
      return matchesSearch && matchesGenre;
    });
  }, [searchQuery, selectedGenres]);

  const toggleGenre = (genre: string) => {
    setSelectedGenres((prev) =>
      prev.includes(genre) ? prev.filter((g) => g !== genre) : [...prev, genre],
    );
  };

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedGenres([]);
  };

  return (
    <SafeAreaView style={[styles.container, themeStyles.container]}>
      <View style={styles.header}>
        <View style={styles.searchHeaderRow}>
          <Text style={[styles.headerTitle, themeStyles.text]}>Search</Text>
          {(searchQuery || selectedGenres.length > 0) && (
            <TouchableOpacity onPress={clearFilters}>
              <Text style={styles.clearText}>See All / Clear</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={[styles.searchInputContainer, themeStyles.searchBox]}>
          <Feather
            name="search"
            size={20}
            color={isDarkMode ? "#aaa" : "#666"}
          />
          <TextInput
            style={[styles.searchInput, themeStyles.text]}
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search movies..."
            placeholderTextColor={isDarkMode ? "#888" : "#999"}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery("")}>
              <Feather name="x-circle" size={18} color="#999" />
            </TouchableOpacity>
          )}
        </View>

        <Text style={[styles.sectionTitle, themeStyles.text]}>
          Quick Searches
        </Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.quickSearchScroll}
        >
          {QUICK_SEARCHES.map((term) => (
            <TouchableOpacity
              key={term}
              style={[styles.quickChip, themeStyles.chipBg]}
              onPress={() => setSearchQuery(term)}
            >
              <Text style={themeStyles.text}>{term}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <Text style={[styles.sectionTitle, themeStyles.text]}>
          Browse by Genre
        </Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.genreScroll}
        >
          {GENRES.map((genre) => {
            const isActive = selectedGenres.includes(genre);
            return (
              <TouchableOpacity
                key={genre}
                style={[
                  styles.genreChip,
                  isActive ? styles.activeChip : themeStyles.chipBg,
                ]}
                onPress={() => toggleGenre(genre)}
              >
                <Text
                  style={isActive ? styles.activeChipText : themeStyles.text}
                >
                  {genre}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
        <Text style={[styles.resultCount, themeStyles.subtext]}>
          {filteredMovies.length} results found
        </Text>
      </View>

      <ScrollView style={styles.resultsContainer}>
        {filteredMovies.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Feather
              name="search"
              size={48}
              color={themeStyles.subtext.color}
            />
            <Text style={[styles.emptyText, themeStyles.subtext]}>
              No movies found. Try another search.
            </Text>
          </View>
        ) : (
          filteredMovies.map((movie) => (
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
                <Text style={themeStyles.subtext}>{movie.year}</Text>
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { padding: 16 },
  searchHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  headerTitle: { fontSize: 28, fontWeight: "bold" },
  clearText: { color: "#E50914", fontSize: 14, fontWeight: "600" },
  searchInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    marginBottom: 16,
  },
  searchInput: { flex: 1, marginLeft: 8, fontSize: 16 },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 12,
    marginTop: 4,
  },
  quickSearchScroll: { marginBottom: 16, maxHeight: 40 },
  quickChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
  },
  genreScroll: { marginBottom: 16 },
  genreChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
  },
  activeChip: { backgroundColor: "#E50914" },
  activeChipText: { color: "#fff", fontWeight: "bold" },
  resultCount: { fontSize: 14, marginBottom: 8 },
  resultsContainer: { paddingHorizontal: 16 },
  movieCard: {
    flexDirection: "row",
    borderRadius: 12,
    marginBottom: 16,
    overflow: "hidden",
  },
  movieImage: { width: 100, height: 150 },
  movieInfo: { flex: 1, padding: 16, justifyContent: "center" },
  movieTitle: { fontSize: 18, fontWeight: "bold", marginBottom: 8 },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 48,
  },
  emptyText: { marginTop: 16, fontSize: 16, textAlign: "center" },
});

const lightStyles = StyleSheet.create({
  container: { backgroundColor: "#fff" },
  text: { color: "#000" },
  subtext: { color: "#666" },
  searchBox: { backgroundColor: "#F3F4F6" },
  chipBg: { backgroundColor: "#fff" },
  card: { backgroundColor: "#F9FAFB" },
});
const darkStyles = StyleSheet.create({
  container: { backgroundColor: "#000" },
  text: { color: "#fff" },
  subtext: { color: "#aaa" },
  searchBox: { backgroundColor: "#1F2937" },
  chipBg: { backgroundColor: "#1A1A1A" },
  card: { backgroundColor: "#1A1A1A" },
});
