(function(){
"use strict";
/* ==================================================
   1. CONSTANTS
   ================================================== */
var WIN_LINES = [
  [0,1,2],[3,4,5],[6,7,8],
  [0,3,6],[1,4,7],[2,5,8],
  [0,4,8],[2,4,6]
];
var HUMAN = 'X', AI_SYM = 'O';
var STORAGE_KEY = 'og_tictactoe_save_v1';
var CELL = 1.15;
var defaultCustomTheme = {board:'#0e1116', line:'#00f0ff', x:'#00f0ff', o:'#ff2fd0', accent:'#00f0ff', accent2:'#ff2fd0', bg:'#050609'};

function getThemeHex(name){
  if(!name) return THEME_HEX.light;
  if(name === 'custom') return (SAVE && SAVE.settings && SAVE.settings.customTheme) ? SAVE.settings.customTheme : defaultCustomTheme;
  return THEME_HEX[name] || THEME_HEX.light;
}

var THEME_HEX = {
  light:  {board:'#ffffff', line:'#000000', x:'#000000', o:'#000000', accent:'#000000', accent2:'#2d3748', bg:'#f8fafc'},
  dark:   {board:'#000000', line:'#ffffff', x:'#ffffff', o:'#ffffff', accent:'#ffffff', accent2:'#e5e5e5', bg:'#000000'},
  cyber:  {board:'#083244', line:'#00f0ff', x:'#00f0ff', o:'#00f0ff', accent:'#00f0ff', accent2:'#00f0ff', bg:'#0084a5'},
  get custom(){ return (SAVE && SAVE.settings && SAVE.settings.customTheme) ? SAVE.settings.customTheme : defaultCustomTheme; }
};

/* ==================================================
   2. CONFIG / STATE
   ================================================== */
var SAVE = null;
var game = {
  mode:'local', difficulty:'medium',
  board:new Array(9).fill(null),
  current:'X', gameOver:false, winner:null, winLine:null,
  history:[], // {index, player}
  inProgress:false, playerNames:{X:'Player X', O:'Player O'}
};
var pendingConfirm = null;

/* ==================================================
   3. SAVE SYSTEM
   ================================================== */
function defaultSave(){
  return {
    settings:{ theme:'light', sound:true, voice:false, vibration:true, reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches },
    stats:{
      local:{ xWins:0, oWins:0, draws:0 },
      easy:{ wins:0, losses:0, draws:0 },
      medium:{ wins:0, losses:0, draws:0 },
      hard:{ wins:0, losses:0, draws:0 },
      impossible:{ wins:0, losses:0, draws:0 }
    },
    session:{ x:0, o:0, draw:0 },
    snapshot:null
  };
}
function loadSave(){
  try{
    var raw = localStorage.getItem(STORAGE_KEY);
    if(!raw) return defaultSave();
    var parsed = JSON.parse(raw);
    var def = defaultSave();
    var loadedStats = Object.assign(def.stats, parsed.stats||{});
    if(!loadedStats.hard) loadedStats.hard = { wins:0, losses:0, draws:0 };
    return Object.assign(def, parsed, {
      settings:Object.assign(def.settings, parsed.settings||{}),
      stats:loadedStats,
      session:Object.assign(def.session, parsed.session||{})
    });
  }catch(e){ return defaultSave(); }
}
function persist(){
  try{ localStorage.setItem(STORAGE_KEY, JSON.stringify(SAVE)); }catch(e){}
}
function saveSnapshot(){
  SAVE.snapshot = game.inProgress && !game.gameOver ? {
    mode:game.mode, difficulty:game.difficulty, board:game.board.slice(),
    current:game.current, history:game.history.slice(), playerNames:game.playerNames,
    human: HUMAN, aiSym: AI_SYM
  } : null;
  persist();
}

/* ==================================================
   4. THEME MANAGER
   ================================================== */
function getColorLuminance(hex){
  if(!hex) return 0;
  var c = hex.replace('#', '');
  if(c.length === 3) c = c[0]+c[0]+c[1]+c[1]+c[2]+c[2];
  if(c.length < 6) return 0;
  var r = parseInt(c.substr(0,2),16)||0;
  var g = parseInt(c.substr(2,2),16)||0;
  var b = parseInt(c.substr(4,2),16)||0;
  return (r*299 + g*587 + b*114) / 1000;
}

var THEME_ORDER = ['light','dark','cyber'];
function applyTheme(name, skipPersist){
  document.body.className = 'theme-' + name;
  SAVE.settings.theme = name;
  if(name === 'custom'){
    var ct = THEME_HEX.custom;
    var boardLum = getColorLuminance(ct.board);
    var bgLum = getColorLuminance(ct.bg);
    var isLight = (boardLum > 135 || bgLum > 160);

    document.body.style.setProperty('--bg', ct.bg);
    document.body.style.setProperty('--bg2', ct.bg);
    document.body.style.setProperty('--board', ct.board);
    document.body.style.setProperty('--line', ct.line);
    document.body.style.setProperty('--accent', ct.x);
    document.body.style.setProperty('--accent2', ct.o);
    document.body.style.setProperty('--x-color', ct.x);
    document.body.style.setProperty('--o-color', ct.o);

    var lineLum = getColorLuminance(ct.line);

    if(isLight){
      document.body.style.setProperty('--text', '#090d16');
      document.body.style.setProperty('--text-dim', '#475569');
      document.body.style.setProperty('--surface', 'rgba(0, 0, 0, 0.07)');
      document.body.style.setProperty('--panel-bg', (ct.board && ct.board.length === 7) ? ct.board + 'f5' : 'rgba(255, 255, 255, 0.96)');
      document.body.style.setProperty('--border', lineLum > 210 ? 'rgba(0, 0, 0, 0.25)' : ct.line);
    } else {
      document.body.style.setProperty('--text', '#ffffff');
      document.body.style.setProperty('--text-dim', '#94a3b8');
      document.body.style.setProperty('--surface', 'rgba(255, 255, 255, 0.08)');
      document.body.style.setProperty('--panel-bg', (ct.board && ct.board.length === 7) ? ct.board + 'f5' : 'rgba(15, 23, 42, 0.94)');
      document.body.style.setProperty('--border', lineLum < 45 ? 'rgba(255, 255, 255, 0.22)' : ct.line);
    }
  } else {
    document.body.removeAttribute('style');
  }
  if(!skipPersist) persist();
  updateThemeSwatchActive();
  var cRow = document.getElementById('custom-theme-edit-row');
  if(cRow) cRow.classList.toggle('hidden', name !== 'custom');
  if(sceneReady) refreshSceneTheme();
}

function buildThemeGrid(){

  var btnOpenCustom = document.getElementById('btn-open-custom-modal');
  if(btnOpenCustom) btnOpenCustom.addEventListener('click', function(){ applyTheme('custom'); openModal('custom-theme-modal'); });

  var btnCloseCustom = document.getElementById('btn-close-custom-modal');
  if(btnCloseCustom) btnCloseCustom.addEventListener('click', function(){ closeModal('custom-theme-modal'); });

  var btnSaveCustom = document.getElementById('btn-save-custom-modal');
  if(btnSaveCustom) btnSaveCustom.addEventListener('click', function(){ closeModal('custom-theme-modal'); });


  var pickers = ['board', 'line', 'x', 'o', 'bg'];
  pickers.forEach(function(k){
    var p = document.getElementById('picker-' + k);
    if(p){
      p.value = THEME_HEX.custom[k] || '#000000';
      p.addEventListener('input', function(e){
        SAVE.settings.customTheme = SAVE.settings.customTheme || Object.assign({}, defaultCustomTheme);
        SAVE.settings.customTheme[k] = e.target.value;
        if(k === 'x') SAVE.settings.customTheme.accent = e.target.value;
        if(k === 'o') SAVE.settings.customTheme.accent2 = e.target.value;
        persist();
        if(SAVE.settings.theme === 'custom') applyTheme('custom');
      });
    }
  });
  var grid = document.getElementById('theme-grid');
  grid.innerHTML='';
  THEME_ORDER.forEach(function(t){
    var hx = getThemeHex(t);
    var el = document.createElement('div');
    el.className = 'theme-swatch';
    el.dataset.theme = t;
    if(t === 'cyber'){
      el.style.background = 'linear-gradient(135deg, #007791 0%, #00a8cc 100%)';
      el.style.color = '#ffffff';
    } else {
      el.style.background = 'linear-gradient(135deg, ' + hx.bg + ', ' + hx.board + ')';
      el.style.color = (t === 'light') ? '#0f172a' : '#ffffff';
    }
    el.innerHTML = '<span>' + t + '</span>';
    el.addEventListener('click', function(){ applyTheme(t); if(t === 'custom') openModal('custom-theme-modal'); });
    grid.appendChild(el);
  });
  updateThemeSwatchActive();
}
function updateThemeSwatchActive(){
  var swatches = document.querySelectorAll('.theme-swatch');
  swatches.forEach(function(s){ s.classList.toggle('active', s.dataset.theme === SAVE.settings.theme); });
}

/* ==================================================
   5. AUDIO MANAGER
   ================================================== */
var AudioMgr = (function(){
  var ctx = null;
  function ensure(){
    if(!ctx){
      try{ ctx = new (window.AudioContext || window.webkitAudioContext)(); }catch(e){ ctx = null; }
    }
    if(ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, dur, type, gainAmt, delay){
    if(!SAVE.settings.sound) return;
    var c = ensure();
    if(!c) return;
    var t0 = c.currentTime + (delay||0);
    var osc = c.createOscillator();
    var gain = c.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(gainAmt||0.14, t0+0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0+dur);
    osc.connect(gain); gain.connect(c.destination);
    osc.start(t0); osc.stop(t0+dur+0.02);
  }
  return {
    unlock:ensure,
    click:function(){ tone(520,0.08,'triangle',0.1); },
    place:function(sym){ tone(sym==='X'?420:340, 0.16, 'sine', 0.16); },
    undo:function(){ tone(260,0.12,'square',0.08); },
    win:function(){ tone(523.25,0.15,'triangle',0.18,0); tone(659.25,0.15,'triangle',0.18,0.12); tone(783.99,0.28,'triangle',0.2,0.24); },
    lose:function(){ tone(300,0.22,'sawtooth',0.12,0); tone(220,0.3,'sawtooth',0.12,0.15); },
    draw:function(){ tone(392,0.18,'sine',0.14,0); tone(392,0.18,'sine',0.14,0.18); },
    hover:function(){ tone(880,0.04,'sine',0.03); }
  };
})();

/* ==================================================
   6. SPEECH MANAGER
   ================================================== */
var SpeechMgr = {
  speak:function(text){
    if(!SAVE.settings.voice || !('speechSynthesis' in window)) return;
    try{
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.rate = 1.05; u.pitch = 1.0; u.volume = 0.9;
      window.speechSynthesis.speak(u);
    }catch(e){}
  }
};

/* ==================================================
   7. STATISTICS MANAGER
   ================================================== */
var StatsMgr = {
  record:function(mode, difficulty, result){ // result: 'x'|'o'|'draw' relative to symbols
    if(mode === 'local'){
      if(result==='X') SAVE.stats.local.xWins++;
      else if(result==='O') SAVE.stats.local.oWins++;
      else SAVE.stats.local.draws++;
    } else {
      if(!SAVE.stats[difficulty]){
        SAVE.stats[difficulty] = { wins:0, losses:0, draws:0 };
      }
      var bucket = SAVE.stats[difficulty];
      if(result==='draw') bucket.draws++;
      else if(result===HUMAN) bucket.wins++;
      else bucket.losses++;
    }
    if(result==='X') SAVE.session.x++;
    else if(result==='O') SAVE.session.o++;
    else SAVE.session.draw++;
    persist();
  },
  render:function(){
    var p = document.getElementById('stats-panel');
    var s = SAVE.stats;
    function row(label, wins, losses, draws){
      var total = wins+losses+draws;
      var pct = total? Math.round(wins/total*100) : 0;
      return '<div style="padding:10px 0; border-bottom:1px solid var(--border);">' +
        '<div style="display:flex; justify-content:space-between; font-weight:700; font-size:13px; margin-bottom:6px;"><span>'+label+'</span><span style="color:var(--text-dim); font-weight:500;">'+pct+'% win rate</span></div>' +
        '<div style="display:flex; gap:16px; font-size:12px; color:var(--text-dim);"><span>W '+wins+'</span><span>L '+losses+'</span><span>D '+draws+'</span></div></div>';
    }
    var html = '';
    html += row('Local - X wins', s.local.xWins, s.local.oWins, s.local.draws);
    html += row('Local - O wins', s.local.oWins, s.local.xWins, s.local.draws);
    html += row('Vs Easy', s.easy.wins, s.easy.losses, s.easy.draws);
    html += row('Vs Medium', s.medium.wins, s.medium.losses, s.medium.draws);
    if(s.hard) html += row('Vs Hard', s.hard.wins, s.hard.losses, s.hard.draws);
    html += row('Vs Impossible', s.impossible.wins, s.impossible.losses, s.impossible.draws);
    p.innerHTML = html;
  }
};

/* ==================================================
   GAME RULES / WIN DETECTION
   ================================================== */
function checkWinner(board){
  for(var i=0;i<WIN_LINES.length;i++){
    var l = WIN_LINES[i];
    var a=board[l[0]], b=board[l[1]], c=board[l[2]];
    if(a && a===b && a===c) return { player:a, line:l };
  }
  return null;
}
function isFull(board){ return board.every(function(v){return v;}); }

/* ==================================================
   AI ENGINE (Easy / Medium / Impossible)
   ================================================== */
function emptyIndices(board){
  var arr=[]; for(var i=0;i<9;i++) if(!board[i]) arr.push(i); return arr;
}
function minimax(board, depth, isMax, alpha, beta){
  var res = checkWinner(board);
  if(res) return res.player === AI_SYM ? (10-depth) : (depth-10);
  if(isFull(board)) return 0;
  if(isMax){
    var best=-Infinity;
    var idxs = emptyIndices(board);
    for(var i=0;i<idxs.length;i++){
      var idx=idxs[i];
      board[idx]=AI_SYM;
      best = Math.max(best, minimax(board, depth+1, false, alpha, beta));
      board[idx]=null;
      alpha = Math.max(alpha, best);
      if(beta<=alpha) break;
    }
    return best;
  } else {
    var best2=Infinity;
    var idxs2 = emptyIndices(board);
    for(var j=0;j<idxs2.length;j++){
      var idx2=idxs2[j];
      board[idx2]=HUMAN;
      best2 = Math.min(best2, minimax(board, depth+1, true, alpha, beta));
      board[idx2]=null;
      beta = Math.min(beta, best2);
      if(beta<=alpha) break;
    }
    return best2;
  }
}
function bestMove(board){
  var bestScore=-Infinity, moves=[];
  var idxs = emptyIndices(board);
  for(var i=0;i<idxs.length;i++){
    var idx=idxs[i];
    board[idx]=AI_SYM;
    var score = minimax(board, 0, false, -Infinity, Infinity);
    board[idx]=null;
    if(score>bestScore){ bestScore=score; moves=[idx]; }
    else if(score===bestScore){ moves.push(idx); }
  }
  return moves[Math.floor(Math.random()*moves.length)];
}
function findWinningMove(board, sym){
  for(var i=0; i<WIN_LINES.length; i++){
    var l = WIN_LINES[i];
    var count = 0, emptyIdx = -1;
    for(var j=0; j<3; j++){
      if(board[l[j]] === sym) count++;
      else if(!board[l[j]]) emptyIdx = l[j];
    }
    if(count === 2 && emptyIdx !== -1) return emptyIdx;
  }
  return -1;
}

function getAIMove(board, diff){
  var empties = emptyIndices(board);
  if(empties.length===0) return -1;

  if(diff==='easy'){
    if(Math.random() < 0.20){
      var winMvE = findWinningMove(board, AI_SYM);
      if(winMvE !== -1) return winMvE;
    }
    return empties[Math.floor(Math.random()*empties.length)];
  }

  if(diff==='medium'){
    // 1. Take instant win if available (100%)
    var winMvM = findWinningMove(board, AI_SYM);
    if(winMvM !== -1) return winMvM;

    // 2. Block human opponent 65% of the time
    var blockMvM = findWinningMove(board, HUMAN);
    if(blockMvM !== -1 && Math.random() < 0.65) return blockMvM;

    // 3. 50% chance to claim center or random corner
    if(Math.random() < 0.50){
      if(!board[4]) return 4;
      var corners = [0,2,6,8].filter(function(idx){ return !board[idx]; });
      if(corners.length > 0) return corners[Math.floor(Math.random()*corners.length)];
    }

    // 4. Otherwise casual random move
    return empties[Math.floor(Math.random()*empties.length)];
  }

  if(diff==='hard'){
    // 1. Instant win if available (96% execution)
    if(Math.random() < 0.96){
      var winMvH = findWinningMove(board, AI_SYM);
      if(winMvH !== -1) return winMvH;
    }

    // 2. Block human player (88% block rate - leaves ~10% win window for human across 10 games)
    if(Math.random() < 0.88){
      var blockMvH = findWinningMove(board, HUMAN);
      if(blockMvH !== -1) return blockMvH;
    }

    // 3. Claim center (85%) or strategic corner
    if(Math.random() < 0.85){
      if(!board[4]) return 4;
      var corners = [0,2,6,8].filter(function(idx){ return !board[idx]; });
      if(corners.length > 0) return corners[Math.floor(Math.random()*corners.length)];
    }

    // 4. 80% optimal minimax move, 20% positional move
    if(Math.random() < 0.80){
      var bestSH = -Infinity, bestMovesH = [];
      for(var k=0; k<empties.length; k++){
        var idxK = empties[k];
        board[idxK] = AI_SYM;
        var scoreK = minimax(board, 0, false, -Infinity, Infinity);
        board[idxK] = null;
        if(scoreK > bestSH){ bestSH = scoreK; bestMovesH = [idxK]; }
        else if(scoreK === bestSH){ bestMovesH.push(idxK); }
      }
      if(bestMovesH.length > 0) return bestMovesH[Math.floor(Math.random()*bestMovesH.length)];
    }
    return empties[Math.floor(Math.random()*empties.length)];
  }

  // IMPOSSIBLE: 100% Perfect Unbeatable Minimax Algorithm
  return bestMove(board);
}

/* ==================================================
   8-11. THREE.JS SCENE / CAMERA / RENDERER / LIGHTS
   ================================================== */
var scene, camera, renderer, canvas, container;
var boardGroup, cellMeshes=[], pieceMeshes=new Array(9).fill(null), hoverMesh;
var ambientLight, keyLight, accentLight;
var ambientParticles, hoverGhostGroup, winBeamMesh, victoryCrownMesh, victoryShockwaveMesh;
var sceneReady = false;
var raycaster, pointerNDC = new (window.THREE?THREE.Vector2:Object)();
var clock;
var tweens = [];
var particleSystems = [];
var shatteredPieces = [];
var laserScanMesh = null;
var activeRockets = [];
var arcadeStampMesh = null;
/* drag-to-rotate state */
var isDragging = false, dragLastX = 0, dragLastY = 0, dragDeltaTotal = 0;
var boardRotY = 0, boardRotX = 0, boardVelY = 0, boardVelX = 0;
/* zoom state */
var zoomCurr
})();