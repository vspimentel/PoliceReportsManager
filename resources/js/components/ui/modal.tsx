import {
    Dialog,
    DialogPanel,
    Transition,
    TransitionChild,
} from "@headlessui/react";
import { Icon } from "./icon";
import { X } from "lucide-react";
import { useContext, useEffect } from "react";
import { PageContext } from "@/layouts/app-layout";

export default function Modal({
    children, show = false, maxWidth = "2xl", onClose = () => { }, closeOnClickOutside = true
}: { children: React.ReactNode, show?: boolean, maxWidth?: "sm" | "md" | "lg" | "xl" | "2xl", onClose?: () => void, closeOnClickOutside?: boolean }) {

    const maxWidthClass = {
        sm: "sm:max-w-sm",
        md: "sm:max-w-md",
        lg: "sm:max-w-lg",
        xl: "sm:max-w-xl",
        "2xl": "sm:max-w-2xl",
    }[maxWidth];

    const context = useContext(PageContext);
    if (!context) {
        throw new Error("Modal must be used within AppLayout");
    }
    const { setScrollbarHidden } = context;

    useEffect(() => {
        if (setScrollbarHidden) setScrollbarHidden(show);
    }, [show])

    return (
        <Transition show={show} leave="duration-200">
            <Dialog
                as="div"
                className="fixed inset-0 z-40 flex transform items-center px-4 py-6 transition-all sm:px-0 "
                onClose={() => {
                    if (closeOnClickOutside) onClose();
                }}
            >
                <TransitionChild
                    enter="ease-out duration-300"
                    enterFrom="opacity-0"
                    enterTo="opacity-100"
                    leave="ease-in duration-200"
                    leaveFrom="opacity-100"
                    leaveTo="opacity-0"
                >
                    <div className="absolute inset-0 bg-gray-500/75" />
                </TransitionChild>

                <TransitionChild
                    enter="ease-out duration-300"
                    enterFrom="opacity-0 translate-y-4 translate-y-0"
                    enterTo="opacity-100 translate-y-0 scale-100"
                    leave="ease-in duration-200"
                    leaveFrom="opacity-100 translate-y-0 sm:scale-100"
                    leaveTo="opacity-0 translate-y-4 translate-y-0"
                >
                    <DialogPanel
                        className={`z-50 mb-6 relative transform rounded-lg bg-white shadow-xl transition-all mx-auto w-full ${maxWidthClass}`}
                    >
                        <div className="relative w-full">
                            <div onClick={() => onClose()}
                                className="bg-primary-700 hover:bg-primary-600 z-10 absolute top-0 right-0 cursor-pointer rounded-bl-xs p-1 text-white transition-all duration-200">
                                <Icon iconNode={X} className="h-5 w-5"></Icon>
                            </div>
                            {children}
                        </div>
                    </DialogPanel>
                </TransitionChild>
            </Dialog>
        </Transition>
    );
}