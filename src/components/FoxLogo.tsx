import React from 'react';
import Svg, { Polygon, Circle, Path } from 'react-native-svg';

interface FoxLogoProps {
  size?: number;
  color?: string;
}

export const FoxLogo: React.FC<FoxLogoProps> = ({
  size = 80,
  color = '#FF6B00',
}) => {
  // All coordinates are defined on a 100x100 grid and scaled via viewBox
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      {/* Left ear — triangle */}
      <Polygon points="10,45 28,10 38,45" fill={color} />
      {/* Right ear — triangle */}
      <Polygon points="62,45 72,10 90,45" fill={color} />
      {/* Face — pentagon */}
      <Polygon points="50,20 80,45 70,80 30,80 20,45" fill={color} />
      {/* Left eye — small white circle */}
      <Circle cx="38" cy="52" r="5" fill="#FFFFFF" />
      {/* Right eye — small white circle */}
      <Circle cx="62" cy="52" r="5" fill="#FFFFFF" />
      {/* Left pupil */}
      <Circle cx="38" cy="52" r="2.5" fill="#0D0D0D" />
      {/* Right pupil */}
      <Circle cx="62" cy="52" r="2.5" fill="#0D0D0D" />
      {/* Nose — small diamond */}
      <Polygon points="50,63 53,68 50,73 47,68" fill="#0D0D0D" />
    </Svg>
  );
};

export default FoxLogo;
