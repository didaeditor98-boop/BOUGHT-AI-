import { DropdownOption } from './types';

export const CAMERA_ANGLES: DropdownOption[] = [
  { label: 'Eye Level', value: 'Eye level shot' },
  { label: 'Low Angle', value: 'Low angle shot looking up' },
  { label: 'High Angle', value: 'High angle shot looking down' },
  { label: 'Overhead / Bird\'s Eye', value: 'Overhead bird\'s eye view' },
  { label: 'Dutch Tilt', value: 'Dutch tilt angle' },
  { label: 'Close-up', value: 'Extreme close-up shot' },
  { label: 'Medium Shot', value: 'Medium shot' },
  { label: 'Wide Shot', value: 'Wide shot capturing the environment' },
];

export const LIGHTING_STYLES: DropdownOption[] = [
  { label: 'Natural Daylight', value: 'Natural diffused daylight' },
  { label: 'Golden Hour', value: 'Warm golden hour lighting with long shadows' },
  { label: 'Cinematic Blue Hour', value: 'Blue hour twilight' },
  { label: 'Neon / Cyberpunk', value: 'Vibrant neon lighting, pink and blue hues' },
  { label: 'Moody / Low-key', value: 'Moody low-key lighting with high contrast (chiaroscuro)' },
  { label: 'High-key / Bright', value: 'High-key bright and airy lighting' },
  { label: 'Backlit / Silhouette', value: 'Strong dramatic backlighting creating silhouettes' },
  { label: 'Candlelit', value: 'Warm flickering candlelight' },
  { label: 'Studio Lighting', value: 'Professional 3-point studio lighting' },
];

export const LENS_TYPES: DropdownOption[] = [
  { label: '35mm (Standard)', value: '35mm cinematic lens' },
  { label: '50mm (Portrait)', value: '50mm prime lens' },
  { label: '85mm (Tight)', value: '85mm portrait lens' },
  { label: 'Wide Angle (16-24mm)', value: 'Wide-angle lens' },
  { label: 'Telephoto (100mm+)', value: 'Telephoto lens with compression' },
  { label: 'Shallow Depth of Field', value: 'f/1.8 aperture with bokeh background' },
  { label: 'Deep Focus', value: 'Deep focus where everything is sharp' },
  { label: 'Fisheye', value: 'Distorted fisheye lens' },
];
