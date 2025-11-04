<?php

namespace App\Providers;

use App\Models\Person;
use Illuminate\Foundation\Support\Providers\AuthServiceProvider as ServiceProvider;
use App\Models\Report;
use App\Models\User;
use App\Policies\ImportPolicy;
use App\Policies\LogPolicy;
use App\Policies\PeoplePolicy;
use App\Policies\ReportPolicy;
use App\Policies\StatisticsPolicy;
use App\Policies\UserPolicy;
use Illuminate\Support\Facades\Gate;

class AuthServiceProvider extends ServiceProvider
{
    /**
     * The policy mappings for the application.
     *
     * @var array<class-string, class-string>
     */
    protected $policies = [
        Report::class => ReportPolicy::class,
        Person::class => PeoplePolicy::class,
        User::class => UserPolicy::class,
    ];

    /**
     * Register any authentication / authorization services.
     */
    public function boot(): void
    {
        Gate::define('importReports', [ImportPolicy::class, 'importReports']);
        Gate::define('viewStatistics', [StatisticsPolicy::class, 'viewStatistics']);
        Gate::define('readLogs', [LogPolicy::class, 'readLogs']);
        $this->registerPolicies();
    }
}
