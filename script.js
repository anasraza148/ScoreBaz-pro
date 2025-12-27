// ==========================================
// PART 1: GLOBALS, SWIPE & SETUP
// ==========================================

// Global variable to stop auto-save
let isMatchOver = false; 


// 2. Heavy Animation Optimizer (Low-End Devices)
const isLowEndDevice = navigator.hardwareConcurrency <= 4; 
if (isLowEndDevice) {
    document.documentElement.style.setProperty('--glass-bg', 'rgba(20, 20, 30, 0.9)');
    document.body.classList.add('performance-mode'); 
}

// ========================================== // 0. ADVANCED COMMENTARY SYSTEM (Global Data) // ========================================== 
let isCommentaryOn = true; let voicesList = []; // --- SAFETY FIX: Check agar Browser Support karta hai --- 
if ('speechSynthesis' in window) { // Sirf tab run karega jab support ho
 window.speechSynthesis.onvoiceschanged = () => { voicesList = window.speechSynthesis.getVoices(); }; } else { console.log("Speech Synthesis not supported on this browser."); } // --- DIALOGUE BANK (Mazedaar Dialogues) ---
  const commDialogues = { FOUR: [ { text: "What a shot! Chaarrr runs!", pitch: 1, rate: 1 }, { text: "Oye hoye! Goli ki tarah gayi ball, seedha boundary paar!", pitch: 1.4, rate: 1.1 }, { text: "Beautiful timing! Fielder bas dekhta reh gaya.", pitch: 0.9, rate: 1 }, { text: "Chakka te nahi lagya, par choka zaroor hai!", pitch: 1.2, rate: 1.1 }, { text: "Sanaata torrr diya is shot ne! 4 Runs!", pitch: 0.8, rate: 1 }, { text: "Wah wah! Kya class hai yaar, maza aa gaya!", pitch: 1.3, rate: 1.1 } ], SIX: [ { text: "HUGE! It's a Sixerrrr!", pitch: 0.8, rate: 0.9 }, { text: "O teri khair! Ball gum ho gayi oye!", pitch: 1.5, rate: 1.2 }, { text: "Stadium ke bahar! Isay kehte hain taaqat!", pitch: 1, rate: 1 }, { text: "Aasmaan ko chu kar gayi ball! 6 Runs!", pitch: 1.2, rate: 1 }, { text: "Boom! Afridi yaad aa gaya aaj to!", pitch: 1, rate: 1.1 }, { text: "Oye ball wapis mangwa lo bhai, ye to gayi!", pitch: 1.4, rate: 1.1 } ], OUT: [ { text: "OUT! Caught him!", pitch: 0.8, rate: 1 }, { text: "Oho! Khel khatam, paisa hazam! Chalo wapis.", pitch: 1.4, rate: 1.1 }, { text: "Clean Bowled! Danda ukhad gaya bhai!", pitch: 1, rate: 1 }, { text: "Haye raba! Ye kya kar diya? Out ho gaya!", pitch: 1.5, rate: 1.1 }, { text: "Ghalat shot aur ghalat anjaam. Wicket down.", pitch: 0.9, rate: 1 }, { text: "Tata! Bye Bye! Khatam! Good night.", pitch: 1.2, rate: 1.1 } ], DUCK: [ { text: "Duck! Anda lekar wapis aa gaye!", pitch: 1.5, rate: 1.1 }, { text: "Oh no! Zero pe out? Koi sharam hoti hai!", pitch: 1, rate: 1 }, { text: "Aaye aur gaye! Golden Duck!", pitch: 0.8, rate: 1 } ], NORMAL: [ { text: "Single liya, acha faisla.", pitch: 1, rate: 1 }, { text: "Dot ball. Pressure barh raha hai.", pitch: 0.9, rate: 1 }, { text: "Double running! Shabash!", pitch: 1.1, rate: 1.1 }, { text: "Wide ball! Extra run muft ka.", pitch: 1.2, rate: 1 } ] };


function saveMatchDataLocally() {
    const backup = {
        squadA: playersA,
        squadB: playersB,
        teams: { tA: document.getElementById('teamA').value, tB: document.getElementById('teamB').value },
        settings: matchSettings,
        liveScore: inningsData,
        history: matchData,
        historyStack: historyStack,
        state: {
            isSecondInnings: isSecondInnings,
            target: targetRuns,
            currentStep: currentTeamStep
        }
    };
    localStorage.setItem('cricBazBackup', JSON.stringify(backup));
}

// 4. Restore Data
function loadSavedMatch() {
    const data = localStorage.getItem('cricBazBackup');
    if(data) {
        if(confirm("Previous match found! Do you want to Resume?")) {
            const backup = JSON.parse(data);
            playersA = backup.squadA;
            playersB = backup.squadB;
            matchSettings = backup.settings;
            inningsData = backup.liveScore;
            matchData = backup.history; 
            historyStack = backup.historyStack;
            isSecondInnings = backup.state.isSecondInnings;
            targetRuns = backup.state.target;
            currentTeamStep = backup.state.currentStep;

            if(backup.teams) {
                document.getElementById('teamA').value = backup.teams.tA;
                document.getElementById('teamB').value = backup.teams.tB;
            }
            
            document.querySelector('.app-wrapper').style.display = 'none';
            document.getElementById('teamSelectionPage').classList.add('hidden-section'); 
            document.getElementById('mainScoreboardPage').classList.remove('hidden-section');
            initScoreboard();
        } else {
            localStorage.removeItem('cricBazBackup');
        }
    }
}

window.onload = function() {
    
    // 1. SPLASH SCREEN REMOVAL & HOME SCREEN SHOW
    setTimeout(() => {
        const splash = document.getElementById('ignitionSplash'); // Naya ID check karein
        const app = document.querySelector('.app-wrapper'); // Home Screen

        if(splash) {
            splash.classList.add('fade-out'); // Animation shuru
            
            // 0.8s baad Splash hatao aur Home dikhao
            setTimeout(() => {
                splash.style.display = 'none'; // Splash band
                if(app) {
                    app.style.display = 'block'; // HOME SCREEN SHOW (Ab dikhega)
                    // Animation (Optional: Fade In effect)
                    app.style.animation = 'fadeIn 0.5s ease-in-out';
                }
                
                // Swipe Button ke dimensions ab calculate karo (jab wo visible ho)
                if(typeof initDimensions === 'function') initDimensions();

            }, 800); 
        }
    }, 3500); // 3.5 Seconds ka Splash Time


    // 2. AUDIO PERMISSION FIX
    document.body.addEventListener('click', function() {
        if ('speechSynthesis' in window && window.speechSynthesis) {
            if (window.speechSynthesis.paused) window.speechSynthesis.resume();
        }
    }, { once: true });

    // 3. SAVED MATCH LOAD
    setTimeout(loadSavedMatch, 1000); 
};
// DOM ELEMENTS
const track = document.getElementById('swipeTrack');
const handle = document.getElementById('swipeHandle');
const textBg = document.querySelector('.swipe-text-bg');

// VARIABLES (Jo abhi add kiye)
let isDragging = false;
let startX, trackWidth, handleWidth, maxDrag;
// --- GAME DATA VARIABLES (Yeh delete ho gaye thay, wapis add karein) ---

// Match Data
let currentTeamStep = 'A';
let playersA = [];
let playersB = [];
let activeCallerTeam = 'B';
let currentBowler = "";

// Global Arrays for Dropdowns
let battingTeamArr = [];
let bowlingTeamArr = [];

// Game Flags
let isSecondInnings = false;
let targetRuns = 0;
let pendingExtraType = "";

// Settings Object
var matchSettings = {
    ground: "",
    overs: 0,
    pitch: "",
    ball: ""
};

// LIVE SCORE DATA
let inningsData = {
    totalRuns: 0, totalWickets: 0, legalBalls: 0, completedOvers: 0,
    striker: { name: "", runs: 0, balls: 0, fours: 0, sixes: 0 },
    nonStriker: { name: "", runs: 0, balls: 0, fours: 0, sixes: 0 },
    bowler: { name: "", runsGiven: 0, ballsBowled: 0, wickets: 0, maidens: 0 },
    thisOver: []
};

// Global Data Store
let matchData = {
    inn1: { 
        batting: [], bowling: [], extras: {w:0, nb:0, total:0}, fow: [], partnerships: [],
        oversHistory: [], commentary: [] 
    },
    inn2: { 
        batting: [], bowling: [], extras: {w:0, nb:0, total:0}, fow: [], partnerships: [],
        oversHistory: [], commentary: [] 
    }
};

// PARTNERSHIP TRACKER
let currentPartnership = {
    p1Name: "", p1Runs: 0, p1Balls: 0,
    p2Name: "", p2Runs: 0, p2Balls: 0,
    extras: 0, totalRuns: 0, totalBalls: 0
};

// HISTORY STACK (Undo)
let historyStack = [];


// --- SWIPE BUTTON LOGIC ---
function initDimensions() {
    if(track && handle) {
        trackWidth = track.offsetWidth;
        handleWidth = handle.offsetWidth;
        maxDrag = trackWidth - handleWidth - 10;
    }
}
window.addEventListener('resize', initDimensions);
setTimeout(initDimensions, 500);

if(handle) {
    handle.addEventListener('mousedown', start);
    handle.addEventListener('touchstart', start);
}
document.addEventListener('mousemove', move);
document.addEventListener('touchmove', move);
document.addEventListener('mouseup', end);
document.addEventListener('touchend', end);

function start(e) {
    isDragging = true;
    startX = (e.type === 'touchstart') ? e.touches[0].clientX : e.clientX;
    handle.style.transition = 'none';
}
function move(e) {
    if (!isDragging) return;
    const currentX = (e.type === 'touchmove') ? e.touches[0].clientX : e.clientX;
    let delta = currentX - startX;
    if (delta < 0) delta = 0;
    if (delta > maxDrag) delta = maxDrag;
    handle.style.transform = `translateX(${delta}px)`;
    if(textBg) textBg.style.opacity = 1 - (delta / maxDrag);
}
function end(e) {
    if (!isDragging) return;
    isDragging = false;
    const style = window.getComputedStyle(handle);
    const matrix = new WebKitCSSMatrix(style.transform);
    const currentPos = matrix.m41;
    if (currentPos > maxDrag * 0.85) unlock();
    else {
        handle.style.transition = 'transform 0.3s ease';
        handle.style.transform = `translateX(0px)`;
        if(textBg) textBg.style.opacity = 1;
    }
}
function unlock() {
    handle.style.transition = 'transform 0.2s ease';
    handle.style.transform = `translateX(${maxDrag}px)`;
    track.classList.add('unlocked');
    handle.innerHTML = '<i class="fa-solid fa-check"></i>';
    if(textBg) { textBg.innerText = "OPENING..."; textBg.style.opacity = 1; textBg.style.color = "#39ff14"; }
    setTimeout(() => {
        document.querySelector('.app-wrapper').style.display = 'none';
        const teamPage = document.getElementById('teamSelectionPage');
        if(teamPage) teamPage.classList.remove('hidden-section');
    }, 800);
}

// --- NAVIGATION & SQUAD ---
function goToToss() { 
    const tA = document.getElementById('teamA').value.trim();
    const tB = document.getElementById('teamB').value.trim();
    if(tA === "" || tB === "") { alert("Enter Team Names!"); return; }
    document.getElementById('teamSelectionPage').classList.add('hidden-section');
    document.getElementById('squadPage').classList.remove('hidden-section');
    setupSquadUI('A');
}
function nextSquadStep() {
    if (currentTeamStep === 'A') setupSquadUI('B');
    else {
        document.getElementById('squadPage').classList.add('hidden-section');
        document.getElementById('tossPage').classList.remove('hidden-section');
    }
}
function goBackHome() {
    document.getElementById('teamSelectionPage').classList.add('hidden-section');
    document.querySelector('.app-wrapper').style.display = 'block';
    track.classList.remove('unlocked');
    handle.style.transform = `translateX(0px)`;
    handle.innerHTML = '<i class="fa-solid fa-bolt"></i>';
    if(textBg) { textBg.innerText = "SWIPE TO SCORE >>"; textBg.style.color = "#a0a0a0"; }
}

