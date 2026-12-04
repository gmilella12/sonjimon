import { applyStats, GLUTEN_PENALTY } from "./utils.js";
import { addEffect } from "./effects.js";

export const ITEMS = {
  focaccia: { 
    name: "Focaccia", 
    type: "food",  
    stats: {satiety: 20, happiness: -10, energy: 10}, 
    gluten: true,
    text: "Buono, ma mi fara' molto male..."
    },
  gfBread: { 
    name: "Pane senza glutine", 
    type: "food", 
    stats: {satiety: 25, happiness: 10, energy: 10}, 
    gluten: false,
    text: "Crock... Crock...",
    },
  peroni: { 
    name: "Peroni", 
    type: "drink", 
    stats: {happiness: 15, energy: 5}, 
    effect: "drunk",
    text: "Ahh bella fresca!",
    },
  cola: { 
    name: "Coca-cola", 
    type: "drink", 
    stats: {energy: 5}, 
    text: "Buona!",
  },
  burger: { 
    name: "Burger", 
    type: "food", 
    stats: {satiety: 25, happiness: 5, energy: 10},
    text: "Buono!",
  },
  camera: {
    name: "Camera",
    type: "gadget",
    text: "Vediamo un po' di ricordi!"
  },
  joint: {
    name: "Joint",
    type: "joint",
    stats: {happiness: 10, energy: -5}, 
    effect: "stoned",
  },
  cassette: {
    name: "22° Halo",
    type: "gadget",
    text: "Bobby 6 1 mito!"
  },
  phone: {
    name: "Phone",
    type: "gadget",
    text: "Speriamo risponda..."
  },
  cocaine: { 
    name: "Cocaine", 
    type: "cocaine", 
    stats: {happiness: -10, energy: 5, socialBattery: 10, satiety: -10}, 
    effect: "cocaine",
    text: "Mo sort d pippotton!",
  },
};

export function useItem(s, itemId) {
    const item = ITEMS[itemId];
    applyStats(s, item.stats); 
    if (item.effect) addEffect(s, item.effect); // timed effect
    if (item.gluten) {
      applyStats(s, GLUTEN_PENALTY);
      addEffect(s, "sick");
    }
}