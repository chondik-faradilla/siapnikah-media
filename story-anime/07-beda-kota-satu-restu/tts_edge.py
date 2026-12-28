# Edge neural TTS, one file per line, sequential with retries (parallel calls get rate-limited).
# Reads narr.json: [{"t": 0.5, "who": "V", "text": "...", "say": "(optional spoken form)", "nosub": true?}, ...]
# Writes voice/lNN.wav (trimmed, 48 kHz mono), adds "dur" to narr.json, writes voice/dur.json.
# Voices: V narrator = Brian Multilingual; woman lead = id-ID-Gadis; man lead = Andrew Multilingual; phone/other = Emma Multilingual.
# Never use id-ID-Ardi (Chondik's rule).
import os, sys, json, time, asyncio, subprocess
CA = os.path.expanduser('~/.ccr/ca-bundle.crt')
if os.path.exists(CA):
    import certifi; certifi.where = lambda: CA   # cloud workspace: trust the agent proxy, or edge-tts fails TLS
import edge_tts
VO = {'V': ('en-US-BrianMultilingualNeural', '+0%', '-2Hz'), 'N': ('id-ID-GadisNeural', '-6%', '+0Hz'),
      'R': ('en-US-AndrewMultilingualNeural', '-8%', '+0Hz'), 'P': ('en-US-EmmaMultilingualNeural', '+6%', '+0Hz'),
      'I': ('en-US-EmmaMultilingualNeural', '-8%', '-4Hz'), 'T': ('en-US-EmmaMultilingualNeural', '+4%', '+3Hz'), 'A': ('en-US-EmmaMultilingualNeural', '-4%', '+14Hz')}
FF = os.environ.get('FFMPEG', 'ffmpeg')
L = json.load(open('narr.json')); os.makedirs('voice', exist_ok=True)
only = set(int(x) for x in sys.argv[1:]) or set(range(len(L)))
for i, v in enumerate(L):
    if i not in only: continue
    voice, rate, pitch = VO[v['who']]
    for k in range(5):
        try: asyncio.run(edge_tts.Communicate(v.get('say', v['text']), voice, rate=v.get('rate', rate), pitch=pitch).save(f'voice/l{i:02d}.mp3')); break
        except Exception as x: print('retry', i, type(x).__name__); time.sleep(3 + 3 * k)
    subprocess.run([FF, '-v', 'error', '-y', '-i', f'voice/l{i:02d}.mp3', '-af', 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse', '-ar', '48000', '-ac', '1', f'voice/l{i:02d}.wav'], check=True)
    v['dur'] = round(float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f'voice/l{i:02d}.wav'], capture_output=True, text=True).stdout), 3)
for i, v in enumerate(L):
    nxt = L[i + 1]['t'] if i + 1 < len(L) else 999
    print(f"{i:2d} {v['who']} t={v['t']:6.2f} d={v.get('dur', 0):4.2f} end={v['t'] + v.get('dur', 0):6.2f} {'!! OVERLAP' if v['t'] + v.get('dur', 0) > nxt - .15 else ''}  {v['text'][:60]}")
json.dump(L, open('narr.json', 'w'), indent=1, ensure_ascii=False)
json.dump({i: v.get('dur', 0) for i, v in enumerate(L)}, open('voice/dur.json', 'w'))
json.dump([{k: v[k] for k in ('t', 'who', 'text', 'dur') if k in v} for v in L], open('lines_vo.json', 'w'), indent=1, ensure_ascii=False)
