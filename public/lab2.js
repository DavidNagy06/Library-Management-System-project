const canvas = document.getElementById('canvas');
const context = canvas.getContext('2d');
const restartGomb = document.getElementById('restart');

let eletek = 3;
let gameover = false;

const alap_szinek = [
  '#F54927',
  '#1f0ae1ff',
  '#0dff00ff',
  '#6e0667ff',
  '#00bfffff',
  '#ffc801ff',
  '#6d6d6dff',
  '#d4ff00ff',
  '#ff00ccff',
  '#00ffa2ff',
];

const palcikak = [
  { x1: 80, y1: 60, x2: 300, y2: 340 },
  { x1: 120, y1: 50, x2: 400, y2: 300 },
  { x1: 160, y1: 80, x2: 380, y2: 340 },
  { x1: 200, y1: 30, x2: 500, y2: 350 },
  { x1: 250, y1: 60, x2: 450, y2: 370 },
  { x1: 140, y1: 150, x2: 480, y2: 250 },
  { x1: 100, y1: 200, x2: 440, y2: 100 },
  { x1: 60, y1: 250, x2: 350, y2: 60 },
  { x1: 80, y1: 300, x2: 370, y2: 120 },
  { x1: 200, y1: 200, x2: 550, y2: 80 },
];

function kever(array) {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
function restart() {
  eletek = 3;
  gameover = false;
  kever(alap_szinek);
}
