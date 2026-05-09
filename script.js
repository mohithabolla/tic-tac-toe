document.addEventListener('DOMContentLoaded', () => {
    const boardElement = document.getElementById('board');
    const cells = document.querySelectorAll('.cell');
    const statusText = document.getElementById('status');
    const resetBtn = document.getElementById('reset-btn');
    const playerScoreText = document.getElementById('player-score');
    const aiScoreText = document.getElementById('ai-score');

    let board = ['', '', '', '', '', '', '', '', ''];
    let currentPlayer = 'X'; // X is Human, O is AI
    let gameActive = true;
    let scores = { player: 0, ai: 0 };

    const winConditions = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
        [0, 3, 6], [1, 4, 7], [2, 5, 8], // Cols
        [0, 4, 8], [2, 4, 6]             // Diagonals
    ];

    // Initialize Game
    function init() {
        cells.forEach(cell => {
            cell.addEventListener('click', handleCellClick);
        });
        resetBtn.addEventListener('click', resetGame);
        updateStatus("Your Turn");
    }

    function handleCellClick(e) {
        const index = e.target.getAttribute('data-index');

        if (board[index] !== '' || !gameActive || currentPlayer !== 'X') return;

        makeMove(index, 'X');

        if (gameActive) {
            updateStatus("AI is thinking...");
            setTimeout(aiMove, 600); // Small delay for "thinking" effect
        }
    }

    function makeMove(index, player) {
        board[index] = player;
        const cell = cells[index];
        cell.classList.add(player.toLowerCase(), 'taken');
        
        const winner = checkWinner(board);
        if (winner) {
            endGame(winner);
        } else if (board.every(cell => cell !== '')) {
            endGame('draw');
        } else {
            currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
        }
    }

    function aiMove() {
        if (!gameActive) return;

        // Minimax to find the best move
        const bestMove = getBestMove(board);
        makeMove(bestMove, 'O');
        
        if (gameActive) {
            updateStatus("Your Turn");
        }
    }

    function checkWinner(boardState) {
        for (let condition of winConditions) {
            const [a, b, c] = condition;
            if (boardState[a] && boardState[b] === boardState[a] && boardState[c] === boardState[a]) {
                return { player: boardState[a], combo: condition };
            }
        }
        return null;
    }

    function endGame(result) {
        gameActive = false;
        if (result === 'draw') {
            updateStatus("System Draw");
        } else {
            const isPlayer = result.player === 'X';
            updateStatus(isPlayer ? "You Win!" : "AI Dominates");
            
            if (isPlayer) scores.player++; else scores.ai++;
            updateScores();

            // Highlight winning cells
            result.combo.forEach(idx => cells[idx].classList.add('winner'));
        }
    }

    function updateStatus(msg) {
        statusText.innerText = msg;
        statusText.style.color = currentPlayer === 'X' ? 'var(--primary-neon)' : 'var(--secondary-neon)';
    }

    function updateScores() {
        playerScoreText.innerText = scores.player;
        aiScoreText.innerText = scores.ai;
    }

    function resetGame() {
        board = ['', '', '', '', '', '', '', '', ''];
        currentPlayer = 'X';
        gameActive = true;
        updateStatus("Your Turn");
        cells.forEach(cell => {
            cell.className = 'cell';
            cell.innerHTML = '';
        });
        // Randomly tilt the board slightly on reset for "3D" feel
        const rx = 40 + Math.random() * 10;
        const rz = -25 - Math.random() * 10;
        boardElement.style.transform = `rotateX(${rx}deg) rotateZ(${rz}deg)`;
    }

    // Minimax Algorithm for unbeatable AI
    function getBestMove(currentBoard) {
        let bestScore = -Infinity;
        let move;
        for (let i = 0; i < 9; i++) {
            if (currentBoard[i] === '') {
                currentBoard[i] = 'O';
                let score = minimax(currentBoard, 0, false);
                currentBoard[i] = '';
                if (score > bestScore) {
                    bestScore = score;
                    move = i;
                }
            }
        }
        return move;
    }

    const scoresMap = {
        'O': 10,
        'X': -10,
        'draw': 0
    };

    function minimax(boardState, depth, isMaximizing) {
        const winner = checkWinner(boardState);
        if (winner) return scoresMap[winner.player];
        if (boardState.every(c => c !== '')) return scoresMap['draw'];

        if (isMaximizing) {
            let bestScore = -Infinity;
            for (let i = 0; i < 9; i++) {
                if (boardState[i] === '') {
                    boardState[i] = 'O';
                    let score = minimax(boardState, depth + 1, false);
                    boardState[i] = '';
                    bestScore = Math.max(score, bestScore);
                }
            }
            return bestScore;
        } else {
            let bestScore = Infinity;
            for (let i = 0; i < 9; i++) {
                if (boardState[i] === '') {
                    boardState[i] = 'X';
                    let score = minimax(boardState, depth + 1, true);
                    boardState[i] = '';
                    bestScore = Math.min(score, bestScore);
                }
            }
            return bestScore;
        }
    }

    init();
});
