// Player Authentication, Profiles & Persistent Score System

export interface RunRecord {
  id: string;
  timestamp: string;
  heroClass: string;
  floorReached: number;
  score: number;
  outcome: 'VICTORY' | 'DEFEATED';
  deckSize: number;
  goldLeft: number;
}

export interface PlayerProfile {
  id: string;
  username: string;
  avatar: string;
  highScore: number;
  highestFloor: number;
  totalRuns: number;
  totalWins: number;
  totalBossesSlain: number;
  goldEarnedLifetime: number;
  vaultGold?: number;
  unlockedCards?: string[];
  joinedDate: string;
  lastPlayedDate: string;
  runHistory: RunRecord[];
  isLegend?: boolean;
}

export const NAME_MAX = 20;
const STORAGE_USERS_KEY = 'magic_spire_players_v1';
const STORAGE_CURRENT_USER_KEY = 'magic_spire_current_user_v1';

export const AVATAR_OPTIONS = [
  { id: 'arcanist', name: 'Aether Arcanist', url: '/portraits/player_arcanist.png?v=pix' },
  { id: 'templar', name: 'Solar Templar', url: '/portraits/player_templar.png?v=pix' },
  { id: 'berserker', name: 'Chaos Berserker', url: '/portraits/player_berserker.png?v=pix' },
  { id: 'wanderer', name: 'Planeswalker', url: '/portraits/player_default.png?v=pix' }
];

export const SPIRE_LEGENDS: PlayerProfile[] = [
  {
    id: 'legend_vaelen',
    username: 'Archmage Vaelen',
    avatar: '/portraits/player_arcanist.png?v=pix',
    highScore: 2450,
    highestFloor: 5,
    totalRuns: 14,
    totalWins: 12,
    totalBossesSlain: 28,
    goldEarnedLifetime: 3200,
    joinedDate: 'Ancient Era',
    lastPlayedDate: 'Spire Grand Champion',
    runHistory: [],
    isLegend: true
  },
  {
    id: 'legend_valora',
    username: 'High Templar Valora',
    avatar: '/portraits/player_templar.png?v=pix',
    highScore: 1890,
    highestFloor: 5,
    totalRuns: 11,
    totalWins: 8,
    totalBossesSlain: 20,
    goldEarnedLifetime: 2450,
    joinedDate: 'Solar Crusade',
    lastPlayedDate: 'Spire Paragon',
    runHistory: [],
    isLegend: true
  },
  {
    id: 'legend_kragmar',
    username: 'Warlord Kragmar',
    avatar: '/portraits/player_berserker.png?v=pix',
    highScore: 1540,
    highestFloor: 4,
    totalRuns: 9,
    totalWins: 5,
    totalBossesSlain: 15,
    goldEarnedLifetime: 1800,
    joinedDate: 'Blood Moon',
    lastPlayedDate: 'Spire Challenger',
    runHistory: [],
    isLegend: true
  },
  {
    id: 'legend_lyra',
    username: 'Swift Ranger Lyra',
    avatar: '/portraits/player_default.png?v=pix',
    highScore: 1120,
    highestFloor: 3,
    totalRuns: 7,
    totalWins: 3,
    totalBossesSlain: 9,
    goldEarnedLifetime: 1200,
    joinedDate: 'Verdant Wilds',
    lastPlayedDate: 'Spire Scout',
    runHistory: [],
    isLegend: true
  }
];

