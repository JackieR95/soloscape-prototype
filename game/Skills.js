export class Skill {
  constructor(name, data = {}) {
    this.name = name;
    this.level = data.level || 1;
    this.xp = data.xp || 0;
    this.xpNeeded = this.calculateXpNeeded(this.level);
  }

  calculateXpNeeded(level) {
    // Standard exponential scale: Level 1 needs 100, Level 2 needs 130, Level 3 needs 169, etc.
    return Math.floor(100 * Math.pow(1.3, level - 1));
  }

  addXp(amount) {
    if (amount <= 0) return 0;
    this.xp += amount;
    let levelsGained = 0;
    while (this.xp >= this.xpNeeded) {
      this.xp -= this.xpNeeded;
      this.level += 1;
      this.xpNeeded = this.calculateXpNeeded(this.level);
      levelsGained += 1;
    }
    return levelsGained;
  }

  toJSON() {
    return {
      level: this.level,
      xp: this.xp,
    };
  }
}

export default class Skills {
  constructor(data = {}) {
    this.woodcutting = new Skill('Woodcutting', data.woodcutting);
    this.mining = new Skill('Mining', data.mining);
    this.combat = new Skill('Combat', data.combat);
    this.smithing = new Skill('Smithing', data.smithing);
    this.alchemy = new Skill('Alchemy', data.alchemy);
  }

  toJSON() {
    return {
      woodcutting: this.woodcutting.toJSON(),
      mining: this.mining.toJSON(),
      combat: this.combat.toJSON(),
      smithing: this.smithing.toJSON(),
      alchemy: this.alchemy.toJSON(),
    };
  }
}
