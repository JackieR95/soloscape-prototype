import Player from './Player';
import Inventory from './Inventory';
import Skills from './Skills';

// Helper for localStorage fallback in React Native (safely checks for Web/node environments)
const getStorage = () => {
  if (typeof window !== 'undefined' && window.localStorage) {
    return window.localStorage;
  }
  return null;
};

export default class GameEngine {
  constructor(listeners = []) {
    this.listeners = listeners;
    this.player = new Player();
    this.inventory = new Inventory();
    this.skills = new Skills();
    
    // Unlock conditions
    this.blacksmithUnlocked = false;
    this.alchemyUnlocked = false;

    // Active task tracking
    this.activeActivity = null; // 'woodcutting', 'mining', 'combat', null
    this.activeProgress = 0; // 0 to 100
    
    // Dungeon / Combat state
    this.activeMonster = 'rat';
    this.monsters = {
      rat: { name: 'Cave Rat', hp: 20, maxHp: 20, damage: 3, goldMin: 1, goldMax: 3, levelReq: 1 },
      goblin: { name: 'Goblin Scout', hp: 55, maxHp: 55, damage: 7, goldMin: 4, goldMax: 9, levelReq: 3 },
      skeleton: { name: 'Skeleton Warrior', hp: 120, maxHp: 120, damage: 15, goldMin: 10, goldMax: 20, levelReq: 6 },
    };
    this.monsterCurrentHp = 20;
    this.combatCooldown = 0; // Ticks until next auto-attack
    this.monsterAttackCooldown = 0;

    // Load saved data if any
    this.loadState();
  }

  addListener(listener) {
    this.listeners.push(listener);
  }

  removeListener(listener) {
    this.listeners = this.listeners.filter(l => l !== listener);
  }

  notifyListeners() {
    this.listeners.forEach(listener => {
      try {
        listener(this);
      } catch (e) {
        console.error("Listener error:", e);
      }
    });
  }

  // Master update loop tick (e.g., called every 200ms)
  tick(ms = 200) {
    const seconds = ms / 1000;
    
    // 1. Regenerate player stats passively
    this.player.regenerate(seconds);

    // 2. Active tasks progress
    if (this.activeActivity === 'woodcutting') {
      // Speed scales with woodcutting skill level
      const skillBonus = 1 + (this.skills.woodcutting.level - 1) * 0.1;
      this.activeProgress += 10 * skillBonus * seconds * 5; // Takes ~2 seconds base
      if (this.activeProgress >= 100) {
        this.activeProgress = 0;
        this.harvestWood();
      }
    } else if (this.activeActivity === 'mining') {
      const skillBonus = 1 + (this.skills.mining.level - 1) * 0.1;
      this.activeProgress += 8 * skillBonus * seconds * 5; // Takes ~2.5 seconds base
      if (this.activeProgress >= 100) {
        this.activeProgress = 0;
        this.harvestOre();
      }
    } else if (this.activeActivity === 'combat') {
      this.simulateCombat(seconds);
    }

    // Auto save state occasionally
    this.notifyListeners();
  }

  startActivity(activity) {
    if (this.activeActivity === activity) return;
    this.activeActivity = activity;
    this.activeProgress = 0;
    
    if (activity === 'combat') {
      this.resetMonster();
    }
    
    this.notifyListeners();
    this.saveState();
  }

  stopActivity() {
    this.activeActivity = null;
    this.activeProgress = 0;
    this.notifyListeners();
    this.saveState();
  }

  // Manual clicking helps fill progress bars and rewards active play
  clickActive() {
    if (this.activeActivity === 'woodcutting') {
      // Woodcutting click: add 15% progress + instantly gain a chance at wood
      this.activeProgress = Math.min(99.9, this.activeProgress + 15);
      this.skills.woodcutting.addXp(2);
      if (Math.random() < 0.3) {
        this.inventory.addItem('wood', 1);
      }
    } else if (this.activeActivity === 'mining') {
      // Mining click: add 15% progress + instantly gain a chance at copper ore
      this.activeProgress = Math.min(99.9, this.activeProgress + 15);
      this.skills.mining.addXp(2);
      if (Math.random() < 0.3) {
        this.inventory.addItem('copper_ore', 1);
      }
    } else if (this.activeActivity === 'combat') {
      // Combat manual click: Deal player attack instantly, costing stamina
      if (this.player.consumeStamina(4)) {
        this.dealDamageToMonster(this.player.getAttackPower());
      }
    }
    this.notifyListeners();
  }

