const pool = require("../config/dbConfig");

const bookTicket = async (req,res)=>{
    const conn = await pool.getConnection();
    try {
        const userId = req.user.id;
        const showtimeId = req.params.showtimeId; 
        const {seatsIds} = req.body;
        console.log(seatsIds);
        if(!seatsIds || seatsIds.length == 0 ) return res.status(401).json({ok: false, msg: "you should at least pick one seat"});
        const totalSeats = seatsIds.length;
        const [details] = await conn.query(`SELECT m.title AS movie_title, h.name AS hall_name, st.starts_at, st.price FROM showtimes st JOIN halls h ON h.id = st.hall_id JOIN movies m ON m.id = st.movie_id WHERE st.id = ?`,[Number(showtimeId)]);
        if(details.length == 0) return res.status(401).json({ok: false, msg: "couldn't get booking details"});
        const bookingDetails = details[0];
        const totalPrice = totalSeats * Number(bookingDetails.price);
        
        await conn.beginTransaction();
        const [booking] = await conn.query(`INSERT INTO bookings(user_id, showtime_id, status, total_amount, expires_at) VALUES(?, ?, 'pending', ?, NOW() + INTERVAL 10 MINUTE)`,[userId, showtimeId, totalPrice]);
        if(details.length == 0 || !details) return res.status(409).json({ok: false, msg: "seats are taken"});
        const booking_id = booking.insertId;
        
        const rows = seatsIds.map((seatId) => [booking_id ,showtimeId, seatId]);
        await conn.query(`INSERT INTO booking_seats (booking_id, showtime_id, seat_id) VALUES ?`,[rows]);
        await conn.commit();

        res.status(201).json({
            ok: true, 
            bookingDetails: {
            booking_id: booking_id,
            movie_title: bookingDetails.movie_title,
            hall_name: bookingDetails.hall_name,
            starts_at: bookingDetails.starts_at,
            num_of_tickets: totalSeats,
            total_price: totalPrice,
            status: "pending"},
            msg: "booking has been reserved sucessfully"});
    } catch (error) {
        conn.rollback();
        console.log("server error: ", error);
        res.status(500).json({ok: false, msg: "server error"});
    }finally{
        conn.release();
    }
}

module.exports = {
    bookTicket,
}