import { forwardRef, useRef, useState, useImperativeHandle } from 'react'
import { Input } from './input'
import { cn } from '@/lib/utils/common'
import { useQuery } from '@tanstack/react-query'
import useDebounce from '@/lib/hooks/use-debounce'
import { MoonLoader } from "react-spinners";
import { Icon } from './icon'
import { Search } from 'lucide-react'

export interface SearchbarRef {
    setValue: (value: string) => void;
}

export type SearchbarProps = {
    classname?: string,
    placeholder?: string,
    disabled?: boolean,
    searchFunction: (prompt: string) => void,
    resultFormatter?: (result: any) => React.ReactNode,
    onSelect: (result: any) => void
}

const Searchbar = forwardRef<SearchbarRef, SearchbarProps>(({ classname, placeholder, disabled = false, searchFunction, resultFormatter, onSelect }, ref) => {
    const [query, setQuery] = useState('')
    const [isFocused, setIsFocused] = useState(false)
    const [highlighted, setHighlighted] = useState(0)
    const inputRef = useRef<HTMLInputElement>(null)

    const setValue = (value: string) => {
        if (inputRef.current) setQuery(value);
    }

    useImperativeHandle(ref, () => ({ setValue }), [])

    const debouncedQuery = useDebounce(query, 200)

    const { data: results = [], isLoading } = useQuery({
        queryKey: ['autocomplete', debouncedQuery],
        queryFn: async () => { if (isFocused) return searchFunction(debouncedQuery) },
        enabled: isFocused && !!debouncedQuery
    })

    const handleSelect = (result: any) => {
        setQuery('')
        onSelect(result)
    }

    const handleOnChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setQuery(e.target.value)
    }

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'ArrowDown') {
            e.preventDefault()
            setHighlighted((prev) => (prev + 1) % results.length)
        } else if (e.key === 'ArrowUp') {
            e.preventDefault()
            setHighlighted((prev) => (prev - 1 + results.length) % results.length)
        } else if (e.key === 'Enter') {
            e.preventDefault()
            handleSelect(results[highlighted])
            inputRef.current?.blur()
            setHighlighted(0)
        } else if (e.key === 'Escape') {
            e.preventDefault()
            inputRef.current?.blur()
            setHighlighted(0)
        }
    }

    return (
        <div className={cn("w-full relative", classname)}>
            <Input
                placeholder={placeholder || ''}
                value={query}
                onChange={handleOnChange}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
                disabled={disabled}
                onKeyDown={handleKeyDown}
                inputClassname='pr-8'
                ref={inputRef}
            />
            <div className='absolute right-2 top-1.5 '>{isLoading ? <MoonLoader size={12} /> : <Icon iconNode={Search} />}</div>
            {isFocused && (<div className='w-full absolute left-0 top-7.5 z-10'>
                {results.map((result: { text: string }, i: number) => {
                    return (
                        <div
                            key={i}
                            className={cn('w-full text-xs border not-first:border-t-0 px-2 py-1 hover:bg-gray-100 cursor-pointer not-last:border-b-gray-500 first:rounded-t-xs last:rounded-b-xs empty:invisible',
                                highlighted === i ? 'bg-gray-100' : 'bg-white')}
                            onMouseDown={() => {
                                handleSelect(result)
                            }}>
                            {resultFormatter
                                ? resultFormatter(result)
                                : result.text
                            }
                        </div>
                    )
                })}
            </div>)}
        </div>
    )
});

export default Searchbar;