  harvestWood() {
    this.inventory.addItem('wood', 1);
    const xpGained = 15;
    const leveledUp = this.skills.woodcutting.addXp(xpGained);
    this.notifyListeners();
  }

  harvestOre() {
    this.inventory.addItem('copper_ore', 1);
    const xpGained = 18;
    const leveledUp = this.skills.mining.addXp(xpGained);
    this.notifyListeners();
  }

  // Combat system
  selectMonster(monsterKey) {
    if (this.monsters[monsterKey]) {
      const monster = this.monsters[monsterKey];
      if (this.skills.combat.level >= monster.levelReq) {
        this.activeMonster = monsterKey;
        this.resetMonster();
        this.notifyListeners();
      }
    }
  }

  resetMonster() {
    const monster = this.monsters[this.activeMonster];
    this.monsterCurrentHp = monster.hp;
    this.combatCooldown = 0;
    this.monsterAttackCooldown = 0.5; // Monster attacks first soon
  }

  dealDamageToMonster(amount) {
    this.monsterCurrentHp = Math.max(0, this.monsterCurrentHp - amount);
    if (this.monsterCurrentHp <= 0) {
      this.defeatMonster();
    }
  }

  simulateCombat(seconds) {
    // Check if player is dead
    if (this.player.health <= 0) {
      this.stopActivity();
      this.player.health = 15; // Set to small health
      return;
    }

    // Auto-attack tick timers
    this.combatCooldown += seconds;
    this.monsterAttackCooldown += seconds;

    // Player auto attacks every 1.5 seconds
    if (this.combatCooldown >= 1.5) {
      this.combatCooldown = 0;
      this.dealDamageToMonster(Math.floor(this.player.getAttackPower() * 0.6)); // Auto attack deals 60% damage
    }

    // Monster attacks player
    const monster = this.monsters[this.activeMonster];
    // Attack rate: Cave Rat every 2s, Goblin every 1.8s, Skeleton every 2.2s
    let attackInterval = 2.0;
    if (this.activeMonster === 'goblin') attackInterval = 1.8;
    if (this.activeMonster === 'skeleton') attackInterval = 2.2;

    if (this.monsterAttackCooldown >= attackInterval) {
      this.monsterAttackCooldown = 0;
      const dmg = monster.damage;
      this.player.takeDamage(dmg);
    }
  }

  defeatMonster() {
    const monster = this.monsters[this.activeMonster];
    
    // Loot calculations
    const goldEarned = Math.floor(Math.random() * (monster.goldMax - monster.goldMin + 1)) + monster.goldMin;
    this.player.gold += goldEarned;

    // Item drops
    if (this.activeMonster === 'rat') {
      if (Math.random() < 0.6) this.inventory.addItem('herb', 1);
      if (Math.random() < 0.4) this.inventory.addItem('bone', 1);
    } else if (this.activeMonster === 'goblin') {
      this.inventory.addItem('bone', 1);
      if (Math.random() < 0.7) this.inventory.addItem('herb', 1);
      if (Math.random() < 0.2) this.inventory.addItem('health_potion', 1);
    } else if (this.activeMonster === 'skeleton') {
      this.inventory.addItem('bone', 2);
      if (Math.random() < 0.4) this.inventory.addItem('herb', 2);
    }

    // XP gained based on monster strength
    let xpGained = 20;
    if (this.activeMonster === 'goblin') xpGained = 45;
    if (this.activeMonster === 'skeleton') xpGained = 110;

    this.skills.combat.addXp(xpGained);
    this.resetMonster();
    this.notifyListeners();
  }

  // Building / Unlocks
  unlockBlacksmith() {
    if (this.blacksmithUnlocked) return true;
    if (this.inventory.removeItem('wood', 10) && this.inventory.removeItem('copper_ore', 5)) {
      this.blacksmithUnlocked = true;
      this.skills.smithing.addXp(50);
      this.notifyListeners();
      this.saveState();
      return true;
    }
    return false;
  }

  unlockAlchemy() {
    if (this.alchemyUnlocked) return true;
    if (this.inventory.removeItem('herb', 5) && this.inventory.removeItem('bone', 5)) {
      this.alchemyUnlocked = true;
      this.skills.alchemy.addXp(50);
      this.notifyListeners();
      this.saveState();
      return true;
    }
    return false;
  }

