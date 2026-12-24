import json,sys,subprocess,numpy as np,sherpa_onnx
R='/home/claude/tcf-french/';C=json.load(open(R+'data/v2/clips.json'))['files'];d='/tmp/sherpa-onnx-whisper-base/base-'
rec={l:sherpa_onnx.OfflineRecognizer.from_whisper(encoder=d+'encoder.int8.onnx',decoder=d+'decoder.int8.onnx',tokens=d+'tokens.txt',language=l,num_threads=2) for l in('en','fr')}
def load(p): return np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',p,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,np.float32)
def asr(a,l):
    s=rec[l].create_stream(); s.accept_waveform(16000,np.concatenate([np.zeros(4000,np.float32),a,np.zeros(8000,np.float32)])); rec[l].decode_stream(s); return s.result.text.strip()
if __name__=='__main__':
    for k in ['~a','~é','~i','~o','~ou','~an','~on','~hein','~e','~u','~bé','~ji','~ka','~elle','~zède']:
        a=load(R+'data/audio/'+C[k]); n=len(a)//16; env=[int(1000*np.sqrt((a[j*n:(j+1)*n]**2).mean())) for j in range(16)]
        print(k,env,'| en:',asr(a,'en'),'| fr:',asr(a,'fr'))
