import Button from '@/components/ui/button';
import Modal from '@/components/ui/modal';
import { importExcel } from '@/lib/utils/api';
import { showToast } from '@/lib/utils/common';
import { REPORT_TYPES } from '@/lib/utils/constants';
import { usePage } from '@inertiajs/react';
import { useMutation } from '@tanstack/react-query';
import { Check, CircleAlert, FileSpreadsheet, Import } from 'lucide-react';
import { useCallback, useState } from 'react';
import { MoonLoader } from 'react-spinners';
import Icon from '../../ui/icon';

type ImportModalProps = {
    show: boolean;
    onClose: () => void;
    file: { bin: File; name: string; rows: number } | null;
    setFile: (file: { bin: File; name: string; rows: number } | null) => void;
    unit: string;
};

const ImportModal = ({ show, onClose, file, setFile, unit }: ImportModalProps) => {
    const token = usePage().props.csrf as string;

    const [imported, setImported] = useState<number>(-1);
    const [importErrors, setImportErrors] = useState<{ message: string; row: number }[]>([]);

    const onSubmitFile = useMutation({
        mutationFn: async (data: FormData) => importExcel(data),
        onSuccess: (data: any) => {
            if (!data.success) {
                showToast(data.message, 'error');
                return;
            }
            setImportErrors(data.errors);
            const imported = (file?.rows ?? 0) - data.errors.length;
            setImported(imported);
            showToast(data.message, 'success');
        },
        onError: (error: any) => {
            showToast(`Error ${error.response?.status}: ${error.response?.data.message}`, 'error');
        },
    });

    const handleImportFile = useCallback(() => {
        if (!file) return;

        const data = new FormData();
        data.append('file', file.bin);
        data.append('unit', unit);
        data.append('_token', token);

        onSubmitFile.mutate(data);
    }, [file]);

    const [showErrors, setShowErrors] = useState<number>(100);

    const handleClose = () => {
        if (onSubmitFile.isPending) return;
        setFile(null);
        setImportErrors([]);
        setImported(-1);
        setShowErrors(100);
        onClose();
    };

    return (
        <Modal show={show} onClose={handleClose} maxWidth="xl">
            <div className="bg-primary-500 flex w-full flex-col gap-3 p-7">
                <div className="font-inria text-xl">Importar denuncias ({REPORT_TYPES[unit].type})</div>
                <div className="flex flex-col gap-2">
                    <div className="text-sm">Archivo subido</div>
                    <div className="border-primary-900 flex w-full gap-3 border p-5">
                        <Icon iconNode={FileSpreadsheet} className="h-15 w-15"></Icon>
                        <div className="flex flex-1 flex-col justify-between">
                            <div className="flex justify-between text-sm">
                                <div>{file?.name}</div>
                                <div className="text-primary-700 font-bold">Completo</div>
                            </div>
                            <div className="bg-primary-700 h-1 w-full"></div>
                            <div className="text-sm">
                                Se encontraron <span className="font-bold">{file?.rows} denuncias</span>
                            </div>
                        </div>
                    </div>
                </div>
                <Button
                    disabled={onSubmitFile.isPending || imported >= 0}
                    onClick={handleImportFile}
                    className="border-primary-700 text-primary-700 border bg-white px-3"
                    icon={Import}
                >
                    Confirmar importación
                </Button>
                <div className="border-b-primary-900 flex h-50 w-full flex-col gap-2 overflow-y-scroll border bg-white p-3">
                    {onSubmitFile.isPending ? (
                        <div className="flex flex-col items-center justify-center gap-3 py-11">
                            <div className="text-lg text-gray-500">Importando denuncias</div>
                            <MoonLoader size={25} />
                        </div>
                    ) : (
                        imported >= 0 && (
                            <>
                                {imported > 0 && (
                                    <div className="flex items-center gap-1">
                                        <Icon iconNode={Check}></Icon>
                                        <div className="text-sm">
                                            Se importó {imported} {imported > 1 ? 'denuncias' : 'denuncia'}
                                        </div>
                                    </div>
                                )}
                                {importErrors.length > 0 && (
                                    <div className="text-sm font-bold text-red-500">{importErrors.length} denuncias no se pudieron importar:</div>
                                )}
                                <div className="flex flex-col gap-1">
                                    {importErrors.slice(0, showErrors).map((error, index) => (
                                        <div key={index} className="flex items-center gap-1">
                                            <Icon iconNode={CircleAlert} className="text-red-500"></Icon>
                                            <div className="text-sm text-red-500">
                                                Fila {error.row}: {error.message}
                                            </div>
                                        </div>
                                    ))}
                                    {importErrors.length > showErrors && (
                                        <Button
                                            onClick={() => setShowErrors((prev) => prev + 100)}
                                            className="border-primary-700 text-primary-700 mt-1.5 border bg-white py-0.5 text-sm"
                                        >
                                            Mostrar más errores ({importErrors.length - showErrors} restantes)
                                        </Button>
                                    )}
                                </div>
                            </>
                        )
                    )}
                </div>
            </div>
        </Modal>
    );
};

export default ImportModal;
