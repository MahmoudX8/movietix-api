const pool = require("../config/dbConfig");

const getMovies = async(req,res) =>{
    const {search , genre} = req.query;
    try {
        let rows = [];
        if(search){
            [rows] = await pool.query(`SELECT * FROM movies WHERE is_active= true AND title LIKE ?`,[`%${search.trim()}%`]);
        }
        else if(genre){
            [rows] = await pool.query(`SELECT * FROM movies WHERE genre = ? AND is_active = true`,[genre]);
        }else{
            [rows] = await pool.query(`SELECT * FROM movies WHERE is_active = true`);
        }
        if(rows.length == 0) return res.status(404).json({ok: false, msg: "No movies found"});
        res.status(200).json({ok: true, msg: "movies fetched successfully", rows});
    } catch (error) {
        res.status(500).json({ok: false, msg: "server error"});
    }
}
const getMovieById = async (req,res)=>{
    const id = req.params.id;
    try {
        const [result] = await pool.query(`SELECT * FROM movies WHERE id = ?`,[id]);
        if(result.length == 0 || !result) return res.status(404).json({ok: false, msg: "Not found movie"});
        const fetchedMovie = result[0];
        res.status(200).json({ok: true, msg: "movie fetched successfully", fetchedMovie});
    }catch (error) {
        res.status(500).json({ok: false, msg: "server error"});
    }
}
// for user
const getCinemasForMovie = async (req,res)=>{
    try {
        const [result] = await pool.query(`SELECT * FROM cinemas`);
        if(result.length == 0 || !result) return res.status(404).json({ok: false, msg: "Not found any cinema"});
        res.status(200).json({ok: true, msg: "cinemas fetched successfully", result});
    }catch (error) {
        res.status(500).json({ok: false, msg: "server error"});
    }
}
const getShowtimesForMovie = async (req,res)=>{
    const movieId = req.params.id;
    const cinemaId = req.params.cinemaId;
    try {
        const [result] = await pool.query(`SELECT st.id, st.starts_at, st.price, m.title, h.name AS hall_name FROM showtimes st JOIN halls h  ON h.id = st.hall_id JOIN movies m ON m.id = st.movie_id WHERE h.cinema_id = ? AND st.movie_id = ? AND st.starts_at > NOW() ORDER BY st.starts_at`,[cinemaId, movieId]);
        if(result.length == 0 || !result) return res.status(404).json({ok: false, msg: "Not found movie"});
        res.status(200).json({ok: true, msg: "showtimes fetched successfully", result});
    }catch (error) {
        res.status(500).json({ok: false, msg: "server error"});
    }
}
const getSeatsForMovie = async (req,res)=>{
    const showtimeId = req.params.showtimeId;
    try {
        const [rows] = await pool.query(`SELECT s.id, s.row_label, s.seat_number, h.name AS hall_name, (bs.id IS NOT NULL) AS is_taken FROM showtimes st JOIN halls h ON h.id = st.hall_id JOIN seats s ON s.hall_id = h.id LEFT JOIN booking_seats bs ON bs.seat_id = s.id AND bs.showtime_id = st.id WHERE st.id = ? ORDER BY s.row_label, s.seat_number`,[showtimeId]);
        if(rows.length == 0 || !rows) return res.status(404).json({ok: false, msg: "Not found seats"});
        res.status(200).json({ok: true, msg: "seats fetched successfully", rows});
    }catch (error) {
        console.log(error)
        res.status(500).json({ok: false, msg: "server error"});
    }
}
// for admin
const addNewMovie = async(req,res)=>{
    try {
        const {title , description, duration, genre, date} = req.body;
        if(!title || !description || !duration || !genre || !date ) return res.status(400).json({ok: false, msg: "All fields have to be filled"});
        const [result] = await pool.query(`INSERT INTO movies(title, description, genre, duration_minutes, release_date, is_active) VALUES(?,?,?,?,?,true)`,[title, description, genre,duration, date]);
        const movieId = result.insertId;
        res.status(201).json({ok:true, msg:"New movie added successfully", id:movieId});
    } catch (error) {
        res.status(500).json({ok: false, msg: "server error"});
    }
}
const addShowtimesForMovie = async(req,res)=>{
    try {
        const movieId = req.params.id;
        const {showimeDataArray} = req.body;
        if(!Array.isArray(showimeDataArray) || showimeDataArray.length == 0 ) return res.status(400).json({ok: false, msg: "You have to enter at least one showtime"});
        for (let i = 0; i < showimeDataArray.length; i++) {
            const {h_id, starts_at, price} = showimeDataArray[i];
            const [result] = await pool.query(`INSERT INTO showtimes(movie_id, hall_id, starts_at, price) VALUES(?,?,?,?)`,[movieId, h_id, starts_at,price]);
            result.insertId;
        }
        res.status(201).json({ok:true, msg:"showtimes added successfully"});
    } catch (error) {
        res.status(500).json({ok: false, msg: "server error"});
    } 
}
const editMovieCondition = async(req,res)=>{
    try {
        const {is_active} = req.body;
        const id = req.params.id;
        const [result] = await pool.query(`UPDATE movies SET is_active = ? WHERE id = ?`,[is_active, id]);
        if(result.affectedRows == 0) return res.status(400).json({ok: false, msg: "Can't change movie's condition now"});
        res.status(201).json({ok: true, msg: "Movie condition has been changed"});
    } catch (error) {
        res.status(500).json({ok: false, msg: "server error"});
    }
}
module.exports = {
    getMovies,
    getMovieById,
    getCinemasForMovie,
    getShowtimesForMovie,
    getSeatsForMovie,
    addNewMovie,
    addShowtimesForMovie,
    editMovieCondition

}