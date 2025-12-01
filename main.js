import { AudioEngine } from './audio.js';
import { generateTrackData, generateAlbumArt, checkModeration } from './generator.js';

const audioEngine = new AudioEngine();

// UI Elements
const promptInput = document.getElementById('prompt-input');
const styleInput = document.getElementById('style-input');
const instrumentsInput = document.getElementById('instruments-input');
const referenceInput = document.getElementById('reference-input');
const durationInput = document.getElementById('duration-input');
const durationDisplay = document.getElementById('duration-display');
const creativityInput = document.getElementById('creativity-input');
const generateBtn = document.getElementById('generate-btn');
const playBtn = document.getElementById('play-btn');
const stopBtn = document.getElementById('stop-btn');
const downloadBtn = document.getElementById('download-btn');
const soundBankBtn = document.getElementById('sound-bank-btn');
const soundBankWindow = document.querySelector('.sound-bank-window');
const closeBankBtn = document.getElementById('close-bank-btn');
const instrumentList = document.getElementById('instrument-list');
const volumeSlider = document.getElementById('volume-control');
const consoleLog = document.getElementById('console-log');
const albumArt = document.getElementById('album-art');
const artShapes = document.getElementById('art-shapes');
const bassBorder = document.getElementById('bass-border');
const placeholderArt = document.getElementById('placeholder-art');
const artModal = document.getElementById('art-modal');
const artModalImg = document.getElementById('art-modal-img');
const loadingOverlay = document.getElementById('loading-overlay');
const progressBar = document.getElementById('progress-bar');
const loadingText = document.getElementById('loading-text');
const statusIndicator = document.getElementById('status-indicator');
const visualizerCanvas = document.getElementById('visualizer');
const visualizerCtx = visualizerCanvas.getContext('2d');
const trackTime = document.getElementById('track-time');
const trackTitle = document.getElementById('track-title');
const networkList = document.getElementById('network-list');
const reverbToggle = document.getElementById('reverb-toggle');
const cursorToggle = document.getElementById('cursor-toggle');
const timelineInput = document.getElementById('timeline-input');
const timelineDisplay = document.getElementById('timeline-display');
const artStyleInput = document.getElementById('art-style-input');
const qualityInput = document.getElementById('quality-input');
const lyricsRadios = document.getElementsByName('lyrics-mode');
const lyricsInput = document.getElementById('lyrics-input');
const voiceIdInput = document.getElementById('voice-id-input');
const testVoiceBtn = document.getElementById('test-voice-btn');
const cursorContainer = document.createElement('div');
cursorContainer.id = 'cursor-container';
document.body.appendChild(cursorContainer);

// Timeline Logic
timelineInput.addEventListener('input', (e) => {
    timelineDisplay.innerText = e.target.value;
});

// Lyrics UI Logic
lyricsRadios.forEach(radio => {
    radio.addEventListener('change', (e) => {
        if (e.target.value === 'manual') {
            lyricsInput.classList.remove('hidden');
        } else {
            lyricsInput.classList.add('hidden');
        }
    });
});

// Auto-switch to AI Lyrics if Voice ID is entered
voiceIdInput.addEventListener('input', () => {
    if (voiceIdInput.value.trim().length > 0) {
        const noneRadio = document.getElementById('lyrics-none');
        if (noneRadio.checked) {
            document.getElementById('lyrics-ai').checked = true;
        }
    }
});

testVoiceBtn.addEventListener('click', async () => {
    const vid = voiceIdInput.value.trim();
    if(!vid) { alert("Enter a Voice ID first."); return; }
    
    testVoiceBtn.disabled = true;
    testVoiceBtn.innerText = "...";
    
    try {
        audioEngine.init();
        if(audioEngine.ctx.state === 'suspended') audioEngine.ctx.resume();
        
        const ttsRes = await websim.textToSpeech({
            text: "Gemini Audio System: Voice Protocol Active.",
            voice: vid,
            model_id: "eleven_turbo_v2_5",
            voice_settings: {
                stability: 0.5,
                similarity_boost: 0.8
            }
        });
        const resp = await fetch(ttsRes.url);
        const arrayBuffer = await resp.arrayBuffer();
        const audioBuffer = await audioEngine.ctx.decodeAudioData(arrayBuffer);
        
        const source = audioEngine.ctx.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(audioEngine.masterGain); 
        source.start();
        
    } catch(e) {
        alert("Voice ID Invalid or API Error: " + e.message);
    }
    
    testVoiceBtn.disabled = false;
    testVoiceBtn.innerText = "Test";
});

// Title Editing Logic
trackTitle.addEventListener('input', (e) => {
  if (currentSongData) {
    // Allow letters, symbols, spaces. 
    currentSongData.title = e.target.value;
  }
});

// Visualizer State
let visualizerPeaks = new Array(64).fill(4);
let visualizerPeakCaps = new Array(64).fill(4);
let visualizerMode = 0; // 0: Bars, 1: Wave, 2: Circle, 3: Retro TV

