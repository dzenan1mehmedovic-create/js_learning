// ELEMENTI
const playerSquares = document.querySelectorAll('#playerBoard .gameboard__square');
const playerBoard = document.querySelector('#playerBoard .gameboard');
const computerBoard = document.querySelector('#cp_gameboard');

const p1SessionScoreEl = document.getElementById('p1_session_score');
const cpSessionScoreEl = document.getElementById('cp_session_score');
const p1AllTimeScoreEl = document.getElementById('p1_all_time_score');
const cpAllTimeScoreEl = document.getElementById('cp_all_time_score');

const p1Msg = document.getElementById('p1msg');
const cpMsg = document.getElementById('cpmsg');
const resultMsg = document.getElementById('resultMsg');
const countdownEl = document.getElementById('countdown');
const playAgainBtn = document.getElementById('playerAgain');

const cpRock = document.getElementById('cp_rock');
const cpPaper = document.getElementById('cp_paper');
const cpScissors = document.getElementById('cp_scissors');

const choices = ['rock', 'paper', 'scissors'];
const WIN_SCORE = 5;

// audio (bez fajlova)
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playTone(freq, duration = 0.1, type = 'sine', volume = 0.2) {
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.value = volume;

  osc.connect(gain);
  gain.connect(audioCtx.destination);

  osc.start();
  osc.stop(audioCtx.currentTime + duration);
}

const soundClick = () => playTone(600, 0.07, 'square', 0.15);
const soundTick  = () => playTone(800, 0.08, 'sine', 0.12);
const soundWin   = () => playTone(1000, 0.2, 'triangle', 0.25);
const soundLose  = () => playTone(200, 0.25, 'sawtooth', 0.2);

// STATE
let playerSession = 0;
let computerSession = 0;

let playerAllTime = Number(localStorage.getItem('p1AllTime')) || 0;
let computerAllTime = Number(localStorage.getItem('cpAllTime')) || 0;

let isCountingDown = false;


p1AllTimeScoreEl.textContent = playerAllTime;
cpAllTimeScoreEl.textContent = computerAllTime;
// game logic

function getComputerChoice() {
  return choices[Math.floor(Math.random() * choices.length)];
}

function getResult(player, computer) {
  if (player === computer) return 'draw';

  if (
    (player === 'rock' && computer === 'scissors') ||
    (player === 'paper' && computer === 'rock') ||
    (player === 'scissors' && computer === 'paper')
  ) {
    return 'player';
  }
  return 'computer';
}
// UI HELPERS

function clearComputerHighlight() {
  cpRock.classList.remove('active');
  cpPaper.classList.remove('active');
  cpScissors.classList.remove('active');
}

function highlightComputerChoice(choice) {
  clearComputerHighlight();
  if (choice === 'rock') cpRock.classList.add('active');
  if (choice === 'paper') cpPaper.classList.add('active');
  if (choice === 'scissors') cpScissors.classList.add('active');
}

function clearResultStyles() {
  playerBoard.classList.remove('win', 'lose');
  computerBoard.classList.remove('win', 'lose');
  resultMsg.className = '';
}

// game over
function checkGameOver() {
  if (playerSession === WIN_SCORE || computerSession === WIN_SCORE) {
    isCountingDown = true;
    playerBoard.classList.add('blocked');

    if (playerSession === WIN_SCORE) {
      resultMsg.textContent = '🏆 GAME OVER – YOU WIN!';
      resultMsg.className = 'win';
    } else {
      resultMsg.textContent = '💀 GAME OVER – COMPUTER WINS!';
      resultMsg.className = 'lose';
    }

    p1Msg.textContent = 'Game Over';
    cpMsg.textContent = 'Game Over';

    return true;
  }
  return false;
}

// countdown
function runCountdown(callback) {
  let count = 3;
  countdownEl.textContent = count;
  soundTick();

  const interval = setInterval(() => {
    count--;

    if (count === 0) {
      clearInterval(interval);
      countdownEl.textContent = '';
      callback();
    } else {
      countdownEl.textContent = count;
      soundTick();
    }
  }, 700);
}

// fake shufle
function fakeComputerShuffle() {
  const squares = [cpRock, cpPaper, cpScissors];
  let index = 0;

  const shuffle = setInterval(() => {
    clearComputerHighlight();
    squares[index].classList.add('active');
    index = (index + 1) % squares.length;
  }, 150);

  return shuffle;
}

// player move
function handlePlayerMove(playerChoice) {
  if (isCountingDown) return;

  isCountingDown = true;
  playerBoard.classList.add('blocked');
  soundClick();

  const playerSquare = document.getElementById(playerChoice);
  playerSquare.classList.add('player-active');
  setTimeout(() => playerSquare.classList.remove('player-active'), 400);

  p1Msg.textContent = `Player One Chooses... (${playerChoice})`;
  cpMsg.textContent = 'Computer Chooses...';
  resultMsg.textContent = '';
  clearResultStyles();

  const shuffleInterval = fakeComputerShuffle();

  runCountdown(() => {
    clearInterval(shuffleInterval);

    const computerChoice = getComputerChoice();
    const result = getResult(playerChoice, computerChoice);

    highlightComputerChoice(computerChoice);
    cpMsg.textContent = `Computer Chooses... (${computerChoice})`;

    if (result === 'player') {
      soundWin();
      playerSession++;
      playerAllTime++;
      playerBoard.classList.add('win');
      computerBoard.classList.add('lose');
      resultMsg.textContent = 'You win! 🎉';
      resultMsg.classList.add('win');
    }

    if (result === 'computer') {
      soundLose();
      computerSession++;
      computerAllTime++;
      playerBoard.classList.add('lose');
      computerBoard.classList.add('win');
      resultMsg.textContent = 'Computer wins 😢';
      resultMsg.classList.add('lose');
    }

    if (result === 'draw') {
      resultMsg.textContent = "It's a draw!";
      resultMsg.classList.add('draw');
    }

    p1SessionScoreEl.textContent = playerSession;
    cpSessionScoreEl.textContent = computerSession;
    p1AllTimeScoreEl.textContent = playerAllTime;
    cpAllTimeScoreEl.textContent = computerAllTime;

    localStorage.setItem('p1AllTime', playerAllTime);
    localStorage.setItem('cpAllTime', computerAllTime);

    playAgainBtn.classList.remove('hidden');

    if (checkGameOver()) return;

    isCountingDown = false;
    playerBoard.classList.remove('blocked');
  });
}


playerSquares.forEach(square =>
  square.addEventListener('click', () => handlePlayerMove(square.id))
);

document.addEventListener('keydown', e => {
  if (isCountingDown) return;
  const key = e.key.toLowerCase();
  if (key === 'r') handlePlayerMove('rock');
  if (key === 'p') handlePlayerMove('paper');
  if (key === 's') handlePlayerMove('scissors');
});

playAgainBtn.addEventListener('click', e => {
  e.preventDefault();

  isCountingDown = false;
  playerBoard.classList.remove('blocked');

  playerSession = 0;
  computerSession = 0;

  p1SessionScoreEl.textContent = '0';
  cpSessionScoreEl.textContent = '0';

  p1Msg.textContent = 'Player One Chooses...';
  cpMsg.textContent = 'Computer Chooses...';
  resultMsg.textContent = '';
  countdownEl.textContent = '';

  clearComputerHighlight();
  clearResultStyles();

  playAgainBtn.classList.add('hidden');
});