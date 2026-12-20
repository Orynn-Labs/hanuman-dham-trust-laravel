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
}
