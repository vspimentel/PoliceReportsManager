import { cn } from "@/lib/utils/common"
import { createContext, useContext, useEffect, useState } from "react"

type ToggleButtonContextType = {
    selected: string | boolean
    onSelect: (value: string | boolean) => void
    type?: 'INPUT' | 'FILTER'
    disabled?: boolean
}

const ToggleButtonContext = createContext<ToggleButtonContextType | undefined>(undefined)

const ToggleButton = ({ children, className, type = 'INPUT', name = "", disabled = false, defaultSelected, onChange }: { children: React.ReactNode, className?: string, type?: 'INPUT' | 'FILTER', name?: string, disabled?: boolean, defaultSelected?: string | boolean, onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void }) => {
    const [selected, setSelected] = useState<string | boolean>(defaultSelected ?? '')

    useEffect(() => {
        setSelected(defaultSelected ?? '')
    }, [defaultSelected])

    const onSelect = (value: string | boolean) => {
        if (disabled) return
        setSelected(value)
        const event = {
            target: { name, value }
        } as React.ChangeEvent<HTMLInputElement>
        if (onChange) onChange(event)
    }
    return (
        <ToggleButtonContext.Provider value={{ selected, onSelect, type, disabled }}>
            <div className={type === 'INPUT' ?
                cn('h-7 w-full flex gap-1 min-w-0 rounded-xs border bg-white p-1 shadow-xs', className, disabled && 'opacity-50') :
                cn('h-7 w-full flex min-w-0 shadow-xs', className)}
            >
                {children}
            </div>
        </ToggleButtonContext.Provider>
    )
}

const Option = ({ text, value }: { text: string, value: string | boolean }) => {
    const context = useContext(ToggleButtonContext)
    if (!context) throw new Error("Option must be used within ToggleButton")
    const { selected, onSelect, type, disabled } = context
    return (
        <div
            className={type === 'INPUT' ?
                cn('text-xs px-2 py-1 rounded-xs flex flex-1 justify-center items-center select-none cursor-pointer transition-colors duration-200',
                    selected === value ? 'bg-primary-500' : 'text-gray-500 bg-gray-200 hover:bg-primary-100', disabled && 'cursor-default pointer-events-none') :
                cn('text-xs px-2 py-1 flex flex-1 justify-center items-center select-none border border-primary-900 border-l-0 first:border-l first:rounded-l-xs last:rounded-r-xs cursor-pointer transition-colors duration-200',
                    selected === value ? 'bg-primary-600 text-white' : 'bg-white text-black hover:bg-primary-100'
                )
            }
            onClick={() => onSelect(value)}
        >
            {text}
        </div>
    )
}

ToggleButton.Option = Option;

export default ToggleButton;