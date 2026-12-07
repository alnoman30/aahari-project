<?php

namespace App\Http\Controllers;

use App\Models\Reservation;
use Illuminate\Http\Request;

class ReservationController extends Controller
{
    public function index(Request $request)
    {
        return Reservation::where('user_id', $request->user()->id)->latest('id')->get();
    }

    // Guests can book too; a logged-in customer gets the booking on their profile.
    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'nullable|email|max:255',
            'phone' => 'required|string|max:30',
            'date' => 'required|date_format:Y-m-d|after_or_equal:today',
            'time' => 'required|date_format:H:i',
            'guests' => 'required|integer|min:1|max:50',
            'message' => 'nullable|string|max:1000',
        ], ['date.after_or_equal' => 'Please pick today or a later date.']);

        $reservation = Reservation::create($data + [
            'user_id' => $request->user('sanctum')?->id,
            'status' => 'pending',
        ]);

        return response()->json($reservation->fresh(), 201);
    }
}
