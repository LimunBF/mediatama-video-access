<?php

namespace App\Models;

use Carbon\CarbonInterface;
use Database\Factories\AccessRequestFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

/** @property CarbonInterface|null $reviewed_at */
class AccessRequest extends Model
{
    /** @use HasFactory<AccessRequestFactory> */
    use HasFactory;

    public const PENDING = 'pending';

    public const APPROVED = 'approved';

    public const REJECTED = 'rejected';

    protected $fillable = ['customer_id', 'video_id', 'status', 'reviewed_by', 'reviewed_at'];

    protected function casts(): array
    {
        return ['reviewed_at' => 'datetime'];
    }

    /** @param Builder<AccessRequest> $query */
    public function scopeForCatalog(Builder $query, User $customer, CarbonInterface $now): void
    {
        $query->where('customer_id', $customer->id)
            ->with('videoAccess')
            ->withExists(['videoAccess as current_grant' => fn ($grant) => $grant->current($now)])
            ->orderByRaw('CASE WHEN status = ? AND current_grant THEN 0 WHEN status = ? THEN 1 ELSE 2 END', [self::APPROVED, self::PENDING])
            ->orderByDesc('id');
    }

    /** @return array{status: string, starts_at: ?string, expires_at: ?string} */
    public function accessSummary(CarbonInterface $now): array
    {
        $grant = $this->status === self::APPROVED ? $this->videoAccess : null;

        return [
            'status' => $grant?->state($now) ?? $this->status,
            'starts_at' => $grant?->starts_at->toIso8601String(),
            'expires_at' => $grant?->expires_at->toIso8601String(),
        ];
    }

    /** @return BelongsTo<User, $this> */
    public function customer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'customer_id');
    }

    /** @return BelongsTo<User, $this> */
    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }

    /** @return BelongsTo<Video, $this> */
    public function video(): BelongsTo
    {
        return $this->belongsTo(Video::class);
    }

    /** @return HasOne<VideoAccess, $this> */
    public function videoAccess(): HasOne
    {
        return $this->hasOne(VideoAccess::class);
    }
}
