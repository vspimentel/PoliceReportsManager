import { Head } from '@inertiajs/react';
import { ReactNode } from 'react';
import Navbar from './app/navbar';
import Sidebar from './app/sidebar';

interface AppLayoutProps {
    children: ReactNode;
    title: string;
}

export default function AppLayout({ children, title }: AppLayoutProps) {
    return (
        <>
            <Head title={title} />
            <Navbar />
            <div className="flex w-full">
                <Sidebar />
                <div className="w-8/10 bg-gray-100 p-8 pt-24">{children}</div>
            </div>
        </>
    );
}
