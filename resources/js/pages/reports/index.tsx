import Button from '@/components/button';
import AppLayout from '@/layouts/app-layout';
import { File } from 'lucide-react';

export default function Index() {
    return (
        <AppLayout title="Denuncias">
            <div className="flex justify-between">
                <div className="font-inria text-3xl">Lista de denuncias</div>
                <Button className="border-primary-800 text-primary-800 border bg-white px-2" icon={File}>
                    Formulario de denuncias
                </Button>
            </div>
        </AppLayout>
    );
}
