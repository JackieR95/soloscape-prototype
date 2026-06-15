export default class Player {
  constructor(data = {}) {
    this.health = data.health !== undefined ? data.health : 100;
    this.maxHealth = data.maxHealth || 100;
    this.stamina = data.stamina !== undefined ? data.stamina : 100;
    this.maxStamina = data.maxStamina || 100;
    this.gold = data.gold || 0;
    this.equippedWeapon = data.equippedWeapon || null; // e.g., 'copper_sword'
    this.equippedArmor = data.equippedArmor || null; // e.g., 'plate_armor'
  }

  takeDamage(amount) {
    const defense = this.getDefense();
    const actualDamage = Math.max(1, amount - defense);
    this.health = Math.max(0, this.health - actualDamage);
    return actualDamage;
  }

  heal(amount) {
    this.health = Math.min(this.maxHealth, this.health + amount);
  }

  restoreStamina(amount) {
    this.stamina = Math.min(this.maxStamina, this.stamina + amount);
  }

  consumeStamina(amount) {
    if (this.stamina >= amount) {
      this.stamina -= amount;
      return true;
    }
    return false;
  }

  regenerate(seconds = 1) {
    // Regenerate health and stamina slightly over time
    if (this.health < this.maxHealth) {
      this.health = Math.min(this.maxHealth, this.health + 1 * seconds);
    }
    if (this.stamina < this.maxStamina) {
      this.stamina = Math.min(this.maxStamina, this.stamina + 5 * seconds);
    }
  }

  equip(itemId, slot) {
    let oldItem = null;
    if (slot === 'weapon') {
      oldItem = this.equippedWeapon;
      this.equippedWeapon = itemId;
    } else if (slot === 'armor') {
      oldItem = this.equippedArmor;
      this.equippedArmor = itemId;
    }
    return oldItem;
  }

  unequip(slot) {
    let oldItem = null;
    if (slot === 'weapon') {
      oldItem = this.equippedWeapon;
      this.equippedWeapon = null;
    } else if (slot === 'armor') {
      oldItem = this.equippedArmor;
      this.equippedArmor = null;
    }
    return oldItem;
  }

  getAttackPower() {
    let base = 5;
    if (this.equippedWeapon === 'copper_sword') base += 10;
    if (this.equippedWeapon === 'steel_claymore') base += 25;
    return base;
  }

  getDefense() {
    let base = 0;
    if (this.equippedArmor === 'plate_armor') base += 5;
    if (this.equippedArmor === 'dragon_scale') base += 15;
    return base;
  }

  toJSON() {
    return {
      health: this.health,
      maxHealth: this.maxHealth,
      stamina: this.stamina,
      maxStamina: this.maxStamina,
      gold: this.gold,
      equippedWeapon: this.equippedWeapon,
      equippedArmor: this.equippedArmor,
    };
  }
}
