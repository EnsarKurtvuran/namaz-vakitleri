/**
 * İbadet rehberi: konular başlık başlık (inanç, temizlik ve namaz, hac ve umre);
 * sünnetler, zekât ve fitre, oruç takibi, Elif Be ve tecvid.
 * İçerik: src/data/ilmihal.ts, src/data/elifba.ts, src/data/tecvid.ts
 */
import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { REHBER, REHBER_GRUPLARI } from "../../../../src/data/ilmihal";
import { Arapca } from "../../../../src/ui/Arapca";
import { Icon } from "../../../../src/ui/Icon";
import { Card, Page } from "../../../../src/ui/kit";
import { usePalette } from "../../../../src/ui/theme";

export default function RehberListesi() {
  const c = usePalette();
  return (
    <Page title="İbadet rehberi" subtitle="Adım adım öğren">
      {REHBER_GRUPLARI.map((g) => {
        const konular = REHBER.filter((k) => k.grup === g.id);
        return (
          <View key={g.id} style={{ gap: 8 }}>
            <Text
              accessibilityRole="header"
              style={{
                marginLeft: 4,
                fontSize: c.fs(16),
                fontWeight: "700",
                color: c.text,
              }}
            >
              {g.ad}
            </Text>
            <Card>
              {konular.map((k, i) => (
                <Pressable
                  key={k.id}
                  onPress={() =>
                    router.push({
                      pathname: "/ibadet/rehber/[id]",
                      params: { id: k.id },
                    })
                  }
                  accessibilityRole="button"
                  style={({ pressed }) => ({
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 12,
                    minHeight: 68,
                    paddingHorizontal: 14,
                    backgroundColor: pressed ? c.soft : c.surface,
                    borderBottomWidth: i < konular.length - 1 ? 1 : 0,
                    borderBottomColor: c.divider,
                  })}
                >
                  <View
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 18,
                      backgroundColor: c.soft,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Text
                      style={{
                        fontSize: c.fs(15),
                        fontWeight: "700",
                        color: c.accentText,
                      }}
                    >
                      {i + 1}
                    </Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text
                      style={{
                        fontSize: c.fs(16),
                        fontWeight: "600",
                        color: c.text,
                      }}
                    >
                      {k.ad}
                    </Text>
                    <Text style={{ fontSize: c.fs(13), color: c.muted }}>
                      {k.alt}
                    </Text>
                  </View>
                  <Icon
                    name="ileri"
                    size={18}
                    color={c.muted}
                    strokeWidth={2}
                  />
                </Pressable>
              ))}
            </Card>
          </View>
        );
      })}

      <Text
        accessibilityRole="header"
        style={{
          marginLeft: 4,
          marginTop: 4,
          fontSize: c.fs(16),
          fontWeight: "700",
          color: c.text,
        }}
      >
        Hesapla ve takip et
      </Text>
      <View style={{ flexDirection: "row", gap: 10 }}>
        {(
          [
            ["para", "Zekât ve fitre", "Fitre, fidye, zekât", "/ibadet/rehber/zekat"],
            ["hilal", "Oruç takibi", "Kaza orucu borcu", "/ibadet/oruc"],
          ] as const
        ).map(([ikon, ad, alt, yol]) => (
          <Pressable
            key={yol}
            onPress={() => router.push(yol)}
            accessibilityRole="button"
            style={({ pressed }) => ({
              flex: 1,
              gap: 6,
              padding: 14,
              borderRadius: 16,
              borderWidth: 1,
              borderColor: c.border,
              backgroundColor: pressed ? c.soft : c.surface,
            })}
          >
            <Icon name={ikon} size={24} color={c.accentText} />
            <Text
              style={{ fontSize: c.fs(16), fontWeight: "700", color: c.text }}
            >
              {ad}
            </Text>
            <Text style={{ fontSize: c.fs(13), color: c.muted }}>{alt}</Text>
          </Pressable>
        ))}
      </View>

      <Pressable
        onPress={() => router.push("/ibadet/rehber/sunnetler")}
        accessibilityRole="button"
        style={({ pressed }) => ({
          flexDirection: "row",
          alignItems: "center",
          gap: 12,
          backgroundColor: pressed ? c.soft : c.surface,
          borderRadius: 16,
          borderWidth: 1,
          borderColor: c.border,
          padding: 14,
        })}
      >
        <View style={{ flex: 1 }}>
          <Text
            style={{ fontSize: c.fs(13), fontWeight: "600", color: c.muted }}
          >
            Günlük hayattan
          </Text>
          <Text
            style={{ fontSize: c.fs(17), fontWeight: "700", color: c.text }}
          >
            Peygamberimizin sünnetleri
          </Text>
          <Text style={{ fontSize: c.fs(13), color: c.muted }}>
            Yemek, temizlik, uyku, insanlarla, ibadet
          </Text>
        </View>
        <Icon name="ileri" size={18} color={c.muted} strokeWidth={2} />
      </Pressable>

      <Pressable
        onPress={() => router.push("/kuran/elifba")}
        accessibilityRole="button"
        accessibilityLabel="Kur'an öğreniyorum: Elif Be"
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 12,
          backgroundColor: c.accent,
          borderRadius: 20,
          padding: 16,
        }}
      >
        <View style={{ flex: 1 }}>
          <Text
            style={{ fontSize: c.fs(13), fontWeight: "500", color: "#CFE5DC" }}
          >
            Kur'an öğreniyorum
          </Text>
          <Text
            style={{ fontSize: c.fs(20), fontWeight: "700", color: c.onAccent }}
          >
            Elif Be
          </Text>
          <Text style={{ fontSize: c.fs(14), color: "#E8F3EE" }}>
            Harfler, harekeler, okuma
          </Text>
        </View>
        <Arapca
          boy={34}
          kuran={false}
          style={{ color: c.onAccent, lineHeight: 56 }}
        >
          ا ب ت
        </Arapca>
      </Pressable>

      <Pressable
        onPress={() => router.push("/kuran/tecvid")}
        accessibilityRole="button"
        accessibilityLabel="Kur'an öğreniyorum: Tecvid dersleri"
        style={({ pressed }) => ({
          flexDirection: "row",
          alignItems: "center",
          gap: 12,
          backgroundColor: pressed ? c.soft : c.surface,
          borderRadius: 20,
          borderWidth: 1,
          borderColor: c.border,
          padding: 16,
        })}
      >
        <View style={{ flex: 1 }}>
          <Text
            style={{ fontSize: c.fs(13), fontWeight: "600", color: c.muted }}
          >
            Elif Be'den sonra
          </Text>
          <Text
            style={{ fontSize: c.fs(20), fontWeight: "700", color: c.text }}
          >
            Tecvid dersleri
          </Text>
          <Text style={{ fontSize: c.fs(14), color: c.muted }}>
            Med, ğunne, ihfa, kalkale, duraklar
          </Text>
        </View>
        <Arapca
          boy={30}
          kuran={false}
          style={{ color: c.accentText, lineHeight: 52 }}
        >
          تَجْوِيد
        </Arapca>
      </Pressable>

      <Text
        style={{
          marginHorizontal: 4,
          fontSize: c.fs(12),
          lineHeight: c.fs(18),
          color: c.muted,
        }}
      >
        Bilgiler Diyanet İşleri Başkanlığı'nın İlmihal'ine göre, Hanefî mezhebi
        esas alınarak kısaca yazıldı. Yayından önce bir hocanın kontrolünden
        geçecek.
      </Text>
    </Page>
  );
}
