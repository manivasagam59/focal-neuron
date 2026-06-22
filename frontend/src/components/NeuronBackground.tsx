import React, { useRef, useEffect } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  pulseRadius: number;
  pulseAlpha: number;
  isFiring: boolean;
  fireCooldown: number;
}

export const NeuronBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    let particles: Particle[] = [];
    let mouse = { x: -1000, y: -1000, radius: 150 };

    // Set canvas dimensions
    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initParticles();
    };

    // Initialize particles (slow-moving neural nodes)
    const initParticles = () => {
      particles = [];
      // Dynamic count based on screen size (denser on desktop)
      const particleCount = Math.min(Math.floor((canvas.width * canvas.height) / 18000), 75);
      
      for (let i = 0; i < particleCount; i++) {
        particles.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          vx: (Math.random() - 0.5) * 0.4, // ultra-slow drift
          vy: (Math.random() - 0.5) * 0.4,
          radius: Math.random() * 2 + 1.5, // node size
          pulseRadius: 0,
          pulseAlpha: 0,
          isFiring: false,
          fireCooldown: Math.random() * 200 + 100 // frames between sparks
        });
      }
    };

    // Event Listeners
    const handleMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };

    const handleMouseLeave = () => {
      mouse.x = -1000;
      mouse.y = -1000;
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        mouse.x = e.touches[0].clientX;
        mouse.y = e.touches[0].clientY;
      }
    };

    window.addEventListener('resize', resizeCanvas);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseleave', handleMouseLeave);
    window.addEventListener('touchmove', handleTouchMove);
    window.addEventListener('touchend', handleMouseLeave);

    resizeCanvas();

    // Loop logic
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // 1. Draw Synapses (connecting lines between nodes close to each other)
      const maxDistance = 130;
      for (let i = 0; i < particles.length; i++) {
        const p1 = particles[i];
        
        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dx = p1.x - p2.x;
          const dy = p1.y - p2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < maxDistance) {
            const alpha = (1 - dist / maxDistance) * 0.15;
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            
            // Draw connection line: if either node is actively firing, highlight the synapse!
            if (p1.isFiring || p2.isFiring) {
              ctx.strokeStyle = `rgba(16, 185, 129, ${alpha * 2.5})`; // emerald highlight
              ctx.lineWidth = 1.2;
            } else {
              ctx.strokeStyle = `rgba(164, 164, 180, ${alpha})`; // subtle gray
              ctx.lineWidth = 0.6;
            }
            ctx.stroke();
          }
        }

        // Draw connections to the interactive mouse cursor
        const dxMouse = p1.x - mouse.x;
        const dyMouse = p1.y - mouse.y;
        const distMouse = Math.sqrt(dxMouse * dxMouse + dyMouse * dyMouse);
        if (distMouse < mouse.radius) {
          const alpha = (1 - distMouse / mouse.radius) * 0.25;
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.strokeStyle = `rgba(16, 185, 129, ${alpha})`; // dynamic green synapses on mouse hover
          ctx.lineWidth = 0.8;
          ctx.stroke();
          
          // Pull node slightly towards mouse (gravitational activation influence)
          p1.x -= dxMouse * 0.015;
          p1.y -= dyMouse * 0.015;
          
          // Hovering close triggers neural activation sparks
          if (distMouse < 50 && Math.random() > 0.98 && !p1.isFiring) {
            p1.isFiring = true;
            p1.pulseAlpha = 0.8;
            p1.pulseRadius = p1.radius;
          }
        }
      }

      // 2. Update & Draw Neural Nodes
      particles.forEach(p => {
        // Slow float
        p.x += p.vx;
        p.y += p.vy;

        // Bounce borders with safe padding
        const pad = 10;
        if (p.x < pad || p.x > canvas.width - pad) p.vx *= -1;
        if (p.y < pad || p.y > canvas.height - pad) p.vy *= -1;

        // Firing Action Potential Animation
        if (p.isFiring) {
          // Glow expand ring
          p.pulseRadius += 0.8;
          p.pulseAlpha -= 0.02;

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.pulseRadius, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(16, 185, 129, ${p.pulseAlpha})`; // green pulse
          ctx.fill();

          if (p.pulseAlpha <= 0) {
            p.isFiring = false;
            p.fireCooldown = Math.random() * 200 + 150; // reset trigger
          }
        } else {
          // Decrement spark cooldown
          p.fireCooldown--;
          if (p.fireCooldown <= 0) {
            p.isFiring = true;
            p.pulseAlpha = 0.7;
            p.pulseRadius = p.radius;
          }
        }

        // Draw the core physical neuron node
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        if (p.isFiring) {
          ctx.fillStyle = '#34d399'; // bright firing light
          ctx.shadowBlur = 8;
          ctx.shadowColor = '#10b981';
        } else {
          ctx.fillStyle = '#64748b'; // calm state gray
          ctx.shadowBlur = 0;
        }
        ctx.fill();
        ctx.shadowBlur = 0; // reset shadow index for next nodes
      });

      animationId = requestAnimationFrame(animate);
    };

    animate();

    // Cleanup
    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleMouseLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full z-0 pointer-events-none opacity-50 bg-[#070709]"
      style={{ mixBlendMode: 'screen' }}
    />
  );
};
