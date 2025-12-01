// Synthesizer Engine using Web Audio API

const NOTE_FREQUENCIES = {
  'C': 16.35, 'C#': 17.32, 'DB': 17.32, 
  'D': 18.35, 'D#': 19.45, 'EB': 19.45, 
  'E': 20.60, 'F': 21.83, 'F#': 23.12, 'GB': 23.12, 
  'G': 24.50, 'G#': 25.96, 'AB': 25.96, 
  'A': 27.50, 'A#': 29.14, 'BB': 29.14, 
  'B': 30.87
};

// Generate 64 Unique Synth Presets with Enhanced Synthesis Modes
const PRESETS = [];

// 110 Distinct Preset Definitions
const PRESET_DEFS = [
    // 0-9: Retro Basics
    { name: "8-Bit Pulse 12%", mode: "standard", type: "square", env: { a:0.01, d:0.1, s:0.5, r:0.1 } },
    { name: "8-Bit Square", mode: "standard", type: "square", env: { a:0.01, d:0.1, s:0.5, r:0.1 } },
    { name: "8-Bit Saw", mode: "standard", type: "sawtooth", env: { a:0.01, d:0.1, s:0.5, r:0.1 } },
    { name: "8-Bit Triangle", mode: "standard", type: "triangle", env: { a:0.01, d:0.1, s:0.8, r:0.1 } },
    { name: "NES Bass", mode: "standard", type: "triangle", env: { a:0.01, d:0.2, s:0.6, r:0.05 } },
    { name: "Gameboy Lead", mode: "standard", type: "square", env: { a:0.05, d:0.1, s:0.6, r:0.2 }, vibrato: { speed: 5, depth: 10 } },
    { name: "Retro Pluck", mode: "standard", type: "square", env: { a:0.005, d:0.1, s:0.0, r:0.1 } },
    { name: "Pocket Lead", mode: "dual", type: "square", detune: 5, env: { a:0.02, d:0.2, s:0.5, r:0.2 } },
    { name: "Dirty Saw", mode: "standard", type: "sawtooth", filter: { type: "lowpass", freq: 1500, q: 5 }, env: { a:0.01, d:0.1, s:0.8, r:0.1 } },
    { name: "Fluty Chip", mode: "standard", type: "triangle", env: { a:0.05, d:0.1, s:0.8, r:0.1 }, vibrato: { speed: 6, depth: 5 } },

    // 10-19: FM & Bells
    { name: "FM Electric Piano", mode: "fm", type: "sine", fm: { ratio: 14, gain: 100 }, env: { a:0.01, d:0.5, s:0.0, r:0.3 } },
    { name: "Glass Bell", mode: "fm", type: "sine", fm: { ratio: 3.5, gain: 300 }, env: { a:0.01, d:1.0, s:0.0, r:1.0 } },
    { name: "Tubular Bell", mode: "fm", type: "triangle", fm: { ratio: 1.0, gain: 500 }, env: { a:0.05, d:0.5, s:0.4, r:1.5 } },
    { name: "FM Bass 1", mode: "fm", type: "sine", fm: { ratio: 0.5, gain: 200 }, env: { a:0.01, d:0.3, s:0.6, r:0.1 } },
    { name: "FM Bass 2 (Slap)", mode: "fm", type: "square", fm: { ratio: 2.0, gain: 800 }, env: { a:0.01, d:0.2, s:0.0, r:0.1 } },
    { name: "Metallic Lead", mode: "fm", type: "sawtooth", fm: { ratio: 2.41, gain: 400 }, env: { a:0.02, d:0.2, s:0.8, r:0.2 } },
    { name: "Glockenspiel", mode: "fm", type: "sine", fm: { ratio: 8.0, gain: 150 }, env: { a:0.005, d:0.3, s:0.0, r:0.2 } },
    { name: "Xylophone", mode: "fm", type: "sine", fm: { ratio: 3.0, gain: 200 }, env: { a:0.005, d:0.1, s:0.0, r:0.1 } },
    { name: "Alien Chime", mode: "fm", type: "sine", fm: { ratio: 1.45, gain: 1000 }, env: { a:0.1, d:1.5, s:0.0, r:2.0 } },
    { name: "Deep FM", mode: "fm", type: "sine", fm: { ratio: 1.0, gain: 50 }, env: { a:0.1, d:0.2, s:0.9, r:0.2 } },

    // 20-29: Analog Basses
    { name: "Moog-ish Bass", mode: "standard", type: "sawtooth", filter: { type: "lowpass", freq: 400, q: 8 }, env: { a:0.01, d:0.2, s:0.4, r:0.1 } },
    { name: "Sub Bass", mode: "standard", type: "sine", env: { a:0.05, d:0.2, s:0.8, r:0.3 } },
    { name: "Reese Bass", mode: "dual", type: "sawtooth", detune: 15, filter: { type: "lowpass", freq: 300, q: 1 }, env: { a:0.1, d:0.5, s:0.8, r:0.4 } },
    { name: "Acid Bass", mode: "standard", type: "sawtooth", filter: { type: "lowpass", freq: 600, q: 15 }, env: { a:0.01, d:0.2, s:0.4, r:0.05 } },
    { name: "Square Bass", mode: "standard", type: "square", filter: { type: "lowpass", freq: 500, q: 2 }, env: { a:0.01, d:0.2, s:0.6, r:0.1 } },
    { name: "Punchy Bass", mode: "fm", type: "sine", fm: { ratio: 0.5, gain: 300 }, env: { a:0.005, d:0.1, s:0.0, r:0.1 } },
    { name: "Drone Bass", mode: "dual", type: "triangle", detune: 5, env: { a:0.5, d:0.5, s:1.0, r:0.5 } },
    { name: "Fuzz Bass", mode: "noise", filter: { type: "lowpass", freq: 300, q: 5 }, env: { a:0.01, d:0.3, s:0.5, r:0.1 } }, 
    { name: "Octave Bass", mode: "dual", type: "square", detune: 0, env: { a:0.01, d:0.2, s:0.5, r:0.1 } },
    { name: "Rubber Bass", mode: "standard", type: "sine", env: { a:0.02, d:0.2, s:0.5, r:0.1 }, vibrato: { speed: 4, depth: 20 } },

    // 30-39: Pads & Atmospheres
    { name: "Warm Pad", mode: "dual", type: "sawtooth", detune: 8, filter: { type: "lowpass", freq: 800, q: 0.5 }, env: { a:1.0, d:0.5, s:0.8, r:1.5 } },
    { name: "Choir Pad", mode: "dual", type: "triangle", detune: 12, filter: { type: "highpass", freq: 400, q: 1 }, env: { a:1.5, d:0.5, s:1.0, r:1.0 } },
    { name: "Space Drone", mode: "fm", type: "sine", fm: { ratio: 0.99, gain: 100 }, env: { a:2.0, d:2.0, s:1.0, r:3.0 } },
    { name: "Ice Pad", mode: "fm", type: "sine", fm: { ratio: 4.0, gain: 200 }, env: { a:0.5, d:0.5, s:0.8, r:1.0 } },
    { name: "Dark Pad", mode: "dual", type: "sawtooth", detune: 20, filter: { type: "lowpass", freq: 200, q: 1 }, env: { a:2.0, d:1.0, s:1.0, r:1.0 } },
    { name: "Sweep Pad", mode: "standard", type: "sawtooth", filter: { type: "bandpass", freq: 600, q: 5 }, env: { a:1.0, d:1.0, s:0.5, r:1.0 } },
    { name: "Glass Pad", mode: "fm", type: "sine", fm: { ratio: 3.5, gain: 300 }, env: { a:0.8, d:0.5, s:0.8, r:0.5 } },
    { name: "String Section", mode: "dual", type: "sawtooth", detune: 6, env: { a:0.5, d:0.2, s:0.7, r:0.4 } },
    { name: "Ambient Sine", mode: "dual", type: "sine", detune: 4, env: { a:0.5, d:0.5, s:0.8, r:1.0 } },
    { name: "Horror Texture", mode: "fm", type: "sawtooth", fm: { ratio: 0.17, gain: 500 }, env: { a:2.0, d:0.5, s:1.0, r:2.0 } },

    // 40-49: Leads
    { name: "Saw Lead", mode: "standard", type: "sawtooth", env: { a:0.01, d:0.1, s:0.8, r:0.2 } },
    { name: "Square Lead", mode: "standard", type: "square", env: { a:0.01, d:0.1, s:0.8, r:0.2 } },
    { name: "Sync Lead", mode: "dual", type: "sawtooth", detune: 25, env: { a:0.01, d:0.1, s:0.8, r:0.2 } },
    { name: "Trance Pluck", mode: "dual", type: "sawtooth", detune: 5, filter: { type: "lowpass", freq: 800, q: 5 }, env: { a:0.01, d:0.3, s:0.1, r:0.2 } },
    { name: "Whistle", mode: "standard", type: "sine", env: { a:0.1, d:0.1, s:1.0, r:0.1 }, vibrato: { speed: 6, depth: 10 } },
    { name: "Theremin", mode: "standard", type: "sine", env: { a:0.3, d:0.1, s:1.0, r:0.3 }, vibrato: { speed: 7, depth: 30 } },
    { name: "Old Radio", mode: "noise", filter: { type: "bandpass", freq: 1000, q: 20 }, env: { a:0.05, d:0.1, s:0.8, r:0.1 } },
    { name: "Distorted Lead", mode: "standard", type: "sawtooth", filter: { type: "lowpass", freq: 2000, q: 15 }, env: { a:0.01, d:0.1, s:1.0, r:0.1 } },
    { name: "Soft Lead", mode: "standard", type: "triangle", env: { a:0.05, d:0.1, s:0.9, r:0.2 } },
    { name: "Portamento Lead", mode: "dual", type: "square", detune: 8, env: { a:0.05, d:0.1, s:0.8, r:0.2 } },

    // 50-59: Keys & Organs
    { name: "Church Organ", mode: "dual", type: "triangle", detune: 10, filter: { type: "bandpass", freq: 1000, q: 2 }, env: { a:0.1, d:0.1, s:1.0, r:0.5 } },
    { name: "Click Organ", mode: "dual", type: "triangle", detune: 2, env: { a:0.001, d:0.05, s:0.8, r:0.1 } },
    { name: "Reed Organ", mode: "standard", type: "square", filter: { type: "highpass", freq: 200, q: 1 }, env: { a:0.05, d:0.1, s:0.8, r:0.1 } },
    { name: "Harpsichord", mode: "standard", type: "sawtooth", env: { a:0.01, d:0.3, s:0.0, r:0.1 } },
    { name: "Clavinet", mode: "standard", type: "square", env: { a:0.005, d:0.4, s:0.0, r:0.05 } },
    { name: "Vibraphone", mode: "fm", type: "sine", fm: { ratio: 4.0, gain: 50 }, env: { a:0.01, d:1.0, s:0.0, r:0.5 }, vibrato: { speed: 4, depth: 5 } },
    { name: "Toy Piano", mode: "fm", type: "sine", fm: { ratio: 2.0, gain: 100 }, env: { a:0.01, d:0.2, s:0.0, r:0.1 } },
    { name: "Accordion", mode: "dual", type: "sawtooth", detune: 10, env: { a:0.1, d:0.1, s:0.9, r:0.2 } },
    { name: "Harmonica", mode: "standard", type: "square", filter: { type: "bandpass", freq: 800, q: 5 }, env: { a:0.05, d:0.1, s:0.8, r:0.1 }, vibrato: { speed: 5, depth: 15 } },
    { name: "Steel Drum", mode: "fm", type: "sine", fm: { ratio: 2.4, gain: 300 }, env: { a:0.01, d:0.2, s:0.0, r:0.2 } },

    // 60-69: Strings & Brass
    { name: "Synth Brass", mode: "dual", type: "sawtooth", detune: 10, filter: { type: "lowpass", freq: 1500, q: 2 }, env: { a:0.1, d:0.2, s:0.6, r:0.3 } },
    { name: "Epic Brass", mode: "dual", type: "sawtooth", detune: 6, filter: { type: "lowpass", freq: 2000, q: 1 }, env: { a:0.1, d:0.2, s:0.7, r:0.5 } },
    { name: "Violin", mode: "standard", type: "sawtooth", env: { a:0.3, d:0.2, s:0.8, r:0.3 }, vibrato: { speed: 5, depth: 8 } },
    { name: "Cello", mode: "standard", type: "sawtooth", filter: { type: "lowpass", freq: 800, q: 2 }, env: { a:0.4, d:0.3, s:0.8, r:0.4 } },
    { name: "Pizzicato", mode: "standard", type: "square", env: { a:0.005, d:0.1, s:0.0, r:0.1 } },
    { name: "Orch Hit", mode: "dual", type: "sawtooth", detune: 25, env: { a:0.01, d:0.1, s:0.0, r:0.2 } },
    { name: "Flute", mode: "standard", type: "triangle", env: { a:0.1, d:0.1, s:0.9, r:0.2 }, vibrato: { speed: 4, depth: 5 } },
    { name: "Sax", mode: "standard", type: "square", filter: { type: "lowpass", freq: 1200, q: 3 }, env: { a:0.1, d:0.1, s:0.8, r:0.2 } }, 
    { name: "Trumpet", mode: "standard", type: "sawtooth", filter: { type: "bandpass", freq: 1500, q: 5 }, env: { a:0.05, d:0.1, s:0.9, r:0.1 } },
    { name: "Synth Strings", mode: "dual", type: "sawtooth", detune: 4, env: { a:0.8, d:0.5, s:0.8, r:1.0 } },

    // 70-79: FX & Misc
    { name: "Telephone", mode: "standard", type: "sawtooth", filter: { type: "bandpass", freq: 1000, q: 10 }, env: { a:0.05, d:0.1, s:0.8, r:0.1 } },
    { name: "Robot Voice", mode: "standard", type: "sawtooth", filter: { type: "bandpass", freq: 1200, q: 20 }, env: { a:0.05, d:0.1, s:0.8, r:0.1 } },
    { name: "Game Over", mode: "fm", type: "square", fm: { ratio: 0.2, gain: 500 }, env: { a:0.01, d:0.5, s:0.0, r:0.2 } },
    { name: "Arcade Laser", mode: "fm", type: "sawtooth", fm: { ratio: 0.5, gain: 1000 }, env: { a:0.01, d:0.2, s:0.0, r:0.1 } },
    { name: "Noise Sweep", mode: "noise", filter: { type: "bandpass", freq: 500, q: 5 }, env: { a:1.0, d:0.5, s:0.0, r:0.5 } },
    { name: "Explosion", mode: "noise", filter: { type: "lowpass", freq: 3000, q: 0.5 }, env: { a:0.01, d:0.6, s:0.0, r:0.4 }, filterEnv: { amount: -2900, attack: 0.05, decay: 0.4 } },
    { name: "Helicopter", mode: "noise", filter: { type: "lowpass", freq: 200, q: 10 }, env: { a:0.1, d:0.1, s:0.5, r:0.1 }, vibrato: { speed: 10, depth: 100 } },
    { name: "Rain", mode: "noise", filter: { type: "highpass", freq: 800, q: 1 }, env: { a:0.5, d:0.5, s:0.8, r:1.0 } },
    { name: "Wind", mode: "noise", filter: { type: "bandpass", freq: 600, q: 0.5 }, env: { a:2.0, d:2.0, s:0.7, r:3.0 }, vibrato: { speed: 0.2, depth: 50 } },
    { name: "Zap", mode: "fm", type: "sawtooth", fm: { ratio: 5.0, gain: 1000 }, env: { a:0.001, d:0.1, s:0.0, r:0.05 } },

    // 80-89: Percussive & Plucks
    { name: "Koto", mode: "standard", type: "sawtoooth", env: { a:0.01, d:0.1, s:0.0, r:0.2 } },
    { name: "Sitar", mode: "fm", type: "sawtooth", fm: { ratio: 3.0, gain: 100 }, env: { a:0.02, d:0.4, s:0.2, r:0.3 } },
    { name: "Banjo", mode: "standard", type: "square", env: { a:0.01, d:0.2, s:0.0, r:0.1 } },
    { name: "Kalimba", mode: "standard", type: "sine", env: { a:0.01, d:0.2, s:0.0, r:0.1 } },
    { name: "Marimba", mode: "fm", type: "sine", fm: { ratio: 3.5, gain: 200 }, env: { a:0.005, d:0.15, s:0.0, r:0.1 } },
    { name: "Woodblock", mode: "standard", type: "sine", filter: { type: "highpass", freq: 600, q: 1 }, env: { a:0.001, d:0.05, s:0.0, r:0.05 } },
    { name: "Taiko", mode: "noise", filter: { type: "lowpass", freq: 150, q: 5 }, env: { a:0.01, d:0.2, s:0.0, r:0.2 } },
    { name: "Timpani", mode: "standard", type: "sine", env: { a:0.01, d:0.3, s:0.0, r:0.3 } },
    { name: "Synth Tom", mode: "fm", type: "sine", fm: { ratio: 0.5, gain: 200 }, env: { a:0.01, d:0.2, s:0.0, r:0.2 } },
    { name: "Cowbell", mode: "standard", type: "square", filter: { type: "bandpass", freq: 800, q: 10 }, env: { a:0.001, d:0.1, s:0.0, r:0.1 } },

    // 90-99: Cinematic & Ethereal
    { name: "Ethereal Choir", mode: "dual", type: "sine", detune: 8, env: { a:0.5, d:0.5, s:0.8, r:1.0 } },
    { name: "Halo Pad", mode: "fm", type: "sine", fm: { ratio: 2.0, gain: 50 }, env: { a:1.0, d:1.0, s:0.8, r:1.5 } },
    { name: "Ghost Whistle", mode: "standard", type: "sine", env: { a:0.4, d:0.2, s:0.8, r:0.8 }, vibrato: { speed: 6, depth: 20 } },
    { name: "Underwater", mode: "standard", type: "triangle", filter: { type: "lowpass", freq: 300, q: 5 }, env: { a:0.5, d:0.5, s:0.8, r:0.5 } },
    { name: "Fairy Dust", mode: "fm", type: "sine", fm: { ratio: 12.0, gain: 100 }, env: { a:0.01, d:0.3, s:0.0, r:0.5 } },
    { name: "Angel Voice", mode: "dual", type: "triangle", detune: 4, env: { a:0.8, d:0.4, s:0.9, r:1.0 } },
    { name: "Dream Bell", mode: "fm", type: "sine", fm: { ratio: 5.5, gain: 200 }, env: { a:0.01, d:1.5, s:0.0, r:2.0 } },
    { name: "Nightmare", mode: "dual", type: "sawtooth", detune: 40, filter: { type: "highpass", freq: 500, q: 1 }, env: { a:2.0, d:1.0, s:1.0, r:0.5 } },
    { name: "Tension", mode: "dual", type: "square", detune: 50, env: { a:0.1, d:0.1, s:0.8, r:0.1 } },
    { name: "Resolve", mode: "standard", type: "sine", env: { a:0.5, d:0.5, s:0.5, r:1.0 } },

    // 100-109: Modern / Cyber
    { name: "Hyper Saw", mode: "super", type: "sawtooth", detune: 12, env: { a:0.01, d:0.3, s:0.6, r:0.2 }, filter: { type: "lowpass", freq: 3000, q: 1 } },
    { name: "Neon Pluck", mode: "standard", type: "square", filter: { type: "lowpass", freq: 1200, q: 2 }, env: { a:0.01, d:0.2, s:0.2, r:0.2 } },
    { name: "Digital Rain", mode: "fm", type: "sine", fm: { ratio: 9.2, gain: 200 }, env: { a:0.01, d:0.1, s:0.0, r:0.2 } },
    { name: "Bitcrush Solo", mode: "standard", type: "square", env: { a:0.01, d:0.1, s:0.8, r:0.1 } },
    { name: "Wobble Bass", mode: "dual", type: "square", detune: 15, env: { a:0.05, d:0.2, s:0.8, r:0.1 }, vibrato: { speed: 8, depth: 15 } },
    { name: "Laser Harp", mode: "standard", type: "sawtooth", env: { a:0.01, d:0.5, s:0.0, r:0.5 } },
    { name: "Crystal Pad", mode: "fm", type: "sine", fm: { ratio: 2.0, gain: 500 }, env: { a:1.0, d:1.0, s:0.8, r:1.5 } },
    { name: "Power Lead", mode: "super", type: "sawtooth", detune: 5, env: { a:0.01, d:0.1, s:1.0, r:0.1 } },
    { name: "Soft Sine", mode: "standard", type: "sine", env: { a:0.05, d:0.1, s:1.0, r:0.1 } },
    { name: "Ultimate Unison", mode: "super", type: "sawtooth", detune: 15, env: { a:0.05, d:0.5, s:0.8, r:0.5 } },
    // 110: Requested Violin
    { name: "Solo Violin", mode: "dual", type: "sawtooth", detune: 4, filter: { type: "bandpass", freq: 2000, q: 1 }, env: { a:0.2, d:0.1, s:1.0, r:0.3 }, vibrato: { speed: 6.5, depth: 15 } },
    // 111: Requested Electric Guitar
    { name: "Electric Guitar", mode: "dual", type: "sawtooth", detune: 5, distortion: { amount: 400 }, filter: { type: "lowpass", freq: 2500, q: 4 }, env: { a:0.01, d:0.4, s:0.6, r:0.2 }, vibrato: { speed: 5.5, depth: 10 } },
    
    // 112-125: Advanced / Cinematic II
    { name: "Blade Runner Brass", mode: "super", type: "sawtooth", detune: 12, filter: { type: "lowpass", freq: 1000, q: 2 }, env: { a:0.8, d:0.5, s:0.7, r:1.5 } },
    { name: "Cyber Growl Bass", mode: "fm", type: "sawtooth", fm: { ratio: 0.5, gain: 600 }, env: { a:0.05, d:0.4, s:0.6, r:0.2 } },
    { name: "Glitch Lead", mode: "fm", type: "square", fm: { ratio: 5.02, gain: 1500 }, env: { a:0.01, d:0.1, s:0.8, r:0.1 } },
    { name: "Glass Atmosphere", mode: "fm", type: "sine", fm: { ratio: 12.0, gain: 400 }, env: { a:1.5, d:1.0, s:0.8, r:2.0 } },
    { name: "Neuro Bass", mode: "dual", type: "sawtooth", detune: 20, distortion: { amount: 50 }, filter: { type: "lowpass", freq: 800, q: 8 }, env: { a:0.1, d:0.4, s:0.8, r:0.3 } },
    { name: "Lo-Fi Piano", mode: "standard", type: "triangle", filter: { type: "lowpass", freq: 1200, q: 0 }, env: { a:0.05, d:0.6, s:0.4, r:0.5 }, vibrato: { speed: 1.5, depth: 30 } },
    { name: "Hardstyle Lead", mode: "super", type: "sawtooth", detune: 15, distortion: { amount: 150 }, env: { a:0.01, d:0.2, s:0.8, r:0.2 } },
    { name: "Acid 303", mode: "standard", type: "sawtooth", filter: { type: "lowpass", freq: 800, q: 25 }, env: { a:0.01, d:0.2, s:0.2, r:0.1 } },
    { name: "Deep Sub 808", mode: "standard", type: "sine", env: { a:0.01, d:0.5, s:0.0, r:0.2 }, distortion: { amount: 20 } },
    { name: "Trance SuperSaw", mode: "super", type: "sawtooth", detune: 25, env: { a:0.1, d:0.1, s:0.8, r:0.5 }, filter: { type: "highpass", freq: 200, q: 0 } },
    { name: "Cinematic Braam", mode: "fm", type: "sawtooth", fm: { ratio: 0.25, gain: 800 }, distortion: { amount: 50 }, env: { a:0.1, d:0.5, s:0.6, r:0.5 } },
    { name: "Data Stream", mode: "fm", type: "square", fm: { ratio: 1.618, gain: 1000 }, env: { a:0.01, d:0.1, s:0.5, r:0.1 } },
    { name: "Space Organ", mode: "dual", type: "triangle", detune: 10, vibrato: { speed: 4, depth: 10 }, env: { a:0.2, d:0.2, s:0.9, r:0.5 } },
    { name: "Epiphany Pad", mode: "super", type: "sawtooth", detune: 8, filter: { type: "lowpass", freq: 600, q: 1 }, env: { a:2.0, d:2.0, s:0.8, r:2.0 }, vibrato: { speed: 2, depth: 5 } },
    // 126: New Request
    { name: "Computer Sight", mode: "fm", type: "sawtooth", fm: { ratio: 5.0, gain: 500 }, env: { a:0.01, d:0.2, s:0.0, r:0.2 }, filter: { type: "bandpass", freq: 2000, q: 10 }, vibrato: { speed: 25, depth: 50 }, distortion: { amount: 20 } },
    // 127: Trap 808 (New)
    { name: "Trap 808", mode: "standard", type: "sine", env: { a:0.01, d:0.8, s:0.0, r:0.2 }, distortion: { amount: 60 }, pitchEnv: { amount: 80, drop: 0.2 } },
    // 128: Dark Trap Bell (New)
    { name: "Trap Bell", mode: "fm", type: "sine", fm: { ratio: 2.0, gain: 300 }, env: { a:0.01, d:0.5, s:0.0, r:0.5 }, filter: { type: "lowpass", freq: 3000, q: 2 } },
    
    // 129-138: Advanced & Musical Expansions
    { name: "Future SuperSaw", mode: "super", type: "sawtooth", detune: 18, filter: { type: "lowpass", freq: 4000, q: 1 }, env: { a:0.05, d:0.3, s:0.5, r:0.4 }, filterEnv: { amount: 2000, attack: 0.05, decay: 0.3 } },
    { name: "Liquid DnB Bass", mode: "fm", type: "triangle", fm: { ratio: 0.5, gain: 400 }, filter: { type: "lowpass", freq: 600, q: 2 }, env: { a:0.05, d:0.4, s:0.8, r:0.2 }, vibrato: { speed: 6, depth: 20 } },
    { name: "Crystal Keys", mode: "fm", type: "sine", fm: { ratio: 4.0, gain: 150 }, env: { a:0.01, d:0.6, s:0.1, r:0.8 }, vibrato: { speed: 2, depth: 5 } },
    { name: "Cyber Growl", mode: "dual", type: "sawtooth", detune: 15, distortion: { amount: 200 }, filter: { type: "bandpass", freq: 800, q: 4 }, env: { a:0.1, d:0.5, s:0.6, r:0.3 }, vibrato: { speed: 12, depth: 40 } },
    { name: "Cinematic Impact", mode: "noise", filter: { type: "lowpass", freq: 200, q: 5 }, env: { a:0.01, d:1.5, s:0.0, r:2.0 }, filterEnv: { amount: -100, attack: 0.0, decay: 1.0 } },
    { name: "Retro Arp Pluck", mode: "standard", type: "square", filter: { type: "lowpass", freq: 1500, q: 5 }, env: { a:0.005, d:0.2, s:0.0, r:0.1 } },
    { name: "Deep House Organ", mode: "dual", type: "triangle", detune: 12, filter: { type: "lowpass", freq: 1200, q: 1 }, env: { a:0.05, d:0.2, s:0.9, r:0.2 } },
    { name: "Vaporwave Pad", mode: "dual", type: "sine", detune: 8, filter: { type: "lowpass", freq: 800, q: 0 }, env: { a:0.8, d:0.5, s:0.8, r:1.2 }, vibrato: { speed: 1.5, depth: 10 } },
    { name: "Hard Kick Bass", mode: "standard", type: "square", filter: { type: "lowpass", freq: 400, q: 5 }, env: { a:0.01, d:0.3, s:0.4, r:0.1 }, distortion: { amount: 150 } },
    { name: "Ethereal Voice", mode: "fm", type: "triangle", fm: { ratio: 1.0, gain: 600 }, env: { a:0.2, d:0.5, s:0.8, r:0.5 }, vibrato: { speed: 5, depth: 15 }, filter: { type: "bandpass", freq: 1000, q: 2 } },
    
    // 139-152: Battle & Breakcore Expansion
    { name: "Battle Siren", mode: "fm", type: "sawtoorth", fm: { ratio: 1.4, gain: 800 }, env: { a:0.1, d:0.5, s:0.8, r:0.5 }, vibrato: { speed: 8, depth: 50 }, distortion: { amount: 50 } },
    { name: "Mech Bass", mode: "fm", type: "square", fm: { ratio: 0.5, gain: 1000 }, env: { a:0.01, d:0.2, s:0.6, r:0.1 }, distortion: { amount: 200 } },
    { name: "Cyber Shot", mode: "standard", type: "sawtooth", env: { a:0.001, d:0.2, s:0.0, r:0.1 }, pitchEnv: { amount: 2000, drop: 0.1 } },
    { name: "Amen Snare Synth", mode: "noise", filter: { type: "bandpass", freq: 2000, q: 2 }, env: { a:0.001, d:0.1, s:0.0, r:0.05 }, distortion: { amount: 100 } },
    { name: "Hardcore Kick", mode: "standard", type: "sine", env: { a:0.001, d:0.4, s:0.0, r:0.1 }, pitchEnv: { amount: 300, drop: 0.05 }, distortion: { amount: 400 } },
    { name: "Rave Stab", mode: "dual", type: "sawtooth", detune: 350, env: { a:0.01, d:0.3, s:0.0, r:0.2 }, filter: { type: "lowpass", freq: 3000, q: 1 } },
    { name: "Neuro Reese", mode: "dual", type: "sawtooth", detune: 15, distortion: { amount: 100 }, filter: { type: "lowpass", freq: 500, q: 5 }, env: { a:0.05, d:0.5, s:0.8, r:0.3 } },
    { name: "Industrial Grind", mode: "fm", type: "sawtooth", fm: { ratio: 0.13, gain: 1500 }, env: { a:0.01, d:0.5, s:0.5, r:0.2 }, distortion: { amount: 150 } },
    { name: "Combat Strings", mode: "super", type: "sawtooth", detune: 12, env: { a:0.05, d:0.2, s:0.6, r:0.2 }, filter: { type: "highpass", freq: 300, q: 0 } },
    { name: "Chaos Lead", mode: "fm", type: "square", fm: { ratio: 3.14, gain: 600 }, env: { a:0.01, d:0.2, s:0.8, r:0.1 }, vibrato: { speed: 15, depth: 30 } },
    { name: "Glitch Bleep", mode: "standard", type: "sine", env: { a:0.001, d:0.05, s:0.0, r:0.01 }, pitchEnv: { amount: 1000, drop: 0.01 } },
    { name: "War Horn", mode: "super", type: "sawtooth", detune: 8, filter: { type: "lowpass", freq: 400, q: 2 }, env: { a:0.3, d:0.4, s:0.8, r:0.5 }, distortion: { amount: 80 } },
    { name: "Plasma Gun", mode: "fm", type: "sawtooth", fm: { ratio: 5.0, gain: 500 }, pitchEnv: { amount: -1000, drop: 0.3 }, env: { a:0.01, d:0.3, s:0.0, r:0.2 } },
    { name: "Doomsday Drone", mode: "dual", type: "triangle", detune: 2, filter: { type: "lowpass", freq: 100, q: 5 }, env: { a:2.0, d:1.0, s:1.0, r:3.0 }, distortion: { amount: 300 } }
];