function setupSquadUI(teamSide) {
    currentTeamStep = teamSide;
    const teamName = teamSide === 'A' ? document.getElementById('teamA').value : document.getElementById('teamB').value;
    const currentList = teamSide === 'A' ? playersA : playersB;
    const titleEl = document.getElementById('squadTeamTitle');
    titleEl.innerText = teamName.toUpperCase();
    titleEl.style.color = teamSide === 'A' ? '#00f2ff' : '#bd00ff';
    renderPlayerList(currentList);
    checkMinRequirement();
}
function addPlayer() {
    const input = document.getElementById('playerNameInput');
    const name = input.value.trim();
    if (name === "") return;
    if (currentTeamStep === 'A') playersA.push(name); else playersB.push(name);
    input.value = ""; input.focus();
    renderPlayerList(currentTeamStep === 'A' ? playersA : playersB);
    checkMinRequirement();
}
function handleEnter(e) { if (e.key === 'Enter') addPlayer(); }
function renderPlayerList(arr) {
    const container = document.getElementById('playersList');
    container.innerHTML = "";
    if (arr.length === 0) { container.innerHTML = '<div class="empty-state">No players added yet</div>'; return; }
    arr.forEach((player, index) => {
        const div = document.createElement('div');
        div.className = 'player-strip';
        div.innerHTML = `<span class="player-name">${index + 1}. ${player}</span>`;
        container.appendChild(div);
    });
}
function checkMinRequirement() {
    const currentArr = currentTeamStep === 'A' ? playersA : playersB;
    const btn = document.getElementById('squadNextBtn');
    const warning = document.getElementById('minReqText');
    if (currentArr.length >= 2) {
        btn.classList.remove('disabled-btn'); warning.style.color = '#39ff14'; warning.innerText = "Ready!";
    } else {
        btn.classList.add('disabled-btn'); warning.style.color = '#ff003c'; warning.innerText = `* Add ${2 - currentArr.length} more`;
    }
}
function backToTeamSelect() {
    if (currentTeamStep === 'B') setupSquadUI('A');
    else {
        document.getElementById('squadPage').classList.add('hidden-section');
        document.getElementById('teamSelectionPage').classList.remove('hidden-section');
    }
}

// ==========================================
// PART 2: TOSS, RULES, SCOREBOARD ENGINE
// ==========================================

// --- TOSS & INNINGS SETUP ---
function toggleCaller() {
    const display = document.getElementById('callerNameDisplay');
    const tA = document.getElementById('teamA').value;
    const tB = document.getElementById('teamB').value;
    if (activeCallerTeam === 'B') {
        activeCallerTeam = 'A'; display.innerText = tA + " (Calling)"; display.style.color = "#00f2ff"; 
    } else {
        activeCallerTeam = 'B'; display.innerText = tB + " (Calling)"; display.style.color = "#bd00ff"; 
    }
}
function flipCoin(userCall) {
    const coin = document.getElementById('coin');
    document.getElementById('tossControls').style.display = 'none';
    const result = Math.random() < 0.5 ? 'CHAAND' : 'PAANCH';
    coin.classList.remove('animate-heads', 'animate-tails');
    setTimeout(() => {
        if(result === 'CHAAND') coin.classList.add('animate-heads'); else coin.classList.add('animate-tails');
    }, 50);
    setTimeout(() => announceResult(userCall, result), 3000);
}
function announceResult(userCall, result) {
    const tA = document.getElementById('teamA').value;
    const tB = document.getElementById('teamB').value;
    let winner = (userCall === result) ? (activeCallerTeam === 'A' ? tA : tB) : (activeCallerTeam === 'A' ? tB : tA);
    document.getElementById('winnerName').innerText = `${winner.toUpperCase()} WON!`;
    document.getElementById('resultDescription').innerText = `Coin: ${result}`;
    document.getElementById('tossResult').classList.remove('hidden-section');
}
function resetToss() {
    document.getElementById('tossResult').classList.add('hidden-section');
    document.getElementById('tossControls').style.display = 'block';
    document.getElementById('coin').classList.remove('animate-heads', 'animate-tails');
}
function finalDecision(decision) {
    document.getElementById('tossPage').classList.add('hidden-section');
    document.getElementById('inningsSetupPage').classList.remove('hidden-section');
    initializeInningsSetup(decision);
}
function initializeInningsSetup(decision) {
    const winnerText = document.getElementById('winnerName').innerText;
    const tA = document.getElementById('teamA').value.toUpperCase();
    let tossWinnerIsA = winnerText.includes(tA);
    let teamABats = (tossWinnerIsA && decision === 'BAT') || (!tossWinnerIsA && decision === 'BOWL');
    
    battingTeamArr = teamABats ? playersA : playersB;
    bowlingTeamArr = teamABats ? playersB : playersA;
    let batName = teamABats ? document.getElementById('teamA').value : document.getElementById('teamB').value;
    document.querySelector('.section-label').innerHTML = `<i class="fa-solid fa-baseball-bat-ball"></i> BATTING: ${batName}`;
    populateDropdown('strikerSelect', battingTeamArr);
    populateDropdown('nonStrikerSelect', battingTeamArr);
    populateDropdown('bowlerSelect', bowlingTeamArr);
}
function populateDropdown(id, arr) {
    const sel = document.getElementById(id);
    sel.innerHTML = '<option value="" disabled selected>Select Player</option>';
    arr.forEach(p => {
        const opt = document.createElement('option'); opt.value = p; opt.innerText = p; sel.appendChild(opt);
    });
}

// --- MATCH RULES & START LOGIC ---
function startOfficialMatch() {
    const s = document.getElementById('strikerSelect').value;
    const ns = document.getElementById('nonStrikerSelect').value;
    const b = document.getElementById('bowlerSelect').value;

    if(s === "" || ns === "" || b === "") { alert("Select Players!"); return; }
    if(s === ns) { alert("Same Batsman Selected!"); return; }

    document.getElementById('inningsSetupPage').classList.add('hidden-section');

    // --- NEW: FULL SCREEN TRIGGER ---
    triggerFullScreen();

    if (isSecondInnings) {
        // Direct Scoreboard for 2nd Inning
        document.getElementById('mainScoreboardPage').classList.remove('hidden-section');
        initScoreboard(); 
    } else {
        // Rules Page for 1st Inning
        document.getElementById('matchRulesPage').classList.remove('hidden-section');
    }
}

function selectOvers(btn, val) {
    document.querySelectorAll('.over-btn').forEach(b => b.classList.remove('active'));
    document.getElementById('customOvers').value = ""; btn.classList.add('active'); matchSettings.overs = val;
}
function clearOverBtns() {
    document.querySelectorAll('.over-btn').forEach(b => b.classList.remove('active'));
    matchSettings.overs = parseInt(document.getElementById('customOvers').value) || 0;
}
function selectPitch(c, t) {
    document.querySelectorAll('.pitch-card').forEach(x => x.classList.remove('active'));
    c.classList.add('active'); matchSettings.pitch = t;
}
function selectBall(c, t) {
    document.querySelectorAll('.ball-card').forEach(x => x.classList.remove('active'));
    c.classList.add('active'); matchSettings.ball = t;
}
function launchScoreboard() {
    const groundInput = document.getElementById('groundName');
    matchSettings.ground = groundInput.value.trim();
    
    if(!matchSettings.ground || !matchSettings.overs || !matchSettings.pitch || !matchSettings.ball) { 
        alert("Please complete all details!"); 
        return; 
    }
    
    // --- NEW: FULL SCREEN TRIGGER ---
    triggerFullScreen(); 

    document.getElementById('matchRulesPage').classList.add('hidden-section');
    document.getElementById('mainScoreboardPage').classList.remove('hidden-section');
    initScoreboard();
}

// --- SCOREBOARD ENGINE ---
function initScoreboard() {
    document.getElementById('displayGround').innerText = matchSettings.ground;
    const tA = document.getElementById('teamA').value;
    const tB = document.getElementById('teamB').value;
    const label = document.querySelector('.section-label').innerText;
    
    if(label.includes(tA)) {
        document.getElementById('battingTeamName').innerText = tA.toUpperCase();
        document.getElementById('bowlingTeamName').innerText = tB.toUpperCase();
    } else {
        document.getElementById('battingTeamName').innerText = tB.toUpperCase();
        document.getElementById('bowlingTeamName').innerText = tA.toUpperCase();
    }

    const sName = document.getElementById('strikerSelect').value;
    const nsName = document.getElementById('nonStrikerSelect').value;
    const bName = document.getElementById('bowlerSelect').value;

    inningsData.striker.name = sName;
    inningsData.nonStriker.name = nsName;
    inningsData.bowler.name = bName;

    let currentInning = isSecondInnings ? matchData.inn2 : matchData.inn1;
    addToBattingList(currentInning, sName);
    addToBattingList(currentInning, nsName);
    addToBowlingList(currentInning, bName);

    currentPartnership = {
        p1Name: sName, p1Runs: 0, p1Balls: 0,
        p2Name: nsName, p2Runs: 0, p2Balls: 0,
        extras: 0, totalRuns: 0, totalBalls: 0
    };

    updateScoreboardUI();
}

function addToBattingList(innObj, playerName) {
    let exists = innObj.batting.find(p => p.name === playerName);
    if(!exists) innObj.batting.push({ name: playerName, runs: 0, balls: 0, fours: 0, sixes: 0, status: 'not out' });
}
function addToBowlingList(innObj, playerName) {
    let exists = innObj.bowling.find(p => p.name === playerName);
    if(!exists) innObj.bowling.push({ name: playerName, o: 0, m: 0, r: 0, w: 0 });
}

function saveState() {
    const state = JSON.stringify(inningsData);
    historyStack.push(state);
    if(historyStack.length > 10) historyStack.shift();
}

function addScore(runs) {
    saveState();
    if (runs === 'W') { openWicketModal(); return; }
    if (runs === 'WD' || runs === 'NB') { pendingExtraType = runs; openExtrasModal(runs); return; }

    processRun(runs, null);
}

