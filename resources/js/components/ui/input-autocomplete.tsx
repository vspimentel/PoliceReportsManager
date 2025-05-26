import { useState } from 'react'
import { Input } from './input'

const people = [
  { id: 1, name: 'Tom Cook' },
  { id: 2, name: 'Wade Cooper' },
  { id: 3, name: 'Tanya Fox' },
  { id: 4, name: 'Arlene Mccoy' },
  { id: 5, name: 'Devon Webb' },
]

export default function InputAutocomplete({name, onChange} : {name?: string, onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void }) {
  const [query, setQuery] = useState('')
  const [isFocused, setIsFocused] = useState(false)

  const filteredPeople =
    query === ''
      ? people
      : people.filter((person) => {
          return person.name.toLowerCase().includes(query.toLowerCase())
        })

  return (
    <div className="w-full relative">
      <Input 
        name={name}
        value={query}
        onChange={(e) => {
            setQuery(e.target.value)
            if(onChange) onChange(e)
        }}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
      />
      {isFocused && (<div className='w-full absolute right-0 top-7.5 z-10'>
        {filteredPeople.map((person) => {
            return (
                <div 
                    key={person.id}
                    className='w-full text-xs bg-white border not-first:border-t-0 px-2 py-1 hover:bg-gray-100 cursor-pointer not-last:border-b-gray-500 first:rounded-t-xs last:rounded-b-xs empty:invisible'
                    onMouseDown={() => {
                        setQuery(person.name)
                        const event = {
                            target: { name, value: person.name }
                        } as React.ChangeEvent<HTMLInputElement>
                        if(onChange) onChange(event)
                    }}>
                    {person.name}
                </div>
            )
        })}
      </div>)}
    </div>
  )
}
