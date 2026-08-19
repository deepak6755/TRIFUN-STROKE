import React, { useEffect, useRef } from 'react';
import { ThemeId } from '../types';

interface FlyingMathBackgroundProps {
  theme: ThemeId;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  text: string;
  size: number;
  baseAlpha: number;
  alpha: number;
  rotation: number;
  vRot: number;
  swayPhase: number;
  swaySpeed: number;
  swayAmplitude: number;
  colorIdx: number;
  isSpecial: boolean; // special glow for B-I-N-G-O letters or 5x5
}

const MATH_AND_NUM_SYMBOLS = [
  // Numbers (1-25)
  '1', '2', '3', '4', '5', '7', '8', '9', '10', '12', '15', '18', '20', '21', '24', '25',
  // B-I-N-G-O Letters
  'B', 'I', 'N', 'G', 'O',
  // Math & Logic Symbols
  '+', '−', '×', '÷', '=', '≠', '±', '√', 'π', '∑', '∞', '∫', '≈', '%', '∆', 'θ', 'λ', 'Ω', '5×5', 'x²', '√25'
];

export const FlyingMathBackground: React.FC<FlyingMathBackgroundProps> = ({ theme }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    // Color palette based on current theme
    const getThemeColors = (t: ThemeId) => {
      switch (t) {
        case 'glass':
          return [
            'rgba(56, 189, 248, ',   // Crystal Sky Cyan
            'rgba(168, 85, 247, ',   // Prismatic Purple
            'rgba(244, 114, 182, ',  // Holographic Pink
            'rgba(255, 255, 255, ',  // Pure Diamond White
            'rgba(45, 212, 191, ',   // Aqua
          ];
        case 'synthwave':
          return [
            'rgba(244, 63, 94, ',   // Neon Rose
            'rgba(217, 70, 239, ',  // Purple
            'rgba(56, 189, 248, ',  // Cyan
            'rgba(236, 72, 153, ',  // Pink
          ];
        case 'emerald':
          return [
            'rgba(16, 185, 129, ',  // Emerald
            'rgba(52, 211, 153, ',  // Mint
            'rgba(5, 150, 105, ',   // Deep green
            'rgba(110, 231, 183, ', // Light green
          ];
        case 'sunset':
          return [
            'rgba(249, 115, 22, ',  // Orange
            'rgba(234, 179, 8, ',   // Amber
            'rgba(239, 68, 68, ',   // Red
            'rgba(251, 146, 60, ',  // Light orange
          ];
        case 'light':
          return [
            'rgba(37, 99, 235, ',   // Royal Blue
            'rgba(79, 70, 229, ',   // Indigo
            'rgba(100, 116, 139, ', // Slate
            'rgba(2, 132, 199, ',   // Sky
          ];
        case 'midnight':
        default:
          return [
            'rgba(56, 189, 248, ',  // Sky cyan
            'rgba(96, 165, 250, ',  // Blue
            'rgba(129, 140, 248, ', // Indigo
            'rgba(34, 211, 238, ',  // Bright cyan
          ];
      }
    };

    let colors = getThemeColors(theme);

    // Generate balanced particle count based on screen area
    const particleCount = Math.max(35, Math.min(65, Math.floor((width * height) / 22000)));
    const particles: Particle[] = [];

    for (let i = 0; i < particleCount; i++) {
      const isSpecial = Math.random() < 0.25;
      const text = MATH_AND_NUM_SYMBOLS[Math.floor(Math.random() * MATH_AND_NUM_SYMBOLS.length)];
      const size = isSpecial 
        ? Math.floor(Math.random() * 14 + 18) // 18-32px
        : Math.floor(Math.random() * 12 + 12); // 12-24px
      
      const baseAlpha = isSpecial
        ? (theme === 'light' ? 0.35 : 0.45)
        : (theme === 'light' ? 0.18 : 0.25);

      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.4,
        vy: -0.3 - Math.random() * 0.55, // Float upwards
        text,
        size,
        baseAlpha,
        alpha: baseAlpha,
        rotation: (Math.random() - 0.5) * 0.6,
        vRot: (Math.random() - 0.5) * 0.008,
        swayPhase: Math.random() * Math.PI * 2,
        swaySpeed: 0.01 + Math.random() * 0.02,
        swayAmplitude: 0.4 + Math.random() * 0.6,
        colorIdx: Math.floor(Math.random() * colors.length),
        isSpecial,
      });
    }

    // Mouse movement parallax / gentle reaction
    let mouseX = width / 2;
    let mouseY = height / 2;
    let isMouseActive = false;

    const handleMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      isMouseActive = true;
    };

    const handleMouseLeave = () => {
      isMouseActive = false;
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('mouseleave', handleMouseLeave);

    // Responsive Canvas Resize
    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);

    // Main Animation Loop
    let lastTime = performance.now();

    const render = (time: number) => {
      const dt = Math.min((time - lastTime) / 16.66, 2.5); // Normalize frame rate delta
      lastTime = time;

      ctx.clearRect(0, 0, width, height);

      // Render each math symbol / number particle
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Update sway & physics
        p.swayPhase += p.swaySpeed * dt;
        const swayX = Math.sin(p.swayPhase) * p.swayAmplitude;

        p.x += (p.vx + swayX) * dt;
        p.y += p.vy * dt;
        p.rotation += p.vRot * dt;

        // Subtle interactive mouse deflection
        if (isMouseActive) {
          const dx = p.x - mouseX;
          const dy = p.y - mouseY;
          const distSq = dx * dx + dy * dy;
          const maxDist = 180;
          if (distSq < maxDist * maxDist && distSq > 10) {
            const dist = Math.sqrt(distSq);
            const force = (1 - dist / maxDist) * 0.4;
            p.x += (dx / dist) * force * dt;
            p.y += (dy / dist) * force * dt;
          }
        }

        // Wrap around borders smoothly
        if (p.y < -50) {
          p.y = height + 40;
          p.x = Math.random() * width;
        }
        if (p.x < -50) p.x = width + 40;
        if (p.x > width + 50) p.x = -40;

        // Draw particle
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);

        ctx.font = `${p.isSpecial ? 'bold' : '600'} ${p.size}px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        const colorPrefix = colors[p.colorIdx % colors.length];
        
        // Optional subtle glow for special symbols
        if (p.isSpecial && theme !== 'light') {
          ctx.shadowColor = `${colorPrefix}0.6)`;
          ctx.shadowBlur = 12;
        }

        ctx.fillStyle = `${colorPrefix}${p.alpha})`;
        ctx.fillText(p.text, 0, 0);

        ctx.restore();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [theme]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden"
      id="flying-math-canvas"
      aria-hidden="true"
    />
  );
};
