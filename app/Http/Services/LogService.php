<?php

namespace App\Http\Services;

use App\Models\User;

class LogService
{
    public static function generateUserLogsTxt(User $user): string
    {

        $logs = $user->logs;

        $content = "REGISTRO DE ACCIONES DEL USUARIO\n";
        $content .= "================================\n\n";
        $content .= "Usuario: {$user->name}\n";
        $content .= "CI/Pasaporte: {$user->ci}\n";
        $content .= "Correo electrónico: {$user->email}\n";
        $content .= "Grado: {$user->rank}\n";
        $content .= "Rol: {$user->roles()->first()->name}\n";
        $content .= "Unidad: {$user->roles()->first()->unit->name}\n";
        $content .= "Fecha de registro: {$user->created_at->format('d/m/Y H:i:s')}\n";
        $content .= "\n================================\n";
        $content .= "HISTORIAL DE ACCIONES\n";
        $content .= "================================\n\n";

        if ($logs->isEmpty()) {
            $content .= "No se encontraron registros de acciones para este usuario.\n";
        } else {
            foreach ($logs as $index => $log) {
                $content .= ($index + 1) . ". ";
                $content .= "[{$log->created_at->format('d/m/Y H:i:s')}] ";
                $content .= "{$log->action}\n";
                if ($log->description) {
                    $content .= "   Descripción: {$log->description}\n";
                }
                $content .= "\n";
            }
        }

        $content .= "\n================================\n";
        $content .= "Total de acciones registradas: {$logs->count()}\n";
        $content .= "Reporte generado el: " . now()->format('d/m/Y H:i:s') . "\n";
        $content .= "================================\n";

        return $content;
    }

    public static function generateFilename(User $user): string
    {
        return "Registros {$user->ci} " . now()->format('d-m-Y H_i_s') . ".txt";
    }
}
