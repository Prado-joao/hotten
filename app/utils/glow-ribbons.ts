/**
 * Efeito "fitas de luz" do wordmark da página de apresentação.
 *
 * Uma palavra branca com brilho lilás e, saindo da base de cada "perna" das
 * letras, faixas de luz que descem retas e se abrem em leque até a borda
 * inferior. Cada faixa é um conjunto de polígonos aninhados (do violeta escuro
 * da borda ao amarelo do núcleo) somados com mistura aditiva, num buffer de
 * baixa resolução. O texto, o granulado e a vinheta são desenhados por cima,
 * na resolução real.
 *
 * Uso: `const fx = createGlowRibbons(canvas, options)`; depois
 * `fx.update({ ... })` para mudar opções e `fx.destroy()` para limpar tudo.
 */

export interface GlowRibbonsOptions {
  /** Palavra desenhada. */
  text: string;
  /** Tamanho da palavra: 1 ocupa cerca de 80% da largura. */
  scale: number;
  /** Quanto as faixas se abrem em leque até a borda inferior (0 = retas). */
  spread: number;
  /** Brilho das faixas, dos pulsos e do bloom (1 = padrão). */
  intensity: number;
  /** `font-family` usada no canvas. A fonte já deve estar carregada. */
  fontFamily: string;
  /** Peso da fonte (ex.: 400, 700). Use um peso que a fonte tenha de verdade. */
  fontWeight: number;
}

export interface GlowRibbons {
  update(options: Partial<GlowRibbonsOptions>): void;
  destroy(): void;
}

type Rgb = readonly [number, number, number];

/** Uma camada de cor da faixa, da borda (mais larga) ao núcleo (mais estreito). */
interface Layer {
  color: Rgb;
  /** Largura relativa à largura total da faixa. */
  width: number;
  /**
   * Largura do "buraco" central, relativa à largura total. As camadas de fora
   * são anéis: sem isso, o azul dos violetas somaria no centro e o núcleo
   * laranja viraria rosa.
   */
  inner: number;
  alpha: number;
  /** Até onde (0 = letras, 1 = borda inferior) a camada desce antes de sumir. */
  fadeEnd: number;
}

interface Ribbon {
  /** Posição horizontal da perna da letra, em px CSS. */
  x: number;
  /** Largura da faixa no topo, em px CSS. */
  width: number;
  /** -1 (extremo esquerdo da palavra) a 1 (extremo direito): lado do leque. */
  dir: number;
  /** Número fixo entre 0 e 1 que desencontra o balanço das faixas. */
  seed: number;
}

interface Pulse {
  /** Índice da faixa por onde o pulso desce. */
  ribbon: number;
  start: number;
  /** Velocidade em "comprimentos de faixa" por segundo. */
  speed: number;
  strength: number;
}

interface HottenPalette {
  background: string;
  violet: Rgb;
  magenta: Rgb;
  orange: Rgb;
  yellowSpark: Rgb;
  textPrimary: Rgb;
  layers: readonly Layer[];
}

