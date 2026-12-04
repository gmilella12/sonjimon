import { input } from "./input.js";
import * as world from "./map/map.js";
import * as utils from "./utils.js";
import { DIALOGS } from "./interactions/dialogs.js";
import { ITEMS, useItem } from "./items.js";
import * as fx from "./effects.js";
import * as save from "./save.js";
import { playMusic, stopMusic, nowPlaying } from "./interactions/music.js";
import { PHOTOS } from "./interactions/photos.js";
import { MOVIES } from "./interactions/cinema.js";
import { SHOWS } from "./interactions/theater.js";
import * as minig from "./interactions/minigame.js";

const canvas = document.getElementById("screen");
const ctx = canvas.getContext("2d");

const TILE = world.TILE;
const COLS = canvas.width / TILE;
const ROWS = canvas.height / TILE;

// --- data
const sonji = {
  satiety: 100,
  happiness: 100,
  energy: 100,
  socialBattery: 100,
  state: "awake",
  tileX: 3,
  tileY: 3,
  facing: "down",
  inventory: [], // list of ITEMS in the menu
  effects: [], // each effect has a name and duration
  map: "house", // map location, starting point: her house
  outfit: 0, // each number represents the set of 4 rows of the outfits
};
const DECAY = {
  satiety: 0.1,
  happiness: 0.15,
  energy: 0.2,
};
// load a saved game, if there is one
const saved = save.loadGame();
if (saved) Object.assign(sonji, saved.sonji);

// switch to her saved map
world.setMap(sonji.map);

const V = 2; // browsing the latest .png version, not taking the cached one

const sonjiImg = new Image(); // loading the sprite of sonji
sonjiImg.src = `./graphics/sonjiSprit.png?v=${V}`;
await sonjiImg.decode();

const npcsImg = new Image(); // loading the sprite of npcs
npcsImg.src = `./graphics/npcs.png?v=${V}`;
await npcsImg.decode();

const SPRITE_W = 32; // the size of ONE frame, as drawn in Piskel
const SPRITE_H = 48;
const NPC_H = 64;

let progress = 0;
let targetX = 0;
let targetY = 0;
let rememberedZone = null;

// --- action
let moving = false;
const stepDuration = 0.25;
let travelling = null; // null = not travelling; { until } = on the way
let ballThrow = null; // throwing ball to camilla set it to ballThrow = { start: now, dog: , dir: "down" }
let minigame = null; // when playing the minigame, set it to minigame = startCatch();
let changingClothes = null; // when she selects new clothes, short fade to black;

const ACTIONS = {
  give: (s, choice) => {s.inventory.push(choice.item);}, // pushing items in the inventory
  use: (s, choice) => { useItem(s, choice.item);},
  stats: (s, choice) => { utils.applyStats(s, choice.stats); },
  sleep: (s, choice) => {
    s.state = "sleep";
    s.sleepUntil = Date.now() + 3000; // 2 seconds from now
    s.energy = 100;
    s.socialBattery = 100;
    s.happiness = 100;
    s.effects = [];
    rememberedZone = null;
  },
  music: (s, choice) => {
    playMusic(choice.genre); 
    utils.applyStats(s, { happiness: 10 });
  },
  stopMusic: () => { stopMusic(); },
  selectShow: (s, choice) => { selectShow(choice.venue) },
  watchShow: (s, choice) => { 
    watchShow(choice.item);
    utils.applyStats(s, { happiness: 10 }); 
  },
  changeLocation: (s, choice) => { 
    changeLocation(choice.newLocation) 
    travelling = { until: Date.now() + 2000 };
  },
  goHome: (s, choice) => {goHomeAndSleep();},
  throwBall: () => {
    ballThrow = {
      start: Date.now(),
      dir: "down",
      dog: world.objects.find(o => o.dialog === "camilla"),
    };
  },
  playGame: (s, choice) => { minigame = minig.startCatch(canvas.width, canvas.height); },
  changeOutfit: (s, choice) => {
    if (choice.outfit === s.outfit) openDialog("Ma lo indossi gia'!");
    else {s.outfit = choice.outfit; changingClothes = { until: Date.now() + 500 }}
  }
};