// UPDATED PROCESS RUN FUNCTION (Replace Old One)
function processRun(totalRuns, extraType, runsOffBat = 0) {
    let isLegal = true;
    let currentInningData = isSecondInnings ? matchData.inn2 : matchData.inn1;

    // --- 1. Partnership Update ---
    currentPartnership.totalRuns += totalRuns;
    // Agar Wide nahi hai, to partnership ki balls barhao
    if(extraType !== 'WD') {
        currentPartnership.totalBalls += 1;
    }

    // Partnership Runs Logic (Batsman Specific)
    // Agar Bye/Leg Bye hai to batsman ki partnership runs nahi barhengi
    let isByeOrLb = (extraType === 'B' || extraType === 'LB');
    
    if (!isByeOrLb) {
         if (inningsData.striker.name === currentPartnership.p1Name) {
            currentPartnership.p1Runs += (runsOffBat > 0 ? runsOffBat : totalRuns);
            currentPartnership.p1Balls += 1;
        } else {
            currentPartnership.p2Runs += (runsOffBat > 0 ? runsOffBat : totalRuns);
            currentPartnership.p2Balls += 1;
        }
    }

    // --- 2. Main Run Logic ---
    
    if (extraType === 'WD') {
        isLegal = false;
        inningsData.totalRuns += totalRuns;
        inningsData.bowler.runsGiven += totalRuns;
        currentInningData.extras.w += 1; 
        currentInningData.extras.total += 1;
        let display = (runsOffBat > 0) ? `${totalRuns}wd` : "WD";
        inningsData.thisOver.push(display);
    } 
    else if (extraType === 'NB') {
        isLegal = false;
        inningsData.totalRuns += totalRuns;
        inningsData.bowler.runsGiven += totalRuns;
        currentInningData.extras.nb += 1; 
        currentInningData.extras.total += 1;
        
        // No Ball pe agar bat se runs aye
        if(runsOffBat > 0) {
            inningsData.striker.runs += runsOffBat; 
            inningsData.striker.balls += 1; // NB ball count hoti hai batsman k liye
            if(runsOffBat === 4) inningsData.striker.fours += 1;
            if(runsOffBat === 6) inningsData.striker.sixes += 1;
        }
        let display = (runsOffBat > 0) ? `${runsOffBat}nb` : "NB";
        inningsData.thisOver.push(display);
    }
    // --- NEW LOGIC: BYE & LEG BYE ---
    else if (extraType === 'B' || extraType === 'LB') {
        isLegal = true; // Ye legal ball hai
        inningsData.totalRuns += totalRuns;
        
        // Extras me add karo (Filhal W/NB/Total hai, hum Total barha rahy hain)
        // Agar aapne alag se B/LB ka record rakhna hai to matchData structure update krna parega
        currentInningData.extras.total += totalRuns;

       

        // Bowler: Ball count hogi, lekin Runs Given nahi barhty (Standard Rule)
        // Agar aap chahty hen bowler k khate me likhe jayen to niche wali line uncomment karen:
        // inningsData.bowler.runsGiven += totalRuns; 
        inningsData.bowler.ballsBowled += 1;

        // Timeline Display (e.g. 1B, 4LB)
        let suffix = (extraType === 'B') ? 'B' : 'LB';
        inningsData.thisOver.push(`${totalRuns}${suffix}`);
    }
    // --- NORMAL RUNS ---
    else {
        inningsData.totalRuns += totalRuns;
        inningsData.striker.runs += totalRuns;
        inningsData.striker.balls += 1;
        if(totalRuns === 4) inningsData.striker.fours += 1;
        if(totalRuns === 6) inningsData.striker.sixes += 1;
        
        inningsData.bowler.runsGiven += totalRuns;
        inningsData.bowler.ballsBowled += 1;
        inningsData.thisOver.push(totalRuns);
    }

    // --- 3. Bowler History Update ---
    let histBowler = currentInningData.bowling.find(b => b.name === inningsData.bowler.name);
    if(histBowler) {
        histBowler.o = inningsData.bowler.ballsBowled;
        histBowler.r = inningsData.bowler.runsGiven;
        histBowler.w = inningsData.bowler.wickets;
    } else {
        addToBowlingList(currentInningData, inningsData.bowler.name);
    }

    if(isLegal) inningsData.legalBalls += 1;

    // --- 4. Strike Change Logic ---
    let shouldSwap = false;
    if (extraType === 'B' || extraType === 'LB') {
        // Bye/Leg Bye me agar odd runs hon (1, 3) to swap hoga
        if (totalRuns % 2 !== 0) shouldSwap = true;
    }
    else if (!extraType) { 
        if (totalRuns % 2 !== 0) shouldSwap = true; 
    } 
    else { 
        // Wide/NoBall me tab swap hoga agar bat se odd runs aye
        if (runsOffBat % 2 !== 0) shouldSwap = true; 
    }
    
    if(shouldSwap) swapBatsmen();

    // --- 5. Over Completion Check ---
    if(inningsData.legalBalls === 6) {
        inningsData.completedOvers += 1;
        recordOverStats(); 
        
        inningsData.legalBalls = 0;
        inningsData.thisOver = [];
        swapBatsmen();

        let maxOvers = matchSettings.overs || 0;
        let isInningOver = inningsData.completedOvers >= maxOvers;
        let isMatchWon = isSecondInnings && (inningsData.totalRuns >= targetRuns);

        if (!isInningOver && !isMatchWon) {
            previousBowlerName = inningsData.bowler.name; 
            const modal = document.getElementById('bowlerModal');
            modal.style.display = 'flex';
            modal.classList.remove('hidden-section'); 
            loadBowlersForSelection();
        }
    }

    generateCommentaryText(totalRuns, extraType, runsOffBat, isLegal);
    updateScoreboardUI();
    checkInningsEnd();

    // --- CELEBRATION TRIGGER (4s & 6s) ---
    // Agar bat se 4 ya 6 laga ho (chahe No Ball hi kyun na ho)
    if (runsOffBat === 4) {
        triggerCelebration('4');
    } else if (runsOffBat === 6) {
        triggerCelebration('6');
    }
    // Agar total runs 4 ya 6 hon (e.g. Byes k 4) tab bhi celebration ho
    else if (totalRuns === 4 && !runsOffBat) {
         triggerCelebration('4');
    }
    else if (totalRuns === 6 && !runsOffBat) {
         triggerCelebration('6');
    }

    // ... Upar sara code wese hi rahega ...

    updateScoreboardUI();
    checkInningsEnd();

    // --- NEW: COMMENTARY TRIGGER ---
    // Sirf tab bolega jab Bat se runs aye hon (Wide/Bye pe nahi)
    // Aur agar extraType null hai (matlab Normal run) ya NB hai
    
    if (runsOffBat === 4 || totalRuns === 4) {
        if (!extraType || extraType === 'NB') {
             speakUrdu("Wah! Kia shaan-daar choka maara hai!");
        }
    } 
    else if (runsOffBat === 6 || totalRuns === 6) {
        if (!extraType || extraType === 'NB') {
             speakUrdu("Bohat lamba chakka! Stadium se bhi bahir!");
        }
    }
}


// ==========================================
// PART 3: UI, WICKETS, MATCH CENTER & UTILS
// ==========================================

function swapBatsmen() {
    let temp = inningsData.striker;
    inningsData.striker = inningsData.nonStriker;
    inningsData.nonStriker = temp;
}

function updateScoreboardUI() {
    document.getElementById('totalRuns').innerText = inningsData.totalRuns;
    document.getElementById('totalWickets').innerText = inningsData.totalWickets;
    document.getElementById('currentOvers').innerText = inningsData.completedOvers + "." + inningsData.legalBalls;
    
    let balls = (inningsData.completedOvers * 6) + inningsData.legalBalls;
    let crr = balls > 0 ? (inningsData.totalRuns / (balls/6)).toFixed(2) : "0.00";
    document.getElementById('crr').innerText = crr;

    if (isSecondInnings) {
        document.getElementById('chaseEquation').classList.remove('hidden-section');
        document.getElementById('rrrBox').style.display = 'block';
        document.getElementById('projBox').style.display = 'none';
        const runsNeeded = targetRuns - inningsData.totalRuns;
        const ballsRemaining = ((matchSettings.overs || 0) * 6) - balls;
        document.getElementById('targetDisplay').innerText = targetRuns;
        document.getElementById('runsNeed').innerText = runsNeeded < 0 ? 0 : runsNeeded;
        document.getElementById('ballsRem').innerText = ballsRemaining < 0 ? 0 : ballsRemaining;
        let rrr = (ballsRemaining > 0 && runsNeeded > 0) ? (runsNeeded / (ballsRemaining / 6)).toFixed(2) : "0.00";
        document.getElementById('rrr').innerText = rrr;
    } else {
        document.getElementById('chaseEquation').classList.add('hidden-section');
        document.getElementById('rrrBox').style.display = 'none';
        document.getElementById('projBox').style.display = 'block';
        let proj = balls > 0 ? Math.ceil(parseFloat(crr) * (matchSettings.overs || 20)) : 0;
        document.getElementById('projScore').innerText = proj;
    }

    updateBatRow('displayStriker', 's_', inningsData.striker);
    updateBatRow('displayNonStriker', 'ns_', inningsData.nonStriker);
    document.getElementById('displayBowler').innerText = inningsData.bowler.name;
    let bOvers = Math.floor(inningsData.bowler.ballsBowled / 6);
    let bBalls = inningsData.bowler.ballsBowled % 6;
    document.getElementById('b_overs').innerText = `${bOvers}.${bBalls}`;
    document.getElementById('b_runs').innerText = inningsData.bowler.runsGiven;
    document.getElementById('b_wkts').innerText = inningsData.bowler.wickets;
    let eco = inningsData.bowler.ballsBowled > 0 ? (inningsData.bowler.runsGiven / (inningsData.bowler.ballsBowled/6)).toFixed(1) : "0.0";
    document.getElementById('b_eco').innerText = eco;
    renderTimeline();
}

function updateBatRow(id, pre, data) {
    document.getElementById(id).innerText = data.name;
    document.getElementById(pre+'runs').innerText = data.runs;
    document.getElementById(pre+'balls').innerText = data.balls;
    document.getElementById(pre+'4s').innerText = data.fours;
    document.getElementById(pre+'6s').innerText = data.sixes;
    let sr = data.balls > 0 ? ((data.runs / data.balls)*100).toFixed(1) : "0.0";
    document.getElementById(pre+'sr').innerText = sr;
}

function renderTimeline() {
    const con = document.getElementById('thisOverBalls');
    con.innerHTML = "";
    let show = [...inningsData.thisOver];
    while(show.length < 6) show.push("");
    show.forEach(val => {
        const d = document.createElement('div');
        d.className = 't-ball';
        if(val === "") d.classList.add('empty');
        else {
            d.innerText = val;
            if(val === 4) d.classList.add('four'); else if(val === 6) d.classList.add('six');
            else if(val === 'W') d.classList.add('out'); else if(String(val).includes('w') || String(val).includes('n')) d.classList.add('wd');
            else d.classList.add('run');
        }
        con.appendChild(d);
    });
}

// --- WICKET HANDLING ---
let wicketSettings = { who: 'striker', type: 'Bowled' };
function openWicketModal() {
    // Sirf Step 1 wala modal kholo
    document.getElementById('wicketStep1Modal').classList.remove('hidden-section');
    
    // Default selection reset
    selectOutPlayer('striker');
    selectWicketType(document.querySelector('.w-type'), 'Bowled');
}

function proceedToNewPlayer() {
    // 1. Pehla Modal Band Karo
    document.getElementById('wicketStep1Modal').classList.add('hidden-section');

    // 2. Check: Kya Third Umpire Chahiye?
    if (wicketSettings.type === 'Run Out' || wicketSettings.type === 'Stumped') {
        // Umpire ko bulao -> Phir Step 2 Modal kholo
        startThirdUmpireProcess(() => openStep2Modal());
    } else {
        // Direct Step 2 Modal kholo
        openStep2Modal();
    }
}

function openStep2Modal() {
    document.getElementById('wicketStep2Modal').classList.remove('hidden-section');
    
    // List Populate Karo (Jo pehle openWicketModal me hota tha)
    const tA = document.getElementById('teamA').value;
    const battingName = document.getElementById('battingTeamName').innerText;
    let list = (battingName === tA.toUpperCase()) ? playersA : playersB;
    
    const sel = document.getElementById('newBatsmanSelect');
    sel.innerHTML = '<option value="" disabled selected>Select New Player</option>';
    
    const currentS = document.getElementById('displayStriker').innerText;
    const currentNS = document.getElementById('displayNonStriker').innerText;
    
    list.forEach(p => {
        if(p !== currentS && p !== currentNS) {
            const opt = document.createElement('option'); opt.value = p; opt.innerText = p; sel.appendChild(opt);
        }
    });
}

function selectOutPlayer(who) {
    wicketSettings.who = who;
    document.getElementById('btnOutStriker').className = who === 'striker' ? 'switch-btn active' : 'switch-btn';
    document.getElementById('btnOutNonStriker').className = who === 'nonStriker' ? 'switch-btn active' : 'switch-btn';
}
function selectWicketType(btn, type) {
    document.querySelectorAll('.w-type').forEach(b => b.classList.remove('active'));
    btn.classList.add('active'); wicketSettings.type = type;
}
// --- UPDATED CONFIRM WICKET (With Third Umpire check) ---
let isUmpireReviewing = false; // Flag taake double click na ho

