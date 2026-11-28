

const signup = async(req,res)=>{
    res.status(200).json({ok:true, msg: 'signup route is working'})
}
const login = async(req,res)=>{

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