// Visualizer Theme State
let currentTheme = {
  primary: '#00ff00',
  secondary: 'rgba(0, 255, 0, 0.2)',
  background: '#001100'
};

// Update Duration Display
durationInput.addEventListener('input', (e) => {
  const val = e.target.value;
  durationDisplay.innerText = val === "0" ? "Short" : `${val}m`;
});

// Toggle Visualizer Mode
visualizerCanvas.style.cursor = 'pointer';
visualizerCanvas.title = 'Click to change visualizer mode';
visualizerCanvas.addEventListener('click', (e) => {
    e.stopPropagation(); // Prevent bubbling to album art container
    visualizerMode = (visualizerMode + 1) % 4;
    // Brief visual feedback
    const modes = ["Spectrum Bars", "Oscilloscope", "Circular Realm", "Hypno-TV"];
    statusIndicator.innerText = `Viz: ${modes[visualizerMode]}`;
});

// Multiplayer / Network State
const room = new WebsimSocket();
let isRoomConnected = false;
let localSongCache = {};

function loadSongCache() {
  try {
    const cached = localStorage.getItem('gemini_network_cache');
    if (cached) localSongCache = JSON.parse(cached);
  } catch (e) { console.error("Cache Load Error", e); }
}

function saveSongCache() {
  try {
    // Limit cache to 50 items to prevent storage quota issues
    const keys = Object.keys(localSongCache);
    if (keys.length > 50) {
      const sorted = keys.sort((a,b) => localSongCache[b].timestamp - localSongCache[a].timestamp);
      const pruned = {};
      sorted.slice(0, 50).forEach(k => pruned[k] = localSongCache[k]);
      localSongCache = pruned;
    }
    localStorage.setItem('gemini_network_cache', JSON.stringify(localSongCache));
  } catch (e) { console.error("Cache Save Error", e); }
}

// Cursor Logic - Optimized with Interpolation
let lastCursorUpdate = 0;
const cursorState = {}; // { id: { el, x, y, nX, nY } }

document.addEventListener('mousemove', (e) => {
  if (!isRoomConnected || !cursorToggle.checked) return;
  
  const now = Date.now();
  if (now - lastCursorUpdate < 50) return; // 50ms throttle (20fps updates)
  lastCursorUpdate = now;

  room.updatePresence({
    cursor: {
      x: e.clientX / window.innerWidth,
      y: e.clientY / window.innerHeight
    }
  });
});

// Render Loop for Smoothness
function renderCursorsFrame() {
  const smoothing = 0.15; // Smooth factor (Lower = smoother/slower)
  const w = window.innerWidth;
  const h = window.innerHeight;

  for (const id in cursorState) {
    const cursor = cursorState[id];
    if (!cursor.el) continue;
    
    // Target pixel coordinates (Recalculated per frame for resizing support)
    const targetX = cursor.nX * w;
    const targetY = cursor.nY * h;
    
    // Linear Interpolation (Lerp)
    cursor.x += (targetX - cursor.x) * smoothing;
    cursor.y += (targetY - cursor.y) * smoothing;
    
    cursor.el.style.transform = `translate(${cursor.x}px, ${cursor.y}px)`;
  }
  requestAnimationFrame(renderCursorsFrame);
}
requestAnimationFrame(renderCursorsFrame);

function updateRemoteCursors() {
  const peers = room.peers;
  const presence = room.presence;
  const myId = room.clientId;
  const activeIds = new Set();

  // Update Targets or Create
  Object.keys(peers).forEach(id => {
    if (id === myId) return;

    const peerPres = presence[id];
    if (!peerPres || !peerPres.cursor) return;

    activeIds.add(id);
    
    if (!cursorState[id]) {
      // New Cursor
      const el = document.createElement('div');
      el.className = 'multiplayer-cursor';
      const username = peers[id].username || "Anon";
      el.innerHTML = `
        <img src="cursor.png" class="cursor-icon">
        <div class="cursor-name">${username}</div>
      `;
      cursorContainer.appendChild(el);
      
      cursorState[id] = {
        el: el,
        x: peerPres.cursor.x * window.innerWidth, // Start at target
        y: peerPres.cursor.y * window.innerHeight,
        nX: peerPres.cursor.x,
        nY: peerPres.cursor.y
      };
    } else {
      // Update Target (Normalized)
      cursorState[id].nX = peerPres.cursor.x;
      cursorState[id].nY = peerPres.cursor.y;
    }
  });

  // Cleanup Stale Cursors
  Object.keys(cursorState).forEach(id => {
    if (!activeIds.has(id)) {
      if (cursorState[id].el) cursorState[id].el.remove();
      delete cursorState[id];
    }
  });
}

// Track Data
let currentSongData = null;
let currentVoiceBuffers = []; // Store generated voice buffers
let currentSongShareCount = 0;
let startTime = 0;
let animationFrameId;

// Logger
function log(msg) {
  consoleLog.value += `\n> ${msg}`;
  consoleLog.scrollTop = consoleLog.scrollHeight;
}

