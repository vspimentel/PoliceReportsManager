import { useState } from 'react'
import { cn } from '@/lib/utils/common'
import { Eye, EyeOff } from 'lucide-react'
import Input from './input';
import Icon from './icon';

const InputPassword = ({ name, value, className, error = false, onChange, ...props }: React.ComponentProps<'input'> & { name: string, value?: string, error?: boolean, onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void }) => {
    const [isVisible, setIsVisible] = useState(false)

    const handleOnChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (onChange) onChange(e)
    }

    const toggleVisibility = () => {
        setIsVisible(!isVisible)
    }

    return (
        <div className="w-full relative">
            <Input
                name={name}
                value={value}
                onChange={handleOnChange}
                error={error}
                type={isVisible ? 'text' : 'password'}
                inputClassname={cn("pr-8", className)}
                {...props}
            />
            <div className={cn('absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer hover:text-gray-500 select-none', error && 'text-red-500 hover:text-red-400')} onClick={toggleVisibility}>
                {isVisible ? <Icon iconNode={EyeOff} /> : <Icon iconNode={Eye} />}
            </div>
        </div>
    )
}

export default InputPassword;
