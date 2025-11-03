<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Http\Services\UserService;
use Illuminate\Http\Request;

class UsersAPIController extends Controller
{

    public function index(Request $request)
    {
        $results = UserService::searchUser($request);
        return response()->json($results);
    }
}
