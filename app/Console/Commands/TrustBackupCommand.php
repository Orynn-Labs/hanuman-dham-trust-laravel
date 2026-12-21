<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\File;
use ZipArchive;

class TrustBackupCommand extends Command
{
    protected $signature = 'trust:backup {--keep=14 : Number of daily backups to retain}';

    protected $description = 'Back up the SQLite database and public uploaded storage into storage/app/backups';

    public function handle(): int
    {
        $backupDir = storage_path('app/backups');
        File::ensureDirectoryExists($backupDir);

        $timestamp = now()->format('Y-m-d_His');
        $zipPath = "{$backupDir}/trust-backup-{$timestamp}.zip";

        $zip = new ZipArchive;
        if ($zip->open($zipPath, ZipArchive::CREATE | ZipArchive::OVERWRITE) !== true) {
            $this->error("Could not create backup archive at {$zipPath}");

            return self::FAILURE;
        }

        $sqlitePath = config('database.connections.sqlite.database');
        if (config('database.default') === 'sqlite' && is_string($sqlitePath) && is_file($sqlitePath)) {
            $zip->addFile($sqlitePath, 'database/database.sqlite');
        }

        $publicStorage = storage_path('app/public');
        if (is_dir($publicStorage)) {
            $files = File::allFiles($publicStorage);
            foreach ($files as $file) {
                $zip->addFile($file->getPathname(), 'storage/app/public/'.$file->getRelativePathname());
            }
        }

        $zip->close();
        $this->info("Backup created: {$zipPath}");

        $keep = max(1, (int) $this->option('keep'));
        $archives = collect(File::glob("{$backupDir}/trust-backup-*.zip"))
            ->sortDesc()
            ->values();

        foreach ($archives->slice($keep) as $old) {
            File::delete($old);
        }

        return self::SUCCESS;
    }
}
