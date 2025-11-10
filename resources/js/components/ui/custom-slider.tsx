import Slider from "react-slick";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRef } from "react";
import { GalleryImage } from "@/types/components/images";
import Icon from "./icon";
import { DB_IMAGE_PATH } from "@/lib/utils/constants";

const CustomSlider = ({ images, initialSlide, onChange }: { images: GalleryImage[]; initialSlide: number; onChange?: (image: number) => void }) => {
    const sliderRef = useRef<Slider | null>(null);

    return (
        <div className="relative">
            <div className="rounded-full absolute top-1/2 z-10 left-[-2vw] bg-white p-2 text-primary-700 shadow-md cursor-pointer transition-all duration-300 hover:bg-primary-500 hover:text-white"
                onClick={() => sliderRef.current?.slickPrev()}>
                <Icon iconNode={ChevronLeft} />
            </div>
            <div className="rounded-full absolute top-1/2 z-10 right-[-2vw] bg-white p-2 text-primary-700 shadow-md cursor-pointer transition-all duration-300 hover:bg-primary-500 hover:text-white"
                onClick={() => sliderRef.current?.slickNext()}>
                <Icon iconNode={ChevronRight} />
            </div>
            <Slider ref={sliderRef} arrows={false} initialSlide={initialSlide} afterChange={(index) => onChange?.(index)} >
                {images.map((image, index) => (
                    <div className="aspect-square" key={index}>
                        <img src={`${DB_IMAGE_PATH}/${image.filename}`} className="h-full w-full object-contain" />
                    </div>
                ))}
            </Slider>
        </div>
    );
}

export default CustomSlider;