// Lê os tokens do próprio canvas, para respeitar um tema fixado no trecho
// (ex.: .hotten-theme-dark no letreiro da home).
function readHottenPalette(element: Element): HottenPalette {
  const styles = getComputedStyle(element);
  const readColor = (token: string): Rgb => {
    const value = styles.getPropertyValue(token).trim();
    // O build encurta as cores que dá (#FF00FF vira #f0f): aceita 3 ou 6 dígitos.
    const digits = /^#([\da-f]{3}|[\da-f]{6})$/i.exec(value)?.[1];
    if (!digits) throw new Error(`Token de cor inválido: ${token}`);
    const hex = digits.length === 3 ? digits.replace(/./g, "$&$&") : digits;
    return [
      Number.parseInt(hex.slice(0, 2), 16),
      Number.parseInt(hex.slice(2, 4), 16),
      Number.parseInt(hex.slice(4, 6), 16),
    ];
  };

  const background = readColor("--hotten-bg");
  const violet = readColor("--hotten-violet");
  const magenta = readColor("--hotten-magenta");
  const orange = readColor("--hotten-orange");
  const yellowSpark = readColor("--hotten-yellow-spark");
  const textPrimary = readColor("--hotten-text-primary");
  const violetShade: Rgb = [
    Math.round(background[0] * 0.35 + violet[0] * 0.65),
    Math.round(background[1] * 0.35 + violet[1] * 0.65),
    Math.round(background[2] * 0.35 + violet[2] * 0.65),
  ];

  return {
    background: styles.getPropertyValue("--hotten-bg").trim(),
    violet,
    magenta,
    orange,
    yellowSpark,
    textPrimary,
    layers: [
      { color: violetShade, width: 1, inner: 0.62, alpha: 0.5, fadeEnd: 1 },
      { color: violet, width: 0.76, inner: 0.4, alpha: 0.45, fadeEnd: 0.9 },
      { color: magenta, width: 0.54, inner: 0.2, alpha: 0.42, fadeEnd: 0.72 },
      { color: orange, width: 0.36, inner: 0, alpha: 0.9, fadeEnd: 0.58 },
      { color: yellowSpark, width: 0.11, inner: 0, alpha: 0.55, fadeEnd: 0.26 },
    ],
  };
}

const MAX_DPR = 2;
/** O buffer das faixas tem 1/3 da resolução em px CSS. */
const BUFFER_DOWNSCALE = 3;
/** O bloom é o buffer reduzido mais 4 vezes e ampliado de volta. */
const BLOOM_DOWNSCALE = 4;
/** Pontos amostrados ao longo de cada faixa. */
const SEGMENTS = 48;
/** Altura (fração do canvas) do centro visual da palavra. */
const TEXT_CENTER_Y = 0.36;
/** Lado do ladrilho de granulado, em px CSS. */
const GRAIN_SIZE = 128;

// Animação de entrada (em segundos): a palavra surge em fade e as faixas
// escorrem das letras, as do centro antes das das pontas.
const INTRO_TEXT_FADE = 0.6;
const INTRO_RIBBON_START = 0.2;
const INTRO_RIBBON_DURATION = 0.8;
const INTRO_RIBBON_STAGGER = 0.3;
const INTRO_END =
  INTRO_RIBBON_START + INTRO_RIBBON_STAGGER + INTRO_RIBBON_DURATION;

const easeOutCubic = (x: number) => 1 - (1 - x) ** 3;

const rgba = ([r, g, b]: Rgb, a: number) =>
  `rgba(${r}, ${g}, ${b}, ${Math.max(0, Math.min(1, a))})`;
const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(max, value));
/** Pseudoaleatório determinístico entre 0 e 1. */
const hash = (n: number) => {
  const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};

function create2d(canvas: HTMLCanvasElement, willReadFrequently = false) {
  const ctx = canvas.getContext("2d", { willReadFrequently });
  if (!ctx) throw new Error("Canvas 2D indisponível");
  return ctx;
}

/**
 * Encontra as "pernas" das letras: trechos preenchidos numa linha logo acima
 * da base do texto. Devolve o centro (relativo ao centro da palavra) e a
 * largura de cada trecho, em px CSS.
 */
