import Icon from "@/components/ui/icon";
import InputLabel from "@/components/ui/input-label";
import Select from "@/components/ui/select";
import { usePageContext } from "@/lib/hooks/use-page-context";
import { useReportContext } from "@/lib/hooks/use-report-context";
import { extractValueFromEvent } from "@/lib/utils/common";
import { getFELCCPropertyForm } from "@/lib/utils/typing-additional";
import { FELCCPropertyForm } from "@/types/modules/reports/additional";
import { FELCCComplementForm } from "@/types/modules/reports/complements";
import { ReportForm } from "@/types/modules/reports/reports";
import { SetDataAction, usePage } from "@inertiajs/react";
import { X } from "lucide-react";
import { useCallback, useEffect, useRef } from "react";

const PropertyFELCCForm = ({ property, index }: { property: FELCCPropertyForm, index: number | string }) => {
    const errors = usePage().props.errors as Record<string, string>;

    const { currencyRates: rates } = usePageContext();
    const { setReport } = useReportContext() as { setReport: SetDataAction<ReportForm<FELCCComplementForm>> };

    const previousType = useRef<string>(property.type);

    const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement> | React.ChangeEvent<HTMLSelectElement>, index: number | string) => {
        const name = e.target.name;
        const value = extractValueFromEvent(e);
        setReport((data) => ({
            ...data,
            complement: {
                ...data.complement,
                properties: data.complement.properties.map((property: FELCCPropertyForm) => (property.id === index ? { ...property, [name]: value } : property)),
            },
        }));
    }, []);

    const handleRemoveProperty = useCallback(() => {
        setReport((data) => ({
            ...data,
            complement: {
                ...data.complement,
                properties: data.complement.properties.filter((property: FELCCPropertyForm) => property.id !== index),
            },
        }));
    }, [index]);

    useEffect(() => {
        if (property.type === previousType.current) return;
        setReport((data) => ({
            ...data,
            complement: {
                ...data.complement,
                properties: data.complement.properties.map((property: FELCCPropertyForm) => (property.id === index ? getFELCCPropertyForm(property.type) : property)),
            },
        }));
    }, [property.type]);


    useEffect(() => {
        if (property.type !== 'DIVISAS') return;
        const currency = property.currency?.toLocaleLowerCase();
        if (!currency || !rates?.bob[currency]) return;
        const rate = rates?.bob[currency];
        const conversion = property.amount ? Math.round(property.amount / rate) : 0.00;
        setReport((data) => ({
            ...data,
            complement: {
                ...data.complement,
                properties: data.complement.properties.map((property: FELCCPropertyForm) => (property.id === index ? { ...property, value: conversion } : property)),
            },
        }));
    }, [property.amount, property.currency]);

    return (
        <div className="flex gap-2 items-end justify-between">
            <div className="flex-1 grid grid-cols-4 gap-2">
                <InputLabel className="col-span-1">
                    <InputLabel.Label htmlFor="type">Tipo</InputLabel.Label>
                    <Select
                        onChange={(e) => handleChange(e, index)}
                        error={!!errors[`type_${index}`]}
                        name="type"
                        value={property.type}
                    >
                        <Select.Option value="OTROS">OTROS</Select.Option>
                        <Select.Option value="VEHÍCULOS">VEHÍCULOS</Select.Option>
                        <Select.Option value="INMUEBLES">INMUEBLES</Select.Option>
                        <Select.Option value="DIVISAS">DIVISAS</Select.Option>
                    </Select>
                </InputLabel>
                {(property.type === 'OTROS' || property.type === 'INMUEBLES') && (
                    <>
                        <InputLabel className="col-span-2">
                            <InputLabel.Label htmlFor="description">Descripción</InputLabel.Label>
                            <InputLabel.Field
                                type="text"
                                name="description"
                                error={!!errors[`description_${index}`]}
                                value={property.description!}
                                onChange={(e) => handleChange(e, index)}
                            />
                        </InputLabel>
                        <InputLabel className="col-span-1" >
                            <InputLabel.Label htmlFor="value">Valor (Bs.)</InputLabel.Label>
                            <InputLabel.Field
                                type="number"
                                name="value"
                                error={!!errors[`value_${index}`]}
                                value={property.value}
                                onChange={(e) => handleChange(e, index)}
                            />
                        </InputLabel>
                    </>
                )}
                {(property.type === 'DIVISAS') && (
                    <>
                        <InputLabel className="col-span-1">
                            <InputLabel.Label htmlFor="currency">Moneda</InputLabel.Label>
                            <Select
                                onChange={(e) => handleChange(e, index)}
                                error={!!errors[`currency_${index}`]}
                                name="currency"
                                value={property.currency!}
                            >
                                <Select.Option value="BOB">BOLIVIANOS (BOB)</Select.Option>
                                <Select.Option value="USD">DÓLARES (USD)</Select.Option>
                                <Select.Option value="EUR">EUROS (EUR)</Select.Option>
                                <Select.Option value="GBP">LIBRAS (GBP)</Select.Option>
                                <Select.Option value="PEN">SOLES (PEN)</Select.Option>
                                <Select.Option value="ARS">PESOS ARGENTINOS (ARS)</Select.Option>
                                <Select.Option value="BRL">REALES (BRL)</Select.Option>
                                <Select.Option value="CLP">PESOS CHILENOS (CLP)</Select.Option>
                                <Select.Option value="COP">PESOS COLOMBIANOS (COP)</Select.Option>
                                <Select.Option value="PYG">GUARANÍES (PYG)</Select.Option>
                                <Select.Option value="UYU">PESOS URUGUAYOS (UYU)</Select.Option>
                                <Select.Option value="VES">BOLÍVARES (VES)</Select.Option>
                                <Select.Option value="MXN">PESOS MEXICANOS (MXN)</Select.Option>
                            </Select>
                        </InputLabel>
                        <InputLabel className="col-span-1">
                            <InputLabel.Label htmlFor="amount">Monto</InputLabel.Label>
                            <InputLabel.Field
                                type="number"
                                name="amount"
                                error={!!errors[`amount_${index}`]}
                                value={property.amount ?? ""}
                                onChange={(e) => handleChange(e, index)}
                            />
                        </InputLabel>
                        <InputLabel className="col-span-1">
                            <InputLabel.Label htmlFor="currency">Valor (Bs.)</InputLabel.Label>
                            <InputLabel.Field
                                type="number"
                                name="value"
                                error={!!errors[`value_${index}`]}
                                value={property.value}
                                onChange={(e) => handleChange(e, index)}
                            />
                        </InputLabel>
                    </>
                )}
                {(property.type === 'VEHÍCULOS') && (
                    <>
                        <InputLabel className="col-span-1">
                            <InputLabel.Label htmlFor="car_type">Tipo</InputLabel.Label>
                            <InputLabel.Field
                                type="text"
                                name="car_type"
                                error={!!errors[`car_type_${index}`]}
                                value={property.car_type!}
                                onChange={(e) => handleChange(e, index)}
                            />
                        </InputLabel>
                        <InputLabel className="col-span-1">
                            <InputLabel.Label htmlFor="plate">Matrícula</InputLabel.Label>
                            <InputLabel.Field
                                type="text"
                                name="plate"
                                error={!!errors[`plate_${index}`]}
                                value={property.plate!}
                                onChange={(e) => handleChange(e, index)}
                            />
                        </InputLabel>
                        <InputLabel className="col-span-1">
                            <InputLabel.Label htmlFor="value">Valor (Bs.)</InputLabel.Label>
                            <InputLabel.Field
                                type="number"
                                name="value"
                                error={!!errors[`value_${index}`]}
                                value={property.value}
                                onChange={(e) => handleChange(e, index)}
                            />
                        </InputLabel>
                    </>
                )}
            </div>
            <div
                className="flex items-center justify-center cursor-pointer h-7 w-7 border rounded-sm bg-primary-600 hover:bg-primary-400 transition-all duration-200"
                onClick={handleRemoveProperty}
            >
                <Icon iconNode={X} className="w-5 h-5 text-white" />
            </div>
        </div>
    )
}

export default PropertyFELCCForm;