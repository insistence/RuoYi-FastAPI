export interface Size {
  width: number
  height: number
}

export interface CropRect extends Size {
  x: number
  y: number
}

export interface ImageInfo extends Size {
  path: string
}
