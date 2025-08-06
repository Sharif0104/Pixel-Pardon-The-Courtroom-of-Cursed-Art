
// storage.js - Storage Manager Module
// Handles localStorage, backup/restore, migration, and (optionally) GitHub Issues

const Storage = {
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      return false;
    }
  },
  get(key, fallback = null) {
    try {
      const val = localStorage.getItem(key);
      return val ? JSON.parse(val) : fallback;
    } catch (e) {
      return fallback;
    }
  },
  remove(key) {
    try {
      localStorage.removeItem(key);
      return true;
    } catch (e) {
      return false;
    }
  },
  backup() {
    const data = {};
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      data[key] = localStorage.getItem(key);
    }
    return JSON.stringify(data);
  },
  restore(json) {
    try {
      const data = JSON.parse(json);
      for (const key in data) {
        localStorage.setItem(key, data[key]);
      }
      return true;
    } catch (e) {
      return false;
    }
  },
  migrate(oldKey, newKey) {
    const data = this.get(oldKey);
    if (data !== null) {
      this.set(newKey, data);
      this.remove(oldKey);
      return true;
    }
    return false;
  }
  // GitHub Issues integration would go here (not implemented for pure frontend)
};

window.StorageManager = Storage;
