import GoogleMap from '@/components/maps/google-map';
import ImportModal from '@/components/reports/create/import-modal';
import RelatedReportsForm from '@/components/reports/create/related-reports-form';
import SubjectsComplementForm from '@/components/reports/create/subjects-complement-form';
import Button from '@/components/ui/button';
import CanDo from '@/components/ui/can-do';
import { confirm } from '@/components/ui/confirmation';
import DateTimeInput from '@/components/ui/datetime_input';
import FileButton, { FileButtonRef } from '@/components/ui/file-button';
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
import { cn, extractValueFromEvent, formatDateTimeIO, showToast } from '@/lib/utils/common';
import { APP_DOCS_PATH, REPORT_TYPES } from '@/lib/utils/constants';
import { extractPlaceResult } from '@/lib/utils/map';
import { getComplementForm } from '@/lib/utils/typing-report';
import { AnyComplementForm } from '@/types/modules/reports/complements';
import { ReportForm } from '@/types/modules/reports/reports';
import { Link, useForm, usePage } from '@inertiajs/react';
import { MapMouseEvent } from '@vis.gl/react-google-maps';
import { ArrowLeft, File, FileSpreadsheet, Map, MapPin } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { fromLatLng, OutputFormat, setDefaults } from 'react-geocode';
import 'slick-carousel/slick/slick-theme.css';
import 'slick-carousel/slick/slick.css';
import * as XLSX from 'xlsx';

