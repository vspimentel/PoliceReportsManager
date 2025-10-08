import { confirmable, ContextAwareConfirmation, type ConfirmDialogProps } from 'react-confirm';
import Modal from './modal';
import Button from './button';
import { cn } from '@/lib/utils/common';

type ConfirmProps = {
    title: string;
    message: string;
    action: string;
    type?: 'warning' | 'error';
}

const Confirmation = ({ show, proceed, title, message, action, type }: ConfirmDialogProps<ConfirmProps, boolean>) => {
    return (
        <Modal show={show} onClose={() => proceed(false)} maxWidth='sm'>
            <div className="w-full p-5 flex gap-3 flex-col bg-white">
                <div className='flex flex-col gap-1'>
                    <div className='font-inria font-semibold text-lg text-black'>{title}</div>
                    <div className='text-sm'>{message}</div>
                </div>
                <div className='w-full flex gap-3 justify-end'>
                    <Button
                        onClick={() => proceed(false)}
                        className='px-2 py-1.5 text-xs bg-white text-primary-700 border border-primary-700 rounded-xs'>
                        Cancelar
                    </Button>
                    <Button onClick={() => proceed(true)}
                        className={cn('px-2 py-1.5 text-xs text-white', type === 'error' ? 'bg-red-500 ' : 'bg-primary-700')}
                    >
                        {action}
                    </Button>
                </div>
            </div>
        </Modal>
    )
}

export const confirm = ContextAwareConfirmation.createConfirmation(confirmable(Confirmation));
