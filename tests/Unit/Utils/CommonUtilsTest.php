<?php

namespace Tests\Unit\Utils;

use App\Utils\CommonUtils;
use App\Helpers\FileTracker;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class CommonUtilsTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('public');
    }

    #[Test]
    public function it_saves_file_to_storage()
    {
        $file = UploadedFile::fake()->image('file.jpg');

        $path = CommonUtils::saveFile($file, 'images');

        $this->assertStringContainsString('images', $path);
        $this->assertFileExists($path);
    }

    #[Test]
    public function it_saves_file_to_default_folder()
    {
        $file = UploadedFile::fake()->image('file.jpg');

        $path = CommonUtils::saveFile($file);

        $this->assertStringContainsString('database', $path);
        $this->assertFileExists($path);
    }

    #[Test]
    public function it_adds_file_to_tracker_on_save()
    {
        $file = UploadedFile::fake()->image('file.jpg');

        $path = CommonUtils::saveFile($file);

        FileTracker::rollback();

        $this->assertFileDoesNotExist($path);
    }

    #[Test]
    public function it_adds_index_to_validation_exception()
    {
        $data = ['field' => ''];
        $rules = ['field' => 'required'];

        try {
            validator($data, $rules)->validate();
        } catch (ValidationException $e) {
            $indexedException = CommonUtils::addIndexToException($e, 5);

            $errors = $indexedException->errors();
            $this->assertArrayHasKey('field_5', $errors);
        }
    }

    #[Test]
    public function it_adds_index_zero_correctly()
    {
        $data = ['field' => ''];
        $rules = ['field' => 'required'];

        try {
            validator($data, $rules)->validate();
        } catch (ValidationException $e) {
            $indexedException = CommonUtils::addIndexToException($e, 0);

            $errors = $indexedException->errors();
            $this->assertArrayHasKey('field_0', $errors);
        }
    }

    #[Test]
    public function it_handles_multiple_errors_with_index()
    {
        $data = [
            'name' => '',
            'email' => 'invalid-email'
        ];
        $rules = [
            'name' => 'required',
            'email' => 'required|email'
        ];

        try {
            validator($data, $rules)->validate();
        } catch (ValidationException $e) {
            $indexedException = CommonUtils::addIndexToException($e, 3);

            $errors = $indexedException->errors();
            $this->assertArrayHasKey('name_3', $errors);
            $this->assertArrayHasKey('email_3', $errors);
        }
    }

    #[Test]
    public function it_returns_full_storage_path()
    {
        $file = UploadedFile::fake()->image('file.jpg');

        $path = CommonUtils::saveFile($file);

        $this->assertStringContainsString(storage_path(), $path);
        $this->assertFileExists($path);
    }
}