  // Crafting Blacksmith
  forgeItem(itemId) {
    if (!this.blacksmithUnlocked) return false;

    if (itemId === 'copper_sword') {
      // Needs 15 copper ore and 10 wood
      if (this.inventory.hasItem('copper_ore', 15) && this.inventory.hasItem('wood', 10)) {
        this.inventory.removeItem('copper_ore', 15);
        this.inventory.removeItem('wood', 10);
        this.inventory.addItem('copper_sword', 1);
        this.skills.smithing.addXp(80);
        
        // Auto-equip if better
        if (!this.player.equippedWeapon) {
          this.player.equip('copper_sword', 'weapon');
        }
        
        this.notifyListeners();
        this.saveState();
        return true;
      }
    } else if (itemId === 'plate_armor') {
      // Needs 25 copper ore and 5 bones
      if (this.inventory.hasItem('copper_ore', 25) && this.inventory.hasItem('bone', 5)) {
        this.inventory.removeItem('copper_ore', 25);
        this.inventory.removeItem('bone', 5);
        this.inventory.addItem('plate_armor', 1);
        this.skills.smithing.addXp(120);

        if (!this.player.equippedArmor) {
          this.player.equip('plate_armor', 'armor');
        }

        this.notifyListeners();
        this.saveState();
        return true;
      }
    }
    return false;
  }

  // Alchemy Potion Brewing
  brewPotion(potionId) {
    if (!this.alchemyUnlocked) return false;

    if (potionId === 'health_potion') {
      // Needs 3 herbs and 1 bone
      if (this.inventory.hasItem('herb', 3) && this.inventory.hasItem('bone', 1)) {
        this.inventory.removeItem('herb', 3);
        this.inventory.removeItem('bone', 1);
        this.inventory.addItem('health_potion', 1);
        this.skills.alchemy.addXp(40);
        this.notifyListeners();
        this.saveState();
        return true;
      }
    } else if (potionId === 'stamina_potion') {
      // Needs 2 herbs and 2 bones
      if (this.inventory.hasItem('herb', 2) && this.inventory.hasItem('bone', 2)) {
        this.inventory.removeItem('herb', 2);
        this.inventory.removeItem('bone', 2);
        this.inventory.addItem('stamina_potion', 1);
        this.skills.alchemy.addXp(40);
        this.notifyListeners();
        this.saveState();
        return true;
      }
    }
    return false;
  }

  consumePotion(potionId) {
    if (this.inventory.hasItem(potionId, 1)) {
      if (potionId === 'health_potion') {
        if (this.player.health >= this.player.maxHealth) return false;
        this.inventory.removeItem('health_potion', 1);
        this.player.heal(50);
      } else if (potionId === 'stamina_potion') {
        if (this.player.stamina >= this.player.maxStamina) return false;
        this.inventory.removeItem('stamina_potion', 1);
        this.player.restoreStamina(50);
      }
      this.notifyListeners();
      this.saveState();
      return true;
    }
    return false;
  }

  resetGame() {
    this.player = new Player();
    this.inventory = new Inventory();
    this.skills = new Skills();
    this.blacksmithUnlocked = false;
    this.alchemyUnlocked = false;
    this.activeActivity = null;
    this.activeProgress = 0;
    this.activeMonster = 'rat';
    this.resetMonster();
    this.notifyListeners();
    this.saveState();
  }

  // State Persistence
  saveState() {
    const storage = getStorage();
    if (storage) {
      try {
        const state = {
          player: this.player.toJSON(),
          inventory: this.inventory.toJSON(),
          skills: this.skills.toJSON(),
          blacksmithUnlocked: this.blacksmithUnlocked,
          alchemyUnlocked: this.alchemyUnlocked,
          activeMonster: this.activeMonster,
        };
        storage.setItem('soloscape_save_v1', JSON.stringify(state));
      } catch (e) {
        console.warn("Storage save failed", e);
      }
    }
  }

  loadState() {
    const storage = getStorage();
    if (storage) {
      try {
        const saved = storage.getItem('soloscape_save_v1');
        if (saved) {
          const state = JSON.parse(saved);
          if (state.player) this.player = new Player(state.player);
          if (state.inventory) this.inventory = new Inventory(state.inventory);
          if (state.skills) this.skills = new Skills(state.skills);
          this.blacksmithUnlocked = !!state.blacksmithUnlocked;
          this.alchemyUnlocked = !!state.alchemyUnlocked;
          if (state.activeMonster) this.activeMonster = state.activeMonster;
          this.resetMonster();
        }
      } catch (e) {
        console.warn("Storage load failed", e);
      }
    }
  }
}
