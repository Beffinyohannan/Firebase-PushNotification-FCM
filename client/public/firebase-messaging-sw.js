// Scripts for firebase and firebase messaging
// importScripts("https://www.gstatic.com/firebasejs/8.2.0/firebase-app.js");
// importScripts(
//     "https://www.gstatic.com/firebasejs/8.2.0/firebase-messaging.js"
// );
importScripts('https://www.gstatic.com/firebasejs/9.6.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/9.6.1/firebase-messaging-compat.js');


// Initialize the Firebase app in the service worker
// "Default" Firebase configuration (prevents errors)
const defaultConfig = {
    apiKey: true,
    projectId: true,
    messagingSenderId: true,
    appId: true,
};

const firebaseConfig = {
    apiKey: "AIzaSyBqeHaZoD85s5s3njTynwPHvQJCd_-1rzo",
    authDomain: "notification-demo-6014d.firebaseapp.com",
    projectId: "notification-demo-6014d",
    storageBucket: "notification-demo-6014d.firebasestorage.app",
    messagingSenderId: "718465048454",
    appId: "1:718465048454:web:94361210f7c36d456a9607",
    measurementId: "G-2CKVK2NEMB",
}

firebase.initializeApp(firebaseConfig);

// Retrieve firebase messaging
const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
    console.log("recived bacground message", payload);

    const notificationTitle = payload.notification.title;
    const notificationOptions = {
        body: payload.notification.body,
        icon: payload.notification.image,
    };

    self.registration.showNotification(notificationTitle, notificationOptions);
});