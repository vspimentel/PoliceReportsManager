import { cn } from "@/lib/utils/common";
import { ChevronLeft, ChevronRight, PlusCircle, X } from "lucide-react";
import { useCallback, useRef } from "react";
import { useDropzone } from "react-dropzone";
import Slider from "react-slick";
import { Icon } from "./icon";
import { AnyComplementForm } from "@/types/modules/reports/complements";
import { ReportForm } from "@/types/modules/reports/reports";
import { DB_IMAGE_PATH } from "@/lib/constants";

const ImagesInput = ({ report, setData }: { report: ReportForm<AnyComplementForm>, setData: React.Dispatch<React.SetStateAction<ReportForm<AnyComplementForm>>> }) => {
  const sliderRef = useRef<Slider | null>(null);

  const settings = {
    className: "slider variable-width image-input",
    arrows: false,
    variableWidth: true,
    slidesToScroll: 3,
    slidesToShow: 3,
    infinite: false,
  };

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const dataTransfer = new DataTransfer();
    acceptedFiles.forEach((file) => dataTransfer.items.add(file));
    const files = Array.from(dataTransfer.files).map((file) => {
      return {
        type: "new" as const,
        file: file,
      }
    });

    setData((prev: ReportForm<AnyComplementForm>) => {
      return {
        ...prev,
        images: [...prev.images, ...Array.from(files)],
      };
    });
  }, []);

  const onRemoveImage = useCallback((index: number) => {
    setData((prev: ReportForm<AnyComplementForm>) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }))
  }, []);


  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop });

  return (
    <div className="relative">
      <div
        className="rounded-full absolute top-1/2 z-10 -translate-1/2 -left-6 bg-white p-1 text-primary-700 shadow-md cursor-pointer transition-all duration-200 hover:bg-primary-500 hover:text-white"
        onClick={() => sliderRef.current?.slickPrev()}
        tabIndex={-1}
        onMouseDown={(e) => e.preventDefault()}
      >
        <Icon iconNode={ChevronLeft} />
      </div>
      <div
        className="rounded-full absolute top-1/2 z-10 -translate-1/2 -right-13 bg-white p-1 text-primary-700 shadow-md cursor-pointer transition-all duration-200 hover:bg-primary-500 hover:text-white"
        onClick={() => sliderRef.current?.slickNext()}
        tabIndex={-1}
        onMouseDown={(e) => e.preventDefault()}
      >
        <Icon iconNode={ChevronRight} />
      </div>
      <Slider {...settings} ref={sliderRef}>
        <div>
          <div
            className={cn(
              'group flex aspect-6/4 h-30 cursor-pointer flex-col items-center justify-center rounded-xs border border-dashed bg-white text-gray-500',
              isDragActive ? 'border-2 border-black' : 'border-gray-500',
            )}
            {...getRootProps()}
          >
            <input {...getInputProps()} />
            {isDragActive ? (
              <>
                <Icon iconNode={PlusCircle} className="h-5 w-5 animate-bounce text-black" />
                <div className="text-center text-sm text-black">Suelta para subir las imágenes</div>
              </>
            ) : (
              <>
                <Icon iconNode={PlusCircle} className="h-5 w-5" />
                <div className="text-sm group-hover:underline">Agregar imágenes</div>
                <div className="text-xs group-hover:underline">o arrastre aquí</div>
              </>
            )}
          </div>
        </div>
        {report.images.map((image, index) => (
          <div key={index} className="relative" >
            <img
              src={image.type == 'existing' ?
                `${DB_IMAGE_PATH}/${image.filename}` :
                URL.createObjectURL(image.file)}
              className="h-30 w-full rounded-xs border"
            />
            <div
              className="absolute top-1 right-1"
              onClick={() => onRemoveImage(index)}
            >
              <Icon iconNode={X} className="h-5 w-5 text-red-500 cursor-pointer p-0.5 bg-white rounded-full transition-all duration-200 hover:bg-red-500 hover:text-white" />
            </div>
          </div>
        )
        )}
      </Slider>
    </div>
  );
}

export default ImagesInput;