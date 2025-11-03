import { useRef, useState } from 'react'
import { cn } from '@/lib/utils/common'
import { useQuery } from '@tanstack/react-query'
import useDebounce from '@/lib/hooks/use-debounce'
import { MoonLoader } from "react-spinners";
import { searchRecordsField } from '@/lib/utils/api'
import { WholeWord } from 'lucide-react'
import Input from './input';
import Icon from './icon';

const InputAutocomplete = ({ route, name, value, error = false, onChange, ...props }: React.ComponentProps<'input'> & { route: string, name: string, value?: string, error?: boolean, onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void }) => {
  const [query, setQuery] = useState(value ?? '')
  const [isFocused, setIsFocused] = useState(false)
  const [highlighted, setHighlighted] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  const debouncedQuery = useDebounce(query, 200)

  const { data: results = [], isLoading } = useQuery({
    queryKey: [`autocomplete-${name}`, debouncedQuery],
    queryFn: async () => { if (isFocused) return searchRecordsField(debouncedQuery, [name], [name], route) },
    enabled: isFocused && !!debouncedQuery
  })

  const handleSelect = (result: { [name]: string }) => {
    setQuery(result[name])
    const event = {
      target: { name, value: result[name] }
    } as React.ChangeEvent<HTMLInputElement>
    if (onChange) onChange(event)
  }

  const handleOnChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(e.target.value)
    if (onChange) onChange(e)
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
    <div className="w-full relative">
      <Input
        name={name}
        value={query}
        onChange={handleOnChange}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        error={error}
        onKeyDown={handleKeyDown}
        inputClassname='pr-8'
        ref={inputRef}
        {...props}
      />
      <div className={cn('absolute right-2 top-1.5', error && 'text-red-500')}>{isLoading ? <MoonLoader size={12} /> : <Icon iconNode={WholeWord} />}</div>
      {isFocused && (<div className='w-full absolute left-0 top-7.5 z-10'>
        {results.map((result: { [name]: string }, i: number) => {
          return (
            <div
              key={i}
              className={cn('w-full text-xs border not-first:border-t-0 px-2 py-1 hover:bg-gray-100 cursor-pointer not-last:border-b-gray-500 first:rounded-t-xs last:rounded-b-xs empty:invisible',
                highlighted === i ? 'bg-gray-100' : 'bg-white')}
              onMouseDown={() => {
                handleSelect(result)
              }}>
              {result[name]}
            </div>
          )
        })}
      </div>)}
    </div>
  )
}

export default InputAutocomplete;
