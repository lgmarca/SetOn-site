// © 2026 SetOn. Movimento da página inicial: a barra que anda com a rolagem, o mapa por dia, a montagem da barra e as telas. Nada é guardado nem enviado.
// html[data-mov=on] (posto no <head>) liga as cenas presas à rolagem; quem pede movimento reduzido fica com a página parada.
const PECAS = {"ppm": 1300.0, "x": [0.612572, 0.108301], "y": [0.790415, -0.083933], "z": [0.0, -0.990569], "sombra": [-2.66667, -1.23333], "anilhas": {"25": {"r": 0.225, "h": 0.033, "t": 0.503}, "20": {"r": 0.225, "h": 0.0285, "t": 0.4985}, "15": {"r": 0.225, "h": 0.0235, "t": 0.4935}, "10": {"r": 0.1625, "h": 0.0175, "t": 0.3625}, "5": {"r": 0.114, "h": 0.0142, "t": 0.2622}, "2.5": {"r": 0.096, "h": 0.011, "t": 0.223}, "1.25": {"r": 0.079, "h": 0.009, "t": 0.187}}, "barra": {"l": 2.4, "a": 0.62, "x": -0.62}}, QUADROS = 64;
const raiz = document.documentElement, vivo = raiz.dataset.mov === 'on';
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const lim = (v, a = 0, b = 1) => Math.min(Math.max(v, a), b), mix = (a, b, t) => a + (b - a) * t;
const suave = t => t * t * (3 - 2 * t), trecho = (v, a, b) => lim((v - a) / (b - a));
let bloco, lingua, cenas = [], sujo = true, sy = scrollY, larg = 0, alt = 0;
const numero = v => v.toLocaleString(lingua, { maximumFractionDigits: 2 });
const foto = (src, pronta) => { const i = new Image(); i.decoding = 'async'; i.onload = pronta; i.src = src; return i; };
const boa = i => i && i.complete && i.naturalWidth > 0;
function ajusta(tela, l, a) { const d = Math.min(devicePixelRatio || 1, 2), w = Math.round(l * d), h = Math.round(a * d); if (tela.width !== w || tela.height !== h) { tela.width = w; tela.height = h; } return d; }

// ---------- 1. Abertura: a rolagem anda pelos quadros da barra ----------
const filmes = {}; // um por formato, dividido entre os três idiomas
function filme(tipo) {
  if (filmes[tipo]) return filmes[tipo];
  const q = new Array(QUADROS), ordem = [], pega = i => { if (!q[i]) ordem.push(i); q[i] = q[i] || 1; };
  pega(0); for (const passo of [16, 8, 4, 2, 1]) for (let i = 0; i < QUADROS; i += passo) pega(i); pega(QUADROS - 1);
  let vivos = 0; const segue = () => { while (vivos < 6 && ordem.length) { const i = ordem.shift(); vivos++; const fim = () => { vivos--; sujo = true; segue(); }; q[i] = foto(`img/q/${tipo}-${String(i).padStart(2, '0')}.webp`, fim); q[i].onerror = fim; } };
  segue(); return filmes[tipo] = q;
}
function abertura(el) {
  const palco = $('.cena', el), tela = $('.filme', el), g = tela.getContext('2d'), diz = $('.diz', el), topo = $('.topo', el), carga = $('.carga', el), n = $('.n b', carga), [antes, hoje] = $$('.quando span', carga);
  let L, A, curso, q, d, ult = '';
  return { el, usa: vivo,
    mede() { L = palco.clientWidth; A = palco.clientHeight; curso = el.offsetHeight - A; d = ajusta(tela, L, A); q = filme(L / A < 1 ? 'a' : 'l'); ult = ''; },
    quadro(y) {
      const p = curso > 50 ? lim(y / curso) : 0, alvo = Math.round(trecho(p, .03, .9) * (QUADROS - 1));
      let i = -1; for (let k = 0; k < QUADROS; k++) { if (boa(q[alvo - k])) { i = alvo - k; break; } if (boa(q[alvo + k])) { i = alvo + k; break; } }
      for (let k = -2; k < 5; k++) { const v = q[alvo + k]; if (boa(v) && !v.lido) { v.lido = 1; v.decode?.().catch(() => { }); } }
      if (i >= 0 && ult !== i) {
        ult = i; const f = q[i], e = Math.max(L * d / f.naturalWidth, A * d / f.naturalHeight), w = f.naturalWidth * e, h = f.naturalHeight * e, alto = L / A < 1;
        g.imageSmoothingQuality = 'high'; g.drawImage(f, (L * d - w) * (alto ? .5 : .75), (A * d - h) * (alto ? 1 : .8), w, h); tela.style.opacity = 1;
      }
      const sai = trecho(p, .02, .2); diz.style.opacity = topo.style.opacity = 1 - suave(sai); diz.style.transform = `translateY(${(-suave(sai) * 70).toFixed(1)}px)`; diz.style.visibility = topo.style.visibility = sai === 1 ? 'hidden' : '';
      const vem = suave(trecho(p, .3, .46)), troca = suave(trecho(p, .68, .84)); carga.style.opacity = vem; carga.style.transform = `translateY(${((1 - vem) * 50).toFixed(1)}px)`;
      n.textContent = numero(Math.round((80 + 2.5 * troca) * 2) / 2);
      el.style.setProperty('--some', suave(trecho(y, curso - A * .16, curso + A * .04)).toFixed(3));
      antes.style.opacity = 1 - trecho(troca, 0, .42); hoje.style.opacity = trecho(troca, .5, 1);
    } };
}

