export function getComplementForm(reportType: string) {
    switch (reportType) {
        case 'FELCC':
            return {
                cause: '',
                death_cause: '',
                division: '',
                felcc_unit: '',
                instrument: '',
                means: '',
                nature: '',
                trafficking_purpose: '',
                people: [],
            };
        case 'FELCV':
            return {
                nature: '',
                people: [],
            };
        default:
            return {};
    }
}