// UPDATED CONFIRM WICKET FUNCTION (With Funny/Dramatic Out Voice) 
function confirmWicketFinal() { const newPlayer = document.getElementById('newBatsmanSelect').value; if(!newPlayer) { alert("Select new batsman!"); return; } // Modal Band Karo
 document.getElementById('wicketStep2Modal').classList.add('hidden-section'); let currentInningData = isSecondInnings ? matchData.inn2 : matchData.inn1; // Runs Save Karna 
 let outPlayerRuns = 0; let outPlayerName = ""; if (wicketSettings.who === 'striker') { outPlayerRuns = inningsData.striker.runs; outPlayerName = inningsData.striker.name; } else { outPlayerRuns = inningsData.nonStriker.runs; outPlayerName = inningsData.nonStriker.name; } // History Update
  let historyPlayer = currentInningData.batting.find(p => p.name === outPlayerName); if (historyPlayer) { historyPlayer.status = 'out'; historyPlayer.dismissal = `${wicketSettings.type} b ${inningsData.bowler.name}`; historyPlayer.runs = outPlayerRuns; if(wicketSettings.who === 'striker') { historyPlayer.balls = inningsData.striker.balls + 1; historyPlayer.fours = inningsData.striker.fours; historyPlayer.sixes = inningsData.striker.sixes; } else { historyPlayer.balls = inningsData.nonStriker.balls; historyPlayer.fours = inningsData.nonStriker.fours; historyPlayer.sixes = inningsData.nonStriker.sixes; } } // FOW & Partnership Update 
  let fowText = `${inningsData.totalRuns}-${inningsData.totalWickets + 1} (${outPlayerName}, ${inningsData.completedOvers}.${inningsData.legalBalls})`; currentInningData.fow.push(fowText); currentInningData.partnerships.push({ ...currentPartnership }); let setBatsman = (wicketSettings.who === 'striker') ? inningsData.nonStriker.name : inningsData.striker.name; currentPartnership = { p1Name: setBatsman, p1Runs: 0, p1Balls: 0, p2Name: newPlayer, p2Runs: 0, p2Balls: 0, extras: 0, totalRuns: 0, totalBalls: 0 }; // Scoreboard Update
   inningsData.totalWickets += 1; inningsData.bowler.wickets += 1; inningsData.bowler.ballsBowled += 1; inningsData.legalBalls += 1; inningsData.thisOver.push("W"); if(wicketSettings.who === 'striker') inningsData.striker = { name: newPlayer, runs: 0, balls: 0, fours: 0, sixes: 0 }; else inningsData.nonStriker = { name: newPlayer, runs: 0, balls: 0, fours: 0, sixes: 0 }; addToBattingList(currentInningData, newPlayer); // === ANIMATION & NEW COMMENTARY LOGIC === 
   if (outPlayerRuns === 0) { // Agar Duck hai (0 runs) 
   triggerDuckRoast(); playSmartCommentary('DUCK'); // Funny Duck Voice
    } else { // Agar Normal Out hai
     triggerCelebration('W'); playSmartCommentary('OUT'); // Dramatic Wicket Voice 
     } // Over Completion Check
      if(inningsData.legalBalls === 6) { inningsData.completedOvers += 1; recordOverStats(); inningsData.legalBalls = 0; inningsData.thisOver = []; swapBatsmen(); } updateScoreboardUI(); checkInningsEnd(); }

// --- FINAL WICKET PROCESSING (Jo pehle confirmWicket me tha) ---
function processWicketFinal(newPlayer) {
    document.getElementById('wicketModal').classList.add('hidden-section');
    isUmpireReviewing = false;

    let currentInningData = isSecondInnings ? matchData.inn2 : matchData.inn1;
    
    // --- FIX START: Runs pehle save kiye ---
    let outPlayerRuns = 0;
    let outPlayerName = "";
    if (wicketSettings.who === 'striker') {
        outPlayerRuns = inningsData.striker.runs; outPlayerName = inningsData.striker.name;
    } else {
        outPlayerRuns = inningsData.nonStriker.runs; outPlayerName = inningsData.nonStriker.name;
    }
    // --- FIX END ---

    // Save to History
    let historyPlayer = currentInningData.batting.find(p => p.name === outPlayerName);
    if (historyPlayer) {
        historyPlayer.status = 'out';
        historyPlayer.dismissal = `${wicketSettings.type} b ${inningsData.bowler.name}`;
        historyPlayer.runs = outPlayerRuns;
        if(wicketSettings.who === 'striker') {
            historyPlayer.balls = inningsData.striker.balls + 1;
            historyPlayer.fours = inningsData.striker.fours; historyPlayer.sixes = inningsData.striker.sixes;
        } else {
            historyPlayer.balls = inningsData.nonStriker.balls;
            historyPlayer.fours = inningsData.nonStriker.fours; historyPlayer.sixes = inningsData.nonStriker.sixes;
        }
    }
    
    // FOW & Partnership
    let fowText = `${inningsData.totalRuns}-${inningsData.totalWickets + 1} (${outPlayerName}, ${inningsData.completedOvers}.${inningsData.legalBalls})`;
    currentInningData.fow.push(fowText);
    currentInningData.partnerships.push({ ...currentPartnership });
    
    let setBatsman = (wicketSettings.who === 'striker') ? inningsData.nonStriker.name : inningsData.striker.name;
    currentPartnership = { p1Name: setBatsman, p1Runs: 0, p1Balls: 0, p2Name: newPlayer, p2Runs: 0, p2Balls: 0, extras: 0, totalRuns: 0, totalBalls: 0 };

    // Update Main Data
    inningsData.totalWickets += 1;
    inningsData.bowler.wickets += 1;
    inningsData.bowler.ballsBowled += 1;
    inningsData.legalBalls += 1;
    inningsData.thisOver.push("W");

    if(wicketSettings.who === 'striker') inningsData.striker = { name: newPlayer, runs: 0, balls: 0, fours: 0, sixes: 0 };
    else inningsData.nonStriker = { name: newPlayer, runs: 0, balls: 0, fours: 0, sixes: 0 };
    
    addToBattingList(currentInningData, newPlayer);

    // --- CELEBRATION LOGIC (Duck or Normal) ---
    if (outPlayerRuns === 0) triggerDuckRoast();
    else triggerCelebration('W');

    if(inningsData.legalBalls === 6) {
        inningsData.completedOvers += 1; recordOverStats();
        inningsData.legalBalls = 0; inningsData.thisOver = []; swapBatsmen();
    }
    updateScoreboardUI();
    checkInningsEnd();
}


// --- EXTRAS & QUICK ADD ---
function openExtrasModal(type) {
    const modal = document.getElementById('extrasModal');
    const title = document.getElementById('extraTitle');
    title.innerText = (type === 'WD') ? "WIDE BALL" : "NO BALL";
    title.style.color = (type === 'WD') ? "#00f2ff" : "#ff9100";
    modal.classList.remove('hidden-section');
}
function confirmExtraRuns(runsOffBat) {
    const totalExtraRuns = 1 + runsOffBat;
    document.getElementById('extrasModal').classList.add('hidden-section');
    processRun(totalExtraRuns, pendingExtraType, runsOffBat);
}
function toggleQuickAdd() {
    const box = document.getElementById('quickAddBox');
    if(box.classList.contains('hidden-section')) { box.classList.remove('hidden-section'); document.getElementById('newPlayerNameInput').focus(); }
    else box.classList.add('hidden-section');
}
function saveNewPlayer() {
    const nameInput = document.getElementById('newPlayerNameInput');
    const newName = nameInput.value.trim();
    if(newName === "") return;
    const tA = document.getElementById('teamA').value;
    const battingName = document.getElementById('battingTeamName').innerText;
    let targetArray = (battingName === tA.toUpperCase()) ? playersA : playersB;
    targetArray.push(newName);
    const sel = document.getElementById('newBatsmanSelect');
    const opt = document.createElement('option'); opt.value = newName; opt.innerText = newName; opt.selected = true; sel.appendChild(opt);
    nameInput.value = ""; document.getElementById('quickAddBox').classList.add('hidden-section');
}

// --- CONTROLS ---
function undoLastBall() {
    if(historyStack.length === 0) { alert("Nothing to Undo!"); return; }
    const previousState = historyStack.pop();
    inningsData = JSON.parse(previousState);
    updateScoreboardUI();
}
function manualSwap() { swapBatsmen(); updateScoreboardUI(); }

// --- MATCH CENTER ---
function closeAnyModal(id) { document.getElementById(id).classList.add('hidden-section'); }
function openFullScorecard() {
    document.getElementById('fullScorecardModal').classList.remove('hidden-section');
    switchScorecardTab(isSecondInnings ? 2 : 1);
}
// --- UPDATED SCORECARD TAB (WITH PARTNERSHIPS & GRAPHS) ---
function switchScorecardTab(innNum) {
    // 1. Tab Styling
    document.getElementById('tab1').className = (innNum === 1) ? 'tab-btn active' : 'tab-btn';
    document.getElementById('tab2').className = (innNum === 2) ? 'tab-btn active' : 'tab-btn';
    
    // 2. Data Selection
    let data = (innNum === 1) ? matchData.inn1 : matchData.inn2;
    let otherData = (innNum === 1) ? matchData.inn2 : matchData.inn1;

    // Sync Live Data (Agar match chal raha ho)
    if ((isSecondInnings && innNum === 2) || (!isSecondInnings && innNum === 1)) {
        syncLiveToHistory(innNum);
    }

    // 3. Clear Body & Rebuild
    const scBody = document.querySelector('#fullScorecardModal .sc-body');
    scBody.innerHTML = ""; // Sab kuch saaf kar do

    // --- A. BATTING TABLE ---
    let battingHTML = `
        <div class="table-wrapper">
            <h4 class="section-head-sc" style="color:#00f2ff">BATTING</h4>
            <table class="full-table">
                <thead>
                    <tr><th style="text-align: left;">BATSMAN</th><th>R</th><th>B</th><th>4s</th><th>6s</th><th>SR</th></tr>
                </thead>
                <tbody>`;
    
    if(data.batting.length === 0) {
        battingHTML += "<tr><td colspan='6' style='text-align:center; color:#555;'>No data yet</td></tr>";
    } else {
        data.batting.forEach(p => {
            let sr = p.balls > 0 ? ((p.runs / p.balls)*100).toFixed(1) : "0.0";
            let statusHtml = p.status === 'out' ? `<span class="dismissal-info" style="color:#ff003c">out (${p.dismissal || ''})</span>` : `<span class="dismissal-info" style="color:#00f2ff">not out</span>`;
            battingHTML += `<tr><td>${p.name} ${statusHtml}</td><td><strong>${p.runs}</strong></td><td>${p.balls}</td><td>${p.fours}</td><td>${p.sixes}</td><td>${sr}</td></tr>`;
        });
    }
    
    battingHTML += `</tbody></table>
        <div class="extras-row">
            <span>EXTRAS</span>
            <span style="font-size:10px; color:#aaa">W: ${data.extras.w}, NB: ${data.extras.nb}</span>
            <strong style="color:white">${data.extras.total}</strong>
        </div>
    </div>`;
    
    scBody.innerHTML += battingHTML;

    // --- B. BOWLING TABLE ---
    let bowlingHTML = `
        <div class="table-wrapper">
            <h4 class="section-head-sc" style="color:#bd00ff">BOWLING</h4>
            <table class="full-table">
                <thead>
                    <tr><th style="text-align: left;">BOWLER</th><th>O</th><th>M</th><th>R</th><th>W</th><th>ECO</th></tr>
                </thead>
                <tbody>`;
                
    data.bowling.forEach(b => {
        let overs = Math.floor(b.o/6) + "." + (b.o%6);
        let eco = b.o > 0 ? (b.r / (b.o/6)).toFixed(1) : "0.0";
        bowlingHTML += `<tr><td>${b.name}</td><td>${overs}</td><td>${b.m}</td><td>${b.r}</td><td><strong>${b.w}</strong></td><td>${eco}</td></tr>`;
    });

    bowlingHTML += `</tbody></table></div>`;
    
    // FOW
    let fowText = data.fow.length > 0 ? data.fow.join(" | ") : "None";
    bowlingHTML += `<div class="fow-section"><small style="color:#666">Fall of Wickets: ${fowText}</small></div>`;
    
    scBody.innerHTML += bowlingHTML;

    // --- C. PARTNERSHIPS (NEW ADDITION) ---
    let partHTML = `<h4 class="section-head-sc" style="color:#39ff14; margin-top:20px;">PARTNERSHIPS</h4><div id="sc_partnerships_list"></div>`;
    scBody.innerHTML += partHTML;

    const partContainer = document.getElementById('sc_partnerships_list');
    data.partnerships.forEach((p, index) => {
        partContainer.innerHTML += createPartnershipCard(p, `Wicket ${index + 1}`);
    });

    // --- D. GRAPHS (NEW ADDITION) ---
    // Canvas create kar rahy hain dynamically
    let graphHTML = `
        <h4 class="section-head-sc" style="color:#ffd700; margin-top:20px;">MATCH ANALYSIS</h4>
        <div class="graph-section" style="background:rgba(0,0,0,0.3); padding:10px; border-radius:10px;">
            <p style="font-size:10px; color:#aaa; text-align:center;">MANHATTAN (This Inning)</p>
            <canvas id="sc_manhattan" width="300" height="150" style="width:100%; height:auto;"></canvas>
        </div>
        <div class="graph-section" style="background:rgba(0,0,0,0.3); padding:10px; border-radius:10px; margin-top:10px;">
            <p style="font-size:10px; color:#aaa; text-align:center;">WORM CHART (Comparison)</p>
            <canvas id="sc_worm" width="300" height="150" style="width:100%; height:auto;"></canvas>
        </div>
    `;
    scBody.innerHTML += graphHTML;

    // --- DRAW GRAPHS ---
    // Thora delay taake HTML render ho jaye
    setTimeout(() => {
        drawCustomManhattan(document.getElementById('sc_manhattan'), data.oversHistory);
        drawCustomWorm(document.getElementById('sc_worm'), matchData.inn1.oversHistory, matchData.inn2.oversHistory);
    }, 100);
}


