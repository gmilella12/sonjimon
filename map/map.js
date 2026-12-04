// --- load one map file and return its data
async function loadMap(file) {
  const response = await fetch(file); // ask the server for the file
  const data = await response.json(); // read it as JSON

  const W = data.width;
  const H = data.height;
  const T = data.tilewidth;

  const tileLayer = data.layers.find(l => l.type === "tilelayer");
  const objectLayer = data.layers.find(l => l.type === "objectgroup");

  // tile layer: flat list -> 2D grid
  const flat = tileLayer.data;
  const grid = [];
  for (let y = 0; y < H; y++) {
    const row = [];
    for (let x = 0; x < W; x++) {
      row.push(flat[y * W + x]);
    }
    grid.push(row);
  }

  // objects: every custom property is copied in (dialog, map, targetX, ...)
  const objs = [];
  const zns = [];
  for (const obj of objectLayer?.objects ?? []) {
    const props = {};
    for (const p of obj.properties ?? []) props[p.name] = p.value;

    const entry = {
      name: obj.name,
      kind: obj.type,
      tileX: Math.floor(obj.x / T),
      tileY: Math.floor(obj.y / T),
      // for the size, it means at least 1 tile, which is for 1-pixel door
      tileW: Math.max(1, Math.round(obj.width / T)),
      tileH: Math.max(1, Math.round(obj.height / T)),
      ...props,
    }
    // keep zone areas separated from map objects
    if (obj.type === 'zone'){ zns.push(entry); }
    else{ objs.push(entry);}
  }

  return { grid, width: W, height: H, objects: objs, tile: T , zones: zns};
}

// --- all maps, loaded once at startup
const MAPS = {
  city: await loadMap("./map/city.tmj"),
  house: await loadMap("./map/house_intern.tmj"),
  falegnameria: await loadMap("./map/falegnameria.tmj"),
};

// --- the current map (live: other files see changes automatically)
export let worldMap, MAP_W, MAP_H, objects, currentMap, zones;

export function setMap(name) {
  const m = MAPS[name];
  worldMap = m.grid;
  MAP_W = m.width;
  MAP_H = m.height;
  objects = m.objects;
  currentMap = name;
  zones = m.zones;
}
setMap("house"); // start in the city

// which object covers this tile?
export function objectAt(x, y) {
  return objects.find(o =>
    x >= o.tileX && x < o.tileX + o.tileW &&
    y >= o.tileY && y < o.tileY + o.tileH &&
    o.hidden !== true
  );
}

// is next tile a tile from a zone?
export function zoneAt(x, y) {
  return zones.find(z =>
    x >= z.tileX && x < z.tileX + z.tileW &&
    y >= z.tileY && y < z.tileY + z.tileH
  );
}

export const TILES = {
  0: { name: "empty", walkable: false },
  1: { name: "street", walkable: true },
  2: { name: "grass", walkable: true },
  3: { name: "building", walkable: false },
  4: { name: "sea", walkable: false },
  5: { name: "window", walkable: false },
  6: { name: "wallLeft", walkable: false },
  7: { name: "wallRight", walkable: false },
  8: { name: "floor", walkable: true },
  9: { name: "wallFace", walkable: false },
  10: { name: "wallTop", walkable: false },
  11: { name: "cornerLeft", walkable: false },
  12: { name: "cornerRight", walkable: false },
  13: { name: "floorFal", walkable: true },
  14: { name: "wallFal", walkable: false },
  15: { name: "wallFalPaints", walkable: false },
  16: { name: "treeDown", walkable: false },
  17: { name: "treeUp", walkable: false },
  18: { name: "bush", walkable: false },
  19: { name: "streetL", walkable: true },
  20: { name: "streetR", walkable: true },
  21: { name: "streetD", walkable: true },
  22: { name: "streetU", walkable: true },
  23: { name: "streetInt1", walkable: true },
  24: { name: "streetInt2", walkable: true },
  25: { name: "streetInt3", walkable: true },
  26: { name: "streetInt4", walkable: true },
  27: { name: "walk1", walkable: true },
  28: { name: "walk2", walkable: true },
  29: { name: "walk3", walkable: true },
  30: { name: "walk4", walkable: true },
  31: { name: "walk5", walkable: true },
  32: { name: "walk6", walkable: true },
  33: { name: "walk7", walkable: true },
  34: { name: "walk8", walkable: true },
  35: { name: "seafront1", walkable: false },
  36: { name: "seafront2", walkable: false },
  37: { name: "chiriNo", walkable: false },
  38: { name: "chiri1", walkable: true },
  39: { name: "chiri2", walkable: true },
  40: { name: "chiri3", walkable: true },
  41: { name: "chiri4", walkable: true },
  42: { name: "chiri5", walkable: true },
  43: { name: "chiri6", walkable: true },
  44: { name: "chiri7", walkable: true },
  45: { name: "chiri8", walkable: true },
  46: { name: "chiri9", walkable: true },
  47: { name: "chiri10", walkable: true },
  48: { name: "petr3", walkable: false },
  49: { name: "petr4", walkable: false },
  50: { name: "petr5", walkable: false },
  51: { name: "petr6", walkable: false },
  52: { name: "petr7", walkable: false },
  53: { name: "petr8", walkable: false },
  54: { name: "petr9", walkable: false },
  55: { name: "petr10", walkable: false },
  56: { name: "petr11", walkable: false },
  57: { name: "petr11", walkable: false },
  58: { name: "petr11", walkable: false },
  59: { name: "focac1", walkable: false },
  60: { name: "focac2", walkable: false },
  61: { name: "focac3", walkable: false },
  62: { name: "bar1", walkable: false },
  63: { name: "bar2", walkable: false },
  64: { name: "bar3", walkable: false },
  65: { name: "gym1", walkable: false },
  66: { name: "gym2", walkable: false },
  67: { name: "cinema1", walkable: false },
  68: { name: "cinema2", walkable: false },
  69: { name: "cinema3", walkable: false },
  70: { name: "OK1", walkable: false },
  71: { name: "OK2", walkable: false },
  72: { name: "OK3", walkable: false },
  73: { name: "ianus1", walkable: false },
  74: { name: "ianus2", walkable: false },
  75: { name: "ianus3", walkable: false },
  76: { name: "home1", walkable: false },
  77: { name: "home2", walkable: false },
  78: { name: "home3", walkable: false },
  79: { name: "thrift1", walkable: false },
  80: { name: "thrift2", walkable: false },
  81: { name: "thrift3", walkable: false },
  82: { name: "thrift4", walkable: false },
  83: { name: "devilangel1", walkable: false },
  84: { name: "devilangel2", walkable: false },
};

export const TILE = MAPS.city.tile;

export const tileset = new Image();
const V = 2; // browsing the latest .png version, not taking the cached one
tileset.src = `../graphics/tiles.png?v=${V}`;
await tileset.decode();   // wait until the image is loaded