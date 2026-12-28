module.exports = (req,res)=>{ req.body={...(req.body||{}),action:"ad"}; return require("./referral.js")(req,res); };
