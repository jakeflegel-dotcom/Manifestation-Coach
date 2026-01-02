let audioContext: AudioContext | null = null;

function getAudioContext(): AudioContext {
  if (!audioContext) {
    audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  return audioContext;
}

export function playChime(frequency: number = 528, duration: number = 0.8): void {
  try {
    const ctx = getAudioContext();
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(frequency, ctx.currentTime);
    
    gainNode.gain.setValueAtTime(0, ctx.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.3, ctx.currentTime + 0.1);
    gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    
    oscillator.start(ctx.currentTime);
    oscillator.stop(ctx.currentTime + duration);
  } catch (e) {
    console.log("Audio not available");
  }
}

export function playStartChime(): void {
  playChime(528, 0.6);
  setTimeout(() => playChime(639, 0.8), 200);
}

export function playEndChime(): void {
  playChime(741, 0.6);
  setTimeout(() => playChime(852, 1.0), 200);
}

export function playTapChime(): void {
  playChime(432, 0.3);
}

function getBestVoice(): SpeechSynthesisVoice | null {
  const voices = window.speechSynthesis.getVoices();
  
  // Priority order for natural-sounding voices
  const preferredVoices = [
    // Premium/Natural voices (usually sound best)
    (v: SpeechSynthesisVoice) => v.name.includes("Natural") && v.lang.startsWith("en"),
    (v: SpeechSynthesisVoice) => v.name.includes("Neural") && v.lang.startsWith("en"),
    (v: SpeechSynthesisVoice) => v.name.includes("Premium") && v.lang.startsWith("en"),
    // Google voices tend to sound natural
    (v: SpeechSynthesisVoice) => v.name.includes("Google") && v.lang.startsWith("en"),
    // Microsoft voices
    (v: SpeechSynthesisVoice) => v.name.includes("Microsoft") && v.lang.startsWith("en") && !v.name.includes("Mobile"),
    // Samantha (macOS) sounds natural
    (v: SpeechSynthesisVoice) => v.name === "Samantha",
    // Karen or Daniel (UK English, often sounds pleasant)
    (v: SpeechSynthesisVoice) => v.name === "Karen" || v.name === "Daniel",
    // Any English voice
    (v: SpeechSynthesisVoice) => v.lang.startsWith("en-US"),
    (v: SpeechSynthesisVoice) => v.lang.startsWith("en"),
  ];
  
  for (const check of preferredVoices) {
    const found = voices.find(check);
    if (found) return found;
  }
  
  return voices[0] || null;
}

export function speakPhrase(text: string, onEnd?: () => void): void {
  if (!("speechSynthesis" in window)) {
    onEnd?.();
    return;
  }
  
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  
  // Slower, more deliberate pace for meditation/affirmation
  utterance.rate = 0.75;
  utterance.pitch = 0.95;
  utterance.volume = 0.85;
  
  const voice = getBestVoice();
  if (voice) {
    utterance.voice = voice;
  }
  
  if (onEnd) {
    utterance.onend = () => onEnd();
  }
  
  window.speechSynthesis.speak(utterance);
}

// Speak multiple phrases with pauses between them
export function speakSequence(phrases: string[], pauseMs: number = 800): void {
  if (!("speechSynthesis" in window)) return;
  
  let index = 0;
  
  const speakNext = () => {
    if (index >= phrases.length) return;
    
    const phrase = phrases[index];
    index++;
    
    if (index < phrases.length) {
      // More phrases to come - add pause after this one
      speakPhrase(phrase, () => {
        setTimeout(speakNext, pauseMs);
      });
    } else {
      // Last phrase
      speakPhrase(phrase);
    }
  };
  
  speakNext();
}
