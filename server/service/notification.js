// // const admin = require("firebase-admin");

// // // Path to your Firebase service account key
// // const serviceAccount = require("./utils/serviceAccountKey.json");

// // admin.initializeApp({
// //     credential: admin.credential.cert(serviceAccount),
// // });

// const FCMToken = require("../models/FCMTokenModel");
// const admin = require("../utils/firebase")

// const sendNotification = (token, title, body) => {
//     const message = {
//         notification: {
//             title: title,
//             body: body,
//         },
//         token: token,
//     };

//     admin
//         .messaging()
//         .send(message)
//         .then((response) => {
//             console.log("Successfully sent message:", response);
//         })
//         .catch((error) => {
//             console.log("Error sending message:", error);
//         });
// };


// class NotificationService {
//     async sendToUsers(userIds, notification) {
//         try {
//             const tokens = await FCMToken.find({
//                 userId: { $in: userIds },
//                 isActive: true
//             }).select('token');

//             if (!tokens.length) {
//                 console.log('No active tokens found for users');
//                 return { success: 0, failure: 0 };
//             }

//             const tokenStrings = tokens.map(t => t.token);
//             return await this.sendBatchNotifications(tokenStrings, notification);
//         } catch (error) {
//             console.error('Error sending to users:', error);
//             throw error;
//         }
//     }

//     async sendToRole(role, notification) {
//         try {
//             const tokens = await FCMToken.aggregate([
//                 {
//                     $lookup: {
//                         from: 'users',
//                         localField: 'userId',
//                         foreignField: '_id',
//                         as: 'user'
//                     }
//                 },
//                 {
//                     $match: {
//                         'user.role': role,
//                         isActive: true
//                     }
//                 },
//                 {
//                     $project: {
//                         token: 1
//                     }
//                 }
//             ]);

//             if (!tokens.length) {
//                 console.log(`No active tokens found for role: ${role}`);
//                 return { success: 0, failure: 0 };
//             }

//             const tokenStrings = tokens.map(t => t.token);
//             return await this.sendBatchNotifications(tokenStrings, notification);
//         } catch (error) {
//             console.error('Error sending to role:', error);
//             throw error;
//         }
//     }

//     async broadcast(notification) {
//         try {
//             let lastId = null;
//             const batchSize = 500;
//             let totalSuccess = 0;
//             let totalFailure = 0;

//             while (true) {
//                 const query = { isActive: true };
//                 if (lastId) {
//                     query._id = { $gt: lastId };
//                 }

//                 const tokens = await FCMToken.find(query)
//                     .sort('_id')
//                     .limit(batchSize)
//                     .select('token');

//                 if (!tokens.length) break;

//                 lastId = tokens[tokens.length - 1]._id;
//                 const tokenStrings = tokens.map(t => t.token);

//                 const result = await this.sendBatchNotifications(tokenStrings, notification);
//                 totalSuccess += result.success;
//                 totalFailure += result.failure;
//             }

//             return { success: totalSuccess, failure: totalFailure };
//         } catch (error) {
//             console.error('Error broadcasting:', error);
//             throw error;
//         }
//     }

//     async sendBatchNotifications(tokens, notification) {
//         try {
//             const message = {
//                 notification: {
//                     title: notification.title,
//                     body: notification.body
//                 },
//                 data: notification.data || {},
//                 tokens: tokens
//             };

//             const response = await admin.messaging().sendMulticast(message);

//             if (response.failureCount > 0) {
//                 const failedTokens = tokens.filter((_, index) => !response.responses[index].success);

//                 await FCMToken.updateMany(
//                     { token: { $in: failedTokens } },
//                     { isActive: false }
//                 );
//             }

//             return {
//                 success: response.successCount,
//                 failure: response.failureCount
//             };
//         } catch (error) {
//             console.error('Error sending batch notifications:', error);
//             throw error;
//         }
//     }
// }

// module.exports = new NotificationService();

// module.exports = sendNotification;



const FCMToken = require("../models/FCMTokenModel");
const admin = require("../utils/firebase");

const sendNotification = (token, title, body) => {
    const message = {
        notification: {
            title: title,
            body: body,
        },
        token: token,
    };

    console.log(message,'message');
    

    admin
        .messaging()
        .send(message)
        .then((response) => {
            console.log("Successfully sent message:", response);
        })
        .catch((error) => {
            console.log("Error sending message:", error);
        });
};

const sendBatchNotifications = async (tokens, notification) => {
    try {
        const message = {
            notification: {
                title: notification.title,
                body: notification.body,
            },
            data: notification.data || {},
            tokens: tokens,
        };

        const response = await admin.messaging().sendMulticast(message);

        if (response.failureCount > 0) {
            const failedTokens = tokens.filter((_, index) => !response.responses[index].success);

            await FCMToken.updateMany(
                { token: { $in: failedTokens } },
                { isActive: false }
            );
        }

        return {
            success: response.successCount,
            failure: response.failureCount,
        };
    } catch (error) {
        console.error("Error sending batch notifications:", error);
        throw error;
    }
};

const sendNotificationToUsers = async (userIds, notification) => {
    try {
        const tokens = await FCMToken.find({
            userId: { $in: userIds },
            isActive: true,
        }).select("token");

        if (!tokens.length) {
            console.log("No active tokens found for users");
            return { success: 0, failure: 0 };
        }

        const tokenStrings = tokens.map((t) => t.token);
        return await sendBatchNotifications(tokenStrings, notification);
    } catch (error) {
        console.error("Error sending to users:", error);
        throw error;
    }
};

const sendNotificationToRole = async (role, notification) => {
    try {
        const tokens = await FCMToken.aggregate([
            {
                $lookup: {
                    from: "users",
                    localField: "userId",
                    foreignField: "_id",
                    as: "user",
                },
            },
            {
                $match: {
                    "user.role": role,
                    isActive: true,
                },
            },
            {
                $project: {
                    token: 1,
                },
            },
        ]);

        if (!tokens.length) {
            console.log(`No active tokens found for role: ${role}`);
            return { success: 0, failure: 0 };
        }

        const tokenStrings = tokens.map((t) => t.token);
        return await sendBatchNotifications(tokenStrings, notification);
    } catch (error) {
        console.error("Error sending to role:", error);
        throw error;
    }
};

const broadcastNotification = async (notification) => {
    try {
        let lastId = null;
        const batchSize = 500;
        let totalSuccess = 0;
        let totalFailure = 0;

        while (true) {
            const query = { isActive: true };
            if (lastId) {
                query._id = { $gt: lastId };
            }

            const tokens = await FCMToken.find(query)
                .sort("_id")
                .limit(batchSize)
                .select("token");

            if (!tokens.length) break;

            lastId = tokens[tokens.length - 1]._id;
            const tokenStrings = tokens.map((t) => t.token);

            const result = await sendBatchNotifications(tokenStrings, notification);
            totalSuccess += result.success;
            totalFailure += result.failure;
        }

        return { success: totalSuccess, failure: totalFailure };
    } catch (error) {
        console.error("Error broadcasting:", error);
        throw error;
    }
};

module.exports = {
    sendNotification,
    sendBatchNotifications,
    sendNotificationToUsers,
    sendNotificationToRole,
    broadcastNotification,
};

