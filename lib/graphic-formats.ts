export const graphicFormats = {
  "1:1": { width: 2160, height: 2160 },
  "4:5": { width: 2160, height: 2700 },
  "9:16": { width: 2160, height: 3840 },
} as const;

export type GraphicFormat = keyof typeof graphicFormats;
