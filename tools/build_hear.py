"""Puts the speech checker into data/hear, in parts small enough for GitHub and for a phone with a weak signal.
Model: Kroko ASR, French, streaming zipformer (Banafo, community model, CC BY-SA), as packed by k2-fsa for sherpa-onnx:
  https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-streaming-zipformer-fr-kroko-2025-08-06.tar.bz2
Engine: onnxruntime-web (npm, MIT): dist/ort-wasm-simd-threaded.wasm and dist/ort.wasm.bundle.min.mjs (goes to vendor/).
Usage: python3 tools/build_hear.py <folder of the unpacked model> <folder dist of onnxruntime-web>   (needs pip install onnxruntime)"""
import sys, os, json, gzip
import onnxruntime as ort
M, D = sys.argv[1], sys.argv[2]; R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); O = os.path.join(R, 'data', 'hear'); PART = 12_000_000
os.makedirs(O, exist_ok=True)
for f in os.listdir(O): os.remove(os.path.join(O, f))
def pack(name, path):
    z = gzip.compress(open(path, 'rb').read(), 9, mtime=0); out = []
    for i in range(0, len(z), PART):
        f = f'{name}-{i // PART}.gz.bin'; open(os.path.join(O, f), 'wb').write(z[i:i + PART]); out.append([f, len(z[i:i + PART])])
    return out
s = ort.InferenceSession(os.path.join(M, 'encoder.onnx')); meta = s.get_modelmeta().custom_metadata_map
files = {'wasm': pack('engine', os.path.join(D, 'ort-wasm-simd-threaded.wasm')), **{k: pack(k, os.path.join(M, k + '.onnx')) for k in ('encoder', 'decoder', 'joiner')}}
tok = {}
for l in open(os.path.join(M, 'tokens.txt'), encoding='utf-8').read().split('\n'):
    if ' ' in l: a, b = l.rsplit(' ', 1); tok[int(b)] = a
json.dump({'T': int(meta['T']), 'step': int(meta['decode_chunk_len']), 'files': files, 'bytes': sum(n for v in files.values() for _, n in v),
           'states': [[i.name, [1 if d == 'N' else d for d in i.shape], 'int64' if 'int64' in i.type else 'float32'] for i in s.get_inputs()[1:]],
           'tokens': [tok[i] for i in range(650)]}, open(os.path.join(O, 'model.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
js = open(os.path.join(D, 'ort.wasm.bundle.min.mjs'), encoding='utf-8').read(); open(os.path.join(R, 'vendor', 'ort.wasm.bundle.min.mjs'), 'w', encoding='utf-8').write(js.split('//# sourceMappingURL')[0])
print(sorted(os.listdir(O)), json.load(open(os.path.join(O, 'model.json')))['bytes'])
