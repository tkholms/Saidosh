"""Packs voice clips (npy, 32 kHz mono) and effects (wav) into MP3 packs with a byte-range index.

usage: pack.py <voice_dir> <sfx_dir> <out_dir>
<voice_dir>/<character>/<clip>.npy or .wav; see docs/voice-script.csv for every clip and its text.
Voice clips are named <id>.n/.q/.d/.s (name, question, description, sound) or by phrase key.
"""
import glob, json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np, soundfile as sf

voice_dir, sfx_dir, out = sys.argv[1:4]
content = os.path.join(os.path.dirname(__file__), "../../content")
SR = 32000
topic = {}
for f in glob.glob(content + "/*.json"):
    c = os.path.basename(f)[:-5]
    if c != "voice-lines":
        for it in json.load(open(f)):
            for part in "nqds":
                topic.setdefault(f"{it['id']}.{part}", []).append(c)

def mp3(x, rate, sr=SR):
    p = subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(sr), "-ac", "1", "-i", "-", "-ar", str(SR), "-c:a", "libmp3lame", "-b:a", rate,
                        "-write_xing", "0", "-id3v2_version", "0", "-f", "mp3", "-"], input=x.astype(np.float32).tobytes(), stdout=subprocess.PIPE, check=True)
    return p.stdout

def read(f):
    """A take is either .npy (32 kHz) or .wav from a studio in any rate."""
    if f.endswith(".npy"): return np.load(f)
    x, sr = sf.read(f, dtype="float32", always_2d=True)
    x = x.mean(1)
    return np.interp(np.arange(0, len(x), sr / SR), np.arange(len(x)), x).astype(np.float32)

def speech(x):
    loud = np.sqrt(np.mean(np.square(x[np.abs(x) > 0.02]))) if (np.abs(x) > 0.02).any() else 0.1
    x = x * (0.17 / loud)
    x = np.tanh(x / 0.92) * 0.92                       # soft limiter
    n = 160
    x[:n] *= np.linspace(0, 1, n); x[-n * 4:] *= np.linspace(1, 0, n * 4)
    return np.concatenate([x, np.zeros(int(0.09 * SR))])

index = {}
def write(name, clips):
    os.makedirs(os.path.dirname(os.path.join(out, name)) or out, exist_ok=True)
    pos, ix = 0, {}
    with open(os.path.join(out, name + ".mp3"), "wb") as f:
        for k, b in clips:
            f.write(b); ix[k] = [pos, pos + len(b)]; pos += len(b)
    index[name] = ix

pool = ThreadPoolExecutor(2)
for v in sorted(os.listdir(voice_dir)):
    packs = {}
    have = {os.path.splitext(os.path.basename(f))[0]: f for f in glob.glob(f"{voice_dir}/{v}/*.*")}
    for k in sorted(have):
        if "~" in k: continue
        # "fruits~orange.n" wins over "orange.n" when two topics share an id
        for c in topic.get(k, ["common"]):
            packs.setdefault(c, []).append((k, have.get(f"{c}~{k}", have[k])))
    for c, l in packs.items():
        write(f"{v}/{c}", list(zip([k for k, _ in l], pool.map(lambda kf: mp3(speech(read(kf[1])), "56k"), l))))
fx = []
for f in sorted(glob.glob(sfx_dir + "/*.wav")):
    k = os.path.basename(f)[:-4]; x, sr = sf.read(f, dtype="float32")
    if k.startswith("music"): write(k, [(k, mp3(x, "80k", sr))])
    else: fx.append((k, mp3(np.concatenate([x, np.zeros(int(.05 * sr), np.float32)]), "80k", sr)))
write("sfx", fx)
json.dump(index, open(out + "/index.json", "w"), separators=(",", ":"))
print({k: len(v) for k, v in index.items()}, sum(os.path.getsize(p) for p in glob.glob(out + "/**/*.mp3", recursive=True)) // 1024, "KB")