// Fill PRESETS
for(let i=0; i<PRESET_DEFS.length; i++) {
    let def = PRESET_DEFS[i] || PRESET_DEFS[0];
    let p = {
        id: i,
        name: def.name,
        mode: def.mode || 'standard',
        type: def.type || 'sine',
        env: def.env || {a:0.1,d:0.1,s:0.5,r:0.1},
        filter: def.filter || {type:'lowpass',freq:20000,q:0},
        vibrato: def.vibrato || null,
        detune: def.detune || 0,
        fm: def.fm || null,
        distortion: def.distortion || null,
        pitchEnv: def.pitchEnv || null, // New Property
        filterEnv: def.filterEnv || null // New Property
    };
    PRESETS.push(p);
}

// Helper to encode WAV
function writeString(view, offset, string) {
  for (let i = 0; i < string.length; i++) {
    view.setUint8(offset + i, string.charCodeAt(i));
  }
}

function floatTo16BitPCM(output, offset, input) {
  for (let i = 0; i < input.length; i++, offset += 2) {
    const s = Math.max(-1, Math.min(1, input[i]));
    output.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
  }
}

function encodeWAV(samples, sampleRate) {
  const buffer = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(buffer);

  /* RIFF identifier */
  writeString(view, 0, 'RIFF');
  /* RIFF chunk length */
  view.setUint32(4, 36 + samples.length * 2, true);
  /* RIFF type */
  writeString(view, 8, 'WAVE');
  /* format chunk identifier */
  writeString(view, 12, 'fmt ');
  /* format chunk length */
  view.setUint32(16, 16, true);
  /* sample format (raw) */
  view.setUint16(20, 1, true);
  /* channel count */
  view.setUint16(22, 1, true); // Mono for now to save complexity/size, or Stereo if we interleaved
  /* sample rate */
  view.setUint32(24, sampleRate, true);
  /* byte rate (sample rate * block align) */
  view.setUint32(28, sampleRate * 2, true);
  /* block align (channel count * bytes per sample) */
  view.setUint16(32, 2, true);
  /* bits per sample */
  view.setUint16(34, 16, true);
  /* data chunk identifier */
  writeString(view, 36, 'data');
  /* data chunk length */
  view.setUint32(40, samples.length * 2, true);

  floatTo16BitPCM(view, 44, samples);

  return view;
}


