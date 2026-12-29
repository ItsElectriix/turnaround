#!/usr/bin/env python3
"""Builds Turnaround from version.json.

  python3 build.py game   writes and signs game-N.html (small updates and quiet fixes)
  python3 build.py apk    does that, then builds Turnaround.apk too (when anything in app/ changes)

Needs: Java, android.jar and dx (Debian/Ubuntu: libandroid-23-java dalvik-exchange), openssl,
apktool.jar and uber-apk-signer as signer.jar in $TOOLS, and the private key folder in $KEY.
"""
import base64, glob, json, os, re, shutil, subprocess, sys
os.chdir(os.path.dirname(os.path.abspath(__file__)))
TOOLS, KEY = os.environ.get('TOOLS', '../tools'), os.environ.get('KEY', '../key')
JAR = os.environ.get('ANDROID_JAR', '/usr/lib/android-sdk/platforms/android-23/android.jar')
v = json.load(open('version.json')); n = v['game']
pw = re.search(r'^Password: (.+)$', open(f'{KEY}/README.txt').read(), re.M).group(1)
def run(*a, **k): subprocess.run(a, check=True, stdout=subprocess.DEVNULL, **k)

def game():
    s = open('game/index.html').read()
    def font(m): return 'url(data:font/woff2;base64,' + base64.b64encode(open('game/' + m[1], 'rb').read()).decode() + ')'
    s, c = re.subn(r'url\((fonts/[^)]+)\)', font, s)
    assert c == 8, 'fonts not found'
    def script(m):
        js = open('game/' + m[1]).read(); assert '</script' not in js; return '<script>\n' + js + '</script>\n'
    s, c = re.subn(r'<script src="([a-z]+\.js)"></script>', script, s)
    assert c == 7 and 'src="' not in s, 'scripts not found'
    extra = open('game/app-only.html').read().replace('@VERSION@', v['name'])
    i = s.rindex('</body>'); s = s[:i] + extra + f'<!--game:{n}-->\n' + s[i:]
    for old in glob.glob('game-*.html') + glob.glob('game-*.sig'): os.remove(old)
    open(f'game-{n}.html', 'w', newline='\n').write(s)
    env = {**os.environ, 'PW': pw}
    pem = subprocess.run(['openssl', 'pkcs12', '-in', f'{KEY}/turnaround.jks', '-nocerts', '-nodes', '-passin', 'env:PW'], check=True, capture_output=True, env=env).stdout
    r, w = os.pipe(); os.write(w, pem); os.close(w)
    run('openssl', 'dgst', '-sha256', '-sign', f'/dev/fd/{r}', '-out', f'game-{n}.sig', f'game-{n}.html', pass_fds=[r])

def apk():
    shutil.rmtree('build', ignore_errors=True); shutil.copytree('app', 'build/app'); shutil.rmtree('build/app/java')
    os.makedirs('build/classes'); os.makedirs('build/app/assets')
    run('javac', '-nowarn', '-Xlint:-options', '-source', '8', '-target', '8', '-bootclasspath', JAR, '-d', 'build/classes', *glob.glob('app/java/**/*.java', recursive=True))
    run('dalvik-exchange', '--dex', '--min-sdk-version=24', '--output=build/app/classes.dex', 'build/classes')
    shutil.copy(f'game-{n}.html', 'build/app/assets/index.html'); shutil.copy('game/fonts/LICENSE.txt', 'build/app/assets/font-license.txt')
    open('build/app/assets/game.txt', 'w').write(str(n))
    y = open('build/app/apktool.yml').read()
    y = re.sub(r'versionCode: .*', f"versionCode: {v['code']}", y); y = re.sub(r'versionName: .*', f"versionName: {v['name']}", y)
    open('build/app/apktool.yml', 'w').write(y)
    run('java', '-jar', f'{TOOLS}/apktool.jar', 'b', 'build/app', '-o', 'build/un.apk')
    run('java', '-jar', f'{TOOLS}/signer.jar', '-a', 'build/un.apk', '--ks', f'{KEY}/turnaround.jks', '--ksAlias', 'turnaround', '--ksPass', pw, '--ksKeyPass', pw, '-o', 'build/out')
    shutil.copy(glob.glob('build/out/*.apk')[0], 'Turnaround.apk')

game()
if sys.argv[1:] == ['apk']: apk()
print('Built game', n, 'version', v['name'])
