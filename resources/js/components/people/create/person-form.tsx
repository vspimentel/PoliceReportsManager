import { Icon } from '@/components/ui/icon';
import Select from '@/components/ui/select';
import { DB_IMAGE_PATH } from '@/lib/constants';
import { getPersonByCI } from '@/lib/utils/api';
import { cn, extractValueFromEvent } from '@/lib/utils/common';
import { AnyPivot, PersonDataForm } from '@/types/modules/people/people';
import { AnyComplementForm } from '@/types/modules/reports/complements';
import { ReportForm } from '@/types/modules/reports/reports';
import { useQuery } from '@tanstack/react-query';
import { IdCard, User2Icon, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { MoonLoader } from 'react-spinners';
import FileButton from '../../ui/file-button';
import InputAutocomplete from '../../ui/input-autocomplete';
import InputLabel from '../../ui/input-label';
import ToggleButton from '../../ui/toggle-button';
import PivotForm from './pivots/pivot-form';
import { usePage } from '@inertiajs/react';

export default function PersonForm({
    children,
    setData,
    reportClass,
    index,
    person,
}: {
    children?: React.ReactNode;
    setData: React.Dispatch<React.SetStateAction<ReportForm<AnyComplementForm>>>;
    reportClass: string;
    index: number | string;
    person: PersonDataForm<AnyPivot>;
}) {
    const [photoPreview, setPhotoPreview] = useState<string | null>(person.photo ? `${DB_IMAGE_PATH}/${person.photo.filename}` : null);
    const [query, setQuery] = useState('');

    const errors = usePage().props.errors as Record<string, string>;

    const { data: result, isLoading } = useQuery({
        queryKey: ['search_person', query],
        queryFn: async () => getPersonByCI(query),
        enabled: !!query,
    });

    useEffect(() => {
        if (result && result.person) {
            setData((data: ReportForm<AnyComplementForm>) => ({
                ...data,
                complement: {
                    ...data.complement,
                    people: data.complement.people.map((person: any) =>
                        person.id === index ? { pivot: person.pivot, ...result.person } : person,
                    ),
                },
            }));
            if (result.photo) {
                setPhotoPreview(`${DB_IMAGE_PATH}/${result.photo}`);
            } else {
                setPhotoPreview(null);
            }
        }
    }, [result]);

    const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement> | React.ChangeEvent<HTMLSelectElement>, index: number | string) => {
        const name = e.target.name;
        const value = extractValueFromEvent(e);
        setData((data: ReportForm<AnyComplementForm>) => ({
            ...data,
            complement: {
                ...data.complement,
                people: data.complement.people.map((person: any) => (person.id === index ? { ...person, [name]: value } : person)),
            },
        }));
    }, []);

    const handlePhotoChange = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>, index: number | string) => {
            const file = e.target.files?.[0];
            if (file) {
                setPhotoPreview(URL.createObjectURL(file));
                setData((data: ReportForm<AnyComplementForm>) => ({
                    ...data,
                    complement: {
                        ...data.complement,
                        people: data.complement.people.map((person: any) => (person.id === index ? {
                            ...person,
                            photo: {
                                type: "new" as const,
                                file: file,
                            }
                        } : person)),
                    },
                }));
            } else {
                setPhotoPreview(null);
            }
        },
        [handleChange],
    );

    const onDrop = useCallback((acceptedFiles: File[]) => {
        const dataTransfer = new DataTransfer();
        acceptedFiles.forEach((file) => dataTransfer.items.add(file));
        const files = dataTransfer.files;

        const event = {
            target: { name: 'photo', files: files, type: 'file' },
        } as React.ChangeEvent<HTMLInputElement>;

        handlePhotoChange(event, index);
    }, []);

    const handleRemovePerson = useCallback(() => {
        setData((data: ReportForm<AnyComplementForm>) => ({
            ...data,
            complement: {
                ...data.complement,
                people: data.complement.people.filter((person: any) => person.id !== index) as PersonDataForm<any>[],
            },
        }));
    }, [index]);

    const onRemoveImage = useCallback((index: number | string) => {
        setPhotoPreview(null);
        setData((data: ReportForm<AnyComplementForm>) => ({
            ...data,
            complement: {
                ...data.complement,
                people: data.complement.people.map((person: any) =>
                    person.id === index ? { ...person, photo: null } : person,
                ),
            },
        }));
    }, [index]);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop });

    return (
        <div className="border-primary-900 relative rounded-sm border bg-white p-5 shadow-sm">
            <div
                className="bg-primary-600 hover:bg-primary-500 transition-all duration-200 absolute top-0 right-0 cursor-pointer rounded-tr-xs p-1 text-white border-b border-l border-black"
                onClick={handleRemovePerson}
            >
                <Icon iconNode={X} className="h-4 w-4" />
            </div>
            <div className="flex items-stretch gap-3">
                <div className="flex flex-col gap-2">
                    <div
                        className="border-primary-900 flex aspect-square h-33.5 items-center justify-center rounded-xs border bg-gray-300 relative"
                        {...getRootProps()}
                    >
                        <input {...getInputProps()} />
                        {isDragActive ? (
                            <div className="flex h-full w-full items-center justify-center bg-gray-300 text-gray-600">Soltar imagen</div>
                        ) : photoPreview ? (
                            <>
                                <img src={photoPreview} className="h-full w-full object-cover" />
                                <div
                                    className="absolute top-1 right-1"
                                    onClick={(e) => {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        onRemoveImage(index)
                                    }}
                                >
                                    <Icon iconNode={X} className="h-5 w-5 text-red-500 cursor-pointer p-0.5 bg-white rounded-full transition-all duration-200 hover:bg-red-500 hover:text-white" />
                                </div>
                            </>
                        ) : (
                            <Icon iconNode={User2Icon} className="h-20 w-20 text-gray-600" strokeWidth={1.5} />
                        )}
                    </div>
                    <FileButton
                        name="photo"
                        className="border-primary-700 text-primary-700 w-full border bg-white px-2"
                        onChange={(e) => {
                            handlePhotoChange(e, index);
                        }}
                        accept="image/*"
                    >
                        Agregar foto
                    </FileButton>
                </div>
                <div className="flex flex-1 flex-col gap-2">
                    <div className="grid w-full grid-cols-4 gap-2">
                        <InputLabel>
                            <InputLabel.Label htmlFor="ci">CI/Pasaporte</InputLabel.Label>
                            <div className="relative">
                                <InputLabel.Field
                                    type="text"
                                    name="ci"
                                    error={!!errors[`ci_${index}`]}
                                    onChange={(e) => {
                                        handleChange(e, index);
                                    }}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            e.currentTarget.blur();
                                            setQuery(e.currentTarget.value);
                                        }
                                    }}
                                    defaultValue={person.ci}
                                />
                                <div className="absolute top-1.5 right-2">{isLoading ? <MoonLoader size={12} /> : <Icon iconNode={IdCard} className={cn(errors[`ci_${index}`] && 'text-red-500')} />}</div>
                            </div>
                        </InputLabel>
                        <InputLabel>
                            <InputLabel.Label htmlFor="name">Nombres y apellidos</InputLabel.Label>
                            <InputLabel.Field
                                type="text"
                                name="name"
                                error={!!errors[`name_${index}`]}
                                onChange={(e) => {
                                    handleChange(e, index);
                                }}
                                defaultValue={person.name}
                            />
                        </InputLabel>
                        <InputLabel>
                            <InputLabel.Label htmlFor="sex">Sexo</InputLabel.Label>
                            <ToggleButton
                                defaultSelected={person.sex?.toUpperCase()}
                                name="sex"
                                onChange={(e) => {
                                    handleChange(e, index);
                                }}
                            >
                                <ToggleButton.Option text="HOMBRE" value="HOMBRE" />
                                <ToggleButton.Option text="MUJER" value="MUJER" />
                            </ToggleButton>
                        </InputLabel>
                        <InputLabel>
                            <InputLabel.Label htmlFor="birthday">Fecha de nacimiento</InputLabel.Label>
                            <InputLabel.Field
                                type="date"
                                name="birthday"
                                error={!!errors[`birthday_${index}`]}
                                onChange={(e) => {
                                    handleChange(e, index);
                                }}
                                defaultValue={person.birthday}
                            />
                        </InputLabel>
                    </div>
                    <div className="grid w-full grid-cols-4 gap-2">
                        <InputLabel>
                            <InputLabel.Label htmlFor="nationality">Nacionalidad</InputLabel.Label>
                            <InputAutocomplete
                                route="people"
                                name="nationality"
                                error={!!errors[`nationality_${index}`]}
                                onChange={(e) => {
                                    handleChange(e, index);
                                }}
                                defaultValue={person.nationality}
                            />
                        </InputLabel>
                        <InputLabel>
                            <InputLabel.Label htmlFor="civil_status">Estado civil</InputLabel.Label>
                            <Select
                                onChange={(e) => {
                                    handleChange(e, index);
                                }}
                                error={!!errors[`civil_status_${index}`]}
                                name="civil_status"
                                defaultValue={person.civil_status}
                            >
                                <Select.Option value="SOLTERO">SOLTERO</Select.Option>
                                <Select.Option value="CASADO">CASADO</Select.Option>
                                <Select.Option value="VIUDO">VIUDO</Select.Option>
                                <Select.Option value="DIVORCIADO">DIVORCIADO</Select.Option>
                            </Select>
                        </InputLabel>
                        <InputLabel>
                            <InputLabel.Label htmlFor="education">Nivel de instrucción</InputLabel.Label>
                            <InputAutocomplete
                                route="people"
                                name="education"
                                onChange={(e) => {
                                    handleChange(e, index);
                                }}
                                error={!!errors[`education_${index}`]}
                                defaultValue={person.education}
                            />
                        </InputLabel>
                        <InputLabel>
                            <InputLabel.Label htmlFor="occupation">Ocupación</InputLabel.Label>
                            <InputAutocomplete
                                route="people"
                                name="occupation"
                                onChange={(e) => {
                                    handleChange(e, index);
                                }}
                                error={!!errors[`occupation_${index}`]}
                                defaultValue={person.occupation}
                            />
                        </InputLabel>
                    </div>
                    <PivotForm setData={setData} reportClass={reportClass} index={index} person={person} />
                </div>
            </div>
            <div className="mt-3 flex w-full flex-col gap-3">{children}</div>
        </div>
    );
}
