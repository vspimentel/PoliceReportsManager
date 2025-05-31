import { useCallback, useEffect, useState } from "react";
import FileButton from "../../ui/file-button";
import InputAutocomplete from "../../ui/input-autocomplete";
import InputLabel from "../../ui/input-label";
import ToggleButton from "../../ui/toggle-button";
import PivotForm from "./pivots/pivot-form";
import { ReportForm } from "@/types/modules/reports/reports";
import { AnyComplementForm } from "@/types/modules/reports/complements";
import { AnyPivot, PersonDataForm } from "@/types/modules/people/people";
import { extractValueFromEvent } from "@/lib/utils/common";
import { IdCard } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { getPersonByCI } from "@/lib/utils/api";
import { DB_IMAGE_PATH } from "@/lib/constants";

export default function PersonForm({ children, setData, reportClass, index, person }: { children?: React.ReactNode, setData: React.Dispatch<React.SetStateAction<ReportForm<AnyComplementForm>>>, reportClass: string, index: number, person: PersonDataForm<AnyPivot> }) {
    const [photoPreview, setPhotoPreview] = useState<string | null>(null);
    const [query, setQuery] = useState('');

    const { data: result } = useQuery({
        queryKey: ['search_person', query],
        queryFn: async () => getPersonByCI(query),
        enabled: !!query,
    })

    useEffect(() => {
        if (result && result.person) {
            setData((data: ReportForm<AnyComplementForm>) => ({
                ...data,
                complement: {
                    ...data.complement,
                    people: data.complement.people.map((person: any, i: number) =>
                        i === index ? { pivot: person.pivot, ...result.person } : person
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

    const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>, index: number) => {
        const name = e.target.name;
        const value = extractValueFromEvent(e);
        setData((data: ReportForm<AnyComplementForm>) => ({
            ...data,
            complement: {
                ...data.complement,
                people: data.complement.people.map((person: any, i: number) =>
                    i === index ? { ...person, [name]: value } : person
                ),
            },
        }));
    }, []);

    const handlePhotoChange = useCallback((e: React.ChangeEvent<HTMLInputElement>, index: number) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setPhotoPreview(reader.result as string);
                handleChange(e, index);
            };
            reader.readAsDataURL(file);
        } else {
            setPhotoPreview(null);
        }
    }, [handleChange]);

    return (
        <div className='border border-primary-900 rounded-sm p-5 bg-white shadow-sm'>
            <div className='flex gap-3 items-stretch'>
                <div className='flex flex-col gap-2'>
                    <div className='aspect-square border h-33.5'>
                        {photoPreview ? (
                            <img src={photoPreview} alt="Foto de la persona" className='w-full h-full object-cover' />
                        ) : (
                            <div className='flex items-center justify-center h-full text-gray-500'>Sin foto</div>
                        )}
                    </div>
                    <FileButton
                        name='photo'
                        className='border-primary-700 text-primary-700 border bg-white px-2 w-full'
                        onChange={(e) => {
                            handlePhotoChange(e, index);
                        }}
                        accept="image/*"
                    >
                        Agregar foto
                    </FileButton>
                </div>
                <div className='flex flex-1 flex-col gap-2'>
                    <div className='grid grid-cols-4 w-full gap-2'>
                        <InputLabel>
                            <InputLabel.Label htmlFor="ci">CI/Pasaporte</InputLabel.Label>
                            <InputLabel.Field
                                type="text"
                                name="ci"
                                onChange={(e) => {
                                    handleChange(e, index);
                                }}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter") {
                                        e.currentTarget.blur();
                                        setQuery(e.currentTarget.value);
                                    }
                                }}
                                defaultValue={person.ci}
                                icon={IdCard}
                            />
                        </InputLabel>
                        <InputLabel>
                            <InputLabel.Label htmlFor="name">Nombres y apellidos</InputLabel.Label>
                            <InputLabel.Field
                                type="text"
                                name="name"
                                onChange={(e) => {
                                    handleChange(e, index);
                                }}
                                defaultValue={person.name}
                            />
                        </InputLabel>
                        <InputLabel>
                            <InputLabel.Label htmlFor="sex">Sexo</InputLabel.Label>
                            <ToggleButton
                                defaultSelected={person.sex}
                                name="sex"
                                onChange={(e) => {
                                    handleChange(e, index);
                                }}
                            >
                                <ToggleButton.Option text="Hombre" value="Hombre" />
                                <ToggleButton.Option text="Mujer" value="Mujer" />
                            </ToggleButton>
                        </InputLabel>
                        <InputLabel>
                            <InputLabel.Label htmlFor="birthday">Fecha de nacimiento</InputLabel.Label>
                            <InputLabel.Field
                                type="date"
                                name="birthday"
                                onChange={(e) => {
                                    handleChange(e, index);
                                }}
                                defaultValue={person.birthday}
                            />
                        </InputLabel>
                    </div>
                    <div className='grid grid-cols-4 w-full gap-2'>
                        <InputLabel>
                            <InputLabel.Label htmlFor="nationality">Nacionalidad</InputLabel.Label>
                            <InputAutocomplete
                                route='people'
                                name="nationality"
                                onChange={(e) => {
                                    handleChange(e, index);
                                }}
                                defaultValue={person.nationality}
                            />
                        </InputLabel>
                        <InputLabel>
                            <InputLabel.Label htmlFor="civil_status">Estado civil</InputLabel.Label>
                            <InputLabel.Field
                                type="text"
                                name="civil_status"
                                onChange={(e) => {
                                    handleChange(e, index);
                                }}
                                defaultValue={person.civil_status}
                            />
                        </InputLabel>
                        <InputLabel>
                            <InputLabel.Label htmlFor="education">Nivel de instrucción</InputLabel.Label>
                            <InputLabel.Field
                                type="text"
                                name="education"
                                onChange={(e) => {
                                    handleChange(e, index);
                                }}
                                defaultValue={person.education}
                            />
                        </InputLabel>
                        <InputLabel>
                            <InputLabel.Label htmlFor="occupation">Ocupación</InputLabel.Label>
                            <InputLabel.Field
                                type="text"
                                name="occupation"
                                onChange={(e) => {
                                    handleChange(e, index);
                                }}
                                defaultValue={person.occupation}
                            />
                        </InputLabel>
                    </div>
                    <PivotForm setData={setData} reportClass={reportClass} index={index} person={person} />
                </div>
            </div>
            <div className="flex w-full flex-col gap-3 mt-3">
                {children}
            </div>
        </div>
    )
}