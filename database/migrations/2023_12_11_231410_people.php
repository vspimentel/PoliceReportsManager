<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create("people", function (Blueprint $table) {
            $table->id();
            $table->string("ci", 20)->nullable()->unique();
            $table->string("photo", 200)->nullable();
            $table->string("name", 150);
            $table->string("sex", 20);
            $table->date("birthday")->nullable();
            $table->string("nationality", 50)->nullable();
            $table->string("civil_status", 50)->nullable();
            $table->string("education", 50)->nullable();
            $table->string("occupation", 50)->nullable();
            $table->boolean("is_disabled")->default(false);
            $table->string("disability", 50)->default('Ninguna');
            $table->boolean("is_anonymous")->default(false);
            $table->boolean("is_military")->default(false);
            $table->string("grade", 100)->nullable();
            $table->string("military_branch", 100)->nullable();
            $table->string("military_unit", 100)->nullable();
            $table->boolean("deleted")->default(false);
            $table->timestamps();
        });
    }


    public function down(): void
    {
        Schema::dropIfExists("people");
    }
};
