import CustomSlider from '@/components/ui/custom-slider';
import DownloadButton from '@/components/ui/download-button';
import Modal from '@/components/ui/modal';
import { DB_IMAGE_PATH } from '@/lib/utils/constants';
import { GalleryImage } from '@/types/components/images';

type GalleryModalProps = {
    show: boolean;
    onClose: () => void;
    images: GalleryImage[];
    currentImage: number;
    onImageChange: (index: number) => void;
}

const GalleryModal = ({ show, onClose, images, currentImage, onImageChange }: GalleryModalProps) => {
    return (
        <Modal show={show} onClose={onClose} maxWidth="md">
            <DownloadButton
                filepath={`${DB_IMAGE_PATH}/${images[currentImage].filename}`}
                className="border-primary-700 text-primary-700 absolute top-3 left-4 z-20 border bg-white px-2 py-1"
            >
                Descargar
            </DownloadButton>
            <div className="bg-gray-200 px-9 py-5">
                <CustomSlider
                    images={images}
                    initialSlide={currentImage}
                    onChange={onImageChange}
                />
            </div>
            <div className="bg-primary-500 flex flex-col items-center justify-center p-5">
                <div className="font-inria text-lg select-none">Imágenes</div>
                <div className="font-inria text-xl select-none">
                    {currentImage + 1}/{images.length}
                </div>
            </div>
        </Modal>
    );
}

export default GalleryModal;