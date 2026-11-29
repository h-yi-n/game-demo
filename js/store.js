// 本地存档与成长系统
(function () {
  "use strict";
  const STORAGE_KEY = "oral-motor-game-profiles-v1";
  const LEGACY_KEY = "oral-motor-game-skeleton-progress-v1";
  const SLOT_IDS = ["A", "B", "C"];
  const LEVEL_THRESHOLDS = [0, 200, 500, 900, 1400, 2000, 2800, 3800, 5000, 6500];
  const SOURCES = ["hardware", "keyboard", "demo", "legacy", "unknown"];
  let saveStatus = { ok: true, code: "ready", message: "存档保存在当前浏览器" };
  let preserveUnreadableSave = false;
  let persistedDocument = null;
  const dirtyProfiles = new Set();
  let demoDefaultStatus = { code: "pending", profileId: null };

  function localDate(date) {
    return date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0") + "-" + String(date.getDate()).padStart(2, "0");
  }
  function sourceOf(session) {
    if (String(session.id || "").startsWith("all-clear-review-")) return "demo";
    return SOURCES.includes(session.source) ? session.source : "legacy";
  }
  function positive(value) { return Math.max(0, Number(value) || 0); }
  function isRecord(value) { return value !== null && typeof value === "object" && !Array.isArray(value); }

  function emptyData(id) {
    return {
      selectedSea: 0,
      cleared: [[false, false, false], [false, false, false], [false, false, false]],
      xp: 0,
      plays: {},
      sessions: [],
      totalCompletions: 0,
      sourceCounts: { hardware: 0, keyboard: 0, demo: 0, legacy: 0, unknown: 0 },
      claimedAchievements: [],
      claimedRewards: {},
      introSeen: false,
      unlockedSkins: [],
    };
  }

  function makeProfile(id) {
    const now = new Date().toISOString();
    return { id: id, name: "存档 0" + (SLOT_IDS.indexOf(id) + 1), createdAt: now, updatedAt: now, data: emptyData(id) };
  }

  function normalizeProfile(profile, id) {
    const base = makeProfile(id);
    const source = profile && typeof profile === "object" ? profile : {};
    const data = source.data && typeof source.data === "object" ? source.data : source;
    Object.assign(base, source, { id: id });
    base.name = typeof source.name === "string" ? source.name : base.name;
    base.createdAt = source.createdAt || base.createdAt;
    base.updatedAt = source.updatedAt || base.updatedAt;
    if (source.kind === "demo") base.kind = "demo";
    base.data = Object.assign(emptyData(id), data);
    base.data.cleared = [0, 1, 2].map(sea => [0, 1, 2].map(level => Boolean(data.cleared && data.cleared[sea] && data.cleared[sea][level])));
    base.data.xp = Math.max(0, Number(data.xp) || 0);
    base.data.plays = data.plays && typeof data.plays === "object" ? data.plays : {};
    base.data.sessions = Array.isArray(data.sessions) ? data.sessions.map(session => Object.assign({}, session, { source: sourceOf(session) })) : [];
    const played = Object.values(base.data.plays).reduce((sum, play) => sum + positive(play.completions), 0);
    base.data.totalCompletions = Math.max(positive(data.totalCompletions), played, base.data.sessions.length);
    const counts = {};
    SOURCES.forEach(sourceName => {
      const retained = base.data.sessions.filter(session => session.source === sourceName).length;
      counts[sourceName] = Math.max(retained, positive(data.sourceCounts && data.sourceCounts[sourceName]));
    });
    const knownCount = Object.values(counts).reduce((sum, value) => sum + value, 0);
    counts.legacy += Math.max(0, base.data.totalCompletions - knownCount);
    base.data.sourceCounts = counts;
    base.data.claimedAchievements = Array.isArray(data.claimedAchievements) ? data.claimedAchievements.slice() : [];
    base.data.claimedRewards = data.claimedRewards && typeof data.claimedRewards === "object" ? data.claimedRewards : {};
    base.data.introSeen = Boolean(data.introSeen);
    base.data.unlockedSkins = Array.isArray(data.unlockedSkins) ? data.unlockedSkins.slice() : [];
    return base;
  }

  function load() {
    let sawExistingData = false;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      sawExistingData = raw !== null;
      if (raw !== null) {
        const saved = JSON.parse(raw);
        if (!isRecord(saved) || !isRecord(saved.profiles) || Object.keys(saved.profiles).some(id => !SLOT_IDS.includes(id))) {
          throw new Error("Unrecognized saved profile format");
        }
        const profiles = {};
        SLOT_IDS.forEach(id => {
          const profile = saved.profiles[id];
          if (profile == null) return;
          if (!isRecord(profile) || ("data" in profile && !isRecord(profile.data))) throw new Error("Unrecognized saved profile");
          profiles[id] = normalizeProfile(profile, id);
        });
        persistedDocument = saved;
        return { activeId: profiles[saved.activeId] ? saved.activeId : SLOT_IDS.find(id => profiles[id]), profiles: profiles, allClearReviewVersion: Number(saved.allClearReviewVersion) || 0 };
      }
      const legacyRaw = localStorage.getItem(LEGACY_KEY);
      sawExistingData = legacyRaw !== null;
      if (legacyRaw === null) return { activeId: null, profiles: {}, allClearReviewVersion: 0 };
      const legacy = JSON.parse(legacyRaw);
      if (!isRecord(legacy)) throw new Error("Unrecognized legacy save format");
      const profile = makeProfile("A");
      if (legacy) {
        profile.data.selectedSea = Number(legacy.selectedSea) || 0;
        profile.data.cleared = legacy.cleared || profile.data.cleared;
        Object.keys(legacy).forEach(key => {
          if (!["selectedSea", "cleared"].includes(key)) profile.data[key] = legacy[key];
        });
      }
      return { activeId: "A", profiles: { A: normalizeProfile(profile, "A") }, allClearReviewVersion: 0 };
    } catch (error) {
      // A failed read cannot establish that the browser has no old save.
      preserveUnreadableSave = true;
      saveStatus = { ok: false, code: sawExistingData ? "unreadable" : "unavailable", message: sawExistingData ? "原有存档暂时无法读取，已保留原数据；本次操作不会覆盖它。" : "浏览器存储不可用，本次进度可能无法保存。" };
      return { activeId: null, profiles: {}, allClearReviewVersion: 0 };
    }
  }

  let state = load();
  function persist(profileChanged = true) {
    if (profileChanged) {
      state.profiles[state.activeId].updatedAt = new Date().toISOString();
      dirtyProfiles.add(state.activeId);
    }
    if (preserveUnreadableSave) return false;
    try {
      // Leave every untouched slot exactly as read, including older record fields.
      const profiles = Object.assign({}, persistedDocument && persistedDocument.profiles);
      SLOT_IDS.forEach(id => {
        if (state.profiles[id] && (!profiles[id] || dirtyProfiles.has(id))) profiles[id] = state.profiles[id];
      });
      const saved = Object.assign({}, persistedDocument, state, { profiles: profiles });
      localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
      persistedDocument = saved;
      dirtyProfiles.clear();
      saveStatus = { ok: true, code: "saved", message: "已保存在当前浏览器" };
    } catch (_) {
      saveStatus = { ok: false, code: "write-failed", message: "本次进度尚未保存，请在历史记录中导出备份后再关闭页面。" };
    }
    if (typeof window.dispatchEvent === "function" && typeof CustomEvent === "function") {
      window.dispatchEvent(new CustomEvent("save:status", { detail: Object.assign({}, saveStatus) }));
    }
    return saveStatus.ok;
  }
  /* Only a new or explicitly reset demo receives sample records. */
  function fillDemo(profile) {
    profile.name = "海域演示";
    profile.kind = "demo";
    const data = profile.data;
    const seaNames = ["珊瑚森林", "海流峡谷", "水晶洞穴"];
    const levelNames = ["海草迷宫", "缤纷珊瑚礁", "珊瑚迷宫", "湍急水流", "神秘漩涡", "潮汐之心", "水晶矿洞", "神秘商人", "水晶秘境"];
    const now = new Date();
    const currentWeekday = (now.getDay() + 6) % 7;
    data.cleared = [[true, true, true], [true, true, true], [true, true, true]];
    data.xp = 1170;
    data.plays = {};
    data.sessions = [];
    data.introSeen = true;
    for (let index = 0; index < 9; index += 1) {
      const id = index + 1;
      const seaIndex = Math.floor(index / 3);
      const levelIndex = index % 3;
      const daysAgo = Math.round((8 - index) * currentWeekday / 8);
      const completedAt = new Date(now);
      completedAt.setDate(now.getDate() - daysAgo);
      const date = localDate(completedAt);
      const mouthCount = 4 + index % 4;
      const resistCount = 3 + index % 3;
      const blowCount = 2 + index % 2;
      const actions = {
        mouth: { count: mouthCount, seconds: mouthCount * 5 },
        resist: { count: resistCount, seconds: resistCount * 6 },
        blow: { count: blowCount, seconds: blowCount * 4 },
      };
      const durationSec = actions.mouth.seconds + actions.resist.seconds + actions.blow.seconds;
      data.plays[id] = { completions: 1, bestStars: 3, firstClear: true, lastPlayedAt: completedAt.toISOString(), lastXp: 130 };
      data.sessions.push({
        id: "all-clear-review-" + id,
        date: date,
        weekday: "周" + "日一二三四五六"[completedAt.getDay()],
        completedAt: completedAt.toISOString(),
        seaIndex: seaIndex,
        levelIndex: levelIndex,
        sea: seaNames[seaIndex],
        level: levelNames[index],
        stars: 3,
        xp: 130,
        durationSec: durationSec,
        elapsedSec: durationSec + 20,
        source: "demo",
        status: "已完成",
        actions: actions,
      });
    }
    data.totalCompletions = 9;
    data.sourceCounts.demo = 9;
  }

  function selectDefaultDemo() {
    const existingId = SLOT_IDS.find(id => state.profiles[id] && state.profiles[id].kind === "demo");
    if (existingId) {
      state.activeId = existingId;
      demoDefaultStatus = { code: "existing", profileId: existingId };
      return;
    }
    const emptyId = SLOT_IDS.find(id => !state.profiles[id]);
    if (!emptyId) {
      demoDefaultStatus = { code: "slots-full", profileId: null };
      return;
    }
    const profile = makeProfile(emptyId);
    fillDemo(profile);
    state.profiles[emptyId] = profile;
    state.activeId = emptyId;
    const saved = persist();
    demoDefaultStatus = { code: saved ? "created" : "memory-only", profileId: emptyId };
  }

  function active() { return state.profiles[state.activeId]; }
  function update(mutator) {
    const profile = active();
    if (typeof mutator === "function") mutator(profile.data, profile);
    persist();
    return profile;
  }
  function levelFromXp(xp) {
    let level = 1;
    LEVEL_THRESHOLDS.forEach((threshold, index) => { if (xp >= threshold) level = index + 1; });
    const floor = LEVEL_THRESHOLDS[level - 1] || 0;
    const next = LEVEL_THRESHOLDS[level] || null;
    return { level: level, floor: floor, next: next, progress: next ? (xp - floor) / (next - floor) : 1 };
  }
  function playKey(seaIndex, levelIndex) { return seaIndex * 3 + levelIndex + 1; }
  function recordCompletion(input) {
    const seaIndex = input.seaIndex;
    const levelIndex = input.levelIndex;
    const stars = Math.max(1, Math.min(3, Number(input.stars) || 3));
    const key = playKey(seaIndex, levelIndex);
    const source = active().kind === "demo" ? "demo" : (SOURCES.includes(input.source) ? input.source : "unknown");
    const completedAt = new Date();
    update(data => {
      const previous = data.plays[key] || { completions: 0, bestStars: 0, firstClear: false };
      const firstClear = previous.completions === 0;
      const base = firstClear ? 100 : 30;
      const gained = base + stars * 10;
      data.xp += gained;
      data.totalCompletions += 1;
      data.sourceCounts[source] += 1;
      data.plays[key] = {
        completions: previous.completions + 1,
        bestStars: Math.max(previous.bestStars, stars),
        firstClear: true,
        lastPlayedAt: new Date().toISOString(),
        lastXp: gained,
      };
      data.sessions.push({
        id: "run-" + Date.now() + "-" + key,
        date: localDate(completedAt),
        completedAt: completedAt.toISOString(),
        seaIndex: seaIndex,
        levelIndex: levelIndex,
        sea: input.sea,
        level: input.level,
        stars: stars,
        xp: gained,
        durationSec: positive(input.durationSec),
        elapsedSec: input.elapsedSec != null && Number.isFinite(Number(input.elapsedSec)) ? positive(input.elapsedSec) : null,
        source: source,
        status: "已完成",
        actions: input.actions,
      });
      data.sessions = data.sessions.slice(-100);
    });
    return active().data.plays[key];
  }
  function claimAchievement(id, xp) {
    let claimed = false;
    update(data => {
      if (!data.claimedAchievements.includes(id)) {
        data.claimedAchievements.push(id);
        if (id === "skin-coral" || id === "skin-cyan") data.unlockedSkins.push(id);
        data.xp += Math.max(0, Number(xp) || 0);
        claimed = true;
      }
    });
    return claimed;
  }
  function claimReward(levelId, xp) {
    const id = Number(levelId);
    const rewardXp = { 3: 40, 6: 50, 9: 60 }[id];
    const current = active().data;
    if (!rewardXp || !current.plays[id] || !(current.plays[id].completions > 0) || current.claimedRewards[id]) return false;
    let claimed = false;
    update(data => {
      if (!data.claimedRewards[id]) {
        data.claimedRewards[id] = true;
        // Keep the legacy (levelId, xp) API; each sea's reward has a fixed value.
        data.xp += rewardXp;
        claimed = true;
      }
    });
    return claimed;
  }

  selectDefaultDemo();

  window.SaveStore = {
    getActive: active,
    getSaveStatus: function () { return Object.assign({}, saveStatus); },
    getDemoDefaultStatus: function () { return Object.assign({}, demoDefaultStatus); },
    localDate: localDate,
    getProfiles: function () { return SLOT_IDS.map(id => state.profiles[id] || null); },
    updateActive: update,
    switchTo: function (id) {
      if (!state.profiles[id]) return false;
      state.activeId = id;
      persist(false);
      return true;
    },
    create: function (id) {
      if (!SLOT_IDS.includes(id) || state.profiles[id]) return false;
      state.profiles[id] = makeProfile(id);
      state.activeId = id;
      persist();
      return true;
    },
    createDemo: function (id) {
      if (!SLOT_IDS.includes(id) || state.profiles[id] || SLOT_IDS.some(slot => state.profiles[slot] && state.profiles[slot].kind === "demo")) return false;
      const profile = makeProfile(id);
      fillDemo(profile);
      state.profiles[id] = profile;
      state.activeId = id;
      persist();
      return true;
    },
    resetActive: function () {
      const id = state.activeId;
      const wasDemo = state.profiles[id].kind === "demo";
      state.profiles[id] = makeProfile(id);
      if (wasDemo) fillDemo(state.profiles[id]);
      persist();
    },
    recordCompletion: recordCompletion,
    claimAchievement: claimAchievement,
    claimReward: claimReward,
    levelFromXp: levelFromXp,
    playKey: playKey,
  };
})();
