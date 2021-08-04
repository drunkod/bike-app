import "onsenui/css/onsenui.css"; // Onsen UI basic CSS
// import 'onsenui/css/onsen-css-components.css'; // Default Onsen UI CSS components
import "./onsen-css-components.css"; // Onsen UI CSS components source for custom themes (requires cssnext)

import "../node_modules/vue2vis/dist/vue2vis.css";
import "../node_modules/leaflet/dist/leaflet.css";
import "../node_modules/leaflet-fullscreen/dist/leaflet.fullscreen.css";
// import '../src/assets/js/moment-ru.js';
import "../src/assets/css/leaflet.groupedlayercontrol.css";

import Vue from "vue";
import Vuex from "vuex";
import VueOnsen from "vue-onsenui";
import CustomToolbar from "./partials/CustomToolbar.vue";
import storejs from "./store.js";
import AppNavigator from "./AppNavigator.vue";

import Vue2Leaflet from "vue2-leaflet";
import leafletfullscreen from "leaflet-fullscreen";
import VueFuse from "vue-fuse";
import VueTour from "vue-tour";
// import jsSHA from 'jssha';
// import firebase from "firebase";
// import "firebase/firestore";
const moment = require("moment");
// const {
//   auth,
//   nowCollection,
//   usersCollection,
//   eventCollection,
//   reportCollection,
//   sosCollection,
//   marketCollection,
//   questionCollection,
//   routesCollection,
//   weatherCollection
// } = require("./firebaseConfig.js");

// import Vuexfire from 'vuexfire';
import "../src/assets/js/moment-ru.js"; // Onsen UI basic CSS
import "../src/assets/js/leaflet.groupedlayercontrol.js"; // Onsen UI basic CSS
//import leafletfullscreen from '../node_modules/leaflet-fullscreen/dist/Leaflet.fullscreen.js';
//import Vue2Leaflet from '../node_modules/vue2-leaflet/dist/vue2-leaflet.min.js';
//import 'https://unpkg.com/leaflet@1.2.1/dist/leaflet.js';
//import 'https://unpkg.com/leaflet@1.0.3/dist/leaflet.js';
//import '../src/assets/js/env_init.js'; // Onsen UI basic CSS

//import '../src/assets/js/xd_connection.js'; // VK open api

Vue.use(Vuex);
Vue.use(VueOnsen);
Vue.use(Vue2Leaflet);
Vue.use(leafletfullscreen);
Vue.use(VueFuse);
Vue.use(VueTour);
// Vue.use(firebase);
//Vue.use(Vuexfire.default)
// Vue.use(vuexfireMutations);
// Vue.use(firestoreAction);
Vue.component("custom-toolbar", CustomToolbar); // Common toolbar

Vue.component("v-map", Vue2Leaflet.Map);
Vue.component("v-tilelayer", Vue2Leaflet.TileLayer);
Vue.component("v-marker", Vue2Leaflet.Marker);

new Vue({
  el: "#app",
  render: h => h(AppNavigator),
  store: new Vuex.Store(storejs),
  beforeCreate() {
    this.$store.dispatch("auth/HANDLE_SIGN_IN");

    // Shortcut for MaterialDesign
    this.$ons.platform.select("chrome");
    Vue.prototype.md = this.$ons.platform.isAndroid();
    // Set iPhoneX flag based on URL
    if (window.location.search.match(/iphonex/i)) {
      document.documentElement.setAttribute("onsflag-iphonex-portrait", "");
      document.documentElement.setAttribute("onsflag-iphonex-landscape", "");
    }

    //отсев now по времени
    this.$store
      .dispatch("db/setNowRef", nowCollection.where("tst.end", ">", new Date()))
      .then(() => {
        this.$store.dispatch(
          "weather/setRef",
          weatherCollection.where(
            "tst.day",
            ">",
            new Date(moment().subtract(1, "day"))
          )
        );
        this.$store.dispatch("db/setUsersRef", usersCollection);
        this.$store.dispatch("db/setEventRef", eventCollection);
        this.$store.dispatch("db/setReportRef", reportCollection);
        this.$store.dispatch("db/setSosRef", sosCollection);
        this.$store.dispatch("db/setMarketRef", marketCollection);
        this.$store.dispatch("db/setQuestionRef", questionCollection);
        this.$store.dispatch("db/setRoutesRef", routesCollection);
      });
    auth.onAuthStateChanged(user => {
      if (user) {
        this.$store.commit("auth/UPDATE_USER", { user });
        console.log("onAuthStateChanged>>>>>>>>>>>>");
        // store.dispatch('fetchUserData')
      } else {
        this.$store.commit("auth/CLEAR_USER");
        this.$store.commit("auth/CLEAR_PROFILE");
      }
    });
  }
});

// var shaObj = new jsSHA("SHA-1", "TEXT");
// var hash = shaObj.getHash("HEX");
// console.log(shaObj);
// console.log(hash);
// console.log("Привет");