// State Management
function setLoading(isLoading) {
  if (isLoading) {
    loadingOverlay.classList.remove('hidden');
    generateBtn.disabled = true;
    promptInput.disabled = true;
    downloadBtn.disabled = true;
    soundBankBtn.disabled = true;
    statusIndicator.innerText = "Processing...";
    progressBar.style.width = "0%";
  } else {
    loadingOverlay.classList.add('hidden');
    generateBtn.disabled = false;
    promptInput.disabled = false;
    downloadBtn.disabled = false;
    soundBankBtn.disabled = false;
    statusIndicator.innerText = "Ready";
  }
}

// Sound Bank Logic
// Add small handlers to toggle bottom sheets for Android-like behavior
const hamburgerBtn = document.getElementById('hamburger-btn');
const networkWindowEl = document.querySelector('.network-window');
hamburgerBtn && hamburgerBtn.addEventListener('click', () => {
  // Toggle network bottom sheet
  networkWindowEl.classList.toggle('hidden');
});

const closeNetworkBtn = document.getElementById('close-network-btn');
if (closeNetworkBtn) closeNetworkBtn.addEventListener('click', () => {
  networkWindowEl.classList.add('hidden');
});

// Make sound bank open as bottom sheet (already used)
soundBankBtn.addEventListener('click', () => {
  soundBankWindow.classList.remove('hidden');
  renderInstrumentList();
});

// Close bank uses same button (already exists)
closeBankBtn.addEventListener('click', () => {
  soundBankWindow.classList.add('hidden');
});

// Album Art Preview
albumArt.addEventListener('click', () => {
  if (albumArt.src && !albumArt.classList.contains('hidden')) {
    artModalImg.src = albumArt.src;
    artModal.classList.remove('hidden');
  }
});

artModal.addEventListener('click', () => {
  artModal.classList.add('hidden');
});

function renderInstrumentList() {
  if (instrumentList.children.length > 0) return;

  audioEngine.init(); // Ensure audio context is ready
  
  // Helper to ensure audio is awake and unmuted for previews
  const wakeAudio = () => {
    if (audioEngine.ctx.state === 'suspended') audioEngine.ctx.resume();
    // Unmute if previously stopped (stop() mutes master gain)
    if (audioEngine.masterGain) {
         audioEngine.masterGain.gain.cancelScheduledValues(0);
         audioEngine.masterGain.gain.setValueAtTime(audioEngine.currentVolume, audioEngine.ctx.currentTime);
    }
  };
  
  audioEngine.presets.forEach(preset => {
    const div = document.createElement('div');
    div.className = 'instrument-item';
    div.innerHTML = `
      <span class="inst-id">${preset.id}</span>
      <span class="inst-name">${preset.name}</span>
      <div class="preview-actions">
        <button class="preview-btn arp-btn" title="Play Arpeggio">Arp</button>
        <button class="preview-btn note-btn" title="Play Single Note">Note</button>
      </div>
    `;
    
    const arpBtn = div.querySelector('.arp-btn');
    arpBtn.onclick = () => {
      wakeAudio();
      const now = audioEngine.ctx.currentTime;
      // Play C Major Arpeggio to test
      audioEngine.playNote(261.63, now, 0.15, preset.id, 0.5); // C4
      audioEngine.playNote(329.63, now + 0.15, 0.15, preset.id, 0.5); // E4
      audioEngine.playNote(392.00, now + 0.3, 0.3, preset.id, 0.5); // G4
    };

    const noteBtn = div.querySelector('.note-btn');
    noteBtn.onclick = () => {
      wakeAudio();
      const now = audioEngine.ctx.currentTime;
      // Play single long note (C4)
      audioEngine.playNote(261.63, now, 1.0, preset.id, 0.5);
    };
    
    instrumentList.appendChild(div);
  });
}

// Initialize Network
async function initNetwork() {
  try {
    loadSongCache(); // Load local history first

    await room.initialize();
    isRoomConnected = true;
    
    room.subscribeRoomState((state) => {
      if (state.sharedSongs) {
        // Merge shared songs into local cache for persistence
        for (const [key, val] of Object.entries(state.sharedSongs)) {
          if (val === null) {
            delete localSongCache[key];
          } else {
            localSongCache[key] = val;
          }
        }
        saveSongCache();
      }
      renderSharedSongs(localSongCache);
    });

    // Re-render on presence update to ensure admin rights are applied when user info loads
    room.subscribePresence(() => {
        renderSharedSongs(localSongCache);
        updateRemoteCursors();
    });

    // Initial render from room state + cache
    if (room.roomState.sharedSongs) {
      Object.assign(localSongCache, room.roomState.sharedSongs);
      saveSongCache();
    }
    
    renderSharedSongs(localSongCache);
    
    log("Network: Connected to Gemini Net.");
  } catch (e) {
    console.error("Network init failed", e);
    // Offline / Fallback mode
    renderSharedSongs(localSongCache);
    const offlineMsg = document.createElement('div');
    offlineMsg.className = 'network-status';
    offlineMsg.style.color = '#ff4444';
    offlineMsg.innerText = 'Offline Mode - Showing Local History';
    networkList.prepend(offlineMsg);
  }
}

