import firebase from "firebase";
import "firebase/firestore";

// firebase init goes here
var config = {
  apiKey: "AIzaSyB1cVCSJKXWz39bozaiQ6twoMAuQqjTHs0",
  authDomain: "bike-chel.firebaseapp.com",
  databaseURL: "https://bike-chel.firebaseio.com",
  projectId: "bike-chel",
  storageBucket: "bike-chel.appspot.com",
  messagingSenderId: "215609627824"
};
firebase.initializeApp(config);

// firebase utils
const db = firebase.firestore();
const auth = firebase.auth();
const currentUser = auth.currentUser;

// date issue fix according to firebase
// const settings = {
//   timestampsInSnapshots: true
// };
// db.settings(settings);

// firebase collections
const nowCollection = db.collection("now");
const eventCollection = db.collection("event");
const usersCollection = db.collection("users");
const reportCollection = db.collection("report");
const sosCollection = db.collection("sos");
const marketCollection = db.collection("market");
const questionCollection = db.collection("question");
const routesCollection = db.collection("routes");
const weatherCollection = db.collection("weather");

export {
  db,
  auth,
  currentUser,
  nowCollection,
  usersCollection,
  eventCollection,
  reportCollection,
  sosCollection,
  marketCollection,
  questionCollection,
  routesCollection,
  weatherCollection
};
