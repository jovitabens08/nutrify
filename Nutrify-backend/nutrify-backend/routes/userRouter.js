const express = require('express')
const router = express.Router()

const{Login,Register} = require('../controllers/userControllers');
const rateLimit = require('../middlewares/rateLimiter')

router.post("/login",rateLimit, Login)
router.post("/register",Register)

module.exports = router;