<?php

namespace App\Http\Controllers\Web;

use App\Helpers\FileTracker;
use App\Http\Controllers\Controller;
use App\Http\Services\TemporaryPermissionsService;
use App\Models\User;
use Exception;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use App\Utils\TemporaryPermission\CreateUtils as PermissionCreate;
use App\Utils\TemporaryPermission\DeleteUtils as PermissionDelete;

class TemporaryPermissionsController extends Controller
{
    use AuthorizesRequests;

    public function store(Request $request, User $user)
    {
        $this->authorize('update', $user);

        DB::beginTransaction();
        try {
            TemporaryPermissionsService::assignTemporaryPermissions($user, collect($request->all()));
            PermissionCreate::createLog($request, $user);
            DB::commit();
        } catch (ValidationException $e) {
            DB::rollback();
            return redirect()->back()->withErrors($e->errors());
        } catch (Exception $e) {
            DB::rollback();
            return redirect()->back()->withErrors(['error' => $e->getMessage()]);
        }
        return redirect()->route('users.show', $user->id)->with('success', 'Permiso temporal asignado correctamente.');
    }

    public function destroy(Request $request, User $user)
    {
        $this->authorize('update', $user);

        DB::beginTransaction();
        try {
            TemporaryPermissionsService::removeTemporaryPermission($user, $request->get('id'));
            PermissionDelete::createLog($user);
            DB::commit();
            FileTracker::commit();
        } catch (Exception $e) {
            DB::rollback();
            FileTracker::rollback();
            return redirect()->back()->withErrors(['error' => $e->getMessage()]);
        }
        return redirect()->route('users.show', $user->id)->with('success', 'Permiso temporal eliminado correctamente.');
    }
}
