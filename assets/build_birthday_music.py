"""Render a local music-box arrangement of the traditional birthday melody."""
import math
import struct
import wave
from pathlib import Path

RATE = 22050
BEAT = 0.62
MELODY = [
    (67,.5),(67,.5),(69,1),(67,1),(72,1),(71,2),
    (67,.5),(67,.5),(69,1),(67,1),(74,1),(72,2),
    (67,.5),(67,.5),(79,1),(76,1),(72,1),(71,1),(69,2),
    (77,.5),(77,.5),(76,1),(72,1),(74,1),(72,3),
]
length = sum(beats for _, beats in MELODY) * BEAT + 2
samples = [0.0] * int(RATE * length)

def note(midi, start, duration, volume):
    frequency = 440 * 2 ** ((midi - 69) / 12)
    count = int(RATE * duration)
    offset = int(start * RATE)
    for i in range(min(count, len(samples) - offset)):
        t = i / RATE
        attack = min(1, t / .012)
        release = min(1, (duration - t) / .14)
        envelope = attack * release * math.exp(-2.8 * t)
        tone = (math.sin(math.tau * frequency * t)
                + .24 * math.sin(math.tau * frequency * 2 * t)
                + .10 * math.sin(math.tau * frequency * 3 * t))
        samples[offset + i] += volume * envelope * tone

cursor = .2
for midi, beats in MELODY:
    note(midi + 12, cursor, beats * BEAT + .65, .34)
    cursor += beats * BEAT
# Soft, broken-chord accompaniment under the melody.
chords = [(48,52,55),(55,59,62),(48,52,55),(53,57,60),
          (48,52,55),(55,59,62),(48,52,55),(48,52,55)]
for measure, chord in enumerate(chords):
    for beat, midi in enumerate(chord):
        note(midi + 12, .65 + (measure * 3 + beat) * BEAT, 1.4, .075)
peak = max(abs(s) for s in samples) or 1
output = Path(__file__).with_name('happy-birthday.wav')
with wave.open(str(output), 'wb') as wav:
    wav.setparams((1, 2, RATE, 0, 'NONE', 'not compressed'))
    wav.writeframes(b''.join(struct.pack('<h', int(s / peak * 26000)) for s in samples))
print(f'{output.name}: {length:.1f}s')
