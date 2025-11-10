<?php

namespace App\Http\Controllers\API;

use App\Http\Services\UserService;
use Illuminate\Http\Request;

class UsersAPIController
{

    public function index(Request $request)
    {
        $results = UserService::searchUser($request);
        return response()->json($results);
    }
}
