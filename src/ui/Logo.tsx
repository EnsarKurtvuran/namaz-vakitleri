/**
 * Uygulamanın logosu: hilal ve içindeki ağaç (assets/icon.png ile aynı çizim).
 * Paylaşılan görsellerin altında ve küçük yerlerde kullanılır.
 */
import Svg, { Circle, Defs, Ellipse, Mask, Rect } from 'react-native-svg';

export function Logo({ size = 16, color, id = 'logo' }: { size?: number; color: string; id?: string }) {
  const maske = `${id}-hilal`;
  return (
    <Svg width={size} height={size} viewBox="190 170 660 700" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Defs>
        <Mask id={maske} maskUnits="userSpaceOnUse" x="0" y="0" width="1024" height="1024">
          <Rect x="0" y="0" width="1024" height="1024" fill="#fff" />
          <Circle cx="659" cy="451.5" r="300.6" fill="#000" />
        </Mask>
      </Defs>
      <Circle cx="540" cy="523.4" r="339.5" fill={color} mask={`url(#${maske})`} />
      <Ellipse cx="642" cy="728" rx="92" ry="13" fill={color} opacity={0.45} />
      <Rect x="628" y="560" width="28" height="162" rx="14" fill={color} />
      <Circle cx="642" cy="482" r="92" fill={color} />
      <Circle cx="588" cy="533" r="62" fill={color} />
      <Circle cx="696" cy="533" r="62" fill={color} />
    </Svg>
  );
}
