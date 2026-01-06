class MemoryGame {
    constructor() {
        this.gameBoard = document.getElementById('gameBoard');
        this.movesElement = document.getElementById('moves');
        this.timerElement = document.getElementById('timer');
        this.winModal = document.getElementById('winModal');
        this.finalMovesElement = document.getElementById('finalMoves');
        this.finalTimeElement = document.getElementById('finalTime');
        
        this.cards = [];
        this.flippedCards = [];
        this.matchedPairs = 0;
        this.moves = 0;
        this.timer = null;
        this.seconds = 0;
        this.isProcessing = false;
        
        this.difficulties = {
            easy: { cols: 4, rows: 3, pairs: 6 },
            medium: { cols: 4, rows: 4, pairs: 8 },
            hard: { cols: 6, rows: 4, pairs: 12 }
        };
        
        this.currentDifficulty = 'medium';
        this.emojis = ['🎮', '🎯', '🎨', '🎭', '🎪', '🎬', '🎤', '🎧', '🎸', '🎹', '🎺', '🎻'];
        
        this.init();
    }
    
    init() {
        this.setupEventListeners();
        this.startNewGame();
    }
    
    setupEventListeners() {
        document.getElementById('newGame').addEventListener('click', () => this.startNewGame());
        document.getElementById('easyMode').addEventListener('click', () => this.changeDifficulty('easy'));
        document.getElementById('mediumMode').addEventListener('click', () => this.changeDifficulty('medium'));
        document.getElementById('hardMode').addEventListener('click', () => this.changeDifficulty('hard'));
        document.getElementById('playAgain').addEventListener('click', () => {
            this.winModal.classList.remove('show');
            this.startNewGame();
        });
    }
    
    changeDifficulty(difficulty) {
        this.currentDifficulty = difficulty;
        this.startNewGame();
    }
    
    startNewGame() {
        this.resetGame();
        this.createCards();
        this.renderBoard();
        this.startTimer();
    }
    
    resetGame() {
        this.cards = [];
        this.flippedCards = [];
        this.matchedPairs = 0;
        this.moves = 0;
        this.seconds = 0;
        this.isProcessing = false;
        
        this.movesElement.textContent = '0';
        this.timerElement.textContent = '00:00';
        
        if (this.timer) {
            clearInterval(this.timer);
        }
        
        this.gameBoard.className = `game-board ${this.currentDifficulty}`;
    }
    
    createCards() {
        const config = this.difficulties[this.currentDifficulty];
        const selectedEmojis = this.emojis.slice(0, config.pairs);
        const cardValues = [...selectedEmojis, ...selectedEmojis];
        
        // Embaralhar cartas
        for (let i = cardValues.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [cardValues[i], cardValues[j]] = [cardValues[j], cardValues[i]];
        }
        
        this.cards = cardValues.map((value, index) => ({
            id: index,
            value: value,
            isFlipped: false,
            isMatched: false
        }));
    }
    
    renderBoard() {
        this.gameBoard.innerHTML = '';
        
        this.cards.forEach(card => {
            const cardElement = document.createElement('div');
            cardElement.className = 'card';
            cardElement.dataset.id = card.id;
            
            cardElement.innerHTML = `
                <div class="card-face card-front"></div>
                <div class="card-face card-back">${card.value}</div>
            `;
            
            cardElement.addEventListener('click', () => this.flipCard(card.id));
            this.gameBoard.appendChild(cardElement);
        });
    }
    
    flipCard(cardId) {
        if (this.isProcessing) return;
        
        const card = this.cards.find(c => c.id === cardId);
        if (!card || card.isFlipped || card.isMatched) return;
        
        card.isFlipped = true;
        this.flippedCards.push(card);
        
        const cardElement = document.querySelector(`[data-id="${cardId}"]`);
        cardElement.classList.add('flipped');
        
        if (this.flippedCards.length === 2) {
            this.moves++;
            this.movesElement.textContent = this.moves;
            this.checkMatch();
        }
    }
    
    checkMatch() {
        this.isProcessing = true;
        const [card1, card2] = this.flippedCards;
        
        if (card1.value === card2.value) {
            setTimeout(() => {
                card1.isMatched = true;
                card2.isMatched = true;
                
                document.querySelector(`[data-id="${card1.id}"]`).classList.add('matched');
                document.querySelector(`[data-id="${card2.id}"]`).classList.add('matched');
                
                this.matchedPairs++;
                this.flippedCards = [];
                this.isProcessing = false;
                
                if (this.matchedPairs === this.difficulties[this.currentDifficulty].pairs) {
                    this.gameWon();
                }
            }, 600);
        } else {
            setTimeout(() => {
                card1.isFlipped = false;
                card2.isFlipped = false;
                
                document.querySelector(`[data-id="${card1.id}"]`).classList.remove('flipped');
                document.querySelector(`[data-id="${card2.id}"]`).classList.remove('flipped');
                
                this.flippedCards = [];
                this.isProcessing = false;
            }, 1000);
        }
    }
    
    startTimer() {
        this.timer = setInterval(() => {
            this.seconds++;
            const minutes = Math.floor(this.seconds / 60);
            const secs = this.seconds % 60;
            this.timerElement.textContent = 
                `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
        }, 1000);
    }
    
    gameWon() {
        clearInterval(this.timer);
        
        setTimeout(() => {
            this.finalMovesElement.textContent = this.moves;
            this.finalTimeElement.textContent = this.timerElement.textContent;
            this.winModal.classList.add('show');
        }, 500);
    }
}

// Iniciar o jogo quando a página carregar
document.addEventListener('DOMContentLoaded', () => {
    new MemoryGame();
});
