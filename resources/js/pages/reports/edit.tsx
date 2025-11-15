import GoogleMap from '@/components/maps/google-map';
import RelatedReportsForm from '@/components/reports/create/related-reports-form';
import SubjectsComplementForm from '@/components/reports/create/subjects-complement-form';
import Button from '@/components/ui/button';
import { confirm } from '@/components/ui/confirmation';
import DateTimeInput from '@/components/ui/datetime_input';
import Icon from '@/components/ui/icon';
import ImagesInput from '@/components/ui/images-input';
import InputAutocomplete from '@/components/ui/input-autocomplete';
import InputLabel from '@/components/ui/input-label';
import Section from '@/components/ui/section';
import Select from '@/components/ui/select';
import TextArea from '@/components/ui/textarea';
import ToggleButton from '@/components/ui/toggle-button';
import AppLayout from '@/layouts/app-layout';
import { ReportContextProvider } from '@/lib/contexts/report-context';
import useLoader from '@/lib/hooks/use-loader';
import { extractValueFromEvent, formatDateTimeLiteral, showToast } from '@/lib/utils/common';
import { REPORT_TYPES } from '@/lib/utils/constants';
import { extractPlaceResult } from '@/lib/utils/map';
import { getComplementForm } from '@/lib/utils/typing-report';
import { AnyComplement, AnyComplementForm } from '@/types/modules/reports/complements';
import { Report, ReportForm, ReportRow } from '@/types/modules/reports/reports';
import { useForm, usePage } from '@inertiajs/react';
import { MapMouseEvent } from '@vis.gl/react-google-maps';
import { ArrowLeft, File, Map, MapPin } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { fromLatLng, OutputFormat, setDefaults } from 'react-geocode';
import 'slick-carousel/slick/slick-theme.css';
import 'slick-carousel/slick/slick.css';

