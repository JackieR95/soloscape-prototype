export default class Inventory {
  constructor(data = {}) {
    this.items = data.items || {
      wood: 0,
      copper_ore: 0,
      herb: 0,
      bone: 0,
      health_potion: 1, // Start with 1 health potion
      stamina_potion: 0,
    };
  }

  addItem(itemId, amount = 1) {
    if (amount <= 0) return;
    this.items[itemId] = (this.items[itemId] || 0) + amount;
  }

  removeItem(itemId, amount = 1) {
    if (amount <= 0) return true;
    const current = this.items[itemId] || 0;
    if (current >= amount) {
      this.items[itemId] = current - amount;
      return true;
    }
    return false;
  }

  hasItem(itemId, amount = 1) {
    return (this.items[itemId] || 0) >= amount;
  }

  getItemCount(itemId) {
    return this.items[itemId] || 0;
  }

  toJSON() {
    return {
      items: { ...this.items }
    };
  }
}
