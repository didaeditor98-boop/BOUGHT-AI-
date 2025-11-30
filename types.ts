export interface SceneSettings {
  cameraAngle: string;
  lighting: string;
  lens: string;
  numImages: number;
}

export interface UploadedImage {
  id: string;
  file: File;
  previewUrl: string;
  type: 'character' | 'location' | 'style';
}

export interface GeneratedImageResult {
  url: string;
  prompt: string;
  timestamp: number;
}

export type DropdownOption = {
  label: string;
  value: string;
};
