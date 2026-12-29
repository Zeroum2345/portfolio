/*! Cérebro low poly: malha simplificada a partir do atlas anatômico MNI ICBM152 2009a, projetados em canvas 2D.
Copyright (C) 1993–2004 Louis Collins, McConnell Brain Imaging Centre, Montreal Neurological Institute, McGill University. */
import G from './geo.json';

const box = document.querySelector('.brain'), cv = box.querySelector('canvas'), cx = cv.getContext('2d');
const nos = [...box.querySelectorAll('.node')], botao = box.querySelector('.motion');
// na versão compilada, #ffffff vira #fff
const css = getComputedStyle(box), cor = nome => {
  const c = css.getPropertyValue(nome).trim().slice(1), h = c.length === 3 ? c.replace(/./g, '$&$&') : c;
  return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16));
};
const FUNDO = cor('--bg'), REDE = cor('--ink'), LUZ = cor('--accent');
const mistura = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), rgb = c => `rgb(${c.map(Math.round)})`;
const calmo = matchMedia('(prefers-reduced-motion: reduce)'), estreito = matchMedia('(max-width: 800px)');
// geo.json: v = x, y, z em décimos de milímetro; f = triângulos; s = arestas de cada triângulo que correm por um sulco, um bit por aresta; nos = pontos com nome, na ordem dos links
const P = G.v.map(v => v / 10), F = G.f, SULCO = G.s, NOS = G.nos, n = P.length / 3, m = F.length / 3;
const X = new Float32Array(n), Y = new Float32Array(n), Z = new Float32Array(n), H = new Float32Array(n);
const ultima = new Int32Array(n), frentes = new Uint8Array(n), ordem = [];

// normais: a de cada face e, somadas, a de cada ponto
const noSulco = new Uint8Array(n);
SULCO.forEach((s, i) => { for (let e = 0; e < 3; e++) if (s >> e & 1) noSulco[F[i * 3 + e]] = noSulco[F[i * 3 + (e + 1) % 3]] = 1; });
// face do outro lado de cada aresta, para achar o contorno
const lado = new Map(), OUTRA = new Int32Array(m * 3).fill(-1);
for (let i = 0; i < m * 3; i++) {
  const a = F[i], b = F[i - i % 3 + (i + 1) % 3], k = Math.min(a, b) * n + Math.max(a, b);
  if (lado.has(k)) { const j = lado.get(k); OUTRA[i] = j / 3 | 0; OUTRA[j] = i / 3 | 0; } else lado.set(k, i);
}
const deFrente = new Uint8Array(m);
const NF = new Float32Array(m * 3), N = new Float32Array(n * 3);
const unit = (v, i) => { const l = Math.hypot(v[i], v[i + 1], v[i + 2]) || 1; v[i] /= l; v[i + 1] /= l; v[i + 2] /= l; };
for (let i = 0; i < m * 3; i += 3) {
  const [a, b, c] = [F[i] * 3, F[i + 1] * 3, F[i + 2] * 3], u = [0, 1, 2].map(k => P[b + k] - P[a + k]), v = [0, 1, 2].map(k => P[c + k] - P[a + k]);
  for (let k = 0; k < 3; k++) {
    NF[i + k] = u[(k + 1) % 3] * v[(k + 2) % 3] - u[(k + 2) % 3] * v[(k + 1) % 3];
    for (const p of [a, b, c]) N[p + k] += NF[i + k];
  }
  unit(NF, i);
}
for (let i = 0; i < n * 3; i += 3) unit(N, i);

const CASA = { yaw: .4, pitch: .26 }, LIM = { yaw: .5, pitch: .25 };   // radianos; levemente de frente; geometria/2_malha.py usa a mesma vista
const FOCO = 1150, RAIO = 130;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
let w = 0, h = 0, esc = 1, ox = 0, oy = 0, yaw = CASA.yaw - .8, pitch = CASA.pitch, alvoY = CASA.yaw, alvoP = CASA.pitch;
let mx = -1e4, my = -1e4, ativo = null, arrasto = null, visivel = true, quadro = 0, antes = 0;
if (calmo.matches) yaw = CASA.yaw;

function mede() {
  const r = box.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
  w = r.width; h = r.height; cv.width = Math.round(w * d); cv.height = Math.round(h * d);
  cx.setTransform(d, 0, 0, d, 0, 0);
  esc = Math.min(w / (estreito.matches ? 194 : 196), h / 172) * .84;
  ox = w * (estreito.matches ? .5 : .48); oy = h * .5;
  acorda();
}
const acorda = () => { if (!quadro && visivel) { antes = 0; quadro = requestAnimationFrame(passo); } };
const mira = (y, p) => { alvoY = CASA.yaw + clamp(y, -LIM.yaw, LIM.yaw); alvoP = CASA.pitch + clamp(p, -LIM.pitch, LIM.pitch); descansa(); acorda(); };

