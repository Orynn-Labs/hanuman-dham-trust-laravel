<?php

namespace App\Services;

use App\Models\AuditLog;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;

class AuditLogService
{
    /**
     * @param  array<string, mixed>|null  $oldValues
     * @param  array<string, mixed>|null  $newValues
     */
    public static function record(
        string $action,
        string $description,
        ?Model $subject = null,
        ?array $oldValues = null,
        ?array $newValues = null,
        ?int $userId = null,
        ?Request $request = null,
    ): AuditLog {
        $req = $request ?? (app()->bound('request') ? app('request') : null);
        $actorId = $userId ?? $req?->user()?->id;

        return AuditLog::create([
            'user_id' => $actorId,
            'action' => $action,
            'subject_type' => $subject ? $subject::class : null,
            'subject_id' => $subject?->getKey(),
            'description' => $description,
            'old_values' => $oldValues ? self::redactSensitive($oldValues) : null,
            'new_values' => $newValues ? self::redactSensitive($newValues) : null,
            'ip_address' => $req?->ip(),
            'user_agent' => $req ? mb_substr((string) $req->userAgent(), 0, 500) : null,
            'created_at' => now(),
        ]);
    }

    /**
     * @param  array<string, mixed>  $values
     * @return array<string, mixed>
     */
    private static function redactSensitive(array $values): array
    {
        $redactKeys = ['password', 'remember_token', 'gateway_signature', 'key_secret', 'webhook_secret'];
        $out = [];
        foreach ($values as $k => $v) {
            if (in_array(strtolower((string) $k), $redactKeys, true)) {
                $out[$k] = '[REDACTED]';
            } elseif (is_array($v)) {
                $out[$k] = self::redactSensitive($v);
            } else {
                $out[$k] = $v;
            }
        }

        return $out;
    }
}
