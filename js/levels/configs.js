(function () {
  "use strict";
  const sea = "珊瑚森林";
  window.LEVEL_VISUAL_CONFIGS = {
    1: {
      id: 1, sea: sea, title: "海草迷宫", asset: "assets/levels/level-01/environment/",
      rounds: [["M4","R5","M4","R5"],["B3","R5","M4","R5"],["B3","R5","M5","R10"],["M4","B3","R5","R5"]],
      feedback: [0,0,4,0], blank: [0,0,0,0], cruise: [420,560,420,650,460],
    },
    2: {
      id: 2, sea: sea, title: "缤纷珊瑚礁", asset: "assets/levels/level-02/environment/", goal: ["reef-exit.webp", "guide-fish.webp"], obstacles: { resist: ["coral-gate.webp", "coral-branches.webp"], blow: ["seaweed-curtain.webp"] },
      rounds: [["M4","R5","B3","R5"],["M4","R5","M5","B4"],["M10","R10","M4","R5"],["B4","R10","M10","R5"],["B4","M10","R5","R5"]],
      feedback: [0,4,0,0,0], blank: [3,0,0,0,0], cruise: [460,540,430,680,500,460,620,520],
    },
    3: {
      id: 3, sea: sea, title: "珊瑚迷宫", asset: "assets/levels/level-03/environment/", goal: ["life-shell.webp"],
      rounds: [["M4","R5","B3","R5"],["M5","R5","M5","B4"],["M4","R5","B4","R5"],["R10","M10","R10","B8"],["M10","R10","B8","R5"]],
      feedback: [0,4,0,4,0], blank: [4,0,0,0,0], cruise: [480,520,440,600,470,680,540,620],
    },
    4: {
      id: 4, sea: "海流峡谷", title: "湍急水流", asset: "assets/levels/level-04/environment/",
      obstacles: { resist: ["canyon-rock.webp", "movable-rock.webp"], blow: ["seaweed-mint.webp"] },
      rounds: [["M5","R5","B3","R5"],["M5","R5","M5","B4"],["M5","R6","B4","R5"],["R10","M10","B8","R10"],["M5","B4","R10","M10","R5"]],
      feedback: [0,4,0,4,0], blank: [0,0,4,0,0], cruise: [480,560,440,620,500,680,540,600],
    },
    5: {
      id: 5, sea: "海流峡谷", title: "神秘漩涡", asset: "assets/levels/level-05/environment/",
      goal: ["whirlpool.webp", "small-jellyfish.webp"], obstacles: { resist: ["canyon-rock.webp", "movable-rock.webp"], blow: ["seaweed-mint.webp"] },
      rounds: [["M5","R5","M5","R5"],["B4","R6","M5","R5"],["R10","M10","B8","R6"],["M10","R10","M5","B8"],["B8","R10","M10","R10"]],
      feedback: [0,4,0,4,0], blank: [4,0,3,0,0], cruise: [480,560,440,620,500,680,540,600],
    },
    6: {
      id: 6, sea: "海流峡谷", title: "潮汐之心", asset: "assets/levels/level-06/environment/",
      goal: ["tidal-pearl.webp"], obstacles: { resist: ["canyon-rock.webp", "movable-rock.webp"], blow: ["seaweed-mint.webp"] },
      rounds: [["M5","R5","B4","R5"],["M5","R5","M10","B8"],["R10","M10","B8","R6"],["M10","R10","M5","B8"],["B8","R10","M10","R10"],["M10","B8","R5","R5"]],
      feedback: [0,4,0,4,0,0], blank: [0,0,5,0,0,0], cruise: [480,560,440,620,500,680,540,600],
    },
    7: {
      id: 7, sea: "水晶洞穴", title: "水晶矿洞", asset: "assets/levels/level-07/environment/",
      goal: ["gem-cluster.webp"], obstacles: { resist: ["crystal-down-a.webp", "crystal-up-a.webp", "crystal-down-b.webp", "crystal-up-b.webp"], blow: ["coral-purple.webp"] }, skipSeaweed: true,
      rounds: [["M5","R5","B4","R5"],["M5","R5","M10","B8"],["R10","M10","B8","R6"],["M10","R10","M5","B8"],["B8","R10","M10","R10"],["M10","B8","R5","R5"]],
      feedback: [0,4,0,4,0,0], blank: [4,0,4,0,0,0], cruise: [480,560,440,620,500,680,540,600],
    },
    8: {
      id: 8, sea: "水晶洞穴", title: "神秘商人", asset: "assets/levels/level-08/environment/",
      goal: ["treasure-map.webp"], obstacles: { resist: ["crystal-down-a.webp", "crystal-up-a.webp", "crystal-down-b.webp", "crystal-up-b.webp"], blow: ["coral-purple.webp"] }, skipSeaweed: true,
      rounds: [["M5","R5","B4","R5"],["M5","R5","M10","B8"],["R10","M10","B8","R6"],["M10","R10","M6","B8"],["B8","R10","M10","R10"],["M10","R10","B8","R10","R5"]],
      feedback: [0,4,0,4,0,0], blank: [5,0,3,0,0,0], cruise: [480,560,440,620,500,680,540,600],
    },
    9: {
      id: 9, sea: "水晶洞穴", title: "水晶秘境", asset: "assets/levels/level-09/environment/",
      goal: ["light-element.webp"], obstacles: { resist: ["crystal-down-a.webp", "crystal-up-a.webp", "crystal-down-b.webp", "crystal-up-b.webp"], blow: ["coral-purple.webp"] }, skipSeaweed: true,
      rounds: [["M5","R5","B4","R5"],["M5","R5","M10","B8"],["R10","M10","B8","R6"],["M10","R10","M6","B8"],["B8","R10","M10","R10"],["M10","R10","B8","R10","R10","R5"]],
      feedback: [0,4,0,4,0,0], blank: [5,0,5,0,0,0], cruise: [480,560,440,620,500,680,540,600],
    },
  };

  // Story beats vary the adventure without changing a single prescribed action.
  const missions = [
    null,
    null,
    { task: "寻找迷宫里的螺旋贝壳", discovery: "发现螺旋贝壳！", image: "assets/rewards/spiral-shell.webp", kind: "treasure", rewardLevel: 3 },
    null,
    null,
    { task: "寻找峡谷深处的潮汐之心", discovery: "潮汐之心亮起来了！", image: "assets/rewards/tidal-pearl.webp", kind: "treasure", rewardLevel: 6 },
    null,
    null,
    { task: "唤醒水晶秘境的光", discovery: "水晶秘境苏醒了！", image: "assets/rewards/blue-crystal.webp", kind: "treasure", rewardLevel: 9 },
  ];
  // One ordered beat for every R/B token. Both actions share the same material budget.
  // A recolour, extra animal or inverted crystal never creates a new material identity.
  const stories = [
    { theme: "grass-rescue", sequence: ["R:reef-branches","R:seahorse","B:weed-rescue","R:reef-fan","R:common-clam","B:reef-anemone","R:reef-sponge","R:seahorse","B:weed-rescue","R:reef-branches","R:reef-fan"] },
    { theme: "coral-passage", sequence: ["R:reef-fan","B:reef-anemone","R:reef-branches","R:reef-sponge","B:common-clam","R:seahorse","R:reef-fan","B:reef-anemone","R:reef-branches","R:reef-sponge","B:common-clam","R:seahorse","R:reef-fan"] },
    { theme: "shell-maze", sequence: ["R:common-clam","B:reef-anemone","R:reef-fan","R:reef-branches","B:weed-rescue","R:reef-sponge","B:common-clam","R:seahorse","R:reef-fan","R:reef-branches","B:weed-rescue","R:reef-sponge","B:reef-anemone","R:seahorse"] },
    { theme: "narrow-current", sequence: ["R:canyon-split","B:canyon-vent","R:canyon-rock","R:pufferfish","B:canyon-driftwood","R:canyon-split","B:canyon-vent","R:common-clam","R:canyon-rock","B:canyon-driftwood","R:pufferfish","B:canyon-vent","R:canyon-split","R:common-clam"] },
    { theme: "jelly-rescue", sequence: ["R:jellyfish","R:pufferfish","B:canyon-vent","R:canyon-split","R:jellyfish","R:common-clam","B:canyon-driftwood","R:pufferfish","R:canyon-rock","B:jellyfish","B:canyon-vent","R:canyon-split","R:common-clam"] },
    { theme: "tidal-confluence", sequence: ["R:common-clam","B:canyon-vent","R:canyon-split","R:canyon-rock","B:canyon-driftwood","R:jellyfish","B:common-clam","R:pufferfish","R:canyon-split","B:canyon-vent","B:canyon-driftwood","R:canyon-rock","R:jellyfish","B:common-clam","R:pufferfish","R:canyon-split"] },
    { theme: "crystal-mine", sequence: ["R:crystal-hang","B:cave-geode","R:anglerfish","R:cave-ruin","B:cave-amphora","R:cave-altar","B:cave-bloom","R:cave-geode","R:crystal-prism","B:cave-amphora","B:cave-bloom","R:cave-altar","R:cave-ruin","B:cave-geode","R:anglerfish","R:crystal-hang"] },
    { theme: "stone-exchange", sequence: ["R:cave-altar","B:cave-amphora","R:anglerfish","R:cave-ruin","B:cave-geode","R:cave-altar","B:cave-bloom","R:crystal-prism","R:cave-amphora","B:anglerfish","B:cave-geode","R:cave-ruin","R:cave-altar","R:cave-amphora","B:cave-bloom","R:crystal-hang","R:cave-ruin"] },
    { theme: "crystal-sanctum", sequence: ["R:crystal-hang","B:cave-bloom","R:anglerfish","R:cave-geode","B:cave-amphora","R:cave-altar","B:cave-ruin","R:crystal-prism","R:cave-bloom","B:cave-amphora","B:cave-geode","R:anglerfish","R:cave-altar","R:cave-ruin","B:cave-bloom","R:crystal-hang","R:cave-geode","R:cave-ruin"] }
  ];
  missions.forEach(function (mission, index) {
    const level = window.LEVEL_VISUAL_CONFIGS[index + 1];
    level.mission = mission;
    level.storyTheme = stories[index].theme;
    level.encounterSequence = stories[index].sequence;
  });
})();
