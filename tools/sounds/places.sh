#!/bin/bash
# The quiet sounds of the places (data/pic/sound/*.mp3, played by js/around.js). Loops without a seam: the end is faded into the beginning.
# Recordings from Freesound, taken from the FSD50K collection (huggingface.co/datasets/Fhrozen/FSD50k), all CC0 (public domain): freesound.org/s/<number>
# Run: tools/sounds/places.sh <empty folder for the downloads>
cd "$1" || exit 1; OUT=$(cd "$(dirname "$0")/../../data/pic/sound" 2>/dev/null && pwd); OUT=${2:-$OUT}
loop() {      # name, number of the recording, first second, length, lowest tone (without it 70 Hz)
  [ -f "$2.wav" ] || for d in dev eval; do curl -sfL -o "$2.wav" "https://huggingface.co/datasets/Fhrozen/FSD50k/resolve/main/clips/$d/$2.wav" && break; done
  ffmpeg -v error -y -ss "$3" -t $(($4 + 2)) -i "$2.wav" -ac 1 -ar 32000 -af "highpass=f=${5:-70},lowpass=f=9000,dynaudnorm=f=400:g=15:m=6:p=0.4,acompressor=threshold=0.1:ratio=4:attack=20:release=300" part.wav
  ffmpeg -v error -y -i part.wav -filter_complex "[0]atrim=$4:$(($4 + 2)),asetpts=N/SR/TB,afade=t=out:d=2:curve=qsin[e];[0]atrim=0:2,asetpts=N/SR/TB,afade=t=in:d=2:curve=qsin[b];[0]atrim=2:$4,asetpts=N/SR/TB[m];[e][b]amix=2:normalize=0[h];[h][m]concat=n=2:v=0:a=1,loudnorm=I=-30:TP=-8:LRA=5,aresample=32000[o]" -map "[o]" whole.wav
  ffmpeg -v error -y -i whole.wav -c:a libmp3lame -b:a 48k "$OUT/$1.mp3"
}
loop talk 260121 2 18        # a few people talking in a room, no words to hear
loop hall 260122 0 18        # many people in a large room
loop bus 215685 2 20         # inside a bus
loop metro 187304 2 13       # inside a metro train
loop street 319184 3 22      # an avenue in Ottawa, from a balcony
loop park 387964 1 20 500       # birds in a city park
loop kitchen 415893 0 16     # a pot that boils
loop sea 425072 0 15         # small waves
loop wind 337692 0 6         # a soft wind over a field
