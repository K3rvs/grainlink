import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useState } from "react";
import {
  Modal,
  Text,
  TouchableOpacity,
  useColorScheme,
  View,
} from "react-native";

export interface AlertButton {
  text: string;
  style?: "default" | "cancel" | "destructive";
  onPress?: () => void;
}

export interface Contact {
  id: string;
  name: string;
  role: string;
  phone: string;
}

export interface Transaction {
  id: string;
  farmer: string;
  quantity: number;
  paddyRice?: number;
  date: string;
  fee: number;
  riceType?: string;
  status?: "Completed" | "Pending";
  contactNumber?: string;
  staff?: string;
  millingType?: "Client" | "Personal";
  staffPosition?: string;
  serviceFeePerKg?: number;
  insertedBy?: string;
  insertedByRole?: string;
  riceHusk?: number;
  riceBran?: number;
}

export interface Expense {
  id: string;
  description: string;
  amount: number;
  date: string;
  category?: string;
}

export interface InventoryItem {
  id: string;
  type: string;
  quantity: number;
  unit: string;
  location: string;
}

export interface GrainFlow {
  id: string;
  flowType: "Buy from a client" | "Own Farm" | "Sell Inventory";
  source: string;
  contactNumber?: string;
  staff?: string;
  staffPosition?: string;
  productType?: string;
  quantity: number;
  cost: number;
  date: string;
  insertedBy?: string;
  insertedByRole?: string;
}

interface AppContextType {
  isAuthenticated: boolean;
  isAuthLoaded: boolean;
  login: () => void;
  logout: () => void;
  isDarkMode: boolean;
  toggleTheme: () => void;
  showAlert: (title: string, message: string, buttons?: AlertButton[]) => void;
  hideAlert: () => void;
  contacts: Contact[];
  addContact: (contact: Contact) => void;
  updateContact: (contact: Contact) => void;
  deleteContact: (id: string) => void;
  transactions: Transaction[];
  expenses: Expense[];
  addTransaction: (tx: Transaction) => void;
  addExpense: (exp: Expense) => void;
  deleteTransaction: (id: string) => void;
  deleteExpense: (id: string) => void;
  inventory: InventoryItem[];
  updateInventory: (
    type: string,
    amount: number,
    operation: "add" | "deduct",
  ) => void;
  grainFlows: GrainFlow[];
  addGrainFlow: (flow: GrainFlow) => void;
  deleteGrainFlow: (id: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const systemColorScheme = useColorScheme();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isAuthLoaded, setIsAuthLoaded] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(systemColorScheme === "dark");

  // Custom Alert State
  const [alertState, setAlertState] = useState({
    visible: false,
    title: "",
    message: "",
    buttons: [] as AlertButton[],
  });

  // Shared CRM Directory State
  const [contacts, setContacts] = useState<Contact[]>([]);

  // Shared Financial State
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  const [expenses, setExpenses] = useState<Expense[]>([]);

  // Shared Inventory State
  const [inventory, setInventory] = useState<InventoryItem[]>([
    {
      id: "INV-000001",
      type: "Paddy rice",
      quantity: 1500,
      unit: "kg",
      location: "Warehouse A",
    },
    {
      id: "INV-000002",
      type: "Standard milled rice",
      quantity: 500,
      unit: "kg",
      location: "Warehouse B",
    },
    {
      id: "INV-000003",
      type: "Premium milled rice",
      quantity: 800,
      unit: "kg",
      location: "Warehouse B",
    },
    {
      id: "INV-000004",
      type: "Broken milled rice",
      quantity: 150,
      unit: "kg",
      location: "Storage C",
    },
    {
      id: "INV-000005",
      type: "Rice bran",
      quantity: 300,
      unit: "kg",
      location: "Storage C",
    },
    {
      id: "INV-000006",
      type: "Rice husk",
      quantity: 1000,
      unit: "kg",
      location: "Storage D",
    },
  ]);

