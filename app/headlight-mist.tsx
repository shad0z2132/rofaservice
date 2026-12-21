"use client";

import { useEffect, useRef } from "react";

const width = 320;
const height = 140;
const frameTime = 1000 / 30;

// Carry the illuminated mist through moving eddies. A separate density buffer
// keeps the result independent of the order in which the pixels are updated.
function createFlow(context: CanvasRenderingContext2D) {
  let density = new Float32Array(width * height);
  let next = new Float32Array(width * height);
  const light = new Float32Array(width * height);
  const frame = context.createImageData(width, height);
  const horizontal = new Float32Array(height);
  const vertical = new Float32Array(width);
  let time = 0;

  for (let i = 0; i < density.length; i++) {
    const x = i % width;
    const y = Math.floor(i / width);
    const distance = Math.max(0, 265 - x);
    const spread = 28 + distance * .46;
    const offset = (y - 81 + distance * .34) / spread;
    light[i] = Math.exp(-offset * offset - distance / 212);
    frame.data[4 * i] = 201;
    frame.data[4 * i + 1] = 217;
    frame.data[4 * i + 2] = 252;
  }

  return function advance() {
    time += frameTime / 1000;
    for (let y = 0; y < height; y++) {
      horizontal[y] = 1.14 + .86 * Math.sin(.104 * y + time * 1.53)
        + .29 * Math.sin(.276 * y - time * 1.9);
    }
    for (let x = 0; x < width; x++) {
      const wind = x + time * 25;
      vertical[x] = .38 + .82 * Math.sin(.092 * wind + .55 * time)
        + .37 * Math.cos(.183 * wind - time) + .19 * Math.sin(.39 * wind);
    }

    for (let y = 3; y < height - 3; y++) {
      for (let x = 1; x < width - 4; x++) {
        const i = y * width + x;
        const fromX = x + horizontal[y];
        const fromY = y + vertical[x] + .32 * density[i];
        const left = Math.floor(fromX);
        const top = Math.floor(fromY);
        const source = top * width + left;
        const dx = fromX - left;
        const dy = fromY - top;
        const upper = density[source] * (1 - dx) + density[source + 1] * dx;
        const lower = density[source + width] * (1 - dx) + density[source + width + 1] * dx;
        next[i] = (upper * (1 - dy) + lower * dy) * .993;
      }
    }

    // Thin, intermittent strands at different points along the headlight.
    for (let strand = 0; strand < 4; strand++) {
      const phase = time * (1.3 + strand * .38) + strand * 2.5;
      const centerX = 260 - strand * 14 + 4 * Math.cos(phase);
      const centerY = 79 + 7 * Math.sin(phase) + 2 * Math.cos(phase * 2.6);
      const strength = .055 + .045 * Math.sin(phase * 1.2);
      for (let y = 57; y < 101; y++) {
        for (let x = 190; x < 290; x++) {
          const dx = (x - centerX) / 8;
          const dy = (y - centerY) / 3.8;
          const i = y * width + x;
          next[i] = Math.min(1, next[i] + strength * Math.exp(-dx * dx - dy * dy));
        }
      }
    }
    [density, next] = [next, density];
    for (let i = 0; i < density.length; i++) {
      frame.data[i * 4 + 3] = 115 * Math.sqrt(density[i]) * light[i];
    }
    context.putImageData(frame, 0, 0);
  };
}

export function HeadlightMist({ active }: { active: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const flow = useRef<ReturnType<typeof createFlow> | null>(null);

  useEffect(() => {
    if (!active) return;
    const context = canvas.current?.getContext("2d", { alpha: true });
    if (!context) return;
    flow.current ??= createFlow(context);
    const advance = flow.current;
    let last = performance.now();
    let request = 0;
    function tick(now: number) {
      const elapsed = now - last;
      if (elapsed >= frameTime) {
        last = now - elapsed % frameTime;
        advance();
      }
      request = requestAnimationFrame(tick);
    }
    request = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(request);
  }, [active]);

  return <canvas className="lamp-smoke" ref={canvas} width={width} height={height} aria-hidden="true"/>;
}
