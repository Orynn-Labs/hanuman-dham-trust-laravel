<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class LocalizationTest extends TestCase
{
    use RefreshDatabase;

    public function test_default_locale_is_english_and_shared_via_inertia(): void
    {
        $this->get('/')
            ->assertOk()
            ->assertSee('<html lang="en"', false)
            ->assertInertia(fn (Assert $page) => $page
                ->component('Home')
                ->where('locale', 'en')
            );
    }

    public function test_switching_locale_to_hindi_persists_across_pages_and_portals(): void
    {
        $this->post('/locale', ['locale' => 'hi'])
            ->assertRedirect()
            ->assertSessionHas('locale', 'hi')
            ->assertCookie('app_locale', 'hi');

        $this->get('/')
            ->assertOk()
            ->assertSee('<html lang="hi"', false)
            ->assertSee('content="hi_IN"', false)
            ->assertInertia(fn (Assert $page) => $page
                ->component('Home')
                ->where('locale', 'hi')
            );

        $admin = User::create([
            'name' => 'Admin User',
            'email' => 'admin-i18n@example.com',
            'password' => Hash::make('secret123'),
            'role' => 'admin',
            'is_active' => true,
        ]);

        $this->actingAs($admin)
            ->get('/admin')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Dashboard')
                ->where('locale', 'hi')
            );

        // Switch back to English
        $this->post('/locale', ['locale' => 'en'])
            ->assertRedirect()
            ->assertSessionHas('locale', 'en');

        $this->get('/')
            ->assertOk()
            ->assertSee('<html lang="en"', false)
            ->assertInertia(fn (Assert $page) => $page
                ->component('Home')
                ->where('locale', 'en')
            );
    }

    public function test_locale_endpoint_rejects_unsupported_languages(): void
    {
        $this->post('/locale', ['locale' => 'fr'])
            ->assertSessionHasErrors('locale');
    }

    public function test_hindi_dictionary_covers_all_ui_keys_without_duplicates_or_placeholder_mismatches(): void
    {
        $hiPath = resource_path('js/i18n/hi.ts');
        $hiContent = file_get_contents($hiPath);
        $this->assertNotFalse($hiContent);

        preg_match_all('/^\s*"((?:[^"\\\\]|\\\\.)+)"\s*:\s*"((?:[^"\\\\]|\\\\.)*)"\s*,?/m', $hiContent, $matches, PREG_SET_ORDER);

        $hiKeys = [];
        $duplicates = [];
        $placeholderMismatches = [];

        foreach ($matches as $m) {
            $key = str_replace('\\"', '"', $m[1]);
            $val = str_replace('\\"', '"', $m[2]);

            if (array_key_exists($key, $hiKeys)) {
                $duplicates[] = $key;
            }
            $hiKeys[$key] = $val;

            preg_match_all('/:[a-zA-Z_]+/', $key, $kp);
            preg_match_all('/:[a-zA-Z_]+/', $val, $vp);
            $kParams = array_unique($kp[0]);
            $vParams = array_unique($vp[0]);
            sort($kParams);
            sort($vParams);

            if ($kParams !== $vParams) {
                $placeholderMismatches[] = "{$key} (EN=[".implode(',', $kParams).'] vs HI=['.implode(',', $vParams).'])';
            }
        }

        $this->assertSame([], $duplicates, 'Duplicate keys found in hi.ts: '.implode(', ', $duplicates));
        $this->assertSame([], $placeholderMismatches, 'Placeholder mismatches in hi.ts: '.implode(', ', $placeholderMismatches));

        $missing = [];
        $iterator = new \RecursiveIteratorIterator(
            new \RecursiveDirectoryIterator(resource_path('js'))
        );

        foreach ($iterator as $file) {
            if (! $file->isFile()) {
                continue;
            }
            $path = $file->getPathname();
            if (! preg_match('/\.(ts|tsx)$/', $path) || str_ends_with($path, 'i18n'.DIRECTORY_SEPARATOR.'hi.ts')) {
                continue;
            }

            $content = file_get_contents($path);
            if ($content === false) {
                continue;
            }

            preg_match_all('/(?<![a-zA-Z0-9_])t\(\s*(?:"((?:[^"\\\\]|\\\\.)+)"|\'((?:[^\'\\\\]|\\\\.)+)\')/', $content, $tMatches, PREG_SET_ORDER);
            foreach ($tMatches as $tm) {
                $usedKey = $tm[1] !== ''
                    ? str_replace('\\"', '"', $tm[1])
                    : str_replace("\\'", "'", $tm[2]);

                if (! array_key_exists($usedKey, $hiKeys)) {
                    $missing[] = basename($path).': '.$usedKey;
                }
            }
        }

        $this->assertSame([], array_values(array_unique($missing)), 'Missing Hindi translations in hi.ts: '.implode(' | ', array_unique($missing)));
    }

    public function test_bilingual_cms_fields_persist_and_fallback_cleanly(): void
    {
        $admin = User::create([
            'name' => 'Admin i18n',
            'email' => 'admin-cms-hi@example.com',
            'password' => Hash::make('secret123'),
            'role' => 'admin',
            'is_active' => true,
        ]);

        $this->actingAs($admin)
            ->post('/admin/events', [
                'title' => 'Sharad Purnima Mahotsav',
                'title_hi' => 'शरद पूर्णिमा महोत्सव',
                'category' => 'Festival',
                'summary' => 'Full moon night kirtan and prasad.',
                'summary_hi' => 'पूर्णिमा कीर्तन एवं प्रसाद वितरण।',
                'event_date' => now()->addDays(10)->toDateString(),
                'venue' => 'Hanuman Dham Courtyard',
                'venue_hi' => 'हनुमान धाम प्रांगण',
                'status' => 'upcoming',
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('events', [
            'title' => 'Sharad Purnima Mahotsav',
            'title_hi' => 'शरद पूर्णिमा महोत्सव',
            'venue_hi' => 'हनुमान धाम प्रांगण',
        ]);

        $this->post('/locale', ['locale' => 'hi'])->assertRedirect();

        $this->get('/events')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Events/Index')
                ->where('locale', 'hi')
                ->where('upcomingEvents.0.title_hi', 'शरद पूर्णिमा महोत्सव')
            );
    }
}
