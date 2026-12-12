import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { api } from '../services/api';
import {
  clearAllLocalData,
  getActiveMapId,
  loadActivities,
  loadLocalMaps,
  loadSettings,
  pushActivity,
  removeLocalMap,
  saveLocalMaps,
  saveSettings,
  setActiveMapId,
  upsertLocalMap,
} from '../services/storage';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [maps, setMaps] = useState(() => loadLocalMaps());
  const [activeMapId, setActiveIdState] = useState(() => getActiveMapId());
  const [activities, setActivities] = useState(() => loadActivities());
  const [settings, setSettingsState] = useState(() => loadSettings());
  const [apiOnline, setApiOnline] = useState(true);
  const [loadingMaps, setLoadingMaps] = useState(false);
  const [toasts, setToasts] = useState([]);

  const notify = useCallback((message, type = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const recordActivity = useCallback((action, title, type = 'info') => {
    const next = pushActivity(action, title, type);
    setActivities(next);
  }, []);

  const syncWithBackend = useCallback(async () => {
    setLoadingMaps(true);
    try {
      await api.health();
      setApiOnline(true);
      const res = await api.listMindMaps();
      const serverMaps = res.mindmaps || [];
      const localMaps = loadLocalMaps();

      // Merge any local-only maps into backend seamlessly
      const serverIds = new Set(serverMaps.map((m) => m.id));
      const localOnly = localMaps.filter((m) => !serverIds.has(m.id));
      for (const item of localOnly) {
        try {
          await api.saveMindMap(item);
        } catch {
          // Ignore single sync error
        }
      }

      const finalRes = localOnly.length > 0 ? await api.listMindMaps() : res;
      const merged = finalRes.mindmaps || serverMaps;
      setMaps(merged);
      saveLocalMaps(merged);
    } catch {
      setApiOnline(false);
    } finally {
      setLoadingMaps(false);
    }
  }, []);

  useEffect(() => {
    syncWithBackend();
  }, [syncWithBackend]);

  const setActiveMap = useCallback((mapId) => {
    setActiveIdState(mapId);
    setActiveMapId(mapId);
  }, []);

  const activeMap = useMemo(() => {
    if (!maps.length) return null;
    return maps.find((m) => m.id === activeMapId) || maps[0];
  }, [maps, activeMapId]);

  const generateMap = useCallback(
    async ({ topic, subject, difficulty }) => {
      const res = await api.generateMindMap({ topic, subject, difficulty });
      const generated = res.mindmap;
      // Save immediately to backend + localStorage
      let saved = generated;
      try {
        const saveRes = await api.saveMindMap(generated);
        saved = saveRes.mindmap || generated;
        setApiOnline(true);
      } catch {
        setApiOnline(false);
      }
      const nextMaps = upsertLocalMap(saved);
      setMaps(nextMaps);
      setActiveMap(saved.id);
      recordActivity('Generated mind map', saved.title, 'generate');
      return saved;
    },
    [recordActivity, setActiveMap]
  );

  const saveMap = useCallback(
    async (mindmap, silent = false) => {
      const updatedLocal = {
        ...mindmap,
        updatedAt: new Date().toISOString(),
      };
      let persisted = updatedLocal;
      try {
        const res = await api.saveMindMap(updatedLocal);
        persisted = res.mindmap || updatedLocal;
        setApiOnline(true);
      } catch {
        setApiOnline(false);
      }
      const nextMaps = upsertLocalMap(persisted);
      setMaps(nextMaps);
      if (!silent) {
        recordActivity('Saved mind map', persisted.title, 'save');
        notify(`Saved "${persisted.title}"`);
      }
      return persisted;
    },
    [notify, recordActivity]
  );

  const renameMap = useCallback(
    async (mapId, newTitle) => {
      const trimmed = newTitle.trim();
      if (!trimmed) return;
      const target = maps.find((m) => m.id === mapId);
      if (!target) return;

      let updated = { ...target, title: trimmed, updatedAt: new Date().toISOString() };
      try {
        const res = await api.updateMindMap(mapId, { title: trimmed });
        updated = res.mindmap || updated;
        setApiOnline(true);
      } catch {
        setApiOnline(false);
      }
      setMaps(upsertLocalMap(updated));
      recordActivity('Renamed mind map', trimmed, 'edit');
      notify('Mind map renamed');
    },
    [maps, notify, recordActivity]
  );

  const deleteMap = useCallback(
    async (mapId) => {
      const target = maps.find((m) => m.id === mapId);
      try {
        await api.deleteMindMap(mapId);
        setApiOnline(true);
      } catch {
        setApiOnline(false);
      }
      const remaining = removeLocalMap(mapId);
      setMaps(remaining);
      if (activeMapId === mapId) {
        setActiveMap(remaining[0]?.id || '');
      }
      if (target) {
        recordActivity('Deleted mind map', target.title, 'delete');
        notify(`Deleted "${target.title}"`, 'info');
      }
    },
    [activeMapId, maps, notify, recordActivity, setActiveMap]
  );

  const updateSettings = useCallback(
    (partial) => {
      const next = saveSettings({ ...settings, ...partial });
      setSettingsState(next);
      notify('Settings saved');
    },
    [notify, settings]
  );

  const clearWorkspaceCache = useCallback(() => {
    clearAllLocalData();
    setMaps([]);
    setActivities([]);
    setActiveMap('');
    notify('Local cache cleared', 'info');
  }, [notify, setActiveMap]);

  const value = {
    maps,
    activeMap,
    activeMapId,
    setActiveMap,
    activities,
    settings,
    updateSettings,
    apiOnline,
    loadingMaps,
    syncWithBackend,
    generateMap,
    saveMap,
    renameMap,
    deleteMap,
    recordActivity,
    clearWorkspaceCache,
    toasts,
    notify,
    dismissToast,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
