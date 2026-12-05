"""Android ekranında yazısı verilen öğeye dokunur (uiautomator dökümünden).
Görünmüyorsa ekranı yukarı kaydırıp yeniden arar. Bulamazsa 1 döner."""
import re, subprocess, sys, time, xml.etree.ElementTree as ET

hedef = sys.argv[1]

def boyut():
    out = subprocess.run(['adb', 'shell', 'wm', 'size'], capture_output=True, text=True).stdout
    m = re.findall(r'(\d+)x(\d+)', out)
    return tuple(map(int, m[-1])) if m else (1080, 2400)

def ara():
    subprocess.run(['adb', 'shell', 'uiautomator', 'dump', '/sdcard/ui.xml'], capture_output=True)
    xml = subprocess.run(['adb', 'exec-out', 'cat', '/sdcard/ui.xml'], capture_output=True).stdout.decode('utf-8', 'replace')
    try:
        kok = ET.fromstring(xml[xml.find('<'):])
    except Exception:
        return None
    for n in kok.iter('node'):
        yazi = (n.get('text') or '') + '|' + (n.get('content-desc') or '')
        if hedef in yazi:
            x1, y1, x2, y2 = map(int, re.findall(r'\d+', n.get('bounds')))
            return (x1 + x2) // 2, (y1 + y2) // 2
    return None

w, h = boyut()
for deneme in range(4):
    yer = ara()
    if yer:
        subprocess.run(['adb', 'shell', 'input', 'tap', str(yer[0]), str(yer[1])])
        print('dokunuldu:', hedef)
        sys.exit(0)
    subprocess.run(['adb', 'shell', 'input', 'swipe', str(w // 2), str(int(h * 0.75)), str(w // 2), str(int(h * 0.3)), '300'])
    time.sleep(1.5)
print('bulunamadı:', hedef)
sys.exit(1)
