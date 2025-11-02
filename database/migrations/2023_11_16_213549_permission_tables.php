<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('units', static function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->timestamps();
            $table->unique(['name']);
        });

        Schema::create('permissions', static function (Blueprint $table) {
            $table->id();
            $table->foreignId('unit_id')->constrained('units')->onDelete('cascade');
            $table->string('name');
            $table->timestamps();
            $table->unique(['unit_id', 'name']);
        });

        Schema::create('roles', static function (Blueprint $table) {
            $table->id();
            $table->foreignId('unit_id')->constrained('units')->onDelete('cascade');
            $table->string('name');
            $table->timestamps();
            $table->unique(['unit_id', 'name']);
            $table->index('unit_id', 'roles_unit_foreign_key_index');
        });

        Schema::create('temporary_permissions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('permission_id')->constrained('permissions')->onDelete('cascade');
            $table->morphs('model');
            $table->index(['model_id', 'model_type'], 'temporary_permissions_model_id_model_type_index');
            $table->nullableMorphs('target');
            $table->index(['target_id', 'target_type'], 'temporary_permissions_target_id_target_type_index');
            $table->timestamp('granted_at')->useCurrent();
            $table->timestamp('expires_at');
        });

        Schema::create('model_has_permissions', static function (Blueprint $table) {
            $table->foreignId('permission_id')->constrained('permissions')->onDelete('cascade');
            $table->morphs('model');
            $table->timestamp('granted_at')->useCurrent();
            $table->index(['model_id', 'model_type'], 'model_has_permissions_model_id_model_type_index');
        });



        Schema::create('model_has_roles', static function (Blueprint $table) {
            $table->foreignId('role_id')->constrained('roles')->onDelete('cascade');
            $table->morphs('model');
            $table->timestamp('granted_at')->useCurrent();
            $table->index(['model_id', 'model_type'], 'model_has_roles_model_id_model_type_index');
        });

        Schema::create('role_has_permissions', static function (Blueprint $table) {
            $table->foreignId('permission_id')->constrained('permissions')->onDelete('cascade');
            $table->foreignId('role_id')->constrained('roles')->onDelete('cascade');
            $table->timestamp('granted_at')->useCurrent();
            $table->primary(['permission_id', 'role_id'], 'role_has_permissions_permission_id_role_id_primary');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::drop('role_has_permissions');
        Schema::drop('model_has_roles');
        Schema::drop('model_has_permissions');
        Schema::drop('temporary_permissions');
        Schema::drop('roles');
        Schema::drop('permissions');
        Schema::drop('units');
    }
};
