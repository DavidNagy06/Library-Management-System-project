/* eslint-disable camelcase */
const canvas = document.getElementById('canvas');
const context = canvas.getContext('2d');
const eletSzam = document.getElementById('eletSzam');
const uzenet = document.getElementById('uzenet');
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

let randomOrder = [];
let canvasOrder = [];

function kever(array) {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/* kirajol fuggveny*/
function kirajzol() {
  /* kitoroljuk a canvast*/
  context.clearRect(0, 0, canvas.width, canvas.height);
  /* a palcikakat hozzaadjuk es a legutolsokent hozzaadott palcika lesz a legfelso */
  for (let i = 0; i < palcikak.length; i++) {
    const s = palcikak[i];
    context.beginPath();
    context.moveTo(s.x1, s.y1);
    context.lineTo(s.x2, s.y2);
    context.lineWidth = 6;
    context.strokeStyle = s.color;
    context.stroke();
  }

  /* rajzolCanvasra() - kesobbi fuggveny amely segitsegevel a convasra kirajzolodnak a palzikak*/
}

/* restart fuggveny segitsegevel uj jatekot tudunk kezdeni*/
function restart() {
  eletek = 3;
  gameover = false;
  eletSzam.textContent = eletek;
  uzenet.textContent = '';
  /* a szineket osszekeverjuk veletlenszeruen amelyeket hozzarendelunk a palcikakhoz*/
  const kevert_szinek = kever(alap_szinek);
  /* a randomOrderbe rakjuk a palcikakat + szinuket*/
  randomOrder = palcikak.map((pos, i) => {
    return { x1: pos.x1, y1: pos.y1, x2: pos.x2, y2: pos.y2, color: kevert_szinek[i] };
  });

  canvasOrder = kever(kevert_szinek.slice());
  kirajzol();
}