function findLegs(
  ctx: CanvasRenderingContext2D,
  text: string,
  font: string,
  fontSize: number,
): { x: number; width: number }[] {
  const canvas = ctx.canvas;
  ctx.font = font;
  const textWidth = ctx.measureText(text).width;
  const pad = 4;
  canvas.width = Math.max(1, Math.ceil(textWidth) + pad * 2);
  canvas.height = Math.max(1, Math.ceil(fontSize * 1.3));

  // Mudar o tamanho do canvas zera o estado do contexto.
  ctx.font = font;
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#fff";
  const baseline = Math.round(fontSize);
  ctx.fillText(text, pad, baseline);

  const row = clamp(Math.round(baseline - fontSize * 0.06), 0, canvas.height - 1);
  const pixels = ctx.getImageData(0, row, canvas.width, 1).data;

  const runs: { start: number; end: number }[] = [];
  let start = -1;
  for (let x = 0; x <= canvas.width; x++) {
    const filled = x < canvas.width && (pixels[x * 4 + 3] ?? 0) > 110;
    if (filled && start < 0) start = x;
    if (!filled && start >= 0) {
      runs.push({ start, end: x });
      start = -1;
    }
  }

  // Junta trechos quase encostados e descarta respingos de antialiasing.
  const merged: { start: number; end: number }[] = [];
  for (const run of runs) {
    const prev = merged[merged.length - 1];
    if (prev && run.start - prev.end < fontSize * 0.03) prev.end = run.end;
    else merged.push({ ...run });
  }

  return merged
    .filter((run) => run.end - run.start >= fontSize * 0.03)
    .map((run) => ({
      x: (run.start + run.end) / 2 - pad - textWidth / 2,
      width: run.end - run.start,
    }));
}

/** Ladrilho de granulado: pontos brancos com transparência aleatória. */
function createGrainTile(): HTMLCanvasElement {
  const tile = document.createElement("canvas");
  tile.width = GRAIN_SIZE;
  tile.height = GRAIN_SIZE;
  const ctx = create2d(tile);
  const image = ctx.createImageData(GRAIN_SIZE, GRAIN_SIZE);
  for (let i = 0; i < image.data.length; i += 4) {
    image.data[i] = 255;
    image.data[i + 1] = 255;
    image.data[i + 2] = 255;
    image.data[i + 3] = Math.random() < 0.5 ? Math.floor(Math.random() * 22) : 0;
  }
  ctx.putImageData(image, 0, 0);
  return tile;
}

