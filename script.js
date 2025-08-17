document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');
    const scoreDisplay = document.getElementById('score');
    const startScreen = document.getElementById('start-screen');
    const startButton = document.getElementById('start-button');
    const nameInput = document.getElementById('name-input');
    const playerNameDisplay = document.getElementById('player-name');

    const gridSize = 25;
    let snake, food, powerUp, score, dx, dy, speed, isGameOver, gameInterval, playerName;

    function init() {
        snake = [{ x: 8 * gridSize, y: 8 * gridSize }];
        food = {};
        powerUp = { active: false };
        score = 0;
        dx = gridSize;
        dy = 0;
        speed = 160;
        isGameOver = false;
        scoreDisplay.textContent = score;
        startScreen.style.display = 'none';
        placeFood();
        if (gameInterval) clearInterval(gameInterval);
        gameInterval = setInterval(gameLoop, speed);
    }

    function gameLoop() {
        if (isGameOver) {
            clearInterval(gameInterval);
            alert(`Game Over, ${playerName}! Aapka Skor: ${score}\nDobara khelne ke liye OK dabayein.`);
            startScreen.style.display = 'flex';
            return;
        }
        update();
        draw();
    }

    function update() {
        const head = { x: snake[0].x + dx, y: snake[0].y + dy };
        snake.unshift(head);
        if (head.x < 0 || head.x >= canvas.width || head.y < 0 || head.y >= canvas.height || checkSelfCollision(head)) {
            isGameOver = true;
            return;
        }
        if (head.x === food.x && head.y === food.y) {
            score++;
            scoreDisplay.textContent = score;
            placeFood();
            if (score > 0 && score % 5 === 0 && !powerUp.active) {
                placePowerUp();
            }
        } else {
            snake.pop();
        }
        if (powerUp.active && head.x === powerUp.x && head.y === powerUp.y) {
            powerUp.active = false;
            speed = Math.max(50, speed - 20);
            clearInterval(gameInterval);
            gameInterval = setInterval(gameLoop, speed);
        }
    }

    function draw() {
        for (let x = 0; x < canvas.width; x += gridSize) {
            for (let y = 0; y < canvas.height; y += gridSize) {
                ctx.fillStyle = ((x / gridSize) + (y / gridSize)) % 2 === 0 ? '#111' : '#222';
                ctx.fillRect(x, y, gridSize, gridSize);
            }
        }
        
        snake.forEach((segment, index) => {
            const head = snake[0];
            const gradient = ctx.createLinearGradient(head.x, head.y, head.x + gridSize, head.y + gridSize);
            gradient.addColorStop(0, '#a8e063');
            gradient.addColorStop(1, '#56ab2f');
            ctx.fillStyle = index === 0 ? gradient : '#56ab2f';
            ctx.beginPath();
            ctx.arc(segment.x + gridSize / 2, segment.y + gridSize / 2, gridSize / 2, 0, 2 * Math.PI);
            ctx.fill();
        });
        
        const head = snake[0];
        ctx.fillStyle = 'white';
        let eye1x, eye1y, eye2x, eye2y;
        const eyeOffset = gridSize / 4;
        if (dx !== 0) {
            eye1y = head.y + eyeOffset; eye2y = head.y + 3 * eyeOffset;
            eye1x = head.x + gridSize / 2; eye2x = head.x + gridSize / 2;
        } else {
            eye1x = head.x + eyeOffset; eye2x = head.x + 3 * eyeOffset;
            eye1y = head.y + gridSize / 2; eye2y = head.y + gridSize / 2;
        }
        ctx.beginPath(); ctx.arc(eye1x, eye1y, 3, 0, 2 * Math.PI); ctx.fill();
        ctx.beginPath(); ctx.arc(eye2x, eye2y, 3, 0, 2 * Math.PI); ctx.fill();
        
        // Draw glowing food
        ctx.fillStyle = '#ff4757';
        ctx.shadowColor = '#ff4757';
        ctx.shadowBlur = 15;
        ctx.beginPath();
        ctx.arc(food.x + gridSize / 2, food.y + gridSize / 2, gridSize / 2.5, 0, 2 * Math.PI);
        ctx.fill();

        if (powerUp.active) {
            ctx.fillStyle = '#e040fb';
            ctx.shadowColor = '#e040fb';
            ctx.shadowBlur = 15;
            ctx.beginPath();
            ctx.arc(powerUp.x + gridSize / 2, powerUp.y + gridSize / 2, gridSize / 2.5, 0, 2 * Math.PI);
            ctx.fill();
        }
        ctx.shadowBlur = 0; // Reset shadow
    }

    function placeObject(obj) {
        let validPosition = false;
        while(!validPosition) {
            obj.x = Math.floor(Math.random() * (canvas.width / gridSize)) * gridSize;
            obj.y = Math.floor(Math.random() * (canvas.height / gridSize)) * gridSize;
            validPosition = !snake.some(segment => segment.x === obj.x && segment.y === obj.y);
        }
    }

    function placeFood() { placeObject(food); }
    function placePowerUp() { placeObject(powerUp); powerUp.active = true; }
    function checkSelfCollision(head) { return snake.slice(1).some(s => s.x === head.x && s.y === head.y); }
    
    function changeDirection(event) {
        const keyPressed = event.key;
        if ((keyPressed === 'ArrowLeft' || keyPressed.toLowerCase() === 'a') && dx === 0) { dx = -gridSize; dy = 0; } 
        else if ((keyPressed === 'ArrowUp' || keyPressed.toLowerCase() === 'w') && dy === 0) { dx = 0; dy = -gridSize; } 
        else if ((keyPressed === 'ArrowRight' || keyPressed.toLowerCase() === 'd') && dx === 0) { dx = gridSize; dy = 0; } 
        else if ((keyPressed === 'ArrowDown' || keyPressed.toLowerCase() === 's') && dy === 0) { dx = 0; dy = gridSize; }
    }

    document.addEventListener('keydown', changeDirection);
    
    startButton.addEventListener('click', () => {
        playerName = nameInput.value.trim();
        if (playerName === '') { playerName = 'Player 1'; }
        playerNameDisplay.textContent = playerName;
        init();
    });
});