function syncLiveToHistory(innNum) {
    let data = isSecondInnings ? matchData.inn2 : matchData.inn1;
    let s = data.batting.find(p => p.name === inningsData.striker.name);
    if(s) { s.runs = inningsData.striker.runs; s.balls = inningsData.striker.balls; s.fours = inningsData.striker.fours; s.sixes = inningsData.striker.sixes; }
    let ns = data.batting.find(p => p.name === inningsData.nonStriker.name);
    if(ns) { ns.runs = inningsData.nonStriker.runs; ns.balls = inningsData.nonStriker.balls; ns.fours = inningsData.nonStriker.fours; ns.sixes = inningsData.nonStriker.sixes; }
    let b = data.bowling.find(p => p.name === inningsData.bowler.name);
    if(b) { b.r = inningsData.bowler.runsGiven; b.w = inningsData.bowler.wickets; b.o = inningsData.bowler.ballsBowled; }
}

function openPartnership() {
    document.getElementById('partnershipModal').classList.remove('hidden-section');
    switchPartnershipTab(isSecondInnings ? 2 : 1);
}
function switchPartnershipTab(innNum) {
    document.getElementById('partTab1').className = (innNum === 1) ? 'tab-btn active' : 'tab-btn';
    document.getElementById('partTab2').className = (innNum === 2) ? 'tab-btn active' : 'tab-btn';
    const list = document.getElementById('partnershipListBody'); list.innerHTML = "";
    let data = (innNum === 1) ? matchData.inn1 : matchData.inn2;
    data.partnerships.forEach((p, index) => { list.innerHTML += createPartnershipCard(p, `Wicket ${index + 1}`); });
    let isLiveInning = (isSecondInnings && innNum === 2) || (!isSecondInnings && innNum === 1);
    if(isLiveInning) list.innerHTML += createPartnershipCard(currentPartnership, "CURRENT STAND", true);
}
function createPartnershipCard(p, label, isActive = false) {
    let statusClass = isActive ? "part-active" : "part-history";
    let total = p.p1Runs + p.p2Runs;
    let p1Width = total > 0 ? (p.p1Runs / total) * 100 : 50;
    let p2Width = total > 0 ? (p.p2Runs / total) * 100 : 50;
    return `<div class="part-card"><span class="part-status ${statusClass}">${label}</span><div class="part-meter"><div class="p-side"><span class="p-name">${p.p1Name}</span><span class="p-stats" style="color:#00f2ff">${p.p1Runs} (${p.p1Balls})</span></div><div class="p-circle"><strong>${p.totalRuns}</strong><span class="p-balls">${p.totalBalls} balls</span></div><div class="p-side"><span class="p-name">${p.p2Name}</span><span class="p-stats" style="color:#ff00ff">${p.p2Runs} (${p.p2Balls})</span></div></div><div class="contribution-bar"><div class="c-left" style="width: ${p1Width}%"></div><div class="c-right" style="width: ${p2Width}%"></div></div></div>`;
}

// --- MATCH ENDING ---
function checkInningsEnd() {
    if (isSecondInnings) {
        if (inningsData.totalRuns >= targetRuns) { declareMatchWinner('CHASING'); return; }
        if (inningsData.totalWickets === 10) { declareMatchWinner('DEFENDING'); return; }
        const maxBalls = (matchSettings.overs || 0) * 6;
        const currentBalls = (inningsData.completedOvers * 6) + inningsData.legalBalls;
        if (currentBalls >= maxBalls) declareMatchWinner('DEFENDING');
        return;
    }
    if (inningsData.totalWickets === 10) { declareInningsEnd(); return; }
    const maxBalls = (matchSettings.overs || 0) * 6;
    const currentBalls = (inningsData.completedOvers * 6) + inningsData.legalBalls;
    if (currentBalls >= maxBalls && maxBalls > 0) declareInningsEnd();
}
function declareInningsEnd() {
    targetRuns = inningsData.totalRuns + 1;
    document.getElementById('targetBigDisplay').innerText = targetRuns;
    const bowlingTeam = document.getElementById('bowlingTeamName').innerText;
    document.getElementById('targetTextDisplay').innerText = `${bowlingTeam} needs ${targetRuns} runs to win`;
    document.getElementById('inningsBreakModal').classList.remove('hidden-section');
}
function setupSecondInnings() {
    document.getElementById('inningsBreakModal').classList.add('hidden-section');
    syncCurrentBattersToHistory();
    // --- FIX START: 1st Inning ki Aakhri Partnership Save Karna ---
    // Check karein ke agar last jori ne kuch khela tha to usay save karein
    if (currentPartnership.totalBalls > 0 || currentPartnership.totalRuns > 0) {
        // Hum purani inning ki list mein isay push kar rahy hain
        matchData.inn1.partnerships.push({ ...currentPartnership });
    }
    // --- FIX END ---

    isSecondInnings = true;
    
    const tA = document.getElementById('teamA').value;
    const tB = document.getElementById('teamB').value;
    const currentBatting = document.getElementById('battingTeamName').innerText;
    
    // Logic to switch teams
    let newBatName = (currentBatting === tA.toUpperCase()) ? tB : tA;
    document.querySelector('.section-label').innerHTML = `<i class="fa-solid fa-baseball-bat-ball"></i> BATTING: ${newBatName}`;
    
    // Reset Data for 2nd Inning
    inningsData.totalRuns = 0; 
    inningsData.totalWickets = 0; 
    inningsData.legalBalls = 0; 
    inningsData.completedOvers = 0; 
    inningsData.thisOver = []; 
    historyStack = [];
    
    // Reset Bowler
    inningsData.bowler = { name: "", runsGiven: 0, ballsBowled: 0, wickets: 0, maidens: 0 };
    currentBowler = "";
    previousBowlerName = ""; 

    // Reset Partnership for 2nd Inning
    currentPartnership = {
        p1Name: "", p1Runs: 0, p1Balls: 0,
        p2Name: "", p2Runs: 0, p2Balls: 0,
        extras: 0, totalRuns: 0, totalBalls: 0
    };

    // UI Switching
    document.getElementById('mainScoreboardPage').classList.add('hidden-section');
    document.getElementById('inningsSetupPage').classList.remove('hidden-section');

    // Swap Arrays (Batting <-> Bowling)
    let temp = battingTeamArr; 
    battingTeamArr = bowlingTeamArr; 
    bowlingTeamArr = temp;
    
    // Dropdowns dobara bharna
    populateDropdown('strikerSelect', battingTeamArr); 
    populateDropdown('nonStrikerSelect', battingTeamArr); 
    populateDropdown('bowlerSelect', bowlingTeamArr);
}


// ==========================================
// PART 4: HISTORY MANAGER & MATCH ENDING
// ==========================================

function declareMatchWinner(resultType) {
syncCurrentBattersToHistory();
    isMatchOver = true;
    const winnerNameEl = document.getElementById('winnerTeamName');
    const marginEl = document.getElementById('winMarginText');
    const modal = document.getElementById('matchResultModal');

    const battingTeam = document.getElementById('battingTeamName')?.innerText || "Batting Team";
    const bowlingTeam = document.getElementById('bowlingTeamName')?.innerText || "Bowling Team";

    let resultText = "";
    if (resultType === 'CHASING') {
        const wicketsLeft = 10 - inningsData.totalWickets;
        resultText = `${battingTeam} WON by ${wicketsLeft} wickets`;
    } else {
        const winMargin = (targetRuns - 1) - inningsData.totalRuns;
        resultText = `${bowlingTeam} WON by ${winMargin} runs`;
    }

    winnerNameEl.innerText = resultText.split(" WON")[0] + " WON!";
    marginEl.innerText = resultText.split("by ")[1] || "";

    saveMatchToHistory(resultText);
    localStorage.removeItem('cricBazBackup');
    modal.classList.remove('hidden-section');
}

// --- FIX: PREVENT DOUBLE SAVE ---
function saveMatchToHistory(resultText) {
    try {
        const tA = document.getElementById('teamA')?.value || "Team A";
        const tB = document.getElementById('teamB')?.value || "Team B";
        const date = new Date().toLocaleDateString() + " " + new Date().toLocaleTimeString();
        let score1 = (targetRuns > 0) ? `${targetRuns - 1}` : "---"; 
        let score2 = `${inningsData.totalRuns}/${inningsData.totalWickets}`;

        // History load karein
        let history = JSON.parse(localStorage.getItem('cricBazHistory') || "[]");

        // CHECK: Kya ye match pehle hi save ho chuka hai? (Duplicate Check)
        // Hum check kar rahy hain ke pichle 1 minute mein same teams ka match save to nahi hua?
        // Ya simply last match ko check kar lo.
        if (history.length > 0) {
            const lastMatch = history[0];
            // Agar last match ki teams aur result same hai, to dobara save mat karo
            if (lastMatch.teams === `${tA} vs ${tB}` && lastMatch.result === resultText) {
                console.log("Match already saved. Skipping duplicate.");
                return; 
            }
        }

        const fullMatchRecord = {
            id: Date.now(),
            date: date,
            teams: `${tA} vs ${tB}`, 
            summary: `Bat 1st: ${score1} | Bat 2nd: ${score2}`,
            result: resultText,
            details: {
                inn1: matchData.inn1,
                inn2: matchData.inn2
            }
        };

        history.unshift(fullMatchRecord);
        localStorage.setItem('cricBazHistory', JSON.stringify(history));
        
    } catch (e) {
        console.error("Error saving match history:", e);
    }
}

function saveAndExitMatch() {
    // 1. Auto-Save ROK dein
    isMatchOver = true; 

    // 2. Result Text uthao
    const resultText = document.getElementById('winnerTeamName').innerText || "Match Ended";
    
    // 3. History Save karo
    saveMatchToHistory(resultText);

    // 4. Temporary Data Delete karo
    localStorage.removeItem('cricBazBackup');

    // 5. User ko batao
    alert("Match has been saved to History!");

    // 6. --- NEW SOFT RESET LOGIC (No Reload) ---
    
    // Modal Band karo
    document.getElementById('matchResultModal').classList.add('hidden-section');
    
    // Saare Pages Chupao
    document.querySelectorAll('.page-container').forEach(p => p.classList.add('hidden-section'));
    document.getElementById('mainScoreboardPage').classList.add('hidden-section');

    // Home Page Wapis Dikhao
    const appWrapper = document.querySelector('.app-wrapper');
    appWrapper.style.display = 'block';
    
    // Home Sections Visible Karo
    document.querySelector('.hero-section').classList.remove('hidden-section');
    document.querySelector('.stats-grid').classList.remove('hidden-section');
    document.querySelector('.menu-grid').classList.remove('hidden-section');
    
    // Swipe Button Reset Karo
    if(track && handle) {
        track.classList.remove('unlocked');
        handle.style.transform = `translateX(0px)`;
        handle.innerHTML = '<i class="fa-solid fa-bolt"></i>';
        if(textBg) { 
            textBg.innerText = "SWIPE TO SCORE >>"; 
            textBg.style.color = "#a0a0a0"; 
            textBg.style.opacity = 1;
        }
    }

    // Variables Reset (Taake agla match clean start ho)
    inningsData = {
        totalRuns: 0, totalWickets: 0, legalBalls: 0, completedOvers: 0,
        striker: { name: "", runs: 0, balls: 0, fours: 0, sixes: 0 },
        nonStriker: { name: "", runs: 0, balls: 0, fours: 0, sixes: 0 },
        bowler: { name: "", runsGiven: 0, ballsBowled: 0, wickets: 0, maidens: 0 },
        thisOver: []
    };
    matchData = {
        inn1: { batting: [], bowling: [], extras: {w:0, nb:0, total:0}, fow: [], partnerships: [], oversHistory: [], commentary: [] },
        inn2: { batting: [], bowling: [], extras: {w:0, nb:0, total:0}, fow: [], partnerships: [], oversHistory: [], commentary: [] }
    };
    isSecondInnings = false;
    targetRuns = 0;
    
    // Inputs Clear
    document.getElementById('teamA').value = "Kings XI";
    document.getElementById('teamB').value = "Zalmi Stars";
}



