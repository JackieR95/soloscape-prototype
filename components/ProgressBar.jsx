import React from 'react';
import { View, Text } from 'react-native';

export default function ProgressBar({ progress, color = '#6366f1', label = '' }) {
  const percent = Math.min(100, Math.max(0, progress));
  
  return (
    <View className="w-full my-2">
      {label ? (
        <View className="flex-row justify-between mb-1 px-1">
          <Text className="text-slate-300 font-bold text-xs uppercase tracking-wider">{label}</Text>
          <Text className="text-slate-300 font-mono font-bold text-xs">{Math.round(percent)}%</Text>
        </View>
      ) : null}
      
      <View className="h-4 w-full bg-slate-900 rounded-full overflow-hidden border border-slate-800 p-0.5">
        <View 
          className="h-full rounded-full" 
          style={{ 
            width: `${percent}%`, 
            backgroundColor: color,
            shadowColor: color,
            shadowOffset: { width: 0, height: 0 },
            shadowOpacity: 0.5,
            shadowRadius: 4,
            elevation: 2,
          }} 
        />
      </View>
    </View>
  );
}
