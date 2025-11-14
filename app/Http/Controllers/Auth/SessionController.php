<?php

namespace App\Http\Controllers\Auth;

use App\Http\Requests\LoginRequest;
use App\Http\Services\UserService;
use App\Utils\User\UpdateUtils as UserUpdate;
use Exception;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class SessionController
{
    public function index()
    {
        return Inertia::render('auth/index');
    }

    public function show()
    {
        return Inertia::render('auth/show');
    }

    public function store(LoginRequest $request)
    {
        $request->authenticate();
        $request->session()->regenerate();
        return redirect()->route('reports.index');
    }

    public function update(Request $request)
    {
        DB::beginTransaction();
        try {
            $user = UserService::updatePassword(Auth::user(), collect($request->all()));
            UserUpdate::createPasswordLog($user);
            DB::commit();
        } catch (ValidationException $e) {
            DB::rollback();
            return redirect()->back()->withErrors($e->errors());
        } catch (Exception $e) {
            DB::rollback();
            return redirect()->back()->withErrors(['error' => $e->getMessage()]);
        }
        return redirect()->route('profile')->with('success', 'Contraseña actualizada correctamente.');
    }

    public function destroy(Request $request)
    {
        Auth::guard('web')->logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();
        return redirect()->route('login');
    }
}