function openGraphs() { 
    document.getElementById('graphsModal').classList.remove('hidden-section');
    if(typeof drawManhattanChart === "function") drawManhattanChart();
    if(typeof drawWormChart === "function") drawWormChart();
}

function openCommentary() {
    document.getElementById('commModal').classList.remove('hidden-section');
    switchCommTab(isSecondInnings ? 2 : 1);
}

function switchCommTab(innNum) {
    document.getElementById('commTab1').className = (innNum === 1) ? 'tab-btn active' : 'tab-btn';
    document.getElementById('commTab2').className = (innNum === 2) ? 'tab-btn active' : 'tab-btn';
    
    const list = document.getElementById('commList');
    list.innerHTML = "";
    
    const data = (innNum === 1) ? matchData.inn1.commentary : matchData.inn2.commentary;

    if (data.length === 0) {
        list.innerHTML = "<p style='text-align:center; padding:20px; color:#666;'>No balls bowled yet in this inning.</p>";
        return;
    }

    data.forEach(c => {
        const item = document.createElement('div');
        item.className = 'comm-item';
        item.innerHTML = `
            <div class="comm-ball" style="color:var(--neon-blue); font-weight:bold; width:50px;">${c.ball}</div>
            <div class="comm-text" style="color:#ddd; flex:1;">
                <span style="font-size:10px; color:#888; display:block;">${c.bowler} to ${c.bat}</span>
                ${c.text}
            </div>
        `;
        list.appendChild(item);
    });
}

function generateCommentaryText(runs, extraType, runsOffBat, isLegal) {
    let text = "";
    const bowler = inningsData.bowler.name;
    const striker = inningsData.striker.name;
    let ballNum = `${inningsData.completedOvers}.${inningsData.legalBalls}`;
    if (!isLegal) ballNum = `${inningsData.completedOvers}.${inningsData.legalBalls} (${extraType})`;

    if (runs === 'W') {
        text = `<b>OUT!</b> ${bowler} strikes! ${striker} is gone.`;
    } else if (extraType === 'WD') {
        text = `Wide ball by ${bowler}.`;
    } else if (extraType === 'NB') {
        text = `No Ball! Free hit coming up.`;
    } else if (runs === 4 || runsOffBat === 4) {
        text = `<b>FOUR!</b> ${striker} smashes it to the boundary!`;
    } else if (runs === 6 || runsOffBat === 6) {
        text = `<b>SIX!</b> Huge hit by ${striker} over the ropes!`;
    } else if (runs === 0) {
        text = `Dot ball. Good delivery by ${bowler}.`;
    } else {
        text = `${runs} runs taken by ${striker}.`;
    }

    const commObj = { ball: ballNum, text: text, bowler: bowler, bat: striker };
    if (isSecondInnings) matchData.inn2.commentary.unshift(commObj); 
    else matchData.inn1.commentary.unshift(commObj);
}

// --- GRAPHS ---
function drawManhattanChart() {
    const cvs = document.getElementById('manhattanCanvas');
    const ctx = cvs.getContext('2d');
    ctx.clearRect(0, 0, cvs.width, cvs.height);
    
    let data1 = matchData.inn1.oversHistory;
    let data2 = matchData.inn2.oversHistory;
    let totalOvers = matchSettings.overs || 20;
    
    const padding = 30;
    const chartW = cvs.width - padding * 2;
    const chartH = cvs.height - padding * 2;
    const barWidth = (chartW / totalOvers) / 2.5; 
    
    let maxRuns = 0;
    [...data1, ...data2].forEach(d => maxRuns = Math.max(maxRuns, d.runs));
    maxRuns = Math.max(maxRuns, 10); 
    
    function drawInningBars(data, color, offsetX) {
        data.forEach((d, i) => {
            let x = padding + (i * (chartW / totalOvers)) + offsetX;
            let barH = (d.runs / maxRuns) * chartH;
            let y = (cvs.height - padding) - barH;
            ctx.fillStyle = color;
            ctx.fillRect(x, y, barWidth, barH);
            if(d.wkts > 0) {
                ctx.beginPath();
                ctx.arc(x + barWidth/2, y - 8, 4, 0, Math.PI*2);
                ctx.fillStyle = "#ff003c";
                ctx.fill();
            }
        });
    }

    ctx.strokeStyle = "#333";
    ctx.fillStyle = "#aaa";
    ctx.font = "10px Arial";
    
    for(let i=0; i<=5; i++) {
        let val = Math.round((maxRuns/5)*i);
        let y = (cvs.height - padding) - ((val/maxRuns)*chartH);
        ctx.fillText(val, 5, y + 3);
        ctx.beginPath(); ctx.moveTo(padding, y); ctx.lineTo(cvs.width-padding, y); ctx.stroke();
    }
    for(let i=1; i<=totalOvers; i+=2) { 
        let x = padding + ((i-1) * (chartW / totalOvers)) + (chartW/totalOvers)/2;
        ctx.fillText(i, x, cvs.height - 5);
    }

    drawInningBars(data1, "#00f2ff", 5); 
    if(matchData.inn2.oversHistory.length > 0) {
        drawInningBars(data2, "#ff00ff", 5 + barWidth + 2); 
    }
}

function drawWormChart() {
    const cvs = document.getElementById('wormCanvas');
    const ctx = cvs.getContext('2d');
    ctx.clearRect(0, 0, cvs.width, cvs.height);
    
    let data1 = matchData.inn1.oversHistory;
    let data2 = matchData.inn2.oversHistory;
    let totalOvers = matchSettings.overs || 20;
    
    const padding = 30;
    const chartW = cvs.width - padding * 2;
    const chartH = cvs.height - padding * 2;
    
    let maxScore = 0;
    if(data1.length > 0) maxScore = Math.max(maxScore, data1[data1.length-1].cumRuns);
    if(data2.length > 0) maxScore = Math.max(maxScore, data2[data2.length-1].cumRuns);
    maxScore = Math.max(maxScore, 50);

    ctx.strokeStyle = "#333";
    ctx.beginPath();
    ctx.moveTo(padding, padding); ctx.lineTo(padding, cvs.height-padding); 
    ctx.lineTo(cvs.width-padding, cvs.height-padding); 
    ctx.stroke();

    function drawLine(data, color) {
        if(data.length === 0) return;
        ctx.beginPath();
        ctx.strokeStyle = color;
        ctx.lineWidth = 3;
        ctx.moveTo(padding, cvs.height - padding); 
        
        data.forEach((d, i) => {
            let x = padding + ((d.over) * (chartW / totalOvers)); 
            let y = (cvs.height - padding) - ((d.cumRuns / maxScore) * chartH);
            ctx.lineTo(x, y);
        });
        ctx.stroke();
        
        data.forEach((d, i) => {
            if(d.wkts > 0) {
                let x = padding + ((d.over) * (chartW / totalOvers));
                let y = (cvs.height - padding) - ((d.cumRuns / maxScore) * chartH);
                ctx.beginPath();
                ctx.arc(x, y, 4, 0, Math.PI*2);
                ctx.fillStyle = "#ff003c";
                ctx.fill();
            }
        });
    }

    drawLine(data1, "#00f2ff");
    drawLine(data2, "#ff00ff");
}

function recordOverStats() {
    let currentInningData = isSecondInnings ? matchData.inn2 : matchData.inn1;
    let runsInOver = 0;
    let wicketsInOver = 0;
    
    inningsData.thisOver.forEach(ball => {
        if (ball === 'W') {
            wicketsInOver++;
        } else if (typeof ball === 'string' && (ball.includes('w') || ball.includes('n'))) {
            runsInOver += parseInt(ball); 
        } else if (typeof ball === 'number') {
            runsInOver += ball;
        }
    });

    currentInningData.oversHistory.push({
        over: inningsData.completedOvers, 
        runs: runsInOver,
        wkts: wicketsInOver,
        cumRuns: inningsData.totalRuns
    });
}

// --- BOWLER SELECTION LOGIC ---
let previousBowlerName = ""; 

function loadBowlersForSelection() {
    const listContainer = document.getElementById('bowlerListContainer');
    listContainer.innerHTML = ""; 

    if(!bowlingTeamArr || bowlingTeamArr.length === 0) {
        listContainer.innerHTML = "<p style='color:white; padding:10px;'>No players found in Bowling Team.</p>";
        return;
    }
    
    bowlingTeamArr.forEach(player => {
        const div = document.createElement('div');
        div.className = 'player-option';
        div.innerText = player;

        if (player === previousBowlerName) {
            div.classList.add('disabled');
            div.innerHTML += " <small style='color:#ff003c; margin-left:5px;'>(Locked)</small>";
        } else {
            div.onclick = function() {
                selectNewBowler(player);
            };
        }
        listContainer.appendChild(div);
    });
}

function selectNewBowler(name) {
    let currentInningData = isSecondInnings ? matchData.inn2 : matchData.inn1;
    let existingBowler = currentInningData.bowling.find(b => b.name === name);
    if (existingBowler) {
        inningsData.bowler = {
            name: existingBowler.name,
            runsGiven: existingBowler.r,
            ballsBowled: existingBowler.o, 
            wickets: existingBowler.w,
            maidens: existingBowler.m
        };
    } else {
        inningsData.bowler = { name: name, runsGiven: 0, ballsBowled: 0, wickets: 0, maidens: 0 };
    }
    document.getElementById('bowlerModal').style.display = 'none';
    updateScoreboardUI();
}

function addNewBowlerFromPopup() {
    let newName = prompt("Enter New Bowler Name:");
    if (newName && newName.trim() !== "") {
        bowlingTeamArr.push(newName); 
        selectNewBowler(newName); 
    }
}

// --- UTILS ---
function declareInning() { if(confirm("End Innings?")) declareInningsEnd(); }
function endMatchForce() { if(confirm("End Match?")) declareMatchWinner('DEFENDING'); }

// ==========================================
// PART 5: HISTORY PAGE FUNCTIONS (MISSING PART)
// ==========================================

// 1. History Page Open Karna
function openHistoryPage() {
    // Home aur baqi sab pages chupao
    document.querySelector('.app-wrapper').style.display = 'none';
    document.querySelectorAll('.page-container').forEach(p => p.classList.add('hidden-section'));

    // History wala page dikhao
    const historyPage = document.getElementById('historyPage');
    if(historyPage) {
        historyPage.classList.remove('hidden-section');
        historyPage.style.display = 'block';
        renderHistoryList(); // List ko fresh load karo
    } else {
        console.error("History Page Element Not Found in HTML");
    }
}

// 2. History Page Band Karna (Back Button)
function closeHistoryPage() {
    const historyPage = document.getElementById('historyPage');
    if(historyPage) {
        historyPage.classList.add('hidden-section');
        historyPage.style.display = 'none'; // Safai se chupao
    }
    // Wapis Home Page dikhao
    document.querySelector('.app-wrapper').style.display = 'block';
    
    // Agar match chal raha tha to Scoreboard wapis lao, warna Team Selection
    if(inningsData && inningsData.totalRuns > 0) {
        document.getElementById('mainScoreboardPage').classList.remove('hidden-section');
    } else {
        // Agar match shuru nahi hua to Home screen (Hero section) dikhao
        // Kuch nahi karna, app-wrapper visible hai wo kafi hai
    }
}

