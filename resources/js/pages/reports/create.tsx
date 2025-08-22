import GoogleMap from '@/components/maps/google-map';
import RelatedReportsForm from '@/components/reports/create/related-reports-form';
import SubjectsComplementForm from '@/components/reports/create/subjects-complement-form';
import Button from '@/components/ui/button';
import DateTimeInput from '@/components/ui/datetime_input';
import FileButton, { FileButtonRef } from '@/components/ui/file-button';
import { Icon } from '@/components/ui/icon';
import ImagesInput from '@/components/ui/images-input';
import { Input } from '@/components/ui/input';
import InputAutocomplete from '@/components/ui/input-autocomplete';
import InputLabel from '@/components/ui/input-label';
import Modal from '@/components/ui/modal';
import Section from '@/components/ui/section';
import Select from '@/components/ui/select';
import TextArea from '@/components/ui/textarea';
import ToggleButton from '@/components/ui/toggle-button';
import AppLayout from '@/layouts/app-layout';
import { reportTypes } from '@/lib/constants';
import { importExcel } from '@/lib/utils/api';
import { cn, extractValueFromEvent, formatDateTimeIO, showToast } from '@/lib/utils/common';
import { extractPlaceResult } from '@/lib/utils/map';
import { getComplementForm } from '@/lib/utils/typing-report';
import { AnyComplementForm } from '@/types/modules/reports/complements';
import { ReportForm } from '@/types/modules/reports/reports';
import { Link, useForm, usePage } from '@inertiajs/react';
import { useMutation } from '@tanstack/react-query';
import { MapMouseEvent } from '@vis.gl/react-google-maps';
import { ArrowLeft, Check, CircleAlert, File, FileSpreadsheet, Import, Map, MapPin } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { fromLatLng, OutputFormat, setDefaults } from 'react-geocode';
import { ToastContainer } from 'react-toastify';
import 'slick-carousel/slick/slick-theme.css';
import 'slick-carousel/slick/slick.css';
import * as XLSX from 'xlsx';


