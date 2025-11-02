const Section = ({ children, title, action }: { children: React.ReactNode, title: string, action?: React.ReactNode }) => {
    return (
        <div className="flex w-full flex-col gap-2">
            <div className="flex items-center justify-between w-full">
                <div className="font-inria text-xl">{title}</div>
                {action && <div>{action}</div>}
            </div>
            {children}
        </div>
    )
}

export default Section;