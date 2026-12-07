<?php

namespace Database\Seeders;

use App\Models\Banner;
use App\Models\Category;
use App\Models\Charge;
use App\Models\Chef;
use App\Models\Coupon;
use App\Models\Product;
use App\Models\Setting;
use App\Models\User;
use Illuminate\Database\Seeder;

// Fills an empty database with the first admin and a starter menu.
// It is safe to run again: anything that already exists is left alone.
class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->users();
        $this->settings();

        if (Category::exists()) {
            return; // the menu was already created (or edited by an admin)
        }

        $this->menu();
        $this->website();
    }

    protected function users(): void
    {
        // The first admin. Set ADMIN_EMAIL and ADMIN_PASSWORD before the first deploy.
        User::firstOrCreate(
            ['email' => env('ADMIN_EMAIL', 'admin@aahari.com')],
            ['name' => 'Admin', 'password' => env('ADMIN_PASSWORD', 'admin12345'), 'phone' => '01700000000', 'role' => 'admin'],
        );
    }

    protected function settings(): void
    {
        $defaults = [
            'site_name' => 'Aahari',
            'tagline' => 'Cooked this morning, at your door tonight.',
            'about_title' => 'A kitchen that cooks like home',
            'about_text' => 'We started with one small kitchen and a simple idea: cook with fresh ingredients every single day and never cut corners. Today our chefs still prepare every order by hand, from the spice mix to the last garnish.',
            'about_image' => $this->photo('photo-1517248135467-4c7edcad34c4', 1000),
            'reserve_image' => $this->photo('photo-1414235077428-338989a2e8c0', 1800),
            'phone' => '+880 1700-000000',
            'email' => 'hello@aahari.com',
            'address' => 'House 12, Road 5, Dhanmondi, Dhaka',
            'opening_hours' => 'Every day, 11:00 AM – 11:00 PM',
            'facebook' => '',
            'instagram' => '',
        ];

        foreach ($defaults as $key => $value) {
            Setting::firstOrCreate(['key' => $key], ['value' => $value]);
        }
    }

    protected function menu(): void
    {
        $categories = [];
        foreach ([
            'Burgers' => 'photo-1568901346375-23c9450c58cd',
            'Pizza' => 'photo-1565299624946-b28f40a0ae38',
            'Rice & Biryani' => 'photo-1504674900247-0877df9cc836',
            'Pasta' => 'photo-1563379926898-05f4575a45d8',
            'Salads' => 'photo-1512621776951-a57141f2eefd',
            'Desserts' => 'photo-1565958011703-44f9829ba187',
            'Drinks' => 'photo-1544145945-f90425340c7e',
        ] as $name => $photo) {
            $categories[$name] = Category::create(['name' => $name, 'image' => $this->photo($photo, 400)])->id;
        }

        // [category, name, price, offer price, photo, description, featured]
        $dishes = [
            ['Burgers', 'Classic Beef Burger', 320, null, 'photo-1568901346375-23c9450c58cd', 'Flame-grilled beef patty, cheddar, lettuce, tomato and our house sauce in a toasted brioche bun.', true],
            ['Burgers', 'Crispy Chicken Burger', 280, 250, 'photo-1550547660-d9450f859349', 'Buttermilk fried chicken thigh, pickles and garlic mayo.', true],
            ['Burgers', 'Double Cheese Smash', 420, null, 'photo-1553979459-d2229ba7433b', 'Two smashed beef patties with double cheese and caramelised onion.', false],
            ['Pizza', 'Margherita Pizza', 550, null, 'photo-1565299624946-b28f40a0ae38', 'San Marzano tomato, fresh mozzarella and basil on a hand-stretched base.', true],
            ['Pizza', 'BBQ Chicken Pizza', 690, 620, 'photo-1513104890138-7c749659a591', 'Smoky BBQ chicken, red onion, capsicum and mozzarella.', false],
            ['Rice & Biryani', 'Chicken Biryani', 260, null, 'photo-1504674900247-0877df9cc836', 'Fragrant basmati rice slow-cooked with spiced chicken, served with raita.', true],
            ['Rice & Biryani', 'Beef Tehari', 240, null, 'photo-1512058564366-18510be2db19', 'Old Dhaka style tehari with tender beef and mustard oil.', false],
            ['Pasta', 'Creamy Alfredo Pasta', 380, null, 'photo-1563379926898-05f4575a45d8', 'Fettuccine in parmesan cream sauce with grilled chicken and mushroom.', true],
            ['Pasta', 'Spicy Arrabbiata', 340, 299, 'photo-1551183053-bf91a1d81141', 'Penne tossed in a fiery tomato, garlic and chilli sauce.', false],
            ['Salads', 'Grilled Chicken Salad', 290, null, 'photo-1512621776951-a57141f2eefd', 'Mixed greens, grilled chicken, cherry tomato and honey-mustard dressing.', false],
            ['Salads', 'Garden Bowl', 240, null, 'photo-1546069901-ba9599a7e63c', 'Seasonal vegetables, chickpeas, avocado and tahini.', false],
            ['Desserts', 'Chocolate Lava Cake', 220, null, 'photo-1565958011703-44f9829ba187', 'Warm chocolate cake with a molten centre and vanilla ice cream.', true],
            ['Desserts', 'Classic Pancakes', 190, 160, 'photo-1567620905732-2d1ec7ab7445', 'Fluffy pancakes with maple syrup and fresh berries.', false],
            ['Drinks', 'Fresh Lemon Mint', 120, null, 'photo-1544145945-f90425340c7e', 'Fresh lemon, mint and a hint of ginger over ice.', false],
            ['Drinks', 'Mango Lassi', 150, null, 'photo-1553530666-ba11a7da3888', 'Thick yoghurt lassi blended with ripe mango.', false],
        ];

        foreach ($dishes as [$category, $name, $price, $offer, $photo, $description, $featured]) {
            Product::create([
                'category_id' => $categories[$category],
                'name' => $name,
                'price' => $price,
                'discount_price' => $offer,
                'image' => $this->photo($photo),
                'description' => $description,
                'is_featured' => $featured,
                'is_available' => true,
            ]);
        }

        Coupon::create(['code' => 'WELCOME10', 'type' => 'percent', 'value' => 10, 'min_order' => 300, 'is_active' => true]);
        Coupon::create(['code' => 'SAVE50', 'type' => 'fixed', 'value' => 50, 'min_order' => 500, 'is_active' => true]);

        Charge::create(['name' => 'Delivery charge', 'type' => 'fixed', 'amount' => 60, 'is_active' => true]);
        Charge::create(['name' => 'VAT (5%)', 'type' => 'percent', 'amount' => 5, 'is_active' => true]);
    }

    protected function website(): void
    {
        Banner::create(['title' => 'Dinner, cooked fresh and brought to your door', 'subtitle' => 'Order from the full menu. Most deliveries reach you in about 30 minutes.', 'image' => $this->photo('photo-1504674900247-0877df9cc836', 1200), 'button_text' => 'Order now', 'button_link' => '/menu']);
        Banner::create(['title' => 'Burgers straight off a real flame grill', 'subtitle' => 'Hand-pressed patties, toasted brioche and sauces made in house.', 'image' => $this->photo('photo-1568901346375-23c9450c58cd', 1200), 'button_text' => 'See burgers', 'button_link' => '/menu?category=1']);
        Banner::create(['title' => 'Pasta tossed to order, never reheated', 'subtitle' => 'Sauces start in the pan when your order comes in.', 'image' => $this->photo('photo-1563379926898-05f4575a45d8', 1200), 'button_text' => 'See pasta', 'button_link' => '/menu?category=4']);

        Chef::create(['name' => 'Arif Hossain', 'designation' => 'Head Chef', 'bio' => '15 years across Dhaka and Dubai kitchens.', 'image' => $this->photo('photo-1577219491135-ce391730fb2c', 600)]);
        Chef::create(['name' => 'Nusrat Jahan', 'designation' => 'Pastry Chef', 'bio' => 'Everything sweet on the menu is hers.', 'image' => $this->photo('photo-1583394293214-28ded15ee548', 600)]);
        Chef::create(['name' => 'Tanvir Ahmed', 'designation' => 'Grill Master', 'bio' => 'Looks after the flame and every patty on it.', 'image' => $this->photo('photo-1581299894007-aaa50297cf16', 600)]);
    }

    protected function photo(string $id, int $width = 800): string
    {
        return "https://images.unsplash.com/{$id}?auto=format&fit=crop&w={$width}&q=70";
    }
}
