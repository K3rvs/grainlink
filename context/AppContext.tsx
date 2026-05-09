import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useState } from "react";
import { useColorScheme } from "react-native";

interface AppContextType {
  isAuthenticated: boolean;
  login: () => void;
  logout: () => void;
  isDarkMode: boolean;
  toggleTheme: () => void;
  myList: any[];
  addToMyList: (movie: any) => void;
  removeFromMyList: (id: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const systemColorScheme = useColorScheme();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(systemColorScheme === "dark");
  const [myList, setMyList] = useState<any[]>([]);

  // Load persistence on mount
  useEffect(() => {
    const loadState = async () => {
      try {
        const storedAuth = await AsyncStorage.getItem("auth");
        const storedTheme = await AsyncStorage.getItem("theme");
        const storedList = await AsyncStorage.getItem("myList");

        if (storedAuth === "true") setIsAuthenticated(true);
        if (storedTheme) setIsDarkMode(storedTheme === "dark");
        if (storedList) setMyList(JSON.parse(storedList));
      } catch (e) {
        console.error("Failed to load state", e);
      }
    };
    loadState();
  }, []);

  const login = () => {
    setIsAuthenticated(true);
    AsyncStorage.setItem("auth", "true");
  };
  const logout = () => {
    setIsAuthenticated(false);
    AsyncStorage.setItem("auth", "false");
  };

  const toggleTheme = () => {
    const newTheme = !isDarkMode;
    setIsDarkMode(newTheme);
    AsyncStorage.setItem("theme", newTheme ? "dark" : "light");
  };

  const addToMyList = (movie: any) => {
    const updated = [...myList, movie];
    setMyList(updated);
    AsyncStorage.setItem("myList", JSON.stringify(updated));
  };

  const removeFromMyList = (id: string) => {
    const updated = myList.filter((m) => m.id !== id);
    setMyList(updated);
    AsyncStorage.setItem("myList", JSON.stringify(updated));
  };

  return (
    <AppContext.Provider
      value={{
        isAuthenticated,
        login,
        logout,
        isDarkMode,
        toggleTheme,
        myList,
        addToMyList,
        removeFromMyList,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context)
    throw new Error("useAppContext must be used within AppProvider");
  return context;
};
