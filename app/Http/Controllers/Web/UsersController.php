<?php

namespace App\Http\Controllers\Web;

use App\Helpers\FileTracker;
use App\Http\Controllers\Controller;
use App\Http\Services\UserService;
use App\Models\User;
use Exception;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class UsersController extends Controller
{
    use AuthorizesRequests;
    public function index(Request $request)
    {
        $this->authorize('viewAny', User::class);

        $users = UserService::getIndexUsers($request);

        return Inertia::render('users/index', [
            'users' => $users,
            'filters' => $request->all()
        ]);
    }

    public function show(User $user)
    {
        $this->authorize('view', $user);

        $user = UserService::getUser($user);

        return Inertia::render('users/show', [
            'user' => $user,
        ]);
    }

    public function store(Request $request)
    {
        $this->authorize('create', User::class);

        DB::beginTransaction();
        try {
            $user = UserService::createUser(collect($request->all()));
            DB::commit();
            FileTracker::commit();
        } catch (ValidationException $e) {
            DB::rollback();
            FileTracker::rollback();
            return redirect()->back()->withErrors($e->errors());
        } catch (Exception $e) {
            DB::rollback();
            FileTracker::rollback();
            return redirect()->back()->withErrors(['error' => $e->getMessage()]);
        }
        return redirect()->route('users.show', $user->id)->with('success', 'Usuario registrado correctamente.');
    }

    public function update(Request $request, User $user)
    {
        $this->authorize('update', $user);

        DB::beginTransaction();
        try {

            $user = $request->has('password') ?
                UserService::resetPassword($user, collect($request->all())) :
                UserService::updateUser($user, collect($request->all()));
            DB::commit();
            FileTracker::commit();
        } catch (ValidationException $e) {
            DB::rollback();
            FileTracker::rollback();
            return redirect()->back()->withErrors($e->errors());
        } catch (Exception $e) {
            DB::rollback();
            FileTracker::rollback();
            return redirect()->back()->withErrors(['error' => $e->getMessage()]);
        }
        return redirect()->route('users.show', $user->id)->with('success', 'Usuario actualizado correctamente.');
    }

    public function destroy(User $user)
    {
        $this->authorize('update', $user);

        DB::beginTransaction();
        try {
            UserService::deleteUser($user);
            DB::commit();
            FileTracker::commit();
        } catch (Exception $e) {
            DB::rollback();
            FileTracker::rollback();
            return redirect()->back()->withErrors(['error' => $e->getMessage()]);
        }
        return redirect()->route('users.show', $user->id)->with('success', 'Usuario eliminado correctamente.');
    }

    public function restore(User $user)
    {
        $this->authorize('update', $user);

        DB::beginTransaction();
        try {
            UserService::restoreUser($user);
            DB::commit();
            FileTracker::commit();
        } catch (Exception $e) {
            DB::rollback();
            FileTracker::rollback();
            return redirect()->back()->withErrors(['error' => $e->getMessage()]);
        }
        return redirect()->route('users.show', $user->id)->with('success', 'Usuario restaurado correctamente.');
    }
}
