"""Build one frame-aligned mono WAV per timeline entry. Run from repo root."""
import json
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


def effects(shot, index, samples):
    t = np.arange(samples) / RATE
    rng = np.random.default_rng(index)
    noise = rng.standard_normal(samples)
    fx = shot["effect"]
    mix = np.zeros(samples)
    if fx in ("shockwave", "giant_impact", "grayscale_flash"):
        # Drum drop with a short noisy attack. Stronger at peak zoom.
        strength = 0.22 if fx == "giant_impact" else 0.15
        phase = 2 * np.pi * (54 * t + 4 * (1 - np.exp(-32 * t)))
        mix += strength * (np.sin(phase) + 0.35 * np.sin(2 * phase)) * np.exp(-7 * t)
        mix += 0.052 * noise * np.exp(-48 * t)
    if fx != "none" or shot["camera"] == "dynamic_push":
        # Filtered air sweeps into the next cut.
        air = np.convolve(noise, np.ones(12) / 12, mode="same")
        remaining = t
        mix += 0.12 * air * np.exp(-((remaining - 0.09) / 0.085) ** 2)
    if fx == "purple_burst":
        swell = np.sin(np.pi * t / t[-1]) ** 2
        mix += 0.023 * swell * (np.sin(2*np.pi*110*t) + np.sin(2*np.pi*113*t))
    return mix


def main():
    shots = json.loads(Path("src/timeline.json").read_text())
    voice = PiperVoice.load(MODEL)
    OUTPUT.mkdir(parents=True, exist_ok=True)
    cues = []
    for index, shot in enumerate(shots):
        line = shot.get("ttsText", shot["narration"])
        if not shot["narration"].strip() or not line.strip():
            raise ValueError(f"Empty narration or ttsText at beat {index}")
        samples = shot["frames"] * RATE // FPS
        mix = speech(voice, line, samples) + effects(shot, index, samples)
        mix[:72] *= np.linspace(0, 1, 72)
        mix[-480:] *= np.linspace(1, 0, 480)
        mix *= min(1, 0.88 / np.max(abs(mix)))
        with wave.open(str(OUTPUT / f"{index}.wav"), "wb") as wav:
            wav.setparams((1, 2, RATE, samples, "NONE", "NONE"))
            wav.writeframes((mix * 32767).astype("<i2").tobytes())
        print(index, line)
        cues.append([shot["caption"], shot["frames"], shot["effect"], shot["camera"], line])
    (OUTPUT / "cues.json").write_text(json.dumps(cues) + "\n")


if __name__ == "__main__":
    main()
