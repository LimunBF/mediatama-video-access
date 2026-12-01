<?php

namespace App\Models;

use Database\Factories\VideoAccessFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class VideoAccess extends Model
{
    /** @use HasFactory<VideoAccessFactory> */
    use HasFactory;

    protected $fillable = ['access_request_id', 'starts_at', 'expires_at', 'revoked_at'];

    protected function casts(): array
    {
        return ['starts_at' => 'datetime', 'expires_at' => 'datetime', 'revoked_at' => 'datetime'];
    }

    /** @return BelongsTo<AccessRequest, $this> */
    public function accessRequest(): BelongsTo
    {
        return $this->belongsTo(AccessRequest::class);
    }
}
