<?php

namespace App\Models;

use Carbon\CarbonInterface;
use Database\Factories\VideoAccessFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property CarbonInterface $starts_at
 * @property CarbonInterface $expires_at
 * @property CarbonInterface|null $revoked_at
 */
class VideoAccess extends Model
{
    /** @use HasFactory<VideoAccessFactory> */
    use HasFactory;

    protected $fillable = ['access_request_id', 'starts_at', 'expires_at', 'revoked_at'];

    protected function casts(): array
    {
        return ['starts_at' => 'datetime', 'expires_at' => 'datetime', 'revoked_at' => 'datetime'];
    }

    /** @param Builder<VideoAccess> $query */
    public function scopeCurrent(Builder $query, CarbonInterface $now): void
    {
        $query->whereNull('revoked_at')->where('expires_at', '>', $now);
    }

    /** @param Builder<VideoAccess> $query */
    public function scopeActive(Builder $query, CarbonInterface $now): void
    {
        $query->current($now)->where('starts_at', '<=', $now);
    }

    public function state(CarbonInterface $now): string
    {
        return match (true) {
            $this->revoked_at !== null => 'revoked',
            $this->expires_at->lte($now) => 'expired',
            $this->starts_at->gt($now) => 'scheduled',
            default => 'active',
        };
    }

    /** @return BelongsTo<AccessRequest, $this> */
    public function accessRequest(): BelongsTo
    {
        return $this->belongsTo(AccessRequest::class);
    }
}
