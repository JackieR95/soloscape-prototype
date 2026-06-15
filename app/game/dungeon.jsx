import React, { useState, useEffect, useRef } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Animated, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { useGame } from '../../game/GameContext';

export default function DungeonScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { state, actions } = useGame();
  const { 
    player, 
    inventory,
    activeActivity, 
    activeMonster, 
    monsterCurrentHp, 
    monsters, 
    skills 
  } = state;

  const inCombat = activeActivity === 'combat';
  const currentMonster = monsters[activeMonster];

  const [combatLogs, setCombatLogs] = useState(["Enter the dark dungeon...", "Select a monster to engage in combat."]);
  const [monsterScale] = useState(new Animated.Value(1));
  const prevMonsterHpRef = useRef(monsterCurrentHp);
  const prevPlayerHpRef = useRef(player.health);

  // Auto-scrolling combat logs container
  const logsScrollViewRef = useRef(null);

  const addLog = (message) => {
    setCombatLogs((prev) => [...prev.slice(-15), message]);
  };

  const handleToggleCombat = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (inCombat) {
      actions.stopActivity();
      addLog("Retreated from combat.");
    } else {
      if (player.health <= 15) {
        Alert.alert("Low Health", "You are too weak to fight! Go rest in bed first.");
        return;
      }
      actions.startActivity('combat');
      addLog(`Engaged ${currentMonster.name}!`);
    }
  };

  // Monitor monster health and player health changes to write combat logs and animations
  useEffect(() => {
    if (!inCombat) return;

    // 1. Check if monster took damage
    if (monsterCurrentHp < prevMonsterHpRef.current) {
      const dmgDealt = prevMonsterHpRef.current - monsterCurrentHp;
      
      // Hit flash animation and trigger haptics
      if (monsterCurrentHp <= 0) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } else {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }

      Animated.sequence([
        Animated.timing(monsterScale, { toValue: 1.15, duration: 60, useNativeDriver: true }),
        Animated.timing(monsterScale, { toValue: 1.0, duration: 80, useNativeDriver: true }),
      ]).start();

      addLog(`🗡️ You hit ${currentMonster.name} for ${Math.round(dmgDealt)} damage!`);
      
      if (monsterCurrentHp <= 0) {
        addLog(`🏆 Defeated ${currentMonster.name}! Gained loot and Combat XP.`);
      }
    }
    prevMonsterHpRef.current = monsterCurrentHp;
  }, [monsterCurrentHp, inCombat, currentMonster.name, monsterScale]);

  useEffect(() => {
    if (!inCombat) return;

    // 2. Check if player took damage
    if (player.health < prevPlayerHpRef.current) {
      const dmgTaken = prevPlayerHpRef.current - player.health;
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      addLog(`💥 ${currentMonster.name} deals ${Math.round(dmgTaken)} damage to you.`);
      
      if (player.health <= 0) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        addLog("💀 You were defeated in battle and woke up at home.");
        Alert.alert("Defeat!", "You were knocked out. Return home to recuperate.");
      }
    }
    prevPlayerHpRef.current = player.health;
  }, [player.health, inCombat, currentMonster.name]);

  const handleManualAttack = () => {
    if (!inCombat) return;
    if (player.stamina < 4) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      addLog("⚠️ Not enough stamina to strike!");
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    actions.clickActive();
  };

  const handleUsePotion = () => {
    const success = actions.consumePotion('health_potion');
    if (success) {
      addLog("🧪 Drank a Health Potion! Restored 50 Health.");
    } else {
      addLog("⚠️ No Health Potions in inventory (or Health already full).");
    }
  };

  const getMonsterColor = (key) => {
    if (key === 'rat') return '#fb7185';
    if (key === 'goblin') return '#fb923c';
    return '#c084fc';
  };

  const monsterHpPercent = Math.min(100, (monsterCurrentHp / currentMonster.hp) * 100);

  return (
    <View className="flex-1 bg-slate-950 px-4 pt-4">
      {/* Navigation Header */}
      <View className="flex-row justify-between items-center mb-3">
        <TouchableOpacity 
          onPress={() => {
            actions.stopActivity();
            router.replace('/game/woods');
          }}
          className="flex-row items-center bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-xl active:bg-slate-800"
        >
          <Ionicons name="arrow-back" size={16} color="#94a3b8" />
          <Text className="text-slate-300 font-semibold text-xs ml-1.5">Back to Woods</Text>
        </TouchableOpacity>

        {/* Quick Health Potion Button */}
        <TouchableOpacity 
          onPress={handleUsePotion}
          className="flex-row items-center bg-red-950/40 border border-red-500/30 px-3 py-1.5 rounded-xl active:bg-red-900/60"
        >
          <Ionicons name="flask" size={14} color="#f87171" />
          <Text className="text-red-300 font-bold text-xs ml-1.5">
            Use Potion ({inventory.items.health_potion || 0})
          </Text>
        </TouchableOpacity>
      </View>

      {/* Screen Title */}
      <View className="mb-3">
        <Text className="text-white font-extrabold text-2xl">Dungeon Crawler</Text>
        <Text className="text-slate-400 text-xs mt-0.5">Engage in auto-combat against dark creatures. Tap manual attacks for high burst damage.</Text>
      </View>

      {/* Monster Selector Row */}
      <View className="flex-row space-x-2.5 mb-4 justify-between">
        {Object.keys(monsters).map((key) => {
          const m = monsters[key];
          const isSelected = activeMonster === key;
          const unlocked = skills.combat.level >= m.levelReq;
          
          return (
            <TouchableOpacity
              key={key}
              disabled={!unlocked || inCombat}
              onPress={() => {
                actions.selectMonster(key);
                addLog(`Switched target to ${m.name}.`);
              }}
              className={`flex-1 py-2 px-1 rounded-xl items-center border ${
                isSelected 
                  ? 'bg-slate-900 border-indigo-500' 
                  : unlocked 
                    ? 'bg-slate-900/40 border-slate-800' 
                    : 'bg-slate-950 border-slate-900 opacity-40'
              }`}
            >
              <Ionicons 
                name={key === 'rat' ? 'bug' : key === 'goblin' ? 'skull' : 'body'} 
                size={14} 
                color={unlocked ? getMonsterColor(key) : '#475569'} 
              />
              <Text className="text-white font-bold text-[10px] mt-1 text-center truncate">{m.name}</Text>
              <Text className="text-slate-500 text-[8px] mt-0.5">Lvl {m.levelReq}+</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Combat Arenas Panel */}
      <View className="bg-slate-900/30 border border-slate-800/80 rounded-2xl p-5 mb-4 items-center justify-center relative overflow-hidden flex-1">
        
        {/* Monster Visual Element */}
        <Animated.View 
          style={{ transform: [{ scale: monsterScale }] }}
          className="items-center justify-center my-4"
        >
          <View className="w-40 h-40 bg-slate-900/80 rounded-full border border-slate-800 items-center justify-center">
            {activeMonster === 'rat' && <Ionicons name="bug" size={76} color="#fb7185" />}
            {activeMonster === 'goblin' && <Ionicons name="skull" size={76} color="#fb923c" />}
            {activeMonster === 'skeleton' && <Ionicons name="body" size={76} color="#c084fc" />}
          </View>
        </Animated.View>

        {/* Monster Health details */}
        <View className="w-full">
          <View className="flex-row justify-between mb-1.5 px-1">
            <Text className="text-white font-extrabold text-sm">{currentMonster.name}</Text>
            <Text className="text-red-400 font-mono font-bold text-sm">
              {Math.max(0, Math.round(monsterCurrentHp))}/{currentMonster.hp} HP
            </Text>
          </View>
          
          <View className="h-3 w-full bg-slate-950 rounded-full overflow-hidden border border-slate-800 p-0.5">
            <View 
              className="h-full bg-red-600 rounded-full" 
              style={{ width: `${monsterHpPercent}%` }} 
            />
          </View>
        </View>

        {/* Attack Actions */}
        <View className="flex-row space-x-3 w-full mt-4">
          <TouchableOpacity
            disabled={!inCombat}
            onPress={handleManualAttack}
            className={`flex-1 py-3.5 rounded-xl border flex-row items-center justify-center ${
              inCombat 
                ? 'bg-red-600 border-red-500 active:bg-red-700' 
                : 'bg-slate-800 border-slate-700 opacity-40'
            }`}
          >
            <Ionicons name="flash" size={16} color="white" />
            <Text className="text-white font-black text-sm ml-2">Strike (-4 Stamina)</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Combat Logging Console */}
      <View className="h-28 bg-slate-950 border border-slate-800 p-3 rounded-2xl mb-4">
        <Text className="text-[10px] text-slate-500 uppercase tracking-widest font-extrabold mb-1">Combat Logs</Text>
        <ScrollView 
          ref={logsScrollViewRef}
          onContentSizeChange={() => logsScrollViewRef.current?.scrollToEnd({ animated: true })}
          className="flex-1"
        >
          {combatLogs.map((log, index) => (
            <Text key={index} className="text-slate-300 font-mono text-[11px] leading-5 mb-0.5">{log}</Text>
          ))}
        </ScrollView>
      </View>

      {/* Main Operation Toggle */}
      <View className="mb-6" style={{ marginBottom: Math.max(insets.bottom, 16) }}>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={handleToggleCombat}
          className={`py-4 rounded-2xl flex-row items-center justify-center border ${
            inCombat 
              ? 'bg-rose-950/40 border-rose-500/40' 
              : 'bg-indigo-600 border-indigo-500'
          }`}
        >
          <Ionicons name={inCombat ? "stop" : "swords"} size={18} color="white" />
          <Text className="text-white font-extrabold text-base ml-2">
            {inCombat ? "Retreat from Battle" : `Battle ${currentMonster.name}`}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
