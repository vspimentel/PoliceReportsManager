import Icon from '@/components/ui/icon';
import Select from '@/components/ui/select';
import { useReportContext } from '@/lib/hooks/use-report-context';
import { getPersonByCI } from '@/lib/utils/api';
import { cn, extractValueFromEvent } from '@/lib/utils/common';
import { DB_IMAGE_PATH } from '@/lib/utils/constants';
import type { PersonForm } from '@/types/modules/people/people';
import { AnyPivot } from '@/types/modules/people/pivots';
import { usePage } from '@inertiajs/react';
import { useQuery } from '@tanstack/react-query';
import { IdCard, User2, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { MoonLoader } from 'react-spinners';
import FileButton from '../../ui/file-button';
import InputAutocomplete from '../../ui/input-autocomplete';
import InputLabel from '../../ui/input-label';
import ToggleButton from '../../ui/toggle-button';
import PivotForm from './pivots/pivot-form';

const PersonForm = ({
    children,
    index,
    id,
    person,
}: {
    children?: React.ReactNode;
    index: number | string;
    id: number | string;
    person: PersonForm<AnyPivot>;
}) => {
    const [photoPreview, setPhotoPreview] = useState<string | null>(
        person.photo?.type == 'existing' ? `${DB_IMAGE_PATH}/${person.photo.filename}` : null,
    );
    const [query, setQuery] = useState('');

    const errors = usePage().props.errors as Record<string, string>;

    const { setReport } = useReportContext();

    const { data: result, isLoading } = useQuery<PersonForm<AnyPivot>>({
        queryKey: ['search_person', query],
        queryFn: async () => getPersonByCI(query),
        enabled: !!query,
    });

    useEffect(() => {
        if (result) {
            setReport((data) => ({
                ...data,
                complement: {
                    ...data.complement,
                    people: data.complement.people.map((person: PersonForm<AnyPivot>) =>
                        person.id === id ? { ...result, pivot: person.pivot } : person,
                    ) as any,
                },
            }));
            if (result.photo) setPhotoPreview(`${DB_IMAGE_PATH}/${result.photo}`);
            else setPhotoPreview(null);
        }
    }, [result]);

    const handleRemovePerson = useCallback(() => {
        setReport((data) => ({
            ...data,
            complement: {
                ...data.complement,
                people: data.complement.people.filter((person: PersonForm<AnyPivot>) => person.id !== id) as any,
            },
        }));
    }, [id]);

    const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement> | React.ChangeEvent<HTMLSelectElement>, id: number | string) => {
        const name = e.target.name;
        const value = extractValueFromEvent(e);
        setReport((data) => ({
            ...data,
            complement: {
                ...data.complement,
                people: data.complement.people.map((person: PersonForm<AnyPivot>) =>
                    person.id === id ? { ...person, [name]: value } : person,
                ) as any,
            },
        }));
    }, []);

    const handlePhotoChange = useCallback((e: React.ChangeEvent<HTMLInputElement>, id: number | string) => {
        const file = e.target.files?.[0];
        if (!file) {
            setPhotoPreview(null);
            return;
        }
        setPhotoPreview(URL.createObjectURL(file));
        setReport((data) => ({
            ...data,
            complement: {
                ...data.complement,
                people: data.complement.people.map((person: PersonForm<AnyPivot>) =>
                    person.id === id
                        ? {
                              ...person,
                              photo: {
                                  type: 'new',
                                  file: file,
                              },
                          }
                        : person,
                ) as any,
            },
        }));
    }, []);

    const onDrop = useCallback((acceptedFiles: File[]) => {
        const dataTransfer = new DataTransfer();
        acceptedFiles.forEach((file) => dataTransfer.items.add(file));
        const files = dataTransfer.files;
        const event = {
            target: { name: 'photo', files: files, type: 'file' },
        } as React.ChangeEvent<HTMLInputElement>;
        handlePhotoChange(event, index);
    }, []);

    const onRemoveImage = useCallback(
        (id: number | string) => {
            setPhotoPreview(null);
            setReport((data) => ({
                ...data,
                complement: {
                    ...data.complement,
                    people: data.complement.people.map((person: any) => (person.id === id ? { ...person, photo: null } : person)),
                },
            }));
        },
        [index],
    );

    const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, noClick: true });

    return (
        <div className="border-primary-900 relative rounded-sm border bg-white p-5 shadow-sm">
            <div
                className="bg-primary-600 hover:bg-primary-500 absolute top-0 right-0 cursor-pointer rounded-tr-xs border-b border-l border-black p-1 text-white transition-all duration-200"
                onClick={handleRemovePerson}
            >
                <Icon iconNode={X} className="h-4 w-4" />
            </div>
            <div className="flex items-stretch gap-3">
                <div className="flex flex-col gap-2">
                    <div
                        className="border-primary-900 relative flex aspect-square h-33.5 items-center justify-center rounded-xs border bg-gray-300"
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
                                        onRemoveImage(index);
                                    }}
                                >
                                    <Icon
                                        iconNode={X}
                                        className="h-5 w-5 cursor-pointer rounded-full bg-white p-0.5 text-red-500 transition-all duration-200 hover:bg-red-500 hover:text-white"
                                    />
                                </div>
                            </>
                        ) : (
                            <Icon iconNode={User2} className="h-20 w-20 text-gray-600" strokeWidth={1.5} />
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
                                        handleChange(e, id);
                                    }}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            e.currentTarget.blur();
                                            setQuery(e.currentTarget.value);
                                        }
                                    }}
                                    onBlur={(e) => {
                                        setQuery(e.currentTarget.value);
                                    }}
                                    value={person.ci}
                                />
                                <div className="absolute top-1.5 right-2">
                                    {isLoading ? (
                                        <MoonLoader size={12} />
                                    ) : (
                                        <Icon iconNode={IdCard} className={cn(errors[`ci_${index}`] && 'text-red-500')} />
                                    )}
                                </div>
                            </div>
                        </InputLabel>
                        <InputLabel>
                            <InputLabel.Label htmlFor="name">Nombres y apellidos</InputLabel.Label>
                            <InputLabel.Field
                                type="text"
                                name="name"
                                error={!!errors[`name_${index}`]}
                                onChange={(e) => {
                                    handleChange(e, id);
                                }}
                                value={person.name}
                            />
                        </InputLabel>
                        <InputLabel>
                            <InputLabel.Label htmlFor="sex">Sexo</InputLabel.Label>
                            <ToggleButton
                                defaultSelected={person.sex?.toUpperCase()}
                                name="sex"
                                onChange={(e) => {
                                    handleChange(e, id);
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
                                    handleChange(e, id);
                                }}
                                value={person.birthday}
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
                                    handleChange(e, id);
                                }}
                                value={person.nationality}
                            />
                        </InputLabel>
                        <InputLabel>
                            <InputLabel.Label htmlFor="civil_status">Estado civil</InputLabel.Label>
                            <Select
                                onChange={(e) => {
                                    handleChange(e, id);
                                }}
                                error={!!errors[`civil_status_${index}`]}
                                name="civil_status"
                                value={person.civil_status}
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
                                    handleChange(e, id);
                                }}
                                error={!!errors[`education_${index}`]}
                                value={person.education}
                            />
                        </InputLabel>
                        <InputLabel>
                            <InputLabel.Label htmlFor="occupation">Ocupación</InputLabel.Label>
                            <InputAutocomplete
                                route="people"
                                name="occupation"
                                onChange={(e) => {
                                    handleChange(e, id);
                                }}
                                error={!!errors[`occupation_${index}`]}
                                value={person.occupation}
                            />
                        </InputLabel>
                    </div>
                    <PivotForm index={index} id={id} person={person} />
                </div>
            </div>
            <div className="mt-3 flex w-full flex-col gap-3">{children}</div>
        </div>
    );
};

export default PersonForm;
