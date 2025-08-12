const mongoose = require('mongoose');

const fcmTokenSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    token: {
        type: String,
        required: true,
        unique: true
    },
    deviceInfo: {
        type: {
            type: String,
            enum: ['web', 'mobile'],
            required: true
        },
        platform: {
            type: String,
            required: true
        },
        browser: String
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

fcmTokenSchema.index({ userId: 1, isActive: 1 });
const FCMToken = mongoose.model('FCMToken', fcmTokenSchema);

module.exports = FCMToken;