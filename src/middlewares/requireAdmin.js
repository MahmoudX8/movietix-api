
const requireAdmin = async(req,res,next)=>{
    const role = req.user.role;
    if(role != "admin") return res.status(403).json({ok: false, msg:"It's required to be an Admin"});
    next();
}

module.exports = requireAdmin;