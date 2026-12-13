"""Build one frame-aligned mono WAV per timeline entry. Run from repo root."""
import json
import re
from pocketsphinx import Decoder
import subprocess
import wave
from pathlib import Path

import numpy as np
from piper import PiperVoice, SynthesisConfig

RATE = 24000
FPS = 30
OUTPUT = Path("public/audio")
MODEL = Path(".voices/en_US-joe-medium.onnx")


def speech(voice, line, samples):
    config = SynthesisConfig(length_scale=1.03)
    chunks = [chunk.audio_float_array for chunk in voice.synthesize(line, config)]
    raw = np.concatenate(chunks)
    active = np.flatnonzero(abs(raw) > 0.008)
    if not active.size:
        raise ValueError(f"No speech generated for {line}")
    rate = voice.config.sample_rate
    raw = raw[max(0, active[0] - rate // 50):active[-1] + rate // 12]
    # Preserve pitch on short cuts and leave a little room before the next line.
    tempo = max(1, len(raw) / rate / (samples / RATE - 0.12))
    if tempo > 1.5:
        raise ValueError(f"Shorten this line for the available frames: {line}")
    filters = f"highpass=f=80,atempo={tempo},acompressor=threshold=0.12:ratio=3"
    pcm = subprocess.check_output([
        "ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(rate), "-i", "-",
        "-af", filters, "-ar", str(RATE), "-f", "f32le", "-"
    ], input=raw.astype("<f4").tobytes())
    x = np.frombuffer(pcm, dtype="<f4")
    if len(x) > samples or not np.any(x):
        raise ValueError(f"Invalid speech duration for {line}")
    # Level speech before adding effects. Soft-limit brief consonant peaks.
    x = 0.78 * np.tanh(x * (0.19 / np.sqrt(np.mean(x ** 2))))
    x[-240:] *= np.linspace(1, 0, 240)
    return np.pad(x, (0, samples - len(x)))


def captions(decoder, audio, text, spoken):
    """Align clean words against the final tempo-adjusted voice, before SFX."""
    words = text.upper().split()
    tokens = spoken.lower().split()
    if len(words) != len(tokens):
        raise ValueError("Use hyphens for multi-part pronunciation overrides")
    phones = [re.findall("[a-z']+", token) for token in tokens]
    transcript = " ".join(piece for parts in phones for piece in parts)
    pcm = subprocess.check_output([
        "ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(RATE), "-i", "-",
        "-ar", "16000", "-f", "s16le", "-"
    ], input=audio.astype("<f4").tobytes())
    decoder.set_align_text(transcript)
    decoder.start_utt()
    decoder.process_raw(pcm, full_utt=True)
    decoder.end_utt()
    segments = [seg for seg in decoder.seg() if seg.word not in ("<sil>", "<s>", "</s>", "[NOISE]")]
    if len(segments) != len(transcript.split()):
        raise ValueError(f"Check pronunciation and dictionary for {spoken}")
    starts = []
    offset = 0
    for parts in phones:
        starts.append(round(segments[offset].start_frame * FPS / 100))
        offset += len(parts)
    starts[0] = 0
    cues = []
    for i, (word, start) in enumerate(zip(words, starts)):
        if (cues and start - cues[-1]["from"] < 6 and
                " " not in cues[-1]["text"] and len(cues[-1]["text"] + word) < 13):
            cues[-1]["text"] += " " + word
        else:
            cues.append(dict(text=word, **{"from": start}))
    return cues


def effects(shot, index, samples):
    t = np.arange(samples) / RATE
    noise = np.random.default_rng(index).standard_normal(samples)
    fx = shot["effect"]
    air = np.convolve(noise, np.ones(12) / 12, mode="same")
    mix = np.zeros(samples)
    if fx in ("rush", "draw", "drop", "steam"):
        for i in range(6 if fx == "rush" else 1):
            mix += 0.10 * air * np.exp(-((t - 0.17 - i * 0.27) / 0.13) ** 2)
    if fx in ("crack", "blast", "rubble", "pulse", "drop"):
        u = np.maximum(0, t - (shot["frames"] / FPS * 0.65 if fx == "drop" else 0))
        phase = 2 * np.pi * (49 * u + 4 * (1 - np.exp(-32 * u)))
        mix += 0.18 * np.sin(phase) * np.exp(-6 * u)
        mix += 0.067 * noise * np.exp(-42 * u) * (u > 0)
    if fx in ("fusion", "charge", "blast", "barrier"):
        swell = np.sin(np.pi * t / t[-1])
        mix += 0.035 * swell * np.sin(2*np.pi*(96*t+33*t*t))
    return mix


def main():
    shots = json.loads(Path("src/timeline.json").read_text())
    voice = PiperVoice.load(MODEL)
    OUTPUT.mkdir(parents=True, exist_ok=True)
    decoder = Decoder(loglevel="ERROR")
    cues = []
    stems = {"narration": [], "effects": []}
    for index, shot in enumerate(shots):
        line = shot.get("ttsText", shot["narration"])
        if not shot["narration"].strip() or not line.strip():
            raise ValueError(f"Empty narration or ttsText at beat {index}")
        samples = shot["frames"] * RATE // FPS
        vocal = speech(voice, line, samples)
        words = captions(decoder, vocal, shot["narration"], line)
        fx = effects(shot, index, samples)
        stems["narration"].append(vocal)
        stems["effects"].append(fx)
        mix = vocal + fx
        mix[:72] *= np.linspace(0, 1, 72)
        mix[-480:] *= np.linspace(1, 0, 480)
        mix *= min(1, 0.88 / np.max(abs(mix)))
        with wave.open(str(OUTPUT / f"{index}.wav"), "wb") as wav:
            wav.setparams((1, 2, RATE, samples, "NONE", "NONE"))
            wav.writeframes((mix * 32767).astype("<i2").tobytes())
        print(index, line)
        cues.append(dict(frames=shot["frames"], effect=shot["effect"], line=line, words=words))
    Path("out").mkdir(exist_ok=True)
    for name, chunks in stems.items():
        with wave.open(f"out/{name}.wav", "wb") as wav:
            wav.setparams((1, 2, RATE, 0, "NONE", "NONE"))
            wav.writeframes((np.concatenate(chunks).clip(-1, 1) * 32767).astype("<i2").tobytes())
    Path("src/cues.json").write_text(json.dumps(cues, indent=2) + "\n")


if __name__ == "__main__":
    main()
