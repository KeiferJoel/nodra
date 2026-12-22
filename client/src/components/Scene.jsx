import { useEffect, useRef } from 'react';

// Pixel-art office drawn on a 320x180 canvas. Desktop: scaled to cover the screen. Mobile: a 16:9 stage on top.
const W = 320, H = 180;
const SP = {"board": [337, 64, 46, 32], "clock": [400, 32, 16, 24], "cal1": [341, 34, 23, 28], "cal2": [373, 34, 23, 28], "charts": [368, 128, 64, 22], "cooler": [277, 54, 22, 56], "printer": [213, 85, 21, 23], "sdesk": [15, 21, 34, 37], "crt": [209, 17, 28, 29], "bin": [209, 143, 14, 18], "boxA": [386, 67, 28, 24], "boxB": [342, 102, 20, 20], "chair": [276, 114, 26, 29], "desk": [112, 22, 81, 38], "paper": [288, 33, 16, 15], "mug": [419, 34, 12, 11], "plantA": [160, 132, 49, 29], "plantB": [160, 165, 63, 28]};
const L = [["board", 22, 8], ["clock", 86, 10], ["cal1", 116, 8], ["cal2", 144, 8], ["charts", 180, 12], ["cooler", 292, 30], ["printer", 262, 64], ["sdesk", 24, 70], ["crt", 27, 46], ["bin", 208, 112], ["boxB", 258, 128], ["boxA", 276, 118], ["chair", 147, 66], ["W", 144, 68], ["desk", 120, 92], ["paper", 128, 85], ["laptop", 149, 86], ["mug", 190, 87], ["plantA", 14, 140], ["plantB", 236, 150]];
const FACE = '#d3cecb', EDGE = '#4d4c4f', RED = '#e5322d';
const SRC = { sp: '/pixel/sprites.png', wk: '/pixel/worker.png', fl: '/pixel/floor.png' };

export default function Scene({ working, dark, label }) {
  const box = useRef(null);
  const canvas = useRef(null);
  const tag = useRef(null);
  const live = useRef({});
  live.current = { working, dark };

  useEffect(() => {
    const g = canvas.current.getContext('2d');
    g.imageSmoothingEnabled = false;
    const rect = (x, y, w, h, k) => { g.fillStyle = k; g.fillRect(x, y, w, h); };
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lay = document.createElement('canvas');
    lay.width = W; lay.height = H;
    const lg = lay.getContext('2d');
    const img = {};
    let loaded = 0, floor, t = 0, dim = 0, timer;

    const laptop = (x, y, w) => {
      rect(x + 2, y, 18, 11, '#2f333d'); rect(x + 3, y + 1, 16, 9, '#3d424e'); rect(x + 10, y + 4, 2, 2, RED);
      rect(x, y + 11, 22, 3, '#a9afbb'); rect(x + 1, y + 14, 20, 1, '#6d7380');
      if (w) { g.globalAlpha = 0.16; rect(x - 4, y - 14, 30, 14, '#7fe0ff'); g.globalAlpha = 1; }
    };

    const pool = (c, cx, cy, rx, ry, color) => {
      c.fillStyle = color; c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); c.fill();
    };

    // Night mode: the office lights go out and only the laptop (and the old CRT) light the room.
    const night = (w) => {
      const f = w && t % 2 ? 3 : 0;
      lg.globalCompositeOperation = 'source-over'; lg.clearRect(0, 0, W, H);
      lg.fillStyle = `rgba(5,7,18,${0.8 * dim})`; lg.fillRect(0, 0, W, H);
      lg.globalCompositeOperation = 'destination-out';
      [[70, 40, 0.25], [54, 31, 0.3], [38, 22, 0.35], [24, 14, 0.4]].forEach(([rx, ry, a]) => pool(lg, 160, 84, rx + f, ry + f * 0.6, `rgba(0,0,0,${a * dim})`));
      [[18, 12, 0.3], [10, 7, 0.35]].forEach(([rx, ry, a]) => pool(lg, 41, 60, rx, ry, `rgba(0,0,0,${a * dim})`));
      g.drawImage(lay, 0, 0);
      [[54, 31], [38, 22], [24, 14]].forEach(([rx, ry]) => pool(g, 160, 84, rx + f, ry + f * 0.6, `rgba(127,224,255,${0.1 * dim})`));
    };

    const draw = () => {
      const w = live.current.working;
      const fr = reduce ? 0 : Math.floor(t / (w ? 2 : 6)) % 4;
      const bob = !reduce && w && Math.floor(t / 2) % 2 ? 1 : 0;
      g.fillStyle = floor; g.fillRect(0, 44, W, H - 44);
      rect(0, 0, W, 44, FACE); rect(0, 0, W, 5, EDGE); rect(0, 42, W, 2, EDGE);
      g.globalAlpha = 0.16; rect(0, 44, W, 3, '#000'); g.globalAlpha = 1;
      L.forEach(([n, x, y]) => {
        if (n === 'W') g.drawImage(img.wk, fr * 32, 0, 32, 32, x, y + bob, 32, 32);
        else if (n === 'laptop') laptop(x, y, w);
        else { const s = SP[n]; g.drawImage(img.sp, s[0], s[1], s[2], s[3], x, y, s[2], s[3]); }
      });
      if (dim > 0.02) night(w);
    };

    // Keeps the label above Nodra's head, matching how the canvas is scaled to cover its box.
    const place = () => {
      const el = box.current;
      if (!el || !tag.current) return;
      const cw = el.clientWidth, ch = el.clientHeight, s = Math.max(cw / W, ch / H);
      tag.current.style.left = (cw - W * s) / 2 + 160 * s + 'px';
      tag.current.style.top = (ch - H * s) / 2 + 62 * s + 'px';
    };

    Object.entries(SRC).forEach(([k, src]) => {
      const i = new Image();
      i.onload = () => {
        if (++loaded < 3) return;
        floor = g.createPattern(img.fl, 'repeat');
        dim = live.current.dark ? 1 : 0;
        draw();
        timer = setInterval(() => {
          if (document.hidden) return;
          t++;
          dim += ((live.current.dark ? 1 : 0) - dim) * (reduce ? 1 : 0.3);
          draw();
        }, 115);
      };
      i.src = src;
      img[k] = i;
    });

    place();
    const ro = new ResizeObserver(place);
    ro.observe(box.current);
    return () => { clearInterval(timer); ro.disconnect(); };
  }, []);

  return (
    <div ref={box} className="fixed inset-x-0 top-0 h-full overflow-hidden bg-[#1b1714] max-md:h-[56.25vw]">
      <canvas ref={canvas} width={W} height={H} role="img" aria-label="Pixel office where Nodra works at a desk with a laptop"
        className="absolute inset-0 h-full w-full object-cover [image-rendering:pixelated]" />
      <div ref={tag} role="status"
        className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-xl border-2 border-accent bg-[#14110f]/90 px-3 py-1.5 text-sm leading-tight text-[#f2efeb]">
        <b>Nodra</b>
        <span className="block text-[#b9b2a9]">{label}</span>
      </div>
    </div>
  );
}