export default function Create({ type, errors, success }: { type: string, errors: Record<string, string>, success: string | null }) {
    useEffect(() => {
        const keys = Object.keys(errors);
        if (keys.length > 0) {
            const key = keys[0];
            const length = keys.length;
            showToast(`${errors[key]}${length > 1 ? ` (Y otros ${length - 1} errores)` : ''}`, 'error');
            console.error(errors[key]);
        }
    }, [errors]);

    useEffect(() => {
        if (success) {
            showToast(success, 'success');
        }
    }, [success]);

    const [markerPosition, setMarkerPosition] = useState<google.maps.LatLngLiteral | null>(null);
    const apiKey = usePage().props.maps_api_key as string;
    const token = usePage().props.csrf as string;

    const { data: report, setData, post } = useForm({
        report_code: '',
        report_class: type,
        register_datetime: '',
        report_datetime: '',
        event_datetime: '',
        lng: '',
        lat: '',
        department: '',
        district: '',
        province: '',
        municipality: '',
        area: 'URBANO',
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
        complement: getComplementForm(type),
    } as ReportForm<AnyComplementForm>);

    useEffect(() => {
        const currentDate = new Date();
        setData((data) => ({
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
            setData((data) => ({
                ...data,
                lng: lng.toString(),
                lat: lat.toString(),
                ...placeData,
            }));
        }
    }, []);

    const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement> | React.ChangeEvent<HTMLTextAreaElement> | React.ChangeEvent<HTMLSelectElement>) => {
        const name = e.target.name;
        const value = extractValueFromEvent(e);
        setData((data) => ({
            ...data,
            [name]: value,
        }));
    }, []);

    const onSubmit = useCallback((e: React.FormEvent<HTMLButtonElement>) => {
        e.preventDefault();
        post(route('reports.store'));
    }, [report]);

    const [file, setFile] = useState<File | null>(null);
    const [filename, setFilename] = useState<string | null>(null);
    const [rows, setRows] = useState<number>(0);
    const [showImport, setShowImport] = useState(false);

    const handleFileChange = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            const file = e.target.files?.[0];
            if (!file) return;

            setFile(file);
            setFilename(file.name);
            const reader = new FileReader();

            reader.onload = (e) => {
                try {
                    if (!e.target) return;
                    const data = new Uint8Array(e.target.result as ArrayBuffer);
                    const excel = XLSX.read(data, { type: 'array' })
                    const sheet = excel.Sheets[excel.SheetNames[0]];
                    const json = XLSX.utils.sheet_to_json(sheet, { range: 1 });
                    setRows(json.length);
                    setShowImport(true);
                } catch (error) {
                    showToast('Error al procesar el archivo', 'error');
                }
            }

            reader.readAsArrayBuffer(file);
        },
        [],
    );

    const [imported, setImported] = useState<number>(-1);
    const [importErrors, setImportErrors] = useState<{ message: string, row: number }[]>([]);

    const onSubmitFile = useMutation({
        mutationFn: async (data: FormData) => importExcel(data),
        onSuccess: (data) => {
            if (!data.success) showToast(data.message, 'error');
            setImportErrors(data.errors);
            const imported = rows - data.errors.length;
            setImported(imported);
            showToast(data.message, 'success');
        }
    })

    const handleImportFile = useCallback(() => {
        if (!file) return;

        const data = new FormData();
        data.append('file', file);
        data.append('type', type);
        data.append('_token', token);

        onSubmitFile.mutate(data);
    }, [file]);

    const importRef = useRef<FileButtonRef>(null);
    const [showErrors, setShowErrors] = useState<number>(100);

    const handleCloseImport = () => {
        setFile(null);
        setFilename(null);
        setShowImport(false);
        setImportErrors([]);
        setImported(-1);
        setShowErrors(100);
        importRef.current?.clear();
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
                        {Object.entries(reportTypes).map(([key, value]) => (
                            <Link href={route('reports.create', { type: key })} key={key}>
                                <div className='flex gap-3 items-center group cursor-pointer'>
                                    <div className='border border-primary-700 rounded-full w-4.5 h-4.5 flex justify-center items-center'>
                                        {type === key && <div className='rounded-full w-3 h-3 bg-primary-700' />}
                                    </div>
                                    <div className={cn(type === key ? 'text-black' : 'text-gray-500 group-hover:text-black')}>{value.name}</div>
                                </div>
                            </Link>
                        ))}
                        <div className="w-full border-t border-primary-900 my-1"></div>
                        <div className="flex flex-col gap-1">
                            <div className="font-inria text-2xl leading-none">Importar denuncias</div>
                            <div className="text-sm">Importar registros de denuncias</div>
                        </div>
                        <FileButton ref={importRef} onChange={handleFileChange} className="border-primary-700 text-primary-700 border bg-white px-2 w-full" icon={FileSpreadsheet}>
                            Importar desde Excel
                        </FileButton>
                    </div>
                </AppLayout.Sidebar>
                <AppLayout.Content>
                    <div className="border-primary-900 flex flex-col items-start justify-start gap-4 border p-6">
                        <div className="flex w-full items-center justify-between">
                            <div className="font-inria text-2xl">Denuncia: {reportTypes[type].name}</div>
                            <div className="flex gap-4">
                                <div className="font-inria text-xl whitespace-nowrap">N° del caso:</div>
                                <Input className="w-45" name='report_code' error={!!errors.report_code} defaultValue={report.report_code} onChange={handleChange} />
                            </div>
                        </div>
                        <Section title="Datos temporales">
                            <div className="grid w-full grid-cols-3 gap-2">
                                <InputLabel>
                                    <InputLabel.Label htmlFor="register_datetime">Fecha de registro</InputLabel.Label>
                                    <DateTimeInput name="register_datetime" error={!!errors.register_datetime} defaultValue={report.register_datetime} onChange={handleChange} />
                                </InputLabel>
                                <InputLabel>
                                    <InputLabel.Label htmlFor="report_datetime">Fecha y hora de la denuncia</InputLabel.Label>
                                    <DateTimeInput name="report_datetime" error={!!errors.report_datetime} defaultValue={report.report_datetime} onChange={handleChange} />
                                </InputLabel>
                                <InputLabel>
                                    <InputLabel.Label htmlFor="event_datetime">Fecha y hora del hecho</InputLabel.Label>
                                    <DateTimeInput name="event_datetime" error={!!errors.event_datetime} defaultValue={report.event_datetime} onChange={handleChange} />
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
                                            <InputLabel.Field type="text" name="lng" value={report.lng} icon={MapPin} error={!!errors.lng} readOnly={true} onChange={handleChange} />
                                        </InputLabel>
                                        <InputLabel>
                                            <InputLabel.Label htmlFor="lat">Latitud</InputLabel.Label>
                                            <InputLabel.Field type="text" name="lat" value={report.lat} icon={MapPin} error={!!errors.lat} readOnly={true} onChange={handleChange} />
                                        </InputLabel>
                                    </div>
                                    <div className="grid w-full grid-cols-3 gap-2">
                                        <InputLabel>
                                            <InputLabel.Label htmlFor="department">Departamento</InputLabel.Label>
                                            <InputLabel.Field type="text" name="department" icon={Map} error={!!errors.department} value={report.department} onChange={handleChange} />
                                        </InputLabel>
                                        <InputLabel>
                                            <InputLabel.Label htmlFor="province">Provincia</InputLabel.Label>
                                            <InputLabel.Field type="text" name="province" icon={Map} error={!!errors.province} value={report.province} onChange={handleChange} />
                                        </InputLabel>
                                        <InputLabel>
                                            <InputLabel.Label htmlFor="municipality">Municipio</InputLabel.Label>
                                            <InputLabel.Field type="text" name="municipality" value={report.municipality} error={!!errors.municipality} onChange={handleChange} icon={Map}
                                            />
                                        </InputLabel>
                                    </div>
                                    <div className="grid w-full grid-cols-3 gap-2">
                                        <InputLabel>
                                            <InputLabel.Label htmlFor="area">Área</InputLabel.Label>
                                            <ToggleButton defaultSelected={report.area} name="area" onChange={handleChange}>
                                                <ToggleButton.Option text="URBANO" value="URBANO" />
                                                <ToggleButton.Option text="RURAL" value="RURAL" />
                                            </ToggleButton>
                                        </InputLabel>
                                        <InputLabel className="col-span-2">
                                            <InputLabel.Label htmlFor="zone">Zona</InputLabel.Label>
                                            <InputLabel.Field type="text" name="zone" icon={Map} error={!!errors.zone} value={report.zone} onChange={handleChange} />
                                        </InputLabel>
                                    </div>
                                    <div className="grid w-full grid-cols-3 gap-2">
                                        <InputLabel>
                                            <InputLabel.Label htmlFor="district">Distrito</InputLabel.Label>
                                            <InputLabel.Field type="text" name="district" error={!!errors.district} defaultValue={report.district} onChange={handleChange} />
                                        </InputLabel>
                                        <InputLabel className="col-span-2">
                                            <InputLabel.Label htmlFor="street">Calle/Avenida</InputLabel.Label>
                                            <InputLabel.Field type="text" name="street" icon={Map} error={!!errors.street} value={report.street} onChange={handleChange} />
                                        </InputLabel>
                                    </div>
                                    <InputLabel>
                                        <InputLabel.Label htmlFor="place">Lugar específico</InputLabel.Label>
                                        <InputLabel.Field type="text" name="place" defaultValue={report.place} error={!!errors.place} onChange={handleChange} />
                                    </InputLabel>
                                </div>
                            </div>
                        </Section>
                        <Section title="Acción policial">
                            <div className="grid grid-cols-8 gap-2">
                                <InputLabel className="col-span-3">
                                    <InputLabel.Label htmlFor="complainant">Denunciante</InputLabel.Label>
                                    <InputLabel.Field type="text" name="complainant_name" defaultValue={report.complainant_name} error={!!errors.complainant_name} onChange={handleChange} />
                                </InputLabel>
                                <InputLabel className="col-span-2">
                                    <InputLabel.Label htmlFor="report_type">Tipo de denuncia</InputLabel.Label>
                                    <Select
                                        onChange={handleChange}
                                        name="civil_status"
                                        error={!!errors.report_type}
                                        defaultValue={report.report_type}
                                    >
                                        <Select.Option value="QUERELLA">QUERELLA</Select.Option>
                                        <Select.Option value="ACCIÓN DIRECTA">ACCIÓN DIRECTA</Select.Option>
                                        <Select.Option value="DENUNCIA VERBAL O ESCRITA">DENUNCIA VERBAL O ESCRITA</Select.Option>
                                    </Select>
                                </InputLabel>
                                <InputLabel className="col-span-3">
                                    <InputLabel.Label htmlFor="unit">Unidad operativa</InputLabel.Label>
                                    <InputAutocomplete route="reports" error={!!errors.unit} name="unit" defaultValue={report.unit} onChange={handleChange} />
                                </InputLabel>
                            </div>
                            <div className="grid grid-cols-8 gap-2">
                                <InputLabel className="col-span-3">
                                    <InputLabel.Label htmlFor="investigator">Rango y nombre del investigador</InputLabel.Label>
                                    <InputLabel.Field type="text" error={!!errors.investigator} name="investigator" defaultValue={report.investigator} onChange={handleChange} />
                                </InputLabel>
                                <InputLabel className="col-span-2">
                                    <InputLabel.Label htmlFor="referral">Remisión al caso</InputLabel.Label>
                                    <InputAutocomplete route="reports" error={!!errors.referral} name="referral" defaultValue={report.referral} onChange={handleChange} />
                                </InputLabel>
                                <InputLabel className="col-span-3">
                                    <InputLabel.Label htmlFor="prosecutor">Fiscal asignado</InputLabel.Label>
                                    <InputLabel.Field type="text" error={!!errors.prosecutor} name="prosecutor" defaultValue={report.prosecutor} onChange={handleChange} />
                                </InputLabel>
                            </div>
                        </Section>
                        <RelatedReportsForm setData={setData as React.Dispatch<React.SetStateAction<ReportForm<AnyComplementForm>>>} />
                        <SubjectsComplementForm
                            complement={report.complement}
                            setData={setData as React.Dispatch<React.SetStateAction<ReportForm<AnyComplementForm>>>}
                            reportClass={type}
                        />
                        <Section title="Imágenes relacionadas al caso">
                            <div className="border-primary-900 w-full rounded-sm border bg-white px-13 py-4">
                                <ImagesInput report={report} setData={setData as React.Dispatch<React.SetStateAction<ReportForm<AnyComplementForm>>>} />
                            </div>
                        </Section>
                        <Section title="Observaciones">
                            <TextArea
                                name="observation"
                                rows={6}
                                defaultValue={report.observation}
                                onChange={(e) => {
                                    handleChange(e);
                                }}
                            />
                        </Section>
                        <div className='w-full flex justify-end'>
                            <Button onClick={onSubmit} className="border-primary-700 text-primary-700 border bg-white px-3" icon={File}>Crear denuncia</Button>
                        </div>
                    </div>
                    <ToastContainer />
                </AppLayout.Content>
                <Modal show={showImport} onClose={handleCloseImport} maxWidth='xl' closeOnClickOutside={false}>
                    <div className='bg-primary-500 w-full p-7 flex gap-3 flex-col'>
                        <div className='font-inria text-xl'>Importar denuncias ({reportTypes[type].name})</div>
                        <div className='flex gap-2 flex-col'>
                            <div className='text-sm'>Archivo subido</div>
                            <div className='w-full p-5 border-primary-900 border flex gap-3'>
                                <Icon iconNode={FileSpreadsheet} className='w-15 h-15'></Icon>
                                <div className='flex-1 flex flex-col justify-between'>
                                    <div className='flex justify-between text-sm'>
                                        <div>{filename}</div>
                                        <div className='font-bold text-primary-700'>Completo</div>
                                    </div>
                                    <div className='w-full h-1 bg-primary-700'></div>
                                    <div className='text-sm'>Se encontraron <span className='font-bold'>{rows} denuncias</span></div>
                                </div>
                            </div>
                        </div>
                        <Button disabled={onSubmitFile.isPending || imported >= 0} onClick={handleImportFile} className="border-primary-700 text-primary-700 border bg-white px-3" icon={Import}>
                            Confirmar importación
                        </Button>
                        <div className='w-full border-b-primary-900 border bg-white h-50 overflow-y-scroll flex flex-col gap-2 p-3'>
                            {imported >= 0 && (
                                <>
                                    {
                                        imported > 0 && (
                                            <div className='flex gap-1 items-center'>
                                                <Icon iconNode={Check}></Icon>
                                                <div className='text-sm'>Se importó {imported} {imported > 1 ? 'denuncias' : 'denuncia'}</div>
                                            </div>
                                        )
                                    }

                                    {
                                        importErrors.length > 0 && <div className='text-sm font-bold text-red-500'>{importErrors.length} denuncias no se pudieron importar:</div>
                                    }
                                    <div className='flex flex-col gap-1'>
                                        {importErrors.slice(0, showErrors).map((error, index) => (
                                            <div key={index} className='flex gap-1 items-center'>
                                                <Icon iconNode={CircleAlert} className='text-red-500'></Icon>
                                                <div className='text-sm text-red-500'>Fila {error.row}: {error.message}</div>
                                            </div>
                                        ))}
                                        {importErrors.length > showErrors && (
                                            <Button
                                                onClick={() => setShowErrors(prev => prev + 100)}
                                                className="text-sm border border-primary-700 text-primary-700 py-0.5 bg-white mt-1.5"
                                            >
                                                Mostrar más errores ({importErrors.length - showErrors} restantes)
                                            </Button>
                                        )}
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </Modal>
            </AppLayout>
        </>
    );
}


