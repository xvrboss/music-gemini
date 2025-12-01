export async function checkModeration(text) {
  if (!text) return { safe: true };
  try {
    const result = await websim.chat.completions.create({
      messages: [
        {
          role: "system",
          content: "You are a content safety filter. Analyze the text for racism, hate speech, slurs, sexual violence, or extreme offensiveness. Respond strictly with JSON: { \"safe\": boolean, \"reason\": \"short_reason\" }."
        },
        { role: "user", content: text }
      ],
      json: true
    });
    const parsed = JSON.parse(result.content);
    return parsed;
  } catch (e) {
    console.error("Moderation AI Error", e);
    return { safe: true }; // Fail open on API error to prevent lockout
  }
}

export async function generateTrackData(prompt, style, instrumentIds, duration, creativity, logCallback, options = {}) {
  logCallback("Gemini 3 Pro: Connecting to mainframe...");
  
  const { lyricsMode, lyricsText, timelineYear, quality, referenceSong } = options;

  const creativityVal = parseInt(creativity) || 50;
  let creativityPrompt = "";
  
  // Expanded Creativity Logic
  if (creativityVal <= 20) {
      creativityPrompt = "EXTREME SIMPLICITY: Strictly on-beat, repetitive nursery-rhyme melodies. Use only roots and 5ths in bass. Basic triads (I, IV, V). Predictable structure.";
  } else if (creativityVal <= 40) {
      creativityPrompt = "RADIO POP: Very catchy, consonant melodies. Standard 4-chord loops. Clear verse-chorus structure. Avoid dissonance.";
  } else if (creativityVal <= 60) {
      creativityPrompt = "BALANCED: Mix of catchy hooks and interesting variations. Use passing notes, syncopation, and standard song structure with a distinct bridge.";
  } else if (creativityVal <= 80) {
      creativityPrompt = "SOPHISTICATED: Use Jazz/Fusion elements. 7th and 9th chords. Syncopated funk rhythms. Modal interchange (borrowed chords). complex basslines.";
  } else {
      creativityPrompt = "EXPERIMENTAL/AVANT-GARDE: Break musical norms. Use chromaticism, rapid key changes, polyrhythms, and irregular phrasing. Surprise the listener with sudden intensity changes and exotic scales.";
  }

  let instrumentPrompt = "";
  if (instrumentIds && instrumentIds.trim().length > 0) {
      instrumentPrompt = `USER REQUESTED INSTRUMENTS: The user wants these specific sounds: [${instrumentIds}]. You can use the IDs OR the Names of the instruments from the list below.`;
  } else {
      instrumentPrompt = "Select 2-4 complimentary lead instrument IDs and switch between them in the melody for variety.";
  }

  // Improved duration handling in system prompt
  const systemPrompt = `
  You are Gemini 3 Pro, a world-class AI composer.
  
  TASK:
  Compose a rich, professional track based on:
  - THEME: "${prompt}"
  - STYLE: "${style || 'Catchy, Melodic'}"
  - ERA: ${timelineYear || '2025'} (Influence the genre norms)
  - QUALITY: ${quality || 'high'}
  - TARGET DURATION: "${duration}"
  - CREATIVITY: ${creativityVal}% (${creativityPrompt})
  - INSTRUMENTS: ${instrumentPrompt}
  - LYRICS MODE: ${lyricsMode}
  ${referenceSong ? `- REFERENCE SONG: "${referenceSong}" (Capture the vibe/tempo/instrumentation of this track, but write ORIGINAL melody/chords)` : ''}
  ${lyricsMode === 'manual' ? `- USER LYRICS to Arrange: "${lyricsText}"` : ''}
  
  CRITICAL - DURATION & STRUCTURE:
  To achieve the target duration of ${duration}:
  1. Define DISTINCT patterns: "Intro", "Verse", "Chorus", "Bridge", "Outro".
  2. "Verse" should be lower energy/sparse, "Chorus" high energy/dense.
  3. EXTEND the "arrangement" array to fill time. You MUST provide enough arrangement items.
  4. A single pattern = 4-8 bars (approx 8-16s at 120bpm).
  5. For "Short" (~30s): [Intro, Verse, Chorus, Outro]
  6. For "2 minutes": [Intro, Verse, Chorus, Verse, Chorus, Bridge, Chorus, Outro]
  
  STYLE GUIDES:
  - DANCE: 128 BPM. Four-on-the-floor. Saw leads (Inst 40, 129). Off-beat open hats. Piano riffs (Inst 10). High energy build-ups.
  - TRAP: 140-160 BPM (Half-time feel). Heavy 808 slides (Inst 127). Fast Hi-Hat rolls (1/32). Minor/Phrygian scales. Dark Bells (Inst 128).
  - LOFI: 70-90 BPM. Swing rhythm. Inst 117 (Lo-Fi Piano). Extended 7th/9th chords. Relaxed, simple drums.
  - ROCK/METAL: 130-170 BPM. Driving 8th note bass. Power chords in Harmony. Distortion (Inst 111, 137). Aggressive.
  - TECHNO/HOUSE: 120-130 BPM. Four-on-the-floor Kick. Off-beat high hats. Repetitive, hypnotic bass loops.
  - ORCHESTRAL: 60-100 BPM. Dynamic swells. Use Strings (Inst 69, 110), Brass (Inst 61, 112). Emotionally evocative.
  
  IMPORTANT: Ensure JSON is valid and complete. Close all arrays and objects.
  
  COMPOSITION RULES (ADVANCED):
  1. MELODY: Must have a clear 'motif' that repeats. Use syncopation (off-beats). Vary note lengths (mix 0.25, 0.5, and 1.0). Avoid random notes; stick to a key (Scale).
  2. HARMONY: Use full chords (3-4 notes) in 'harmony' track. Progressions: ii-V-I, I-vi-IV-V, or i-VI-III-VII (pop/anime).
  3. BASS: Solid groove. Lock with the Kick drum. Use root notes + 5ths + octaves.
  4. DRUMS: Create varied beats. Use 'clap' on beat 3 for Trap. Use 'snare' on 2/4 for Rock/Pop.
  5. INSTRUMENT SWITCHING: Use "inst": index (0-based) in melody notes to trade off between lead instruments (Call and Response).
  
  INSTRUMENT MAPPING:
  If the user requests an instrument by name (e.g. "Piano"), you may output that name string in the "lead_instrument_ids" array.
  
  INSTRUMENT IDs (0-138):
  0-9 Retro | 10-19 FM | 20-29 Bass | 30-39 Pad | 40-49 Lead | 50-59 Keys | 60-69 Orch | 70-79 FX | 80-89 Perc | 90-99 Ethereal
  100-111 Modern Solos | 112-126 Cinematic/Adv | 127 Trap 808 | 128 Trap Bell
  NEW: 129 Future Saw | 130 Liquid Bass | 131 Crystal Keys | 132 Cyber Growl | 133 Cinematic | 134 Retro Arp | 135 Deep Organ | 136 Vapor Pad | 137 Hard Bass | 138 Ethereal Voice
  139-152 Battle/Breakcore: 139 Battle Siren | 140 Mech Bass | 141 Cyber Shot | 142 Amen Snare | 143 Hard Kick | 144 Rave Stab | 145 Neuro Reese | 146 Industrial | 147 Combat Str | 148 Chaos | 149 Glitch | 150 War Horn | 151 Plasma | 152 Doomsday
  
  OUTPUT FORMAT (STRICT JSON):
  {
    "title": "Track Title",
    "bpm": 120,
    "emotion": "Mood description",
    "visual_art_prompt": "Pixel art description...",
    "lead_instrument_ids": [111, 100],
    "bass_instrument_id": 22,
    "harmony_instrument_id": 35,
    "arrangement": ["Intro", "Verse", "Chorus", "Verse", "Chorus", "Outro"],
    "lyrics_map": {
        "Verse": "Lyrics for verse here...",
        "Chorus": "Lyrics for chorus here..."
    },
    "patterns": {
      "Verse": { 
        "melody": [
          {"note": "C", "octave": 5, "length": 0.5, "inst": 0}, 
          {"note": "rest", "length": 0.5},
          {"note": "G", "octave": 5, "length": 1.0, "inst": 1}
        ],
        "harmony": [
          {"notes": ["C", "E", "G"], "octave": 4, "length": 2.0},
          {"notes": ["F", "A", "C"], "octave": 4, "length": 2.0}
        ],
        "bass": [
          {"note": "C", "octave": 2, "length": 0.5},
          {"note": "C", "octave": 3, "length": 0.5} 
        ],
        "drums": [
           {"type": "kick", "length": 1},
           {"type": "clap", "length": 1}
        ] 
      },
      "Chorus": {
         "melody": [], "harmony": [], "bass": [], "drums": []
      }
    }
  }

  LYRICS INSTRUCTION:
  ${lyricsMode === 'none' ? 'Do NOT include a "lyrics_map".' : 'Include a "lyrics_map" object. Keys must match the pattern names (e.g. "Verse", "Chorus"). Values should be SHORT, rhythmic lyrics (1-2 lines max) that fit within 8 bars.'}
  `;

  const attemptGen = async (retry = false) => {
    try {
      if(retry) logCallback("Gemini 3 Pro: Retrying synthesis...");
      
      const completion = await websim.chat.completions.create({
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `Generate track. Theme: ${prompt}. Style: ${style}. Duration: ${duration}.` }
        ],
        json: true
      });
      
      let content = completion.content;
      
      // Robust JSON Extraction
      const start = content.indexOf('{');
      const end = content.lastIndexOf('}');
      
      if (start === -1 || end === -1) {
        throw new Error("Model failed to output JSON object.");
      }
      
      const jsonStr = content.substring(start, end + 1);
      
      let result;
      try {
        result = JSON.parse(jsonStr);
      } catch (parseErr) {
        logCallback("Gemini 3 Pro: JSON Fragmented. Attempting Neural Repair...");
        // Auto-repair logic
        try {
            const repair = await websim.chat.completions.create({
                messages: [
                    { role: "system", content: "You are a JSON repair tool. Fix the following broken/truncated JSON string and return ONLY the valid JSON object." },
                    { role: "user", content: jsonStr }
                ],
                json: true
            });
            result = JSON.parse(repair.content);
            logCallback("Gemini 3 Pro: Repair successful.");
        } catch (repairErr) {
            console.error("Repair failed", repairErr);
            throw new Error("JSON Repair Failed");
        }
      }
      
      // Validate Structure
      if (!result.patterns || !result.arrangement) throw new Error("Missing patterns or arrangement");

      // Sanitize Data
      Object.keys(result.patterns).forEach(key => {
          const p = result.patterns[key];
          if (!p.melody) p.melody = [];
          if (!p.harmony) p.harmony = [];
          if (!p.bass) p.bass = [];
          if (!p.drums) p.drums = [];
          
          // Ensure lead_instrument_ids exists if lead_instrument_id is present
          if (!result.lead_instrument_ids && result.lead_instrument_id) {
              result.lead_instrument_ids = [result.lead_instrument_id];
          }
      });

      logCallback(`Gemini 3 Pro: Composition complete. Mood: ${result.emotion || "Unknown"}`);
      return result;
    } catch (e) {
      console.error("Generation attempt failed:", e);
      return null;
    }
  };

  // Attempt 1
  let result = await attemptGen(false);
  
  // Retry once if failed
  if (!result) {
    logCallback("Gemini 3 Pro: Packet loss detected. Rerouting...");
    result = await attemptGen(true);
  }
  
  return result;
}

