import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Animated } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { useGame } from '../../game/GameContext';
import ProgressBar from '../../components/ProgressBar';

export default function WoodsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { state, actions } = useGame();
  const { inventory, activeActivity, activeProgress, skills } = state;
  
  const [clickScale] = useState(new Animated.Value(1));
  const [floatingTexts, setFloatingTexts] = useState([]); // Array of { id, text, x, y }

  const isGathering = activeActivity === 'woodcutting';

  const handleToggleGather = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (isGathering) {
      actions.stopActivity();
    } else {
      actions.startActivity('woodcutting');
    }
  };

  const handleTreeClick = () => {
    // 1. Animate tree bounce
    Animated.sequence([
      Animated.timing(clickScale, { toValue: 0.9, duration: 80, useNativeDriver: true }),
      Animated.timing(clickScale, { toValue: 1.05, duration: 80, useNativeDriver: true }),
      Animated.timing(clickScale, { toValue: 1.0, duration: 50, useNativeDriver: true }),
    ]).start();

    // 2. Trigger click progress action & play haptics
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    actions.clickActive();

    // 3. Spawn floating +1 indicator
    const randomX = Math.random() * 80 - 40;
    const randomY = Math.random() * 40 - 60;
    const newId = Date.now() + Math.random().toString();
    
    setFloatingTexts((prev) => [
      ...prev, 
      { id: newId, text: '+1 Log', x: randomX, y: randomY }
    ]);
  };

  // Clean up floating indicator animations
  useEffect(() => {
    if (floatingTexts.length > 0) {
      const timer = setTimeout(() => {
        setFloatingTexts((prev) => prev.slice(1));
      }, 800);
      return () => clearTimeout(timer);
    }
  }, [floatingTexts]);

  return (
    <View className="flex-1 bg-slate-950 px-4 pt-4">
      {/* Back Button Navigation Header */}
      <View className="flex-row justify-between items-center mb-4">
        <TouchableOpacity 
          onPress={() => router.replace('/game/house')}
          className="flex-row items-center bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-xl active:bg-slate-800"
        >
          <Ionicons name="arrow-back" size={16} color="#94a3b8" />
          <Text className="text-slate-300 font-semibold text-xs ml-1.5">Back Home</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          onPress={() => router.push('/game/dungeon')}
          className="flex-row items-center bg-indigo-900/40 border border-indigo-500/40 px-3 py-1.5 rounded-xl active:bg-indigo-800/60"
        >
          <Text className="text-indigo-300 font-bold text-xs mr-1.5">Enter Dungeon</Text>
          <Ionicons name="arrow-forward" size={16} color="#818cf8" />
        </TouchableOpacity>
      </View>

      {/* Screen Title */}
      <View className="mb-4">
        <Text className="text-white font-extrabold text-2xl">Outside Woods</Text>
        <Text className="text-slate-400 text-xs mt-0.5">Harvest timber passively or tap the tree for active collection boosts.</Text>
      </View>

      {/* Main Woodcutting Visual Area */}
      <View className="flex-1 justify-center items-center bg-slate-900/30 border border-slate-800/80 rounded-3xl p-6 mb-6 relative overflow-hidden">
        
        {/* Floating Numbers Overlay */}
        {floatingTexts.map((item) => (
          <Text 
            key={item.id} 
            className="absolute font-black text-emerald-400 text-lg z-50 animate-bounce"
            style={{ 
              transform: [{ translateX: item.x }, { translateY: item.y }],
              top: '50%',
              left: '50%'
            }}
          >
            {item.text}
          </Text>
        ))}

        {/* The Tree */}
        <Animated.View style={{ transform: [{ scale: clickScale }] }}>
          <TouchableOpacity 
            activeOpacity={0.8}
            onPress={isGathering ? handleTreeClick : handleToggleGather}
            className="w-56 h-56 justify-center items-center bg-emerald-950/20 border border-emerald-500/10 rounded-full"
          >
            {/* Outer foliage */}
            <View className="absolute bg-emerald-700/20 w-48 h-48 rounded-full border border-emerald-500/20" />
            <View className="absolute bg-emerald-600/30 w-36 h-36 rounded-full border border-emerald-500/30" />
            
            {/* Tree trunk & branch styling */}
            <View className="items-center">
              <Ionicons name="leaf" size={88} color="#10b981" />
              <View className="w-4 h-14 bg-amber-800 rounded-b border border-amber-900 -mt-2" />
            </View>
          </TouchableOpacity>
        </Animated.View>

        {/* Active Tooltip */}
        <Text className="text-slate-500 text-[10px] mt-6 uppercase font-bold tracking-widest">
          {isGathering ? "Tap the tree to chop logs faster!" : "Tap the tree to begin woodcutting"}
        </Text>
      </View>

      {/* Progress & Operations panel */}
      <View 
        className="bg-slate-900/80 border border-slate-800 p-5 rounded-2xl mb-6"
        style={{ marginBottom: Math.max(insets.bottom, 16) }}
      >
        
        {/* Level stats */}
        <View className="flex-row justify-between items-center mb-3">
          <View className="flex-row items-center">
            <Ionicons name="leaf-outline" size={16} color="#10b981" />
            <Text className="text-white font-bold text-sm ml-2">Woodcutting Skill</Text>
          </View>
          <Text className="text-emerald-400 font-bold text-sm">Lvl {skills.woodcutting.level}</Text>
        </View>

        {/* Progress Bar Component */}
        <ProgressBar 
          progress={isGathering ? activeProgress : 0} 
          color="#10b981" 
          label={isGathering ? "Chop Progress" : "Woodcutting Inactive"} 
        />

        {/* Log Stockpile Counter */}
        <View className="flex-row justify-between items-center mt-3 pt-3 border-t border-slate-800">
          <Text className="text-slate-400 text-xs">Timber Stockpile:</Text>
          <View className="flex-row items-center bg-slate-950 border border-slate-800 px-3 py-1 rounded-lg">
            <Text className="text-white font-mono font-bold text-sm">{inventory.items.wood || 0} Logs</Text>
          </View>
        </View>

        {/* Start/Stop Button */}
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={handleToggleGather}
          className={`py-3.5 rounded-xl mt-4 flex-row items-center justify-center border ${
            isGathering 
              ? 'bg-rose-950/40 border-rose-500/40' 
              : 'bg-emerald-600 border-emerald-500'
          }`}
        >
          <Ionicons name={isGathering ? "stop" : "play"} size={16} color="white" />
          <Text className="text-white font-bold text-sm ml-2">
            {isGathering ? "Stop Woodcutting" : "Start Passive Woodcutting"}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
