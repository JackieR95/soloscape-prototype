import '@/global.css';
import { Stack } from "expo-router";
import { GameProvider } from "../game/GameContext";
import GameHeader from "../components/GameHeader";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <GameProvider>
        <StatusBar style="light" />
        <GameHeader />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: '#020617' }, // slate-950
          }}
        />
      </GameProvider>
    </SafeAreaProvider>
  );
}

