<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create("reports", function (Blueprint $table) {
            $table->id();
            $table->foreignId("user_id")->constrained("users")->cascadeOnDelete();
            $table->string("report_code", 50)->unique();
            $table->string("report_class", 50);
            $table->dateTime("register_datetime");
            $table->dateTime("report_datetime");
            $table->dateTime("event_datetime");
            $table->decimal("lng", 12, 8);
            $table->decimal("lat", 12, 8);
            $table->string("department", 70);
            $table->string("district", 20)->nullable();
            $table->string("province", 70);
            $table->string("municipality", 70);
            $table->string("zone", 70)->nullable();
            $table->string("street", 70)->nullable();
            $table->enum("area", ['URBANO', 'RURAL'])->default('URBANA');
            $table->string("place", 70)->nullable();
            $table->string("complainant_name", 150)->nullable();
            $table->string("unit", 100)->nullable();
            $table->enum("report_type", ['QUERELLA', 'ACCIÓN DIRECTA', 'DENUNCIA VERBAL O ESCRITA'])->default('QUERELLA');
            $table->string("investigator", 150)->nullable();
            $table->string("referral", 50)->nullable();
            $table->string("prosecutor", 150)->nullable();
            $table->text("observation")->nullable();
            $table->boolean("deleted")->default(false);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists("reports");
    }
};
