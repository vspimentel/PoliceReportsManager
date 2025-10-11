import { ReactNode } from "react";

const Content = ({ children }: { children: ReactNode }) => {
    return <div className="min-h-screen relative w-7/9 bg-gray-100 p-8">
        {children}
    </div>;
};

export default Content;