// sem interação por 2 s, balança devagar em torno de onde parou, sem passar do limite de giro
const BALANCO = .12, PERIODO = 9000;
let balanca = false, pausado = false, espera = 0, fase = 0, centro = 0;
function descansa() {
  balanca = false; clearTimeout(espera);
  if (calmo.matches || pausado) return;
  espera = setTimeout(() => {
    if (ativo || arrasto) return;
    balanca = true; fase = 0; centro = CASA.yaw + clamp(alvoY - CASA.yaw, BALANCO - LIM.yaw, LIM.yaw - BALANCO); acorda();
  }, 2000);
}

function passo(t) {
  if (balanca && antes && t - antes < 30) { quadro = requestAnimationFrame(passo); return; }   // 30 qps bastam para o balanço
  quadro = 0;
  const dt = antes ? Math.min(t - antes, 50) : 16; antes = t;
  const k = calmo.matches ? 1 : 1 - Math.exp(-dt / 260), kh = calmo.matches ? 1 : 1 - Math.exp(-dt / 110);
  if (balanca) { fase += dt; alvoY = centro + BALANCO * Math.sin(fase / PERIODO * 2 * Math.PI); }
  yaw += (alvoY - yaw) * k; pitch += (alvoP - pitch) * k;
  let vivo = balanca || Math.abs(alvoY - yaw) + Math.abs(alvoP - pitch) > .0006;
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);

  const gira = (v, j) => { const b = v[j + 2] * cy - v[j] * sy; return [v[j] * cy + v[j + 2] * sy, v[j + 1] * cp - b * sp, v[j + 1] * sp + b * cp]; };

  for (let i = 0; i < n; i++) {
    const [a, vy, vz] = gira(N, i * 3), [px, py, pz] = gira(P, i * 3), e = esc * FOCO / (FOCO - pz * 1.6);
    let x = ox + px * e, y = oy - py * e;
    const p = 1 - Math.hypot(x - mx, y - my) / RAIO, quer = p > 0 && vz > 0 ? p * p * (3 - 2 * p) : 0, dh = quer - H[i];
    if (Math.abs(dh) > .004) { H[i] += dh * kh; vivo = true; } else H[i] = quer;
    X[i] = x + a * H[i] * 14; Y[i] = y - vy * H[i] * 14; Z[i] = pz;           // perto do ponteiro, a malha se ergue pela própria normal
  }
  pinta(gira);
  if (vivo) quadro = requestAnimationFrame(passo);   // sem acorda(), que zera o relógio
}

// só pontos e ligações. Cada triângulo apaga o que está atrás dele, sem ser pintado: senão as duas faces do cérebro se misturam
function pinta(gira) {
  cx.clearRect(0, 0, w, h);
  ordem.length = 0; frentes.fill(0); deFrente.fill(0);
  for (let i = 0; i < m * 3; i += 3) {
    const [a, b, c] = [F[i], F[i + 1], F[i + 2]];
    if ((X[b] - X[a]) * (Y[c] - Y[a]) - (X[c] - X[a]) * (Y[b] - Y[a]) >= 0) continue;
    ordem.push([i, Z[a] + Z[b] + Z[c]]); frentes[a] = frentes[b] = frentes[c] = deFrente[i / 3] = 1;
  }
  ordem.sort((a, b) => a[1] - b[1]);
  ultima.fill(-1);
  ordem.forEach(([i], k) => { ultima[F[i]] = ultima[F[i + 1]] = ultima[F[i + 2]] = k; });
  cx.lineJoin = 'round'; const fino = Math.max(.75, esc * .22);
  const r0 = Math.max(1.1, esc * Math.min(.85, 19 / Math.sqrt(n)));
  ordem.forEach(([i, z], k) => {
    const t = [F[i], F[i + 1], F[i + 2]], [a, vy, vz] = gira(NF, i), q = (H[t[0]] + H[t[1]] + H[t[2]]) / 3;
    // uma luz só, do alto à esquerda, fixa na sala: é ela que dá o volume quando ele gira
    const luz = clamp(-.38 * a + .5 * vy + .78 * vz, 0, 1), perto = clamp(.78 + z / 600, .5, 1);
    cx.beginPath(); cx.moveTo(X[t[0]], Y[t[0]]); cx.lineTo(X[t[1]], Y[t[1]]); cx.lineTo(X[t[2]], Y[t[2]]); cx.closePath();
    const forca = perto * (.6 + .4 * luz), tinta = mistura(REDE, LUZ, q), traco = v => rgb(mistura(FUNDO, tinta, Math.max(q * .8, v)));
    cx.fillStyle = rgb(FUNDO); cx.fill();
    cx.lineWidth = fino; cx.strokeStyle = traco(forca * .5); cx.stroke();
    // sulcos e contorno são o desenho do cérebro: mesma rede, com traço mais forte
    const forte = e => SULCO[i / 3] >> e & 1 || (OUTRA[i + e] >= 0 && !deFrente[OUTRA[i + e]]);
    if (forte(0) || forte(1) || forte(2)) {
      cx.beginPath();
      for (let e = 0; e < 3; e++) if (forte(e)) { cx.moveTo(X[t[e]], Y[t[e]]); cx.lineTo(X[t[(e + 1) % 3]], Y[t[(e + 1) % 3]]); }
      cx.lineWidth = fino * 2; cx.strokeStyle = traco(forca); cx.stroke();
    }
    for (const p of t) if (ultima[p] === k) {
      cx.fillStyle = rgb(mistura(FUNDO, mistura(REDE, LUZ, H[p]), Math.max(H[p], forca * (noSulco[p] ? 1 : .65))));
      cx.beginPath(); cx.arc(X[p], Y[p], r0 * (noSulco[p] ? 1.25 : 1) * (1 + H[p] * .8), 0, 6.2832); cx.fill();
    }
  });
  cx.fillStyle = rgb(LUZ);
  NOS.forEach((i, k) => {
    const el = nos[k], frente = !!frentes[i], on = el === ativo && frente;
    el.style.transform = `translate(${X[i].toFixed(1)}px,${Y[i].toFixed(1)}px)`;
    el.classList.toggle('behind', !frente); el.classList.toggle('on', on);
    if (!frente) return;
    cx.beginPath(); cx.arc(X[i], Y[i], Math.max(5, r0 * 1.8) * (on ? 1.4 : 1), 0, 6.2832); cx.fill();
  });
}

