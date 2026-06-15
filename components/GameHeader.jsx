import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Modal, ScrollView } from 'react-native';
import { useRouter, usePathname } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useGame } from '../game/GameContext';

export default function GameHeader() {
  const router = useRouter();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const { state } = useGame();
  const { player, skills } = state;
  
  const [skillsModalVisible, setSkillsModalVisible] = useState(false);

  // Don't show header on landing (proposal) page
  if (pathname === '/' || pathname === '/index') {
    return null;
  }

  const renderSkillRow = (name, skillState, icon, color) => {
    const xpPercent = Math.min(100, (skillState.xp / skillState.xpNeeded) * 100);
    return (
      <View key={name} className="mb-4 bg-slate-900/60 border border-slate-700/50 p-3 rounded-xl">
        <View className="flex-row justify-between items-center mb-1.5">
          <View className="flex-row items-center space-x-2">
            <Ionicons name={icon} size={18} color={color} />
            <Text className="text-white font-medium text-base ml-2">{name}</Text>
          </View>
          <Text className="text-indigo-400 font-bold text-base">Lvl {skillState.level}</Text>
        </View>
        
        {/* XP Bar */}
        <View className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
          <View 
            className="h-full rounded-full" 
            style={{ width: `${xpPercent}%`, backgroundColor: color }} 
          />
        </View>
        <View className="flex-row justify-between mt-1">
          <Text className="text-slate-500 text-xs">{skillState.xp} XP</Text>
          <Text className="text-slate-500 text-xs">{skillState.xpNeeded} XP needed</Text>
        </View>
      </View>
    );
  };

  const hpPercent = Math.min(100, (player.health / player.maxHealth) * 100);
  const staminaPercent = Math.min(100, (player.stamina / player.maxStamina) * 100);

  return (
    <View 
      className="bg-slate-950 border-b border-slate-800/80 px-4 pb-3"
      style={{ paddingTop: Math.max(insets.top, 10) }}
    >
      {/* Top row: Brand & Icons */}
      <View className="flex-row justify-between items-center mb-2.5">
        <TouchableOpacity 
          activeOpacity={0.7} 
          onPress={() => router.replace('/game/house')}
          className="flex-row items-center"
        >
          <Text className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-500 tracking-wider">
            SOLOSCAPE
          </Text>
          <View className="ml-1.5 bg-indigo-500/20 border border-indigo-500/30 px-1.5 py-0.5 rounded">
            <Text className="text-[10px] text-indigo-300 font-bold uppercase tracking-widest">Beta</Text>
          </View>
        </TouchableOpacity>

        {/* Header Action Nav Icons */}
        <View className="flex-row space-x-4 items-center">
          <TouchableOpacity 
            onPress={() => setSkillsModalVisible(true)}
            className="p-2 bg-slate-900 border border-slate-800 rounded-lg active:bg-indigo-600/20"
          >
            <Ionicons name="ribbon" size={20} color="#818cf8" />
          </TouchableOpacity>

          <TouchableOpacity 
            onPress={() => router.push('/game/bag')}
            className={`p-2 bg-slate-900 border rounded-lg active:bg-indigo-600/20 ${
              pathname === '/game/bag' ? 'border-indigo-500' : 'border-slate-800'
            }`}
          >
            <Ionicons name="bag" size={20} color="#f472b6" />
          </TouchableOpacity>

          <TouchableOpacity 
            onPress={() => router.push('/game/settings')}
            className={`p-2 bg-slate-900 border rounded-lg active:bg-indigo-600/20 ${
              pathname === '/game/settings' ? 'border-indigo-500' : 'border-slate-800'
            }`}
          >
            <Ionicons name="settings-sharp" size={20} color="#a1a1aa" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Bottom row: HP, Stamina, Gold Summary */}
      <View className="flex-row justify-between items-center mt-1 space-x-3">
        {/* HP Bar */}
        <View className="flex-1">
          <View className="flex-row justify-between items-center mb-1">
            <View className="flex-row items-center space-x-1">
              <Ionicons name="heart" size={12} color="#f87171" />
              <Text className="text-[10px] text-red-400 font-bold uppercase ml-1">HP</Text>
            </View>
            <Text className="text-[10px] text-red-300 font-mono font-bold">{Math.round(player.health)}/{player.maxHealth}</Text>
          </View>
          <View className="h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
            <View className="h-full bg-red-500 rounded-full" style={{ width: `${hpPercent}%` }} />
          </View>
        </View>

        {/* Stamina Bar */}
        <View className="flex-1">
          <View className="flex-row justify-between items-center mb-1">
            <View className="flex-row items-center space-x-1">
              <Ionicons name="flash" size={12} color="#fbbf24" />
              <Text className="text-[10px] text-amber-400 font-bold uppercase ml-1">Stamina</Text>
            </View>
            <Text className="text-[10px] text-amber-300 font-mono font-bold">{Math.round(player.stamina)}/{player.maxStamina}</Text>
          </View>
          <View className="h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
            <View className="h-full bg-amber-500 rounded-full" style={{ width: `${staminaPercent}%` }} />
          </View>
        </View>

        {/* Gold Counter */}
        <View className="flex-row items-center bg-slate-900 border border-slate-800 px-2.5 py-1.5 rounded-lg">
          <Ionicons name="logo-bitcoin" size={13} color="#fcd34d" />
          <Text className="text-amber-300 font-mono font-bold text-xs ml-1.5">{player.gold}</Text>
        </View>
      </View>

      {/* Skills Overlay Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={skillsModalVisible}
        onRequestClose={() => setSkillsModalVisible(false)}
      >
        <View className="flex-1 justify-end bg-black/60">
          <View className="bg-slate-950 border-t border-slate-800 rounded-t-3xl p-6 h-[80%]">
            <View className="flex-row justify-between items-center mb-6">
              <Text className="text-xl font-extrabold text-white tracking-wide">Character Skills</Text>
              <TouchableOpacity 
                onPress={() => setSkillsModalVisible(false)}
                className="p-1 bg-slate-900 border border-slate-800 rounded-full"
              >
                <Ionicons name="close" size={24} color="#a1a1aa" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} className="flex-1">
              {renderSkillRow('Combat', skills.combat, 'shield-half', '#fb7185')}
              {renderSkillRow('Woodcutting', skills.woodcutting, 'leaf', '#4ade80')}
              {renderSkillRow('Mining', skills.mining, 'construct', '#60a5fa')}
              {renderSkillRow('Smithing', skills.smithing, 'hammer', '#fb923c')}
              {renderSkillRow('Alchemy', skills.alchemy, 'flask', '#c084fc')}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}
