const jwt = require("jsonwebtoken");
const pool = require("../config/dbConfig");
const bcrypt = require("bcrypt");

const signup = async(req,res)=>{
    try {
        const {name, email, password} = req.body;
        if(!name || !email || !password) return res.status(400).json({ok: false, msg: "All fields have to be filled"});
        const cleanEmail = email.trim().toLowerCase();
        const [rows] = await pool.query(`SELECT * FROM users WHERE email = ?`,[cleanEmail]);
        if(rows.length > 0 ) return res.status(409).json({ok: false, msg: "User already exist"});
        const hashedPass = await bcrypt.hash(password.trim() , 10);
        const [newUser] = await pool.query(`INSERT INTO users(name, email, password, role) VALUES (?,?,?,?)`,[name, cleanEmail, hashedPass, "user"]);
        const id = newUser.insertId;
        const accessToken = jwt.sign({
            userInfo: {id: id, role: newUser.role}},
            process.env.ACCESS_TOKEN_SECRET,
            {expiresIn: "15m"}
        );
        const refreshToken = jwt.sign({
            userInfo: {id: id, role: newUser.role}},
            process.env.REFRESH_TOKEN_SECRET,
            {expiresIn: "7d"}
        );
        res.cookie("jwt",refreshToken,{
            secure: true,
            httpOnly: true,
            sameSite: "strict",
            maxAge: 7 * 24 * 60 * 60 * 1000
        });
        res.status(200).json({ok: true, msg: "signed up successfully", accessToken, role: newUser.role, name, id});   
    } catch (error) {
        res.status(500).json({
            ok: false,
            msg: "server error"
        })   
    }
}
const login = async(req,res)=>{
    try {
        const {email, password} = req.body;
        if(!email || !password) return res.status(400).json({ok: false, msg: "All fields have to be filled"});
        const cleanEmail = email.trim().toLowerCase();
        const [rows] = await pool.query(`SELECT * FROM users where email = ?`,[cleanEmail]);
        if(rows.length == 0 || !rows) return res.status(404).json({ok: false, msg: "Not found user"});
        const user = rows[0];
        const isMatchPass = await bcrypt.compare(password ,user.password);
        if(!isMatchPass) return res.status(400).json({ok: false, msg: "Wrong password"});
        const id = user.id;
        const name = user.name;
        const role = user.role;
        const accessToken = jwt.sign({
            userInfo: {id: user.id, role: user.role}},
            process.env.ACCESS_TOKEN_SECRET,
            {expiresIn: "15m"}
        );
        const refreshToken = jwt.sign({
            userInfo: {id: user.id, role: user.role}},
            process.env.REFRESH_TOKEN_SECRET,
            {expiresIn: "7d"}
        );
        res.cookie("jwt",refreshToken,{
            secure: true,
            httpOnly: true,
            sameSite: "strict",
            maxAge: 7 * 24 * 60 * 60 * 1000
        });
        res.status(200).json({ok: true, msg: "logged in successfully", accessToken, role, name, id});   
    } catch (error) {
        console.log(error);
        res.status(500).json({
            ok: false,
            msg: "server error"
        })   
    }

}
const verifyotp = async(req,res)=>{

}
const logout = async(req,res)=>{

}
const me = async(req,res)=>{
    
}
module.exports = {
    signup,
    login,
    logout,
    verifyotp,
    me
};