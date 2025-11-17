<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create("reports", function (Blueprint $table) {
            $table->id();
            $table->foreignId("user_id")->nullable()->constrained("users")->onDelete("set null");
            $table->morphs("complement");
            $table->string("report_unit", 50);
            $table->string("report_code", 50)->unique();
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
            $table->enum("area", ['URBANA', 'RURAL'])->default('URBANA')->nullable();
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

        if (DB::getDriverName() === 'pgsql') {
            DB::unprepared("
            CREATE OR REPLACE FUNCTION delete_complement_function()
            RETURNS TRIGGER AS $$
            BEGIN
                IF OLD.complement_type = 'App\\Models\\FELCCComplement' THEN
                    DELETE FROM felcc_complements WHERE id = OLD.complement_id;
                ELSIF OLD.complement_type = 'App\\Models\\FELCVComplement' THEN
                    DELETE FROM felcv_complements WHERE id = OLD.complement_id;
                END IF;
                RETURN OLD;
            END;
            $$ LANGUAGE plpgsql;

            CREATE TRIGGER delete_complement
            AFTER DELETE ON reports
            FOR EACH ROW
            EXECUTE FUNCTION delete_complement_function();
        ");
        }
    }

    public function down(): void
    {
        if (DB::getDriverName() === 'pgsql') {
            DB::unprepared("DROP TRIGGER IF EXISTS delete_complement ON reports");
            DB::unprepared("DROP FUNCTION IF EXISTS delete_complement_function()");
        }
        Schema::dropIfExists("reports");
    }
};
