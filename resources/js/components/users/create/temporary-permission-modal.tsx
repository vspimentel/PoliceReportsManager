import Button from "@/components/ui/button";
import { confirm } from "@/components/ui/confirmation";
import InputLabel from "@/components/ui/input-label";
import Modal from "@/components/ui/modal";
import Searchbar, { SearchbarRef } from "@/components/ui/searchbar";
import Select from "@/components/ui/select";
import { ACTIONS, MODULES, UNITS } from "@/lib/constants";
import useLoader from "@/lib/hooks/use-loader";
import { searchRecordsField } from "@/lib/utils/api";
import { extractValueFromEvent } from "@/lib/utils/common";
import { TemporaryPermissionForm } from "@/types/modules/users/permission";
import { User } from "@/types/modules/users/user";
import { useForm } from "@inertiajs/react";
import { useCallback, useEffect, useRef } from "react";

//TODO: Don't show the profiles without reports that aren't eliminated 

const TemporaryPermissionModal = ({ show, onClose, user }: { show: boolean, onClose: () => void, user: User }) => {

    const { data: permission, setData, post, processing } = useForm<TemporaryPermissionForm>({
        unit: 'central',
        module: 'reports',
        action: 'view',
        time: '1_hours',
        scope: 'all',
        target: null,
    } as TemporaryPermissionForm);

    const handleSubmit = async (e: React.FormEvent<HTMLButtonElement>) => {
        e.preventDefault();
        const confirmed = await confirm({
            title: 'Otorgar permiso temporal',
            message: "¿Está seguro de que desea otorgar este permiso temporal?",
            action: 'Registrar',
            type: 'warning',
        });
        if (!confirmed) return;
        post(route('permissions.store', user.id), {
            preserveScroll: true,
            onSuccess: handleClose,
        });
    }

    const { showLoader, hideLoader } = useLoader('Registrando...');

    useEffect(() => {
        if (processing) showLoader();
        else hideLoader();
        return () => hideLoader();
    }, [processing]);


    const searchFunction = useCallback((prompt: string) => {
        switch (permission.module) {
            case 'reports':
                return searchRecordsField(
                    prompt,
                    ['reports.id', 'report_code', 'complements.nature'],
                    ['report_code'],
                    'reports',
                    permission.unit !== 'central' ? permission.unit : 'all'
                );
            case 'people':
                return searchRecordsField(
                    prompt,
                    ['people.id', 'ci', 'people.name'],
                    ['ci', 'people.name'],
                    'people',
                    permission.unit !== 'central' ? permission.unit : 'all'
                );
            case 'users':
                return searchRecordsField(
                    prompt,
                    ['users.id', 'ci', 'users.name'],
                    ['ci', 'users.name'],
                    'users',
                    permission.unit !== 'central' ? permission.unit : 'all'
                );
            default:
                return Promise.resolve([]);
        }
    }, [permission.module])

    const placeholders: Record<string, string> = {
        reports: 'Buscar por código de reporte...',
        people: 'Buscar por CI o nombre...',
        users: 'Buscar por CI o nombre...',
    }

    const resultFormatter = useCallback((result: any) => {
        switch (permission.module) {
            case 'reports':
                return `${result.report_code} - ${result.nature}`;
            case 'people':
                return `${result.ci} - ${result.name}`;
            case 'users':
                return `${result.ci} - ${result.name}`;
            default:
                return '';
        }
    }, [permission.module]);

    const searchbarRef = useRef<SearchbarRef>(null);

    const onSelect = useCallback((result: any) => {
        setData((data: TemporaryPermissionForm) => ({
            ...data,
            target: result.id,
        }));
        searchbarRef.current?.setValue(resultFormatter(result));
    }, [setData, resultFormatter]);

    useEffect(() => {
        setData((data: TemporaryPermissionForm) => ({
            ...data,
            scope: permission.module === 'statistics' || permission.unit == 'central' ? 'all' : permission.scope,
            target: null,
        }));
        searchbarRef.current?.setValue('');
    }, [permission.module, permission.scope]);

    const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement> | React.ChangeEvent<HTMLSelectElement>) => {
        const name = e.target.name;
        const value = extractValueFromEvent(e);
        setData((data: TemporaryPermissionForm) => ({
            ...data,
            [name]: value,
        }));
    }, []);

    const handleClose = () => {
        setData({
            unit: 'central',
            module: 'reports',
            action: 'view',
            time: '1_hours',
            scope: 'all',
            target: null,
        } as TemporaryPermissionForm);
        searchbarRef.current?.setValue('');
        onClose();
    }

    return (
        <Modal show={show} onClose={handleClose} maxWidth="sm" className="overflow-y-visible">
            <div className='bg-primary-500 w-full p-7 flex gap-2 flex-col'>
                <div className='font-inria text-xl'>Otorgar permisos temporales</div>
                <InputLabel>
                    <InputLabel.Label htmlFor="role">Permiso</InputLabel.Label>
                    <div className="flex-1 grid grid-cols-3 gap-2">
                        <Select
                            name="unit"
                            onChange={handleChange}
                            value={permission.unit}
                        >
                            {Object.entries(UNITS).map(([key, unit]) => (
                                <Select.Option key={key} value={key}>{unit.name}</Select.Option>
                            ))}
                        </Select>
                        <Select
                            name="module"
                            onChange={handleChange}
                            value={permission.module}
                        >
                            {Object.entries(MODULES).map(([key, module]) => (
                                <Select.Option key={key} value={key}>{module.name}</Select.Option>
                            ))}
                        </Select>
                        <Select
                            name="action"
                            onChange={handleChange}
                            value={permission.action}
                        >
                            {MODULES[permission.module].temporal.map((action) => (
                                <Select.Option key={action} value={action}>{ACTIONS[action].name}</Select.Option>
                            ))}
                        </Select>
                    </div>
                </InputLabel>
                <div className="grid grid-cols-2 gap-2">
                    <InputLabel>
                        <InputLabel.Label htmlFor="time">Tiempo</InputLabel.Label>
                        <Select
                            name="time"
                            onChange={handleChange}
                            value={permission.time}
                        >
                            <Select.Option value="1_hours">1 hora</Select.Option>
                            <Select.Option value="3_hours">3 horas</Select.Option>
                            <Select.Option value="6_hours">6 horas</Select.Option>
                            <Select.Option value="12_hours">12 horas</Select.Option>
                            <Select.Option value="1_days">1 día</Select.Option>
                            <Select.Option value="3_days">3 días</Select.Option>
                            <Select.Option value="7_days">7 días</Select.Option>
                        </Select>
                    </InputLabel>
                    <InputLabel>
                        <InputLabel.Label htmlFor="scope">Alcance</InputLabel.Label>
                        <Select
                            name="scope"
                            onChange={handleChange}
                            value={permission.scope}
                            disabled={permission.module === 'statistics' || permission.unit == 'central'}
                        >
                            <Select.Option value="all">Todos</Select.Option>
                            <Select.Option value="specific">Específico</Select.Option>
                        </Select>
                    </InputLabel>
                </div>
                <InputLabel>
                    <InputLabel.Label htmlFor="target">Recurso</InputLabel.Label>
                    <Searchbar
                        disabled={permission.scope === 'all'}
                        placeholder={placeholders[permission.module]}
                        searchFunction={searchFunction}
                        onSelect={onSelect}
                        resultFormatter={resultFormatter}
                        ref={searchbarRef}
                    />
                </InputLabel>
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
                        Otorgar
                    </Button>
                </div>
            </div>
        </Modal>
    );
}

export default TemporaryPermissionModal;