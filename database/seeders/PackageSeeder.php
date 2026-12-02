<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class PackageSeeder extends Seeder
{
    public function run(): void
    {
        $offers = config('offers');

        $rows = [$this->toRow($offers['audit'], 'Start Here')];

        foreach ($offers['categories'] as $category) {
            foreach ($category['tiers'] as $tier) {
                $rows[] = $this->toRow($tier, $category['label']);
            }
        }

        foreach ($offers['addons'] as $addon) {
            $rows[] = $this->toRow($addon, 'Add-ons');
        }

        DB::table('packages')->delete();
        DB::table('packages')->insert($rows);
    }

    /**
     * @param  array<string, mixed>  $offer
     * @return array<string, mixed>
     */
    private function toRow(array $offer, string $category): array
    {
        return [
            'category' => $category,
            'title' => $offer['title'],
            'price' => $offer['price'],
            'price_usd' => $offer['price_usd'],
            'description' => $offer['description'],
            'timeline' => $offer['timeline'],
            'outcome' => $offer['outcome'],
            'features' => json_encode($offer['features']),
            'cta' => $offer['cta'],
            'popular' => (bool) ($offer['popular'] ?? false),
            'sort_order' => (int) ($offer['sort_order'] ?? 0),
            'created_at' => now(),
            'updated_at' => now(),
        ];
    }
}
