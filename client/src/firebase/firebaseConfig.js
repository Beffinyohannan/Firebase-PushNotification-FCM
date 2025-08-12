import { initializeApp } from "firebase/app";

import { getMessaging, getToken, onMessage } from "firebase/messaging";

//Firebase Config values imported from .env file
const firebaseConfig = {
    apiKey: import.meta.env.VITE_APP_API_KEY,
    authDomain: import.meta.env.VITE_APP_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_APP_PROJECT_ID,
    storageBucket: import.meta.env.VITE_APP_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_APP_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_APP_APP_ID,
    measurementId: import.meta.env.VITE_APP_MEASUREMENT_ID,
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Messaging service
export const messaging = getMessaging(app);

// export const getToken = async (setTokenFound) => {
//     try {
//         const currentToken = await messaging.getToken({ vapidKey: 'YOUR_VAPID_KEY' });
//         if (currentToken) {
//             setTokenFound(true);
//             return currentToken;
//         } else {
//             setTokenFound(false);
//         }
//     } catch (error) {
//         console.error("An error occurred while retrieving token. ", error);
//     }
// };

// export const onMessageListener = () =>
//     new Promise((resolve) => {
//         messaging.onMessage((payload) => {
//             resolve(payload);
//         });
//     });


// const { VITE_APP_VAPID_KEY } = 

const vapidKey =  import.meta.env.VITE_APP_VAPID_KEY

export const requestFCMToken = async ()=> {
    return Notification.requestPermission()
    .then((permission)=>{
        if (permission === "granted") {
            return getToken(messaging,{vapidKey})
        }else{
            throw new Error("Notification not granted")
        }
    })
    .catch((err)=>{
        console.log("error getting FCM token",err);
        throw err
        
    })
}


export const onMessageListener = () => {
    return new Promise((resolve) => {
      onMessage(messaging, (payload) => {
        resolve(payload);
      });
    });
  };
 