// Helper: Rate Limit Check (5 uploads per 8 mins)
function checkRateLimit() {
  const RATE_LIMIT_WINDOW = 8 * 60 * 1000; // 8 minutes
  const MAX_UPLOADS = 5;
  
  let history = [];
  try {
    const stored = localStorage.getItem('gemini_upload_history');
    if (stored) history = JSON.parse(stored);
  } catch (e) { console.error(e); }

  const now = Date.now();
  // Filter out old timestamps
  history = history.filter(t => now - t < RATE_LIMIT_WINDOW);
  
  if (history.length >= MAX_UPLOADS) {
    const oldest = history[0];
    const waitTime = Math.ceil((RATE_LIMIT_WINDOW - (now - oldest)) / 1000);
    return { allowed: false, wait: waitTime };
  }
  
  return { allowed: true, history };
}

function recordUpload() {
  const { history } = checkRateLimit();
  if (history) {
    history.push(Date.now());
    localStorage.setItem('gemini_upload_history', JSON.stringify(history));
  }
}

// Render Logic (No XSS)
function renderSharedSongs(songsMap) {
  networkList.innerHTML = '';
  
  const currentUserObj = (isRoomConnected && room.peers[room.clientId]) || {};
  const currentUser = currentUserObj.username || "Guest";
  const isAdmin = currentUser === '@R3D_B0T' || currentUser === 'R3D_B0T';
  
  if (isAdmin) {
      const adminHeader = document.createElement('div');
      adminHeader.style.cssText = "background:#aa0000; color:white; font-size:10px; padding:2px; text-align:center; font-weight:bold; margin-bottom:4px;";
      adminHeader.innerText = "ADMIN ACCESS GRANTED";
      networkList.appendChild(adminHeader);
  }
  
  const songs = Object.values(songsMap).filter(s => s).sort((a, b) => b.timestamp - a.timestamp);
  
  if (songs.length === 0 && !isAdmin) {
    networkList.innerHTML = '<div class="network-status">No shared tracks yet.</div>';
    return;
  }

  songs.forEach(song => {
    const item = document.createElement('div');
    item.className = 'song-item';
    
    const header = document.createElement('div');
    header.className = 'song-header';
    
    const titleSpan = document.createElement('span');
    titleSpan.innerText = song.title.length > 20 ? song.title.substring(0,20) + '...' : song.title;
    header.appendChild(titleSpan);
    
    const authorDiv = document.createElement('div');
    authorDiv.className = 'song-author';
    authorDiv.innerText = `by ${song.author}`;
    
    const metaDiv = document.createElement('div');
    metaDiv.className = 'song-meta';
    const timeAgo = Math.floor((Date.now() - song.timestamp) / 60000);
    metaDiv.innerText = `${timeAgo < 1 ? 'Just now' : timeAgo + 'm ago'}`;

    const actionsDiv = document.createElement('div');
    actionsDiv.className = 'song-actions';
    
    const isOwner = song.authorId === room.clientId;

    if (isAdmin || isOwner) {
      const delBtn = document.createElement('button');
      delBtn.innerText = 'DEL';
      delBtn.style.color = '#fff';
      delBtn.style.background = isAdmin ? '#aa0000' : '#d9534f'; 
      delBtn.style.fontWeight = 'bold';
      delBtn.title = isOwner ? 'Delete your song' : 'Admin Delete';
      delBtn.onclick = async () => {
        const confirmMsg = isOwner 
            ? `Delete your track "${song.title}"?` 
            : `Admin: Delete "${song.title}" by ${song.author}?`;

        if (confirm(confirmMsg)) {
           try {
             await room.updateRoomState({
               sharedSongs: { [song.id]: null }
             });
             delete localSongCache[song.id]; // Optimistic update
             renderSharedSongs(localSongCache);
           } catch(e) { console.error("Delete failed", e); }
        }
      };
      actionsDiv.appendChild(delBtn);
    }
    
    const playSharedBtn = document.createElement('button');
    playSharedBtn.innerText = 'Listen';
    playSharedBtn.onclick = () => {
      log(`Network: Receiving ${song.title}...`);
      audioEngine.stop();
      
      // Load data into main player context
      currentSongData = song.data;
      
      // Update UI
      if (trackTitle) trackTitle.value = currentSongData.title;
      document.getElementById('track-bpm').value = currentSongData.bpm;

      // Set visualizer theme based on loaded song data (if available) or default
      updateVisualizerTheme(currentSongData.visual_art_prompt + " " + (currentSongData.emotion || ""));
      
      // Attempt to load art if present (visual_art_prompt is in data usually, but we don't re-gen art to save time/api)
      // We just use placeholder
      albumArt.classList.add('hidden');
      placeholderArt.classList.remove('hidden');
      
      audioEngine.playSong(currentSongData);
      statusIndicator.innerText = "Streaming";
      startTime = Date.now();
      drawVisualizer();
      
      playBtn.disabled = false;
      stopBtn.disabled = false;
      downloadBtn.disabled = false;
    };

    actionsDiv.appendChild(playSharedBtn);
    
    item.appendChild(header);
    item.appendChild(authorDiv);
    item.appendChild(metaDiv);
    item.appendChild(actionsDiv);
    
    networkList.appendChild(item);
  });
}


