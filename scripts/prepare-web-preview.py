"""
Turn a static web export into a folder that runs from any sub-path, such as a
claude.ai artifact preview.

  1. Set "web.output" to "single" in app.json (do not commit that change).
  2. EXPO_OFFLINE=1 npx expo export -p web --output-dir /tmp/webdist
  3. python3 scripts/prepare-web-preview.py /tmp/webdist /tmp/preview [title] [tips.html]

Optional title and tips file (HTML shown beside the phone on wide screens)
default to the onboarding preview. For flows after onboarding, export with
EXPO_PUBLIC_PREVIEW_SKIP_ONBOARDING=1 so the preview opens in the app.

Absolute /_expo and /assets paths become relative, lazy route chunks resolve
against <base>, and the router starts at "/". Wide screens get a phone frame.

Responsive preview: set PREVIEW_LAYOUT=responsive. The app then fills its
window (no phone frame) and is written to app.html, and index.html becomes
scripts/responsive-preview.html: a width switcher (320 to 1440) that shows the
app in a frame of the chosen width. The frame opens app.html?route=/some/path
to start on a given screen.
"""
import os, re, shutil, sys
src, out = sys.argv[1], sys.argv[2]
responsive = os.environ.get('PREVIEW_LAYOUT') == 'responsive'
shutil.rmtree(out, ignore_errors=True)
shutil.copytree(src, out)
os.remove(os.path.join(out, 'metadata.json'))
# Make every absolute app path relative so it resolves under the artifact's own URL.
for root, _, files in os.walk(os.path.join(out, '_expo')):
    for f in files:
        p = os.path.join(root, f)
        s = open(p, encoding='utf-8').read()
        # Lazy route chunks: resolve against <base> (the artifact folder), not the origin.
        s = s.replace("return t?new URL(e,t).toString()", "return t?new URL(e,document.baseURI).toString()")
        s = s.replace('"/_expo/static/', '"./_expo/static/').replace('"/assets/', '"./assets/')
        open(p, 'w', encoding='utf-8').write(s)
html = open(os.path.join(out, 'index.html'), encoding='utf-8').read()
html = html.replace('src="/_expo/', 'src="./_expo/').replace('href="/favicon.ico"', 'href="./favicon.ico"')
head = '''<script>
/* Preview host: keep relative files loading from the artifact's folder, and
   start the router at "/" (it routes on the path, which the host owns). */
(function(){var b=document.createElement('base');b.href=location.href.replace(/[?#].*$/,'').replace(/[^\\/]*$/,'');document.head.insertBefore(b,document.head.firstChild);var r=(location.search.match(/[?&]route=([^&]*)/)||[])[1];r=r?decodeURIComponent(r):'/';if(r.charAt(0)!=='/')r='/';try{history.replaceState(null,'',r)}catch(e){}})();
</script>
<style>
html,body{background:#EDF6F1}
#root{transform:translateZ(0);max-width:430px;margin:0 auto;background:#fff;overflow:hidden}
@media (min-width:700px){body{padding:24px 0;box-sizing:border-box}#root{height:calc(100% - 48px);max-height:900px;border-radius:28px;box-shadow:0 20px 60px rgba(12,89,65,.18),0 0 0 1px rgba(12,89,65,.08)}
#tips{position:fixed;left:24px;top:24px;width:min(300px,calc(50vw - 245px));font:15px/1.5 system-ui,sans-serif;color:#022317}
#tips b{display:block;font-size:17px;margin-bottom:6px}#tips code{background:#fff;padding:1px 5px;border-radius:4px}}
@media (max-width:1060px){#tips{display:none}}
</style>'''
title = sys.argv[3] if len(sys.argv) > 3 else 'MindBridge onboarding preview'
if responsive:
    # No phone frame: the app fills whatever width the switcher gives it.
    head = head[:head.index('<style>')] + '<style>html,body{background:#fff}</style>'
html = html.replace('<title>MindBridge</title>', '<title>' + title + '</title>' + head)
tips = '''<div id="tips"><b>MindBridge onboarding preview</b>Built from PR 2 with mock sign-in. Nothing is sent anywhere.<br><br>OTP code: <code>123456</code> works, <code>000000</code> is expired, anything else is wrong.<br>Phone or email with <code>0000</code>: no connection screen.<br>Guardian screen: use the Approve, Decline and Expire buttons.<br><br>Reload to start again.</div>'''
if len(sys.argv) > 4:
    tips = '<div id="tips">' + open(sys.argv[4], encoding='utf-8').read() + '</div>'
if not responsive:
    html = html.replace('<div id="root"></div>', tips + '<div id="root"></div>')
app_html = os.path.join(out, 'app.html' if responsive else 'index.html')
open(app_html, 'w', encoding='utf-8').write(html)
if responsive:
    os.remove(os.path.join(out, 'index.html'))
    shell = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'responsive-preview.html'), encoding='utf-8').read()
    open(os.path.join(out, 'index.html'), 'w', encoding='utf-8').write(shell.replace('{{TITLE}}', title))

# The artifact host reserves names that start with "_", so rename _expo -> expo
# and drop leading underscores from chunk names, then fix every reference.
os.rename(os.path.join(out, '_expo'), os.path.join(out, 'expo'))
web = os.path.join(out, 'expo', 'static', 'js', 'web')
for f in os.listdir(web):
    if f.startswith('_'):
        os.rename(os.path.join(web, f), os.path.join(web, f.lstrip('_')))
ref = re.compile(r'_expo/static/(js/web/)?_*')
def fix(p):
    s = open(p, encoding='utf-8').read()
    s = ref.sub(lambda m: 'expo/static/' + (m.group(1) or ''), s)
    open(p, 'w', encoding='utf-8').write(s)
fix(app_html)
for root, _, files in os.walk(os.path.join(out, 'expo')):
    for f in files:
        fix(os.path.join(root, f))
