<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function getStats(Request $request)
    {
        $period = $request->query('period', 'all');
        $dateRange = $this->getDateRange($period);

        $applyRange = function ($q) use ($dateRange) {
            if ($dateRange['start']) {
                $q->where('created_at', '>=', $dateRange['start'])
                  ->where('created_at', '<=', $dateRange['end']);
            }
            return $q;
        };

        $statusBreakdown = $applyRange(Order::query())
            ->select('status', DB::raw('COUNT(*) as count'))
            ->groupBy('status')
            ->get()
            ->map(fn ($r) => ['status' => $r->status, 'count' => (int) $r->count])
            ->values();

        $dailyStats = $this->dailyStats($dateRange);

        $totals = $applyRange(Order::query())
            ->selectRaw('COUNT(*) as orders_count, COALESCE(SUM(total), 0) as revenue_sum')
            ->first();

        $bestSelling = OrderItem::whereHas('order', function ($q) use ($dateRange) {
                $q->where('status', '!=', 'cancelled');
                if ($dateRange['start']) {
                    $q->where('created_at', '>=', $dateRange['start'])->where('created_at', '<=', $dateRange['end']);
                }
            })
            ->select('product_id', DB::raw('SUM(quantity) as total_qty'), DB::raw('SUM(quantity * price) as total_rev'))
            ->groupBy('product_id')
            ->orderByDesc('total_qty')
            ->limit(5)
            ->get()
            ->load('product:id,name,image,price,sale_price,slug,stock')
            ->map(fn ($i) => [
                'product_id' => $i->product_id,
                'name' => $i->product?->name ?? $i->product_name,
                'image' => $i->product?->image,
                'qty_sold' => (int) $i->total_qty,
                'revenue' => round($i->total_rev, 2),
            ]);

        $outOfStock = Product::where('stock', '<=', 0)
            ->orderBy('updated_at', 'desc')
            ->limit(5)
            ->get(['id', 'name', 'image', 'stock', 'sku', 'slug']);

        $productCounts = Product::selectRaw(
            'COUNT(*) as total, COALESCE(SUM(stock <= 5), 0) as low_stock, COALESCE(SUM(stock <= 0), 0) as out_of_stock'
        )->first();

        $topCustomers = User::where('role', 'user')
            ->withCount(['orders' => function ($q) use ($dateRange) {
                $q->where('status', '!=', 'cancelled');
                if ($dateRange['start']) {
                    $q->where('created_at', '>=', $dateRange['start'])->where('created_at', '<=', $dateRange['end']);
                }
            }])
            ->withSum(['orders as total_spent' => function ($q) use ($dateRange) {
                $q->where('status', '!=', 'cancelled');
                if ($dateRange['start']) {
                    $q->where('created_at', '>=', $dateRange['start'])->where('created_at', '<=', $dateRange['end']);
                }
            }], 'total')
            ->having('orders_count', '>', 0)
            ->orderByDesc('orders_count')
            ->limit(5)
            ->get(['id', 'name', 'email'])
            ->map(fn ($u) => [
                'id' => $u->id,
                'name' => $u->name,
                'email' => $u->email,
                'orders_count' => (int) $u->orders_count,
                'total_spent' => round($u->total_spent ?? 0, 2),
            ]);

        $totalCustomersFiltered = $applyRange(User::where('role', 'user'))->count();

        return response()->json([
            'period' => $period,
            'total_orders' => (int) ($totals->orders_count ?? 0),
            'total_revenue' => round((float) ($totals->revenue_sum ?? 0), 2),
            'total_products' => (int) ($productCounts->total ?? 0),
            'total_customers' => (int) $totalCustomersFiltered,
            'total_customers_global' => (int) User::where('role', 'user')->count(),
            'low_stock_products' => (int) ($productCounts->low_stock ?? 0),
            'out_of_stock_products' => (int) ($productCounts->out_of_stock ?? 0),
            'best_selling' => $bestSelling,
            'out_of_stock' => $outOfStock,
            'top_customers' => $topCustomers,
            'status_breakdown' => $statusBreakdown,
            'daily_stats' => $dailyStats,
            'periods' => [
                'today' => 'Today',
                'yesterday' => 'Yesterday',
                'last_7_days' => 'Last 7 Days',
                'last_month' => 'Last Month',
                'last_year' => 'Last Year',
                'year_to_date' => 'Year to Date',
                'all_time' => 'All Time',
            ]
        ]);
    }

    /**
     * Last 7 days of order counts in a single grouped query.
     * The per-day whereDate() version scanned the whole orders table 7 times.
     */
    private function dailyStats(array $dateRange)
    {
        $days = collect(range(6, 0))->map(fn ($i) => now()->subDays($i)->toDateString());

        $query = Order::query()->whereBetween('created_at', [
            now()->subDays(6)->startOfDay(),
            now()->endOfDay(),
        ]);

        if ($dateRange['start']) {
            $query->whereBetween('created_at', [$dateRange['start'], $dateRange['end']]);
        }

        $rows = $query
            ->selectRaw('DATE(created_at) as day, COUNT(*) as orders, COALESCE(SUM(total), 0) as revenue')
            ->groupBy('day')
            ->get()
            ->keyBy('day');

        return $days->map(function ($day) use ($rows) {
            $row = $rows->get($day);

            return [
                'date' => $day,
                'orders' => (int) ($row->orders ?? 0),
                'revenue' => round((float) ($row->revenue ?? 0), 2),
            ];
        });
    }

    private function getDateRange(string $period): array
    {
        $now = now();
        
        switch ($period) {
            case 'today':
                return ['start' => $now->copy()->startOfDay(), 'end' => $now->copy()->endOfDay()];
            case 'yesterday':
                return ['start' => $now->copy()->subDay()->startOfDay(), 'end' => $now->copy()->subDay()->endOfDay()];
            case 'last_7_days':
                return ['start' => $now->copy()->subDays(7)->startOfDay(), 'end' => $now->copy()->endOfDay()];
            case 'last_30_days':
                return ['start' => $now->copy()->subDays(30)->startOfDay(), 'end' => $now->copy()->endOfDay()];
            case 'last_3_months':
                return ['start' => $now->copy()->subMonths(3)->startOfDay(), 'end' => $now->copy()->endOfDay()];
            case 'last_6_months':
                return ['start' => $now->copy()->subMonths(6)->startOfDay(), 'end' => $now->copy()->endOfDay()];
            case 'last_360_days':
                return ['start' => $now->copy()->subDays(360)->startOfDay(), 'end' => $now->copy()->endOfDay()];
            case 'this_year':
                return ['start' => $now->copy()->startOfYear(), 'end' => $now->copy()->endOfDay()];
            case 'last_year':
                return ['start' => $now->copy()->subYear()->startOfYear(), 'end' => $now->copy()->subYear()->endOfYear()];
            case 'all_time':
            default:
                if (str_starts_with($period, 'custom_')) {
                    [, $start, $end] = explode('_', $period, 3);
                    if ($start && $end) {
                        return ['start' => $start, 'end' => $end . ' 23:59:59'];
                    }
                }
                return ['start' => null, 'end' => null];
        }
    }
}