// Generate Flow
generateBtn.addEventListener('click', async () => {
  const prompt = promptInput.value;
  const style = styleInput.value;
  const instrumentIds = instrumentsInput.value;
  const referenceSong = referenceInput.value;
  const durationVal = durationInput.value;
  const durationLabel = durationVal === "0" ? "Short (30s)" : `${durationVal} minutes`;
  const creativity = creativityInput.value;
  
  // New Options
  const timelineYear = timelineInput.value;
  const quality = qualityInput.value;
  const artStyle = artStyleInput.value;
  
  let lyricsMode = 'none';
  for(const r of lyricsRadios) if(r.checked) lyricsMode = r.value;
  const lyricsText = lyricsInput.value;
  const voiceId = voiceIdInput.value.trim();

  // Auto-enable lyrics if voice ID provided
  if (voiceId && lyricsMode === 'none') {
      lyricsMode = 'ai';
      document.getElementById('lyrics-ai').checked = true;
      log("System: Voice ID detected -> Vocals Enabled.");
  }

  if (!prompt) {
    log("Error: Please enter a prompt.");
    return;
  }

  setLoading(true);
  
  // Moderation Check
  loadingText.innerText = "Checking Content Safety...";
  const mod = await checkModeration(prompt);
  if (!mod.safe) {
    setLoading(false);
    log(`Blocked: ${mod.reason}`);
    alert(`Content blocked: ${mod.reason}`);
    return;
  }

  audioEngine.stop(); // Stop any current music
  cancelAnimationFrame(animationFrameId);
  visualizerCtx.clearRect(0, 0, visualizerCanvas.width, visualizerCanvas.height);

  playBtn.disabled = true;
  stopBtn.disabled = true;
  downloadBtn.disabled = true;

  // Fake progress for UX
  progressBar.style.width = "10%";
  loadingText.innerText = "Parsing Prompt...";

  try {
    // 1. Generate Music Data
    progressBar.style.width = "20%";
    loadingText.innerText = "Synthesizing Melodies...";
    
    // Pass new options
    currentSongData = await generateTrackData(
        prompt, 
        style, 
        instrumentIds, 
        durationLabel, 
        creativity, 
        log,
        { lyricsMode, lyricsText, timelineYear, quality, referenceSong }
    );
    currentVoiceBuffers = []; // Reset
    currentSongShareCount = 0;
    
    if (!currentSongData) {
      throw new Error("Generation failed after retries.");
    }

    // 1.5 Generate Lyrics Audio (If applicable)
    if (currentSongData.lyrics_map && Object.keys(currentSongData.lyrics_map).length > 0) {
        progressBar.style.width = "40%";
        loadingText.innerText = "Recording Vocals...";
        log("Gemini 3 Pro: Synthesizing vocals...");
        
        try {
            const voiceProms = [];
            const voiceMeta = [];
            
            // Iterate through arrangement to place lyrics
            let currentBeat = 0;
            const patterns = currentSongData.patterns;
            const arrangement = currentSongData.arrangement;
            
            // Pre-calculate beat durations per pattern to place vocals correctly
            // This is complex, so we will generate one vocal clip per unique section type that has lyrics
            // And play it every time that section appears? No, that repeats identically.
            // Better: Generate one clip per section occurrence? Expensive.
            // Compromise: Generate clips for the unique sections defined in lyrics_map.
            
            const uniqueSections = Object.keys(currentSongData.lyrics_map);
            const buffersMap = {};
            
            // Batch generate speech
            for (const sectionName of uniqueSections) {
                const text = currentSongData.lyrics_map[sectionName];
                if (text) {
                    log(`Vocals: "${text.substring(0, 15)}..."`);
                    const ttsParams = { 
                        text,
                        model_id: "eleven_turbo_v2_5"
                    };
                    if (voiceId) ttsParams.voice = voiceId; // Use ElevenLabs ID if provided
                    
                    let ttsRes;
                    try {
                        ttsRes = await websim.textToSpeech(ttsParams);
                    } catch (e) {
                        console.error("TTS Error (Voice ID likely invalid), retrying with default...", e);
                        log("Voice ID Error. Using default voice.");
                        delete ttsParams.voice;
                        ttsRes = await websim.textToSpeech(ttsParams);
                    }

                    // Fetch and decode
                    const resp = await fetch(ttsRes.url);
                    const arrayBuffer = await resp.arrayBuffer();
                    const audioBuffer = await audioEngine.ctx.decodeAudioData(arrayBuffer);
                    buffersMap[sectionName] = audioBuffer;
                }
            }
            
            // Map buffers to arrangement timeline
            let beatCursor = 0;
            const bpm = currentSongData.bpm || 120;
            
            // Accurate Pattern Length Calculation (Syncs with Audio Engine)
            const getPatternLength = (pName) => {
                const p = patterns[pName];
                if (!p) return 16;
                const getLen = (arr) => arr ? arr.reduce((sum, item) => sum + (item.length || 0), 0) : 0;
                return Math.max(
                    getLen(p.melody),
                    getLen(p.harmony),
                    getLen(p.bass),
                    getLen(p.drums)
                ) || 16;
            };

            arrangement.forEach(sectionName => {
                const len = getPatternLength(sectionName);
                if (buffersMap[sectionName]) {
                    currentVoiceBuffers.push({
                        beat: beatCursor,
                        buffer: buffersMap[sectionName]
                    });
                }
                beatCursor += len;
            });
            
            log("Vocals mixed down.");
            
        } catch (err) {
            console.error("Vocal Gen Error", err);
            log("Warning: Vocal synthesis failed, skipping.");
        }
    }

    // Update Visualizer Theme based on new data
    updateVisualizerTheme(prompt + " " + (currentSongData.emotion || "") + " " + style);

    if (trackTitle) trackTitle.value = currentSongData.title;
    document.getElementById('track-bpm').value = currentSongData.bpm;
    
    // Log instrument info
    const leads = currentSongData.lead_instrument_ids || [currentSongData.lead_instrument_id || 0];
    const leadNames = leads.map(id => `[${id}] ${audioEngine.getPreset(id).name}`).join(', ');
    
    const bassPreset = audioEngine.getPreset(currentSongData.bass_instrument_id || 0);
    const harmPreset = audioEngine.getPreset(currentSongData.harmony_instrument_id || 32);
    
    log(`Leads: ${leadNames}`);
    log(`Bass: [${bassPreset.id}] ${bassPreset.name}`);
    log(`Harm: [${harmPreset.id}] ${harmPreset.name}`);
    log(`Structure: ${currentSongData.arrangement.join('-')}`);

    progressBar.style.width = "70%";
    loadingText.innerText = "Generating Album Art...";

    // 2. Generate Art (With Style)
    const artPrompt = currentSongData.visual_art_prompt || currentSongData.style_description || prompt;
    const artUrl = await generateAlbumArt(artPrompt, log, artStyle);
    
    if (artUrl) {
      albumArt.src = artUrl;
      albumArt.onload = () => {
        albumArt.classList.remove('hidden');
        placeholderArt.classList.add('hidden');
      };
    }

    progressBar.style.width = "100%";
    loadingText.innerText = "Finalizing...";
    
    setTimeout(() => {
      setLoading(false);
      playBtn.disabled = false;
      stopBtn.disabled = false;
      downloadBtn.disabled = false;
      log("Track loaded into memory.");
      
      // Auto play on success?
      // audioEngine.playSong(currentSongData);
    }, 500);

  } catch (e) {
    console.error(e);
    log("Critical Error: Generation failed.");
    log("Try a simpler prompt or check connection.");
    setLoading(false);
    statusIndicator.innerText = "Error - Retry";
  }
});

