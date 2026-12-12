"""Zip and verify source and static files after npm run portable."""
from hashlib import sha256
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

root=Path(__file__).resolve().parents[1]
out=root/'outputs'
manifest=['.gitignore','README.md','LICENSE','vercel.json','index.html','package.json','package-lock.json','tsconfig.json','vite.config.ts']
source=[root/name for name in manifest]
source.extend(f for name in ('src','tools','public','.github') for f in sorted((root/name).rglob('*'))
              if f.is_file() and '__pycache__' not in f.parts and f.suffix!='.pyc')
static=[f for f in sorted((root/'dist').rglob('*')) if f.is_file()]
assert (out/'罗马帝国·奥古斯都时期.html').is_file()
assert len([f for f in source if f.parent.name=='previews'])==6
for name,files,base in [('罗马帝国-项目源码',source,root),('罗马帝国-静态网站',static,root/'dist')]:
    target=out/(name+'.zip')
    paths={f.relative_to(base).as_posix():f for f in files}
    assert 'index.html' in paths
    with ZipFile(target,'w',compression=ZIP_DEFLATED,compresslevel=6) as archive:
        for key,f in paths.items():
            archive.write(f,key)
    with ZipFile(target) as archive:
        assert archive.testzip() is None
        assert set(archive.namelist())==set(paths)
        for key,f in paths.items():
            assert sha256(archive.read(key)).digest()==sha256(f.read_bytes()).digest(),key
    print(target.name,len(paths),target.stat().st_size,flush=True)
