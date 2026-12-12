const MAPS_KEY = 'mindmap_ai_maps_v1';
const ACTIVE_MAP_KEY = 'mindmap_ai_active_map_id_v1';
const ACTIVITY_KEY = 'mindmap_ai_activity_v1';
const SETTINGS_KEY = 'mindmap_ai_settings_v1';

const DEFAULT_SETTINGS = {
  studentName: 'Alex Rivera',
  major: 'Computer Science & AI',
  studyGoal: 'Master core systems & ML concepts before finals',
  themeId: 'midnight-violet',
  compactNodes: false,
  autoSave: true,
};

export function loadLocalMaps() {
  try {
    const raw = localStorage.getItem(MAPS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLocalMaps(maps) {
  try {
    localStorage.setItem(MAPS_KEY, JSON.stringify(maps));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function upsertLocalMap(mindmap) {
  const maps = loadLocalMaps();
  const idx = maps.findIndex((m) => m.id === mindmap.id);
  const next = [...maps];
  if (idx >= 0) {
    next[idx] = { ...next[idx], ...mindmap };
  } else {
    next.unshift(mindmap);
  }
  saveLocalMaps(next);
  return next;
}

export function removeLocalMap(mapId) {
  const maps = loadLocalMaps().filter((m) => m.id !== mapId);
  saveLocalMaps(maps);
  return maps;
}

export function getActiveMapId() {
  try {
    return localStorage.getItem(ACTIVE_MAP_KEY) || '';
  } catch {
    return '';
  }
}

export function setActiveMapId(mapId) {
  try {
    if (mapId) {
      localStorage.setItem(ACTIVE_MAP_KEY, mapId);
    } else {
      localStorage.removeItem(ACTIVE_MAP_KEY);
    }
  } catch {
    // Ignore
  }
}

export function loadActivities() {
  try {
    const raw = localStorage.getItem(ACTIVITY_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function pushActivity(action, title, type = 'info') {
  try {
    const existing = loadActivities();
    const entry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      action,
      title,
      type,
      timestamp: new Date().toISOString(),
    };
    const updated = [entry, ...existing].slice(0, 15);
    localStorage.setItem(ACTIVITY_KEY, JSON.stringify(updated));
    return updated;
  } catch {
    return [];
  }
}

export function loadSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings) {
  try {
    const merged = { ...DEFAULT_SETTINGS, ...settings };
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(merged));
    return merged;
  } catch {
    return settings;
  }
}

export function clearAllLocalData() {
  try {
    localStorage.removeItem(MAPS_KEY);
    localStorage.removeItem(ACTIVE_MAP_KEY);
    localStorage.removeItem(ACTIVITY_KEY);
  } catch {
    // Ignore
  }
}
