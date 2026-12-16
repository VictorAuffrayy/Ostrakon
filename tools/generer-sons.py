# Usage : python3 tools/generer-sons.py app/assets/sons  (demande numpy et ffmpeg)
# Synthèse des sons d'Ostrakon : lyre (Karplus-Strong), cloches, tambour sur cadre.
# Sortie : WAV 44,1 kHz mono dans le dossier passé en argument, puis encodage MP3 par ffmpeg.
import os, subprocess, sys, wave
import numpy as np

SR = 44100
OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(7)

def note(n):  # n = demi-tons depuis La 440
    return 440.0 * 2 ** (n / 12)

D = -7  # Ré

def pluck(f, dur, bright=0.5, decay=0.996):
    """Corde pincée (Karplus-Strong), calculée par blocs d'une période."""
    N = max(2, int(SR / f))
    total = int(SR * dur)
    buf = rng.uniform(-1, 1, N)
    # Adoucit l'attaque : un bruit filtré sonne plus « lyre » que « clavecin ».
    for _ in range(int((1 - bright) * 4)):
        buf = 0.5 * (buf + np.roll(buf, 1))
    out = np.empty(total + N)
    out[:N] = buf
    i = N
    while i < total:
        prev = out[i - N:i]
        blk = decay * 0.5 * (prev + np.concatenate(([out[i - N - 1] if i - N - 1 >= 0 else 0], prev[:-1])))
        n = min(N, total - i)
        out[i:i + n] = blk[:n]
        i += N
    y = out[:total]
    env = np.minimum(1, np.arange(total) / (SR * 0.003))
    return y * env

def bell(f, dur, partials=((1, 1), (2.76, 0.5), (5.4, 0.25), (8.93, 0.12)), tau=0.8):
    t = np.arange(int(SR * dur)) / SR
    y = np.zeros_like(t)
    for k, a in partials:
        y += a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * k / tau)
    return y * np.minimum(1, t / 0.002)

def sine(f, dur, tau=0.3):
    t = np.arange(int(SR * dur)) / SR
    return np.sin(2 * np.pi * f * t) * np.exp(-t / tau) * np.minimum(1, t / 0.004)

def drum(dur=0.5, f0=140, f1=55, noise=0.25, tau=0.18):
    t = np.arange(int(SR * dur)) / SR
    f = f1 + (f0 - f1) * np.exp(-t / 0.04)
    ph = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(ph) * np.exp(-t / tau)
    n = rng.uniform(-1, 1, len(t)) * np.exp(-t / 0.02) * noise
    return body + n

def noise(dur, tau=0.5, lp=6):
    n = rng.uniform(-1, 1, int(SR * dur))
    for _ in range(lp):
        n = 0.5 * (n + np.roll(n, 1))
    t = np.arange(len(n)) / SR
    return n * np.exp(-t / tau)

def mix(total, *parts):
    """parts : (début en s, signal, gain)."""
    y = np.zeros(int(SR * total))
    for start, sig, g in parts:
        i = int(SR * start)
        n = min(len(sig), len(y) - i)
        if n > 0:
            y[i:i + n] += g * sig[:n]
    return y

def reverb(y, mix_=0.25):
    out = y.copy()
    for d, g in ((0.031, 0.5), (0.047, 0.4), (0.071, 0.33), (0.113, 0.25), (0.157, 0.18), (0.229, 0.12)):
        k = int(SR * d)
        out[k:] += g * mix_ * y[:-k]
    return out

def save(name, y, peak=0.8, loop=False):
    y = reverb(y) if not loop else y
    m = np.max(np.abs(y)) or 1
    y = y / m * peak
    fade = int(SR * 0.01)
    if not loop:
        y[-fade:] *= np.linspace(1, 0, fade)
    path = os.path.join(OUT, name + '.wav')
    with wave.open(path, 'w') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((y * 32767).astype('<i2').tobytes())
    br = '96k' if loop else '64k'
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', path, '-codec:a', 'libmp3lame', '-b:a', br, path[:-4] + '.mp3'], check=True)
    os.remove(path)

DOR = [0, 2, 3, 5, 7, 9, 10]  # mode dorien
def deg(i, base=D):
    o, k = divmod(i, 7)
    return base + 12 * o + DOR[k]

