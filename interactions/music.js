// music.js
export const SONGS = {
  jazz: ["./interactions/music/jazz1.mp3", "./interactions/music/jazz2.mp3"],
  pop: ["./interactions/music/pop1.mp3", "./interactions/music/pop2.mp3", "./interactions/music/pop3.mp3"],
  bass: ["./interactions/music/bass/Yunk - Lacking Input.mp3"],
  ambient: ["./interactions/music/ambient/Various Artists - 22° Halo - 01 Genus Aix - Trickster.mp3"],
  halo: [
    "./interactions/music/ambient/Various Artists - 22° Halo - 01 Genus Aix - Trickster.mp3",
  ],
  reggae: [
    "./interactions/music/reggae/Rockers International Records - King Tubby's Meets the Rockers Uptown - 01 Keep on Dubbing.mp3",
    "./interactions/music/reggae/Rockers International Records - King Tubby's Meets the Rockers Uptown - 11 Frozen Dub.mp3"
  ],
  jungle: [
    "./interactions/music/jungle/02. Artificial Red - Shimmer.mp3"
  ],
  marcoA: ["./interactions/music/voices/marcoA.mp3"],
  lucaB: ["./interactions/music/voices/lucaB.mp3"],
  house: ["./interactions/music/house/02 - Slumberland (Rhythm Invention Mix)_converted.mp3"],
  phoneCall: ["./interactions/music/voices/phoneCall.mp3"],
  voiceMessages: [
    "./interactions/music/voices/voice1.mp3",
    "./interactions/music/voices/voice2.mp3",
  ],
};

let current = null; // the song playing right now
let currentGenre = null; // saving the genre played right now

export function playMusic(genre, autoplay=true) {
  stopMusic(); // only one song at a time
  const list = SONGS[genre];
  const file = list[Math.floor(Math.random() * list.length)];
  current = new Audio(file);
  if (autoplay) current.onended = () => playMusic(genre, true); // when it ends, play another from the same genre
  else current.onended = () => {current = null; currentGenre = null};
  current.play();
  currentGenre = genre;;
}

export function nowPlaying(){ return currentGenre; }

export function stopMusic() {
  if (current) {
    current.pause();
    current = null;
    currentGenre = null;
  }
}