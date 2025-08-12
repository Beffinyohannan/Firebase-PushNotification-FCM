import { useEffect, useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'

import { getToken, onMessage } from "firebase/messaging";
import { messaging, onMessageListener, requestFCMToken } from "./firebase/firebaseConfig";
import { toast, ToastContainer } from "react-toastify";
import Message from "./components/Message";
import "react-toastify/dist/ReactToastify.css";

const { VITE_APP_VAPID_KEY } = import.meta.env;



function App() {

  const [token, setToken] = useState('')
  async function requestPermission() {
    //requesting permission using Notification API
    const permission = await Notification.requestPermission();

    if (permission === "granted") {
      const token = await getToken(messaging, {
        vapidKey: VITE_APP_VAPID_KEY,
      });

      //We can send token to server
      console.log("Token generated : ", token);
      setToken(token)
    } else if (permission === "denied") {
      //notifications are blocked
      alert("You denied for the notification");
    }
  }

  useEffect(() => {
    requestPermission();
  }, []);


  // useEffect(() => {
  //   const fetchFCMToekn = async () => {
  //     try {
  //       const token = await requestFCMToken()
  //       console.log("FCM token", token);

  //     } catch (error) {
  //       console.log("error getting FCM token", error);

  //     }
  //   }
  //   fetchFCMToekn()
  // })

  onMessage(messaging, (payload) => {
    toast(<Message notification={payload.notification} />);
  });

  // onMessageListener()
  //   .then((payload) => {
  //     console.log("Received foreground message:", payload);

  //     // Check if notification exists in payload
  //     if (payload && payload.notification) {
  //       toast(<Message notification={payload.notification} />);
  //     } else {
  //       console.warn("No notification found in payload");
  //     }
  //   })
  //   .catch((err) => {
  //     console.error("Error in message listener:", err);
  //   });


  const [count, setCount] = useState(0)

  return (
    <>
      <h1>FCM Token</h1>
      <p>{token}</p>
      <ToastContainer />
    </>
  )
}

export default App