# --- Effets ---
save('tap', mix(0.12, (0, sine(note(D + 24), 0.1, 0.025), 0.6), (0, noise(0.05, 0.008, 2), 0.25)), peak=0.5)
save('pieces', mix(0.6, (0, bell(note(D + 31), 0.5, tau=0.25), 1), (0.08, bell(note(D + 36), 0.5, tau=0.3), 1)), peak=0.6)
save('niveau', mix(0.9, *[(i * 0.08, pluck(note(deg(7 + 2 * i)), 0.8, 0.7), 1) for i in range(4)]), peak=0.7)
save('autel', mix(2.2,
    (0, drum(1.2, 70, 38, 0.1, 0.6), 1.0),
    (0, noise(2.0, 0.9, 10), 0.5),
    *[(0.3 + i * 0.12, bell(note(deg(10 + i)), 1.2, tau=0.5), 0.35) for i in range(10)]), peak=0.8)
save('rare3', mix(0.9, *[(i * 0.03, pluck(note(deg(i * 2 + 7)), 0.9, 0.6), 0.8) for i in range(3)]), peak=0.6)
save('rare4', mix(1.4, *[(i * 0.05, bell(note(deg(i * 2 + 9)), 1.3, tau=0.6), 0.8) for i in range(4)],
    (0, noise(0.8, 0.3, 1), 0.15)), peak=0.75)
save('rare5', mix(3.0,
    (0, noise(2.5, 0.7, 3), 1.0),        # coup de tonnerre
    (0, drum(1.5, 90, 35, 0.4, 0.5), 1.2),
    *[(0.35 + i * 0.07, bell(note(deg(i * 2 + 7) ), 2.4, tau=1.2), 0.6) for i in range(5)],
    (0.35, sine(note(D - 12), 2.4, 1.0), 0.5)), peak=0.9)
save('victoire', mix(2.4,
    *[(i * 0.11, pluck(note(deg(7 + 2 * i)), 1.5, 0.8), 1) for i in range(4)],
    *[(0.5, pluck(note(deg(k)), 1.9, 0.8), 0.7) for k in (7, 9, 11, 14)],
    (0, drum(0.5), 0.8), (0.44, drum(0.5), 0.8)), peak=0.8)
save('defaite', mix(2.0,
    *[(i * 0.22, pluck(note(deg(9 - i)), 1.4, 0.4, 0.993), 1) for i in range(4)],
    (0, drum(1.0, 80, 40, 0.1, 0.5), 0.8)), peak=0.7)
save('ultime', mix(0.9, (0, noise(0.6, 0.25, 0), 0.7), (0.05, drum(0.8, 160, 45, 0.3, 0.3), 1)), peak=0.7)
save('coup', mix(0.25, (0, drum(0.25, 200, 80, 0.5, 0.06), 1)), peak=0.45)
save('refus', mix(0.3, (0, sine(note(D - 5), 0.25, 0.08), 1), (0.09, sine(note(D - 8), 0.2, 0.08), 1)), peak=0.45)

# --- Musiques en boucle ---
def music(name, bpm, bars, pattern, drums, chords, pad=0.12):
    beat = 60 / bpm
    total = bars * 4 * beat
    parts = []
    for b in range(bars):
        ch = chords[b % len(chords)]
        t0 = b * 4 * beat
        # Bourdon : fondamentale et quinte, tenues
        for k in (ch, ch + 4):
            parts.append((t0, sine(note(deg(k) - 12), 4 * beat + 0.5, 3.0), pad))
        for step, d in enumerate(pattern):
            if d is None:
                continue
            parts.append((t0 + step * beat / 2, pluck(note(deg(ch + d)), 1.6, 0.55, 0.995), 0.5))
        for step, g in enumerate(drums):
            if g:
                parts.append((t0 + step * beat / 2, drum(0.5, 120, 50, 0.2, 0.15), g))
    y = mix(total + 2, *parts)
    # Bouclage : la traîne au-delà de la fin revient au début.
    n = int(SR * total)
    tail = y[n:]
    y = y[:n]
    y[:len(tail)] += tail
    y = reverb(y, 0.3)
    save(name, y, peak=0.6, loop=True)

music('musique-temple', 72, 8, [7, None, 9, 11, None, 9, 7, None], [0] * 8, [0, 0, 3, 3, 4, 4, 2, 6])
music('musique-combat', 112, 8, [7, 9, 11, 9, 7, 11, 12, 11], [0.6, 0, 0.3, 0.3, 0.6, 0, 0.3, 0], [0, 0, 5, 4, 0, 0, 3, 4])
print('ok')
