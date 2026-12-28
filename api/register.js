module.exports = (req,res)=>{ req.body={...(req.body||{}),action:"register"}; return require("./referral.js")(req,res); };
