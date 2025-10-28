class TicTacToe {
    constructor() {
        this.board = Array(9).fill('');
        this.currentPlayer = 'X';
        this.gameActive = true;
        this.gameMode = '2players'; // '2players' or 'vsComputer'
        this.difficulty = 'easy'; // 'easy', 'medium', 'hard'
        this.scores = {
            X: 0,
            O: 0,
            draw: 0
        };
        
        this.winningConditions = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
            [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
            [0, 4, 8], [2, 4, 6] // Diagonals
        ];
        
        this.initializeGame();
        this.bindEvents();
        this.loadScores();
    }

    initializeGame() {
        // DOM Elements
        this.cells = document.querySelectorAll('.cell');
        this.gameBoard = document.getElementById('gameBoard');
        this.currentPlayerElement = document.getElementById('currentPlayer');
        this.currentPlayerText = document.getElementById('currentPlayerText');
        this.gameStatus = document.getElementById('gameStatus');
        this.winLine = document.getElementById('winLine');
        
        // Score Elements
        this.scoreX = document.getElementById('scoreX');
        this.scoreO = document.getElementById('scoreO');
        this.scoreDraw = document.getElementById('scoreDraw');
        
        // Buttons
        this.restartBtn = document.getElementById('restartBtn');
        this.resetScoreBtn = document.getElementById('resetScoreBtn');
        this.modeButtons = document.querySelectorAll('.mode-btn');
        this.difficultyButtons = document.querySelectorAll('.difficulty-btn');
        
        // Modal Elements
        this.modal = document.getElementById('gameResultModal');
        this.modalTitle = document.getElementById('modalTitle');
        this.modalMessage = document.getElementById('modalMessage');
        this.winnerSymbol = document.getElementById('winnerSymbol');
        this.playAgainBtn = document.getElementById('playAgainBtn');
        this.closeModalBtn = document.getElementById('closeModalBtn');
        
        // Difficulty Section
        this.difficultySection = document.getElementById('difficultySection');
        
        this.updateDisplay();
    }

    bindEvents() {
        // Cell clicks
        this.cells.forEach(cell => {
            cell.addEventListener('click', () => this.handleCellClick(cell));
        });

        // Game controls
        this.restartBtn.addEventListener('click', () => this.restartGame());
        this.resetScoreBtn.addEventListener('click', () => this.resetScores());

        // Mode selection
        this.modeButtons.forEach(btn => {
            btn.addEventListener('click', (e) => this.changeGameMode(e.target.dataset.mode));
        });

        // Difficulty selection
        this.difficultyButtons.forEach(btn => {
            btn.addEventListener('click', (e) => this.changeDifficulty(e.target.dataset.difficulty));
        });

        // Modal buttons
        this.playAgainBtn.addEventListener('click', () => {
            this.hideModal();
            this.restartGame();
        });

        this.closeModalBtn.addEventListener('click', () => {
            this.hideModal();
        });

        // Close modal when clicking outside
        this.modal.addEventListener('click', (e) => {
            if (e.target === this.modal) {
                this.hideModal();
            }
        });
    }

    changeGameMode(mode) {
        this.gameMode = mode;
        
        // Update active button
        this.modeButtons.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.mode === mode);
        });
        
        // Show/hide difficulty section
        if (mode === 'vsComputer') {
            this.difficultySection.classList.add('show');
        } else {
            this.difficultySection.classList.remove('show');
        }
        
        this.restartGame();
        this.updateDisplay();
    }

    changeDifficulty(difficulty) {
        this.difficulty = difficulty;
        
        // Update active button
        this.difficultyButtons.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.difficulty === difficulty);
        });
    }

    handleCellClick(cell) {
        const index = parseInt(cell.dataset.index);

        // Check if move is valid
        if (this.board[index] !== '' || !this.gameActive) {
            return;
        }

        // Human player's move
        this.makeMove(index);

        // Computer's move in vsComputer mode
        if (this.gameActive && this.gameMode === 'vsComputer' && this.currentPlayer === 'O') {
            setTimeout(() => {
                this.computerMove();
            }, 500);
        }
    }

    makeMove(index) {
        // Update board
        this.board[index] = this.currentPlayer;
        
        // Update UI
        const cell = this.cells[index];
        cell.textContent = this.currentPlayer;
        cell.classList.add('occupied', this.currentPlayer.toLowerCase());
        
        // Add animation for computer moves
        if (this.gameMode === 'vsComputer' && this.currentPlayer === 'O') {
            cell.classList.add('computer-move');
            setTimeout(() => cell.classList.remove('computer-move'), 500);
        }

        // Check game state
        this.checkGameState();

        // Switch player if game is still active
        if (this.gameActive) {
            this.switchPlayer();
        }
    }

    computerMove() {
        if (!this.gameActive) return;

        let moveIndex;

        switch (this.difficulty) {
            case 'easy':
                moveIndex = this.getRandomMove();
                break;
            case 'medium':
                moveIndex = this.getMediumMove();
                break;
            case 'hard':
                moveIndex = this.getBestMove();
                break;
            default:
                moveIndex = this.getRandomMove();
        }

        if (moveIndex !== -1) {
            this.makeMove(moveIndex);
        }
    }

    getRandomMove() {
        const emptyCells = this.board
            .map((cell, index) => cell === '' ? index : null)
            .filter(index => index !== null);
        
        return emptyCells.length > 0 ? 
            emptyCells[Math.floor(Math.random() * emptyCells.length)] : -1;
    }

    getMediumMove() {
        // Try to win
        let move = this.findWinningMove('O');
        if (move !== -1) return move;

        // Block opponent
        move = this.findWinningMove('X');
        if (move !== -1) return move;

        // Take center if available
        if (this.board[4] === '') return 4;

        // Take corners
        const corners = [0, 2, 6, 8];
        const emptyCorners = corners.filter(index => this.board[index] === '');
        if (emptyCorners.length > 0) {
            return emptyCorners[Math.floor(Math.random() * emptyCorners.length)];
        }

        // Random move
        return this.getRandomMove();
    }

    getBestMove() {
        // Try to win
        let move = this.findWinningMove('O');
        if (move !== -1) return move;

        // Block opponent
        move = this.findWinningMove('X');
        if (move !== -1) return move;

        // Use minimax algorithm for optimal play
        return this.minimax(this.board, 'O').index;
    }

    findWinningMove(player) {
        for (let condition of this.winningConditions) {
            const [a, b, c] = condition;
            const cells = [this.board[a], this.board[b], this.board[c]];
            
            // Count player's marks and empty cells
            const playerCount = cells.filter(cell => cell === player).length;
            const emptyCount = cells.filter(cell => cell === '').length;
            
            if (playerCount === 2 && emptyCount === 1) {
                return condition[cells.indexOf('')];
            }
        }
        return -1;
    }

    minimax(newBoard, player) {
        // Available spots
        const emptySpots = newBoard
            .map((cell, index) => cell === '' ? index : null)
            .filter(index => index !== null);

        // Check terminal states
        if (this.checkWin(newBoard, 'X')) {
            return { score: -10 };
        } else if (this.checkWin(newBoard, 'O')) {
            return { score: 10 };
        } else if (emptySpots.length === 0) {
            return { score: 0 };
        }

        // Array to collect all moves
        const moves = [];

        for (let i = 0; i < emptySpots.length; i++) {
            const index = emptySpots[i];
            const move = {};
            move.index = index;

            // Make the move
            newBoard[index] = player;

            // Collect score resulting from recursive call
            if (player === 'O') {
                const result = this.minimax(newBoard, 'X');
                move.score = result.score;
            } else {
                const result = this.minimax(newBoard, 'O');
                move.score = result.score;
            }

            // Reset the spot
            newBoard[index] = '';

            // Save the move
            moves.push(move);
        }

        // Choose best move
        let bestMove;
        if (player === 'O') {
            let bestScore = -Infinity;
            for (let i = 0; i < moves.length; i++) {
                if (moves[i].score > bestScore) {
                    bestScore = moves[i].score;
                    bestMove = i;
                }
            }
        } else {
            let bestScore = Infinity;
            for (let i = 0; i < moves.length; i++) {
                if (moves[i].score < bestScore) {
                    bestScore = moves[i].score;
                    bestMove = i;
                }
            }
        }

        return moves[bestMove];
    }

    checkWin(board, player) {
        return this.winningConditions.some(condition =>
            condition.every(index => board[index] === player)
        );
    }

    checkGameState() {
        // Check for win
        for (let condition of this.winningConditions) {
            const [a, b, c] = condition;
            
            if (this.board[a] && this.board[a] === this.board[b] && this.board[a] === this.board[c]) {
                this.gameActive = false;
                this.handleWin(condition, this.board[a]);
                return;
            }
        }

        // Check for draw
        if (!this.board.includes('')) {
            this.gameActive = false;
            this.handleDraw();
            return;
        }
    }

    handleWin(winningCombo, winner) {
        // Update scores
        this.scores[winner]++;
        this.saveScores();
        
        // Highlight winning cells
        winningCombo.forEach(index => {
            this.cells[index].classList.add('win-cell');
        });
        
        // Draw win line
        this.drawWinLine(winningCombo);
        
        // Update status
        const winnerText = winner === 'X' ? 'Joueur 1 (X)' : 
                          this.gameMode === '2players' ? 'Joueur 2 (O)' : 'Ordinateur (O)';
        
        this.gameStatus.textContent = `${winnerText} a gagné! 🎉`;
        this.gameStatus.style.color = winner === 'X' ? '#FF5252' : '#2196F3';
        
        // Show modal
        this.showModal(
            'Félicitations!',
            `${winnerText} remporte la partie!`,
            winner
        );
    }

    handleDraw() {
        // Update scores
        this.scores.draw++;
        this.saveScores();
        
        // Update status
        this.gameStatus.textContent = 'Match nul! 🤝';
        this.gameStatus.style.color = '#FFC107';
        
        // Show modal
        this.showModal(
            'Match Nul!',
            'Aucun joueur ne remporte la partie.',
            'draw'
        );
    }

    drawWinLine(combo) {
        const [a, b, c] = combo;
        const cell1 = this.cells[a].getBoundingClientRect();
        const cell3 = this.cells[c].getBoundingClientRect();
        const boardRect = this.gameBoard.getBoundingClientRect();
        
        // Calculate line position and dimensions
        let left, top, width, height, rotation;
        
        if (combo[0] === 0 && combo[2] === 2) { // Top row
            left = cell1.left;
            top = cell1.top + cell1.height / 2;
            width = cell3.right - cell1.left;
            height = 4;
            rotation = 0;
        } else if (combo[0] === 3 && combo[2] === 5) { // Middle row
            left = cell1.left;
            top = cell1.top + cell1.height / 2;
            width = cell3.right - cell1.left;
            height = 4;
            rotation = 0;
        } else if (combo[0] === 6 && combo[2] === 8) { // Bottom row
            left = cell1.left;
            top = cell1.top + cell1.height / 2;
            width = cell3.right - cell1.left;
            height = 4;
            rotation = 0;
        } else if (combo[0] === 0 && combo[2] === 6) { // Left column
            left = cell1.left + cell1.width / 2;
            top = cell1.top;
            width = cell3.bottom - cell1.top;
            height = 4;
            rotation = 90;
        } else if (combo[0] === 1 && combo[2] === 7) { // Middle column
            left = cell1.left + cell1.width / 2;
            top = cell1.top;
            width = cell3.bottom - cell1.top;
            height = 4;
            rotation = 90;
        } else if (combo[0] === 2 && combo[2] === 8) { // Right column
            left = cell1.left + cell1.width / 2;
            top = cell1.top;
            width = cell3.bottom - cell1.top;
            height = 4;
            rotation = 90;
        } else if (combo[0] === 0 && combo[2] === 8) { // Diagonal \
            left = cell1.left;
            top = cell1.top;
            width = Math.sqrt(Math.pow(cell3.right - cell1.left, 2) + Math.pow(cell3.bottom - cell1.top, 2));
            height = 4;
            rotation = 45;
        } else if (combo[0] === 2 && combo[2] === 6) { // Diagonal /
            left = cell3.left;
            top = cell3.top;
            width = Math.sqrt(Math.pow(cell1.right - cell3.left, 2) + Math.pow(cell1.bottom - cell3.top, 2));
            height = 4;
            rotation = -45;
        }
        
        // Position relative to viewport
        this.winLine.style.left = left + 'px';
        this.winLine.style.top = top + 'px';
        this.winLine.style.width = width + 'px';
        this.winLine.style.height = height + 'px';
        this.winLine.style.transform = `rotate(${rotation}deg)`;
        this.winLine.style.transformOrigin = '0 0';
        this.winLine.classList.add('show');
    }

    switchPlayer() {
        this.currentPlayer = this.currentPlayer === 'X' ? 'O' : 'X';
        this.updateDisplay();
    }

    updateDisplay() {
        // Update current player display
        this.currentPlayerElement.textContent = this.currentPlayer;
        this.currentPlayerElement.className = `player-symbol ${this.currentPlayer.toLowerCase()}`;
        
        // Update player text
        if (this.gameMode === '2players') {
            this.currentPlayerText.textContent = this.currentPlayer === 'X' ? 'Joueur 1 (X)' : 'Joueur 2 (O)';
        } else {
            this.currentPlayerText.textContent = this.currentPlayer === 'X' ? 'Votre tour (X)' : 'Tour de l\'ordinateur (O)';
        }
        
        // Update scores
        this.scoreX.textContent = this.scores.X;
        this.scoreO.textContent = this.scores.O;
        this.scoreDraw.textContent = this.scores.draw;
        
        // Update game status if game is active
        if (this.gameActive) {
            if (this.gameMode === 'vsComputer' && this.currentPlayer === 'O') {
                this.gameStatus.textContent = 'L\'ordinateur réfléchit...';
                this.gameStatus.style.color = '#2196F3';
            } else {
                this.gameStatus.textContent = 'À vous de jouer!';
                this.gameStatus.style.color = '#4CAF50';
            }
        }
    }

    showModal(title, message, winner) {
        this.modalTitle.textContent = title;
        this.modalMessage.textContent = message;
        
        if (winner === 'draw') {
            this.winnerSymbol.textContent = '🤝';
            this.winnerSymbol.className = 'winner-symbol';
        } else {
            this.winnerSymbol.textContent = winner;
            this.winnerSymbol.className = `winner-symbol ${winner.toLowerCase()}`;
        }
        
        this.modal.classList.add('show');
    }

    hideModal() {
        this.modal.classList.remove('show');
        this.winLine.classList.remove('show');
    }

    restartGame() {
        this.board = Array(9).fill('');
        this.currentPlayer = 'X';
        this.gameActive = true;
        
        // Reset cells
        this.cells.forEach(cell => {
            cell.textContent = '';
            cell.className = 'cell';
        });
        
        // Hide win line
        this.winLine.classList.remove('show');
        
        this.updateDisplay();
    }

    resetScores() {
        this.scores = { X: 0, O: 0, draw: 0 };
        this.saveScores();
        this.updateDisplay();
    }

    saveScores() {
        localStorage.setItem('tictactoeScores', JSON.stringify(this.scores));
    }

    loadScores() {
        const savedScores = localStorage.getItem('tictactoeScores');
        if (savedScores) {
            this.scores = JSON.parse(savedScores);
            this.updateDisplay();
        }
    }
}

// Initialize game when page loads
document.addEventListener('DOMContentLoaded', () => {
    new TicTacToe();
});