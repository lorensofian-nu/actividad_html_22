const canvas = document.getElementById('starfield');
const ctx = canvas.getContext('2d');

let width = (canvas.width = window.innerWidth);
let height = (canvas.height = window.innerHeight);

// Coordenadas del mouse y su estado
const mouse = {
    x: undefined,
    y: undefined,
    radius: 120 // Área de influencia gravitacional sobre las estrellas
};

// Paleta de colores suaves importada directamente de tu CSS
const colors = [
    'rgba(179, 157, 219, 0.7)',  /* Lavanda Pastel */
    'rgba(128, 222, 234, 0.7)',  /* Celeste Cyan Pastel */
    'rgba(241, 228, 255, 0.8)',  /* Lila Nube */
    'rgba(200, 242, 249, 0.6)'   /* Azul Bebé */
];

// Escuchar eventos del mouse
window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    
    // Generar destellos mágicos instantáneos al mover el mouse
    if (Math.random() < 0.4) {
        sparkles.push(new Sparkle(mouse.x, mouse.y));
    }
});

window.addEventListener('mouseout', () => {
    mouse.x = undefined;
    mouse.y = undefined;
});

window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
    init();
});

// --- CLASE ESTRELLA / DESTELLO COMÚN ---
class Star {
    constructor() {
        this.reset();
        this.y = Math.random() * height; // Distribución inicial vertical completa
    }

    reset() {
        this.x = Math.random() * width;
        this.y = 0;
        this.size = Math.random() * 1.8 + 0.5;
        this.baseX = this.x;
        this.baseY = this.y;
        this.density = (Math.random() * 20) + 10; // Peso para la física del mouse
        this.color = colors[Math.floor(Math.random() * colors.length)];
        this.opacity = Math.random();
        this.twinkleSpeed = Math.random() * 0.02 + 0.005;
    }

    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = this.color.replace('0.7', this.opacity.toFixed(2));
        ctx.shadowBlur = this.size * 3;
        ctx.shadowColor = this.color;
        ctx.fill();
        ctx.shadowBlur = 0; // Resetear sombras para rendimiento
    }

    update() {
        // Efecto titilante
        this.opacity += this.twinkleSpeed;
        if (this.opacity > 1 || this.opacity < 0.1) {
            this.twinkleSpeed = -this.twinkleSpeed;
        }

        // Lluvia estelar lenta hacia abajo
        this.y += 0.15;
        this.baseY += 0.15;
        if (this.y > height) {
            this.reset();
        }

        // Interacción gravitacional con el mouse
        if (mouse.x !== undefined && mouse.y !== undefined) {
            let dx = mouse.x - this.x;
            let dy = mouse.y - this.y;
            let distance = Math.hypot(dx, dy);

            if (distance < mouse.radius) {
                let forceDirectionX = dx / distance;
                let forceDirectionY = dy / distance;
                let maxDistance = mouse.radius;
                let force = (maxDistance - distance) / maxDistance;
                let directionX = forceDirectionX * force * this.density * 0.6;
                let directionY = forceDirectionY * force * this.density * 0.6;

                // Repulsión sutil
                this.x -= directionX;
                this.y -= directionY;
            } else {
                // Volver lentamente a su órbita original
                if (this.x !== this.baseX) {
                    let dx = this.x - this.baseX;
                    this.x -= dx / 20;
                }
            }
        }
    }
}

// --- CLASE DESTELLO MÁGICO (BROTA DEL MOUSE) ---
class Sparkle {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.size = Math.random() * 3 + 1;
        this.speedX = (Math.random() - 0.5) * 1.5;
        this.speedY = (Math.random() - 0.5) * 1.5;
        this.color = colors[Math.floor(Math.random() * colors.length)];
        this.alpha = 1;
        this.decay = Math.random() * 0.015 + 0.01;
    }

    draw() {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.beginPath();
        // Dibujamos el destello en forma de rombo de 4 puntas
        ctx.moveTo(this.x, this.y - this.size * 2);
        ctx.lineTo(this.x + this.size, this.y);
        ctx.lineTo(this.x, this.y + this.size * 2);
        ctx.lineTo(this.x - this.size, this.y);
        ctx.closePath();
        ctx.fillStyle = this.color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = this.color;
        ctx.fill();
        ctx.restore();
    }

    update() {
        this.x += this.speedX;
        this.y += this.speedY;
        this.alpha -= this.decay;
    }
}

// --- CLASE GALAXIA ESPIRAL ---
class Galaxy {
    constructor(x, y, radius, particleCount) {
        this.x = x;
        this.y = y;
        this.radius = radius;
        this.particleCount = particleCount;
        this.particles = [];
        this.rotationSpeed = Math.random() * 0.002 + 0.001;
        this.angle = 0;

        for (let i = 0; i < this.particleCount; i++) {
            const pDist = Math.random() * this.radius;
            // Ecuación de espiral dorada para posicionar los brazos de la galaxia
            const pAngle = pDist * 0.1 + (Math.random() - 0.5) * 0.3; 
            this.particles.push({
                distance: pDist,
                angle: pAngle,
                size: Math.random() * 1.5 + 0.3,
                color: colors[Math.floor(Math.random() * colors.length)]
            });
        }
    }

    draw() {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle);

        this.particles.forEach(p => {
            // Convertir coordenadas polares a cartesianas
            const x = Math.cos(p.angle) * p.distance;
            const y = Math.sin(p.angle) * p.distance;

            ctx.beginPath();
            ctx.arc(x, y, p.size, 0, Math.PI * 2);
            ctx.fillStyle = p.color;
            ctx.fill();
        });
        ctx.restore();
    }

    update() {
        this.angle += this.rotationSpeed;

        // Atracción súper sutil al mouse si pasa cerca de su núcleo
        if (mouse.x !== undefined && mouse.y !== undefined) {
            let dx = mouse.x - this.x;
            let dy = mouse.y - this.y;
            let distance = Math.hypot(dx, dy);
            if (distance < 250) {
                this.x += dx * 0.01;
                this.y += dy * 0.01;
            }
        }
    }
}

// --- INICIALIZACIÓN ---
let stars = [];
let sparkles = [];
let galaxies = [];

function init() {
    stars = [];
    sparkles = [];
    galaxies = [];

    // Crear estrellas de fondo
    const starCount = Math.floor((width * height) / 9000);
    for (let i = 0; i < starCount; i++) {
        stars.push(new Star());
    }

    // Crear 3 galaxias de fondo distribuidas de manera aleatoria
    galaxies.push(new Galaxy(width * 0.25, height * 0.3, 120, 150));
    galaxies.push(new Galaxy(width * 0.75, height * 0.7, 160, 220));
}

// --- BUCLE DE ANIMACIÓN ---
function animate() {
    ctx.clearRect(0, 0, width, height);

    // 1. Renderizar Galaxias
    galaxies.forEach(galaxy => {
        galaxy.update();
        galaxy.draw();
    });

    // 2. Renderizar Estrellas
    stars.forEach(star => {
        star.update();
        star.draw();
    });

    // 3. Renderizar Destellos activos del mouse
    for (let i = sparkles.length - 1; i >= 0; i--) {
        sparkles[i].update();
        if (sparkles[i].alpha <= 0) {
            sparkles.splice(i, 1);
        } else {
            sparkles[i].draw();
        }
    }

    requestAnimationFrame(animate);
}

init();
animate();