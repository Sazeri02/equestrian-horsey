"""Restore the versioned game, evidence and local review site with only Python 3."""
import argparse
from bisect import bisect_right
import hashlib
import io
import json
from pathlib import Path
from shutil import copyfile,copyfileobj
from zipfile import ZipFile

EVIDENCE=Path(__file__).resolve().parents[1]/'evidence'
def read(name):
    return json.loads((EVIDENCE/name).read_text(encoding='utf-8'))

class Parts:
    def __init__(self,name):
        section=EVIDENCE/name
        info=read(name+'-manifest.json')
        self.files=[section/f'{i:03d}.part' for i in range(info['parts'])]
        self.width=self.files[0].stat().st_size
        self.size=info['size']
        digest=hashlib.sha256()
        for f in self.files:
            digest.update(f.read_bytes())
        if digest.hexdigest()!=info['sha256']:
            raise ValueError('Invalid or incomplete part set in '+str(section))
        self.last=-1
        self.block=b''
    def segment(self,offset,length):
        if offset<0 or length<0 or offset+length>self.size:
            raise ValueError('Invalid archive segment')
        while length:
            index,start=divmod(offset,self.width)
            if index!=self.last:
                self.block=self.files[index].read_bytes()
                self.last=index
            buf=self.block[start:start+length]
            if not buf:
                raise ValueError('Missing data')
            yield buf
            length-=len(buf)
            offset+=len(buf)

class Patch:
    """A read-only view over unchanged compressed records and new bytes."""
    def __init__(self,base,name,recipe):
        additions=Parts(name)
        self.ranges=[]
        self.starts=[]
        self.size=0
        def append(source,start,length):
            if length:
                self.starts.append(self.size)
                self.ranges.append((source,start,length))
                self.size+=length
        cursor=0
        for count,source,length in read(recipe):
            append(additions,cursor,count)
            append(base,source,length)
            cursor+=count
        append(additions,cursor,additions.size-cursor)

    def segment(self,offset,length):
        if offset<0 or length<0 or offset+length>self.size:
            raise ValueError('Invalid patch range')
        while length:
            i=bisect_right(self.starts,offset)-1
            source,start,span=self.ranges[i]
            skip=offset-self.starts[i]
            count=min(length,span-skip)
            yield from source.segment(start+skip,count)
            offset+=count
            length-=count

def review_archive():
    archive=Patch(Parts('historical'),'data','map.json')
    archive=Patch(archive,'update920','map920.json')
    archive=Patch(archive,'update921','map921.json')
    archive=Patch(archive,'update922','map922.json')
    archive=Patch(archive,'update923','map923.json')
    archive=Patch(archive,'update924','map924.json')
    archive=Patch(archive,'update925','map925.json')
    archive=Patch(archive,'update926','map926.json')
    archive=Patch(archive,'update927','map927.json')
    archive=Patch(archive,'update928','map928.json')
    archive=Patch(archive,'update929','map929.json')
    archive=Patch(archive,'update930','map930.json')
    archive=Patch(archive,'update931','map931.json')
    archive=Patch(archive,'update932','map932.json')
    archive=Patch(archive,'update933','map933.json')
    archive=Patch(archive,'update934','map934.json')
    archive=Patch(archive,'update935','map935.json')
    archive=Patch(archive,'update936','map936.json')
    yield from archive.segment(0,archive.size)

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('folder',nargs='?',type=Path,default=Path('local-review-0.9.36'))
    parser.add_argument('--verify-only',action='store_true',help='Check every part and reconstructed ZIP without writing the site.')
    parser.add_argument('--archives-only',action='store_true',help='Write just the three deliverable ZIPs and SHA-256 list.')
    args=parser.parse_args()
    root=args.folder.resolve()
    kit=root if args.archives_only else root/'kit'
    if not args.verify_only:
        if root.exists() and any(root.iterdir()):
            parser.error('Choose a new or empty folder. Existing files will be left intact.')
        kit.mkdir(exist_ok=True,parents=True)
        copyfile(EVIDENCE/'sha256.txt',kit/'sha256.txt')
    extra=Patch(Parts('extras'),'extras920','extras920-map.json')
    extra=Patch(extra,'extras921','extras921-map.json')
    extra=Patch(extra,'extras922','extras922-map.json')
    extra=Patch(extra,'extras923','extras923-map.json')
    extra=Patch(extra,'extras924','extras924-map.json')
    extra=Patch(extra,'extras925','extras925-map.json')
    extra=Patch(extra,'extras926','extras926-map.json')
    extra=Patch(extra,'extras927','extras927-map.json')
    extra=Patch(extra,'extras928','extras928-map.json')
    extra=Patch(extra,'extras929','extras929-map.json')
    extra=Patch(extra,'extras930','extras930-map.json')
    extra=Patch(extra,'extras931','extras931-map.json')
    extra=Patch(extra,'extras932','extras932-map.json')
    extra=Patch(extra,'extras933','extras933-map.json')
    extra=Patch(extra,'extras934','extras934-map.json')
    extra=Patch(extra,'extras935','extras935-map.json')
    extra=Patch(extra,'extras936','extras936-map.json')
    chunks=io.BytesIO(b''.join(extra.segment(0,extra.size)))
    with ZipFile(chunks) as site:
        if (bad:=site.testzip()) is not None:
            raise ValueError('Invalid supplemental file '+bad)
        for entry in (EVIDENCE/'sha256.txt').read_text().splitlines():
            expected,name=entry.split()
            parts=review_archive() if name.endswith('-review.zip') else [site.read(name)]
            digest=hashlib.sha256()
            path=kit/name
            out=None if args.verify_only else path.with_suffix('.partial').open('wb')
            try:
                for data in parts:
                    digest.update(data)
                    if out:
                        out.write(data)
            finally:
                if out:
                    out.close()
            if digest.hexdigest()!=expected:
                raise ValueError('SHA-256 mismatch for '+name)
            print(expected,name)
            if out:
                path.with_suffix('.partial').rename(path)
        if args.verify_only or args.archives_only:
            return
        for name in site.namelist():
            if not name.endswith(('-web.zip','-source.zip')):
                site.extract(name,kit)
    # Use the exact static build that accompanied the evidence, even if the
    # checkout subsequently moved on and dist/ changed.
    with ZipFile(kit/'the-last-stride-web.zip') as game, ZipFile(kit/'the-last-stride-review.zip') as study:
        def save(z,name,path):
            path.parent.mkdir(parents=True,exist_ok=True)
            with z.open(name) as src, path.open('wb') as dest:
                copyfileobj(src,dest)
        for name in game.namelist():
            save(game,name,root/name.split('/',1)[1])
        for name,(kind,key) in read('website.json').items():
            if kind=='game':
                save(game,'the-last-stride-web/'+key,kit/name)
            else:
                save(study,'the-last-stride-review/'+key,kit/name)
    print('Local game and review site written to',root)
    print('Run python3 -m http.server 8008 --bind 127.0.0.1 in this folder.')
    print('Play at http://127.0.0.1:8008/ and review at http://127.0.0.1:8008/kit/')

if __name__=='__main__':
    main()