export async function generateAlbumArt(description, logCallback, artStyle = 'pixel') {
  logCallback("Gemini 3 Pro: Rendering cover art...");
  
  try {
    let stylePrompt = "pixel art, 16-bit"; // Default
    
    if (artStyle === 'realistic') {
        stylePrompt = "photorealistic, 4k, highly detailed, cinematic lighting, photography";
    } else if (artStyle === '3d') {
        stylePrompt = "3d render, blender, unreal engine 5, octane render, glossy";
    } else if (artStyle === 'anime') {
        stylePrompt = "90s anime style, cel shaded, studio ghibli aesthetic, vibrant";
    } else if (artStyle === 'abstract') {
        stylePrompt = "abstract digital art, fractals, geometric shapes, surreal";
    } else if (artStyle === 'sketch') {
        stylePrompt = "rough pencil sketch, charcoal, artistic, hand drawn";
    } else if (artStyle === 'vaporwave') {
        stylePrompt = "vaporwave, pastel neon, 80s synth-retro, VHS grain, dreamy gradients";
    } else if (artStyle === 'synthwave') {
        stylePrompt = "synthwave neon, bold magentas and cyans, retro-futuristic cityscape, glowing grid";
    } else if (artStyle === 'cyberpunk') {
        stylePrompt = "cyberpunk neon noir, rainy streets, holograms, gritty futuristic city, high contrast";
    } else if (artStyle === 'minimal') {
        stylePrompt = "minimal flat graphic, clean vectors, bold shapes, limited palette, negative space";
    } else if (artStyle === 'glitch') {
        stylePrompt = "glitch art, datamosh, digital artifacts, RGB split, chaotic overlays";
    } else if (artStyle === 'noir') {
        stylePrompt = "film-noir, monochrome, high contrast lighting, cinematic grain, moody shadows";
    }

    // Mix in some random flavors based on the base style
    const enhancedPrompt = `album cover art, ${description}, ${stylePrompt}, high quality, aesthetic, 1:1 aspect ratio, no text`;
    
    const result = await websim.imageGen({
      prompt: enhancedPrompt,
      aspect_ratio: "1:1"
    });
    logCallback("Gemini 3 Pro: Art rendered.");
    return result.url;
  } catch (e) {
    logCallback("Error: Image gen failed.");
    return null;
  }
}