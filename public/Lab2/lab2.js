/* eslint-disable camelcase */

const canvas = document.getElementById('canvas');
const context = canvas.getContext('2d');
const paletta = document.getElementById('colorPanel');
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

const alap_palcikak = [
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

let palcikak = [];
let palettaOrder = [];

function kever(array) {
  const copy = [...array]; /* Masoldt hogy ne modositsuk az eredetit */
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1)); /* veletlen index */
    [copy[i], copy[j]] = [copy[j], copy[i]]; /* elem csere */
  }
  return copy;
}

function rajzolCanvasra() {
  paletta.innerHTML = ''; /* regi gombok torlese */

  /* szinek vegigiteralasa */
  palettaOrder.forEach((color) => {
    const div = document.createElement('div'); /* uj szinelem */
    div.className = 'paletta';
    div.style.background = color;
    div.style.border = '1px solid black';
    div.style.width = '40px';
    div.style.height = '20px';
    div.style.margin = '3px';
    div.style.cursor = 'pointer';

    div.addEventListener('click', () => {
      if (!gameover) {
        /* eslint-disable-next-line no-use-before-define */
        kivalasztottSzin(color);
      }
    });
    paletta.appendChild(div); /* hozzaadjuk a palettahoz */
  });
}

/* kirajol fuggveny*/
function kirajzol() {
  /* kitoroljuk a canvast*/
  context.clearRect(0, 0, canvas.width, canvas.height);
  /* a palcikakat hozzaadjuk */
  palcikak.forEach((s) => {
    context.beginPath();
    context.moveTo(s.x1, s.y1);
    context.lineTo(s.x2, s.y2);
    context.lineWidth = 6;
    context.strokeStyle = s.color;
    context.stroke();
  });

  rajzolCanvasra();
}

function kitorolSzin(szin) {
  const index = palettaOrder.findIndex((c) => c.toLowerCase() === szin.toLowerCase());
  if (index !== -1) {
    palettaOrder.splice(index, 1);
  }
}

function kivalasztottSzin(kiv_szin) {
  if (palcikak.length === 0) return; /* ha nincs tobb palcika kilepunk */

  const legfelso = palcikak[palcikak.length - 1]; /* a legfelso palcika */

  if (legfelso.color === kiv_szin) {
    palcikak.pop(); /* legfelso palcika torlese */
    kitorolSzin(legfelso.color); /* eltuntetjuk a szint a palettabol */
    kirajzol(); /* ujra rajzoljuk */
    if (palcikak.length === 0) {
      uzenet.textContent = 'Gratulalok, nyertel!';
      gameover = true;
    }
  } else {
    eletek--;
    eletSzam.textContent = eletek;
    uzenet.textContent = 'Helytelen, -1 elet!';
    if (eletek === 0) {
      uzenet.textContent = 'Veszitettel, probald ujra!';
      gameover = true;
    }
  }
}

/* restart fuggveny segitsegevel uj jatekot tudunk kezdeni*/
function restart() {
  eletek = 3;
  gameover = false;
  eletSzam.textContent = eletek;
  uzenet.textContent = '';
  /* a szineket osszekeverjuk veletlenszeruen amelyeket hozzarendelunk a palcikakhoz*/
  const kevert_szinek = kever(alap_szinek);
  /* palcikak feltoltese pozicioval + szinuket*/
  palcikak = alap_palcikak.map((pos, i) => {
    return { x1: pos.x1, y1: pos.y1, x2: pos.x2, y2: pos.y2, color: kevert_szinek[i] };
  });

  palettaOrder = kever(kevert_szinek.slice()); /* paletta sorrend keverese */
  kirajzol();
}

restartGomb.addEventListener('click', () => {
  restart();
});
restart();