// --- interaction
let dialog = null;
let bagMenu = null; // null = closed; { selected: 0 } = open
let hungerWarned = false; // when true, opens the dialog
let happinessWarned = false; // when true, opens the dialog

// --- text box
const FONT = "12px monospace"; // text font size
const LINE_H = 16;
const BOX_X = 4;
const BOX_W = canvas.width - 8; // 4 px margin left and right
const BOX_H = 60;
const BOX_Y = canvas.height - BOX_H - 4;
const LINES_PER_PAGE = Math.floor((BOX_H - 12) / LINE_H);

// onClose parameter when energy hits 0, so she moves back home 
function openDialog(text, choices = [], onClose = null){
  ctx.font = FONT;
  dialog = {
    lines: utils.wrapText(ctx, text, BOX_W - 12),
    page: 0,
    choices: choices,
    selected: 0,
    choosing: false,
    onClose: onClose,
  };
};

function closeDialog() {
  const done = dialog.onClose;
  dialog = null;
  if (done) done();
};

// call it when energy is 0 and she close the dialog message
function goHomeAndSleep() {
  world.setMap("house");
  sonji.map = "house";
  sonji.tileX = 2; // a floor tile next to her bed
  sonji.tileY = 5;
  ACTIONS.sleep(sonji);
};

// open viewer for displaying photos
let openView = null; // null = closed; { selected: 0 } = open
const viewer = document.getElementById("viewer");
const viewerImg = document.getElementById("viewerImg");
const viewerCaption = document.getElementById("viewerCaption");
function showPhoto(photo){
  viewerImg.src = photo.path;
  viewerCaption.textContent = photo.caption;
}
function openViewer() {
  // enable the container for the open viewer
  viewer.classList.remove("hidden");
  // disabling the aPressed button when she opens the viewer, she can scroll also with the aPressed
  input.aPressed = false;
  openView = {selected: 0};
  const photo = PHOTOS[openView.selected]
  showPhoto(photo)
};

// --- watching a movie/theater
// get element in the frame (HTML)
const cinema = document.getElementById("cinema");
const cinemaFrame = document.getElementById("cinemaFrame");

function todaysFilm(){
    return Math.floor(Date.now() / 86400000) % MOVIES.length; // picking film id corresponding to today's date
}
function selectShow(venue) {
    stopShow(); // only one film at a time
    let film = MOVIES[todaysFilm()];
    if (venue === 'theater') film = SHOWS[todaysFilm()];
    openDialog(
      "Oggi al " + venue + ": " + film.caption,
      [
        { label: "Lo guardo", action: "watchShow", item: film },
        { label: "Non mi va", action: null, reply: "Mi faccio un giro." },
      ] 
    );

}
let showView = null; // null = closed; { selected: 0 } = open
function watchShow(film){
  // enable the container for the cinema frame
  cinema.classList.remove("hidden");
  cinemaFrame.src = `https://www.youtube-nocookie.com/embed/${film.id}`;
  showView = film;
};
function stopShow() {
  cinemaFrame.src = "";
  cinema.classList.add("hidden");
  showView = null;
  input.bagPressed = false;
};

// changing location 
function changeLocation(newLocation){
  world.setMap(newLocation);
  sonji.map = newLocation;
  sonji.tileX = 2; // a floor tile next to her bed
  sonji.tileY = 4;
}

// emoji for the status bars
const BARS = [
  { stat: "energy", icon: "⚡" },
  { stat: "satiety", icon: "🍝" },
  { stat: "happiness", icon: "😊" },
  { stat: "socialBattery", icon: "💬" },
];

