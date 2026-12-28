
(() => {
    'use strict';

    // Учитываем системные настройки анимации.
    const reducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
    );

    if (reducedMotion.matches) {
        return;
    }

    // Настройки снегопада.
    const CONFIG = {
        desktopParticles: 75,
        mobileParticles: 35,

        mobileBreakpoint: 767,

        maxFPS: 30,
        maxDPR: 1.5,

        minSize: 7,
        maxSize: 15,

        minSpeed: 22,
        maxSpeed: 65,

        wind: 4,

        minOpacity: 0.80,
        maxOpacity: 1,

        minRotationSpeed: -0.5,
        maxRotationSpeed: 0.5
    };

    // SVG-путь снежинки.
    const snowflakePath = new Path2D(
        'M8.22256 0.25V18.75' +
        'M0.325559 14.126L16.1196 4.874' +
        'M16.1196 14.126L0.325559 4.8735' +
        'M3.45256 3.121V6.706L0.250059 8.221' +
        'M5.02006 2.39L8.22256 3.905L11.4256 2.39' +
        'M5.02006 16.584L8.22256 15.069L11.4256 16.584' +
        'M0.261059 10.7735L3.46356 12.2885V15.874' +
        'M16.1951 8.221L12.9926 6.706V3.121' +
        'M16.1851 10.7735L12.9821 12.2885L12.9826 15.874'
    );

    // Создаём Canvas.
    const canvas = document.createElement('canvas');

    canvas.id = 'pw-snow-canvas';
    canvas.setAttribute('aria-hidden', 'true');

    document.body.appendChild(canvas);

    const ctx = canvas.getContext('2d', {
        alpha: true,
        desynchronized: true
    });

    if (!ctx) {
        canvas.remove();
        return;
    }

    let width = 0;
    let height = 0;
    let dpr = 1;

    let particles = [];

    let animationId = null;
    let lastFrame = 0;

    const frameInterval = 1000 / CONFIG.maxFPS;

    // Случайное число в диапазоне.
    const random = (min, max) => {
        return Math.random() * (max - min) + min;
    };

    // Количество снежинок.
    function getParticleCount() {
        return window.innerWidth <= CONFIG.mobileBreakpoint
            ? CONFIG.mobileParticles
            : CONFIG.desktopParticles;
    }

    // Создание снежинки.
    function createParticle(randomY = false) {

        return {
            x: random(0, width),
            y: randomY ? random(0, height) : random(-25, -10),

            size: random(CONFIG.minSize, CONFIG.maxSize),

            speed: random(
                CONFIG.minSpeed,
                CONFIG.maxSpeed
            ),

            opacity: random(
                CONFIG.minOpacity,
                CONFIG.maxOpacity
            ),

            drift: random(0.5, 1.2),

            phase: random(0, Math.PI * 2),

            sway: random(2, 6),

            rotation: random(0, Math.PI * 2),

            rotationSpeed: random(
                CONFIG.minRotationSpeed,
                CONFIG.maxRotationSpeed
            )
        };
    }

    // Создание массива снежинок.
    function createParticles() {

        particles = Array.from(
            { length: getParticleCount() },
            () => createParticle(true)
        );
    }

    // Размеры Canvas.
    function resizeCanvas() {

        width = window.innerWidth;
        height = window.innerHeight;

        dpr = Math.min(
            window.devicePixelRatio || 1,
            CONFIG.maxDPR
        );

        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);

        ctx.setTransform(
            dpr,
            0,
            0,
            dpr,
            0,
            0
        );

        createParticles();
    }

    // Обновление положения снежинок.
    function updateParticles(delta) {

        const time = delta / 1000;

        particles.forEach(particle => {

            particle.phase += particle.drift * time;

            // Падение.
            particle.y += particle.speed * time;

            // Горизонтальное покачивание.
            particle.x += (
                Math.sin(particle.phase) * particle.sway +
                CONFIG.wind
            ) * time;

            // Вращение снежинки.
            particle.rotation += particle.rotationSpeed * time;

            // Возвращаем снежинку наверх.
            if (particle.y > height + 20) {

                Object.assign(
                    particle,
                    createParticle(false)
                );
            }

            // Зацикливаем горизонтальное движение.
            if (particle.x > width + 30) {
                particle.x = -30;
            } else if (particle.x < -30) {
                particle.x = width + 30;
            }
        });
    }

    // Отрисовка SVG-снежинок.
    function drawParticles() {

        ctx.clearRect(0, 0, width, height);

        particles.forEach(particle => {

            ctx.save();

            // Переносим начало координат в центр снежинки.
            ctx.translate(particle.x, particle.y);

            // Поворачиваем снежинку.
            ctx.rotate(particle.rotation);

            // Масштабируем SVG до нужного размера.
            const scale = particle.size / 17;

            ctx.scale(scale, scale);

            // Настройки контура.
            ctx.strokeStyle = `rgba(255, 255, 255, ${particle.opacity})`;
            ctx.lineWidth = 0.5;

            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';

            // Рисуем снежинку.
            ctx.stroke(snowflakePath);

            ctx.restore();
        });
    }

    // Основной цикл анимации.
    function animate(timestamp) {

        if (!lastFrame) {
            lastFrame = timestamp;
        }

        const elapsed = timestamp - lastFrame;

        if (elapsed < frameInterval) {
            animationId = requestAnimationFrame(animate);
            return;
        }

        const delta = Math.min(elapsed, 50);

        lastFrame = timestamp;

        updateParticles(delta);
        drawParticles();

        animationId = requestAnimationFrame(animate);
    }

    // Запуск.
    function startAnimation() {

        if (animationId !== null) {
            return;
        }

        lastFrame = 0;

        animationId = requestAnimationFrame(animate);
    }

    // Остановка.
    function stopAnimation() {

        if (animationId === null) {
            return;
        }

        cancelAnimationFrame(animationId);

        animationId = null;
        lastFrame = 0;
    }

    // Останавливаем снег в неактивной вкладке.
    document.addEventListener('visibilitychange', () => {

        if (document.hidden) {
            stopAnimation();
        } else {
            startAnimation();
        }
    });

    // Изменение размеров окна.
    let resizeTimeout = null;

    window.addEventListener('resize', () => {

        clearTimeout(resizeTimeout);

        resizeTimeout = setTimeout(() => {
            resizeCanvas();
        }, 150);

    }, { passive: true });

    // Изменение системных настроек анимации.
    reducedMotion.addEventListener('change', event => {

        if (event.matches) {
            stopAnimation();
            canvas.remove();
        }
    });

    // Инициализация.
    resizeCanvas();

    if (!document.hidden) {
        startAnimation();
    }

})();