  // Shared Grain Flow State
  const [grainFlows, setGrainFlows] = useState<GrainFlow[]>([]);

  // Helper to globally add or deduct inventory
  const updateInventory = (
    type: string,
    amount: number,
    operation: "add" | "deduct",
  ) => {
    setInventory((prev) => {
      const existing = prev.find(
        (i) => i.type.toLowerCase() === type.toLowerCase(),
      );
      if (existing) {
        return prev.map((i) =>
          i.id === existing.id
            ? {
                ...i,
                quantity: Math.max(
                  0,
                  operation === "add"
                    ? i.quantity + amount
                    : i.quantity - amount,
                ),
              }
            : i,
        );
      } else if (operation === "add") {
        return [
          ...prev,
          {
            id: `INV-${Date.now().toString().slice(-6)}`,
            type,
            quantity: amount,
            unit: "kg",
            location: "Warehouse A",
          },
        ];
      }
      return prev;
    });
  };

  // Helper to log a Grain Flow entry
  const addGrainFlow = (flow: GrainFlow) =>
    setGrainFlows([flow, ...grainFlows]);
  const deleteGrainFlow = (id: string) => {
    const flow = grainFlows.find((f) => f.id === id);
    if (flow) {
      if (flow.flowType === "Sell Inventory") {
        updateInventory(flow.productType || "Paddy rice", flow.quantity, "add");
      } else {
        updateInventory(
          flow.productType || "Paddy rice",
          flow.quantity,
          "deduct",
        );
      }

      if (flow.flowType === "Buy from a client") {
        setExpenses((prev) => prev.filter((e) => e.id !== `${id}-exp`));
      }
    }
    setGrainFlows(grainFlows.filter((f) => f.id !== id));
  };

  // Load persistence on mount
  useEffect(() => {
    const loadState = async () => {
      try {
        const storedAuth = await AsyncStorage.getItem("auth");
        const storedTheme = await AsyncStorage.getItem("theme");
        const storedTransactions = await AsyncStorage.getItem("transactions");
        const storedExpenses = await AsyncStorage.getItem("expenses");
        const storedInventory = await AsyncStorage.getItem("inventory");
        const storedContacts = await AsyncStorage.getItem("contacts");
        const storedGrainFlows = await AsyncStorage.getItem("grainFlows");

        if (storedAuth === "true") setIsAuthenticated(true);
        if (storedTheme) setIsDarkMode(storedTheme === "dark");

        if (storedTransactions) setTransactions(JSON.parse(storedTransactions));
        if (storedExpenses) setExpenses(JSON.parse(storedExpenses));
        if (storedInventory) setInventory(JSON.parse(storedInventory));
        if (storedContacts) setContacts(JSON.parse(storedContacts));
        if (storedGrainFlows) setGrainFlows(JSON.parse(storedGrainFlows));
      } catch (e) {
        console.error("Failed to load state", e);
      } finally {
        setIsAuthLoaded(true);
      }
    };
    loadState();
  }, []);

  // --- Persist State Changes to Local Storage ---
  useEffect(() => {
    if (isAuthLoaded) {
      AsyncStorage.setItem("transactions", JSON.stringify(transactions));
    }
  }, [transactions, isAuthLoaded]);

  useEffect(() => {
    if (isAuthLoaded) {
      AsyncStorage.setItem("expenses", JSON.stringify(expenses));
    }
  }, [expenses, isAuthLoaded]);

  useEffect(() => {
    if (isAuthLoaded) {
      AsyncStorage.setItem("inventory", JSON.stringify(inventory));
    }
  }, [inventory, isAuthLoaded]);

  useEffect(() => {
    if (isAuthLoaded) {
      AsyncStorage.setItem("contacts", JSON.stringify(contacts));
    }
  }, [contacts, isAuthLoaded]);

