// Particle effects and visual enhancements for the race

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

export interface Obstacle {
  x: number;
  y: number;
  width: number;
  height: number;
  type: 'barrier' | 'boost' | 'slowdown';
  color: string;
}

export class RaceEffects {
  particles: Particle[] = [];
  obstacles: Obstacle[] = [];

  constructor() {
    this.generateObstacles();
  }

  generateObstacles() {
    // Generate random obstacles along the track
    const obstacleTypes: Array<'barrier' | 'boost' | 'slowdown'> = ['boost', 'slowdown', 'boost', 'slowdown'];
    
    for (let i = 0; i < 8; i++) {
      const type = obstacleTypes[Math.floor(Math.random() * obstacleTypes.length)];
      this.obstacles.push({
        x: 200 + Math.random() * 800,
        y: 150 + Math.random() * 400,
        width: 30,
        height: 30,
        type,
        color: type === 'boost' ? '#00ff00' : type === 'slowdown' ? '#ff0000' : '#666666'
      });
    }
  }

  addSpermTrailParticles(x: number, y: number, color: string) {
    // Add particles behind sperm
    for (let i = 0; i < 2; i++) {
      this.particles.push({
        x: x - 10 + Math.random() * 5,
        y: y + (Math.random() - 0.5) * 10,
        vx: -2 - Math.random() * 2,
        vy: (Math.random() - 0.5) * 2,
        life: 1,
        maxLife: 1,
        color: color,
        size: 2 + Math.random() * 3
      });
    }
  }

  addBoostEffect(x: number, y: number) {
    // Explosion of particles for boost
    for (let i = 0; i < 15; i++) {
      const angle = (Math.PI * 2 * i) / 15;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * 5,
        vy: Math.sin(angle) * 5,
        life: 1,
        maxLife: 1,
        color: '#00ff00',
        size: 3
      });
    }
  }

  addSlowdownEffect(x: number, y: number) {
    // Smoke effect for slowdown
    for (let i = 0; i < 10; i++) {
      this.particles.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 2,
        vy: -1 - Math.random() * 2,
        life: 1,
        maxLife: 1,
        color: '#ff0000',
        size: 4
      });
    }
  }

  updateParticles(deltaTime: number) {
    // Update all particles
    this.particles = this.particles.filter(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.life -= deltaTime;
      p.vy += 0.1; // Gravity
      return p.life > 0;
    });
  }

  drawParticles(ctx: CanvasRenderingContext2D) {
    this.particles.forEach(p => {
      const alpha = p.life / p.maxLife;
      ctx.fillStyle = p.color.replace(')', `, ${alpha})`).replace('rgb', 'rgba');
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
  }

  drawObstacles(ctx: CanvasRenderingContext2D, time: number) {
    this.obstacles.forEach(obs => {
      // Pulsing effect
      const pulse = Math.sin(time * 3) * 0.2 + 1;
      const size = Math.max(obs.width, obs.height) * pulse;
      
      // Glow
      ctx.shadowColor = obs.color;
      ctx.shadowBlur = 15;
      
      if (obs.type === 'boost') {
        // Draw boost as star
        ctx.fillStyle = obs.color;
        this.drawStar(ctx, obs.x, obs.y, 5, size / 2, size / 4);
      } else if (obs.type === 'slowdown') {
        // Draw slowdown as X
        ctx.strokeStyle = obs.color;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(obs.x - size / 2, obs.y - size / 2);
        ctx.lineTo(obs.x + size / 2, obs.y + size / 2);
        ctx.moveTo(obs.x + size / 2, obs.y - size / 2);
        ctx.lineTo(obs.x - size / 2, obs.y + size / 2);
        ctx.stroke();
      }
      
      ctx.shadowBlur = 0;
    });
  }

  drawStar(ctx: CanvasRenderingContext2D, cx: number, cy: number, spikes: number, outerRadius: number, innerRadius: number) {
    let rot = Math.PI / 2 * 3;
    let x = cx;
    let y = cy;
    const step = Math.PI / spikes;

    ctx.beginPath();
    ctx.moveTo(cx, cy - outerRadius);
    
    for (let i = 0; i < spikes; i++) {
      x = cx + Math.cos(rot) * outerRadius;
      y = cy + Math.sin(rot) * outerRadius;
      ctx.lineTo(x, y);
      rot += step;

      x = cx + Math.cos(rot) * innerRadius;
      y = cy + Math.sin(rot) * innerRadius;
      ctx.lineTo(x, y);
      rot += step;
    }
    
    ctx.lineTo(cx, cy - outerRadius);
    ctx.closePath();
    ctx.fill();
  }

  checkCollision(racerX: number, racerY: number, racerSize: number): Obstacle | null {
    for (const obs of this.obstacles) {
      const dx = racerX - obs.x;
      const dy = racerY - obs.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      
      if (distance < racerSize + obs.width / 2) {
        return obs;
      }
    }
    return null;
  }
}

