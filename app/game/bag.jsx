import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useGame } from '../../game/GameContext';

export default function BagScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { state, actions } = useGame();
  const { inventory, player } = state;

  const handleUsePotion = (potionId) => {
    const success = actions.consumePotion(potionId);
    if (success) {
      Alert.alert("Success", `You drank a ${potionId === 'health_potion' ? 'Health' : 'Stamina'} Potion!`);
    } else {
      Alert.alert("Failed", "Your stats are already full or you do not have this potion.");
    }
  };

  const getEquipmentName = (id) => {
    if (id === 'copper_sword') return 'Copper Shortsword';
    if (id === 'plate_armor') return 'Plate Armor Plate';
    return 'None';
  };

  const materials = [
    { id: 'wood', name: 'Logs', desc: 'Raw wood collected from outside woods.', icon: 'leaf-outline', color: '#10b981' },
    { id: 'copper_ore', name: 'Copper Ore', desc: 'Rough copper mineral mined from ores.', icon: 'cube-outline', color: '#0ea5e9' },
    { id: 'herb', name: 'Herbs', desc: 'Rare leaves dropped by dungeon insects.', icon: 'flask-outline', color: '#a855f7' },
    { id: 'bone', name: 'Monster Bones', desc: 'Bleached remains from dungeon rats.', icon: 'skull-outline', color: '#94a3b8' },
  ];

  const consumables = [
    { id: 'health_potion', name: 'Health Potion', desc: 'Restores 50 HP upon consumption.', icon: 'heart-outline', color: '#ef4444' },
    { id: 'stamina_potion', name: 'Stamina Potion', desc: 'Restores 50 energy points.', icon: 'flash-outline', color: '#eab308' },
  ];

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
          <Text className="text-white font-extrabold text-2xl">Inventory Bag</Text>
          <Text className="text-slate-400 text-xs mt-0.5">Manage your collected materials, consume potions, and inspect active gear.</Text>
        </View>

        {/* Character Equipment Section */}
        <Text className="text-slate-500 font-bold text-[10px] uppercase tracking-widest mb-3 px-1">Equipped Gear</Text>
        <View className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 mb-5 flex-row space-x-3.5">
          
          {/* Weapon Slot */}
          <View className="flex-1 bg-slate-950/80 border border-slate-800 p-3.5 rounded-xl items-center">
            <Ionicons name="shield-half" size={20} color="#fb923c" />
            <Text className="text-slate-500 text-[10px] uppercase font-bold mt-1.5">Active Weapon</Text>
            <Text className="text-white font-bold text-xs mt-1 text-center truncate w-full">
              {player.equippedWeapon ? getEquipmentName(player.equippedWeapon) : 'Bare Fists'}
            </Text>
            <Text className="text-slate-400 text-[9px] mt-0.5">
              {player.equippedWeapon ? '+10 Attack' : '+5 Base Attack'}
            </Text>
          </View>

          {/* Armor Slot */}
          <View className="flex-1 bg-slate-950/80 border border-slate-800 p-3.5 rounded-xl items-center">
            <Ionicons name="shirt-outline" size={20} color="#38bdf8" />
            <Text className="text-slate-500 text-[10px] uppercase font-bold mt-1.5">Active Armor</Text>
            <Text className="text-white font-bold text-xs mt-1 text-center truncate w-full">
              {player.equippedArmor ? getEquipmentName(player.equippedArmor) : 'Simple Tunic'}
            </Text>
            <Text className="text-slate-400 text-[9px] mt-0.5">
              {player.equippedArmor ? '+5 Defense' : '0 Base Defense'}
            </Text>
          </View>
        </View>

        {/* Consumables Inventory */}
        <Text className="text-slate-500 font-bold text-[10px] uppercase tracking-widest mb-2 px-1">Consumables</Text>
        <View className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 mb-5">
          {consumables.map((item, index) => {
            const count = inventory.items[item.id] || 0;
            return (
              <View 
                key={item.id} 
                className={`flex-row justify-between items-center py-2.5 ${
                  index > 0 ? 'border-t border-slate-800/40' : ''
                }`}
              >
                <View className="flex-row items-center space-x-3 flex-1 mr-4">
                  <View className="p-2 bg-slate-950 border border-slate-800 rounded-lg">
                    <Ionicons name={item.icon} size={16} color={item.color} />
                  </View>
                  <View className="ml-2.5 flex-1">
                    <Text className="text-white font-bold text-sm">{item.name}</Text>
                    <Text className="text-slate-400 text-[10px] mt-0.5">{item.desc}</Text>
                  </View>
                </View>
                
                <View className="flex-row items-center space-x-3">
                  <Text className="text-white font-mono font-bold text-xs">x{count}</Text>
                  <TouchableOpacity
                    disabled={count === 0}
                    onPress={() => handleUsePotion(item.id)}
                    className={`px-3 py-1.5 rounded-lg border ${
                      count > 0 
                        ? 'bg-indigo-600/20 border-indigo-500/40 active:bg-indigo-600/40' 
                        : 'bg-slate-950 border-slate-900 opacity-30'
                    }`}
                  >
                    <Text className={`font-bold text-[10px] uppercase ${count > 0 ? 'text-indigo-300' : 'text-slate-600'}`}>Use</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })}
        </View>

        {/* Materials Inventory */}
        <Text className="text-slate-500 font-bold text-[10px] uppercase tracking-widest mb-2 px-1">Resources & Materials</Text>
        <View className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 mb-4">
          {materials.map((item, index) => {
            const count = inventory.items[item.id] || 0;
            return (
              <View 
                key={item.id} 
                className={`flex-row justify-between items-center py-2.5 ${
                  index > 0 ? 'border-t border-slate-800/40' : ''
                }`}
              >
                <View className="flex-row items-center space-x-3 flex-1 mr-4">
                  <View className="p-2 bg-slate-950 border border-slate-800 rounded-lg">
                    <Ionicons name={item.icon} size={16} color={item.color} />
                  </View>
                  <View className="ml-2.5 flex-1">
                    <Text className="text-white font-bold text-sm">{item.name}</Text>
                    <Text className="text-slate-400 text-[10px] mt-0.5">{item.desc}</Text>
                  </View>
                </View>
                
                <Text className="text-indigo-400 font-mono font-bold text-sm mr-1">x{count}</Text>
              </View>
            );
          })}
        </View>

      </ScrollView>
    </View>
  );
}
