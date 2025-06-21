function getMapResultComponent(placeResult: any, type: string) {
    const component = placeResult.address_components.find((component: any) => {
        return component.types.includes(type);
    });
    return component ? component.short_name : null;
}

function getMapResultType(placeResults: any, type: string) {
    const placeResult = placeResults.results.find((result: any) => {
        return result.types.includes(type);
    });

    if (!placeResult) {
        return '';
    }

    switch (type) {
        case 'street_address': {
            const streetName = getMapResultComponent(placeResult, 'route');
            const streetNo = getMapResultComponent(placeResult, 'street_number');
            if (!streetName) return '';
            return streetNo ? `${streetName} N° ${streetNo}`.toUpperCase() : streetName.toUpperCase();
        }
        case 'neighborhood': {
            return getMapResultComponent(placeResult, 'neighborhood').toUpperCase();
        }
        case 'administrative_area_level_3': {
            return getMapResultComponent(placeResult, 'administrative_area_level_3').toUpperCase();
        }
        case 'administrative_area_level_2': {
            const province = getMapResultComponent(placeResult, 'administrative_area_level_2');
            return province.replace('Provincia de ', '').toUpperCase();
        }
        case 'administrative_area_level_1': {
            const department = getMapResultComponent(placeResult, 'administrative_area_level_1');
            return department.replace('Departamento de ', '').toUpperCase();
        }
    }
}

export function extractPlaceResult(placeResults: any) {
    return {
        department: getMapResultType(placeResults, 'administrative_area_level_1'),
        province: getMapResultType(placeResults, 'administrative_area_level_2'),
        municipality: getMapResultType(placeResults, 'administrative_area_level_3'),
        zone: getMapResultType(placeResults, 'neighborhood'),
        street: getMapResultType(placeResults, 'street_address'),
    };
}
