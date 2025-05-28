import GoogleMap from '@/components/maps/google-map';
import RelatedReportsForm from '@/components/reports/create/related-reports-form';
import { Input } from '@/components/ui/input';
import InputAutocomplete from '@/components/ui/input-autocomplete';
import InputLabel from '@/components/ui/input-label';
import Section from '@/components/ui/section';
import ToggleButton from '@/components/ui/toggle-button';
import AppLayout from '@/layouts/app-layout';
import { formatDateIO, formatTimeIO } from '@/lib/utils/common';
import { extractPlaceResult } from '@/lib/utils/map';
import { getComplementForm } from '@/lib/utils/typing';
import { AnyComplementForm } from '@/types/modules/reports/complements';
import { ReportForm } from '@/types/modules/reports/reports';
import { useForm, usePage } from '@inertiajs/react';
import { MapMouseEvent } from '@vis.gl/react-google-maps';
import { Map, MapPin } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { fromLatLng, OutputFormat, setDefaults } from 'react-geocode';
import SubjectsComplementForm from '@/components/reports/create/subjects-complement-form';

export default function Create() {
    const [markerPosition, setMarkerPosition] = useState<google.maps.LatLngLiteral | null>(null);
    const apiKey = usePage().props.maps_api_key as string;

    const { data, setData } = useForm({
        register_date: '',
        register_time: '',
        report_date: '',
        report_time: '',
        event_date: '',
        event_time: '',
        lng: '',
        lat: '',
        department: '',
        province: '',
        municipality: '',
        area: '',
        zone: '',
        district: '',
        street: '',
        place: '',
        complainant: '',
        report_type: '',
        unit: '',
        investigator: '',
        referral: '',
        prosecutor: '',
        related_reports: [],
        complement: getComplementForm('FELCC')
    } as ReportForm<AnyComplementForm>);

    useEffect(() => {
        const currentDate = new Date();
        setData((data) => ({
            ...data,
            register_date: formatDateIO(currentDate),
            register_time: formatTimeIO(currentDate)
        }));
    }, [])

    setDefaults({
        key: apiKey,
        outputFormat: OutputFormat.JSON,
        language: 'es',
    });

    const handleClickMap = useCallback(async (e: MapMouseEvent) => {
        const lat = e.detail.latLng?.lat;
        const lng = e.detail.latLng?.lng;
        if (lat && lng) {
            setMarkerPosition({ lat, lng });
            const result = await fromLatLng(lat, lng);
            const placeData = extractPlaceResult(result);
            setData((data) => ({
                ...data,
                lng: lng.toString(),
                lat: lat.toString(),
                ...placeData,
            }));
        }
    }, []);

    useEffect(() => {
        console.log(data);
    }, [data]);

    const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        let name: string, value: string | File | undefined;
        if (e.target.type === 'file') {
            name = e.target.name;
            value = e.target.files?.[0];
        } else {
            value = e.target.value;
            name = e.target.name;
        }
        setData((data) => ({
            ...data,
            [name]: value,
        }));
    }, []);

    return (
        <>
            <AppLayout title="Registrar denuncia" page="reports">
                <AppLayout.Sidebar>{''}</AppLayout.Sidebar>
                <AppLayout.Content>
                    <div className="border-primary-900 flex flex-col items-start justify-start gap-4 border p-6">
                        <div className="flex w-full items-center justify-between">
                            <div className="font-inria text-2xl">Denuncia: Caso de la FELCC</div>
                            <div className="flex gap-4">
                                <div className="font-inria text-xl whitespace-nowrap">N° del caso:</div>
                                <Input className="w-45" />
                            </div>
                        </div>
                        <Section title="Datos temporales">
                            <div className="grid w-full grid-cols-3 gap-2">
                                <InputLabel>
                                    <InputLabel.Label htmlFor="register_datetime">Fecha de registro</InputLabel.Label>
                                    <div className="grid w-full grid-cols-5 gap-1">
                                        <InputLabel.Field type="date" className="col-span-3" name="register_date" defaultValue={data.register_date} onChange={handleChange} />
                                        <InputLabel.Field type="time" className="col-span-2" name="register_time" defaultValue={data.register_time} onChange={handleChange} />
                                    </div>
                                </InputLabel>
                                <InputLabel>
                                    <InputLabel.Label htmlFor="report_datetime">Fecha y hora de la denuncia</InputLabel.Label>
                                    <div className="grid w-full grid-cols-5 gap-1">
                                        <InputLabel.Field type="date" className="col-span-3" name="report_date" defaultValue={data.report_date} onChange={handleChange} />
                                        <InputLabel.Field type="time" className="col-span-2" name="report_time" defaultValue={data.report_time} onChange={handleChange} />
                                    </div>
                                </InputLabel>
                                <InputLabel>
                                    <InputLabel.Label htmlFor="event_date">Fecha y hora del hecho</InputLabel.Label>
                                    <div className="grid w-full grid-cols-5 gap-1">
                                        <InputLabel.Field type="date" className="col-span-3" name="event_date" defaultValue={data.event_date} onChange={handleChange} />
                                        <InputLabel.Field type="time" className="col-span-2" name="event_time" defaultValue={data.event_time} onChange={handleChange} />
                                    </div>
                                </InputLabel>
                            </div>
                        </Section>
                        <Section title="Datos georeferenciales">
                            <div className="flex h-73 items-stretch gap-4">
                                <div className="aspect-square h-full border">
                                    <GoogleMap
                                        mapTypeControl={false}
                                        streetViewControl={false}
                                        zoomControl={false}
                                        cameraControl={false}
                                        controlSize={22}
                                        clickableIcons={false}
                                        onClick={handleClickMap}
                                        markersData={markerPosition ? [markerPosition] : []}
                                    />
                                </div>
                                <div className="flex flex-1 flex-col gap-2">
                                    <div className="grid w-full grid-cols-2 gap-2">
                                        <InputLabel>
                                            <InputLabel.Label htmlFor="lng">Longitud</InputLabel.Label>
                                            <InputLabel.Field type="text" name="lng" value={data.lng} icon={MapPin} readOnly={true} onChange={handleChange} />
                                        </InputLabel>
                                        <InputLabel>
                                            <InputLabel.Label htmlFor="lat">Latitud</InputLabel.Label>
                                            <InputLabel.Field type="text" name="lat" value={data.lat} icon={MapPin} readOnly={true} onChange={handleChange} />
                                        </InputLabel>
                                    </div>
                                    <div className="grid w-full grid-cols-3 gap-2">
                                        <InputLabel>
                                            <InputLabel.Label htmlFor="department">Departamento</InputLabel.Label>
                                            <InputLabel.Field type="text" name="department" icon={Map} defaultValue={data.department} onChange={handleChange} />
                                        </InputLabel>
                                        <InputLabel>
                                            <InputLabel.Label htmlFor="province">Provincia</InputLabel.Label>
                                            <InputLabel.Field type="text" name="province" icon={Map} defaultValue={data.province} onChange={handleChange} />
                                        </InputLabel>
                                        <InputLabel>
                                            <InputLabel.Label htmlFor="municipality">Municipio</InputLabel.Label>
                                            <InputLabel.Field
                                                type="text"
                                                name="municipality"
                                                defaultValue={data.municipality}
                                                onChange={handleChange}
                                                icon={Map}
                                            />
                                        </InputLabel>
                                    </div>
                                    <div className="grid w-full grid-cols-3 gap-2">
                                        <InputLabel>
                                            <InputLabel.Label htmlFor="area">Área</InputLabel.Label>
                                            <ToggleButton defaultSelected="Urbano" name="area" onChange={handleChange}>
                                                <ToggleButton.Option text="Urbano" value="Urbano" />
                                                <ToggleButton.Option text="Rural" value="Rural" />
                                            </ToggleButton>
                                        </InputLabel>
                                        <InputLabel className="col-span-2">
                                            <InputLabel.Label htmlFor="zone">Zona</InputLabel.Label>
                                            <InputLabel.Field type="text" name="zone" icon={Map} defaultValue={data.zone} onChange={handleChange} />
                                        </InputLabel>
                                    </div>
                                    <div className="grid w-full grid-cols-3 gap-2">
                                        <InputLabel>
                                            <InputLabel.Label htmlFor="district">Distrito</InputLabel.Label>
                                            <InputLabel.Field type="text" name="district" defaultValue={data.district} onChange={handleChange} />
                                        </InputLabel>
                                        <InputLabel className="col-span-2">
                                            <InputLabel.Label htmlFor="street">Calle/Avenida</InputLabel.Label>
                                            <InputLabel.Field type="text" name="street" icon={Map} defaultValue={data.street} onChange={handleChange} />
                                        </InputLabel>
                                    </div>
                                    <InputLabel>
                                        <InputLabel.Label htmlFor="place">Lugar específico</InputLabel.Label>
                                        <InputLabel.Field type="text" name="place" defaultValue={data.place} onChange={handleChange} />
                                    </InputLabel>
                                </div>
                            </div>
                        </Section>
                        <Section title="Acción policial">
                            <div className="grid grid-cols-8 gap-2">
                                <InputLabel className="col-span-3">
                                    <InputLabel.Label htmlFor="complainant">Denunciante</InputLabel.Label>
                                    <InputLabel.Field type="text" name="complainant" defaultValue={data.complainant} onChange={handleChange} />
                                </InputLabel>
                                <InputLabel className="col-span-2">
                                    <InputLabel.Label htmlFor="report_type">Tipo de denuncia</InputLabel.Label>
                                    <InputAutocomplete route='reports' name="report_type" defaultValue={data.report_type} onChange={handleChange} />
                                </InputLabel>
                                <InputLabel className="col-span-3">
                                    <InputLabel.Label htmlFor="unit">Unidad operativa</InputLabel.Label>
                                    <InputAutocomplete route='reports' name="unit" defaultValue={data.unit} onChange={handleChange} />
                                </InputLabel>
                            </div>
                            <div className="grid grid-cols-8 gap-2">
                                <InputLabel className="col-span-3">
                                    <InputLabel.Label htmlFor="investigator">Rango y nombre del investigador</InputLabel.Label>
                                    <InputLabel.Field type="text" name="investigator" defaultValue={data.investigator} onChange={handleChange} />
                                </InputLabel>
                                <InputLabel className="col-span-2">
                                    <InputLabel.Label htmlFor="referral">Remisión al caso</InputLabel.Label>
                                    <InputAutocomplete route='reports' name="referral" defaultValue={data.referral} onChange={handleChange} />
                                </InputLabel>
                                <InputLabel className="col-span-3">
                                    <InputLabel.Label htmlFor="prosecutor">Fiscal asignado</InputLabel.Label>
                                    <InputLabel.Field type="text" name="prosecutor" defaultValue={data.prosecutor} onChange={handleChange} />
                                </InputLabel>
                            </div>
                        </Section>
                        <RelatedReportsForm setData={setData} />
                        <SubjectsComplementForm
                            complement={data.complement}
                            setData={setData as React.Dispatch<React.SetStateAction<ReportForm<AnyComplementForm>>>}
                            reportClass='felcc_report'
                        />
                    </div>
                </AppLayout.Content>
            </AppLayout>
        </>
    );
}
