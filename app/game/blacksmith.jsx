import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useGame } from '../../game/GameContext';

export default function BlacksmithScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { state, actions } = useGame();
  const { inventory, skills } = state;

  const [selectedBlueprint, setSelectedBlueprint] = useState('copper_sword');

  const blueprints = {
    copper_sword: {
      name: 'Copper Shortsword',
      icon: 'sword',
      slot: 'Weapon',
      boost: '+10 Attack Power',
      description: 'A reliable blade forged from copper ores. Greatly increases dungeon combat efficiency.',
      ingredients: [
        { id: 'copper_ore', name: 'Copper Ore', amountNeeded: 15 },
        { id: 'wood', name: 'Logs', amountNeeded: 10 },
      ],
      craftedItem: 'copper_sword',
    },
    plate_armor: {
      name: 'Plate Armor',
      icon: 'shield',
      slot: 'Armor',
      boost: '+5 Defense',
      description: 'A heavy chestpiece composed of thick copper plates. Reduces incoming monster damage.',
      ingredients: [
        { id: 'copper_ore', name: 'Copper Ore', amountNeeded: 25 },
        { id: 'bone', name: 'Monster Bones', amountNeeded: 5 },
      ],
      craftedItem: 'plate_armor',
    },
  };

  const currentBlueprint = blueprints[selectedBlueprint];

  const handleForge = () => {
    const success = actions.forgeItem(currentBlueprint.craftedItem);
    if (success) {
      Alert.alert(
        "Item Forged!",
        `You successfully forged the ${currentBlueprint.name}! It has been equipped automatically.`
      );
    } else {
      Alert.alert(
        "Insufficient Materials",
        "You do not possess the required resource counts to forge this equipment."
      );
    }
  };

  const getIngredientStatus = (ing) => {
    const owned = inventory.items[ing.id] || 0;
    const met = owned >= ing.amountNeeded;
    return { owned, met };
  };

  return (
    <View className="flex-1 bg-slate-950">
      <ScrollView contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 30) }} className="flex-1 px-4 pt-4">
        
        {/* Header Back Link */}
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
        <View className="mb-4">
          <Text className="text-white font-extrabold text-2xl">Blacksmith Forge</Text>
          <Text className="text-slate-400 text-xs mt-0.5">Melt metal ores to forge advanced gear, boosting your offensive and defensive stats.</Text>
        </View>

        {/* Blueprint Selection Tabs */}
        <View className="flex-row space-x-3 mb-5">
          {Object.keys(blueprints).map((key) => {
            const bp = blueprints[key];
            const active = selectedBlueprint === key;
            return (
              <TouchableOpacity
                key={key}
                activeOpacity={0.8}
                onPress={() => setSelectedBlueprint(key)}
                className={`flex-1 py-3 px-2 rounded-2xl border items-center flex-row justify-center space-x-2 ${
                  active 
                    ? 'bg-orange-500/10 border-orange-500' 
                    : 'bg-slate-900/40 border-slate-800'
                }`}
              >
                <Ionicons name={key === 'copper_sword' ? "shield-half" : "shirt-outline"} size={16} color={active ? "#f97316" : "#64748b"} />
                <Text className={`font-bold text-xs ml-1.5 ${active ? 'text-orange-400' : 'text-slate-400'}`}>{bp.name}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Interactive Anvil Visualization Panel */}
        <View className="bg-slate-900/30 border border-slate-800/80 rounded-3xl p-6 mb-5 items-center justify-center relative overflow-hidden">
          <View className="absolute right-4 top-4 opacity-5">
            <Ionicons name="hammer" size={100} color="#f97316" />
          </View>
          
          <View className="w-36 h-36 bg-slate-900 border border-slate-800 rounded-full items-center justify-center shadow-lg my-3">
            <Ionicons 
              name={selectedBlueprint === 'copper_sword' ? "hammer" : "construct"} 
              size={64} 
              color="#fb923c" 
            />
          </View>
          
          <Text className="text-white font-black text-lg text-center mt-1">{currentBlueprint.name}</Text>
          <View className="bg-orange-500/10 border border-orange-500/20 px-3 py-1 rounded-full mt-2 flex-row items-center space-x-1">
            <Ionicons name="flash" size={12} color="#fb923c" />
            <Text className="text-xs text-orange-400 font-extrabold uppercase tracking-wide ml-1">
              {currentBlueprint.boost}
            </Text>
          </View>
          
          <Text className="text-slate-400 text-xs text-center mt-3 leading-5 px-4">
            {currentBlueprint.description}
          </Text>
        </View>

        {/* Ingredients Matrix */}
        <Text className="text-slate-500 font-bold text-[10px] uppercase tracking-widest mb-2 px-1">Required Ingredients</Text>
        
        <View className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 mb-6">
          {currentBlueprint.ingredients.map((ing, index) => {
            const { owned, met } = getIngredientStatus(ing);
            return (
              <View 
                key={ing.id} 
                className={`flex-row justify-between items-center py-2.5 ${
                  index > 0 ? 'border-t border-slate-800/60' : ''
                }`}
              >
                <View className="flex-row items-center space-x-2.5">
                  <View className={`p-1.5 rounded-lg ${met ? 'bg-emerald-500/10' : 'bg-slate-800'}`}>
                    <Ionicons 
                      name={ing.id === 'copper_ore' ? "cube-outline" : ing.id === 'wood' ? "leaf-outline" : "skull-outline"} 
                      size={14} 
                      color={met ? "#10b981" : "#475569"} 
                    />
                  </View>
                  <Text className="text-slate-300 font-medium text-xs ml-2">{ing.name}</Text>
                </View>
                
                <View className="flex-row items-center space-x-1.5">
                  <Text className={`font-mono text-xs font-bold ${met ? 'text-emerald-400' : 'text-slate-500'}`}>
                    {owned} / {ing.amountNeeded}
                  </Text>
                  <Ionicons 
                    name={met ? "checkmark-circle" : "close-circle"} 
                    size={14} 
                    color={met ? "#10b981" : "#ef4444"} 
                    className="ml-1"
                  />
                </View>
              </View>
            );
          })}
        </View>

        {/* Forge Operation CTA */}
        <View className="mb-4">
          <View className="flex-row justify-between items-center mb-3 px-1">
            <Text className="text-slate-400 text-xs">Smithing level:</Text>
            <Text className="text-orange-400 font-bold text-xs">Level {skills.smithing.level}</Text>
          </View>
          
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={handleForge}
            className="bg-orange-500 rounded-2xl py-4 flex-row items-center justify-center space-x-2 border border-orange-400 shadow-md active:bg-orange-600"
          >
            <Ionicons name="hammer" size={18} color="white" />
            <Text className="text-white font-extrabold text-base ml-2">Forge Equipment</Text>
          </TouchableOpacity>
        </View>

      </ScrollView>
    </View>
  );
}