function update(dt) {
  // save logic goes here (dt = seconds since last frame)

  // remove effects whose time is up 
  sonji.effects = sonji.effects.filter(e => e.until > Date.now());

  // end the car trip when the 2 seconds are over
  if (travelling && Date.now() >= travelling.until) travelling = null;
  // end the short fade to black when 1 second is over when changing
  if (changingClothes && Date.now() >= changingClothes.until) changingClothes = null;

  if (sonji.state === "sleep"){
    ACTIONS.stopMusic();
    if (Date.now() >= sonji.sleepUntil) sonji.state = "awake";
  } else {
    if (sonji.energy <= 0 && dialog === null) {
      openDialog("Non ho più energie... devo riposare. Torno a casa.", [], goHomeAndSleep);
    }
    if (sonji.satiety <= 0 && hungerWarned !== true && dialog === null) {
      openDialog("Ho super fame!! Devo mangiare qualcosa.");
      hungerWarned = true; // the warning appears only once 
    }
    if (sonji.happiness <= 0 && happinessWarned !== true && dialog === null) {
      if (sonji.inventory.find( item => item === "phone")) openDialog("Sono tristissima... Devo chiamare Gabri...");
      else openDialog("Sono tristissima... Vorrei chiamare Gabri ma non ho un telefono. Dove lo posso trovare...?")
      happinessWarned = true; 
    }
    if (sonji.satiety > 0) {hungerWarned = false};
    if (sonji.happiness > 0) {happinessWarned = false}; 
    
    if (world.currentMap === 'house') sonji.socialBattery = utils.clamp( sonji.socialBattery + 0.1);

    for (const key in DECAY){
      sonji[key] = utils.clamp(sonji[key] - (DECAY[key] * dt));
    }

    // minigame
    if (minigame){
      minig.updateCatch(minigame, dt, input)
      if (input.bagPressed) {
        minigame = null;
        input.bagPressed = false;
      }
    }

    // grid movement
    if (
      !moving && dialog === null && bagMenu === null && 
      openView === null && showView == null && 
      travelling === null && minigame === null && 
      changingClothes === null
    ){
      if (input.up || input.down || input.left || input.right){
        targetX = sonji.tileX;
        targetY = sonji.tileY;
        if (input.up){
          targetY = sonji.tileY - 1;
          sonji.facing = "up";
        }
        else if (input.down){
          targetY = sonji.tileY + 1;
          sonji.facing = "down";
        }
        else if (input.left){
          targetX = sonji.tileX - 1;
          sonji.facing = "left";
        }
        else if (input.right){
          targetX = sonji.tileX + 1;
          sonji.facing = "right";
        }
        // adding effect of drunkness
        // 30% chance that she moves in a random direction
        if (fx.hasEffect(sonji, "drunk") && Math.random() < 0.3){
          const dirs = ["up", "down", "left", "right"];
          const d = dirs[Math.floor(Math.random() * dirs.length)];
          sonji.facing = d;
          const step = utils.FACINGDIRS[d];
          targetX = sonji.tileX + step.x;
          targetY = sonji.tileY + step.y;
        }
      
        if (utils.canWalk(targetX, targetY) && sonji.energy > 0){
          moving = true;
          progress = 0;
        }
      }
    }
    else if (moving){
      // adding effect of being stoned
      // she moves slower
      const stonedFactor = fx.hasEffect(sonji, "stoned") ? 0.5 : 1;
      const cocaineFactor = fx.hasEffect(sonji, "cocaine") ? 1.5 : 1;
      const hungryFactor = sonji.satiety <= 0 ? 0.7 : 1; // she moves slower when she is hungry
      const happyFactor = sonji.happiness <= 0 ? 0.7 : 1; // she moves slower when she is unhappy

      progress += dt / stepDuration * (0.60 + 0.40 * sonji.energy / 100) * stonedFactor * hungryFactor * happyFactor * cocaineFactor;
      if (progress >= 1){
        sonji.tileX = targetX;
        sonji.tileY = targetY;

        // step onto a door
        const door = world.objectAt(sonji.tileX, sonji.tileY);
        // console.log("standing on: ", door)
        if (door && door.kind === "door") {
          world.setMap(door.map);
          sonji.map = door.map;
          sonji.tileX = door.targetX;
          sonji.tileY = door.targetY;
        }

        // is she in a zone? 
        const zone = world.zoneAt(sonji.tileX, sonji.tileY) ?? null;
        if (zone !== rememberedZone){
          if (zone && zone.music) { playMusic(zone.music); }
          else{ stopMusic(); }
          rememberedZone = zone; // flagging the zone when she enters, so the game remembers if she steps onto a different area
        }

        moving = false;
      }
    }

    // adding effect of sickness and stoned
    const sickFactor = fx.hasEffect(sonji, "sick") ? 2 : 1;
    for (const key in DECAY){
      sonji[key] = utils.clamp(sonji[key] - (DECAY[key] * sickFactor * dt));
    }
    const munchiesFactor = fx.hasEffect(sonji, "stoned") ? 2 : 1;
    sonji.satiety = utils.clamp(sonji.satiety - (DECAY.satiety * munchiesFactor * dt));
    if (fx.hasEffect(sonji, "stoned")){
      sonji.happiness = utils.clamp( sonji.happiness + Math.sin(performance.now() / 2000) * 3 * dt);
    } // first number slowness, second is strength

    // interaction 
    if (
      input.aPressed && !moving && 
      bagMenu === null && openView === null && 
      showView === null && travelling === null && 
      minigame === null && changingClothes === null
    ){
      if (dialog === null){ 
        // text box NOT open; open and add text
        // which tile in front?
        const facingTileX = sonji.tileX + utils.FACINGDIRS[sonji.facing].x;
        const facingTileY = sonji.tileY + utils.FACINGDIRS[sonji.facing].y;
        
        // is the next tile inside the map
        const inside = utils.isInside(facingTileX, facingTileY);
        if (inside){
          const facingTileID = world.worldMap[facingTileY][facingTileX];
          const object = world.objectAt(facingTileX, facingTileY);
          const tileName = world.TILES[world.worldMap[facingTileY][facingTileX]].name;

          // object first, otherwise the tile
          const entry = object ? DIALOGS[object.dialog] : DIALOGS[tileName];

          if (entry){
            // do not open the text box if her social battery is off
            if (sonji.socialBattery <= 0 && object?.kind === "npc") openDialog(
              "(...Ho le batterie sociali a terra... Non ho voglia di parlare con nessuno, voglio tornare a casa.)"
            ); 
            else if ( entry.ifHas && sonji.inventory.find( item => item === entry.ifHas) ) {
              openDialog(entry.ifHasText); // in case she has an already given item in the bag
              if (object?.kind === "npc") sonji.socialBattery = utils.clamp( sonji.socialBattery - 10);
            }
            else if (object?.dialog === "aleuva" && world.objects.find(o => o.dialog === "camilla")?.hidden) {
              openDialog(entry.ifBallThrownText); // when camilla is gone, another message from aleuva
              if (object?.kind === "npc") sonji.socialBattery = utils.clamp( sonji.socialBattery - 5);
            }
            else{
              // openDialog first (it creates the new dialog), then attach music to it
              openDialog(entry.text, entry.choices ?? []);
              if (entry.music) {
                playMusic(entry.music, false);
                dialog.music = entry.music; // remember: this conversation started this music
              }
              if (object?.kind === "npc") sonji.socialBattery = utils.clamp( sonji.socialBattery - 10);
            };
          }
        }        
      }
      else{  
        // text box already open; go to next page or close it after the dialog.page++ * LINES_PER_PAGE is bigger than lines length
        if (dialog.choosing) {
          const choice = dialog.choices[dialog.selected];
          const before = dialog; // remember the dialog which is open now
          const ownMusic = dialog.music;
      
          if (choice.action) ACTIONS[choice.action](sonji, choice); // check if there is an action and run one
          
          if (dialog === before){ // running only if the action did not open a new dialog
            if (choice.reply) {
              openDialog(choice.reply); // show the reply, with no further choices
              dialog.music = ownMusic; // the reply belongs to the same conversation
            } else{
              closeDialog();
              if ( ownMusic && nowPlaying() === ownMusic ) stopMusic();
            }
          }
        }
        else{
          dialog.page++;
          if(dialog.page * LINES_PER_PAGE >= dialog.lines.length){
            if (dialog.choices.length > 0) {
              dialog.choosing = true; // set the choice menu
              dialog.page--; // go back one page, so the question stays visible
            }
            else{ 
              const ownMusic = dialog.music;
              closeDialog(); 
              if (ownMusic && nowPlaying() === ownMusic) stopMusic(); 
            } // no choices: close as before
            }
        }
      }
    } 

    for (const object of world.objects){
      if (object.hidden === true && Date.now() >= object.returnAt ) {
        object.hidden = false;
      };
    } // reset when the time has passed
    if (ballThrow){
      // how far along: 0 at the start → 1500 (the throw lasts 1.5 seconds)
      const progress = (Date.now() - ballThrow.start) / 1500;
      ballThrow.progress = progress
      // move the dog: she runs DOWN, a bit behind the ball
      ballThrow.dog.offsetY = progress * 8 * 32;  // the dog runs 8 tiles (in pixels)
      if (progress >= 1) {
        ballThrow.dog.hidden = true; // not drawn, not blocking
        ballThrow.dog.offsetY = 0; // reset for when she's back
        ballThrow.dog.returnAt = Date.now() + 10000; // back in 10 seconds
        ballThrow = null;
      }
    }

    // choice menu
    if (dialog !== null && dialog.choosing) {
      if (input.upPressed) dialog.selected = Math.max(0, dialog.selected - 1);
      if (input.downPressed) dialog.selected = Math.min(dialog.choices.length - 1, dialog.selected + 1);
    }

    // inventory
    // inventory button
    if (input.bagPressed && openView === null && showView === null){
      if (bagMenu) { // open
        bagMenu = null; // close it next
      } else if (
        dialog === null && !moving && travelling === null && changingClothes === null
      ){ // check if it's empty, otherwise initialize it
        if (sonji.inventory.length === 0) openDialog("Lo zaino e' vuoto.");
        else bagMenu = { selected: 0 };
      }    
    }
    // bagMenu open menu
    if (bagMenu && openView === null){
      if (input.upPressed) bagMenu.selected = Math.max(0, bagMenu.selected - 1);
      if (input.downPressed) bagMenu.selected = Math.min(sonji.inventory.length - 1, bagMenu.selected + 1);
      if (input.aPressed && sonji.inventory.length > 0 ){
        const itemId = sonji.inventory[bagMenu.selected];
        const item = ITEMS[itemId];
        if (itemId === "camera"){
          bagMenu = null;
          // open the camera viewer
          openDialog(item.text, [], openViewer);
        }
        else if (itemId === "cassette"){
          bagMenu = null;
          if (nowPlaying() === "halo") {
            stopMusic();
            openDialog("(Spengo la musica)");
          } else {
            playMusic("halo");
            openDialog(item.text);
          }
        }
        else if (itemId === "phone"){ // phone calling
          bagMenu = null;
          playMusic("phoneCall", false);
          openDialog("Gabri?", [], () => {
            console.log("call closed → playing voice");
            playMusic("voiceMessages", false);
          });
          sonji.happiness = utils.clamp(sonji.happiness + 40);
        }
        else{
          useItem(sonji, itemId);
          sonji.inventory.splice(bagMenu.selected, 1); // remove 1 item at that index
          bagMenu = null;
          
          let text = item.text ?? "Used " + item.name + ".";
          openDialog(text);
        }
      }
    }

    // viewer menu for photos
    if (openView){
      let position = openView.selected;
      // moving backwards, JS keeps the minus sign
      if ( input.leftPressed ) { 
        position = (position - 1 + PHOTOS.length) % PHOTOS.length; 
        openView.selected = position;
        showPhoto(PHOTOS[position]);
      }
      // moving forward
      if ( input.rightPressed || input.aPressed ){ 
        position = (position + 1) % PHOTOS.length;
        openView.selected = position;
        showPhoto(PHOTOS[position]); 
        input.aPressed = false; // resetting interaction button
      }
      if (input.bagPressed){
        viewer.classList.add("hidden");
        openView = null;
        input.bagPressed = false;
        // input.aPressed = false;
      }
    }

    // movie view
    if (showView){
      if (input.bagPressed){ stopShow()}
    }
  }
  // resetting interaction buttons
  input.aPressed = false; 
  input.upPressed = false;
  input.downPressed = false;
  input.bagPressed = false;
  input.leftPressed = false;
  input.rightPressed = false;

  // saving while playing (every 5 sec) or the moment she closes
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) save.saveGame(sonji);
  });
  let saveTimer = 0;
  saveTimer += dt;
  if (saveTimer >= 5) {
    save.saveGame(sonji);
    saveTimer = 0;
  }
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // sonji position in the world
  let drawX = sonji.tileX * TILE;
  let drawY = sonji.tileY * TILE;
  if (moving){
    drawX = Math.round((sonji.tileX + (targetX - sonji.tileX) * progress) * TILE);
    drawY = Math.round((sonji.tileY + (targetY - sonji.tileY) * progress) * TILE);
  }

  // camera centered on sonji
  let camX = Math.round(utils.clamp(drawX + TILE / 2 - canvas.width / 2, 0, world.MAP_W * TILE - canvas.width));
  let camY = Math.round(utils.clamp(drawY + TILE / 2 - canvas.height / 2, 0, world.MAP_H * TILE - canvas.height));

  // centre maps that are smaller than the screen
  const mapPxW = world.MAP_W * TILE;
  const mapPxH = world.MAP_H * TILE;
  if (mapPxW < canvas.width)  camX = Math.round((mapPxW - canvas.width) / 2);
  if (mapPxH < canvas.height) camY = Math.round((mapPxH - canvas.height) / 2);

  if (fx.hasEffect(sonji, "drunk")) {
    camX += Math.round(Math.sin(performance.now() / 300) * 2);
  }
  if (fx.hasEffect(sonji, "stoned")) {
    camX += Math.round(Math.sin(performance.now() / 800) * 2);
    camY += Math.round(Math.cos(performance.now() / 500) * 2);
    ctx.fillStyle = "rgba(255, 255, 255, 0.2)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  // map, shifted by camera, from png
  for (let y = 0; y < world.MAP_H; y++) {
    for (let x = 0; x < world.MAP_W; x++) {
      const tileID = world.worldMap[y][x];
      const sourceY = 0;
      let sourceX = (tileID - 1) * TILE;
      // ctx.fillStyle = world.TILES[tile].color;
      // ctx.fillRect(x * TILE - camX, y * TILE - camY, TILE, TILE);
      ctx.drawImage(
        world.tileset,
        sourceX, sourceY, TILE, TILE, // which piece of tiles.png to cut out (source)
        x * TILE - camX, y * TILE - camY, TILE, TILE // where on the screen to draw it (destination)
      );
    }
  }

  // objects/npc (people, signs, ...)
  for (const o of world.objects) {
    if (o.kind === "building" ) continue; // skip buildings as they are already visible as tiles
    if (o.hidden) continue; // for the dog when the ball is thrown by sonji

    // screen position of the object's tile (world position minus camera)
    const ox = o.tileX * TILE - camX;
    const oy = o.tileY * TILE - camY + (o.offsetY ?? 0); 

    if (o.sprite !== undefined) {
      // person with a sprite: cut their frame out of npcs.png
      ctx.drawImage(
        npcsImg,
        o.sprite * SPRITE_W, 0, SPRITE_W, NPC_H,
        ox, 
        oy + o.tileH * TILE - NPC_H, // bottom of the slot = bottom of the object
        SPRITE_W, NPC_H
      );
    } else {
      // no sprite yet: placeholder square, like for doors
      ctx.fillStyle = "#151211";
      const doorY = o.side === "bottom" ? oy + TILE - 8 : oy;   // default: top
      ctx.fillRect(ox, doorY, o.tileW * TILE, 8);
    }
  }

  // sonji
  const sx = drawX - camX; // NEW: her position on the screen
  const sy = drawY - camY;

  const ROW = { down: 0, up: 1, left: 2, right: 3 };
  // standing = frame 0; walking = step A for the first half of a tile, step B for the second
  const frame = moving ? (progress < 0.5 ? 1 : 2) : 0;

  ctx.drawImage(
    sonjiImg,
    frame * SPRITE_W, // taking the column (movement) from the npg
    (sonji.outfit * 4 + ROW[sonji.facing]) * SPRITE_H, // taking the row (outfit/direction) from the npg
    SPRITE_W, SPRITE_H, // cut this frame out of the sheet
    sx + (TILE - SPRITE_W) / 2, // centred on her tile
    sy + TILE - SPRITE_H, // feet on the bottom of her tile
    SPRITE_W, SPRITE_H
  );

  // the ball that has been thwron for the dog
  if (ballThrow) {
    const p = Math.min(1, (ballThrow.progress ?? 0) * 1.4); // ball is faster than the dog
    const startX = sx + TILE / 2; // from Sonji's hand
    const startY = sy + TILE / 2;
    const bx = startX; 
    const by = startY + p * 10 * TILE - Math.sin(p * Math.PI) * 24; // arc: up in the middle, down at the end
    ctx.fillStyle = "#d4e157"; // tennis-ball yellow-green
    ctx.beginPath();
    ctx.arc(bx, by, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // fog over the world when she is stoned, under the UI
  if (fx.hasEffect(sonji, "stoned")) {
    ctx.fillStyle = "rgba(255, 255, 255, 0.33)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  // when happiness goes to 0
  if (sonji.happiness <= 0) {
    // grey, gloomy tint over the world
    ctx.fillStyle = "rgba(60, 60, 75, 0.35)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // a little rain cloud floating above her head
    const bob = Math.sin(performance.now() / 400) * 2; // gentle up-and-down
    const headTop = sy + TILE - SPRITE_H; // the top of her sprite
    ctx.font = "20px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    ctx.fillText("🌧️", sx + TILE / 2, headTop - 2 + bob);
    ctx.textAlign = "left"; 
  }

  // bars
  ctx.font = "14px sans-serif";
  ctx.textBaseline = "middle";
  const slot = canvas.width / BARS.length; // space per bar: 320 / 4 = 80 px
  const barLen = slot - 28; 
  for (let i = 0; i < BARS.length; i++) {
    const b = BARS[i];
    const x = 3 + i * slot; // spacing between the three bars
    const y = 10;

    ctx.fillText(b.icon, x, y + 4); // the icon
    ctx.strokeStyle = "#a80000"; 
    ctx.strokeRect(x + 20, y, barLen, 8); // bar outline
    ctx.fillStyle = "#8b0000";
    ctx.fillRect(x + 20, y, barLen * (sonji[b.stat] / 100), 8); // bar fill
  }

  // active effects
  ctx.fillStyle = "#0f380f";
  ctx.font = "10px monospace";
  ctx.textBaseline = "top";
  for (let i = 0; i < sonji.effects.length; i++) {
    const e = sonji.effects[i];
    const label = fx.EFFECTS[e.name].label;
    const secondsLeft = Math.ceil((e.until - Date.now()) / 1000);
    ctx.fillText(label + " " + secondsLeft + "s", 2, 20 + i * 9);
  }

  // sleeping: darken the screen and show Zzz
  if (sonji.state === "sleep") {
    ctx.fillStyle = "rgba(0, 0, 0, 0.91)"; // dark blue, 60% opaque
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const bob = Math.sin(performance.now() / 300) * 3; // gentle up-and-down
    ctx.fillStyle = "#ffffff";
    ctx.font = "16px monospace";
    ctx.textBaseline = "top";
    ctx.fillText("Zzz", sx + TILE, sy - 24 + bob);
  }

  // dialog box 
  if (dialog !== null) {
    ctx.fillStyle = "#e0f8d0"; // background
    ctx.fillRect(BOX_X, BOX_Y, BOX_W, BOX_H);

    ctx.strokeStyle = "#0f380f"; // border
    ctx.strokeRect(BOX_X + 0.5, BOX_Y + 0.5, BOX_W - 1, BOX_H - 1);

    // text: only the lines of the current page
    ctx.fillStyle = "#0f380f";
    ctx.font = FONT;
    ctx.textBaseline = "top";

    const start = dialog.page * LINES_PER_PAGE;
    const pageLines = dialog.lines.slice(start, start + LINES_PER_PAGE);

    for (let i = 0; i < pageLines.length; i++) {
      ctx.fillText(pageLines[i], BOX_X + 6, BOX_Y + 6 + i * 20);
    }

    const morePages = start + LINES_PER_PAGE < dialog.lines.length;
    const blinkOn = Math.floor(performance.now() / 400) % 2 === 0;
    if (morePages && blinkOn) {
      ctx.fillText("▼", BOX_X + BOX_W - 12, BOX_Y + BOX_H - 12);
    }

    //choice box
    if (dialog.choosing){
      // choice box will appear above the text box
      const choiceH = dialog.choices.length * 20 + 8; 
      const choiceY = BOX_Y - choiceH - 8;

      ctx.fillStyle = "#e0f8d0";
      ctx.fillRect(BOX_X, choiceY, BOX_W, choiceH);
      ctx.strokeStyle = "#0f380f";
      ctx.strokeRect(BOX_X + 0.5, choiceY + 0.5, BOX_W - 1, choiceH - 1);

      ctx.fillStyle = "#0f380f";
      for (let i = 0; i < dialog.choices.length; i++) {
        const marker = i === dialog.selected ? "▶ " : "  ";
        ctx.fillText(marker + dialog.choices[i].label, BOX_X + 6, choiceY + 4 + i * 20);
      }
    }
  }

  // bag menu 
  if (bagMenu !== null) {
    ctx.font = FONT; // set the font BEFORE measuring

    // width: as wide as the longest line, plus padding
    let widest = ctx.measureText("BAG").width;
    for (const id of sonji.inventory) {
      widest = Math.max(widest, ctx.measureText("▶ " + ITEMS[id].name).width);
    }
    const bagW = Math.ceil(widest) + 12; // 6 px padding left and right
    const bagH = (sonji.inventory.length + 1) * LINE_H + 8; // +1 line for the title
    const bagX = canvas.width - bagW - 4;
    const bagY = 28;

    ctx.fillStyle = "#e0f8d0";
    ctx.fillRect(bagX, bagY, bagW, bagH);
    ctx.strokeStyle = "#0f380f";
    ctx.strokeRect(bagX + 0.5, bagY + 0.5, bagW - 1, bagH - 1);

    ctx.fillStyle = "#0f380f";
    ctx.textBaseline = "top";
    ctx.fillText("BAG", bagX + 6, bagY + 4);

    for (let i = 0; i < sonji.inventory.length; i++) {
      const marker = i === bagMenu.selected ? "▶ " : "  ";
      const name = ITEMS[sonji.inventory[i]].name;
      ctx.fillText(marker + name, bagX + 6, bagY + 4 + (i + 1) * LINE_H); // row 0 is the title
    }
  }

  if (travelling) {
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // progress 0 → 1 over the 2 seconds, so the car drives across
    const progress = 1 - (travelling.until - Date.now()) / 2000;
    const carX = 300 - progress * (canvas.width + 80); // from off-screen left to off-screen right

    ctx.font = "48px sans-serif";
    ctx.textBaseline = "middle";
    ctx.fillText("🚗", carX, canvas.height / 2);
  }
  if (changingClothes) {
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  // club lights for falegnameria
  const inClub = rememberedZone?.fx === "club"; /* your condition: is she in the club? */
  if (inClub) {
    const now = performance.now();

    const hue = (now / 10) % 360; // colour slowly cycles through the rainbow
    const phase = (now % 60000 / 160) / 60000 / 160; // 0 → 1 within each beat (160 bpm)
    const strength = (1 - phase) ** 2; // sharp flash on the beat, quick fade
    const alpha = 0.1 + 0.3 * strength; // never fully off (0.1), up to 0.4 on the beat

    ctx.fillStyle = `hsla(${hue}, 100%, 50%, ${alpha})`;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  // minigame
  if (minigame){ minig.drawCatch(minigame, ctx, canvas); }

}

let last = performance.now();
function loop(now) {
  const dt = (now - last) / 1000;
  last = now;
  update(dt);
  draw();
  requestAnimationFrame(loop); // ask the browser to call loop again next frame
}
requestAnimationFrame(loop);