export class AudioEngine {
  constructor(contextOverride = null) {
    this.ctx = contextOverride;
    this.masterGain = null;
    this.compressor = null;
    this.analyser = null;
    this.convolver = null; 
    this.reverbGain = null;
    this.delayNode = null;
    this.delayFeedback = null;
    this.delayGain = null;
    this.musicBus = null; // Separate bus for music
    this.voiceGain = null; // Separate bus for voice
    this.voiceCompressor = null;
    this.noiseBuffer = null; 
    this.isPlaying = false;
    this.scheduledEvents = []; // Keeps track of active nodes for stopping
    this.tempo = 120;
    this.presets = PRESETS;
    this.visualizerData = new Uint8Array(0);
    this.reverbEnabled = false; // Default off
    this.currentVolume = 0.5; // Reduced default volume from 0.8
    
    // Scheduler State
    this.songEvents = [];
    this.nextEventIndex = 0;
    this.schedulerTimerID = null;
    this.startTime = 0;
    this.lookahead = 0.15; // 150ms lookahead
    this.scheduleInterval = 25; // 25ms check
    
    // If context is overridden (e.g. Offline), we might need to skip some interactive checks
    this.isOffline = contextOverride && (contextOverride instanceof OfflineAudioContext);
  }

  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }

    if (!this.masterGain) {
      // Master Bus Processing
      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.value = -12; // Raised threshold to allow more volume
      this.compressor.knee.value = 30;
      this.compressor.ratio.value = 4; 
      this.compressor.attack.value = 0.005;
      this.compressor.release.value = 0.25;
      this.compressor.connect(this.ctx.destination);
      
      // Analyser (only needed for real-time)
      if (!this.isOffline) {
        this.analyser = this.ctx.createAnalyser();
        this.analyser.fftSize = 256; 
        this.visualizerData = new Uint8Array(this.analyser.frequencyBinCount);
        this.analyser.connect(this.compressor);
      }

      // Master Gain
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.currentVolume; 
      if (this.isOffline) {
          this.masterGain.connect(this.compressor);
      } else {
          this.masterGain.connect(this.analyser);
      }
      
      // Music Bus (Mixes instruments before Master)
      this.musicBus = this.ctx.createGain();
      this.musicBus.gain.value = 0.7; // Lowered to leave headroom for voice
      this.musicBus.connect(this.masterGain);

      // STEREO DELAY (Simple)
      this.delayNode = this.ctx.createDelay(2.0);
      this.delayFeedback = this.ctx.createGain();
      this.delayGain = this.ctx.createGain();
      
      this.delayNode.delayTime.value = 0.375; // 3/8th note approx at 120bpm
      this.delayFeedback.gain.value = 0.3; // moderate feedback
      this.delayGain.gain.value = 0.15; // subtle mix
      
      // Send from Music Bus (not Master) to delay
      this.musicBus.connect(this.delayNode);
      this.delayNode.connect(this.delayFeedback);
      this.delayFeedback.connect(this.delayNode);
      
      // Connect delay output to mix
      if (this.isOffline) {
          this.delayNode.connect(this.delayGain);
          this.delayGain.connect(this.compressor);
      } else {
          this.delayNode.connect(this.delayGain);
          this.delayGain.connect(this.analyser);
      }

      // ETHEREAL REVERB
      this.convolver = this.ctx.createConvolver();
      this.convolver.buffer = this._createEtherealImpulse(3.0); 
      
      this.reverbGain = this.ctx.createGain();
      this.reverbGain.gain.value = this.reverbEnabled ? 0.3 : 0; 
      
      this.musicBus.connect(this.convolver);
      this.convolver.connect(this.reverbGain);

      // VOICE BUS (Connects to master, but can bypass effects if needed)
      this.voiceGain = this.ctx.createGain();
      this.voiceGain.gain.value = 2.0; // Boost vocals significantly
      
      this.voiceCompressor = this.ctx.createDynamicsCompressor();
      this.voiceCompressor.threshold.value = -24;
      this.voiceCompressor.ratio.value = 6;
      this.voiceGain.connect(this.voiceCompressor);
      this.voiceCompressor.connect(this.masterGain);

      // Also send voice to reverb slightly
      const voiceSend = this.ctx.createGain();
      voiceSend.gain.value = 0.2; 
      this.voiceCompressor.connect(voiceSend);
      voiceSend.connect(this.convolver);
      
      if (this.isOffline) {
        this.reverbGain.connect(this.compressor);
      } else {
        this.reverbGain.connect(this.analyser);
      }

      // Create global noise buffer
      const bufferSize = this.ctx.sampleRate * 2; 
      this.noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
    }
    
    if (!this.isOffline && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  setReverb(enabled) {
    this.reverbEnabled = enabled;
    if (this.reverbGain) {
        // Smooth transition
        const now = this.ctx.currentTime;
        const target = enabled ? 0.3 : 0;
        this.reverbGain.gain.setTargetAtTime(target, now, 0.1);
    }
  }

  _createEtherealImpulse(duration) {
      const rate = this.ctx.sampleRate;
      const length = rate * duration;
      const impulse = this.ctx.createBuffer(2, length, rate);
      const left = impulse.getChannelData(0);
      const right = impulse.getChannelData(1);
      
      for (let i = 0; i < length; i++) {
          const n = i / length;
          // Exponential decay for smooth reverb tail
          const decay = Math.pow(1 - n, 2); 
          left[i] = (Math.random() * 2 - 1) * decay;
          right[i] = (Math.random() * 2 - 1) * decay;
      }
      return impulse;
  }

  _makeDistortionCurve(amount) {
    const k = typeof amount === 'number' ? amount : 50;
    const n_samples = 44100;
    const curve = new Float32Array(n_samples);
    const deg = Math.PI / 180;
    for (let i = 0; i < n_samples; ++i) {
      let x = i * 2 / n_samples - 1;
      curve[i] = (3 + k) * x * 20 * deg / (Math.PI + k * Math.abs(x));
    }
    return curve;
  }

  getVisualizerData() {
      if (this.analyser) {
          this.analyser.getByteFrequencyData(this.visualizerData);
          return this.visualizerData;
      }
      return null;
  }

  getFreq(note, octave) {
    if (!note) return 0;
    const key = note.toUpperCase().replace('♭', 'B'); // Handle flat symbol if present
    const base = NOTE_FREQUENCIES[key];
    if (!base) return 0;
    return base * Math.pow(2, octave);
  }

  getPreset(id) {
    // Direct index lookup (Fastest)
    if (typeof id === 'number' && this.presets[id]) return this.presets[id];

    // Handle String / Fuzzy Lookup
    if (typeof id === 'string') {
        const cleanId = id.trim().toLowerCase();
        
        // 1. Check if it's a number in string form
        const num = parseInt(cleanId);
        if (!isNaN(num) && this.presets[num]) return this.presets[num];

        // 2. Exact Name Match
        const exact = this.presets.find(p => p.name.toLowerCase() === cleanId);
        if (exact) return exact;

        // 3. Partial Name Match
        const partial = this.presets.find(p => p.name.toLowerCase().includes(cleanId));
        if (partial) return partial;
    }

    return this.presets[id] || this.presets[0];
  }

  // Play a single note with a specific preset
  playNote(freq, startTime, duration, presetId = 0, volume = 0.7) { // Increased default volume
    if (!this.ctx) return;
    // Safety check for invalid frequencies (NaN, 0, negative)
    if (!Number.isFinite(freq) || freq <= 0) return;
    // Safety check for invalid timing
    if (!Number.isFinite(startTime) || !Number.isFinite(duration)) return;
    
    const preset = this.getPreset(presetId);
    const mainGain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    
    // Routing Setup
    let inputNode = filter; // Default destination for oscillators

    // Apply Distortion if present in preset
    if (preset.distortion) {
        const shaper = this.ctx.createWaveShaper();
        shaper.curve = this._makeDistortionCurve(preset.distortion.amount);
        shaper.oversample = '4x';
        
        // Chain: Source -> Shaper -> Filter
        shaper.connect(filter);
        inputNode = shaper;
    }

    // Routing: Filter -> Gain -> Master
    filter.connect(mainGain);
    mainGain.connect(this.musicBus);

    // Apply Filter Settings
    filter.type = preset.filter.type;
    filter.frequency.setValueAtTime(preset.filter.freq, startTime);
    filter.Q.value = preset.filter.q;
    
    // Apply Filter Envelope (New)
    if (preset.filterEnv) {
        const { amount, attack, decay } = preset.filterEnv;
        const baseFreq = preset.filter.freq;
        // Clamp to valid range (10Hz - 22kHz)
        const targetFreq = Math.max(10, Math.min(22000, baseFreq + amount));
        
        filter.frequency.setValueAtTime(baseFreq, startTime);
        filter.frequency.linearRampToValueAtTime(targetFreq, startTime + attack); // Attack to target
        filter.frequency.exponentialRampToValueAtTime(baseFreq, startTime + attack + decay); // Decay back
    }

    // Apply Envelope
    const { a, d, s, r } = preset.env;
    const totalDur = duration + r;
    
    mainGain.gain.setValueAtTime(0, startTime);
    mainGain.gain.linearRampToValueAtTime(volume, startTime + a);
    mainGain.gain.exponentialRampToValueAtTime(volume * s + 0.001, startTime + a + d);
    mainGain.gain.setValueAtTime(volume * s, startTime + duration);
    mainGain.gain.exponentialRampToValueAtTime(0.001, startTime + totalDur);

    // Apply Pitch Envelope (New Logic)
    const applyPitchEnv = (oscParam) => {
        if (preset.pitchEnv) {
             oscParam.setValueAtTime(freq + preset.pitchEnv.amount, startTime);
             oscParam.exponentialRampToValueAtTime(freq, startTime + preset.pitchEnv.drop);
        } else {
             oscParam.setValueAtTime(freq, startTime);
        }
    };

    const sources = [];

    // --- SYNTHESIS MODES --- //
    
    if (preset.mode === 'standard') {
        const osc = this.ctx.createOscillator();
        osc.type = preset.type;
        applyPitchEnv(osc.frequency); // Use helper
        osc.connect(inputNode);
        osc.start(startTime);
        osc.stop(startTime + totalDur);
        sources.push(osc);
        
        // Add Vibrato
        if (preset.vibrato) this.applyVibrato(osc, startTime, duration, preset.vibrato);
    
    } else if (preset.mode === 'dual') {
        // Two oscillators slightly detuned for thickness
        const osc1 = this.ctx.createOscillator();
        const osc2 = this.ctx.createOscillator();
        
        osc1.type = preset.type;
        osc2.type = preset.type;
        
        // Pitch Env overrides static frequency assignment
        if (preset.pitchEnv) {
             applyPitchEnv(osc1.frequency);
             applyPitchEnv(osc2.frequency);
        } else {
             osc1.frequency.value = freq;
             osc2.frequency.value = freq;
        }
        
        osc1.detune.value = -preset.detune;
        osc2.detune.value = preset.detune;
        
        osc1.connect(inputNode);
        osc2.connect(inputNode);
        
        osc1.start(startTime);
        osc2.start(startTime + totalDur);
        osc1.stop(startTime + totalDur);
        osc2.stop(startTime + totalDur);
        sources.push(osc1, osc2);

    } else if (preset.mode === 'super') {
        // Super Saw/Square - 3 Oscillators with stereo spread if possible (but we are mono/simple stereo here)
        const detuneAmount = preset.detune || 15;
        const osc1 = this.ctx.createOscillator();
        const osc2 = this.ctx.createOscillator();
        const osc3 = this.ctx.createOscillator();
        
        osc1.type = preset.type;
        osc2.type = preset.type;
        osc3.type = preset.type;
        
        if (preset.pitchEnv) {
             applyPitchEnv(osc1.frequency);
             applyPitchEnv(osc2.frequency);
             applyPitchEnv(osc3.frequency);
        } else {
             osc1.frequency.value = freq;
             osc2.frequency.value = freq;
             osc3.frequency.value = freq;
        }
        
        // Center, Leftish, Rightish
        osc1.detune.value = 0;
        osc2.detune.value = -detuneAmount;
        osc3.detune.value = detuneAmount;
        
        osc1.connect(inputNode);
        osc2.connect(inputNode);
        osc3.connect(inputNode);
        
        osc1.start(startTime);
        osc2.start(startTime + totalDur);
        osc3.start(startTime + totalDur);
        
        osc1.stop(startTime + totalDur);
        osc2.stop(startTime + totalDur);
        osc3.stop(startTime + totalDur);
        
        sources.push(osc1, osc2, osc3);

    } else if (preset.mode === 'fm') {
        // Frequency Modulation: Modulator -> Carrier.frequency
        const carrier = this.ctx.createOscillator();
        const modulator = this.ctx.createOscillator();
        const modGain = this.ctx.createGain();

        carrier.type = preset.type || 'sine'; // Allow carrier type variation
        applyPitchEnv(carrier.frequency); // Carrier Pitch

        modulator.type = 'sine';
        // FM Ratio handling with Pitch Env is complex, simplifying:
        // If pitch env exists, we apply it to carrier. Modulator tracks base frequency ratio.
        // Ideally modulator should follow, but for now fixed ratio on base freq:
        modulator.frequency.value = freq * preset.fm.ratio; 
        modGain.gain.value = preset.fm.gain;

        modulator.connect(modGain);
        modGain.connect(carrier.frequency);
        
        carrier.connect(inputNode);
        
        carrier.start(startTime);
        modulator.start(startTime);
        
        carrier.stop(startTime + totalDur);
        modulator.stop(startTime + totalDur);
        
        sources.push(carrier, modulator);

    } else if (preset.mode === 'noise') {
        // Tuned Noise (via bandpass filter which is already attached)
        // We use playback rate to approximate pitch change or just rely on filter
        const bufferSource = this.ctx.createBufferSource();
        bufferSource.buffer = this.noiseBuffer;
        bufferSource.loop = true;
        
        // Try to "tune" noise via playback rate? 
        // 440hz = rate 1.0 (arbitrary reference). 
        // This makes noise "higher" or "lower" pitched.
        // It's not exact notes but gives tonal variation.
        const refFreq = 440;
        bufferSource.playbackRate.value = freq / refFreq; 
        
        bufferSource.connect(inputNode);
        bufferSource.start(startTime);
        bufferSource.stop(startTime + totalDur);
        sources.push(bufferSource);
    }

    // Only track events if we aren't in offline mode (memory optimization)
    if (!this.isOffline) {
        this.scheduledEvents.push(...sources);
        
        // Cleanup after finished
        setTimeout(() => {
            sources.forEach(s => {
                // Remove from tracked list
                const idx = this.scheduledEvents.indexOf(s);
                if(idx > -1) this.scheduledEvents.splice(idx, 1);
            });
        }, (duration + 2.0) * 1000);
    }
  }

  applyVibrato(osc, startTime, duration, params) {
      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      lfo.type = 'sine';
      lfo.frequency.value = params.speed;
      lfoGain.gain.value = params.depth;
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      lfo.start(startTime);
      lfo.stop(startTime + duration + 0.1);
      this.scheduledEvents.push(lfo);
  }

  playSong(songData, voiceBuffers = []) { // Updated Signature
    this.init(); 
    if (!this.isOffline) {
        this.stop(); 
        if (this.ctx.state === 'suspended') this.ctx.resume();

        // Restore Master Volume after stop() muted it
        if (this.masterGain) {
            this.masterGain.gain.cancelScheduledValues(0);
            this.masterGain.gain.setValueAtTime(this.currentVolume, this.ctx.currentTime);
        }
    }
    
    this.isPlaying = true;
    this.tempo = songData.bpm || 120;
    const beatTime = 60 / this.tempo;

    // 1. Flatten the Song into linear events
    this.songEvents = [];
    
    // Add Voice Events
    if (voiceBuffers && voiceBuffers.length > 0) {
        voiceBuffers.forEach(vb => {
            // vb.beat is the starting beat
            const time = vb.beat * beatTime;
            this.songEvents.push({
                time: time,
                type: 'voice',
                buffer: vb.buffer,
                duration: vb.buffer.duration // Store duration for end-time calc
            });
        });
    }

    let globalBeatOffset = 0;
    
    // Default fallback if old data format
    const structure = songData.arrangement || ['A', 'A', 'A', 'A'];
    const patterns = songData.patterns || { 'A': songData }; 

    const leadInsts = songData.lead_instrument_ids || [songData.lead_instrument_id || 0];
    const bassInst = songData.bass_instrument_id || 1;
    const harmInst = songData.harmony_instrument_id || 32;

    const safeGetPattern = (name) => {
        if (patterns[name]) return patterns[name];
        const keys = Object.keys(patterns);
        return keys.length > 0 ? patterns[keys[0]] : null;
    };

    structure.forEach(partName => {
        const part = safeGetPattern(partName);
        if (!part) { globalBeatOffset += 4; return; }

        let maxPartBeats = 0;

        const processTrack = (track, insts, vol, isDrum) => {
            if (!track) return;
            let localBeat = 0;
            
            track.forEach(ev => {
                const startTime = (globalBeatOffset + localBeat) * beatTime;
                
                if (isDrum) {
                    if (ev.type !== 'rest') {
                        this.songEvents.push({
                            time: startTime,
                            type: 'drum',
                            drumType: ev.type,
                            vol: vol,
                            duration: 0.5 // Arbitrary duration for scheduler
                        });
                    }
                } else {
                    const duration = ev.length || 1.0; // Default length if missing
                    // Resolve instrument ID
                    const instId = Array.isArray(insts) 
                        ? (insts[ev.inst || 0] || insts[0]) 
                        : insts;

                    if (instId !== undefined) {
                        if (ev.notes && Array.isArray(ev.notes)) {
                             ev.notes.forEach(n => {
                                 const freq = this.getFreq(n, ev.octave);
                                 if (freq > 0) {
                                     this.songEvents.push({
                                         time: startTime,
                                         type: 'note',
                                         freq: freq,
                                         duration: duration,
                                         inst: instId,
                                         vol: vol
                                     });
                                 }
                             });
                        } else if (ev.note && ev.note !== 'rest') {
                             const freq = this.getFreq(ev.note, ev.octave);
                             if (freq > 0) {
                                 this.songEvents.push({
                                     time: startTime,
                                     type: 'note',
                                     freq: freq,
                                     duration: duration,
                                     inst: instId,
                                     vol: vol
                                 });
                             }
                        }
                    }
                }
                localBeat += ev.length;
            });
            if (localBeat > maxPartBeats) maxPartBeats = localBeat;
        };

        // Boosted track volumes significantly -> Reducing for headroom
        processTrack(part.melody, leadInsts, 0.50, false); 
        processTrack(part.harmony, harmInst, 0.40, false); 
        processTrack(part.bass, bassInst, 0.60, false);    
        processTrack(part.drums, null, 0.70, true);        

        if (maxPartBeats === 0) maxPartBeats = 4;
        globalBeatOffset += maxPartBeats;
    });

    // Calculate total duration based on actual events (handles voices & reverb tail)
    this.totalDuration = 0;
    this.songEvents.forEach(e => {
        const end = e.time + (e.duration || 0.5);
        if (end > this.totalDuration) this.totalDuration = end;
    });
    this.totalDuration += 2.0; // 2s Tail

    // Sort events by time
    this.songEvents.sort((a, b) => a.time - b.time);

    // 2. Schedule
    if (this.isOffline) {
        // Offline: Schedule all at once
        this.songEvents.forEach(ev => {
            if (ev.type === 'drum') {
                this.playDrum(ev.time, ev.drumType);
            } else if (ev.type === 'voice') {
                this.playVoice(ev.time, ev.buffer);
            } else {
                this.playNote(ev.freq, ev.time, ev.duration, ev.inst, ev.vol);
            }
        });
    } else {
        // Realtime: Start Lookahead Scheduler
        this.nextEventIndex = 0;
        this.startTime = this.ctx.currentTime + 0.1; // Start a bit in future
        this.schedulerTimerID = setInterval(() => this.runScheduler(), this.scheduleInterval);
    }
  }

  runScheduler() {
      if (!this.isPlaying) return;
      
      const scheduleUntil = this.ctx.currentTime + this.lookahead;
      const relativeTime = scheduleUntil - this.startTime;

      while (
          this.nextEventIndex < this.songEvents.length && 
          this.songEvents[this.nextEventIndex].time < relativeTime
      ) {
          const ev = this.songEvents[this.nextEventIndex];
          const playTime = this.startTime + ev.time;
          
          // Only schedule if it hasn't passed significantly (lag protection)
          if (playTime >= this.ctx.currentTime - 0.05) {
              if (ev.type === 'drum') {
                  this.playDrum(playTime, ev.drumType);
              } else if (ev.type === 'voice') {
                  this.playVoice(playTime, ev.buffer);
              } else {
                  this.playNote(ev.freq, playTime, ev.duration, ev.inst, ev.vol);
              }
          }
          
          this.nextEventIndex++;
      }

      // Check for end of song based on TOTAL calculated duration
      if (this.ctx.currentTime > (this.startTime + this.totalDuration)) {
           this.stop(); 
      }
  }

  playVoice(time, buffer) {
      if (!this.ctx || !buffer) return;
      const source = this.ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(this.voiceGain);
      source.start(time);
      this.scheduledEvents.push(source);
  }

  playDrum(time, type) {
      if (!this.ctx) return;
      const gain = this.ctx.createGain();
      gain.connect(this.musicBus);
      
      const nodes = [];

      if (type === 'kick') {
          const osc = this.ctx.createOscillator();
          osc.frequency.setValueAtTime(150, time);
          osc.frequency.exponentialRampToValueAtTime(0.01, time + 0.4);
          gain.gain.setValueAtTime(0.8, time); // Reduced from 1.0
          gain.gain.exponentialRampToValueAtTime(0.01, time + 0.4);
          
          // Add click/transient for punch
          const click = this.ctx.createOscillator();
          click.type = 'square';
          click.frequency.setValueAtTime(200, time);
          click.frequency.exponentialRampToValueAtTime(50, time + 0.05);
          const clickGain = this.ctx.createGain();
          clickGain.gain.setValueAtTime(0.2, time); // Reduced from 0.3
          clickGain.gain.exponentialRampToValueAtTime(0.01, time + 0.05);
          click.connect(clickGain);
          clickGain.connect(gain);
          click.start(time);
          click.stop(time + 0.05);
          nodes.push(click);
          
          osc.connect(gain);
          osc.start(time);
          osc.stop(time + 0.4);
          nodes.push(osc);
      } else if (type === 'snare') {
          // Tonal Body
          const osc = this.ctx.createOscillator();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(200, time); 
          osc.frequency.exponentialRampToValueAtTime(100, time + 0.1);
          const toneGain = this.ctx.createGain();
          toneGain.gain.setValueAtTime(0.5, time); // Reduced from 0.7
          toneGain.gain.exponentialRampToValueAtTime(0.01, time + 0.15);
          osc.connect(toneGain);
          toneGain.connect(this.musicBus);
          osc.start(time);
          osc.stop(time + 0.15);
          nodes.push(osc);

          // Noise Snap
          const noise = this.ctx.createBufferSource();
          noise.buffer = this.noiseBuffer;
          const noiseFilter = this.ctx.createBiquadFilter();
          noiseFilter.type = 'highpass';
          noiseFilter.frequency.value = 1000;
          const noiseGain = this.ctx.createGain();
          noiseGain.gain.setValueAtTime(0.5, time); // Reduced from 0.8
          noiseGain.gain.exponentialRampToValueAtTime(0.01, time + 0.2);
          noise.connect(noiseFilter);
          noiseFilter.connect(noiseGain);
          noiseGain.connect(this.musicBus);
          noise.start(time);
          noise.stop(time + 0.2);
          nodes.push(noise);
      } else if (type === 'hihat') {
          const noise = this.ctx.createBufferSource();
          noise.buffer = this.noiseBuffer;
          const filter = this.ctx.createBiquadFilter();
          filter.type = 'highpass';
          filter.frequency.value = 7000; // Brighter
          gain.gain.setValueAtTime(0.3, time); // Reduced from 0.6
          gain.gain.exponentialRampToValueAtTime(0.01, time + 0.04); // Shorter
          noise.connect(filter);
          filter.connect(gain);
          noise.start(time);
          noise.stop(time + 0.04);
          nodes.push(noise);
      } else if (type === 'openhat') {
          const noise = this.ctx.createBufferSource();
          noise.buffer = this.noiseBuffer;
          const filter = this.ctx.createBiquadFilter();
          filter.type = 'highpass';
          filter.frequency.value = 6000;
          gain.gain.setValueAtTime(0.3, time); // Reduced from 0.6
          gain.gain.exponentialRampToValueAtTime(0.01, time + 0.3);
          noise.connect(filter);
          filter.connect(gain);
          noise.start(time);
          noise.stop(time + 0.3);
          nodes.push(noise);
      } else if (type === 'crash') {
          const noise = this.ctx.createBufferSource();
          noise.buffer = this.noiseBuffer;
          const filter = this.ctx.createBiquadFilter();
          filter.type = 'highpass';
          filter.frequency.value = 1000;
          gain.gain.setValueAtTime(0.4, time); // Reduced from 0.7
          gain.gain.exponentialRampToValueAtTime(0.01, time + 2.0);
          noise.connect(filter);
          filter.connect(gain);
          noise.start(time);
          noise.stop(time + 2.0);
          nodes.push(noise);
      } else if (type === 'tom') {
          const osc = this.ctx.createOscillator();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(120, time);
          osc.frequency.exponentialRampToValueAtTime(60, time + 0.2);
          gain.gain.setValueAtTime(0.5, time); // Reduced from 0.8
          gain.gain.exponentialRampToValueAtTime(0.01, time + 0.3);
          osc.connect(gain);
          osc.start(time);
          osc.stop(time + 0.3);
          nodes.push(osc);
      }

      this.scheduledEvents.push(...nodes);
  }

  stop() {
    this.isPlaying = false;
    
    // Clear Scheduler
    if (this.schedulerTimerID) {
        clearInterval(this.schedulerTimerID);
        this.schedulerTimerID = null;
    }

    // Hard Silence on Master
    if (this.masterGain && this.ctx) {
        try {
            this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
            this.masterGain.gain.setValueAtTime(0, this.ctx.currentTime);
        } catch(e) {}
    }

    this.scheduledEvents.forEach(node => {
      try { node.stop(); } catch(e) {}
      try { node.disconnect(); } catch(e) {}
    });
    this.scheduledEvents = [];

    // Suspend to force CPU release
    if(this.ctx && !this.isOffline && this.ctx.state === 'running') {
        this.ctx.suspend().catch(() => {});
    }
  }

  setVolume(val) {
      this.currentVolume = val / 100;
      if (this.masterGain) {
          this.masterGain.gain.cancelScheduledValues(0);
          this.masterGain.gain.setValueAtTime(this.currentVolume, this.ctx.currentTime);
      }
  }

  async renderToWav(songData, voiceBuffers=[]) { // Update Signature
      // 1. Calculate Duration
      const bpm = songData.bpm || 120;
      const beatTime = 60 / bpm;
      let totalBeats = 0;
      
      const structure = songData.arrangement || ['A'];
      const patterns = songData.patterns || { 'A': songData };

      structure.forEach(partName => {
          const part = patterns[partName] || Object.values(patterns)[0];
          if (!part) { totalBeats += 4; return; }
          
          // Consistent length calculation
          const checkLen = (track) => track ? track.reduce((acc, ev) => acc + (ev.length || 1.0), 0) : 0;
          let maxPartBeats = Math.max(
              checkLen(part.melody), 
              checkLen(part.harmony), 
              checkLen(part.bass), 
              checkLen(part.drums)
          );
          if(maxPartBeats === 0) maxPartBeats = 4;
          totalBeats += maxPartBeats;
      });
      
      let totalDuration = (totalBeats * beatTime);
      
      // Expand duration if voice buffers go longer
      if (voiceBuffers && voiceBuffers.length > 0) {
          voiceBuffers.forEach(vb => {
              const vbEnd = (vb.beat * beatTime) + vb.buffer.duration;
              if (vbEnd > totalDuration) totalDuration = vbEnd;
          });
      }

      totalDuration += 3.0; // Tail

      // 2. Create Offline Context
      const sampleRate = 44100;
      const offlineCtx = new OfflineAudioContext(2, Math.ceil(sampleRate * totalDuration), sampleRate);
      
      // 3. Create new Engine instance bound to this offline context
      const offlineEngine = new AudioEngine(offlineCtx);
      
      // 4. Schedule Song
      offlineEngine.playSong(songData, voiceBuffers); // Pass voice
      
      // 5. Render
      const renderedBuffer = await offlineCtx.startRendering();
      
      // 6. Convert to WAV (Interleaved or Mix down to Mono? Let's do Mono mixdown for simplicity/file size in this context, or left channel)
      // Actually, let's do a simple mono mixdown of the stereo buffer
      const left = renderedBuffer.getChannelData(0);
      const right = renderedBuffer.getChannelData(1);
      const mono = new Float32Array(left.length);
      for(let i=0; i<left.length; i++) {
          mono[i] = (left[i] + right[i]) / 2;
      }
      
      return encodeWAV(mono, sampleRate);
  }
}