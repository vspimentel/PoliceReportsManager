import Button from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import AppLayout from '@/layouts/app-layout';
import { formatDateLiteral, showToast } from '@/lib/utils/common';
import { AnyPivot, Person } from '@/types/modules/people/people';
import { ArrowLeft, Edit } from 'lucide-react';
import { useEffect, useMemo } from 'react';
import Section from '@/components/ui/section';
import { ToastContainer } from 'react-toastify';
import PersonData from '@/components/people/show/person-data';
import GoogleMap from '@/components/maps/google-map';
import { ControlPosition } from '@vis.gl/react-google-maps';

export default function Show({ person, success }: { person: Person<AnyPivot>, success: string | null }) {

    useEffect(() => {
        if (success) showToast(success, 'success');
    }, [success]);

    const reportsCoords = useMemo(() => {
        return person.reports.map(report => ({
            lat: parseFloat(report.lat),
            lng: parseFloat(report.lng),
        }));
    }, [person]);

    return (
        <>
            <AppLayout title="Denuncia" page="people">
                <AppLayout.Sidebar>
                    <div className="flex flex-col gap-3">
                        <div onClick={() => window.history.back()} className="text-primary-800 group flex cursor-pointer items-center gap-1 text-sm">
                            <Icon iconNode={ArrowLeft} className="h-4 w-4"></Icon>
                            <div className="group-hover:underline">Volver a la lista de perfiles</div>
                        </div>
                        <div className="flex flex-col gap-1">
                            <div className="font-inria text-3xl leading-none">Perfil personal</div>
                            <div className="text-sm">Cédula de identidad: {person.ci}</div>
                        </div>
                        <div className="flex flex-col gap-1">
                            <div className="font-inria text-xl leading-none">Registrado por:</div>
                            <div className="text-sm">Administrador</div>
                        </div>
                        <div className="flex flex-col gap-1">
                            <div className="font-inria text-xl leading-none">Fecha de registro:</div>
                            <div className="text-sm">{formatDateLiteral(person.created_at)}</div>
                        </div>
                        <Button className="border-primary-700 text-primary-700 w-full border bg-white" icon={Edit}>
                            Editar perfil
                        </Button>
                    </div>
                </AppLayout.Sidebar>
                <AppLayout.Content>
                    <div className="border-primary-900 flex flex-col items-start justify-start gap-4 border p-6">
                        <div className="font-inria text-3xl">Perfil personal ({person.ci})</div>
                        <Section title={"Información personal"}>
                            <PersonData person={person} />
                        </Section>
                        <Section title={"Lugar de hechos registrados"}>
                            <div className="border-primary-900 relative aspect-5/2 w-full border">
                                <GoogleMap
                                    showInfoWindows={false}
                                    zoomControl={false}
                                    controlSize={30}
                                    markersData={reportsCoords}
                                    mapTypeControlOptions={{ position: ControlPosition.TOP_CENTER }}
                                    cameraControl={false}
                                    clickableIcons={false}
                                />
                            </div>
                        </Section>
                    </div>
                    <ToastContainer />
                </AppLayout.Content>

            </AppLayout>
        </>
    );
}
