import tempfile
from pathlib import Path
import subprocess
from generate import plan, produce

jobs=plan('semua','arab')
assert len(jobs)==1696 and len(set(j[3] for j in jobs))==1696
assert jobs==plan('pilot','arab')+plan('lanjutan','arab')
assert plan('pilot','indo')[2][2]=='Mauzun.'
assert len(plan('harakat','asli'))==600
sample=subprocess.check_output(['ffmpeg','-loglevel','error','-f','lavfi','-i','anullsrc=r=44100:cl=mono','-t','0.5','-f','mp3','-'])
calls=[]
def mock(key,voice,body):
    calls.append(voice)
    return sample
with tempfile.TemporaryDirectory() as d:
    settings={'Ustadz':'voiceA','Ustadzah':'voiceB'}
    for _ in range(2):
        produce(jobs[:16],settings,'',Path(d),mock)
    assert calls==['voiceA','voiceB']*8
    try:
        produce(plan('pilot','indo'),settings,'',Path(d),mock)
    except ValueError:
        pass
    else:
        raise AssertionError('Naskah berubah')
print('OK')
