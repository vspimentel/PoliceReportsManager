import Button from "@/components/ui/button";
import { confirm } from "@/components/ui/confirmation";
import FileButton from "@/components/ui/file-button";
import { Icon } from "@/components/ui/icon";
import InputAutocomplete from "@/components/ui/input-autocomplete";
import InputLabel from "@/components/ui/input-label";
import Modal from "@/components/ui/modal"
import Select from "@/components/ui/select";
import ToggleButton from "@/components/ui/toggle-button";
import { DB_IMAGE_PATH } from "@/lib/constants";
import useLoader from "@/lib/hooks/use-loader";
import { extractValueFromEvent } from "@/lib/utils/common";
import { Person, PersonForm } from "@/types/modules/people/people";
import { AnyPivot } from "@/types/modules/people/pivots";
import { useForm } from "@inertiajs/react";
import { User2, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useDropzone } from "react-dropzone";

const EditModal = ({ show, onClose, _person, errors }: { show: boolean, onClose: () => void, _person: Person<AnyPivot>, errors: Record<string, any> }) => {

    const { data: person, setData, post, processing } = useForm<PersonForm<AnyPivot>>({
        _method: 'put',
        id: _person.id,
        name: _person.name || '',
        ci: _person.ci || '',
        photo: _person.photo
            ? { filename: _person.photo, type: 'existing' }
            : null,
        birthday: _person.birthday || '',
        sex: _person.sex,
        nationality: _person.nationality || '',
        civil_status: _person.civil_status || '',
        education: _person.education || '',
        occupation: _person.occupation || '',
        is_military: _person.is_military || false,
        military_branch: _person.military_branch || '',
        military_unit: _person.military_unit || '',
        disability: _person.disability || '',
        is_anonymous: _person.is_anonymous || false,
        is_disabled: _person.is_disabled || false,
        grade: _person.grade || '',
        pivot: _person.pivot || null,
    } as PersonForm<AnyPivot>);

    const handleSubmit = async (e: React.FormEvent<HTMLButtonElement>) => {
        e.preventDefault();
        const confirmed = await confirm({
            title: 'Actualizar perfil',
            message: "¿Está seguro de que desea actualizar este perfil?",
            action: 'Actualizar',
            type: 'warning',
        });
        if (!confirmed) return;
        post(route('people.update', { id: person.id }), {
            preserveScroll: true,
            onSuccess: onClose
        });
    }

    const { showLoader, hideLoader } = useLoader('Editando...');

    useEffect(() => {
        if (processing) showLoader();
        else hideLoader();
        return () => hideLoader();
    }, [processing]);

    useEffect(() => {
        if (!person.is_military)
            setData((data: PersonForm<AnyPivot>) => ({
                ...data,
                grade: '',
                military_branch: 'EJÉRCITO',
                military_unit: ''
            }));
    }, [person.is_military]);

    const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement> | React.ChangeEvent<HTMLSelectElement>) => {
        const name = e.target.name;
        const value = extractValueFromEvent(e);
        setData((data: PersonForm<AnyPivot>) => ({
            ...data,
            [name]: value,
        }));
    }, []);

    const [photoPreview, setPhotoPreview] = useState<string | null>(person.photo?.type == 'existing' ? `${DB_IMAGE_PATH}/${person.photo.filename}` : null);

    const handlePhotoChange = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            const file = e.target.files?.[0];
            if (!file) {
                setPhotoPreview(null);
                return;
            }
            setPhotoPreview(URL.createObjectURL(file));
            setData((data: PersonForm<AnyPivot>) => ({
                ...data,
                photo: {
                    type: "new" as const,
                    file: file,
                }
            }));
        },
        [],
    );

    const onDrop = useCallback((acceptedFiles: File[]) => {
        const dataTransfer = new DataTransfer();
        acceptedFiles.forEach((file) => dataTransfer.items.add(file));
        const files = dataTransfer.files;
        const event = {
            target: { name: 'photo', files: files, type: 'file' },
        } as React.ChangeEvent<HTMLInputElement>;
        handlePhotoChange(event);
    }, []);

    const onRemoveImage = useCallback(() => {
        setPhotoPreview(null);
        setData((data: PersonForm<AnyPivot>) => ({
            ...data,
            photo: null,
        }));
    }, []);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, noClick: true });

    const handleClose = () => {
        setData((data: PersonForm<AnyPivot>) => ({
            ...data,
            name: _person.name || '',
            ci: _person.ci || '',
            photo: _person.photo ? {
                filename: _person.photo,
                type: 'existing' as const
            } : null,
            birthday: _person.birthday || '',
            sex: _person.sex,
            nationality: _person.nationality || '',
            civil_status: _person.civil_status || '',
            education: _person.education || '',
            occupation: _person.occupation || '',
            is_military: _person.is_military || false,
            military_branch: _person.military_branch || '',
            military_unit: _person.military_unit || '',
            disability: _person.disability || '',
            is_anonymous: _person.is_anonymous || false,
            is_disabled: _person.is_disabled || false,
            grade: _person.grade || '',
            pivot: _person.pivot || null,
        }));
        setPhotoPreview(_person.photo ? `${DB_IMAGE_PATH}/${_person.photo}` : null);
        onClose();
    };


    return (
        <Modal show={show} onClose={handleClose} maxWidth="2xl">
            <div className='bg-primary-500 w-full p-7 flex gap-2 flex-col'>
                <div className='font-inria text-2xl'>Editar perfil: 415615465</div>
                <div className='flex gap-3'>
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
                                            onRemoveImage()
                                        }}
                                    >
                                        <Icon iconNode={X} className="h-5 w-5 text-red-500 cursor-pointer p-0.5 bg-white rounded-full transition-all duration-200 hover:bg-red-500 hover:text-white" />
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
                                handlePhotoChange(e);
                            }}
                            accept="image/*"
                        >
                            Agregar foto
                        </FileButton>
                    </div>
                    <div className="flex flex-1 flex-col gap-2">
                        <div className="grid w-full grid-cols-3 gap-2">
                            <InputLabel>
                                <InputLabel.Label htmlFor="ci">CI/Pasaporte</InputLabel.Label>
                                <InputLabel.Field
                                    type="text"
                                    name="ci"
                                    error={!!errors[`ci`]}
                                    onChange={handleChange}
                                    value={person.ci}
                                />
                            </InputLabel>
                            <InputLabel>
                                <InputLabel.Label htmlFor="name">Nombres y apellidos</InputLabel.Label>
                                <InputLabel.Field
                                    type="text"
                                    name="name"
                                    error={!!errors[`name`]}
                                    onChange={handleChange}
                                    value={person.name}
                                />
                            </InputLabel>
                            <InputLabel>
                                <InputLabel.Label htmlFor="sex">Sexo</InputLabel.Label>
                                <ToggleButton
                                    defaultSelected={person.sex?.toUpperCase()}
                                    onChange={handleChange}
                                    name="sex"
                                >
                                    <ToggleButton.Option text="HOMBRE" value="HOMBRE" />
                                    <ToggleButton.Option text="MUJER" value="MUJER" />
                                </ToggleButton>
                            </InputLabel>
                        </div>
                        <div className="grid w-full grid-cols-3 gap-2">
                            <InputLabel>
                                <InputLabel.Label htmlFor="birthday">Fecha de nacimiento</InputLabel.Label>
                                <InputLabel.Field
                                    type="date"
                                    name="birthday"
                                    error={!!errors[`birthday`]}
                                    onChange={handleChange}
                                    value={person.birthday}
                                />
                            </InputLabel>
                            <InputLabel>
                                <InputLabel.Label htmlFor="nationality">Nacionalidad</InputLabel.Label>
                                <InputAutocomplete
                                    route="people"
                                    name="nationality"
                                    error={!!errors[`nationality`]}
                                    onChange={handleChange}
                                    value={person.nationality}
                                />
                            </InputLabel>
                            <InputLabel>
                                <InputLabel.Label htmlFor="civil_status">Estado civil</InputLabel.Label>
                                <Select
                                    error={!!errors[`civil_status`]}
                                    name="civil_status"
                                    onChange={handleChange}
                                    value={person.civil_status}
                                >
                                    <Select.Option value="SOLTERO">SOLTERO</Select.Option>
                                    <Select.Option value="CASADO">CASADO</Select.Option>
                                    <Select.Option value="VIUDO">VIUDO</Select.Option>
                                    <Select.Option value="DIVORCIADO">DIVORCIADO</Select.Option>
                                </Select>
                            </InputLabel>
                        </div>
                        <div className="grid w-full grid-cols-3 gap-2">
                            <InputLabel>
                                <InputLabel.Label htmlFor="education">Nivel de instrucción</InputLabel.Label>
                                <InputAutocomplete
                                    route="people"
                                    name="education"
                                    error={!!errors[`education`]}
                                    onChange={handleChange}
                                    value={person.education}
                                />
                            </InputLabel>
                            <InputLabel>
                                <InputLabel.Label htmlFor="occupation">Ocupación</InputLabel.Label>
                                <InputAutocomplete
                                    route="people"
                                    name="occupation"
                                    error={!!errors[`occupation`]}
                                    value={person.occupation}
                                />
                            </InputLabel>
                            <InputLabel>
                                <InputLabel.Label htmlFor="is_military">Militar/Policía</InputLabel.Label>
                                <ToggleButton
                                    defaultSelected={person.is_military}
                                    onChange={handleChange}
                                    name="is_military"
                                >
                                    <ToggleButton.Option text="SÍ" value={true} />
                                    <ToggleButton.Option text="NO" value={false} />
                                </ToggleButton>
                            </InputLabel>
                        </div>
                    </div>
                </div>
                <div className="w-full grid grid-cols-3 gap-2">
                    <InputLabel>
                        <InputLabel.Label htmlFor="is_disabled">Discapacitado</InputLabel.Label>
                        <ToggleButton
                            defaultSelected={person.is_disabled}
                            onChange={handleChange}
                            name="is_disabled"
                        >
                            <ToggleButton.Option text="SÍ" value={true} />
                            <ToggleButton.Option text="NO" value={false} />
                        </ToggleButton>
                    </InputLabel>
                    <InputLabel>
                        <InputLabel.Label htmlFor="disability">Discapacidad</InputLabel.Label>
                        <InputAutocomplete
                            route="people"
                            name="disability"
                            error={!!errors[`disability`]}
                            value={person.disability}
                        />
                    </InputLabel>
                    <InputLabel>
                        <InputLabel.Label htmlFor="is_anonymous">Anónimo</InputLabel.Label>
                        <ToggleButton
                            defaultSelected={person.is_anonymous}
                            onChange={handleChange}
                            name="is_anonymous"
                        >
                            <ToggleButton.Option text="SÍ" value={true} />
                            <ToggleButton.Option text="NO" value={false} />
                        </ToggleButton>
                    </InputLabel>
                </div>
                {person.is_military && (
                    <div className="w-full grid grid-cols-3 gap-2">
                        <InputLabel>
                            <InputLabel.Label htmlFor="grade">Grado jerárquico</InputLabel.Label>
                            <InputLabel.Field
                                type="text"
                                name="grade"
                                error={!!errors[`grade`]}
                                onChange={handleChange}
                                value={person.grade}
                            />
                        </InputLabel>
                        <InputLabel>
                            <InputLabel.Label htmlFor="military_branch">Fuerza militar</InputLabel.Label>
                            <Select
                                onChange={handleChange}
                                error={!!errors[`military_branch`]}
                                name="military_branch"
                                value={person.military_branch}
                            >
                                <Select.Option value="EJÉRCITO">EJÉRCITO</Select.Option>
                                <Select.Option value="FUERZA AÉREA">FUERZA AÉREA</Select.Option>
                                <Select.Option value="ARMADA BOLIVIANA">ARMADA BOLIVIANA</Select.Option>
                                <Select.Option value="POLICÍA BOLIVIANA">POLICÍA BOLIVIANA</Select.Option>
                            </Select>
                        </InputLabel>
                        <InputLabel>
                            <InputLabel.Label htmlFor="military_unit">Unidad</InputLabel.Label>
                            <InputLabel.Field
                                type="text"
                                name="military_unit"
                                error={!!errors[`military_unit`]}
                                onChange={handleChange}
                                value={person.military_unit}
                            />
                        </InputLabel>
                    </div>
                )}
                <div className="w-full mt-1 flex gap-2 justify-end">
                    <Button
                        onClick={handleClose}
                        className='w-20 px-2 py-1 text-sm bg-white text-primary-700 border border-primary-700 rounded-xs'
                        disabled={processing}
                    >
                        Cancelar
                    </Button>
                    <Button
                        onClick={handleSubmit}
                        className="w-20 px-2 py-1 text-sm text-white bg-primary-700 rounded-xs"
                        disabled={processing}
                    >
                        Editar
                    </Button>
                </div>
            </div>
        </Modal>
    )
}

export default EditModal;