export default function Create({ _report }: { _report: Report<AnyComplement> }) {
    const timestamp = usePage().props.timestamp;
    const errors = usePage().props.errors as Record<string, string>;
    const success = usePage().props.success as string | null;

    useEffect(() => {
        if (success) {
            showToast(success, 'success');
        }
    }, [timestamp]);

    useEffect(() => {
        const keys = Object.keys(errors);
        if (keys.length > 0) {
            const error = errors[keys[0]];
            const length = keys.length;
            showToast(`${error} ${length > 2 ? `(Y otros ${length - 1} errores)` : length === 2 ? '(Y otro error)' : ''}`, 'error');
        }
    }, [timestamp]);

    const relatedReports = _report.related_reports.map(
        (report) =>
            ({
                id: report.id,
                report_code: report.report_code,
                event_datetime: report.event_datetime,
                municipality: report.municipality,
                street: report.street,
                nature: report.complement.nature,
            }) as ReportRow,
    );

    const apiKey = usePage().props.maps_api_key as string;

    const {
        data: report,
        setData: setReport,
        post,
        processing,
    } = useForm({
        _method: 'put',
        id: _report.id,
        report_code: _report.report_code,
        report_unit: _report.report_unit,
        register_datetime: _report.register_datetime,
        report_datetime: _report.report_datetime,
        event_datetime: _report.event_datetime,
        lng: _report.lng,
        lat: _report.lat,
        department: _report.department,
        province: _report.province,
        municipality: _report.municipality,
        area: _report.area || 'URBANA',
        zone: _report.zone || '',
        district: _report.district || '',
        street: _report.street || '',
        place: _report.place || '',
        complainant_name: _report.complainant_name || '',
        report_type: _report.report_type,
        unit: _report.unit || '',
        investigator: _report.investigator || '',
        referral: _report.referral || '',
        prosecutor: _report.prosecutor || '',
        observation: _report.observation || '',
        related_reports: (_report.related_reports || []).map((report) => report.id),
        images: (_report.images || []).map((img) => ({
            ...img,
            type: 'existing',
        })),
        complement: getComplementForm(_report.report_unit, _report.complement),
    } as ReportForm<AnyComplementForm>);

    const onSubmit = async (e: React.FormEvent<HTMLButtonElement>) => {
        e.preventDefault();
        const confirmed = await confirm({
            title: 'Actualizar denuncia',
            message: '¿Está seguro de que desea actualizar la denuncia y los datos de los implicados?',
            action: 'Actualizar',
            type: 'warning',
        });
        if (!confirmed) return;
        post(route('reports.update', { report: _report.id }));
    };

    const { showLoader, hideLoader } = useLoader('Editando...');

    useEffect(() => {
        if (processing) showLoader();
        else hideLoader();
        return () => hideLoader();
    }, [processing]);

    const [marker, setMarker] = useState<{ lat: number; lng: number }>({
        lat: parseFloat(_report.lat),
        lng: parseFloat(_report.lng),
    });

    setDefaults({
        key: apiKey,
        outputFormat: OutputFormat.JSON,
        language: 'es',
    });

    const handleClickMap = useCallback(async (e: MapMouseEvent) => {
        const lat = e.detail.latLng?.lat;
        const lng = e.detail.latLng?.lng;
        if (lat && lng) {
            setMarker({ lat, lng });
            const result = await fromLatLng(lat, lng);
            const placeData = extractPlaceResult(result);
            setReport((data) => ({
                ...data,
                lng: lng.toString(),
                lat: lat.toString(),
                ...placeData,
            }));
        }
    }, []);

    const handleChange = useCallback(
        (e: React.ChangeEvent<HTMLInputElement> | React.ChangeEvent<HTMLTextAreaElement> | React.ChangeEvent<HTMLSelectElement>) => {
            const name = e.target.name;
            const value = extractValueFromEvent(e);
            setReport((data) => ({
                ...data,
                [name]: value,
            }));
        },
        [],
    );

    return (
        <>
            <AppLayout title="Registrar denuncia" page="reports">
                <AppLayout.Sidebar>
                    <div onClick={() => window.history.back()} className="text-primary-800 group flex cursor-pointer items-center gap-1 text-sm">
                        <Icon iconNode={ArrowLeft} className="h-4 w-4"></Icon>
                        <div className="group-hover:underline">Volver a la denuncia</div>
                    </div>
                    <div className="flex flex-col gap-1">
                        <div className="font-inria text-3xl leading-none">Editar denuncia</div>
                        <div className="text-sm">{REPORT_TYPES[report.report_unit].type}</div>
                    </div>
                    <div className="flex flex-col gap-1">
                        <div className="font-inria text-xl leading-none">Registrado por:</div>
                        <div className="text-sm">Administrador</div>
                    </div>
                    <div className="flex flex-col gap-1">
                        <div className="font-inria text-xl leading-none">Fecha de creación:</div>
                        <div className="text-sm">{formatDateTimeLiteral(_report.created_at)}</div>
                    </div>
                    <div className="flex flex-col gap-1">
                        <div className="font-inria text-xl leading-none">Ult. Fecha de edición:</div>
                        <div className="text-sm">{formatDateTimeLiteral(_report.updated_at)}</div>
                    </div>
                </AppLayout.Sidebar>
                <AppLayout.Content>
                    <ReportContextProvider report={report} setReport={setReport} post={post} processing={processing}>
                        <div className="border-primary-900 flex flex-col items-start justify-start gap-4 border p-6">
                            <div className="flex w-full items-center justify-between">
                                <div className="font-inria text-2xl">Denuncia: Caso de la FELCC</div>
                                <InputLabel className="w-95" horizontal={true}>
                                    <InputLabel.Label htmlFor="report_code" className="font-inria text-xl">
                                        Cod. de la denuncia:
                                    </InputLabel.Label>
                                    <InputLabel.Field
                                        name="report_code"
                                        error={!!errors.report_code}
                                        value={report.report_code}
                                        onChange={handleChange}
                                    />
                                </InputLabel>
                            </div>
                            <Section title="Datos temporales">
                                <div className="grid w-full grid-cols-3 gap-2">
                                    <InputLabel>
                                        <InputLabel.Label htmlFor="register_datetime">Fecha de registro</InputLabel.Label>
                                        <DateTimeInput
                                            name="register_datetime"
                                            error={!!errors.register_datetime}
                                            value={report.register_datetime}
                                            onChange={handleChange}
                                        />
                                    </InputLabel>
                                    <InputLabel>
                                        <InputLabel.Label htmlFor="report_datetime">Fecha y hora de la denuncia</InputLabel.Label>
                                        <DateTimeInput
                                            name="report_datetime"
                                            error={!!errors.report_datetime}
                                            value={report.report_datetime}
                                            onChange={handleChange}
                                        />
                                    </InputLabel>
                                    <InputLabel>
                                        <InputLabel.Label htmlFor="event_datetime">Fecha y hora del hecho</InputLabel.Label>
                                        <DateTimeInput
                                            name="event_datetime"
                                            error={!!errors.event_datetime}
                                            value={report.event_datetime}
                                            onChange={handleChange}
                                        />
                                    </InputLabel>
                                </div>
                            </Section>
                            <Section title="Datos georeferenciales">
                                <div className="flex h-73 items-stretch gap-4">
                                    <div className="aspect-square h-full border">
                                        <GoogleMap
                                            showInfoWindows={false}
                                            mapTypeControl={false}
                                            markersData={[marker]}
                                            cameraControl={false}
                                            controlSize={22}
                                            clickableIcons={false}
                                            onClick={handleClickMap}
                                        />
                                    </div>
                                    <div className="flex flex-1 flex-col gap-2">
                                        <div className="grid w-full grid-cols-2 gap-2">
                                            <InputLabel>
                                                <InputLabel.Label htmlFor="lng">Longitud</InputLabel.Label>
                                                <InputLabel.Field
                                                    type="text"
                                                    name="lng"
                                                    value={report.lng}
                                                    icon={MapPin}
                                                    error={!!errors.lng}
                                                    readOnly={true}
                                                    onChange={handleChange}
                                                />
                                            </InputLabel>
                                            <InputLabel>
                                                <InputLabel.Label htmlFor="lat">Latitud</InputLabel.Label>
                                                <InputLabel.Field
                                                    type="text"
                                                    name="lat"
                                                    value={report.lat}
                                                    icon={MapPin}
                                                    error={!!errors.lat}
                                                    readOnly={true}
                                                    onChange={handleChange}
                                                />
                                            </InputLabel>
                                        </div>
                                        <div className="grid w-full grid-cols-3 gap-2">
                                            <InputLabel>
                                                <InputLabel.Label htmlFor="department">Departamento</InputLabel.Label>
                                                <InputLabel.Field
                                                    type="text"
                                                    name="department"
                                                    icon={Map}
                                                    error={!!errors.department}
                                                    value={report.department}
                                                    onChange={handleChange}
                                                />
                                            </InputLabel>
                                            <InputLabel>
                                                <InputLabel.Label htmlFor="province">Provincia</InputLabel.Label>
                                                <InputLabel.Field
                                                    type="text"
                                                    name="province"
                                                    icon={Map}
                                                    error={!!errors.province}
                                                    value={report.province}
                                                    onChange={handleChange}
                                                />
                                            </InputLabel>
                                            <InputLabel>
                                                <InputLabel.Label htmlFor="municipality">Municipio</InputLabel.Label>
                                                <InputLabel.Field
                                                    type="text"
                                                    name="municipality"
                                                    value={report.municipality}
                                                    error={!!errors.municipality}
                                                    onChange={handleChange}
                                                    icon={Map}
                                                />
                                            </InputLabel>
                                        </div>
                                        <div className="grid w-full grid-cols-3 gap-2">
                                            <InputLabel>
                                                <InputLabel.Label htmlFor="area">Área</InputLabel.Label>
                                                <ToggleButton defaultSelected={report.area.toUpperCase()} name="area" onChange={handleChange}>
                                                    <ToggleButton.Option text="URBANA" value="URBANA" />
                                                    <ToggleButton.Option text="RURAL" value="RURAL" />
                                                </ToggleButton>
                                            </InputLabel>
                                            <InputLabel className="col-span-2">
                                                <InputLabel.Label htmlFor="zone">Zona</InputLabel.Label>
                                                <InputLabel.Field
                                                    type="text"
                                                    name="zone"
                                                    icon={Map}
                                                    error={!!errors.zone}
                                                    value={report.zone}
                                                    onChange={handleChange}
                                                />
                                            </InputLabel>
                                        </div>
                                        <div className="grid w-full grid-cols-3 gap-2">
                                            <InputLabel>
                                                <InputLabel.Label htmlFor="district">Distrito</InputLabel.Label>
                                                <InputLabel.Field
                                                    type="text"
                                                    name="district"
                                                    error={!!errors.district}
                                                    value={report.district}
                                                    onChange={handleChange}
                                                />
                                            </InputLabel>
                                            <InputLabel className="col-span-2">
                                                <InputLabel.Label htmlFor="street">Calle/Avenida</InputLabel.Label>
                                                <InputLabel.Field
                                                    type="text"
                                                    name="street"
                                                    icon={Map}
                                                    error={!!errors.street}
                                                    value={report.street}
                                                    onChange={handleChange}
                                                />
                                            </InputLabel>
                                        </div>
                                        <InputLabel>
                                            <InputLabel.Label htmlFor="place">Lugar específico</InputLabel.Label>
                                            <InputLabel.Field
                                                type="text"
                                                name="place"
                                                value={report.place}
                                                error={!!errors.place}
                                                onChange={handleChange}
                                            />
                                        </InputLabel>
                                    </div>
                                </div>
                            </Section>
                            <Section title="Acción policial">
                                <div className="grid grid-cols-8 gap-2">
                                    <InputLabel className="col-span-3">
                                        <InputLabel.Label htmlFor="complainant_name">Denunciante</InputLabel.Label>
                                        <InputLabel.Field
                                            type="text"
                                            name="complainant_name"
                                            value={report.complainant_name}
                                            error={!!errors.complainant_name}
                                            onChange={handleChange}
                                        />
                                    </InputLabel>
                                    <InputLabel className="col-span-2">
                                        <InputLabel.Label htmlFor="report_type">Tipo de denuncia</InputLabel.Label>
                                        <Select onChange={handleChange} name="civil_status" error={!!errors.report_type} value={report.report_type}>
                                            <Select.Option value="QUERELLA">QUERELLA</Select.Option>
                                            <Select.Option value="ACCIÓN DIRECTA">ACCIÓN DIRECTA</Select.Option>
                                            <Select.Option value="DENUNCIA VERBAL O ESCRITA">DENUNCIA VERBAL O ESCRITA</Select.Option>
                                        </Select>
                                    </InputLabel>
                                    <InputLabel className="col-span-3">
                                        <InputLabel.Label htmlFor="unit">Unidad operativa</InputLabel.Label>
                                        <InputAutocomplete
                                            route="reports"
                                            error={!!errors.unit}
                                            name="unit"
                                            value={report.unit}
                                            onChange={handleChange}
                                        />
                                    </InputLabel>
                                </div>
                                <div className="grid grid-cols-8 gap-2">
                                    <InputLabel className="col-span-3">
                                        <InputLabel.Label htmlFor="investigator">Rango y nombre del investigador</InputLabel.Label>
                                        <InputLabel.Field
                                            type="text"
                                            error={!!errors.investigator}
                                            name="investigator"
                                            value={report.investigator}
                                            onChange={handleChange}
                                        />
                                    </InputLabel>
                                    <InputLabel className="col-span-2">
                                        <InputLabel.Label htmlFor="referral">Remisión al caso</InputLabel.Label>
                                        <InputAutocomplete
                                            route="reports"
                                            error={!!errors.referral}
                                            name="referral"
                                            value={report.referral}
                                            onChange={handleChange}
                                        />
                                    </InputLabel>
                                    <InputLabel className="col-span-3">
                                        <InputLabel.Label htmlFor="prosecutor">Fiscal asignado</InputLabel.Label>
                                        <InputLabel.Field
                                            type="text"
                                            error={!!errors.prosecutor}
                                            name="prosecutor"
                                            value={report.prosecutor}
                                            onChange={handleChange}
                                        />
                                    </InputLabel>
                                </div>
                            </Section>
                            <RelatedReportsForm reports={relatedReports} />
                            <SubjectsComplementForm />
                            <Section title="Imágenes relacionadas al caso">
                                <div className="border-primary-900 w-full rounded-sm border bg-white px-13 py-4">
                                    <ImagesInput />
                                </div>
                            </Section>
                            <Section title="Observaciones">
                                <TextArea
                                    name="observation"
                                    error={!!errors.observation}
                                    rows={6}
                                    value={report.observation}
                                    onChange={handleChange}
                                />
                            </Section>
                            <div className="flex w-full justify-end">
                                <Button
                                    onClick={onSubmit}
                                    className="border-primary-700 text-primary-700 border bg-white px-3"
                                    icon={File}
                                    disabled={processing}
                                >
                                    Editar denuncia
                                </Button>
                            </div>
                        </div>
                    </ReportContextProvider>
                </AppLayout.Content>
            </AppLayout>
        </>
    );
}