// ---------- 2. Mapa: cada dia rolado pinta os músculos daquele treino ----------
function mapa(el) {
  let curso, e = -1;
  return { el, usa: vivo, mede() { curso = el.offsetHeight - $('.larg', el).offsetHeight; }, quadro(y) { const p = curso > 50 ? y / curso : trecho(y, -innerHeight * .7, 0), n = p < .12 ? 0 : p < .42 ? 1 : p < .72 ? 2 : 3; if (n !== e) el.dataset.dia = e = n; } };
}

// ---------- 3. Sua vez: as anilhas são fotos em camadas. A câmera não tem perspectiva, então deslizar na barra é só deslocar a foto; a sombra de cada anilha na de dentro é calculada pela direção do sol. ----------
const imgs = {}; let pedidas = false;
function pedePecas() { if (pedidas || !PECAS) return; pedidas = true; for (const n of ['barra', 'manga', ...Object.keys(PECAS.anilhas).flatMap(k => [k + '-s', k + '-n'])]) imgs[n] = foto(`img/p/${n}.webp`, () => { sujo = true; }); }
function casco(p) { p.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const v = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), meio = l => { const s = []; for (const q of l) { while (s.length > 1 && v(s.at(-2), s.at(-1), q) <= 0) s.pop(); s.push(q); } s.pop(); return s; }; return [...meio(p), ...meio(p.reverse())]; }
/** Desenha a barra com as peças [{kg, x (centro, em metros), em (0 a 1, presença)}] na ordem em que entraram. */
function desenhaBarra(g, S, ox, oy, A, pecas) {
  const { x: X, y: Y, z: Z, sombra, anilhas, barra: B } = PECAS, base = imgs.barra; if (!boa(base)) return false;
  const pt = (x, y, z) => [ox + S * (x * X[0] + y * Y[0] + z * Z[0]), oy + S * (x * X[1] + y * Y[1] + z * Z[1])];
  const disco = (x, r, y = 0, z = 0) => Array.from({ length: 56 }, (_, i) => { const t = i * Math.PI / 28; return pt(x, y + r * Math.cos(t), z + r * Math.sin(t)); });
  const recorta = pts => { g.beginPath(); pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p)); g.closePath(); g.clip(); };
  const [cx, cy] = pt(B.x, 0, 0), bw = B.l * S, bh = B.a * S, bx = cx - bw / 2, by = cy - bh / 2, w = base.naturalWidth, h = base.naturalHeight, poeBase = () => g.drawImage(base, bx, by, bw, bh);
  poeBase(); if (by > 0) g.drawImage(base, 0, 1, w, 1, bx, -1, bw, by + 1.5); if (by + bh < A) g.drawImage(base, 0, h - 2, w, 1, bx, by + bh - .5, bw, A - by - bh + 1);
  pecas.forEach((p, i) => {
    const m = anilhas[p.kg], sol = imgs[p.kg + '-s'], esc = imgs[p.kg + '-n'], t = m.t * S, [px, py] = pt(p.x, 0, 0), face = p.x + m.h; if (!boa(sol) || p.em <= 0) return;
    g.globalAlpha = p.em; g.drawImage(sol, px - t / 2, py - t / 2, t, t);
    if (boa(esc)) for (const o of pecas.slice(i + 1)) {
      const k = anilhas[o.kg], a = Math.max(0, o.x - k.h - face), b = a + 2 * k.h; if (o.em <= 0) continue;
      g.save(); recorta(casco([...disco(face, k.r, a * sombra[0], a * sombra[1]), ...disco(face, k.r, b * sombra[0], b * sombra[1])])); g.globalAlpha = p.em * o.em; g.drawImage(esc, px - t / 2, py - t / 2, t, t); g.restore();
    }
    g.globalAlpha = 1; g.save(); recorta(casco([...disco(face, .0252), ...disco(face + .6, .0252)])); poeBase(); if (boa(imgs.manga)) { g.globalAlpha = p.em * trecho(p.x, .56, .4); g.drawImage(imgs.manga, bx, by, bw, bh); } g.restore();
  });
  return true;
}
function montar(el) {
  const casa = $('.ferro', el), tela = $('canvas', el), g = tela.getContext('2d'), total = $('.n b', el), lado = $('.lado b', el), aviso = $('.aviso', el), botoes = $$('.discos button', el), tira = $('.tira', el), limpa = $('.limpa', el), voz = $('.voz', el);
  const nova = (kg, t) => ({ kg: String(kg), t, vai: 1 }); let pecas = [25, 5, 1.25].map(k => nova(k, 1)), mostra = 82.5, S, ox, oy, L, A, d, perto = 0;
  const lista = () => pecas.filter(p => p.vai).map(p => +p.kg), soma = () => 20 + 2 * lista().reduce((a, b) => a + b, 0), cabe = kg => lista().reduce((s, k) => s + 2 * PECAS.anilhas[k].h, 2 * PECAS.anilhas[kg].h) < .375;
  const conta = () => {
    const l = lista(); lado.textContent = l.length ? l.map(numero).join(' + ') : lado.dataset.vazio; voz.textContent = `${numero(soma())} kg`;
    let cheia = false; for (const b of botoes) { const nao = !cabe(+b.dataset.kg); b.disabled = nao; cheia ||= nao; } aviso.style.opacity = cheia ? 1 : 0; aviso.setAttribute('aria-hidden', !cheia); tira.disabled = limpa.disabled = !l.length; sujo = true;
  };
  for (const b of botoes) b.onclick = () => { const kg = +b.dataset.kg; if (!cabe(kg)) return; pecas.push(nova(kg, 0)); conta(); };
  tira.onclick = () => { const p = pecas.findLast(p => p.vai); if (p) p.vai = 0; conta(); };
  limpa.onclick = () => { pecas.forEach(p => { p.vai = 0; }); conta(); };
  conta();
  return { el, usa: !!PECAS, mede() {
      const c = el.getBoundingClientRect(), r = casa.getBoundingClientRect(); L = el.clientWidth; A = el.clientHeight; d = ajusta(tela, L, A); const estreita = L < 752;
      S = Math.min(r.height * .98 / .46, L * (estreita ? .70 : .36) / .45); ox = r.left - c.left + r.width * (estreita ? .40 : .56); oy = r.top - c.top + r.height * .5; perto = estreita ? r.top - c.top : 0;
    },
    quadro(y, dt) {
      pedePecas();
      const falta = soma() - mostra; if (falta) { mostra = Math.abs(falta) < .3 || !vivo ? soma() : mostra + falta * (1 - Math.exp(-dt * 6)); total.textContent = numero(mostra === soma() ? mostra : Math.round(mostra)); sujo = true; }
      let x = 0, atraso = 0; const cena = [];
      for (const p of [...pecas].reverse()) if (!p.vai && p.t > 0 && (p.fora ??= atraso++ * .09) > 0) p.fora -= dt; // ao limpar, saem uma depois da outra
      for (const p of pecas) {
        const h = PECAS.anilhas[p.kg].h; if (p.vai ? p.t < 1 : p.t > 0 && !(p.fora > 0)) { p.t = lim(p.t + (p.vai ? 1 : -1) * dt / (vivo ? 1 : .3)); sujo = true; } if (!p.vai && p.t > 0) sujo = true;
        const e = suave(p.t), fim = x + h; cena.push({ kg: p.kg, x: vivo ? mix(Math.max(.6, fim + .2), fim, e) : fim, em: suave(trecho(p.t, 0, .2)) }); x += 2 * h * (p.vai ? 1 : e);
      }
      pecas = pecas.filter(p => p.vai || p.t > 0);
      g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, L, A); g.imageSmoothingQuality = 'high'; if (!desenhaBarra(g, S, ox, oy, A, cena)) return;
      if (perto) { const m = g.createLinearGradient(0, perto - 5, 0, perto + 85); m.addColorStop(0, '#000'); m.addColorStop(1, '#0000'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = m; g.fillRect(0, 0, L, perto + 85); g.globalCompositeOperation = 'source-over'; }
      el.dataset.pronta = 1;
    } };
}

