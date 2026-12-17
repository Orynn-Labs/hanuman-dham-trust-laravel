<?php

namespace Tests\Feature;

use App\Support\TrustCatalog;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class TrustSiteTest extends TestCase
{
    use RefreshDatabase;

    public function test_all_public_inertia_routes_render_successfully(): void
    {
        $this->get('/')
            ->assertOk()
            ->assertSee(TrustCatalog::TRUST_NAME)
            ->assertSee('application/ld+json')
            ->assertInertia(fn (Assert $page) => $page->component('Home'));

        $this->get('/about')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('About'));

        $this->get('/programs')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('Programs/Index'));

        $this->get('/programs/nitya-pooja-hanuman-chalisa')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Programs/Show')
                ->where('slug', 'nitya-pooja-hanuman-chalisa')
            );

        $this->get('/programs/non-existent-program')->assertNotFound();

        $this->get('/transparency')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('Transparency'));

        $this->get('/donate?amount=2500&cause=Gau+Seva')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Donate')
                ->where('initialAmount', 2500)
                ->where('initialCause', 'Gau Seva')
            );

        $this->get('/contact')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('Contact'));
    }

    public function test_seo_sitemap_and_robots_endpoints_return_valid_output(): void
    {
        $this->get('/robots.txt')
            ->assertOk()
            ->assertHeader('Content-Type', 'text/plain; charset=UTF-8')
            ->assertSee('Sitemap:')
            ->assertSee('/sitemap.xml');

        $this->get('/sitemap.xml')
            ->assertOk()
            ->assertHeader('Content-Type', 'application/xml; charset=UTF-8')
            ->assertSee('/programs/annadan-bhandara-seva')
            ->assertSee('/transparency');
    }

    public function test_contact_inquiry_is_validated_and_saved(): void
    {
        $this->post('/contact', [
            'name' => 'Ramesh Sharma',
            'phone' => '+91 98111 22233',
            'email' => 'ramesh@example.com',
            'interest' => 'Volunteer for Seva / Bhandara',
            'message' => 'I would like to volunteer for Tuesday Bhandara.',
        ])
            ->assertRedirect()
            ->assertSessionHas('success');

        $this->assertDatabaseHas('inquiries', [
            'email' => 'ramesh@example.com',
            'name' => 'Ramesh Sharma',
        ]);
    }

    public function test_donation_pledge_is_validated_and_saved(): void
    {
        $this->post('/donate/pledge', [
            'amount' => 2500,
            'frequency' => 'One-Time',
            'cause' => 'Annadan & Mangalwar Bhandara Seva',
        ])
            ->assertRedirect()
            ->assertSessionHas('pledge');

        $this->assertDatabaseHas('donation_pledges', [
            'amount' => 2500,
            'frequency' => 'One-Time',
            'cause' => 'Annadan & Mangalwar Bhandara Seva',
        ]);
    }
}
