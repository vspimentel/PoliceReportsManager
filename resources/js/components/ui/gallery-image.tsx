import { ThumbnailImageProps } from "../gallery";

const GalleryImage = (props:ThumbnailImageProps) =>{
    return (
        <div>
            <img {...props.imageProps} title=""/>
        </div>
    )
}

export default GalleryImage;