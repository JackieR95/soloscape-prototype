import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import GameEngine from './GameEngine';

const GameContext = createContext(null);

export function GameProvider({ children }) {
  const engineRef = useRef(new GameEngine());
  
  // React state mirroring the engine state to force component re-renders
  const [gameState, setGameState] = useState({
    player: {
      health: engineRef.current.player.health,
      maxHealth: engineRef.current.player.maxHealth,
      stamina: engineRef.current.player.stamina,
      maxStamina: engineRef.current.player.maxStamina,
      gold: engineRef.current.player.gold,
      equippedWeapon: engineRef.current.player.equippedWeapon,
      equippedArmor: engineRef.current.player.equippedArmor,
      attackPower: engineRef.current.player.getAttackPower(),
      defense: engineRef.current.player.getDefense(),
    },
    inventory: {
      items: { ...engineRef.current.inventory.items },
    },
    skills: {
      woodcutting: {
        level: engineRef.current.skills.woodcutting.level,
        xp: engineRef.current.skills.woodcutting.xp,
        xpNeeded: engineRef.current.skills.woodcutting.xpNeeded,
      },
      mining: {
        level: engineRef.current.skills.mining.level,
        xp: engineRef.current.skills.mining.xp,
        xpNeeded: engineRef.current.skills.mining.xpNeeded,
      },
      combat: {
        level: engineRef.current.skills.combat.level,
        xp: engineRef.current.skills.combat.xp,
        xpNeeded: engineRef.current.skills.combat.xpNeeded,
      },
      smithing: {
        level: engineRef.current.skills.smithing.level,
        xp: engineRef.current.skills.smithing.xp,
        xpNeeded: engineRef.current.skills.smithing.xpNeeded,
      },
      alchemy: {
        level: engineRef.current.skills.alchemy.level,
        xp: engineRef.current.skills.alchemy.xp,
        xpNeeded: engineRef.current.skills.alchemy.xpNeeded,
      },
    },
    blacksmithUnlocked: engineRef.current.blacksmithUnlocked,
    alchemyUnlocked: engineRef.current.alchemyUnlocked,
    activeActivity: engineRef.current.activeActivity,
    activeProgress: engineRef.current.activeProgress,
    activeMonster: engineRef.current.activeMonster,
    monsterCurrentHp: engineRef.current.monsterCurrentHp,
    monsters: engineRef.current.monsters,
  });

  useEffect(() => {
    const engine = engineRef.current;

    // Listen for engine ticks/state changes and propagate to React state
    const updateListener = (eng) => {
      setGameState({
        player: {
          health: eng.player.health,
          maxHealth: eng.player.maxHealth,
          stamina: eng.player.stamina,
          maxStamina: eng.player.maxStamina,
          gold: eng.player.gold,
          equippedWeapon: eng.player.equippedWeapon,
          equippedArmor: eng.player.equippedArmor,
          attackPower: eng.player.getAttackPower(),
          defense: eng.player.getDefense(),
        },
        inventory: {
          items: { ...eng.inventory.items },
        },
        skills: {
          woodcutting: {
            level: eng.skills.woodcutting.level,
            xp: eng.skills.woodcutting.xp,
            xpNeeded: eng.skills.woodcutting.xpNeeded,
          },
          mining: {
            level: eng.skills.mining.level,
            xp: eng.skills.mining.xp,
            xpNeeded: eng.skills.mining.xpNeeded,
          },
          combat: {
            level: eng.skills.combat.level,
            xp: eng.skills.combat.xp,
            xpNeeded: eng.skills.combat.xpNeeded,
          },
          smithing: {
            level: eng.skills.smithing.level,
            xp: eng.skills.smithing.xp,
            xpNeeded: eng.skills.smithing.xpNeeded,
          },
          alchemy: {
            level: eng.skills.alchemy.level,
            xp: eng.skills.alchemy.xp,
            xpNeeded: eng.skills.alchemy.xpNeeded,
          },
        },
        blacksmithUnlocked: eng.blacksmithUnlocked,
        alchemyUnlocked: eng.alchemyUnlocked,
        activeActivity: eng.activeActivity,
        activeProgress: eng.activeProgress,
        activeMonster: eng.activeMonster,
        monsterCurrentHp: eng.monsterCurrentHp,
        monsters: eng.monsters,
      });
    };

    engine.addListener(updateListener);

    // Run active game loop ticks (5 ticks per second = every 200ms)
    const tickInterval = setInterval(() => {
      engine.tick(200);
    }, 200);

    return () => {
      engine.removeListener(updateListener);
      clearInterval(tickInterval);
    };
  }, []);

  // Expose engine methods wrapped in dispatching logic
  const actions = {
    startActivity: (activity) => engineRef.current.startActivity(activity),
    stopActivity: () => engineRef.current.stopActivity(),
    clickActive: () => engineRef.current.clickActive(),
    unlockBlacksmith: () => engineRef.current.unlockBlacksmith(),
    unlockAlchemy: () => engineRef.current.unlockAlchemy(),
    forgeItem: (itemId) => engineRef.current.forgeItem(itemId),
    brewPotion: (potionId) => engineRef.current.brewPotion(potionId),
    consumePotion: (potionId) => engineRef.current.consumePotion(potionId),
    selectMonster: (monsterKey) => engineRef.current.selectMonster(monsterKey),
    resetGame: () => engineRef.current.resetGame(),
    saveState: () => engineRef.current.saveState(),
  };

  return (
    <GameContext.Provider value={{ state: gameState, actions }}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
}
