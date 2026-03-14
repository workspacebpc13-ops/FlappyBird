// Получаем элементы canvas и контекст рисования
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Элементы интерфейса
const startScreen = document.getElementById('startScreen');
const gameOverScreen = document.getElementById('gameOver');
const scoreElement = document.getElementById('score');
const finalScoreElement = document.getElementById('finalScore');

// Константы игры
const GRAVITY = 0.5;
const JUMP_FORCE = -8;
const PIPE_WIDTH = 60;
const PIPE_GAP = 150;
const PIPE_SPEED = 2;
const PIPE_SPACING = 250;

// Переменные игры
let gameRunning = false;
let gameStarted = false;
let score = 0;
let frameCount = 0;

// Объект птицы
const bird = {
    x: 100,
    y: canvas.height / 2,
    width: 34,
    height: 24,
    velocity: 0,
    
    // Отрисовка птицы
    draw() {
        ctx.fillStyle = '#FFD700';
        ctx.beginPath();
        ctx.ellipse(this.x, this.y, this.width/2, this.height/2, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Глаз
        ctx.fillStyle = 'white';
        ctx.beginPath();
        ctx.arc(this.x + 5, this.y - 5, 5, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.fillStyle = 'black';
        ctx.beginPath();
        ctx.arc(this.x + 7, this.y - 6, 2, 0, Math.PI * 2);
        ctx.fill();
        
        // Клюв
        ctx.fillStyle = '#FFA500';
        ctx.beginPath();
        ctx.moveTo(this.x + 15, this.y - 2);
        ctx.lineTo(this.x + 25, this.y - 2);
        ctx.lineTo(this.x + 20, this.y + 3);
        ctx.closePath();
        ctx.fill();
    },
    
    // Обновление позиции птицы
    update() {
        if (!gameRunning) return;
        
        this.velocity += GRAVITY;
        this.y += this.velocity;
        
        // Проверка столкновения с землей или потолком
        if (this.y + this.height/2 >= canvas.height || this.y - this.height/2 <= 0) {
            gameOver();
        }
    },
    
    // Прыжок
    jump() {
        if (!gameRunning) return;
        this.velocity = JUMP_FORCE;
    },
    
    // Сброс состояния птицы
    reset() {
        this.y = canvas.height / 2;
        this.velocity = 0;
    }
};

// Массив для хранения труб
let pipes = [];

// Создание новой трубы
function createPipe() {
    const minHeight = 100;
    const maxHeight = canvas.height - PIPE_GAP - minHeight;
    const height = Math.random() * (maxHeight - minHeight) + minHeight;
    
    pipes.push({
        x: canvas.width,
        topHeight: height,
        bottomY: height + PIPE_GAP,
        passed: false
    });
}

// Отрисовка труб
function drawPipes() {
    pipes.forEach(pipe => {
        // Верхняя труба
        ctx.fillStyle = '#228B22';
        ctx.fillRect(pipe.x, 0, PIPE_WIDTH, pipe.topHeight);
        
        // Край верхней трубы
        ctx.fillStyle = '#2E7D32';
        ctx.fillRect(pipe.x - 5, pipe.topHeight - 30, PIPE_WIDTH + 10, 30);
        
        // Нижняя труба
        ctx.fillStyle = '#228B22';
        ctx.fillRect(pipe.x, pipe.bottomY, PIPE_WIDTH, canvas.height - pipe.bottomY);
        
        // Край нижней трубы
        ctx.fillStyle = '#2E7D32';
        ctx.fillRect(pipe.x - 5, pipe.bottomY, PIPE_WIDTH + 10, 30);
    });
}

// Обновление позиций труб
function updatePipes() {
    if (!gameRunning) return;
    
    pipes.forEach((pipe, index) => {
        // Движение влево
        pipe.x -= PIPE_SPEED;
        
        // Проверка начисления очков
        if (!pipe.passed && pipe.x + PIPE_WIDTH < bird.x) {
            pipe.passed = true;
            score++;
            scoreElement.textContent = score;
        }
        
        // Удаление труб за экраном
        if (pipe.x + PIPE_WIDTH < 0) {
            pipes.splice(index, 1);
        }
        
        // Проверка столкновения
        if (checkCollision(pipe)) {
            gameOver();
        }
    });
}

// Проверка столкновения с трубами
function checkCollision(pipe) {
    return (
        bird.x + bird.width/2 > pipe.x &&
        bird.x - bird.width/2 < pipe.x + PIPE_WIDTH &&
        (bird.y - bird.height/2 < pipe.topHeight ||
         bird.y + bird.height/2 > pipe.bottomY)
    );
}

// Отрисовка земли (простая линия внизу)
function drawGround() {
    ctx.fillStyle = '#8B7355';
    ctx.fillRect(0, canvas.height - 5, canvas.width, 5);
    
    ctx.fillStyle = '#6B4F3C';
    ctx.fillRect(0, canvas.height - 2, canvas.width, 2);
}

// Отрисовка облаков (декорация)
function drawClouds() {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    
    // Первое облако
    ctx.beginPath();
    ctx.arc(100, 100, 30, 0, Math.PI * 2);
    ctx.arc(130, 80, 35, 0, Math.PI * 2);
    ctx.arc(160, 100, 30, 0, Math.PI * 2);
    ctx.fill();
    
    // Второе облако
    ctx.beginPath();
    ctx.arc(300, 200, 25, 0, Math.PI * 2);
    ctx.arc(325, 180, 30, 0, Math.PI * 2);
    ctx.arc(350, 200, 25, 0, Math.PI * 2);
    ctx.fill();
}

// Основной игровой цикл
function gameLoop() {
    // Очистка canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Рисуем декорации
    drawClouds();
    
    // Обновление и отрисовка труб
    drawPipes();
    updatePipes();
    
    // Отрисовка земли
    drawGround();
    
    // Обновление и отрисовка птицы
    bird.update();
    bird.draw();
    
    // Создание новых труб
    if (gameRunning) {
        frameCount++;
        if (frameCount % 90 === 0) { // Создаем трубу каждые 90 кадров
            createPipe();
        }
    }
    
    requestAnimationFrame(gameLoop);
}

// Функция окончания игры
function gameOver() {
    gameRunning = false;
    finalScoreElement.textContent = score;
    gameOverScreen.style.display = 'block';
}

// Функция перезапуска игры
function restartGame() {
    gameStarted = true;
    gameRunning = true;
    score = 0;
    scoreElement.textContent = score;
    pipes = [];
    bird.reset();
    gameOverScreen.style.display = 'none';
    startScreen.style.display = 'none';
}

// Функция начала игры
function startGame() {
    gameStarted = true;
    gameRunning = true;
    startScreen.style.display = 'none';
}

// Обработчик нажатия клавиш
document.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
        e.preventDefault();
        if (!gameStarted) {
            startGame();
        } else if (gameRunning) {
            bird.jump();
        }
    }
});

// Обработчик клика мыши
canvas.addEventListener('click', () => {
    if (!gameStarted) {
        startGame();
    } else if (gameRunning) {
        bird.jump();
    }
});

// Запуск игрового цикла
gameLoop();