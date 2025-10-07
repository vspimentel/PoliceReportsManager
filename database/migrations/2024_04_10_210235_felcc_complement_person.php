<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create(
            'felcc_complement_person',
            function (Blueprint $table) {
                $table->id();
                $table->foreignId("felcc_complement_id")->constrained("felcc_complements")->onDelete("cascade");
                $table->foreignId("person_id")->constrained("people")->cascadeOnDelete();
                $table->enum('role', ['VICTIMA', 'SINDICADO']);
                $table->enum('temperance', ['SOBRIO', 'EBRIO'])->nullable();
                $table->string('victim_relation')->nullable();
                $table->string('legal_status', 30)->nullable();
                $table->string('alias', 100)->nullable();
                $table->string('modus_operandi', 100)->nullable();
                $table->timestamps();
            }
        );
    }

    public function down(): void
    {
        Schema::dropIfExists("felcc_complement_person");
    }
};
