export type GalleryImage = {
    filename: string;
    width: number;
    height: number;
};

export type ExistingImage = { filename: string; type: 'existing' };
export type NewImage = { type: 'new'; file: File };
export type InputImage = ExistingImage | NewImage;
