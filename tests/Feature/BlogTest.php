<?php

namespace Tests\Feature;

use App\Models\BlogPost;
use App\Models\User;
use Database\Seeders\BlogPostSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class BlogTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_blog_index_lists_published_posts(): void
    {
        $this->seed(BlogPostSeeder::class);

        $this->get('/blog')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Blog/Index')
                ->has('posts', BlogPost::query()->published()->count())
                ->has('categories')
                ->has('featured')
                ->where('stats.posts', BlogPost::query()->published()->count())
            );
    }

    public function test_public_blog_post_renders_content_and_related_posts(): void
    {
        $this->seed(BlogPostSeeder::class);

        $post = BlogPost::query()->published()->latestFirst()->firstOrFail();

        $this->get("/blog/{$post->slug}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Blog/Show')
                ->where('post.slug', $post->slug)
                ->where('post.title', $post->title)
                ->where('post.content', $post->content)
                ->has('related')
            );
    }

    public function test_unpublished_posts_are_not_visible(): void
    {
        $post = BlogPost::query()->create([
            'title' => 'Draft essay',
            'slug' => 'draft-essay',
            'category' => 'ai-agents',
            'excerpt' => 'A draft that should never be public.',
            'content' => str_repeat('Draft content. ', 20),
            'author_name' => 'Deepak Bagada',
            'read_time' => 4,
            'is_published' => false,
            'published_at' => null,
        ]);

        $this->get("/blog/{$post->slug}")->assertNotFound();

        $this->get('/blog')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->has('posts', 0));
    }

    public function test_sitemap_includes_blog_index_and_posts(): void
    {
        $this->seed(BlogPostSeeder::class);

        $post = BlogPost::query()->published()->firstOrFail();

        $this->get('/sitemap.xml')
            ->assertOk()
            ->assertSee(url('/blog'), false)
            ->assertSee(url("/blog/{$post->slug}"), false);
    }

    public function test_admin_can_create_update_and_delete_blog_posts(): void
    {
        $admin = User::factory()->create(['role' => User::ROLE_ADMIN]);

        $this->actingAs($admin)
            ->get('/admin/blogs')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Blogs/Index')
                ->has('posts')
                ->has('categories')
            );

        $this->actingAs($admin)
            ->post('/admin/blogs', [
                'title' => 'Shipping reliable agents',
                'slug' => '',
                'category' => 'agentic-websites',
                'excerpt' => 'A practical guide to production reliability.',
                'content' => str_repeat('Reliable agents need evaluation, guardrails and ownership. ', 5),
                'author_name' => 'Deepak Bagada',
                'author_role' => 'Founder, SaaSNext',
                'read_time' => 7,
                'tags' => 'Agents, Reliability, Production',
                'is_featured' => true,
                'is_published' => true,
                'published_at' => null,
                'meta_title' => '',
                'meta_description' => '',
            ])
            ->assertRedirect();

        $post = BlogPost::query()->where('slug', 'shipping-reliable-agents')->firstOrFail();

        $this->assertTrue($post->is_published);
        $this->assertNotNull($post->published_at);
        $this->assertSame(['Agents', 'Reliability', 'Production'], $post->tags);

        $this->actingAs($admin)
            ->post("/admin/blogs/{$post->id}", [
                'title' => 'Shipping reliable agents — updated',
                'slug' => $post->slug,
                'category' => $post->category,
                'excerpt' => $post->excerpt,
                'content' => $post->content,
                'author_name' => $post->author_name,
                'author_role' => $post->author_role,
                'read_time' => 9,
                'tags' => 'Agents, Reliability',
                'is_featured' => false,
                'is_published' => false,
                'published_at' => $post->published_at?->format('Y-m-d\TH:i'),
                'meta_title' => 'Shipping reliable agents',
                'meta_description' => 'How to make agents dependable.',
            ])
            ->assertRedirect();

        $post->refresh();

        $this->assertSame('Shipping reliable agents — updated', $post->title);
        $this->assertSame(9, $post->read_time);
        $this->assertFalse($post->is_published);

        $this->actingAs($admin)
            ->delete("/admin/blogs/{$post->id}")
            ->assertRedirect();

        $this->assertDatabaseMissing('blog_posts', ['id' => $post->id]);
    }

    public function test_guests_and_clients_cannot_manage_blogs(): void
    {
        $this->get('/admin/blogs')->assertRedirect('/login');

        $client = User::factory()->create(['role' => User::ROLE_CLIENT]);

        $this->actingAs($client)->get('/admin/blogs')->assertForbidden();
    }
}
