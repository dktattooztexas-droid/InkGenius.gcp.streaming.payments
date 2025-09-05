/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useRef, useEffect } from 'react';
// FIX: Corrected import path for types.
import { BackgroundMode } from '../types';

interface InteractiveBackgroundProps {
    mode: BackgroundMode;
}

const InteractiveBackground: React.FC<InteractiveBackgroundProps> = ({ mode }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // FIX: Using a more robust type for the ref to avoid potential linting errors with cancelAnimationFrame.
  const animationFrameId = useRef<number | null>(null);

  useEffect(() => {
    if (mode === 'off') {
        // FIX: Using a strict null check for the animation frame ID.
        if (animationFrameId.current !== null) {
            cancelAnimationFrame(animationFrameId.current);
        }
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d');
        if (canvas && ctx) {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
        return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    // FIX: Changed type from any[] to any, as it can hold either an array of particles/orbs or an object for the nebula effect.
    let elements: any;
    
    // --- MODE-SPECIFIC LOGIC ---

    const matrixSetup = () => {
        const particles: any[] = [];
        const particleCount = Math.floor((width * height) / 20000);
        
        class Particle {
            x = Math.random() * width;
            y = Math.random() * height;
            vx = (Math.random() - 0.5) * 0.3;
            vy = Math.random() * 1.5 + 0.5;
            radius = Math.random() * 1.5 + 0.5;
            
            update() {
                this.x += this.vx; this.y += this.vy;
                if (this.x < 0 || this.x > width) this.vx *= -1;
                if (this.y > height) { this.y = 0; this.x = Math.random() * width; }
            }
            draw() {
                ctx.beginPath(); ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(255, 255, 255, 0.7)'; ctx.fill();
            }
        }
        for (let i = 0; i < particleCount; i++) particles.push(new Particle());
        return particles;
    };
    
    const nebulaSetup = () => {
        // Simple noise function for nebula effect
        const noise = (() => {
            const p = new Array(512);
            const permutation = [ 151,160,137,91,90,15,
            131,13,201,95,96,53,194,233,7,225,140,36,103,30,69,142,8,99,37,240,21,10,23,
            190, 6,148,247,120,234,75,0,26,197,62,94,252,219,203,117,35,11,32,57,177,33 ];
            for (let i=0; i < 256 ; i++) p[256+i] = p[i] = permutation[i];
            const fade = (t:number) => t * t * t * (t * (t * 6 - 15) + 10);
            const lerp = (t:number, a:number, b:number) => a + t * (b - a);
            const grad = (hash:number, x:number, y:number, z:number) => {
                const h = hash & 15;
                const u = h<8 ? x : y, v = h<4 ? y : h==12||h==14 ? x : z;
                return ((h&1) == 0 ? u : -u) + ((h&2) == 0 ? v : -v);
            }
            return {
                noise: (x:number, y:number, z:number) => {
                    const X = Math.floor(x) & 255, Y = Math.floor(y) & 255, Z = Math.floor(z) & 255;
                    x -= Math.floor(x); y -= Math.floor(y); z -= Math.floor(z);
                    const u = fade(x), v = fade(y), w = fade(z);
                    const A = p[X]+Y, AA = p[A]+Z, AB = p[A+1]+Z, B = p[X+1]+Y, BA = p[B]+Z, BB = p[B+1]+Z;
                    return lerp(w, lerp(v, lerp(u, grad(p[AA  ], x  , y  , z   ), grad(p[BA  ], x-1, y  , z   )),
                                           lerp(u, grad(p[AB  ], x  , y-1, z   ), grad(p[BB  ], x-1, y-1, z   ))),
                                   lerp(v, lerp(u, grad(p[AA+1], x  , y  , z-1 ), grad(p[BA+1], x-1, y  , z-1 )),
                                           lerp(u, grad(p[AB+1], x  , y-1, z-1 ), grad(p[BB+1], x-1, y-1, z-1 ))));
                }
            }
        })();

        return { noise, t: 0 };
    }

    const orbsSetup = () => {
        const orbs: any[] = [];
        const orbCount = Math.floor(width / 50);
        class Orb {
            x = Math.random() * width;
            y = Math.random() * height;
            vx = (Math.random() - 0.5) * 0.5;
            vy = (Math.random() - 0.5) * 0.5;
            radius = Math.random() * 50 + 20;
            color = `hsla(${Math.random() * 360}, 100%, 70%, 0.1)`;
            
            update() {
                this.x += this.vx; this.y += this.vy;
                if (this.x - this.radius < 0 || this.x + this.radius > width) this.vx *= -1;
                if (this.y - this.radius < 0 || this.y + this.radius > height) this.vy *= -1;
            }
            draw() {
                const gradient = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.radius);
                gradient.addColorStop(0, this.color.replace('0.1', '0.2'));
                gradient.addColorStop(1, this.color.replace('0.1', '0'));
                ctx.fillStyle = gradient;
                ctx.beginPath(); ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2); ctx.fill();
            }
        }
        for (let i = 0; i < orbCount; i++) orbs.push(new Orb());
        return orbs;
    }

    // --- ANIMATION LOOP ---
    const animate = () => {
        if (mode === 'matrix') {
            ctx.fillStyle = 'rgba(10, 10, 10, 0.15)';
            ctx.fillRect(0, 0, width, height);
            elements.forEach((p: { update: () => void; draw: () => void; }) => { p.update(); p.draw(); });
        } else if (mode === 'nebula') {
            elements.t += 0.002;
            const imageData = ctx.getImageData(0, 0, width, height);
            const data = imageData.data;
            for (let i = 0; i < data.length; i += 4) {
                const x = (i / 4) % width;
                const y = Math.floor((i / 4) / width);
                const value = elements.noise.noise(x / 300, y / 300, elements.t);
                const hue = (360 * (value + 1) / 2) % 360;
                const [r, g, b] = hslToRgb(hue / 360, 0.7, 0.5);
                data[i] = r * 0.8; data[i+1] = g * 0.8; data[i+2] = b * 0.8; data[i+3] = 255;
            }
            ctx.putImageData(imageData, 0, 0);
        } else if (mode === 'orbs') {
            ctx.fillStyle = 'rgba(10, 10, 10, 0.1)';
            ctx.fillRect(0, 0, width, height);
            elements.forEach((o: { update: () => void; draw: () => void; }) => { o.update(); o.draw(); });
        }

      animationFrameId.current = requestAnimationFrame(animate);
    };

    const init = () => {
        // FIX: Using a strict null check for the animation frame ID.
        if (animationFrameId.current !== null) cancelAnimationFrame(animationFrameId.current);
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
        ctx.clearRect(0, 0, width, height);

        if (mode === 'matrix') elements = matrixSetup();
        else if (mode === 'nebula') elements = nebulaSetup();
        else if (mode === 'orbs') elements = orbsSetup();
        
        animate();
    };
    
    init();

    const handleResize = () => init();
    window.addEventListener('resize', handleResize);

    return () => {
      // FIX: Using a strict null check for the animation frame ID.
      if(animationFrameId.current !== null) cancelAnimationFrame(animationFrameId.current);
      window.removeEventListener('resize', handleResize);
    };
  }, [mode]);

  const hslToRgb = (h:number, s:number, l:number) => {
    let r, g, b;
    if(s === 0) r = g = b = l;
    else {
        const hue2rgb = (p:number, q:number, t:number) => {
            if(t < 0) t += 1; if(t > 1) t -= 1;
            if(t < 1/6) return p + (q - p) * 6 * t;
            if(t < 1/2) return q;
            if(t < 2/3) return p + (q - p) * (2/3 - t) * 6;
            return p;
        }
        const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
        const p = 2 * l - q;
        r = hue2rgb(p, q, h + 1/3); g = hue2rgb(p, q, h); b = hue2rgb(p, q, h - 1/3);
    }
    return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)];
  }

  return <canvas ref={canvasRef} style={{ position: 'fixed', top: 0, left: 0, zIndex: 0, pointerEvents: 'none' }} />;
};

export default InteractiveBackground;