// Audio Controls
playBtn.addEventListener('click', () => {
  if (currentSongData) {
    audioEngine.playSong(currentSongData, currentVoiceBuffers);
    statusIndicator.innerText = "Playing";
    log(`Playing: ${currentSongData.title}`);
    startTime = Date.now();
    drawVisualizer();
  }
});

stopBtn.addEventListener('click', () => {
  audioEngine.stop();
  statusIndicator.innerText = "Stopped";
  log("Playback stopped.");
  cancelAnimationFrame(animationFrameId);
  visualizerCtx.clearRect(0, 0, visualizerCanvas.width, visualizerCanvas.height);
});

downloadBtn.addEventListener('click', async () => {
    if (!currentSongData) return;
    
    try {
        log("Rendering audio to WAV...");
        downloadBtn.disabled = true;
        downloadBtn.innerText = "Wait...";
        
        const wavDataView = await audioEngine.renderToWav(currentSongData, currentVoiceBuffers);
        
        const blob = new Blob([wavDataView], { type: 'audio/wav' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.style.display = 'none';
        a.href = url;
        const safeTitle = (currentSongData.title || "gemini_track").replace(/[^a-z0-9]/gi, '_').toLowerCase();
        a.download = `${safeTitle}.wav`;
        document.body.appendChild(a);
        a.click();
        
        setTimeout(() => {
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            downloadBtn.disabled = false;
            downloadBtn.innerText = "Download";
            log("Download started.");
        }, 100);
        
    } catch (e) {
        console.error(e);
        log("Error rendering audio.");
        downloadBtn.disabled = false;
        downloadBtn.innerText = "Download";
    }
});

volumeSlider.addEventListener('input', (e) => {
  audioEngine.setVolume(e.target.value);
});

reverbToggle.addEventListener('change', (e) => {
  audioEngine.setReverb(e.target.checked);
  log(`Audio: Reverb ${e.target.checked ? 'Enabled' : 'Disabled'}`);
});

cursorToggle.addEventListener('change', (e) => {
  cursorContainer.style.display = e.target.checked ? 'block' : 'none';
});

function updateVisualizerTheme(text) {
  const t = text.toLowerCase();
  
  // Default (Retro Matrix Green)
  currentTheme = { primary: '#00ff00', secondary: 'rgba(0, 255, 0, 0.2)', background: '#001100' };

  if (t.includes("fire") || t.includes("hot") || t.includes("angry") || t.includes("intense")) {
    currentTheme = { primary: '#ff4400', secondary: 'rgba(255, 68, 0, 0.2)', background: '#220000' };
  } else if (t.includes("water") || t.includes("ocean") || t.includes("sad") || t.includes("ice")) {
    currentTheme = { primary: '#00ccff', secondary: 'rgba(0, 204, 255, 0.2)', background: '#000022' };
  } else if (t.includes("cyber") || t.includes("neon") || t.includes("synth")) {
    currentTheme = { primary: '#ff00ff', secondary: 'rgba(255, 0, 255, 0.2)', background: '#110011' };
  } else if (t.includes("dark") || t.includes("evil")) {
    currentTheme = { primary: '#ff0000', secondary: 'rgba(255, 0, 0, 0.2)', background: '#050000' };
  } else if (t.includes("gold") || t.includes("happy")) {
    currentTheme = { primary: '#ffff00', secondary: 'rgba(255, 255, 0, 0.2)', background: '#111100' };
  }
}

// Helper: create decorative shapes overlay inside album art
function createArtShapes(styleHint = '') {
  // Clear existing
  artShapes.innerHTML = '';
  const shapes = ['shape-circle','shape-oval','shape-rect','shape-ring'];
  const count = Math.max(3, Math.min(8, Math.floor(Math.random() * 6) + 3));
  const w = albumArt.clientWidth || albumArt.parentElement.clientWidth || 240;
  const h = albumArt.clientHeight || albumArt.parentElement.clientHeight || 240;

  for (let i=0;i<count;i++) {
    const el = document.createElement('div');
    const cls = shapes[Math.floor(Math.random()*shapes.length)];
    el.className = `art-shape ${cls}`;
    // Random size
    const sizeW = Math.floor((Math.random() * 0.6 + 0.08) * w);
    const sizeH = cls === 'shape-oval' ? Math.floor(sizeW * (0.5 + Math.random()*0.8)) : Math.floor((Math.random() * 0.6 + 0.08) * h);
    el.style.width = `${sizeW}px`;
    el.style.height = `${sizeH}px`;
    // Random position within inset bounds
    const left = Math.floor(Math.random() * (w - sizeW));
    const top = Math.floor(Math.random() * (h - sizeH));
    el.style.left = `${left}px`;
    el.style.top = `${top}px`;
    // Color variance influenced by currentTheme
    el.style.background = ''; // CSS classes handle gradient, but we add tint via filter
    el.style.opacity = (0.08 + Math.random()*0.12).toFixed(2);
    // Random animation timing
    el.style.animation = `artShapeFloat ${4 + Math.random()*6}s ease-in-out ${Math.random()*2}s infinite`;
    // Slight rotation
    el.style.transform = `rotate(${Math.floor(Math.random()*360)}deg)`;
    artShapes.appendChild(el);
  }
}

// Bass border animation: sample low-frequency bins and map to glow
function updateBassBorder() {
  const data = audioEngine.getVisualizerData();
  if (!data || !bassBorder) return;
  // We'll average the lowest 6 bins for "bass energy"
  const bins = 6;
  let sum = 0;
  for (let i=0;i<bins && i<data.length;i++) sum += data[i];
  const avg = sum / bins;
  // Map avg (0-255) to scale (1.0 - 1.08) and glow intensity
  const intensity = Math.min(1, avg / 180); // normalized 0..1
  const scale = 1 + intensity * 0.08;
  const glow = 6 + intensity * 18; // px of blur
  const colorAlpha = 0.06 + intensity * 0.25;
  bassBorder.style.transform = `scale(${scale})`;
  bassBorder.style.boxShadow = `0 0 ${glow}px ${Math.round(glow/2)}px rgba(0,240,255,${colorAlpha}) inset, 0 0 ${glow/1.6}px rgba(0,200,255,${0.6*intensity})`;
}

// Hook: when album art loads, create shapes
albumArt.addEventListener('load', () => {
  try {
    // Create decorative shapes responsive to art style selection
    const styleHint = artStyleInput ? artStyleInput.value : '';
    createArtShapes(styleHint);
    // small initial pulse
    bassBorder.style.transform = 'scale(1.02)';
    setTimeout(()=> bassBorder.style.transform = 'scale(1)', 180);
  } catch(e) { console.error("Art shapes error", e); }
});

function drawVisualizer() {
  animationFrameId = requestAnimationFrame(drawVisualizer);
  
  // Update Timer
  if(audioEngine.isPlaying) {
      const elapsed = Math.floor((Date.now() - startTime) / 1000);
      const mins = Math.floor(elapsed / 60).toString().padStart(2, '0');
      const secs = (elapsed % 60).toString().padStart(2, '0');
      trackTime.value = `${mins}:${secs}`;
  }

  const data = audioEngine.getVisualizerData();
  if (!data) return;

  const width = visualizerCanvas.width;
  const height = visualizerCanvas.height;
  const ctx = visualizerCtx;

  // Clear & Background
  ctx.fillStyle = currentTheme.background;
  ctx.fillRect(0, 0, width, height);

  // Common Grid (Optional per mode)
  if (visualizerMode === 0 || visualizerMode === 3) {
      ctx.strokeStyle = currentTheme.secondary;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for(let i=0; i<width; i+=10) { ctx.moveTo(i, 0); ctx.lineTo(i, height); }
      for(let i=0; i<height; i+=6) { ctx.moveTo(0, i); ctx.lineTo(width, i); }
      ctx.stroke();
  }

  ctx.fillStyle = currentTheme.primary;
  ctx.strokeStyle = currentTheme.primary;

  if (visualizerMode === 0) {
      // MODE 0: Standard Bars
      const usefulBins = 40; 
      const binStep = Math.floor(data.length / usefulBins);
      const barWidth = (width / usefulBins);
      
      for (let i = 0; i < usefulBins; i++) {
         const val = data[i * binStep] || 0;
         const targetHeight = (val / 255) * height;
         
         if (targetHeight > visualizerPeaks[i]) {
             visualizerPeaks[i] = targetHeight;
             visualizerPeakCaps[i] = 0;
         } else {
             visualizerPeaks[i] = Math.max(4, visualizerPeaks[i] - 1.5);
         }
         
         const h = visualizerPeaks[i];
         ctx.globalAlpha = 0.9;
         ctx.fillRect(i * barWidth, height - h, barWidth - 1, h);
         
         if (h > visualizerPeakCaps[i]) visualizerPeakCaps[i] = h;
         else visualizerPeakCaps[i] = Math.max(4, visualizerPeakCaps[i] - 0.5);
         
         ctx.globalAlpha = 1.0;
         ctx.fillStyle = '#ffffff';
         if (visualizerPeakCaps[i] > 1) {
            ctx.fillRect(i * barWidth, height - visualizerPeakCaps[i] - 2, barWidth - 1, 2);
         }
         ctx.fillStyle = currentTheme.primary;
      }
  } 
  else if (visualizerMode === 1) {
      // MODE 1: Oscilloscope / Wave
      ctx.lineWidth = 2;
      ctx.beginPath();
      const sliceWidth = width * 1.0 / data.length;
      let x = 0;
      for(let i = 0; i < data.length; i++) {
          const v = data[i] / 128.0;
          const y = (height - (v * height/2)); // Invert rough freq data to look like wave
          if(i===0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
          x += sliceWidth;
      }
      ctx.lineTo(width, height/2);
      ctx.stroke();
      
      // Mirror effect
      ctx.globalAlpha = 0.3;
      ctx.beginPath();
      x = 0;
      for(let i = 0; i < data.length; i++) {
          const v = data[i] / 128.0;
          const y = (v * height/2); 
          if(i===0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
          x += sliceWidth;
      }
      ctx.stroke();
      ctx.globalAlpha = 1.0;
  }
  else if (visualizerMode === 2) {
      // MODE 2: Circular Realm
      const cx = width / 2;
      const cy = height / 2;
      const radius = Math.min(width, height) / 3;
      
      ctx.beginPath();
      ctx.arc(cx, cy, radius - 5, 0, 2 * Math.PI);
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();
      
      const bars = 30;
      const step = (Math.PI * 2) / bars;
      
      for(let i=0; i<bars; i++) {
          const val = data[i * 2] || 0;
          const len = Math.max(4, (val / 255) * (height/2));
          const angle = i * step;
          
          const x1 = cx + Math.cos(angle) * radius;
          const y1 = cy + Math.sin(angle) * radius;
          const x2 = cx + Math.cos(angle) * (radius + len);
          const y2 = cy + Math.sin(angle) * (radius + len);
          
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.strokeStyle = currentTheme.primary;
          ctx.lineWidth = 3;
          ctx.stroke();
      }
  }
  else if (visualizerMode === 3) {
      // MODE 3: Hypno-TV (Rectangles)
      const cx = width / 2;
      const cy = height / 2;
      
      for(let i=0; i<10; i++) {
          const val = data[i * 5] || 0;
          const scale = Math.max(0.05, (val / 255));
          
          const w = width * scale * (1 - i/10);
          const h = height * scale * (1 - i/10);
          
          ctx.strokeStyle = i % 2 === 0 ? currentTheme.primary : '#ffffff';
          ctx.lineWidth = 2;
          ctx.strokeRect(cx - w/2, cy - h/2, w, h);
      }
  }

  // After drawing visualizer, update bass border
  updateBassBorder();
}

// Also update shapes on resize to re-position nicely
window.addEventListener('resize', () => {
  if (!albumArt.classList.contains('hidden')) {
    createArtShapes(artStyleInput ? artStyleInput.value : '');
  }
});

// Initial Log
log("Gemini 3 Pro Online.");
log("Waiting for input...");

// Start Network
initNetwork();