const Section = ({ children, title }: { children: React.ReactNode, title: string }) => {
    return (
        <div className="flex w-full flex-col gap-2">
            <div className="font-inria text-xl">{title}</div>
            {children}
        </div>
    )
}

export default Section;