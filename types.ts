export interface ImageFile {
  data: string; // base64 data
  mimeType: string;
  previewUrl: string; // full data URL for <img> src
}

// FIX: Add missing HistoryItem interface to resolve import error in HistoryModal.tsx.
export interface HistoryItem {
    id: string;
    timestamp: number;
    prompt: string;
    numberOfImages: number;
    images: string[];
}

export interface VideoPromptHistoryItem {
    id: string;
    timestamp: number;
    sourceImage: string; // base64 URL of the image
    prompt: string;
}
