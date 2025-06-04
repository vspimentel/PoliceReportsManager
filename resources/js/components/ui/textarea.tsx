const TextArea = (props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) => {
    return (
        <textarea
            className="w-full resize-none rounded-sm border focus-visible:ring-[1px] bg-white p-2 text-sm text-xs shadow-xs transition-[color,box-shadow] outline-none disabled:pointer-events-none disabled:opacity-50"
            {...props}
        />
    );
}

export default TextArea;