// data/villages.js
const villages = [
  {
    id: 'village_001',
    name: '龙猫村',
    tag: '3D 实景',
    category: '自然奇观',
    location: '浙江省 · 杭州市',
    brief: '在这片被时光遗忘的神奇土地上，每一个转角都可能遇见童话般的惊喜。',
    desc: '群山环抱，云雾袅绕的世外桃源，仿佛进入了宫崎骏的动画世界。这里有古朴的木屋，翠绿的稻田，以及传说中守护这里的精灵。',
    image: '/static/images/totoro_village_cover.jpg',
    modelPath: '/demo/village.glb',
    sceneConfig: {
      bgColor: 0x90EE90,
      ambientIntensity: 0.8,
      modelScale: 1.0
    },
    detailedStory: '龙猫村的历史可以追溯到数百年前，这里的村民世代守护着大山。传说中，每当雨后初晴，名为“龙猫”的森林守护神便会出现在翠绿的樟树下。村落保留了完整的明清风格木构建筑，是建筑学的活化石。',
    hotspots: [
      { id: 'h1', title: '千年古樟', position: { x: 5, y: 3, z: -5 }, info: '村中最老的树，据传已有千年历史。' },
      { id: 'h2', title: '精灵木屋', position: { x: -8, y: 2, z: 4 }, info: '完全按照古法修缮的传统民居。' }
    ]
  }
];

const getStats = () => {
  const villageCount = villages.length.toLocaleString();
  
  // Extract unique provinces/cities from location strings like "浙江省 · 杭州市"
  const provinces = new Set();
  villages.forEach(v => {
    if (v.location) {
      const province = v.location.split(' · ')[0].trim();
      if (province) provinces.add(province);
    }
  });
  
  return {
    villageCount,
    provinceCount: provinces.size.toString(),
    activeUsers: '12.8k' // A more grounded active user number
  };
};

module.exports = {
  getVillages: () => villages,
  getVillageById: (id) => villages.find(v => v.id === id),
  getStats,
  searchVillages: (query, category) => {
    let filtered = villages;
    if (category) {
      filtered = filtered.filter(v => v.category === category);
    }
    if (query) {
      const lowerQuery = query.toLowerCase();
      filtered = filtered.filter(v => 
        v.name.toLowerCase().includes(lowerQuery) || 
        v.location.toLowerCase().includes(lowerQuery) ||
        v.brief.toLowerCase().includes(lowerQuery)
      );
    }
    return filtered;
  }
};