  useEffect(() => {
    if (isAuthLoaded) {
      AsyncStorage.setItem("grainFlows", JSON.stringify(grainFlows));
    }
  }, [grainFlows, isAuthLoaded]);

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

  const showAlert = (
    title: string,
    message: string,
    buttons?: AlertButton[],
  ) => {
    setAlertState({
      visible: true,
      title,
      message,
      buttons: buttons || [{ text: "OK" }],
    });
  };

  const hideAlert = () => {
    setAlertState((prev) => ({ ...prev, visible: false }));
  };

  const addContact = (contact: Contact) => setContacts([...contacts, contact]);
  const updateContact = (updated: Contact) =>
    setContacts(contacts.map((c) => (c.id === updated.id ? updated : c)));
  const deleteContact = (id: string) =>
    setContacts(contacts.filter((c) => c.id !== id));
  const addTransaction = (tx: Transaction) =>
    setTransactions([tx, ...transactions]);
  const addExpense = (exp: Expense) => setExpenses([exp, ...expenses]);
  const deleteTransaction = (id: string) => {
    const tx = transactions.find((t) => t.id === id);
    if (tx) {
      if (tx.millingType === "Personal") {
        const paddyAmount = tx.paddyRice || tx.quantity / 0.7; // Revert to original paddy amount
        updateInventory("Paddy rice", paddyAmount, "add");
        updateInventory(
          tx.riceType || "Premium milled rice",
          tx.quantity,
          "deduct",
        );
        if (tx.riceHusk) updateInventory("Rice husk", tx.riceHusk, "deduct");
        if (tx.riceBran) updateInventory("Rice bran", tx.riceBran, "deduct");
      }
    }
    setTransactions(transactions.filter((t) => t.id !== id));
  };
  const deleteExpense = (id: string) =>
    setExpenses(expenses.filter((e) => e.id !== id));

  return (
    <AppContext.Provider
      value={{
        isAuthenticated,
        isAuthLoaded,
        login,
        logout,
        isDarkMode,
        toggleTheme,
        showAlert,
        hideAlert,
        contacts,
        addContact,
        updateContact,
        deleteContact,
        transactions,
        expenses,
        addTransaction,
        addExpense,
        deleteTransaction,
        deleteExpense,
        inventory,
        updateInventory,
        grainFlows,
        addGrainFlow,
        deleteGrainFlow,
      }}
    >
      {children}

      {/* Global Custom Alert Modal */}
      <Modal transparent visible={alertState.visible} animationType="fade">
        <View
          style={{
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
            backgroundColor: "rgba(0,0,0,0.7)",
            padding: 16,
          }}
        >
          <View
            className={`w-full max-w-sm p-6 rounded-2xl shadow-lg border ${isDarkMode ? "bg-stone-800 border-stone-700" : "bg-white border-stone-200"}`}
          >
            <Text
              className={`text-xl font-bold mb-2 ${isDarkMode ? "text-stone-100" : "text-stone-800"}`}
            >
              {alertState.title}
            </Text>
            <Text
              className={`text-base mb-6 ${isDarkMode ? "text-stone-300" : "text-stone-600"}`}
            >
              {alertState.message}
            </Text>
            <View className="flex-row justify-end mt-2">
              {alertState.buttons.map((btn, idx) => (
                <TouchableOpacity
                  key={idx}
                  onPress={() => {
                    hideAlert();
                    if (btn.onPress) btn.onPress();
                  }}
                  className={`px-4 py-2 rounded-lg ml-3 ${btn.style === "destructive" ? "bg-red-500" : btn.style === "cancel" ? (isDarkMode ? "bg-stone-700" : "bg-stone-200") : "bg-emerald-600"}`}
                >
                  <Text
                    className={`font-bold ${btn.style === "cancel" && !isDarkMode ? "text-stone-800" : "text-white"}`}
                  >
                    {btn.text}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      </Modal>
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context)
    throw new Error("useAppContext must be used within AppProvider");
  return context;
};
