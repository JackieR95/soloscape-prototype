import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useGame } from '../../game/GameContext';

export default function SettingsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { actions } = useGame();

  const handleReset = () => {
    Alert.alert(
      "Reset Game Progress?",
      "Are you absolutely certain you wish to wipe all levels, unlocks, materials, and equipment? This action is irreversible.",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Wipe Data", 
          style: "destructive", 
          onPress: () => {
            actions.resetGame();
            Alert.alert("Success", "Game state reset successfully!");
          } 
        }
      ]
    );
  };

  const handleSave = () => {
    // GameEngine auto-saves on action changes, but manual saves provide reassurance
    actions.saveState();
    Alert.alert("State Saved", "SoloScape character state successfully stored locally!");
  };

  return (
    <View className="flex-1 bg-slate-950">
      <ScrollView contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 30) }} className="flex-1 px-4 pt-4">
        
        {/* Navigation Header */}
        <View className="flex-row justify-between items-center mb-4">
          <TouchableOpacity 
            onPress={() => router.replace('/game/house')}
            className="flex-row items-center bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-xl active:bg-slate-800"
          >
            <Ionicons name="arrow-back" size={16} color="#94a3b8" />
            <Text className="text-slate-300 font-semibold text-xs ml-1.5">Back Home</Text>
          </TouchableOpacity>
        </View>

        {/* Screen Title */}
        <View className="mb-5">
          <Text className="text-white font-extrabold text-2xl">Game Settings</Text>
          <Text className="text-slate-400 text-xs mt-0.5">Control storage files, delete character profiles, or read the prototype specifications.</Text>
        </View>

        {/* Operations Panel */}
        <Text className="text-slate-500 font-bold text-[10px] uppercase tracking-widest mb-2 px-1">Game Profiles</Text>
        <View className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 mb-6 space-y-3.5">
          
          {/* Force Save */}
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={handleSave}
            className="w-full bg-slate-950 border border-slate-850 py-3.5 px-4 rounded-xl flex-row justify-between items-center"
          >
            <View className="flex-row items-center space-x-2.5">
              <Ionicons name="cloud-upload-outline" size={18} color="#60a5fa" />
              <Text className="text-white font-bold text-sm ml-2">Backup Save File</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color="#475569" />
          </TouchableOpacity>

          {/* Return to Proposal Onboarding */}
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => router.replace('/')}
            className="w-full bg-slate-950 border border-slate-850 py-3.5 px-4 rounded-xl flex-row justify-between items-center"
          >
            <View className="flex-row items-center space-x-2.5">
              <Ionicons name="document-text-outline" size={18} color="#a78bfa" />
              <Text className="text-white font-bold text-sm ml-2">Review Project Proposal</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color="#475569" />
          </TouchableOpacity>

          {/* Reset Progress */}
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={handleReset}
            className="w-full bg-red-950/20 border border-red-900/40 py-3.5 px-4 rounded-xl flex-row justify-between items-center"
          >
            <View className="flex-row items-center space-x-2.5">
              <Ionicons name="trash-outline" size={18} color="#f87171" />
              <Text className="text-red-400 font-bold text-sm ml-2">Wipe Character Data</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color="#ef4444" />
          </TouchableOpacity>
        </View>

        {/* Prototype Documentation Details */}
        <Text className="text-slate-500 font-bold text-[10px] uppercase tracking-widest mb-2 px-1">Prototype Manifest</Text>
        <View className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 mb-4">
          <View className="flex-row justify-between items-center mb-3 pb-3 border-b border-slate-800/60">
            <Text className="text-slate-400 text-xs">Framework:</Text>
            <Text className="text-white font-bold text-xs">Expo Router SDK 54</Text>
          </View>
          
          <View className="flex-row justify-between items-center mb-3 pb-3 border-b border-slate-800/60">
            <Text className="text-slate-400 text-xs">Styling Core:</Text>
            <Text className="text-white font-bold text-xs">NativeWind / Tailwind v3</Text>
          </View>

          <View className="flex-row justify-between items-center mb-3 pb-3 border-b border-slate-800/60">
            <Text className="text-slate-400 text-xs">App State Pattern:</Text>
            <Text className="text-white font-bold text-xs">OOP Coordinator (Class Pattern)</Text>
          </View>

          <View className="flex-row justify-between items-center">
            <Text className="text-slate-400 text-xs">Build Phase:</Text>
            <Text className="text-indigo-400 font-bold text-xs uppercase tracking-wide">Beta v0.1.0 Prototype</Text>
          </View>
        </View>

        <Text className="text-center text-slate-600 text-[10px] mt-6">
          SoloScape Prototype © 2026. All rights reserved.
        </Text>

      </ScrollView>
    </View>
  );
}
