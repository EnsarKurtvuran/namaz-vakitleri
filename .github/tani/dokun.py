"""Android ekranında yazısı verilen öğeye dokunur (uiautomator dökümünden). Bulamazsa 1 döner."""
import re, subprocess, sys, xml.etree.ElementTree as ET

hedef = sys.argv[1]
subprocess.run(['adb', 'shell', 'uiautomator', 'dump', '/sdcard/ui.xml'], capture_output=True)
xml = subprocess.run(['adb', 'exec-out', 'cat', '/sdcard/ui.xml'], capture_output=True).stdout.decode('utf-8', 'replace')
try:
    kok = ET.fromstring(xml[xml.find('<'):])
except Exception:
    print('döküm okunamadı'); sys.exit(1)
for n in kok.iter('node'):
    yazi = (n.get('text') or '') + '|' + (n.get('content-desc') or '')
    if hedef in yazi:
        x1, y1, x2, y2 = map(int, re.findall(r'\d+', n.get('bounds')))
        subprocess.run(['adb', 'shell', 'input', 'tap', str((x1 + x2) // 2), str((y1 + y2) // 2)])
        print('dokunuldu:', hedef); sys.exit(0)
print('bulunamadı:', hedef); sys.exit(1)
