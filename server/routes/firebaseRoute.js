const router = require("express").Router();
const { sendFirebaseNotification, registerToken, sendToUsers, sendToRole, broadcast } = require("../controllers/firebaseController")




router.post("/send-notification", sendFirebaseNotification)

// Token registration route
router.post('/register-token', registerToken);

// Notification sending routes (admin only)
//   router.post('/send-to-users',authenticate,isAdmin,sendToUsers );
router.post('/send-to-users', sendToUsers);

router.post('/send-to-role', sendToRole);

router.post('/broadcast', broadcast);


module.exports = router