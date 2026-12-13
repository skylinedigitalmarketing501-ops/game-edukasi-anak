"""Generate review-only ElevenLabs drafts. Python 3.10+, no external packages."""
import argparse
import csv
import getpass
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import time
from urllib import request, error
import zipfile

ROOT = Path(__file__).resolve().parent
ROLES = ('Ustadz', 'Ustadzah')
PILOT = {
    'arab': 'تُفَّاحَةٌ مَوْزٌ بُرْتُقَالٌ عِنَبٌ فَرَاوِلَةٌ بِطِّيخٌ مَانْغُو كُمَّثْرَى'.split(),
    'indo': ["Tuffaa hatun.", "Mauzun.", "Burtuqoolun.", "'Inabun.",
             "Faroo walatun.", "Bitthiikhun.", "Maanghoo.", "Kummatsroo."],
}
SETTINGS = dict(stability=0.8, similarity_boost=0.9, speed=0.85,
                style=0.0, use_speaker_boost=True)
BATCHES = {'pilot': (1, 8), 'lanjutan': (9, 848), 'kata': (9, 520),
           'huruf': (521, 548), 'harakat': (549, 848), 'semua': (1, 848)}


def plan(batch, script, start=None, end=None):
    with (ROOT / 'rekaman.csv').open(encoding='utf-8-sig', newline='') as f:
        rows = list(csv.DictReader(f))
    lo, hi = BATCHES[batch]
    first = lo if start is None else start
    last = hi if end is None else end
    if not lo <= first <= last <= hi or len(rows) != 848:
        raise ValueError('Periksa rentang dan jumlah baris naskah.')
    seen, jobs = set(), []
    for i, row in enumerate(rows, 1):
        text = row['Bacakan'].strip()
        if i <= 8 and script in PILOT:
            text = PILOT[script][i-1]
        for role in ROLES:
            path = row[role]
            if not text or not re.fullmatch(role + r'/[a-z0-9-]+\.mp3', path) or path in seen:
                raise ValueError('Periksa naskah baris ' + str(i))
            seen.add(path)
            if first <= i <= last:
                jobs.append((i, role, text, path))
    return jobs


class NoRedirect(request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def synthesize(key, voice, body):
    req = request.Request(
        'https://api.elevenlabs.io/v1/text-to-speech/' + voice + '?output_format=mp3_44100_128',
        data=body, headers={'xi-api-key': key, 'Content-Type': 'application/json',
                            'Accept': 'audio/mpeg'})
    try:
        with request.build_opener(NoRedirect).open(req, timeout=60) as response:
            if response.get_content_type() not in ('audio/mpeg', 'audio/mp3'):
                raise ValueError('Respons bukan MP3.')
            return response.read()
    except error.HTTPError as exc:
        raise ValueError(f'ElevenLabs HTTP {exc.code}. Cek izin, Voice ID dan kredit.') from None
    except OSError:
        raise ValueError('Koneksi gagal. Cek riwayat penggunaan sebelum melanjutkan.') from None


def check(data):
    if len(data) < 512 or not (data.startswith(b'ID3') or data[0] == 255 and data[1] >= 224):
        raise ValueError('Berkas audio tidak valid.')
    if shutil.which('ffmpeg'):
        subprocess.run(['ffmpeg','-loglevel','error','-xerror','-i','pipe:0','-f','null','-'],
                       input=data, check=True)


def produce(jobs, voices, key, dest, send=synthesize):
    if len(set(voices.values())) != 2 or not all(re.fullmatch('[a-zA-Z0-9_-]{5,80}',v) for v in voices.values()):
        raise ValueError('Isi dua Voice ID berbeda.')
    dest.mkdir(parents=True, exist_ok=True)
    with (dest / 'cek.csv').open('w', encoding='utf-8-sig', newline='') as f:
        writer = csv.writer(f)
        writer.writerow(['Urutan','Narator','Naskah','MP3','Status','Cek guru'])
        for i, role, text, path in jobs:
            voice = voices[role]
            body = json.dumps(dict(text=text, model_id='eleven_multilingual_v2',
                                   voice_settings=SETTINGS), ensure_ascii=False).encode()
            fingerprint = hashlib.sha256(voice.encode()+body).hexdigest()
            out = dest / path
            stamp = out.with_suffix('.sha256')
            out.parent.mkdir(exist_ok=True)
            if out.exists():
                data = out.read_bytes()
                if not stamp.exists() or stamp.read_text() != fingerprint + hashlib.sha256(data).hexdigest():
                    raise ValueError('Naskah, suara atau berkas berubah. Pindahkan dahulu '+path)
                check(data)
                status = 'tersimpan'
            else:
                print(i, path, flush=True)
                data = send(key, voice, body)
                check(data)
                tmp = out.with_suffix('.part')
                tmp.write_bytes(data)
                tmp.replace(out)
                stamp.write_text(fingerprint + hashlib.sha256(data).hexdigest())
                status = 'baru'
                if send is synthesize:
                    time.sleep(.25)
            writer.writerow([i, role, text, path, status, ''])
            f.flush()


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--batch', choices=BATCHES, default='pilot')
    parser.add_argument('--script', choices=['arab','indo','asli'], default='arab')
    parser.add_argument('--start', type=int)
    parser.add_argument('--end', type=int)
    parser.add_argument('--generate', action='store_true')
    args = parser.parse_args()
    jobs = plan(args.batch, args.script, args.start, args.end)
    print(len(jobs),'klip;',sum(len(j[2]) for j in jobs),'karakter teks sebelum deduplikasi. Biaya mengikuti akun.')
    if not args.generate:
        print('Simulasi tanpa panggilan API.')
        return
    if not sys.stdin.isatty() and not all(os.getenv(k) for k in ['USTADZ_ID','USTADZAH_ID','ELEVENLABS_API_KEY']):
        raise ValueError('Lengkapi kedua Voice ID dan secret ELEVENLABS_API_KEY.')
    voices = {v:os.getenv(v.upper()+'_ID') or input('Voice ID '+v+': ').strip() for v in ROLES}
    key = os.getenv('ELEVENLABS_API_KEY') or getpass.getpass('API key ElevenLabs (tersembunyi): ').strip()
    if not key or not key.isascii() or not key.isprintable():
        raise ValueError('API key tidak valid.')
    dest = ROOT.parent/'drafts'/args.script
    produce(jobs, voices, key, dest)
    with zipfile.ZipFile(dest.parent/(args.script+'-'+args.batch+'.zip'),'w') as z:
        for _,_,_,path in jobs:
            z.write(dest/path,path)
        z.write(dest/'cek.csv','cek.csv')
    print('Selesai. Periksa hasil di drafts.')


if __name__ == '__main__':
    try:
        main()
    except (OSError, ValueError, subprocess.CalledProcessError) as exc:
        sys.exit(str(exc))
