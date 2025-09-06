import { cn } from "@/lib/utils/common"
import { createContext, useContext, useEffect, useState } from "react"

type ToggleButtonContextType = {
    selected: string | boolean
    setSelectedHandler: (value: string | boolean) => void
    type?: 'INPUT' | 'FILTER'
}

const ToggleButtonContext = createContext<ToggleButtonContextType | undefined>(undefined)

const ToggleButton = ({ children, className, type = 'INPUT', name = "", defaultSelected, onChange }: { children: React.ReactNode, className?: string, type?: 'INPUT' | 'FILTER', name?: string, defaultSelected?: string | boolean, onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void }) => {
    const [selected, setSelected] = useState<string | boolean>(defaultSelected ?? '')

    useEffect(() => {
        setSelected(defaultSelected ?? '')
    }, [defaultSelected])

    const setSelectedHandler = (value: string | boolean) => {
        setSelected(value)
        const event = {
            target: { name, value }
        } as React.ChangeEvent<HTMLInputElement>
        if (onChange) onChange(event)
    }
    return (
        <ToggleButtonContext.Provider value={{ selected, setSelectedHandler, type }}>
            <div className={type === 'INPUT' ?
                cn('h-7 w-full flex gap-1 min-w-0 rounded-xs border bg-white p-1 shadow-xs', className) :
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
    const { selected, setSelectedHandler, type } = context
    return (
        <div
            className={type === 'INPUT' ?
                cn('text-xs rounded-xs flex flex-1 justify-center items-center select-none cursor-pointer transition-colors duration-200',
                    selected === value ? 'bg-primary-500' : 'text-gray-500 bg-gray-200 hover:bg-primary-100') :
                cn('text-xs flex flex-1 justify-center items-center select-none border border-primary-900 border-l-0 first:border-l first:rounded-l-xs last:rounded-r-xs cursor-pointer transition-colors duration-200',
                    selected === value ? 'bg-primary-600 text-white' : 'bg-white text-black hover:bg-primary-100'
                )
            }
            onClick={() => setSelectedHandler(value)}
        >
            {text}
        </div>
    )
}

ToggleButton.Option = Option;

export default ToggleButton;