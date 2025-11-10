import Button from '@/components/ui/button';
import Modal from '@/components/ui/modal';
import { importExcel } from '@/lib/utils/api';
import { showToast } from '@/lib/utils/common';
import { useMutation } from '@tanstack/react-query';
import { Check, CircleAlert, FileSpreadsheet, Import } from 'lucide-react';
import { useCallback, useState } from 'react';
import { usePage } from '@inertiajs/react';
import { MoonLoader } from 'react-spinners';
import Icon from '../../ui/icon';
import { REPORT_TYPES } from '@/lib/utils/constants';

type ImportModalProps = {
    show: boolean;
    onClose: () => void;
    file: { bin: File, name: string, rows: number } | null;
    setFile: (file: { bin: File, name: string, rows: number } | null) => void;
    unit: string;
}

const ImportModal = ({ show, onClose, file, setFile, unit }: ImportModalProps) => {
    const token = usePage().props.csrf as string;

    const [imported, setImported] = useState<number>(-1);
    const [importErrors, setImportErrors] = useState<{ message: string, row: number }[]>([]);

    const onSubmitFile = useMutation({
        mutationFn: async (data: FormData) => importExcel(data),
        onSuccess: (data: any) => {
            if (!data.success) {
                showToast(data.message, 'error')
                return;
            };
            setImportErrors(data.errors);
            const imported = (file?.rows ?? 0) - data.errors.length;
            setImported(imported);
            showToast(data.message, 'success');
        },
        onError: (error: any) => {
            showToast(`Error ${error.response?.status}: ${error.response?.data.message}`, 'error');
        }
    })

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
        <Modal show={show} onClose={handleClose} maxWidth='xl'>
            <div className='bg-primary-500 w-full p-7 flex gap-3 flex-col'>
                <div className='font-inria text-xl'>Importar denuncias ({REPORT_TYPES[unit].type})</div>
                <div className='flex gap-2 flex-col'>
                    <div className='text-sm'>Archivo subido</div>
                    <div className='w-full p-5 border-primary-900 border flex gap-3'>
                        <Icon iconNode={FileSpreadsheet} className='w-15 h-15'></Icon>
                        <div className='flex-1 flex flex-col justify-between'>
                            <div className='flex justify-between text-sm'>
                                <div>{file?.name}</div>
                                <div className='font-bold text-primary-700'>Completo</div>
                            </div>
                            <div className='w-full h-1 bg-primary-700'></div>
                            <div className='text-sm'>Se encontraron <span className='font-bold'>{file?.rows} denuncias</span></div>
                        </div>
                    </div>
                </div>
                <Button disabled={onSubmitFile.isPending || imported >= 0} onClick={handleImportFile} className="border-primary-700 text-primary-700 border bg-white px-3" icon={Import}>
                    Confirmar importación
                </Button>
                <div className='w-full border-b-primary-900 border bg-white h-50 overflow-y-scroll flex flex-col gap-2 p-3'>
                    {onSubmitFile.isPending ? (

                        <div className='py-11 flex flex-col gap-3 justify-center items-center'>
                            <div className='text-lg text-gray-500'>Importando denuncias</div>
                            <MoonLoader size={25} />
                        </div>
                    ) : (
                        imported >= 0 && (
                            <>
                                {imported > 0 && (
                                    <div className='flex gap-1 items-center'>
                                        <Icon iconNode={Check}></Icon>
                                        <div className='text-sm'>Se importó {imported} {imported > 1 ? 'denuncias' : 'denuncia'}</div>
                                    </div>
                                )}
                                {importErrors.length > 0 && <div className='text-sm font-bold text-red-500'>{importErrors.length} denuncias no se pudieron importar:</div>}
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
                        )
                    )}
                </div>
            </div>
        </Modal>
    );
}


export default ImportModal;