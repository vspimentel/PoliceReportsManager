import { APP_IMAGE_PATH } from '@/lib/constants';

export default function Navbar() {
    return (
        <div className="bg-primary-500 border-primary-900 fixed top-0 left-0 z-50 flex w-full border-b">
            <div className="border-primary-900 flex w-2/10 cursor-pointer items-center justify-center border-r">
                <div className="flex gap-2">
                    <img src={`${APP_IMAGE_PATH}/logo.png`} alt="Logo" className="h-12" />
                    <div className="flex flex-col">
                        <div className="font-inria">POLICÍA</div>
                        <div className="font-inria">BOLIVIANA</div>
                    </div>
                </div>
            </div>
            <div className="flex w-5/10">
                <div className="border-primary-900 font-inria w-1/4 cursor-pointer border-r p-4 py-5 text-center hover:underline">Denuncias</div>
                <div className="border-primary-900 font-inria w-1/4 cursor-pointer border-r p-4 py-5 text-center hover:underline">Perfiles</div>
                <div className="border-primary-900 font-inria w-1/4 cursor-pointer border-r p-4 py-5 text-center hover:underline">Estadísticas</div>
                <div className="border-primary-900 font-inria w-1/4 cursor-pointer border-r p-4 py-5 text-center hover:underline">Usuarios</div>
            </div>
            <div className="w-3/10"></div>
        </div>
    );
}
