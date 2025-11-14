<?php

namespace Tests\Unit\Helpers;

use App\Helpers\FileTracker;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class FileTrackerTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('public');
        FileTracker::rollback();
    }

    #[Test]
    public function it_adds_file_to_save_list()
    {
        $file = 'test/file.jpg';

        FileTracker::addToSave($file);
        Storage::disk('public')->put($file, 'content');

        FileTracker::rollback();

        $this->assertFalse(Storage::disk('public')->exists($file));
    }

    #[Test]
    public function it_adds_file_to_delete_list()
    {
        $file = 'test/file.jpg';
        Storage::disk('public')->put($file, 'content');

        FileTracker::addToDelete($file);

        FileTracker::commit();

        $this->assertFalse(Storage::disk('public')->exists($file));
    }

    #[Test]
    public function it_commits_and_deletes_marked_files()
    {
        $file1 = 'test/file1.jpg';
        $file2 = 'test/file2.jpg';

        Storage::disk('public')->put($file1, 'content1');
        Storage::disk('public')->put($file2, 'content2');

        FileTracker::addToDelete($file1);
        FileTracker::addToDelete($file2);

        FileTracker::commit();

        $this->assertFalse(Storage::disk('public')->exists($file1));
        $this->assertFalse(Storage::disk('public')->exists($file2));
    }

    #[Test]
    public function it_commits_and_clears_lists()
    {
        $fileToDelete = 'test/delete.jpg';
        $fileToSave = 'test/save.jpg';

        Storage::disk('public')->put($fileToDelete, 'content');
        Storage::disk('public')->put($fileToSave, 'content');

        FileTracker::addToDelete($fileToDelete);
        FileTracker::addToSave($fileToSave);
        FileTracker::commit();

        Storage::disk('public')->put($fileToSave, 'new content');
        FileTracker::rollback();

        $this->assertTrue(Storage::disk('public')->exists($fileToSave));
    }

    #[Test]
    public function it_rolls_back_and_deletes_saved_files()
    {
        $file1 = 'test/file1.jpg';
        $file2 = 'test/file2.jpg';

        Storage::disk('public')->put($file1, 'content1');
        Storage::disk('public')->put($file2, 'content2');

        FileTracker::addToSave($file1);
        FileTracker::addToSave($file2);

        FileTracker::rollback();

        $this->assertFalse(Storage::disk('public')->exists($file1));
        $this->assertFalse(Storage::disk('public')->exists($file2));
    }

    #[Test]
    public function it_rolls_back_and_clears_lists()
    {
        $fileToSave = 'test/save.jpg';
        $fileToDelete = 'test/delete.jpg';

        Storage::disk('public')->put($fileToSave, 'content');
        Storage::disk('public')->put($fileToDelete, 'content');

        FileTracker::addToSave($fileToSave);
        FileTracker::addToDelete($fileToDelete);

        FileTracker::rollback();

        FileTracker::commit();

        $this->assertTrue(Storage::disk('public')->exists($fileToDelete));
    }

    #[Test]
    public function it_handles_multiple_files_to_save()
    {
        $files = [
            'test/file1.jpg',
            'test/file2.jpg',
            'test/file3.jpg',
        ];

        foreach ($files as $file) {
            Storage::disk('public')->put($file, 'content');
            FileTracker::addToSave($file);
        }

        FileTracker::rollback();

        foreach ($files as $file) {
            $this->assertFalse(Storage::disk('public')->exists($file));
        }
    }

    #[Test]
    public function it_handles_multiple_files_to_delete()
    {
        $files = [
            'test/file1.jpg',
            'test/file2.jpg',
            'test/file3.jpg',
        ];

        foreach ($files as $file) {
            Storage::disk('public')->put($file, 'content');
            FileTracker::addToDelete($file);
        }

        FileTracker::commit();

        foreach ($files as $file) {
            $this->assertFalse(Storage::disk('public')->exists($file));
        }
    }

    #[Test]
    public function it_can_track_mixed_operations()
    {
        $saveFile = 'test/save.jpg';
        $deleteFile = 'test/delete.jpg';

        Storage::disk('public')->put($saveFile, 'content');
        Storage::disk('public')->put($deleteFile, 'content');

        FileTracker::addToSave($saveFile);
        FileTracker::addToDelete($deleteFile);

        FileTracker::commit();

        $this->assertTrue(Storage::disk('public')->exists($saveFile));
        $this->assertFalse(Storage::disk('public')->exists($deleteFile));
    }


    #[Test]
    public function it_can_perform_multiple_operations_sequentially()
    {
        $file1 = 'test/file1.jpg';
        Storage::disk('public')->put($file1, 'content');
        FileTracker::addToSave($file1);
        FileTracker::rollback();
        $this->assertFalse(Storage::disk('public')->exists($file1));

        $file2 = 'test/file2.jpg';
        Storage::disk('public')->put($file2, 'content');
        FileTracker::addToDelete($file2);
        FileTracker::commit();
        $this->assertFalse(Storage::disk('public')->exists($file2));

        $file3 = 'test/file3.jpg';
        Storage::disk('public')->put($file3, 'content');
        FileTracker::addToSave($file3);
        FileTracker::commit();
        $this->assertTrue(Storage::disk('public')->exists($file3));
    }
}
