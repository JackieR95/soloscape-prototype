import React from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

export default function ProposalIndex() {
  const router = useRouter();

  return (
    <View className="flex-1 bg-slate-950">
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }} className="flex-1 px-5">
        <SafeAreaView className="pt-6">
          
          {/* Cover Header */}
          <View className="items-center mb-8 mt-4">
            <View className="bg-indigo-500/10 border border-indigo-500/30 px-3 py-1 rounded-full mb-3 flex-row items-center space-x-1.5">
              <Ionicons name="rocket" size={12} color="#818cf8" />
              <Text className="text-xs text-indigo-400 font-bold uppercase tracking-wider ml-1">Prototype Submission</Text>
            </View>
            <Text className="text-4xl font-extrabold text-white tracking-wide text-center">
              SOLOSCAPE
            </Text>
            <Text className="text-base text-slate-400 text-center font-medium mt-1">
              Personalized Incremental RPG Sandbox
            </Text>
            <View className="h-1 w-20 bg-indigo-500 rounded-full mt-4" />
          </View>

          {/* Document Section: Overview */}
          <View className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-5 mb-5 shadow-sm">
            <View className="flex-row items-center mb-3">
              <Ionicons name="book-outline" size={20} color="#818cf8" />
              <Text className="text-lg font-bold text-white ml-2">1. Overview</Text>
            </View>
            <Text className="text-slate-300 leading-6 text-sm">
              {"SoloScape is a personalized, incremental adventure app designed to simulate the progression of a fantasy RPG, serving as a \"digital escape\" that allows the user to manage a character's journey through a world of skills, combat, and resource gathering."}
            </Text>
            <Text className="text-slate-300 leading-6 text-sm mt-3.5">
              Built for personal enjoyment, the game removes the heavy grind and bloat of traditional idle games, providing a sandbox where features can be added or changed based on personal preference.
            </Text>
          </View>

          {/* Document Section: Core Gameplay */}
          <View className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-5 mb-5 shadow-sm">
            <View className="flex-row items-center mb-3">
              <Ionicons name="game-controller-outline" size={20} color="#f472b6" />
              <Text className="text-lg font-bold text-white ml-2">2. Core Gameplay Mechanics</Text>
            </View>
            
            <View className="space-y-3">
              <View className="flex-row items-start space-x-3 mb-3">
                <View className="bg-slate-800 p-1.5 rounded-lg mt-0.5">
                  <Ionicons name="hourglass-outline" size={14} color="#fcd34d" />
                </View>
                <View className="flex-1 ml-2">
                  <Text className="text-white font-bold text-xs uppercase tracking-wider">Passive & Active Progression</Text>
                  <Text className="text-slate-400 text-xs mt-1 leading-5">
                    Start a task (mining, woodcutting) to watch the progress bar fill passively. To accelerate, actively tap the action target for manual gains!
                  </Text>
                </View>
              </View>

              <View className="flex-row items-start space-x-3 mb-3">
                <View className="bg-slate-800 p-1.5 rounded-lg mt-0.5">
                  <Ionicons name="hammer-outline" size={14} color="#fb923c" />
                </View>
                <View className="flex-1 ml-2">
                  <Text className="text-white font-bold text-xs uppercase tracking-wider">Unlocks & Crafting</Text>
                  <Text className="text-slate-400 text-xs mt-1 leading-5">
                    Gather resources in the wild, return to your House hub to construct workstations like the Blacksmith Forge and Alchemy Cauldron. Craft swords, armor, and brew health potions!
                  </Text>
                </View>
              </View>

              <View className="flex-row items-start space-x-3">
                <View className="bg-slate-800 p-1.5 rounded-lg mt-0.5">
                  <Ionicons name="shield-outline" size={14} color="#f43f5e" />
                </View>
                <View className="flex-1 ml-2">
                  <Text className="text-white font-bold text-xs uppercase tracking-wider">Dungeon Combat</Text>
                  <Text className="text-slate-400 text-xs mt-1 leading-5">
                    Battle monsters (Cave Rats, Goblins, Skeletons) dynamically. Manage health and stamina. Defeat foes for rare alchemy herbs and bones.
                  </Text>
                </View>
              </View>
            </View>
          </View>

          {/* Architecture info */}
          <View className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-5 mb-8 shadow-sm">
            <View className="flex-row items-center mb-3">
              <Ionicons name="git-network-outline" size={20} color="#a78bfa" />
              <Text className="text-lg font-bold text-white ml-2">3. Prototype Architecture</Text>
            </View>
            <Text className="text-slate-300 leading-6 text-sm">
              The project is split up into multiple screens utilizing <Text className="text-indigo-400 font-bold">Expo Router</Text> (complying with the OOP split design requirement, avoiding single-page monolith bloat).
            </Text>
            
            <View className="flex-row justify-around mt-4 bg-slate-950/60 p-3.5 rounded-xl border border-slate-900">
              <View className="items-center">
                <Text className="text-white font-bold text-sm">5</Text>
                <Text className="text-slate-500 text-[10px] uppercase">OOP Classes</Text>
              </View>
              <View className="items-center border-l border-r border-slate-800 px-6">
                <Text className="text-white font-bold text-sm">7</Text>
                <Text className="text-slate-500 text-[10px] uppercase">Routable Pages</Text>
              </View>
              <View className="items-center">
                <Text className="text-white font-bold text-sm">100%</Text>
                <Text className="text-slate-500 text-[10px] uppercase">NativeWind v4</Text>
              </View>
            </View>
          </View>

          {/* Launch CTA */}
          <TouchableOpacity 
            activeOpacity={0.8}
            onPress={() => router.replace('/game/house')}
            className="bg-indigo-600 rounded-2xl py-4 flex-row items-center justify-center space-x-2 border border-indigo-500 shadow-lg"
          >
            <Text className="text-white font-bold text-lg mr-2">Launch Beta Prototype</Text>
            <Ionicons name="arrow-forward" size={20} color="white" />
          </TouchableOpacity>

        </SafeAreaView>
      </ScrollView>
    </View>
  );
}

