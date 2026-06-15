import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useGame } from '../../game/GameContext';

export default function PotionLabScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { state, actions } = useGame();
  const { inventory, skills } = state;

  const [selectedPotion, setSelectedPotion] = useState('health_potion');

  const recipes = {
    health_potion: {
      name: 'Health Potion',
      icon: 'flask',
      boost: 'Restores 50 Health',
      description: 'A glowing red elixir brewed from mountain herbs and ground bones. Quickly mends flesh.',
      ingredients: [
        { id: 'herb', name: 'Herbs', amountNeeded: 3 },
        { id: 'bone', name: 'Monster Bones', amountNeeded: 1 },
      ],
      craftedItem: 'health_potion',
    },
    stamina_potion: {
      name: 'Stamina Potion',
      icon: 'flash',
      boost: 'Restores 50 Stamina',
      description: 'A bright yellow tonic that restores energy and enables rapid combat attacks.',
      ingredients: [
        { id: 'herb', name: 'Herbs', amountNeeded: 2 },
        { id: 'bone', name: 'Monster Bones', amountNeeded: 2 },
      ],
      craftedItem: 'stamina_potion',
    },
  };

  const currentRecipe = recipes[selectedPotion];

  const handleBrew = () => {
    const success = actions.brewPotion(currentRecipe.craftedItem);
    if (success) {
      Alert.alert(
        "Potion Brewed!",
        `You successfully brewed a ${currentRecipe.name}! You can consume it from your Bag.`
      );
    } else {
      Alert.alert(
        "Insufficient Ingredients",
        "You do not possess the required resource counts to brew this potion."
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
          <Text className="text-white font-extrabold text-2xl">Alchemy Lab</Text>
          <Text className="text-slate-400 text-xs mt-0.5">Combine organic herbs and skeletal remains to concoct powerful utility potions.</Text>
        </View>

        {/* Recipe Selection Tabs */}
        <View className="flex-row space-x-3 mb-5">
          {Object.keys(recipes).map((key) => {
            const recipe = recipes[key];
            const active = selectedPotion === key;
            return (
              <TouchableOpacity
                key={key}
                activeOpacity={0.8}
                onPress={() => setSelectedPotion(key)}
                className={`flex-1 py-3 px-2 rounded-2xl border items-center flex-row justify-center space-x-2 ${
                  active 
                    ? 'bg-purple-500/10 border-purple-500' 
                    : 'bg-slate-900/40 border-slate-800'
                }`}
              >
                <Ionicons name="flask-outline" size={16} color={active ? "#a855f7" : "#64748b"} />
                <Text className={`font-bold text-xs ml-1.5 ${active ? 'text-purple-400' : 'text-slate-400'}`}>{recipe.name}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Cauldron Animation / Visuals */}
        <View className="bg-slate-900/30 border border-slate-800/80 rounded-3xl p-6 mb-5 items-center justify-center relative overflow-hidden">
          <View className="absolute right-4 top-4 opacity-5">
            <Ionicons name="beaker" size={100} color="#a855f7" />
          </View>
          
          <View className="w-36 h-36 bg-slate-900 border border-slate-800 rounded-full items-center justify-center shadow-lg my-3 relative">
            <Ionicons name="flask" size={64} color="#c084fc" />
            <View className="absolute -bottom-1 flex-row space-x-1.5">
              <View className="w-2 h-2 bg-purple-500 rounded-full animate-ping" />
              <View className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" />
            </View>
          </View>
          
          <Text className="text-white font-black text-lg text-center mt-1">{currentRecipe.name}</Text>
          <View className="bg-purple-500/10 border border-purple-500/20 px-3 py-1 rounded-full mt-2 flex-row items-center space-x-1">
            <Ionicons name="beaker-outline" size={12} color="#c084fc" />
            <Text className="text-xs text-purple-400 font-extrabold uppercase tracking-wide ml-1">
              {currentRecipe.boost}
            </Text>
          </View>
          
          <Text className="text-slate-400 text-xs text-center mt-3 leading-5 px-4">
            {currentRecipe.description}
          </Text>
        </View>

        {/* Required Ingredients */}
        <Text className="text-slate-500 font-bold text-[10px] uppercase tracking-widest mb-2 px-1">Brewing Formula</Text>
        
        <View className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 mb-6">
          {currentRecipe.ingredients.map((ing, index) => {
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
                      name={ing.id === 'herb' ? "leaf-outline" : "skull-outline"} 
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

        {/* Brew Operation CTA */}
        <View className="mb-4">
          <View className="flex-row justify-between items-center mb-3 px-1">
            <Text className="text-slate-400 text-xs">Alchemy Level:</Text>
            <Text className="text-purple-400 font-bold text-xs">Level {skills.alchemy.level}</Text>
          </View>
          
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={handleBrew}
            className="bg-purple-600 rounded-2xl py-4 flex-row items-center justify-center space-x-2 border border-purple-500 shadow-md active:bg-purple-700"
          >
            <Ionicons name="flask" size={18} color="white" />
            <Text className="text-white font-extrabold text-base ml-2">Brew Potion</Text>
          </TouchableOpacity>
        </View>

      </ScrollView>
    </View>
  );
}