// 3. List Render Karna (Saved Matches dikhana)
function renderHistoryList() {
    const list = JSON.parse(localStorage.getItem('cricBazHistory') || "[]");
    const container = document.getElementById('historyListContainer');
    
    // Purani list saaf karein
    container.innerHTML = "";

    if(list.length === 0) {
        container.innerHTML = "<div style='text-align:center; padding:50px; color:#666;'><i class='fa-solid fa-folder-open' style='font-size: 40px; margin-bottom:10px;'></i><p>No matches played yet.</p></div>";
        return;
    }

    list.forEach((match, index) => {
        const card = document.createElement('div');
        card.className = 'history-card';
        card.innerHTML = `
            <div style="display:flex; justify-content:space-between;">
                <span class="h-date">${match.date}</span>
                <button onclick="deleteHistoryItem(${index})" style="background:none; border:none; color:#ff003c; padding:5px;"><i class="fa-solid fa-trash"></i></button>
            </div>
            <div class="h-teams">${match.teams}</div>
            <div class="h-scores" style="color:#00f2ff; margin:5px 0; font-size:12px;">${match.summary}</div>
            <div class="h-result" style="color:#39ff14; font-weight:bold;">${match.result}</div>
            <button onclick="viewHistoryDetails(${index})" style="width:100%; margin-top:10px; padding:8px; background:rgba(0, 242, 255, 0.1); color:#00f2ff; border:1px solid #00f2ff; border-radius:5px; font-weight:bold;">VIEW SCORECARD</button>
        `;
        container.appendChild(card);
    });
}

// 4. Match Delete Karna
function deleteHistoryItem(index) {
    if(!confirm("Are you sure you want to delete this match?")) return;
    let list = JSON.parse(localStorage.getItem('cricBazHistory') || "[]");
    list.splice(index, 1); // List se remove karo
    localStorage.setItem('cricBazHistory', JSON.stringify(list)); // Wapis save karo
    renderHistoryList(); // List refresh karo
}

// 5. Match Details Dekhna (Read-Only Mode)
function viewHistoryDetails(index) {
    const list = JSON.parse(localStorage.getItem('cricBazHistory') || "[]");
    const match = list[index];
    if(!match?.details) { alert("Error: Match details not found."); return; }

    // Current live data ko temporary save karo (taake mix na ho)
    const tempInn1 = matchData.inn1;
    const tempInn2 = matchData.inn2;

    // History data load karo
    matchData.inn1 = match.details.inn1;
    matchData.inn2 = match.details.inn2;

    // Scorecard Modal kholo
    const modal = document.getElementById('fullScorecardModal');
    modal.classList.remove('hidden-section');
    switchScorecardTab(1); // Pehli inning dikhao

    // Close button ka logic badal do (sirf is waqt ke liye)
    // Jab user close karega, to wapis Live data restore hoga
    const closeBtn = document.querySelector('#fullScorecardModal .close-cross');
    
    // Purana listener hatane ke liye naya button banao
    const newBtn = closeBtn.cloneNode(true);
    closeBtn.parentNode.replaceChild(newBtn, closeBtn);
    
    newBtn.onclick = function() {
        modal.classList.add('hidden-section');
        // Wapis asli data restore karo
        matchData.inn1 = tempInn1;
        matchData.inn2 = tempInn2;
    };
}


// ==========================================
// MISSING UI FUNCTIONS FOR B/LB
// (Ye wo hissa hai jo Button dabane par Popup kholta hai)
// ==========================================

let currentBlbType = 'B'; // Default selection

// 1. Ye function Button click hone par chalta hai
function openByeLegByeModal() {
    const modal = document.getElementById('blbModal');
    if (modal) {
        modal.classList.remove('hidden-section');
        setBlbType('B'); // Reset to Bye
    } else {
        console.error("Error: blbModal HTML mein nahi mila!");
    }
}

// 2. Ye function Bye aur Leg Bye ke button ko highlight karta hai
function setBlbType(type) {
    currentBlbType = type;
    
    // UI Update
    const btnBye = document.getElementById('btnBye');
    const btnLb = document.getElementById('btnLegBye');

    if(btnBye && btnLb) {
        if (type === 'B') {
            btnBye.className = 'switch-btn active';
            btnBye.style.background = '#bd00ff'; btnBye.style.color = 'white';
            
            btnLb.className = 'switch-btn';
            btnLb.style.background = 'rgba(255,255,255,0.1)'; btnLb.style.color = '#aaa';
        } else {
            btnLb.className = 'switch-btn active';
            btnLb.style.background = '#bd00ff'; btnLb.style.color = 'white';
            
            btnBye.className = 'switch-btn';
            btnBye.style.background = 'rgba(255,255,255,0.1)'; btnBye.style.color = '#aaa';
        }
    }
}


// --- STEP 3 FIXED FUNCTION ---
function confirmBlbRuns(runs) {
    // 1. Modal band karen
    document.getElementById('blbModal').classList.add('hidden-section');
    
    // 2. Score update karen (Type: B ya LB)
    // Note: '0' is liye bheja kyunke ye bat se runs nahi hain
    processRun(runs, currentBlbType, 0);
    
    // 3. Commentary (Optional)
    let typeText = (currentBlbType === 'B') ? "Bye" : "Leg Bye";
    speakUrdu(`${runs} runs, ${typeText} ke zariye.`);
}

// ==========================================
// PART 7: FUN FEATURES - CELEBRATION (JASHAN)
// ==========================================

// Ye function dhamaka karega
function triggerCelebration(type) {
    let particleCount = 150;
    let colors = []; // Rang yahan decide honge

    if (type === 'W') {
        // Wicket: Laal aur Safed dhamaka (Danger feel)
        colors = ['#ff003c', '#ffffff'];
        particleCount = 200;
    } else if (type === '6') {
        // Sixer: Gold aur Neon Blue (Shahi feel)
        colors = ['#ffd700', '#00f2ff'];
        particleCount = 250;
    } else if (type === '4') {
         // Four: Green aur White (Classic feel)
         colors = ['#39ff14', '#f7f7f7'];
         particleCount = 150;
    } else {
        // Default multicolors (Agar koi aur wajah ho)
        colors = ['#ff0000', '#00ff00', '#0000ff', '#ffff00', '#00ffff'];
    }

    // --- DHAMAKA START! ---
    
    // Burst 1 (Foren)
    confetti({
        particleCount: particleCount,
        spread: 100, // Kitna phely ga
        origin: { y: 0.6 }, // Thora neeche se shuru ho
        colors: colors,
        zIndex: 9999 // Sab se upar nazar aye
    });

    // Burst 2 (1 Second baad - taake maza barqarar rahe)
    setTimeout(() => {
        confetti({ particleCount: particleCount * 0.8, spread: 120, origin: { y: 0.65 }, colors: colors, zIndex: 9999 });
    }, 1000);

    // Burst 3 (2 Second baad - Finale)
    setTimeout(() => {
        confetti({ particleCount: particleCount * 0.6, spread: 140, origin: { y: 0.7 }, colors: colors, zIndex: 9999 });
    }, 2000);
    
    // Total asar 3 second tak rahega.
}



    
// ==========================================
// PART 8: MATCH SCHEDULING SYSTEM (UPDATED)
// ==========================================

// 1. FAB (Plus Button) Logic
const fabBtn = document.querySelector('.fab');
if(fabBtn) {
    fabBtn.onclick = function() {
        const options = document.getElementById('fabOptions');
        this.classList.toggle('rotate-active');
        if(options.classList.contains('hidden-section')) {
            options.classList.remove('hidden-section');
        } else {
            options.classList.add('hidden-section');
        }
    };
}

function openScheduleModal() {
    document.getElementById('fabOptions').classList.add('hidden-section');
    if(fabBtn) fabBtn.classList.remove('rotate-active');
    document.getElementById('scheduleModal').classList.remove('hidden-section');
}

// 2. Save Schedule
function saveSchedule() {
    const tA = document.getElementById('schTeamA').value;
    const tB = document.getElementById('schTeamB').value;
    const date = document.getElementById('schDate').value;
    const ground = document.getElementById('schGround').value;

    if(!tA || !tB || !date) { alert("Team Names aur Date likhna zaroori hai!"); return; }

    const matchObj = {
        id: Date.now(),
        teamA: tA,
        teamB: tB,
        date: date,
        ground: ground || "Not Set"
    };

    let schedule = JSON.parse(localStorage.getItem('cricBazSchedule') || "[]");
    schedule.push(matchObj);
    localStorage.setItem('cricBazSchedule', JSON.stringify(schedule));

    document.getElementById('scheduleModal').classList.add('hidden-section');
    alert("Match Schedule ho gaya!");
    
    // Clear Inputs
    document.getElementById('schTeamA').value = "";
    document.getElementById('schTeamB').value = "";
    document.getElementById('schGround').value = "";
    
    // Refresh List if open
    if(!document.getElementById('scheduleListPage').classList.contains('hidden-section')) {
        renderScheduleList();
    }
}

// 3. Page Switching & Header Hiding Logic
const navLinks = document.querySelectorAll('.glass-nav a');

// Home Icon
navLinks[0].onclick = function() {
    switchPage('home');
    updateActiveNav(this);
};

// Calendar Icon
navLinks[1].onclick = function() {
    switchPage('schedule');
    updateActiveNav(this);
    renderScheduleList();
};

function switchPage(pageName) {
    // Hide All Main Sections
    document.querySelector('.hero-section').classList.add('hidden-section');
    document.querySelector('.stats-grid').classList.add('hidden-section');
    document.querySelector('.menu-grid').classList.add('hidden-section');
    document.getElementById('scheduleListPage').classList.add('hidden-section');
    
    // Header Visibility Control
    if(pageName === 'schedule') {
        document.body.classList.add('schedule-mode'); // CSS se Header chup jayega
        document.getElementById('scheduleListPage').classList.remove('hidden-section');
    } else {
        document.body.classList.remove('schedule-mode'); // Header wapis ayega
        document.querySelector('.hero-section').classList.remove('hidden-section');
        document.querySelector('.stats-grid').classList.remove('hidden-section');
        document.querySelector('.menu-grid').classList.remove('hidden-section');
    }
}

function updateActiveNav(btn) {
    navLinks.forEach(l => l.classList.remove('active'));
    btn.classList.add('active');
}

// 4. Render & Start Match Logic
function renderScheduleList() {
    const list = JSON.parse(localStorage.getItem('cricBazSchedule') || "[]");
    const container = document.getElementById('scheduledMatchesContainer');
    container.innerHTML = "";

    if(list.length === 0) {
        container.innerHTML = "<div style='text-align:center; padding:50px; color:#666;'><i class='fa-regular fa-calendar-xmark' style='font-size: 40px;'></i><p>No upcoming matches.</p></div>";
        return;
    }

    list.forEach((m, index) => {
        const d = new Date(m.date).toDateString();
        
        container.innerHTML += `
            <div class="sch-card">
                <div class="sch-header-strip">
                    <span class="sch-date"><i class="fa-regular fa-calendar"></i> ${d}</span>
                    <span class="sch-ground"><i class="fa-solid fa-location-dot"></i> ${m.ground}</span>
                </div>
                
                <div class="sch-teams-box">
                    <span class="sch-team-name" style="color:#00f2ff">${m.teamA}</span>
                    <span class="sch-vs">VS</span>
                    <span class="sch-team-name" style="color:#bd00ff">${m.teamB}</span>
                </div>

                <button class="start-match-btn" onclick="startScheduledMatch(${index})">
                    START SCORING <i class="fa-solid fa-arrow-right"></i>
                </button>

                <button class="delete-sch-btn" onclick="deleteSchedule(${index})">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </div>
        `;
    });
}

// --- MAIN FEATURE: START MATCH FROM SCHEDULE ---
function startScheduledMatch(index) {
    const list = JSON.parse(localStorage.getItem('cricBazSchedule') || "[]");
    const match = list[index];

    if(!match) return;

    if(!confirm(`Start Match: ${match.teamA} vs ${match.teamB}?`)) return;

    // 1. Data Inject karo (Taake User ko dobara type na karna pare)
    document.getElementById('teamA').value = match.teamA;
    document.getElementById('teamB').value = match.teamB;
    
    // Ground bhi pre-fill karo (Rules page k liye)
    document.getElementById('groundName').value = match.ground;

    // 2. Schedule Page Chupao
    document.body.classList.remove('schedule-mode'); // Header wapis lao
    document.getElementById('scheduleListPage').classList.add('hidden-section');
    document.querySelector('.app-wrapper').style.display = 'none'; // Home wrapper chupao

    // 3. Seedha Squad Page par Jao (Team Selection Skip)
    document.getElementById('squadPage').classList.remove('hidden-section');
    
    // 4. Squad Logic Initialize karo
    playersA = []; // Purana data saaf
    playersB = [];
    setupSquadUI('A'); // Team A ka squad maango
}

