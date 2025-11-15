import { usePageContext } from './use-page-context';

export default function useLoader(text: string = 'Cargando...') {
    const { setShowLoader, setLoaderText } = usePageContext();

    const showLoader = () => {
        setLoaderText(text);
        setShowLoader(true);
    };

    const hideLoader = () => {
        setShowLoader(false);
    };

    return { showLoader, hideLoader };
}
