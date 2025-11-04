<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Http\Services\LogService;
use App\Models\User;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;

class LogController extends Controller
{
    use AuthorizesRequests;

    public function index(User $user)
    {
        $this->authorize('readLogs', $user);

        $content = LogService::generateUserLogsTxt($user);
        $filename = LogService::generateFilename($user);

        return response($content)
            ->header('Content-Type', 'text/plain; charset=utf-8')
            ->header('Content-Disposition', "attachment; filename=\"{$filename}\"");
    }
}
