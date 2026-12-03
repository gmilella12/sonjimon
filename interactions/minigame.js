// minigame.js
import { clamp } from "../utils.js";

const BASKET_W = 32;
const ITEM_SIZE = 28; // about the emoji font size
const BASKET_H = 28;
const RATE = 200;
const RATEY = 120;

const FOODS = [
    { emoji: "🍓", good: true },
    { emoji: "🥥", good: true },
    { emoji: "🍉", good: true },
    { emoji: "🥐", good: false }, // gluten!
    { emoji: "🍕", good: false },
    { emoji: "🍝", good: false },
];

export function startCatch(width, height) {
    // returns the game's state: everything the mini-game needs to remember
    return {
        score: 0,
        lives: 3,
        playerX: width / 2 - BASKET_W / 2,
        width: width,
        height: height,
        spawnTimer: 0,
        items: [], // currently spawning
        over: false, // game over
        rewarded: false, // reward
        started: false
    };
}

export function updateCatch(game, dt, input) {
    // the mini-game's logic, every frame
    // random fruit is falling from up and she needs to catch it
    
    // restarting the game in case of game over
    if (game.over){
        if (input.aPressed) Object.assign(game, startCatch(game.width, game.height));
        else return;
    }

    if ( !game.started ){
        if (input.aPressed) game.started = true;
        else return;
    }
    
    if (input.left)  game.playerX = clamp(game.playerX - RATE * dt, 0, game.width - BASKET_W);
    if (input.right) game.playerX = clamp(game.playerX + RATE * dt, 0, game.width - BASKET_W);

    game.spawnTimer -= dt;

    if (game.spawnTimer <= 0){
        const kind = FOODS[Math.floor(Math.random() * FOODS.length)];
        game.items.push({ ...kind, x:  Math.random() * (game.width - BASKET_W), y: 1 }); // new object per falling item, copied from FOODS
        game.spawnTimer = 0.8; // resetting timer
    }

    const basketY = game.height - 40;
    for (const item of game.items){ // looping over items, not positions
        item.y += RATEY * dt;
        const caught =  item.x < game.playerX + BASKET_W && item.x + ITEM_SIZE > game.playerX && item.y < basketY + BASKET_H && item.y + ITEM_SIZE > basketY;
        if (caught){
            if (item.good) game.score += 1;
            else game.lives -= 1;
            item.caught = true; // mark it, to be removed after the loop
        }
    }
    // keep only items that weren't caught and are still on screen
    game.items = game.items.filter(item => !item.caught && item.y < game.height);
    
    // game over
    if (game.lives <= 0){
        game.over = true;
        // saving the best catch
        const best = Number(localStorage.getItem("catch-best")) || 0;
        if (game.score > best) localStorage.setItem("catch-best", game.score);
        game.best = Math.max(best, game.score);
    }
}

export function drawCatch(game, ctx, canvas) {
    // a plain background so you can see it's running
    ctx.fillStyle = "#1a1a2e";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#ffffff";
    ctx.font = "16px monospace";
    ctx.textBaseline = "top";
    ctx.fillText("Score: " + game.score, 8, 8);
    ctx.fillText("❤️".repeat(Math.max(0, game.lives)), 240, 8);
    ctx.font = "28px sans-serif";
    ctx.fillText("🧺", game.playerX, game.height - 40);
    for (const item of game.items){ ctx.fillText(item.emoji, item.x, item.y); }

    // explanation when the game has not started yet
    if ( !game.started ){
        ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = "#ffffff";
        ctx.textAlign = "center";
        ctx.font = "14px monospace";
        ctx.fillText("Escaping the intollerance!", canvas.width / 2, canvas.height / 2 - 40);
        ctx.font = "10px monospace";
        ctx.fillText("◀ ▶ per muoverti", canvas.width / 2, canvas.height / 2);
        ctx.fillText("Evita il glutine, colleziona il cibo! ", canvas.width / 2, canvas.height / 2 + 22);
        ctx.fillText("A: inizia, B: esci", canvas.width / 2, canvas.height / 2 + 56);
        ctx.textAlign = "left"; // back to normal for the rest of the game
    }

    if (game.over) {
        ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = "#ffffff";
        ctx.textAlign = "center";
        ctx.font = "28px monospace";
        ctx.fillText("GAME OVER", canvas.width / 2, canvas.height / 2 - 40);
        ctx.font = "16px monospace";
        ctx.fillText("Punti: " + game.score, canvas.width / 2, canvas.height / 2);
        ctx.fillText("Record: " + game.best, canvas.width / 2, canvas.height / 2 + 22);
        ctx.fillText("A: rigioca B: esci", canvas.width / 2, canvas.height / 2 + 56);
        ctx.textAlign = "left"; // back to normal for the rest of the game
    }
}