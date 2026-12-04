#!/bin/bash
# Emülatörde: APK'yı kur, aç, açılış adımlarını geç, ekran görüntüsü ve kayıtları topla.
OUT="$GITHUB_WORKSPACE/tani-out"; mkdir -p "$OUT"
T="$GITHUB_WORKSPACE/.github/tani"; [ -f "$T/dokun.py" ] || T=/tmp/tani
ekran() { adb exec-out screencap -p > "$OUT/$1.png"; adb shell uiautomator dump /sdcard/ui.xml >/dev/null 2>&1; adb exec-out cat /sdcard/ui.xml > "$OUT/$1.xml"; }
APK=$(ls "$GITHUB_WORKSPACE"/android/app/build/outputs/apk/release/*.apk | head -1)
adb install -r -g "$APK" > "$OUT/kurulum.txt" 2>&1
adb logcat -c
adb shell monkey -p tr.vakit.app -c android.intent.category.LAUNCHER 1 > /dev/null 2>&1
sleep 30; ekran 1-acilis
python3 "$T/dokun.py" "Listeden il seç" >> "$OUT/adimlar.txt"; sleep 8; ekran 2-il-sec
python3 "$T/dokun.py" "Adana" >> "$OUT/adimlar.txt"; sleep 8; ekran 3-bildirim
python3 "$T/dokun.py" "Bildirimlere izin ver" >> "$OUT/adimlar.txt"; sleep 10
python3 "$T/dokun.py" "Allow" >> "$OUT/adimlar.txt"; sleep 20; ekran 4-ana
python3 "$T/dokun.py" "Gelişim" >> "$OUT/adimlar.txt"; sleep 6; ekran 5-gelisim
python3 "$T/dokun.py" "Daha fazla" >> "$OUT/adimlar.txt"; sleep 6; ekran 6-daha-fazla
(adb shell pidof tr.vakit.app || echo "UYGULAMA ÇALIŞMIYOR") > "$OUT/pid.txt"
adb logcat -d > "$OUT/logcat.txt"
adb logcat -d -b crash > "$OUT/crash.txt"
adb shell dumpsys notification --noredact | grep -c "tr.vakit.app" > "$OUT/bildirim-sayisi.txt" || true
adb shell cmd alarm list 2>/dev/null | grep -c "tr.vakit.app" > "$OUT/alarm-sayisi.txt" || true
exit 0
