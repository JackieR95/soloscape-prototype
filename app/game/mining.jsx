import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Animated } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { useGame } from '../../game/GameContext';
import ProgressBar from '../../components/ProgressBar';

export default function MiningScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { state, actions } = useGame();
  const { inventory, activeActivity, activeProgress, skills } = state;
  
  const [clickScale] = useState(new Animated.Value(1));
  const [floatingTexts, setFloatingTexts] = useState([]);

  const isMining = activeActivity === 'mining';

  const handleToggleMining = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (isMining) {
      actions.stopActivity();
    } else {
      actions.startActivity('mining');
    }
  };

  const handleRockClick = () => {
    Animated.sequence([
      Animated.timing(clickScale, { toValue: 0.9, duration: 80, useNativeDriver: true }),
      Animated.timing(clickScale, { toValue: 1.05, duration: 80, useNativeDriver: true }),
      Animated.timing(clickScale, { toValue: 1.0, duration: 50, useNativeDriver: true }),
    ]).start();

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    actions.clickActive();

    const randomX = Math.random() * 80 - 40;
    const randomY = Math.random() * 40 - 60;
    const newId = Date.now() + Math.random().toString();
    
    setFloatingTexts((prev) => [
      ...prev, 
      { id: newId, text: '+1 Copper', x: randomX, y: randomY }
    ]);
  };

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

      {/* Title */}
      <View className="mb-4">
        <Text className="text-white font-extrabold text-2xl">Copper Mines</Text>
        <Text className="text-slate-400 text-xs mt-0.5">Mine raw copper ores passively or tap the mineral rock actively to strike veins.</Text>
      </View>

      {/* Graphic Area */}
      <View className="flex-1 justify-center items-center bg-slate-900/30 border border-slate-800/80 rounded-3xl p-6 mb-6 relative overflow-hidden">
        
        {/* Floating text */}
        {floatingTexts.map((item) => (
          <Text 
            key={item.id} 
            className="absolute font-black text-sky-400 text-lg z-50 animate-bounce"
            style={{ 
              transform: [{ translateX: item.x }, { translateY: item.y }],
              top: '50%',
              left: '50%'
            }}
          >
            {item.text}
          </Text>
        ))}

        {/* Mining Rock */}
        <Animated.View style={{ transform: [{ scale: clickScale }] }}>
          <TouchableOpacity 
            activeOpacity={0.8}
            onPress={isMining ? handleRockClick : handleToggleMining}
            className="w-56 h-56 justify-center items-center bg-sky-950/20 border border-sky-500/10 rounded-full"
          >
            {/* Rock graphic circles */}
            <View className="absolute bg-slate-800/35 w-48 h-48 rounded-full border border-slate-700/25" />
            <View className="absolute bg-slate-700/30 w-36 h-36 rounded-full border border-slate-600/30" />
            
            {/* Minerals spark glow */}
            <View className="absolute top-12 left-16">
              <Ionicons name="sparkles" size={14} color="#f97316" />
            </View>
            <View className="absolute bottom-16 right-12">
              <Ionicons name="sparkles" size={16} color="#38bdf8" />
            </View>

            <View className="items-center">
              <Ionicons name="construct" size={88} color="#0ea5e9" />
              <View className="bg-slate-900 border border-slate-800 rounded px-2.5 py-0.5 -mt-2">
                <Text className="text-[10px] text-sky-400 font-bold uppercase tracking-widest">Copper Ore</Text>
              </View>
            </View>
          </TouchableOpacity>
        </Animated.View>

        {/* Tip text */}
        <Text className="text-slate-500 text-[10px] mt-6 uppercase font-bold tracking-widest">
          {isMining ? "Tap the mineral vein to mine faster!" : "Tap the rock to begin mining"}
        </Text>
      </View>

      {/* Progress & Stats Panel */}
      <View 
        className="bg-slate-900/80 border border-slate-800 p-5 rounded-2xl mb-6"
        style={{ marginBottom: Math.max(insets.bottom, 16) }}
      >
        
        {/* Skill display */}
        <View className="flex-row justify-between items-center mb-3">
          <View className="flex-row items-center">
            <Ionicons name="construct-outline" size={16} color="#0ea5e9" />
            <Text className="text-white font-bold text-sm ml-2">Mining Skill</Text>
          </View>
          <Text className="text-sky-400 font-bold text-sm">Lvl {skills.mining.level}</Text>
        </View>

        {/* Progress Bar */}
        <ProgressBar 
          progress={isMining ? activeProgress : 0} 
          color="#0ea5e9" 
          label={isMining ? "Excavation Progress" : "Mining Inactive"} 
        />

        {/* Resource tally */}
        <View className="flex-row justify-between items-center mt-3 pt-3 border-t border-slate-800">
          <Text className="text-slate-400 text-xs">Copper Inventory:</Text>
          <View className="flex-row items-center bg-slate-950 border border-slate-800 px-3 py-1 rounded-lg">
            <Text className="text-white font-mono font-bold text-sm">{inventory.items.copper_ore || 0} Ores</Text>
          </View>
        </View>

        {/* Start/Stop operations */}
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={handleToggleMining}
          className={`py-3.5 rounded-xl mt-4 flex-row items-center justify-center border ${
            isMining 
              ? 'bg-rose-950/40 border-rose-500/40' 
              : 'bg-sky-600 border-sky-500'
          }`}
        >
          <Ionicons name={isMining ? "stop" : "play"} size={16} color="white" />
          <Text className="text-white font-bold text-sm ml-2">
            {isMining ? "Stop Mining" : "Start Passive Mining"}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
