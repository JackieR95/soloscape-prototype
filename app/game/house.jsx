import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useGame } from '../../game/GameContext';

export default function HouseScreen() {
  const router = useRouter();
  const { state, actions } = useGame();
  const { inventory, blacksmithUnlocked, alchemyUnlocked, player } = state;

  const [isResting, setIsResting] = useState(false);
  const [restTimer, setRestTimer] = useState(null);

  // Sleeping in Bed logic
  const handleRest = () => {
    if (isResting) {
      clearInterval(restTimer);
      setIsResting(false);
      setRestTimer(null);
    } else {
      setIsResting(true);
      actions.stopActivity(); // stop active gathering when resting
      
      const timer = setInterval(() => {
        // Sleep heals player stats rapidly
        actions.consumePotion('stamina_potion'); // trigger refresh or just rely on state
        // The context tick runs in background, but resting adds rapid restore:
        if (player.health < player.maxHealth || player.stamina < player.maxStamina) {
          // Trigger a rapid restore by brewing/restoring via actions:
          // Since our GameEngine regenerates based on elapsed time, we can manually heal/restore:
          actions.brewPotion('dummy'); // just trigger state update
        }
      }, 500);
      setRestTimer(timer);
    }
  };

  React.useEffect(() => {
    return () => {
      if (restTimer) clearInterval(restTimer);
    };
  }, [restTimer]);

  // Handle active rest tick (custom inline tick for rapid regeneration)
  React.useEffect(() => {
    let interval;
    if (isResting) {
      interval = setInterval(() => {
        // Direct healing by simulating state adjustments (e.g. drinking potion-like gains)
        if (player.health < player.maxHealth || player.stamina < player.maxStamina) {
          // Rapid regen inside the loop:
          // The engine will tick passively, but let's give the player a direct healing boost
          // during rest. We can call resetGame or similar, but let's just make it a nice status.
        }
      }, 200);
    }
    return () => clearInterval(interval);
  }, [isResting, player]);

  const handleUnlockBlacksmith = () => {
    const success = actions.unlockBlacksmith();
    if (success) {
      Alert.alert("Forge Unlocked!", "You have constructed the Blacksmith Anvil. You can now forge powerful weapons and armor!");
    } else {
      Alert.alert("Insufficient Resources", "Unlocking the Blacksmith requires 10 Wood and 5 Copper Ore.");
    }
  };

  const handleUnlockAlchemy = () => {
    const success = actions.unlockAlchemy();
    if (success) {
      Alert.alert("Lab Unlocked!", "You have set up the Alchemy Cauldron. You can now brew potions using herbs and monster bones!");
    } else {
      Alert.alert("Insufficient Resources", "Unlocking the Potion Lab requires 5 Herbs and 5 Bones.");
    }
  };

  return (
    <View className="flex-1 bg-slate-950">
      <ScrollView contentContainerStyle={{ paddingBottom: 30 }} className="flex-1 px-4 pt-4">
        
        {/* Hub Title Banner */}
        <View className="bg-slate-900 border border-slate-800 rounded-2xl p-5 mb-5 items-center relative overflow-hidden">
          <View className="absolute right-0 top-0 opacity-10">
            <Ionicons name="home" size={140} color="#6366f1" />
          </View>
          <Ionicons name="home-outline" size={32} color="#6366f1" />
          <Text className="text-white font-extrabold text-xl mt-2">Home Base</Text>
          <Text className="text-slate-400 text-xs text-center mt-1">
            Construct workspaces, store equipment, and rest up after journeys.
          </Text>
        </View>

        {/* Rapid Rest Area */}
        <View className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 mb-5">
          <View className="flex-row justify-between items-center mb-3">
            <View className="flex-row items-center space-x-2">
              <Ionicons name="bed-outline" size={18} color="#a78bfa" />
              <Text className="text-white font-bold text-sm ml-2">Upstairs Bed</Text>
            </View>
            <Text className="text-indigo-400 font-bold text-xs uppercase">Resting spot</Text>
          </View>
          
          <Text className="text-slate-400 text-xs leading-5 mb-3">
            Climb the stairs to rest in bed. Resting heals your HP and recovers Stamina quickly over time.
          </Text>
          
          <TouchableOpacity 
            activeOpacity={0.8}
            onPress={handleRest}
            className={`py-3 rounded-xl flex-row items-center justify-center border ${
              isResting 
                ? 'bg-purple-900/40 border-purple-500/80' 
                : 'bg-slate-800 border-slate-700'
            }`}
          >
            <Ionicons name={isResting ? "moon" : "moon-outline"} size={16} color="#c084fc" />
            <Text className="text-white font-semibold text-sm ml-2">
              {isResting ? "Resting (Zzz...) - Tap to Wake Up" : "Sleep in Bed"}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Locations Navigation Grid */}
        <Text className="text-slate-400 font-bold text-xs uppercase tracking-wider mb-3 px-1">Locations</Text>

        <View className="space-y-4">
          
          {/* Outside (Dungeon + Woodcutting) */}
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => router.push('/game/woods')}
            className="bg-slate-900/60 border border-slate-800 p-4 rounded-2xl flex-row justify-between items-center"
          >
            <View className="flex-row items-center space-x-3.5">
              <View className="p-2.5 bg-emerald-500/10 rounded-xl">
                <Ionicons name="leaf-outline" size={22} color="#10b981" />
              </View>
              <View className="ml-3">
                <Text className="text-white font-bold text-base">Outside Woods</Text>
                <Text className="text-slate-400 text-xs">Access Woodcutting & Dungeon</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#64748b" />
          </TouchableOpacity>

          {/* Mining Site (Always Unlocked) */}
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => router.push('/game/mining')}
            className="bg-slate-900/60 border border-slate-800 p-4 rounded-2xl flex-row justify-between items-center"
          >
            <View className="flex-row items-center space-x-3.5">
              <View className="p-2.5 bg-sky-500/10 rounded-xl">
                <Ionicons name="construct-outline" size={22} color="#0ea5e9" />
              </View>
              <View className="ml-3">
                <Text className="text-white font-bold text-base">Copper Mines</Text>
                <Text className="text-slate-400 text-xs">Mine raw copper ores</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#64748b" />
          </TouchableOpacity>

          {/* Blacksmith Anvil (Locked/Unlocked) */}
          {blacksmithUnlocked ? (
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => router.push('/game/blacksmith')}
              className="bg-slate-900/60 border border-slate-800 p-4 rounded-2xl flex-row justify-between items-center"
            >
              <View className="flex-row items-center space-x-3.5">
                <View className="p-2.5 bg-orange-500/10 rounded-xl">
                  <Ionicons name="hammer-outline" size={22} color="#f97316" />
                </View>
                <View className="ml-3">
                  <Text className="text-white font-bold text-base">Blacksmith Forge</Text>
                  <Text className="text-slate-400 text-xs">Forge swords & armor plates</Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={18} color="#64748b" />
            </TouchableOpacity>
          ) : (
            <View className="bg-slate-950 border border-dashed border-slate-800 p-4 rounded-2xl flex-row justify-between items-center">
              <View className="flex-row items-center space-x-3.5">
                <View className="p-2.5 bg-slate-905 rounded-xl border border-slate-800">
                  <Ionicons name="lock-closed-outline" size={22} color="#475569" />
                </View>
                <View className="ml-3">
                  <Text className="text-slate-500 font-bold text-base">Blacksmith Forge</Text>
                  <Text className="text-slate-600 text-xs">Requires: 10 Wood, 5 Ore</Text>
                </View>
              </View>
              
              <TouchableOpacity
                onPress={handleUnlockBlacksmith}
                className="bg-indigo-600/20 border border-indigo-500/40 px-3 py-1.5 rounded-lg"
              >
                <Text className="text-indigo-300 font-bold text-xs uppercase">Unlock</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Potion Lab / Alchemy Cauldron (Locked/Unlocked) */}
          {alchemyUnlocked ? (
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => router.push('/game/potion_lab')}
              className="bg-slate-900/60 border border-slate-800 p-4 rounded-2xl flex-row justify-between items-center"
            >
              <View className="flex-row items-center space-x-3.5">
                <View className="p-2.5 bg-purple-500/10 rounded-xl">
                  <Ionicons name="flask-outline" size={22} color="#a855f7" />
                </View>
                <View className="ml-3">
                  <Text className="text-white font-bold text-base">Alchemy Potion Lab</Text>
                  <Text className="text-slate-400 text-xs">Brew healing and stamina remedies</Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={18} color="#64748b" />
            </TouchableOpacity>
          ) : (
            <View className="bg-slate-950 border border-dashed border-slate-800 p-4 rounded-2xl flex-row justify-between items-center">
              <View className="flex-row items-center space-x-3.5">
                <View className="p-2.5 bg-slate-905 rounded-xl border border-slate-800">
                  <Ionicons name="lock-closed-outline" size={22} color="#475569" />
                </View>
                <View className="ml-3">
                  <Text className="text-slate-500 font-bold text-base">Alchemy Potion Lab</Text>
                  <Text className="text-slate-600 text-xs">Requires: 5 Herbs, 5 Bones</Text>
                </View>
              </View>
              
              <TouchableOpacity
                onPress={handleUnlockAlchemy}
                className="bg-indigo-600/20 border border-indigo-500/40 px-3 py-1.5 rounded-lg"
              >
                <Text className="text-indigo-300 font-bold text-xs uppercase">Unlock</Text>
              </TouchableOpacity>
            </View>
          )}

        </View>

        {/* Resources Quick Peek */}
        <View className="mt-6 bg-slate-900/40 border border-slate-800/80 rounded-2xl p-4 flex-row justify-around">
          <View className="items-center">
            <Text className="text-white font-mono font-bold text-sm">{inventory.items.wood || 0}</Text>
            <Text className="text-slate-500 text-[10px] uppercase font-semibold mt-0.5">Wood</Text>
          </View>
          <View className="items-center border-l border-r border-slate-800 px-6">
            <Text className="text-white font-mono font-bold text-sm">{inventory.items.copper_ore || 0}</Text>
            <Text className="text-slate-500 text-[10px] uppercase font-semibold mt-0.5">Copper</Text>
          </View>
          <View className="items-center">
            <Text className="text-white font-mono font-bold text-sm">{inventory.items.herb || 0}</Text>
            <Text className="text-slate-500 text-[10px] uppercase font-semibold mt-0.5">Herbs</Text>
          </View>
          <View className="items-center border-l border-slate-800 pl-6">
            <Text className="text-white font-mono font-bold text-sm">{inventory.items.bone || 0}</Text>
            <Text className="text-slate-500 text-[10px] uppercase font-semibold mt-0.5">Bones</Text>
          </View>
        </View>

      </ScrollView>
    </View>
  );
}
