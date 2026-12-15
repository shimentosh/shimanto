'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * The mess, in 3D, and what ClientOS does to it. The agency's tools float about at odd angles
 * with red notes between them (Late, Unpaid, "Where is the file?"); as the visitor scrolls
 * through, the notes fade and the tools fly into one neat orbit around ClientOS. three.js loads
 * only when the scene comes near the screen. With reduced motion it shows the tidy end state,
 * still; without WebGL it shows nothing but the words around it.
 */
export function MessScene({
  logos,
  notes,
  before,
  after,
}: {
  /** The tools' logos, as image paths. */
  logos: string[];
  /** The little red notes of the mess. */
  notes: string[];
  /** The caption while it is a mess, and once it is in order. */
  before: string;
  after: string;
}) {
  const host = useRef<HTMLDivElement>(null);
  const [tidy, setTidy] = useState(false);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let stop = () => {};
    let cancelled = false;

    const start = async () => {
      const THREE = await import('three');
      if (cancelled) return;
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      let renderer: InstanceType<typeof THREE.WebGLRenderer>;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      } catch {
        return;
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.domElement.setAttribute('aria-hidden', 'true');
      renderer.domElement.style.display = 'block';
      el.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
      camera.position.set(0, 0, 15);

      // A canvas texture: a dark rounded tile, a logo or a red note drawn on it.
      const tile = (
        draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
        w = 256,
        h = 256,
      ) => {
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d')!;
        const texture = new THREE.CanvasTexture(canvas);
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = 4;
        draw(ctx, w, h);
        texture.needsUpdate = true;
        return { ctx, texture };
      };
      const rounded = (
        ctx: CanvasRenderingContext2D,
        w: number,
        h: number,
        r: number,
        fill: string,
        stroke: string,
      ) => {
        ctx.clearRect(0, 0, w, h);
        ctx.beginPath();
        ctx.roundRect(4, 4, w - 8, h - 8, r);
        ctx.fillStyle = fill;
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.strokeStyle = stroke;
        ctx.stroke();
      };
      const logoTile = (src: string, accent = false) => {
        const made = tile((ctx, w, h) =>
          rounded(
            ctx,
            w,
            h,
            56,
            accent ? '#1d120d' : '#17171a',
            accent ? 'rgba(253,65,5,0.7)' : 'rgba(255,255,255,0.14)',
          ),
        );
        const img = new Image();
        img.onload = () => {
          const size = accent ? 150 : 128;
          made.ctx.drawImage(img, (256 - size) / 2, (256 - size) / 2, size, size);
          made.texture.needsUpdate = true;
        };
        img.src = src;
        return made.texture;
      };
      const noteTile = (text: string) =>
        tile(
          (ctx, w, h) => {
            rounded(ctx, w, h, 60, '#2a1414', 'rgba(248,113,113,0.55)');
            ctx.fillStyle = '#f87171';
            ctx.beginPath();
            ctx.arc(58, h / 2, 16, 0, Math.PI * 2);
            ctx.fill();
            ctx.font = '600 68px system-ui, -apple-system, Segoe UI, sans-serif';
            ctx.fillStyle = '#fecaca';
            ctx.textBaseline = 'middle';
            ctx.fillText(text, 92, h / 2 + 3);
          },
          640,
          140,
        ).texture;

      type Item = {
        mesh: InstanceType<typeof THREE.Mesh>;
        from: [number, number, number];
        spin: [number, number, number];
        phase: number;
        note: boolean;
        slot: number;
      };
      const items: Item[] = [];
      const plane = new THREE.PlaneGeometry(1, 1);
      const rand = (a: number, b: number) => a + Math.random() * (b - a);
      // Twice the logos, so the mess looks like a mess.
      const tools = [...logos, ...logos].slice(0, 14);
      tools.forEach((src, i) => {
        const mesh = new THREE.Mesh(
          plane,
          new THREE.MeshBasicMaterial({ map: logoTile(src), transparent: true }),
        );
        mesh.scale.setScalar(1.25);
        scene.add(mesh);
        items.push({
          mesh,
          from: [rand(-6.5, 6.5), rand(-3.2, 3.2), rand(-4, 2.5)],
          spin: [rand(-0.7, 0.7), rand(-0.9, 0.9), rand(-0.6, 0.6)],
          phase: rand(0, Math.PI * 2),
          note: false,
          slot: i,
        });
      });
      notes.forEach((text) => {
        const mesh = new THREE.Mesh(
          plane,
          new THREE.MeshBasicMaterial({ map: noteTile(text), transparent: true }),
        );
        mesh.scale.set(2.6, 0.57, 1);
        scene.add(mesh);
        items.push({
          mesh,
          from: [rand(-5.5, 5.5), rand(-3, 3), rand(-1, 3)],
          spin: [rand(-0.3, 0.3), rand(-0.5, 0.5), rand(-0.35, 0.35)],
          phase: rand(0, Math.PI * 2),
          note: true,
          slot: 0,
        });
      });
      const core = new THREE.Mesh(
        plane,
        new THREE.MeshBasicMaterial({
          map: logoTile('/clientos/mark.svg', true),
          transparent: true,
        }),
      );
      scene.add(core);
      // The glow behind ClientOS, as a soft radial disc.
      const glow = new THREE.Mesh(
        new THREE.PlaneGeometry(1, 1),
        new THREE.MeshBasicMaterial({
          map: tile((ctx, w, h) => {
            const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
            g.addColorStop(0, 'rgba(116,211,156,0.55)');
            g.addColorStop(1, 'rgba(116,211,156,0)');
            ctx.fillStyle = g;
            ctx.fillRect(0, 0, w, h);
          }).texture,
          transparent: true,
          depthWrite: false,
        }),
      );
      glow.position.z = -0.5;
      scene.add(glow);

      const size = () => {
        const w = el.clientWidth;
        const h = el.clientHeight;
        renderer.setSize(w, h, false);
        renderer.domElement.style.width = `${w}px`;
        renderer.domElement.style.height = `${h}px`;
        camera.aspect = w / h;
        // Pull back on a narrow screen so the whole orbit still fits.
        camera.position.z = camera.aspect < 1.1 ? 17 : 15;
        camera.updateProjectionMatrix();
      };
      size();
      const resize = new ResizeObserver(size);
      resize.observe(el);

      // How tidy it is: 0 as the scene enters the screen, 1 once it is centred.
      const progress = () => {
        if (reduce) return 1;
        const rect = el.getBoundingClientRect();
        const vh = window.innerHeight;
        // From when it rises into view, to when it sits in the middle of the screen.
        const from = vh * 0.9;
        const to = vh / 2 - rect.height / 2;
        const p = (from - rect.top) / Math.max(1, from - to);
        return Math.min(1, Math.max(0, p));
      };
      const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

      let frame = 0;
      let visible = false;
      let last = -1;
      const clock = new THREE.Clock();
      const draw = () => {
        frame = 0;
        const t = reduce ? 0 : clock.getElapsedTime();
        const p = ease(progress());
        if (p > 0.6 !== last > 0.6) setTidy(p > 0.6);
        last = p;
        const n = tools.length;
        const narrow = camera.aspect < 1.1;
        const radiusX = narrow ? 3.9 : 5.2;
        // On a narrow screen the mess draws in, so it all stays in view.
        const spread = narrow ? 0.62 : 1;
        items.forEach((item) => {
          const [fx, fy, fz] = item.from;
          const wobble = 1 - p;
          const cx = fx * spread + Math.sin(t * 0.6 + item.phase) * 0.35 * wobble;
          const cy = fy + Math.cos(t * 0.5 + item.phase) * 0.3 * wobble;
          if (item.note) {
            item.mesh.position.set(cx, cy, fz);
            item.mesh.rotation.set(
              item.spin[0] + Math.sin(t + item.phase) * 0.1,
              item.spin[1],
              item.spin[2],
            );
            const fade = Math.min(1, Math.max(0, 1 - (p - 0.25) * 2.4));
            (item.mesh.material as InstanceType<typeof THREE.MeshBasicMaterial>).opacity = fade;
            item.mesh.visible = fade > 0.01;
            return;
          }
          // The tidy place: an even ring, tilted, turning slowly.
          const a = (item.slot / n) * Math.PI * 2 + t * 0.12;
          const tx = Math.cos(a) * radiusX;
          const ty = Math.sin(a) * radiusX * 0.42;
          const tz = Math.sin(a) * 1.6;
          item.mesh.position.set(cx + (tx - cx) * p, cy + (ty - cy) * p, fz + (tz - fz) * p);
          item.mesh.rotation.set(
            (item.spin[0] + Math.sin(t * 0.7 + item.phase) * 0.2) * wobble,
            (item.spin[1] + Math.cos(t * 0.6 + item.phase) * 0.25) * wobble,
            item.spin[2] * wobble,
          );
          item.mesh.scale.setScalar(1.25 - 0.25 * p);
        });
        core.scale.setScalar(0.6 + 1.5 * p);
        (core.material as InstanceType<typeof THREE.MeshBasicMaterial>).opacity = 0.25 + 0.75 * p;
        glow.scale.setScalar(2 + 6 * p);
        (glow.material as InstanceType<typeof THREE.MeshBasicMaterial>).opacity = p;
        renderer.render(scene, camera);
        if (visible && !reduce) frame = requestAnimationFrame(draw);
      };
      const onScroll = () => {
        if (reduce && !frame) frame = requestAnimationFrame(draw);
      };
      const seen = new IntersectionObserver(([entry]) => {
        visible = !!entry?.isIntersecting;
        if (visible && !frame) frame = requestAnimationFrame(draw);
      });
      seen.observe(el);
      window.addEventListener('scroll', onScroll, { passive: true });
      draw();

      stop = () => {
        seen.disconnect();
        resize.disconnect();
        window.removeEventListener('scroll', onScroll);
        if (frame) cancelAnimationFrame(frame);
        scene.traverse((node) => {
          const mesh = node as InstanceType<typeof THREE.Mesh>;
          if (!mesh.isMesh) return;
          const material = mesh.material as InstanceType<typeof THREE.MeshBasicMaterial>;
          material.map?.dispose();
          material.dispose();
        });
        plane.dispose();
        renderer.dispose();
        renderer.domElement.remove();
      };
    };

    // three.js loads only once the scene is near the screen.
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        near.disconnect();
        void start();
      },
      { rootMargin: '400px' },
    );
    near.observe(el);
    return () => {
      cancelled = true;
      near.disconnect();
      stop();
    };
  }, [logos, notes]);

  return (
    <div className="relative">
      <div ref={host} className="h-[340px] w-full md:h-[460px]" />
      {/* Before and after, said in words over the scene */}
      <p
        aria-live="polite"
        className={
          'pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 rounded-full bg-black/50 px-3.5 py-1.5 text-[13px] font-medium whitespace-nowrap ring-1 backdrop-blur transition-colors duration-500 md:text-[14px] ' +
          (tidy ? 'text-[#a6e6c1] ring-[#74d39c]/35' : 'text-[#fca5a5] ring-[#f87171]/35')
        }
      >
        {tidy ? after : before}
      </p>
    </div>
  );
}
