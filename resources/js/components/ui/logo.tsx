import { cn } from "@/lib/utils/common"
import { APP_IMAGE_PATH } from "@/lib/utils/constants";

const Logo = ({ className }: { className?: string }) => {
    return (
        <div className={cn("flex gap-2", className)}>
            <img src={`${APP_IMAGE_PATH}/logo.png`} alt="Logo" className="h-12" />
            <div className="flex flex-col">
                <div className="font-inria">POLICÍA</div>
                <div className="font-inria">BOLIVIANA</div>
            </div>
        </div>

    )
}

export default Logo;