function ativa(el) {
  if (ativo === el) return;
  ativo = el;
  if (el) { 
    const x = X[NOS[nos.indexOf(el)]], larg = el.firstElementChild.offsetWidth + 44, cabeD = x + larg < w, cabeE = x > larg;
    el.classList.toggle('left', !cabeD && cabeE); el.classList.toggle('above', !cabeD && !cabeE);
    el.style.setProperty('--dx', clamp(x - larg / 2, 8, w - larg + 32) - x + el.offsetWidth / 2 + 'px');   // sem lado livre: vai para cima do ponto
  }
  descansa(); acorda();
}
const local = e => { const r = box.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };

// mouse: o olhar dele segue o ponteiro em qualquer lugar da primeira tela; sobre um ponto com nome, para
addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse' || !visivel) return;
  [mx, my] = local(e);
  if (calmo.matches || ativo?.matches(':hover')) return acorda();
  mira((mx - ox) / Math.max(w, 1) * 1.1, (my - oy) / Math.max(h, 1) * .64);
}, { passive: true });
document.documentElement.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { mx = my = -1e4; mira(0, 0); } });

// toque: arrastar para os lados gira; para cima e para baixo a página rola (touch-action no CSS)
let toque = false;
box.addEventListener('pointerdown', e => {
  toque = e.pointerType !== 'mouse'; if (!toque) return;
  arrasto = { x: e.clientX, y: alvoY - CASA.yaw }; [mx, my] = local(e); descansa(); acorda();
  if (!e.target.closest('.node')) ativa(null);
});
box.addEventListener('pointermove', e => { if (toque && arrasto) { [mx, my] = local(e); mira(arrasto.y + (e.clientX - arrasto.x) / w * 2.2, 0); } });
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, () => { if (arrasto) { arrasto = null; mx = my = -1e4; descansa(); acorda(); } });

nos.forEach((el, k) => {
  el.draggable = false;
  el.addEventListener('pointerenter', e => e.pointerType === 'mouse' && ativa(el));
  el.addEventListener('pointerleave', e => e.pointerType === 'mouse' && ativa(nos.find(o => o.matches(':focus-visible')) ?? null));
  el.addEventListener('focus', () => {
    if (!el.matches(':focus-visible')) return;
    const j = NOS[k] * 3; mx = my = -1e4;                                    // pelo teclado, o ponto vem para a frente
    mira(-Math.atan2(N[j], N[j + 2]) - CASA.yaw, 0); ativa(el);
  });
  el.addEventListener('blur', () => ativa(null));
  // no toque, o primeiro toque mostra o nome e o segundo abre; pelo teclado, abre direto
  let primeiro = false;
  el.addEventListener('pointerdown', e => { primeiro = e.pointerType !== 'mouse' && ativo !== el; });
  el.addEventListener('keydown', () => { primeiro = false; });
  el.addEventListener('click', e => { if (primeiro) { primeiro = false; e.preventDefault(); ativa(el); } });
});

botao.hidden = false;
botao.addEventListener('click', () => {
  pausado = !pausado;
  botao.classList.toggle('paused', pausado);
  botao.setAttribute('aria-label', pausado ? botao.dataset.play : botao.dataset.pause);
  descansa();
});
calmo.addEventListener('change', descansa);
box.classList.add('ready');
descansa();
new ResizeObserver(mede).observe(box);
new IntersectionObserver(([e]) => { visivel = e.isIntersecting; if (visivel) acorda(); else { cancelAnimationFrame(quadro); quadro = 0; } }).observe(box);