function deleteSchedule(index) {
    if(!confirm("Delete this match?")) return;
    let list = JSON.parse(localStorage.getItem('cricBazSchedule') || "[]");
    list.splice(index, 1);
    localStorage.setItem('cricBazSchedule', JSON.stringify(list));
    renderScheduleList();
}

// --- DUCK ROAST LOGIC ---
function triggerDuckRoast() {
    // 1. Modal dikhao
    const modal = document.getElementById('duckModal');
    modal.classList.remove('hidden-section');

    // 2. Funny Commentary (Existing speakUrdu use karega)
    if(typeof speakUrdu === 'function') {
        speakUrdu("Oye hoye! Duck pe out! Roasted!");
    }

    // 3. Fire Confetti (Agar library load hai)
    if(typeof confetti === 'function') {
        confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#ff0000', '#ffae00'], // Fire colors
            zIndex: 3001
        });
    }

    // 4. 3 Seconds baad khud band ho jaye
    setTimeout(() => {
        modal.classList.add('hidden-section');
    }, 3000);
}

/* --- FULL SCREEN LOGIC --- */
function triggerFullScreen() {
    let elem = document.documentElement;
    if (elem.requestFullscreen) {
        elem.requestFullscreen().catch(err => console.log("Full screen blocked by browser"));
    } else if (elem.webkitRequestFullscreen) { /* Safari/Chrome on iOS */
        elem.webkitRequestFullscreen();
    } else if (elem.msRequestFullscreen) { /* IE/Edge */
        elem.msRequestFullscreen();
    }
}

// --- CUSTOM GRAPH DRAWING FOR SCORECARD ---

function drawCustomManhattan(cvs, historyData) {
    if(!cvs || !historyData) return;
    const ctx = cvs.getContext('2d');
    ctx.clearRect(0, 0, cvs.width, cvs.height);
    
    // Config
    const padding = 20;
    const chartW = cvs.width - padding * 2;
    const chartH = cvs.height - padding * 2;
    let totalOvers = matchSettings.overs || 20;
    if(historyData.length > totalOvers) totalOvers = historyData.length;

    const barWidth = (chartW / totalOvers) / 1.5; 

    // Max Runs nikalo scaling k liye
    let maxRuns = 10;
    historyData.forEach(d => maxRuns = Math.max(maxRuns, d.runs));

    // Bars Draw Karo
    historyData.forEach((d, i) => {
        let x = padding + (i * (chartW / totalOvers));
        let barH = (d.runs / maxRuns) * chartH;
        let y = (cvs.height - padding) - barH;

        // Bar Color (Green)
        ctx.fillStyle = "#39ff14";
        ctx.fillRect(x, y, barWidth, barH);

        // Wicket Dot
        if(d.wkts > 0) {
            ctx.beginPath();
            ctx.arc(x + barWidth/2, y - 5, 3, 0, Math.PI*2);
            ctx.fillStyle = "#ff003c";
            ctx.fill();
        }
    });

    // Base Line
    ctx.strokeStyle = "#555";
    ctx.beginPath();
    ctx.moveTo(padding, cvs.height - padding);
    ctx.lineTo(cvs.width - padding, cvs.height - padding);
    ctx.stroke();
}

function drawCustomWorm(cvs, data1, data2) {
    if(!cvs) return;
    const ctx = cvs.getContext('2d');
    ctx.clearRect(0, 0, cvs.width, cvs.height);

    const padding = 20;
    const chartW = cvs.width - padding * 2;
    const chartH = cvs.height - padding * 2;
    let totalOvers = matchSettings.overs || 20;
    
    // Scaling
    let maxScore = 50;
    if(data1.length > 0) maxScore = Math.max(maxScore, data1[data1.length-1].cumRuns);
    if(data2.length > 0) maxScore = Math.max(maxScore, data2[data2.length-1].cumRuns);

    // Grid Box
    ctx.strokeStyle = "#444";
    ctx.lineWidth = 1;
    ctx.strokeRect(padding, padding, chartW, chartH);

    // Helper to draw line
    function drawLine(data, color) {
        if(!data || data.length === 0) return;
        ctx.beginPath();
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.moveTo(padding, cvs.height - padding); // Start at 0,0

        data.forEach((d) => {
            let x = padding + ((d.over) * (chartW / totalOvers)); 
            let y = (cvs.height - padding) - ((d.cumRuns / maxScore) * chartH);
            ctx.lineTo(x, y);
        });
        ctx.stroke();
    }

    drawLine(data1, "#00f2ff"); // Inn 1 (Blue)
    drawLine(data2, "#ff00ff"); // Inn 2 (Purple)
}

/* --- CLOSE SCHEDULE PAGE LOGIC --- */
function closeSchedulePage() {
    // 1. Schedule Page Chupao
    document.getElementById('scheduleListPage').classList.add('hidden-section');
    
    // 2. Header wapis lao (Agar chupaya tha)
    document.body.classList.remove('schedule-mode');

    // 3. Home Screen Elements Wapis Dikhao
    document.querySelector('.hero-section').classList.remove('hidden-section');
    document.querySelector('.stats-grid').classList.remove('hidden-section');
    document.querySelector('.menu-grid').classList.remove('hidden-section');
    document.querySelector('.app-wrapper').style.display = 'block';

    // 4. Bottom Navbar par 'Home' icon ko Active karo
    const navLinks = document.querySelectorAll('.glass-nav a');
    navLinks.forEach(l => l.classList.remove('active'));
    if(navLinks[0]) navLinks[0].classList.add('active');
}

// ==========================================
// PART: THIRD UMPIRE & SHARING LOGIC
// ==========================================

// --- 1. THIRD UMPIRE LOGIC ---
function startThirdUmpireProcess(callbackSuccess) {
    const modal = document.getElementById('thirdUmpireModal');
    const decisionText = document.getElementById('umpireDecisionText');
    const pendingText = document.querySelector('.pending-text');
    
    // Reset UI
    modal.classList.remove('hidden-section');
    decisionText.innerText = "";
    decisionText.classList.remove('reveal-decision');
    pendingText.innerText = "DECISION PENDING...";
    
    // Commentary for Suspense
    if(typeof speakUrdu === 'function') {
        speakUrdu("Third Umpire ki taraf ishara... Faisla anay wala hai...");
    }

    // 3 Second ka suspense (Red lights flash karengi)
    setTimeout(() => {
        // Result dikhao
        pendingText.innerText = "DECISION IS...";
        decisionText.innerText = "OUT";
        decisionText.classList.add('reveal-decision'); // Zoom effect
        
        // Final Commentary
        if(typeof speakUrdu === 'function') speakUrdu("Aur ye OUT hain! Pavilion wapis jana hoga.");
        
        // 2 Second baad band karo aur asal wicket process karo
        setTimeout(() => {
            modal.classList.add('hidden-section');
            callbackSuccess(); // Wapis main function chalao
        }, 2000);

    }, 3000);
}

// --- SHARE BUTTON (COMING SOON) ---
function takeScreenshot() {
    // Sirf alert show karega
    alert("📢 COMING SOON!\n\nThis feature (Share Scorecard) is under development. Stay tuned for the next update!");
}

// ==========================================
// ABOUT & PROFILE NAVIGATION
// ==========================================

// 1. Open Menu Modal
function openProfileMenu() {
    // Pehle check karein agar 'profileMenuModal' exist karta hai
    const menu = document.getElementById('profileMenuModal');
    if(menu) {
        menu.classList.remove('hidden-section');
    }
}

// 2. Open About Page (Menu band karke Page kholo)
function openAboutPage() {
    closeAnyModal('profileMenuModal'); // Menu band
    
    // Header chupa do (full screen feel ke liye)
    document.querySelector('.app-wrapper').style.display = 'none';
    
    // About page kholo
    const page = document.getElementById('aboutPage');
    if(page) page.classList.remove('hidden-section');
}

// 3. Close About Page (Back Button)
function closeAboutPage() {
    document.getElementById('aboutPage').classList.add('hidden-section');
    
    // Wapis Home screen dikhao
    document.querySelector('.app-wrapper').style.display = 'block';
}

// 4. Dummy Share Function
function shareApp() {
    if (navigator.share) {
        navigator.share({
            title: 'ScoreBaz Pro',
            text: 'Check out this awesome Cricket Scoring App made by Anas!',
            url: window.location.href
        }).catch(console.error);
    } else {
        alert("Link copied to clipboard!");
    }
}

// ==========================================
// FIX FOR ZERO RUNS IN HISTORY
// ==========================================
function syncCurrentBattersToHistory() {
    // Check karein konsi inning chal rahi hai
    let currentInningData = isSecondInnings ? matchData.inn2 : matchData.inn1;

    // 1. STRIKER ka data sync karein
    let s = currentInningData.batting.find(p => p.name === inningsData.striker.name);
    if(s) {
        s.runs = inningsData.striker.runs;
        s.balls = inningsData.striker.balls;
        s.fours = inningsData.striker.fours;
        s.sixes = inningsData.striker.sixes;
        // Agar out nahi hua to status confirm karein
        if(s.status !== 'out') s.status = 'not out';
    }

    // 2. NON-STRIKER ka data sync karein
    let ns = currentInningData.batting.find(p => p.name === inningsData.nonStriker.name);
    if(ns) {
        ns.runs = inningsData.nonStriker.runs;
        ns.balls = inningsData.nonStriker.balls;
        ns.fours = inningsData.nonStriker.fours;
        ns.sixes = inningsData.nonStriker.sixes;
        if(ns.status !== 'out') ns.status = 'not out';
    }
}

// ==========================================
// TOURNAMENT COMING SOON
// ==========================================
function showTournamentComingSoon() {
    // 1. Menu Chupao
    document.getElementById('fabOptions').classList.add('hidden-section');
    const fabBtn = document.querySelector('.fab');
    if(fabBtn) fabBtn.classList.remove('rotate-active');

    // 2. Message Dikhao
    alert("🏆 TOURNAMENT MODE\n\n🚧 Feature Under Development!\n\nJald hi aap poori League, Series aur Knockout Tournaments yahan organize kar sakenge.");
}

// --- SMART COMMENTARY ENGINE ---
 function playSmartCommentary(eventType) { 
 // 1. Check agar Mute hai
  if (!isCommentaryOn) return; // 2. Event ke hisaab se list uthao 
  const list = commDialogues[eventType] || commDialogues['NORMAL']; // 3. Random Dialogue select karo
   const randomPick = list[Math.floor(Math.random() * list.length)]; // 4. Bolne ka function
    speakNow(randomPick.text, randomPick.pitch, randomPick.rate); } function speakNow(text, pitchVal, rateVal) { if (!('speechSynthesis' in window)) return; // Purani baat cancel karo taake overlap na ho
     window.speechSynthesis.cancel(); const utterance = new SpeechSynthesisUtterance(text); // Voices Load Logic (Android/iOS fix)
      let voices = window.speechSynthesis.getVoices(); // Koshish karo Hindi/Indian English voice dhoondne ki
       let preferredVoice = voices.find(v => v.lang.includes('hi') || v.lang.includes('IN')); if(preferredVoice) utterance.voice = preferredVoice;
        // --- MAGIC IS HERE (Pitch se Male/Female banana) ---
        // Pitch 0.8 - 1.0 = Male / Serious // Pitch 1.2 - 1.5 = Female / Funny / Cartoonish
         utterance.pitch = pitchVal; utterance.rate = rateVal; // Speed // Error handling
          utterance.onerror = function(e) { console.log("Audio Error", e); }; // Speak!
           window.speechSynthesis.speak(utterance); }
           
           // ========================================== // ERROR FIX: BACKWARD COMPATIBILITY // ========================================== // Ye function purane code ko crash hone se bachayega
            function speakUrdu(text) { // Agar naya system available hai to usay use karo 
            if (typeof speakNow === 'function') { speakNow(text, 1, 1); // Normal pitch aur speed 
            } // Agar nahi, to simple tarike se bolo 
            else if ('speechSynthesis' in window) { const utterance = new SpeechSynthesisUtterance(text); window.speechSynthesis.speak(utterance); } }