// ---------- 4. Telas do app: baralho que abre em leque ----------
function leque(el) {
  const cartas = $$('li', el); let L, A;
  return { el, usa: vivo, mede() { L = innerWidth; A = innerHeight; }, quadro(y) {
    const q = suave(trecho(y, -A * .7, A * .02)), passo = Math.min(L * (L < 752 ? .37 : .27), cartas[0].offsetWidth * 1.1);
    cartas.forEach((c, i) => { const k = i - 1; c.style.transform = `translate(calc(-50% + ${(k * passo * q).toFixed(1)}px),${((1 - q) * 110 + Math.abs(k) * 30 * q).toFixed(1)}px) rotate(${(k * mix(1.5, 5, q)).toFixed(2)}deg) scale(${mix(.92, 1, q).toFixed(3)})`; });
  } };
}
/** Foto de fundo: anda um pouco mais devagar que a página, como algo que está longe. */
function longe(el) { const f = $('.foto', el); return { el, usa: vivo && !!f, mede() { }, quadro(y) { f.style.transform = `translateY(${(lim(y / innerHeight, -1, 1.5) * 5).toFixed(2)}%)`; } }; }

// ---------- Relógio único ----------
function mede() {
  larg = innerWidth; alt = innerHeight; bloco = $(`#${raiz.dataset.idioma || 'pt'}`); lingua = raiz.lang;
  if (!cenas.length || !bloco.contains(cenas[0].el)) cenas = [abertura($('.heroi', bloco)), mapa($('.mapa', bloco)), montar($('.montar', bloco)), leque($('.leque', bloco)), ...['.serie', '.leque'].map(s => longe($(s, bloco)))];
  for (const c of cenas) if (c.usa) { c.mede(); c.topo = c.el.getBoundingClientRect().top + scrollY; c.alto = c.el.offsetHeight; }
  sujo = true;
}
const viu = new IntersectionObserver(l => l.forEach(e => e.isIntersecting && e.target.classList.add('viu')), { threshold: .5 }); if (vivo) $$('.g-corrida').forEach(e => viu.observe(e));
mede(); addEventListener('load', mede); addEventListener('idioma', () => { sy = 0; mede(); });
for (const r of $$('.mapa input')) r.addEventListener('change', () => { r.closest('.mapa').dataset.dia = 3; });
// No celular a barra do navegador muda a altura a cada rolagem: só refaz a conta quando muda de verdade.
addEventListener('resize', () => { if (innerWidth !== larg || Math.abs(innerHeight - alt) > 140) mede(); });
let antes = performance.now(), visto = -1;
function quadro(t) {
  const dt = lim((t - antes) / 1000, .001, .032); antes = t;
  sy = Math.abs(scrollY - sy) > alt * 2.5 ? scrollY : sy + (scrollY - sy) * (1 - Math.exp(-dt * 11)); if (Math.abs(scrollY - sy) < .3) sy = scrollY;
  if (sujo || sy !== visto) { sujo = false; visto = sy; for (const c of cenas) if (c.usa && sy + alt * 1.6 > c.topo && sy < c.topo + c.alto) c.quadro(sy - c.topo, dt); }
  requestAnimationFrame(quadro);
}
requestAnimationFrame(quadro);
window.seton = { desenhaBarra, pedePecas, imgs, PECAS }; // usado só pelos testes