export function createGlowRibbons(
  canvas: HTMLCanvasElement,
  initial: GlowRibbonsOptions,
): GlowRibbons {
  const options = { ...initial };
  const palette = readHottenPalette(canvas);
  const ctx = create2d(canvas);
  const buffer = document.createElement("canvas");
  const bctx = create2d(buffer);
  const bloom = document.createElement("canvas");
  const gctx = create2d(bloom);
  const measure = create2d(document.createElement("canvas"), true);
  const grain = ctx.createPattern(createGrainTile(), "repeat");

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let reduced = reducedMotion.matches;

  // Geometria (recalculada no layout), em px CSS.
  let width = 1;
  let height = 1;
  let dpr = 1;
  let fontSize = 48;
  let font = "";
  let textX = 0;
  let baselineY = 0;
  let ribbons: Ribbon[] = [];
  let layerGradients: CanvasGradient[] = [];

  // Estado da animação.
  let time = 0;
  let tilt = 0;
  let targetTilt = 0;
  let pulses: Pulse[] = [];
  // Sem movimento reduzido, começa pela entrada; com ele, já desenha completo.
  let introDone = reduced;
  let nextPulseAt = INTRO_END + 0.6;
  let frameCount = 0;
  let grainX = 0;
  let grainY = 0;

  // Controle do loop.
  let raf = 0;
  let running = false;
  let lastFrame = 0;
  let visible = true;
  let destroyed = false;

  // Amostras da faixa atual (reaproveitadas a cada faixa e quadro).
  const xs = new Float32Array(SEGMENTS + 1);
  const ys = new Float32Array(SEGMENTS + 1);
  const nx = new Float32Array(SEGMENTS + 1);
  const ny = new Float32Array(SEGMENTS + 1);
  const ws = new Float32Array(SEGMENTS + 1);

  const fontAt = (size: number) =>
    `${options.fontWeight} ${size}px ${options.fontFamily}`;
  /** Altura (px CSS) do ponto `t` de qualquer faixa. */
  const yAt = (t: number) => baselineY + t * (height + 4 - baselineY);

  /** Opacidade da palavra durante a entrada (0 a 1). */
  const textAlpha = () =>
    introDone ? 1 : easeOutCubic(clamp(time / INTRO_TEXT_FADE, 0, 1));

  /** Quanto da faixa já escorreu durante a entrada (0 = nada, 1 = inteira). */
  const ribbonReveal = (ribbon: Ribbon) => {
    if (introDone) return 1;
    const delay = INTRO_RIBBON_START + Math.abs(ribbon.dir) * INTRO_RIBBON_STAGGER;
    return easeOutCubic(clamp((time - delay) / INTRO_RIBBON_DURATION, 0, 1));
  };

  function layout() {
    const rect = canvas.getBoundingClientRect();
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    buffer.width = Math.max(1, Math.ceil(width / BUFFER_DOWNSCALE));
    buffer.height = Math.max(1, Math.ceil(height / BUFFER_DOWNSCALE));
    bloom.width = Math.max(1, Math.ceil(buffer.width / BLOOM_DOWNSCALE));
    bloom.height = Math.max(1, Math.ceil(buffer.height / BLOOM_DOWNSCALE));

    // Tamanho da fonte: ~80% da largura, sem passar de 24% da altura.
    measure.font = fontAt(100);
    const widthAt100 = measure.measureText(options.text).width || 1;
    fontSize = Math.max(
      12,
      Math.min(((width * 0.8) / widthAt100) * 100, height * 0.24) * options.scale,
    );
    font = fontAt(fontSize);
    textX = width / 2;
    // A altura das maiúsculas é ~0,7 em: centraliza a palavra em TEXT_CENTER_Y.
    baselineY = height * TEXT_CENTER_Y + fontSize * 0.35;

    measure.font = font;
    const halfText = Math.max(1, measure.measureText(options.text).width / 2);
    ribbons = findLegs(measure, options.text, font, fontSize).map((leg, i) => ({
      x: textX + leg.x,
      width: clamp(leg.width * 1.3, fontSize * 0.08, fontSize * 0.28),
      dir: clamp(leg.x / halfText, -1, 1),
      seed: hash(i + 1),
    }));

    buildLayerGradients();
  }

  /** Gradiente vertical de cada camada: quente nas letras, some para baixo. */
  function buildLayerGradients() {
    const top = yAt(0);
    const bottom = yAt(1);
    layerGradients = palette.layers.map((layer) => {
      const gradient = bctx.createLinearGradient(0, top, 0, bottom);
      const alpha = layer.alpha * options.intensity;
      gradient.addColorStop(0, rgba(layer.color, alpha));
      gradient.addColorStop(layer.fadeEnd * 0.45, rgba(layer.color, alpha * 0.6));
      gradient.addColorStop(layer.fadeEnd, rgba(layer.color, 0));
      if (layer.fadeEnd < 1) gradient.addColorStop(1, rgba(layer.color, 0));
      return gradient;
    });
  }

  /** Calcula o centro, a normal e a largura de cada ponto da faixa. */
  function sampleRibbon(ribbon: Ribbon) {
    const fan = ribbon.dir * width * 0.42 * options.spread;
    for (let i = 0; i <= SEGMENTS; i++) {
      const t = i / SEGMENTS;
      // t² mantém o começo reto e curva para os lados mais embaixo.
      let x = ribbon.x + fan * t * t + tilt * width * 0.07 * t * t;
      if (!reduced) {
        x +=
          Math.sin(time * 0.7 + ribbon.seed * 6.28) * width * 0.012 * t ** 1.5 +
          Math.sin(time * 1.37 + ribbon.seed * 12.1) * width * 0.005 * t;
      }
      xs[i] = x;
      ys[i] = yAt(t);
      ws[i] = ribbon.width * (1 + 2.2 * t);
    }
    // Normal de cada ponto, para a largura ficar certa mesmo nas curvas.
    for (let i = 0; i <= SEGMENTS; i++) {
      const a = Math.max(0, i - 1);
      const b = Math.min(SEGMENTS, i + 1);
      const dx = (xs[b] ?? 0) - (xs[a] ?? 0);
      const dy = (ys[b] ?? 0) - (ys[a] ?? 0);
      const length = Math.hypot(dx, dy) || 1;
      nx[i] = -dy / length;
      ny[i] = dx / length;
    }
  }

  /**
   * Adiciona ao path uma tira ao longo da faixa, entre os deslocamentos `a` e
   * `b` (em fração da largura, a partir do centro; negativos vão para o outro
   * lado), dos pontos `from` a `to`.
   */
  function addStrip(from: number, to: number, a: number, b: number) {
    for (let i = from; i <= to; i++) {
      const offset = (ws[i] ?? 0) * a;
      const x = (xs[i] ?? 0) + (nx[i] ?? 0) * offset;
      const y = (ys[i] ?? 0) + (ny[i] ?? 0) * offset;
      if (i === from) bctx.moveTo(x, y);
      else bctx.lineTo(x, y);
    }
    for (let i = to; i >= from; i--) {
      const offset = (ws[i] ?? 0) * b;
      bctx.lineTo((xs[i] ?? 0) + (nx[i] ?? 0) * offset, (ys[i] ?? 0) + (ny[i] ?? 0) * offset);
    }
    bctx.closePath();
  }

  /**
   * Preenche a faixa amostrada entre os pontos `from` e `to`, com largura
   * `widthFactor`. Com `innerFactor` > 0, preenche só o anel (as duas laterais)
   * e deixa o centro livre para as camadas mais quentes.
   */
  function fillRibbon(
    from: number,
    to: number,
    widthFactor: number,
    innerFactor: number,
    style: CanvasGradient | string,
  ) {
    if (to <= from) return;
    const outer = widthFactor / 2;
    const inner = innerFactor / 2;
    bctx.beginPath();
    if (inner > 0) {
      addStrip(from, to, inner, outer);
      addStrip(from, to, -outer, -inner);
    } else {
      addStrip(from, to, -outer, outer);
    }
    bctx.fillStyle = style;
    bctx.fill();
  }

  /** Pulso: um trecho mais quente com cauda, descendo pela faixa. */
  function drawPulse(pulse: Pulse) {
    drawHotSpot((time - pulse.start) * pulse.speed, pulse.strength);
  }

  /**
   * Trecho mais quente com cauda, com a ponta em `head` (0 a 1 da faixa).
   * Usado nos pulsos e na ponta das faixas escorrendo na entrada; `limit`
   * corta o brilho onde a faixa termina.
   */
  function drawHotSpot(head: number, power: number, limit = 1) {
    const tail = head - 0.18;
    const end = Math.min(head + 0.04, limit);
    const from = clamp(Math.floor(tail * SEGMENTS), 0, SEGMENTS);
    const to = clamp(Math.ceil(end * SEGMENTS), 0, SEGMENTS);
    if (to <= from) return;

    // Mais forte perto das letras, mais fraco ao descer.
    const strength =
      power * options.intensity * Math.pow(clamp(1 - head, 0, 1), 1.3);
    const gradient = bctx.createLinearGradient(0, yAt(tail), 0, yAt(end));
    gradient.addColorStop(0, rgba(palette.magenta, 0));
    gradient.addColorStop(0.7, rgba(palette.magenta, strength * 0.45));
    gradient.addColorStop(0.82, rgba(palette.orange, strength * 0.9));
    gradient.addColorStop(0.88, rgba(palette.yellowSpark, strength * 0.5));
    gradient.addColorStop(1, rgba(palette.orange, 0));
    fillRibbon(from, to, 0.55, 0, gradient);
  }

  function drawRibbons() {
    const scale = buffer.width / width;
    bctx.setTransform(1, 0, 0, 1, 0, 0);
    bctx.globalCompositeOperation = "source-over";
    bctx.clearRect(0, 0, buffer.width, buffer.height);
    bctx.setTransform(scale, 0, 0, scale, 0, 0);
    bctx.globalCompositeOperation = "lighter";

    ribbons.forEach((ribbon, index) => {
      // Na entrada, cada faixa é desenhada só até onde já escorreu.
      const reveal = ribbonReveal(ribbon);
      if (reveal <= 0) return;
      const to =
        reveal >= 1 ? SEGMENTS : Math.max(1, Math.ceil(reveal * SEGMENTS));

      sampleRibbon(ribbon);
      palette.layers.forEach((layer, i) => {
        const gradient = layerGradients[i];
        if (gradient) fillRibbon(0, to, layer.width, layer.inner, gradient);
      });
      // Ponta quente da faixa enquanto ela escorre.
      if (reveal < 1) drawHotSpot(reveal, 1.1, reveal);
      for (const pulse of pulses) {
        if (pulse.ribbon === index) drawPulse(pulse);
      }
    });

    // Bloom barato: reduzir e ampliar com suavização borra a luz.
    gctx.globalCompositeOperation = "source-over";
    gctx.clearRect(0, 0, bloom.width, bloom.height);
    gctx.imageSmoothingEnabled = true;
    gctx.drawImage(buffer, 0, 0, bloom.width, bloom.height);
  }

  function drawWordmark() {
    const breath = 0.5 + 0.5 * Math.sin(time * 0.8);
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = textAlpha();
    ctx.font = font;
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = rgba(palette.textPrimary, 1);

    // shadowBlur ignora a transformação do contexto: converte para px reais.
    ctx.shadowColor = rgba(palette.textPrimary, 0.3 + 0.15 * breath);
    ctx.shadowBlur = fontSize * (0.55 + 0.2 * breath) * dpr;
    ctx.fillText(options.text, textX, baselineY);
    ctx.shadowColor = rgba(palette.textPrimary, 0.55 + 0.25 * breath);
    ctx.shadowBlur = fontSize * (0.14 + 0.08 * breath) * dpr;
    ctx.fillText(options.text, textX, baselineY);
    ctx.shadowColor = "transparent";
    ctx.shadowBlur = 0;
    ctx.fillText(options.text, textX, baselineY);
    ctx.globalAlpha = 1;
  }

  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    ctx.fillStyle = palette.background;
    ctx.fillRect(0, 0, width, height);

    // Brilho violeta difuso atrás da palavra.
    const halo = ctx.createRadialGradient(
      textX, baselineY, 0,
      textX, baselineY, Math.max(width, height) * 0.55,
    );
    halo.addColorStop(0, rgba(palette.violet, 0.2 * options.intensity * textAlpha()));
    halo.addColorStop(1, rgba(palette.violet, 0));
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, width, height);

    drawRibbons();
    ctx.globalCompositeOperation = "lighter";
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.globalAlpha = clamp(0.85 * options.intensity, 0, 1);
    ctx.drawImage(bloom, 0, 0, width, height);
    ctx.globalAlpha = 1;
    ctx.drawImage(buffer, 0, 0, width, height);

    drawWordmark();

    // Granulado de filme, com deslocamento novo a cada dois quadros.
    if (grain) {
      if (frameCount % 2 === 0) {
        grainX = Math.random() * GRAIN_SIZE;
        grainY = Math.random() * GRAIN_SIZE;
      }
      ctx.save();
      ctx.globalCompositeOperation = "source-over";
      ctx.translate(-grainX, -grainY);
      ctx.fillStyle = grain;
      ctx.fillRect(grainX, grainY, width, height);
      ctx.restore();
    }

    // Vinheta suave.
    const vignette = ctx.createRadialGradient(
      width / 2, height * 0.42, Math.min(width, height) * 0.3,
      width / 2, height * 0.42, Math.hypot(width, height) * 0.65,
    );
    vignette.addColorStop(0, "rgba(0, 0, 0, 0)");
    vignette.addColorStop(1, "rgba(0, 0, 0, 0.7)");
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, width, height);
  }

  function step(dt: number) {
    time += dt;
    frameCount++;
    if (!introDone && time >= INTRO_END) introDone = true;
    tilt += (targetTilt - tilt) * (1 - Math.exp(-dt * 3));

    if (time >= nextPulseAt && ribbons.length > 0) {
      pulses.push({
        ribbon: Math.floor(Math.random() * ribbons.length),
        start: time,
        // Leva de 2,5 a 3,5 s para percorrer a faixa inteira.
        speed: 0.28 + Math.random() * 0.12,
        strength: 0.6 + Math.random() * 0.4,
      });
      nextPulseAt = time + 0.9 + Math.random() * 2.3;
    }
    pulses = pulses.filter((pulse) => (time - pulse.start) * pulse.speed < 1.25);
  }

  function frame(now: number) {
    raf = requestAnimationFrame(frame);
    // Limita o passo para não "pular" depois de uma pausa longa.
    const dt = lastFrame ? Math.min((now - lastFrame) / 1000, 0.1) : 0;
    lastFrame = now;
    step(dt);
    draw();
  }

  /** Liga o loop só se houver movimento permitido, canvas visível e aba ativa. */
  function syncLoop() {
    const shouldRun = !destroyed && !reduced && visible && !document.hidden;
    if (shouldRun && !running) {
      running = true;
      lastFrame = 0;
      raf = requestAnimationFrame(frame);
    } else if (!shouldRun && running) {
      cancelAnimationFrame(raf);
      running = false;
    }
  }

  /** Desenha um quadro fora do loop (versão estática ou depois de mudanças). */
  function redraw() {
    if (!running) draw();
  }

  // Eventos e observadores.
  const resizeObserver = new ResizeObserver(() => {
    layout();
    redraw();
  });
  const intersectionObserver = new IntersectionObserver((entries) => {
    visible = entries.some((entry) => entry.isIntersecting);
    syncLoop();
  });

  function onPointerMove(event: PointerEvent) {
    if (event.pointerType !== "mouse") return;
    targetTilt = clamp((event.offsetX / width - 0.5) * 2, -1, 1);
  }
  function onPointerLeave() {
    targetTilt = 0;
  }
  function onVisibilityChange() {
    syncLoop();
  }
  function onReducedMotionChange() {
    reduced = reducedMotion.matches;
    if (reduced) {
      introDone = true;
      pulses = [];
      tilt = targetTilt = 0;
    }
    syncLoop();
    redraw();
  }

  canvas.addEventListener("pointermove", onPointerMove);
  canvas.addEventListener("pointerleave", onPointerLeave);
  document.addEventListener("visibilitychange", onVisibilityChange);
  reducedMotion.addEventListener("change", onReducedMotionChange);

  layout();
  draw();
  resizeObserver.observe(canvas);
  intersectionObserver.observe(canvas);
  syncLoop();

  return {
    update(next) {
      const relayout =
        (next.text !== undefined && next.text !== options.text) ||
        (next.scale !== undefined && next.scale !== options.scale) ||
        (next.fontFamily !== undefined && next.fontFamily !== options.fontFamily) ||
        (next.fontWeight !== undefined && next.fontWeight !== options.fontWeight);
      const regradient =
        next.intensity !== undefined && next.intensity !== options.intensity;
      Object.assign(options, next);
      if (relayout) layout();
      else if (regradient) buildLayerGradients();
      redraw();
    },
    destroy() {
      destroyed = true;
      cancelAnimationFrame(raf);
      running = false;
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerleave", onPointerLeave);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      reducedMotion.removeEventListener("change", onReducedMotionChange);
    },
  };
}
