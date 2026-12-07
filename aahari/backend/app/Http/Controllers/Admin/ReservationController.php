<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Reservation;
use Illuminate\Http\Request;

class ReservationController extends Controller
{
    public function index()
    {
        return Reservation::latest('id')->limit(500)->get();
    }

    public function update(Request $request, int $id)
    {
        $data = $request->validate(['status' => 'required|in:pending,confirmed,cancelled']);
        $reservation = Reservation::findOrFail($id);
        $reservation->update($data);

        return $reservation;
    }

    public function destroy(int $id)
    {
        Reservation::findOrFail($id)->delete();

        return ['message' => 'Deleted'];
    }
}