export default function Create({ unit }: { unit: string }) {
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

    const [markerPosition, setMarkerPosition] = useState<google.maps.LatLngLiteral | null>(null);
    const apiKey = usePage().props.maps_api_key as string;

    const {
        data: report,
        setData: setReport,
        post,
        processing,
    } = useForm({
        report_code: '',
        report_unit: unit,
        register_datetime: '',
        report_datetime: '',
        event_datetime: '',
        lng: '',
        lat: '',
        department: '',
        district: '',
        province: '',
        municipality: '',
        area: 'URBANA',
        zone: '',
        street: '',
        place: '',
        complainant_name: '',
        report_type: 'QUERELLA',
        unit: '',
        investigator: '',
        referral: '',
        prosecutor: '',
        observation: '',
        related_reports: [],
        images: [],
        complement: getComplementForm(unit),
    } as ReportForm<AnyComplementForm>);

    const onSubmit = useCallback(
        async (e: React.FormEvent<HTMLButtonElement>) => {
            e.preventDefault();
            const confirmed = await confirm({
                title: 'Registrar denuncia',
                message: '¿Está seguro de que desea registrar la denuncia y los datos de los implicados?',
                action: 'Registrar',
                type: 'warning',
            });
            if (!confirmed) return;
            post(route('reports.store'));
        },
        [report],
    );

    const { showLoader, hideLoader } = useLoader('Registrando...');

    useEffect(() => {
        if (processing) showLoader();
        else hideLoader();
        return () => hideLoader();
    }, [processing]);

    useEffect(() => {
        const currentDate = new Date();
        setReport((data) => ({
            ...data,
            register_datetime: formatDateTimeIO(currentDate),
        }));
    }, []);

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

    const [showImport, setShowImport] = useState(false);

    const handleCloseImport = useCallback(() => {
        setShowImport(false);
        importRef.current?.clear();
    }, []);

    const [file, setFile] = useState<{ bin: File; name: string; rows: number } | null>(null);
    const importRef = useRef<FileButtonRef>(null);

    const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                if (!e.target) return;
                const data = new Uint8Array(e.target.result as ArrayBuffer);
                const excel = XLSX.read(data, { type: 'array' });
                const sheet = excel.Sheets[excel.SheetNames[0]];
                const json = XLSX.utils.sheet_to_json(sheet, { range: 1 });
                setFile({ bin: file, name: file.name, rows: json.length });
                setShowImport(true);
            } catch (error) {
                showToast('Error al procesar el archivo', 'error');
            }
        };

        reader.readAsArrayBuffer(file);
    }, []);

    const handleDownloadTemplate = () => {
        window.location.href = `${APP_DOCS_PATH}/${unit}_report_import.xlsx`;
    };

    return (
        <>
            <AppLayout title="Registrar denuncia" page="reports">
                <AppLayout.Sidebar>
                    <div className="flex flex-col gap-3">
                        <div onClick={() => window.history.back()} className="text-primary-800 group flex cursor-pointer items-center gap-1 text-sm">
                            <Icon iconNode={ArrowLeft} className="h-4 w-4"></Icon>
                            <div className="group-hover:underline">Volver a la lista de reportes</div>
                        </div>
                        <div className="flex flex-col gap-1">
                            <div className="font-inria text-2xl leading-none">Registrar denuncia</div>
                            <div className="text-sm">Seleccionar tipo de denuncia</div>
                        </div>
                        {Object.entries(REPORT_TYPES).map(([key, report]) => (
                            <CanDo permission="reports.create" unit={key} key={key}>
                                <Link href={route('reports.create', { unit: key })}>
                                    <div className="group flex cursor-pointer items-center gap-3">
                                        <div className="border-primary-700 flex h-4.5 w-4.5 items-center justify-center rounded-full border">
                                            {unit === key && <div className="bg-primary-700 h-3 w-3 rounded-full" />}
                                        </div>
                                        <div className={cn(unit === key ? 'text-black' : 'text-gray-500 group-hover:text-black')}>{report.type}</div>
                                    </div>
                                </Link>
                            </CanDo>
                        ))}
                        <div className="border-primary-900 my-1 w-full border-t"></div>
                        <div className="flex flex-col gap-1">
                            <div className="font-inria text-2xl leading-none">Importar denuncias</div>
                            <div className="text-sm">Importar registros de denuncias</div>
                        </div>
                        <div className="flex flex-col gap-1">
                            <FileButton
                                ref={importRef}
                                onChange={handleFileChange}
                                className="border-primary-700 text-primary-700 w-full border bg-white px-2"
                                icon={FileSpreadsheet}
                            >
                                Importar desde Excel
                            </FileButton>
                            <div onClick={handleDownloadTemplate} className="text-primary-700 cursor-pointer text-xs hover:underline">
                                Descargar formato de planilla de Excel
                            </div>
                        </div>
                    </div>
                </AppLayout.Sidebar>
                <AppLayout.Content>
                    <ReportContextProvider report={report} setReport={setReport} post={post} processing={processing}>
                        <div className="border-primary-900 flex flex-col items-start justify-start gap-4 border p-6">
                            <div className="flex w-full items-center justify-between">
                                <div className="font-inria text-2xl">Denuncia: {REPORT_TYPES[unit].type}</div>
                                <InputLabel className="w-95" horizontal={true}>
                                    <InputLabel.Label htmlFor="report_code" className="font-inria text-xl">
                                        Cod. de la denuncia:
                                    </InputLabel.Label>
                                    <InputLabel.Field
                                        name="report_code"
                                        type="number"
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
                                                <ToggleButton defaultSelected={report.area} name="area" onChange={handleChange}>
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
                                        <InputLabel.Label htmlFor="complainant">Denunciante</InputLabel.Label>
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
                            <RelatedReportsForm reports={[]} />
                            <SubjectsComplementForm />
                            <Section title="Imágenes relacionadas al caso">
                                <div className="border-primary-900 w-full rounded-sm border bg-white px-13 py-4">
                                    <ImagesInput />
                                </div>
                            </Section>
                            <Section title="Observaciones">
                                <TextArea name="observation" rows={6} value={report.observation} onChange={handleChange} />
                            </Section>
                            <div className="flex w-full justify-end">
                                <Button
                                    onClick={onSubmit}
                                    className="border-primary-700 text-primary-700 border bg-white px-3"
                                    icon={File}
                                    disabled={processing}
                                >
                                    Registrar denuncia
                                </Button>
                            </div>
                        </div>
                    </ReportContextProvider>
                </AppLayout.Content>
                {showImport && <ImportModal show={showImport} onClose={handleCloseImport} file={file} setFile={setFile} unit={unit} />}
            </AppLayout>
        </>
    );
}
