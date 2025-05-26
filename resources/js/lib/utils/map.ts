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
            return streetNo ? `${streetName} ${streetNo}` : streetName;
        }
        case 'neighborhood': {
            return getMapResultComponent(placeResult, 'neighborhood');
        }
        case 'administrative_area_level_3': {
            return getMapResultComponent(placeResult, 'administrative_area_level_3');
        }
        case 'administrative_area_level_2': {
            const province = getMapResultComponent(placeResult, 'administrative_area_level_2');
            return province.replace('Provincia de ', '');
        }
        case 'administrative_area_level_1': {
            const department = getMapResultComponent(placeResult, 'administrative_area_level_1');
            return department.replace('Departamento de ', '');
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
