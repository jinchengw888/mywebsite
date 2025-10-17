/**
 * 生成占位资源
 * 使用简单的SVG生成角色、怪物、武器等占位图
 */

const fs = require('fs');
const path = require('path');

const assetsDir = path.join(__dirname, '../client/src/assets');

// 确保目录存在
function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

// 生成SVG占位图
function generateSVG(width, height, text, bgColor, textColor = '#fff') {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
  <rect width="${width}" height="${height}" fill="${bgColor}"/>
  <text x="50%" y="50%" font-family="Arial" font-size="16" fill="${textColor}" text-anchor="middle" dominant-baseline="middle">
    ${text}
  </text>
</svg>`;
}

// 生成角色贴图 (18个)
function generateCharacterSprites() {
  const charactersDir = path.join(assetsDir, 'characters');
  ensureDir(charactersDir);

  const races = ['mortal', 'celestial', 'demon'];
  const genders = ['male', 'female'];
  const colors = {
    mortal: '#8B4513',
    celestial: '#4169E1',
    demon: '#8B0000',
  };

  races.forEach(race => {
    genders.forEach(gender => {
      const svg = generateSVG(
        64,
        64,
        `${race}\n${gender}`,
        colors[race]
      );
      const filename = `${race}_${gender}.svg`;
      fs.writeFileSync(path.join(charactersDir, filename), svg);
      console.log(`✅ Created ${filename}`);
    });
  });
}

// 生成门派地图 (9个)
function generateMapBackgrounds() {
  const mapsDir = path.join(assetsDir, 'maps');
  ensureDir(mapsDir);

  const sects = [
    { id: 'tianxuan', name: '天玄宗', color: '#4169E1' },
    { id: 'jianxin', name: '剑心派', color: '#C0C0C0' },
    { id: 'lingyin', name: '灵音阁', color: '#FFB6C1' },
    { id: 'youming', name: '幽冥殿', color: '#2F4F4F' },
    { id: 'wudang', name: '武当派', color: '#00CED1' },
    { id: 'shaolin', name: '少林寺', color: '#DAA520' },
    { id: 'emei', name: '峨眉派', color: '#98FB98' },
    { id: 'tangmen', name: '唐门', color: '#8B008B' },
    { id: 'beggars', name: '丐帮', color: '#A0522D' },
  ];

  sects.forEach(sect => {
    const svg = generateSVG(800, 600, sect.name, sect.color);
    const filename = `${sect.id}_map.svg`;
    fs.writeFileSync(path.join(mapsDir, filename), svg);
    console.log(`✅ Created ${filename}`);
  });
}

// 生成武器贴图 (4类)
function generateWeaponSprites() {
  const weaponsDir = path.join(assetsDir, 'weapons');
  ensureDir(weaponsDir);

  const weapons = [
    { type: 'sword', name: '剑', color: '#C0C0C0' },
    { type: 'spear', name: '枪', color: '#8B4513' },
    { type: 'staff', name: '杖', color: '#4169E1' },
    { type: 'blade', name: '刀', color: '#DC143C' },
  ];

  weapons.forEach(weapon => {
    const svg = generateSVG(32, 64, weapon.name, weapon.color);
    const filename = `${weapon.type}.svg`;
    fs.writeFileSync(path.join(weaponsDir, filename), svg);
    console.log(`✅ Created ${filename}`);
  });
}

// 生成怪物贴图 (10个)
function generateMonsterSprites() {
  const monstersDir = path.join(assetsDir, 'monsters');
  ensureDir(monstersDir);

  const monsters = [
    { id: 'bandit', name: '山贼', color: '#8B4513' },
    { id: 'wolf', name: '野狼', color: '#696969' },
    { id: 'fairy', name: '仙灵', color: '#FFB6C1' },
    { id: 'guardian', name: '守卫', color: '#FFD700' },
    { id: 'imp', name: '恶魔', color: '#8B0000' },
    { id: 'demon_warrior', name: '魔战士', color: '#DC143C' },
    { id: 'archer', name: '弓箭手', color: '#228B22' },
    { id: 'dragon', name: '天龙', color: '#4169E1' },
    { id: 'demon_lord', name: '魔王', color: '#000000' },
    { id: 'mage', name: '法师', color: '#9370DB' },
  ];

  monsters.forEach(monster => {
    const svg = generateSVG(64, 64, monster.name, monster.color);
    const filename = `${monster.id}.svg`;
    fs.writeFileSync(path.join(monstersDir, filename), svg);
    console.log(`✅ Created ${filename}`);
  });
}

// 生成特效 (3种)
function generateEffectSprites() {
  const effectsDir = path.join(assetsDir, 'effects');
  ensureDir(effectsDir);

  const effects = [
    { id: 'slash_trail', name: '斩击', color: '#C0C0C0' },
    { id: 'thrust_line', name: '突刺', color: '#FFD700' },
    { id: 'sweep_arc', name: '横扫', color: '#DC143C' },
  ];

  effects.forEach(effect => {
    const svg = generateSVG(128, 128, effect.name, effect.color);
    const filename = `${effect.id}.svg`;
    fs.writeFileSync(path.join(effectsDir, filename), svg);
    console.log(`✅ Created ${filename}`);
  });
}

// 主函数
function main() {
  console.log('🎨 开始生成占位资源...\n');

  generateCharacterSprites();
  console.log('');

  generateMapBackgrounds();
  console.log('');

  generateWeaponSprites();
  console.log('');

  generateMonsterSprites();
  console.log('');

  generateEffectSprites();
  console.log('');

  console.log('✅ 所有占位资源生成完成！');
  console.log(`📁 资源目录: ${assetsDir}`);
}

main();
