const { sendNotification, sendNotificationToUsers, sendNotificationToRole, broadcastNotification } = require("../service/notification")


const sendFirebaseNotification = async (req, res) => {
    try {
        const { title, body, token } = req.body

        await sendNotification(token, title, body)

        res.status(200).json({ message: "Notification send successfully ", success: true })
    } catch (error) {
        console.log(error);

        res.status(500).json({ message: "Error sending message", success: false })
    }
}


const registerToken = async (req, res) => {
    try {
        const { token, deviceInfo } = req.body;
        const userId = req.user.id; // Assuming you have auth middleware

        await FCMToken.findOneAndUpdate(
            { userId, 'deviceInfo.type': deviceInfo.type },
            { token, deviceInfo, isActive: true },
            { upsert: true, new: true }
        );

        res.json({ success: true });
    } catch (error) {
        console.error('Error registering token:', error);
        res.status(500).json({ error: 'Failed to register token' });
    }
}

const sendToUsers = async (req, res) => {
    try {

        const body = (
            ['user1Id', 'user2Id'],
            {
                title: 'New Message',
                body: 'You have a new message',
                data: {
                    type: 'message',
                    messageId: '123'
                }
            }
        )

        const { userIds, notification } = req.body;
        const result = await sendNotificationToUsers(userIds, notification);
        res.json(result);
    } catch (error) {
        console.error('Error sending notification:', error);
        res.status(500).json({ error: 'Failed to send notification' });
    }
}


const sendToRole = async (req, res) => {
    try {
        const body = (
            'admin',
            {
                title: 'System Alert',
                body: 'New user registration spike detected',
                data: {
                    type: 'alert',
                    severity: 'high'
                }
            }
        )


        const { role, notification } = req.body;
        const result = await sendNotificationToRole(role, notification);
        res.json(result);
    } catch (error) {
        console.error('Error sending notification:', error);
        res.status(500).json({ error: 'Failed to send notification' });
    }
}


const broadcast = async (req, res) => {
    try {
        const body = (
            {
                title: 'System Update',
                body: 'System maintenance scheduled for tomorrow',
                data: {
                    type: 'system',
                    action: 'maintenance'
                }
            }
        )
        const { notification } = req.body;
        const result = await   broadcastNotification(notification);
        res.json(result);
    } catch (error) {
        console.error('Error broadcasting notification:', error);
        res.status(500).json({ error: 'Failed to broadcast notification' });
    }
}

// sample example
const createOrder = async (req, res) => {
    try {
        // Create order logic
        const order = await Order.create(orderData);

        // Notify customer
        await notificationService.sendToUsers(
            [order.customerId],
            {
                title: 'Order Confirmed',
                body: `Order #${order.number} has been confirmed`,
                data: {
                    type: 'order',
                    orderId: order._id.toString(),
                    status: 'confirmed'
                }
            }
        );

        // Notify admins
        await notificationService.sendToRole(
            'admin',
            {
                title: 'New Order',
                body: `Order #${order.number} needs processing`,
                data: {
                    type: 'order',
                    orderId: order._id.toString(),
                    status: 'new'
                }
            }
        );
    } catch (error) {
        console.error('Error broadcasting notification:', error);
        res.status(500).json({ error: 'Failed to broadcast notification' });
    }
}


module.exports = {
    sendFirebaseNotification,
    registerToken,
    sendToUsers,
    sendToRole,
    broadcast

}