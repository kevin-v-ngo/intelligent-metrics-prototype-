import { TsdumpDB } from '../types/index.js';

/**
 * Simple in-memory store for the current tsdump dataset
 * (single user, local app - no need for complex session management)
 */
class TsdumpStore {
  private currentDB: TsdumpDB | null = null;

  setDB(db: TsdumpDB): void {
    this.currentDB = db;
  }

  getDB(): TsdumpDB | null {
    return this.currentDB;
  }

  hasDB(): boolean {
    return this.currentDB !== null;
  }

  clear(): void {
    this.currentDB = null;
  }
}

export const tsdumpStore = new TsdumpStore();