function loadAllUsers(): Record<string, PlayerProfile> {
  try {
    const raw = localStorage.getItem(STORAGE_USERS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch (e) {
    console.error('Failed to load users from localStorage', e);
    return {};
  }
}

function saveAllUsers(users: Record<string, PlayerProfile>) {
  try {
    localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(users));
  } catch (e) {
    console.error('Failed to save users to localStorage', e);
  }
}

export class AuthService {
  private currentUser: PlayerProfile;
  public onAuthChange?: (user: PlayerProfile) => void;

  constructor() {
    this.currentUser = this.loadOrInitCurrentUser();
  }

  private normalizeProfile(profile: PlayerProfile): PlayerProfile {
    if (typeof profile.vaultGold !== 'number') {
      profile.vaultGold = 150;
    }
    if (!Array.isArray(profile.unlockedCards)) {
      profile.unlockedCards = [];
    }
    return profile;
  }

  private createDefaultProfile(username: string = 'Wandering Mage', avatar: string = '/portraits/player_arcanist.png?v=pix'): PlayerProfile {
    return {
      id: `user_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      username,
      avatar,
      highScore: 0,
      highestFloor: 1,
      totalRuns: 0,
      totalWins: 0,
      totalBossesSlain: 0,
      goldEarnedLifetime: 0,
      vaultGold: 150,
      unlockedCards: [],
      joinedDate: new Date().toLocaleDateString(),
      lastPlayedDate: new Date().toLocaleDateString(),
      runHistory: []
    };
  }

  private loadOrInitCurrentUser(): PlayerProfile {
    try {
      const currentId = localStorage.getItem(STORAGE_CURRENT_USER_KEY);
      const allUsers = loadAllUsers();

      // Ensure legends exist
      for (const leg of SPIRE_LEGENDS) {
        if (!allUsers[leg.id]) {
          allUsers[leg.id] = leg;
        }
      }
      saveAllUsers(allUsers);

      if (currentId && allUsers[currentId] && !allUsers[currentId].isLegend) {
        return this.normalizeProfile(allUsers[currentId]);
      }

      // Check if any human user exists
      const humanUsers = Object.values(allUsers).filter(u => !u.isLegend);
      if (humanUsers.length > 0) {
        localStorage.setItem(STORAGE_CURRENT_USER_KEY, humanUsers[0].id);
        return this.normalizeProfile(humanUsers[0]);
      }
    } catch (e) {
      console.warn('Could not read user session', e);
    }

    // Create starter guest
    const guest = this.createDefaultProfile('Archmage Guest', '/portraits/player_arcanist.png?v=pix');
    const allUsers = loadAllUsers();
    for (const leg of SPIRE_LEGENDS) {
      allUsers[leg.id] = leg;
    }
    allUsers[guest.id] = guest;
    saveAllUsers(allUsers);
    try {
      localStorage.setItem(STORAGE_CURRENT_USER_KEY, guest.id);
    } catch {}
    return guest;
  }

  public getCurrentUser(): PlayerProfile {
    return this.normalizeProfile(this.currentUser);
  }

  public getVaultGold(): number {
    return this.getCurrentUser().vaultGold ?? 0;
  }

  public getUnlockedCards(): string[] {
    return [...(this.getCurrentUser().unlockedCards || [])];
  }

  public isCardUnlocked(cardKey: string): boolean {
    return (this.getCurrentUser().unlockedCards || []).includes(cardKey);
  }

  public addVaultGold(amount: number): number {
    if (amount <= 0) return this.getVaultGold();
    const user = this.getCurrentUser();
    user.vaultGold = (user.vaultGold ?? 0) + amount;
    const allUsers = loadAllUsers();
    allUsers[user.id] = user;
    saveAllUsers(allUsers);
    this.currentUser = user;
    this.onAuthChange?.(user);
    return user.vaultGold;
  }

  public purchaseCardUnlock(cardKey: string, cost: number): boolean {
    const user = this.getCurrentUser();
    const currentGold = user.vaultGold ?? 0;
    const unlocked = user.unlockedCards || [];
    if (unlocked.includes(cardKey)) return true;
    if (currentGold < cost) return false;
    user.vaultGold = currentGold - cost;
    user.unlockedCards = [...unlocked, cardKey];
    const allUsers = loadAllUsers();
    allUsers[user.id] = user;
    saveAllUsers(allUsers);
    this.currentUser = user;
    this.onAuthChange?.(user);
    return true;
  }

  public getHumanUsers(): PlayerProfile[] {
    const allUsers = loadAllUsers();
    return Object.values(allUsers).filter(u => !u.isLegend);
  }

  public login(username: string): PlayerProfile {
    const trimmed = username.trim();
    if (!trimmed) throw new Error('Username cannot be empty');

    const allUsers = loadAllUsers();
    const existing = Object.values(allUsers).find(u => u.username.toLowerCase() === trimmed.toLowerCase());

    if (existing) {
      this.normalizeProfile(existing);
      existing.lastPlayedDate = new Date().toLocaleDateString();
      allUsers[existing.id] = existing;
      saveAllUsers(allUsers);
      localStorage.setItem(STORAGE_CURRENT_USER_KEY, existing.id);
      this.currentUser = existing;
      this.onAuthChange?.(existing);
      return existing;
    }

    // Auto register if user does not exist
    return this.register(trimmed, '/portraits/player_arcanist.png?v=pix');
  }

  public rename(username: string): PlayerProfile {
    const trimmed = username.trim().slice(0, NAME_MAX);
    if (!trimmed) throw new Error('Username cannot be empty');
    const user = this.getCurrentUser();
    const allUsers = loadAllUsers();
    if (Object.values(allUsers).some(u => u.id !== user.id && u.username.toLowerCase() === trimmed.toLowerCase())) {
      throw new Error('That name is already taken');
    }
    user.username = trimmed;
    allUsers[user.id] = user;
    saveAllUsers(allUsers);
    this.currentUser = user;
    this.onAuthChange?.(user);
    return user;
  }

  public register(username: string, avatar: string): PlayerProfile {
    const trimmed = username.trim().slice(0, NAME_MAX);
    if (!trimmed) throw new Error('Username cannot be empty');

    const allUsers = loadAllUsers();
    const existing = Object.values(allUsers).find(u => u.username.toLowerCase() === trimmed.toLowerCase());
    if (existing) {
      this.normalizeProfile(existing);
      existing.avatar = avatar;
      existing.lastPlayedDate = new Date().toLocaleDateString();
      allUsers[existing.id] = existing;
      saveAllUsers(allUsers);
      localStorage.setItem(STORAGE_CURRENT_USER_KEY, existing.id);
      this.currentUser = existing;
      this.onAuthChange?.(existing);
      return existing;
    }

    const newProfile = this.createDefaultProfile(trimmed, avatar);
    allUsers[newProfile.id] = newProfile;
    saveAllUsers(allUsers);
    localStorage.setItem(STORAGE_CURRENT_USER_KEY, newProfile.id);
    this.currentUser = newProfile;
    this.onAuthChange?.(newProfile);
    return newProfile;
  }

  public recordRun(params: {
    heroClass: string;
    floorReached: number;
    score: number;
    outcome: 'VICTORY' | 'DEFEATED';
    deckSize: number;
    goldLeft: number;
  }): PlayerProfile {
    const user = this.currentUser;
    user.totalRuns += 1;
    if (params.outcome === 'VICTORY') user.totalWins += 1;
    if (params.floorReached > user.highestFloor) user.highestFloor = params.floorReached;
    if (params.score > user.highScore) user.highScore = params.score;
    user.totalBossesSlain += Math.max(0, params.floorReached - 1) + (params.outcome === 'VICTORY' ? 1 : 0);
    user.goldEarnedLifetime += params.goldLeft;
    user.lastPlayedDate = new Date().toLocaleDateString();

    const record: RunRecord = {
      id: `run_${Date.now()}`,
      timestamp: new Date().toLocaleString(),
      heroClass: params.heroClass,
      floorReached: params.floorReached,
      score: params.score,
      outcome: params.outcome,
      deckSize: params.deckSize,
      goldLeft: params.goldLeft
    };

    user.runHistory.unshift(record);
    if (user.runHistory.length > 20) user.runHistory.pop();

    const allUsers = loadAllUsers();
    allUsers[user.id] = user;
    saveAllUsers(allUsers);
    this.currentUser = user;
    this.onAuthChange?.(user);
    return user;
  }

  public getLeaderboard(): PlayerProfile[] {
    const allUsers = loadAllUsers();
    return Object.values(allUsers).sort((a, b) => b.highScore - a.highScore);
  }
}

export const auth = new AuthService();
