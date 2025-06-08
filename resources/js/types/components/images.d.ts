export type Image = {
    filename: string;
    width: number;
    height: number;
    created_at: string;
    updated_at: string;
};

export type ExistingImage = Image & { type: 'existing' };
export type NewImage = { type: 'new'; file: File };
export type InputImage = ExistingImage | NewImage;
