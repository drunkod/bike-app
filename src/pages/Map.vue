<template>
<div>
  <v-ons-page>
    <div id="map" style="height: 100%;">
      <v-map
        ref="map"
        @l-click="onClick"
        @l-overlayremove="overlayremove"
        @l-overlayadd="overlayadd"
        :zoom="zoom"
        :center="center"
        :min-zoom="minZoom"
        :max-zoom="maxZoom"
        :dragging="dragging"
        :fullscreenControl="fullscreenControl"
        :bounds="bounds"
      >
        <v-tilelayer :url="url" :attribution="attribution"></v-tilelayer>
        <!-- <v-tour name="TourPm" :steps="TourPm_steps" :options="myOptions"></v-tour> -->

      </v-map>

    </div>
    
    <!-- <v-ons-dialog
      cancelable
      :visible.sync="popoverVisible"
    >
    <v-ons-toolbar>
      <div class="center">Select</div>
    </v-ons-toolbar>
    <p style="text-align: center">Опишите маршрут кратко</p>
        <v-ons-list>
      <v-ons-list-item>
        <div class="center">

          <v-ons-select style="width: 53%"
            v-model="selectedItem"
          >
            <option :required="true" v-for="item in items" :value="item.value">
              <v-ons-icon icon="fa-file">{{ item.text }}</v-ons-icon> 
            </option>
          </v-ons-select>

        </div>
      </v-ons-list-item>
      <v-ons-list-item>
        <div class="center">
          <v-ons-icon icon="fa-file"></v-ons-icon>{{ selectedItem }} is awesome!
        </div>
      </v-ons-list-item>
    </v-ons-list>
      
    </v-ons-dialog>-->

    <v-ons-alert-dialog modifier="rowfooter" :visible.sync="alertDialog1Visible">
      <span slot="title">Опишите городской маршрут</span>
<div v-if="selected_type_routes === 0"><p style="text-align: center">Выберите пункт куда катаетесь (направление, цель)</p></div>
<div v-else-if="selected_regularity === 0"><p style="text-align: center">Выберите пункт как часто катаетесь (регулярность)</p></div>
<div v-else><p style="text-align: center">Нажмите сохранить или отменить для удаления нарисованного маршрута</p></div>       
      <v-ons-list>
        <v-ons-list-item>
          <div class="center">
            <v-ons-select style="width: 100%" v-model="selected_type_routes">
              <option :required="true" v-for="type_route in type_routes" :value="type_route.id" :key="type_route.id">
                {{ type_route.text }}
              </option>
            </v-ons-select>
          </div>
        </v-ons-list-item>
        <v-ons-list-item>
          <div class="center">
            <v-ons-select style="width: 100%" v-model="selected_regularity">
              <option :required="true" v-for="regular in regularity" :value="regular.id" :key="regular.id">
                {{ regular.text }}
              </option>
            </v-ons-select>
          </div>
        </v-ons-list-item>
        <v-ons-list-item>
          <div class="center">
            <div v-if="!(selected_type_routes === 0 || selected_regularity === 0)">{{ selected_text_regularity }} я катаюсь {{ selected_text_routes }} по любимому городскому маршруту.</div>
            
          </div>
        </v-ons-list-item>
      </v-ons-list>
      <template slot="footer">
        <div class="alert-dialog-button">
          <v-ons-button @click="save_user_input_geojson(); alertDialog1Visible = false;" :disabled="selected_type_routes === 0 || selected_regularity === 0" modifier="quiet">Сохранить</v-ons-button>
          <v-ons-button @click="user_input_geojson = null; alertDialog1Visible = false;" modifier="quiet">Отмена</v-ons-button>
        </div>
      </template>
    </v-ons-alert-dialog>
    
  </v-ons-page>

  
  </div>
</template>

<script>
import axios from "axios";
import Leaflet from "leaflet";
import 'leaflet.pm';
import boroughsGeojson from "../../src/assets/geojson/boroughs.geojson"
import roadbikeGeojson from "../../src/assets/geojson/roadbike.geojson"
import easyrouteGeojson from "../../src/assets/geojson/easyroute.geojson"
import routeGeojson from "../../src/assets/geojson/route.geojson"
import shopGeojson from "../../src/assets/geojson/shop.geojson"
import masterGeojson from "../../src/assets/geojson/master.geojson"
import parkGeojson from "../../src/assets/geojson/park.geojson"

import shopSvg from "../../src/assets/img/shop.svg"
import masterSvg from "../../src/assets/img/master.svg"
import parkSvg from "../../src/assets/img/park.svg"
import sosSvg from "../../src/assets/img/sos.svg"
import onlineSvg from "../../src/assets/img/now.svg"
import eventSvg from "../../src/assets/img/event.svg"
import usersSvg from "../../src/assets/img/users.svg"
import reportSvg from "../../src/assets/img/report.svg"
import marketSvg from "../../src/assets/img/market.svg"
import questionSvg from "../../src/assets/img/question.svg"
import boroughSvg from "../../src/assets/img/borough.svg"
import "leaflet.markercluster";
import "leaflet.markercluster.layersupport";
import {
  mapActions,
   mapState,
   mapGetters,
  mapMutations
} from "vuex";
import { equal } from 'assert';
import { log } from 'util';
// map init

const tileProviders = [
  {
    name: "OpenStreetMap",
    attribution: "OpenStreetMap",
    url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
  },
  {
    name: "BikeMap",
    url:
      "https://{s}.tile.thunderforest.com/cycle/{z}/{x}/{y}.png?apikey=" +
      process.env.apikey_thunderforestcycle,
    attribution: "BikeMap"
  },
  {
    name: "OpenTopoMap",
    url: "https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",
    attribution: "OpenTopoMap"
  }
];
//Create a color dictionary based off of subway route_id
var roadbikeColors = {
  "1": "#ff3135",
  "2": "#ff3135",
  "3": "ff3135",
  "4": "#009b2e",
  "5": "#009b2e",
  "6": "#009b2e",
  "7": "#ce06cb",
  A: "#fd9a00",
  C: "#fd9a00",
  E: "#fd9a00",
  SI: "#fd9a00",
  H: "#fd9a00",
  Air: "#ffff00",
  B: "#ffff00",
  D: "#ffff00",
  F: "#ffff00",
  M: "#ffff00",
  G: "#9ace00",
  FS: "#6e6e6e",
  GS: "#6e6e6e",
  J: "#976900",
  Z: "#976900",
  L: "#969696",
  N: "#ffff00",
  Q: "#ffff00",
  R: "#ffff00"
};

var easyrouteColors = {
  "1": "#ff3135",
  "2": "#ff3135",
  "3": "ff3135",
  "4": "#009b2e",
  "5": "#009b2e",
  "6": "#009b2e",
  "7": "#ce06cb",
  A: "#fd9a00",
  C: "#fd9a00",
  E: "#fd9a00",
  SI: "#fd9a00",
  H: "#fd9a00",
  Air: "#ffff00",
  B: "#ffff00",
  D: "#ffff00",
  F: "#ffff00",
  M: "#ffff00",
  G: "#9ace00",
  FS: "#6e6e6e",
  GS: "#6e6e6e",
  J: "#976900",
  Z: "#976900",
  L: "#969696",
  N: "#ffff00",
  Q: "#ffff00",
  R: "#ffff00"
};

var routeColors = {
  "1": "#ff3135",
  "2": "#ff3135",
  "3": "ff3135",
  "4": "#009b2e",
  "5": "#009b2e",
  "6": "#009b2e",
  "7": "#ce06cb",
  A: "#fd9a00",
  C: "#fd9a00",
  E: "#fd9a00",
  SI: "#fd9a00",
  H: "#fd9a00",
  Air: "#ffff00",
  B: "#ffff00",
  D: "#ffff00",
  F: "#ffff00",
  M: "#ffff00",
  G: "#9ace00",
  FS: "#6e6e6e",
  GS: "#6e6e6e",
  J: "#976900",
  Z: "#976900",
  L: "#969696",
  N: "#ffff00",
  Q: "#ffff00",
  R: "#ffff00"
};

export default {
  data() {
    return {
      // select input
      type_routes: [
        { text: 'Выберите куда', value: 'Select', id: 0 },
        { text: 'На учебу', value: 'study', id: 1 },
        { text: 'На работу', value: 'work', id: 2 },
        { text: 'В магазин', value: 'shop', id: 3 },
        { text: 'В парк', value: 'park', id: 4 },
        { text: 'В кино', value: 'cinema', id: 5 },
        
        { text: 'На прогулку', value: 'walk', id: 6 },
        { text: 'В лесной бор', value: 'forest', id: 7 },
        { text: 'На пляж', value: 'beach', id: 8 },
        { text: 'На тренировку', value: 'training', id: 9 },
        { text: 'Другое', value: 'other', id: 10 }
      ],
      selected_type_routes: 0,
      regularity: [
        { text: 'Выберите как часто', value: 'Select', id: 0 },
        { text: 'Каждый день', value: 'everyday', id: 1 },
        { text: 'Пару раз в неделю', value: 'week', id: 2 },
        { text: 'Каждые выходные', value: 'weekend', id: 3 },
        { text: 'Пару раз в месяц', value: 'month', id: 4 }
      ],
      selected_regularity: 0,
      alertDialog1Visible: false,
      //tour
      myOptions: {
        useKeyboardNavigation: false,
        labels: {
          buttonSkip: "Пропустить",
          buttonPrevious: "Назад",
          buttonNext: "Дальше",
          buttonStop: "Ок"
        }
      },
      TourPm_steps: [
        {
          target: ".leaflet-pm-icon-polyline", // We're using document.querySelector() under the hood
          content: `Выберите область на карте. И нажмите <strong>для начала рисования маршрута</strong>!`
        }
        // {
        //   target: "#v-step-0",
        //   content: "An awesome plugin made with Vue.js!"
        // }
        // {
        //   target: '[data-v-step="2"]',
        //   content: 'Try it, you\'ll love it!<br>You can put HTML in the steps and completely customize the DOM to suit your needs.',
        //   params: {
        //     placement: 'top'
        //   }
        // }
      ],
      // map
      osm: null,
      osmb: null,
      osmhill: null,
      layerControl: null,
      highlightStyle: {
        stroke: false,
        fillColor: "#c3c3c1",
        fillOpacity: 0.7,
        radius: 10
      },
      highlight: null,
      boroughs_map: null,
      roadbike_map: null,
      easyroute_map: null,
      route_map: null,
      routes_map: null,
      my_routes_map: null,
      user_input_geojson: null,
      shop_map: null,
      master_map: null,
      park_map: null,
      now_map: null,
      users_map: null,
      event_map: null,
      report_map: null,
      question_map: null,
      market_map: null,
      sos_map: null,
      markers: null,
      zoom: 10,
      center: [process.env.lat_city, process.env.lon_city],
      minZoom: 1,
      maxZoom: 17,
      opacity: 1,
      url: tileProviders[0].url,
      attribution: tileProviders[0].attribution,
      // enable dragging map
      dragging: true,
      draggable: true,
      fullscreenControl: true,
      clusterOptions: {
        spiderfyOnMaxZoom: true,
        showCoverageOnHover: false,
        zoomToBoundsOnClick: true,
        disableClusteringAtZoom: 16,
        iconCreateFunction: this.createIconCluster
      }
    };
  },
  watch: {
        isAuthenticated: function() {
          // from bot link to add route
      if (this.isAuthenticated && this.botTopic === 'change_bikemodel') {
          this.setTab(0);
          this.$tours['TourAddRoute'].start();        
        } else {
          this.$refs.map.mapObject.pm.removeControls();
        }
    }, 
            
    selected_items: function() {
      if(!this.selected_items[0]){
        this.clearHighlight()
      }
    }, 
    clicked_db: function() {
      switch (this.clicked_db.type) {
        case 'shop':
        case 'master':
        case 'park':
        case 'event':
        case 'now':
        case 'users':
        case 'report':
        case 'question':
        case 'market':
        case 'sos':
          this.addMapLayer(this[this.clicked_db.type + 'Layer'])
          this.setView(this.clicked_db.geo.lat, this.clicked_db.geo.long)
          this.clickMapLayer(this.clicked_db.map_id)
          break;
        default:
          break;
      }
    },
    invisible_items: function() {
      console.log("change_invisible_items");
      // console.log(this.invisible_items);
      var this_vue = this;  
        this.invisible_items.forEach(item => {
          this_vue.$refs.map.mapObject.getPane('pane_' + item.type + 
        '_'+ item.tst.time_stamp).style.display = 'none';
        this_vue.markers.removeLayer(this_vue.markers._layers[item.map_id])

        });
    },
    visible_items: function() {
      console.log("change_visible_items");
      // console.log(this.visible_items);
      var this_vue = this;
      this.visible_items.forEach(item => {
          this_vue.$refs.map.mapObject.getPane('pane_' + item.type + 
        '_'+ item.tst.time_stamp).style.display = '';
          
          switch (item.type) {
          case 'now':
          case 'users':
          case 'report':
          case 'sos':
          case 'market':
          case 'question':
          case 'event':
            this_vue.markers.addLayer(this_vue[item.type + '_map']._layers[item.map_id])
            break;

          default:
            break;
        }
        });

    },
    //следим за изменениями в store.map.geojson
    geojson_now: function() {
      console.log("change_geojson_now");
        this.addMap(this.geojson_now);
    },
    geojson_users: function() {
      console.log("change_geojson_users");
        this.addMap(this.geojson_users);
    },
    geojson_event: function() {
      console.log("change_geojson_event");
        this.addMap(this.geojson_event);
    },
    geojson_report: function() {
      console.log("change_geojson_report");
        this.addMap(this.geojson_report);
    },
    geojson_sos: function() {
      console.log("change_geojson_sos");
        this.addMap(this.geojson_sos);
    },
    geojson_market: function() {
      console.log("change_geojson_market");
        this.addMap(this.geojson_market);
    },
    geojson_question: function() {
      console.log("change_geojson_question");
        this.addMap(this.geojson_question);
    },
    geojson_routes: function() {
      console.log("change_geojson_routes");
        this.addMap(this.geojson_routes);
    },
    // geojson_my_routes: function() {
    //   console.log("change_geojson_my_routes");
    //     this.addMap(this.geojson_my_routes);
    // },

    //следим за изменениями в store.db
    db_now: function() {
      console.log("setGeoJson");
      this.setGeoJson(this.geoJson_Point_fromDb('now'));
    },
    db_users: function() {
      console.log("setGeoJson");
      this.setGeoJson(this.geoJson_Point_fromDb('users'));
    },
    db_event: function() {
      console.log("setGeoJson");
      this.setGeoJson(this.geoJson_Point_fromDb('event'));
    },
    db_report: function() {
      console.log("setGeoJson");
      this.setGeoJson(this.geoJson_Point_fromDb('report'));
    },
    db_sos: function() {
      console.log("setGeoJson");
      this.setGeoJson(this.geoJson_Point_fromDb('sos'));
    },
    db_market: function() {
      console.log("setGeoJson");
      this.setGeoJson(this.geoJson_Point_fromDb('market'));
    },
    db_question: function() {
      console.log("setGeoJson");
      this.setGeoJson(this.geoJson_Point_fromDb('question'));
    },
    
    db_routes: function() {
      console.log("setGeoJson");
      this.setGeoJson(this.geoJson_LineString_fromDb('routes'));
    },
    
    // db_my_routes: function() {
    //   console.log("setGeoJson");
    //   this.setGeoJson(this.geoJson_LineString_fromDb('my_routes'));
    // },
    select_borough: function() {
      // console.log("setStyle" + this.select_borough);
      if (this.select_borough) {
        this.setStyle_borough();
      }
    },
    click_layer_id: function() {
      // console.log("click on marker" + this.select_borough);
      if (this.click_layer_id) {
        if (this.$refs.map.mapObject._layers[this.click_layer_id]) {
          this.$refs.map.mapObject._layers[this.click_layer_id].fire("click");
        }

      }
    },
    SelectedResult: function() {
      //когда изменяется выбранный результат
      // console.log("SelectedResult" + this.SelectedResult);
      //переход на таб карты
        this.$store.commit("tabbar/set", 0);

        switch (this.SelectedResult.source) {
          case 'borough':
            // console.log(this.SelectedResult);
            this.addMapLayer(this.boroughs_map);
            this.$store.commit("map/set_bounds", this.SelectedResult.bounds);
            this.clickMapLayer(this.SelectedResult.id);
            break;
          case 'shop':
          case 'master':
          case 'park':
          case 'now':
          case 'report':
          case 'sos':
          case 'market':
          case 'question':
          case 'event':
            // console.log(this.SelectedResult);
            this.addMapLayer(this[this.SelectedResult.source + 'Layer']);
            this.setView(this.SelectedResult.lat, this.SelectedResult.lng);
            this.clickMapLayer(this.SelectedResult.id);
            break;
          case 'roadbike':
            // console.log(this.SelectedResult);
            this.addMapLayer(this.roadbike_map);
            this.clickMapLayer(this.SelectedResult.id);
            break;
          default:
            // console.log("this.SelectedResult.source не найден" + this.SelectedResult);
        }
    },
  },
  computed: {
    ...mapState({
      SelectedResult: state => state.search.SelectedResult,
      geojson_now: state => state.map.geoJson.now,
      geojson_users: state => state.map.geoJson.users,
      geojson_event: state => state.map.geoJson.event,
      geojson_report: state => state.map.geoJson.report,
      geojson_sos: state => state.map.geoJson.sos,
      geojson_market: state => state.map.geoJson.market,
      geojson_question: state => state.map.geoJson.question,
      geojson_routes: state => state.map.geoJson.routes,
      geojson_my_routes: state => state.map.geoJson.my_routes,
      db_now: state => state.db.now,       
      db_users: state => state.db.users,
      db_event: state => state.db.event,
      db_report: state => state.db.report,       
      db_sos: state => state.db.sos,       
      db_market: state => state.db.market,       
      db_question: state => state.db.question,
      db_routes: state => state.db.routes,
      db_my_routes: state => state.db.my_routes,       
      // selected_geojson_now: state => state.map.SelectedGeoJson.now, 
      clicked_db: state => state.map.clicked_db,
      selected_items: state => state.timeline.selected_items      
      }),
    ...mapGetters({
      botTopic: "auth/GetbotTopic",
      isAuthenticated: "auth/isAuthenticated",
      getDbData: "db/getDbData",
      getUserData: "auth/user",
      invisible_items: "timeline/invisible_items",
      visible_items: "timeline/visible_items",
      }),
    click_layer_id: function() {
      return this.$store.state.map.click_layer_id;
    },
    bounds: function() {
      return this.$store.state.map.bounds;
    },
    select_borough: function() {
      console.log("setStyle1");
      return this.$store.state.map.select_borough;
    },
    // select input
    selected_text_routes() {
            return this.type_routes[this.selected_type_routes].text.toLowerCase();
    },
    selected_value_routes() {
            return this.type_routes[this.selected_type_routes].value;
    },
    selected_text_regularity() {
            return this.regularity[this.selected_regularity].text;
    },
    selected_value_regularity() {
            return this.regularity[this.selected_regularity].value;
    },
    // geojson
      
    geojson_data() {
      //todo geohash
      return {
        tst: {
          create: new Date(),
          time_stamp: new Date().getTime()
        },
        geojson: this.user_input_geojson,
        hashtags: ['chelyabinsk','city', this.selected_value_routes, this.selected_value_regularity],
        about: `${this.selected_text_regularity} я катаюсь ${this.selected_text_routes} по любимому городскому маршруту.`,
        type: 'routes',
        user: this.getUserData,
        bot_topic: this.botTopic
      }
    }
  },
  methods: {
    ...mapMutations({
      SetbotTopic: "auth/SetbotTopic",
      setGeoJson:"map/setGeoJson",
      setSearch: "search/setSearch",
      timelineVisibleGroup: "timeline/visible_group",
      clearTimeline: "timeline/clear",
      setSelectOnTimeline: "timeline/set_selected_items",
      setTab: "tabbar/set",  
      }),
    ...mapActions(
      {
      timelineSet: "timeline/set",
      dbSave: "db/saveUserGeojson"
    }),
    //init_pm_controls
    init_pm_controls(params) {
      this.$refs.map.mapObject.pm.addControls(params);

    },     
    //geojson
    save_user_input_geojson() {
      
       this.dbSave(this.geojson_data).then(()=>{
        this.$ons.notification.toast('Спасибо! Ваш маршрут сохранен.', { timeout: 2000 });
        this.SetbotTopic(0)
       });

    },
    set_user_input_geojson({geojson,properties,type,geometry}) {
      this.user_input_geojson = 
      { properties,
       type, 
        geometry:{ 
        coordinates: [...this.changeCoordinates(geometry.coordinates)], 
        type: geometry.type }
        }
    
    },
    changeCoordinates(arr){
      return arr.map((n) =>{
        return {lat: n[0], long:n[1]}
      })
    },
    returnCoordinates(arr){
      return arr.map((n) =>{
        return [n.lat, n.long]
      })
    },


    getIconUrl(type){
        switch (type) {
            case 'now':
                return onlineSvg;
            case 'users':
                return usersSvg;
            case 'event':
                return eventSvg;
            case 'report':
                return reportSvg;
            case 'sos':
                return sosSvg;
            case 'market':
                return marketSvg;
            case 'question':
                return questionSvg;
            default:
              console.log("getIconUrl не найден" + type);
          }
  
    },
    timelineGetStartTime(item){
      switch (item.type) {
        case 'event':
        case 'report':  
          return item.tst.start.toDate()
        default:
          return item.tst.create.toDate()
      }
    },
    timelineGetContent(db){
      if (db.type === 'users') {
        if (db.hashtags.user.first_name.length > 16) {
          return '<img id="'+ db.map_id +
        '" width="16" height="18" src="assets/img/' + 
        db.type + '.svg">' + 
        db.hashtags.user.first_name.substr(db.hashtags.user.first_name, 16) + '...'
        } else {
          return '<img id="'+ db.map_id +
        '" width="16" height="18" src="assets/img/' + 
        db.type + '.svg">' + 
        db.hashtags.user.first_name
        }

      } else {
        return '<img id="'+ db.map_id +
        '" width="16" height="18" src="assets/img/' + 
        db.type + '.svg">' + 
        db.msg.substr(db.msg, 16) + '...'
      }
    },
    onClick(){
      this.setSelectOnTimeline([]);
    },
    clearHighlight(){
      this.highlight.clearLayers()
    },
    setHighlight(long, lat) {
      this.highlight.clearLayers().addLayer(L.circleMarker([long, lat], this.highlightStyle))
    },
    createIconCluster (cluster) {
        var markers = cluster.getAllChildMarkers();
        var icon;
				var n = 0;
				for (var i = 0; i < markers.length; i++) {
              icon = this.markers._defaultIconCreateFunction(cluster);
              icon.options.className += ' ' + markers[i].options.alt + '-group';
        }
        return icon;
        // return L.divIcon({ html: '<b>' + cluster.getChildCount() + '</b>',
        //  className: 'marker-cluster' + c, iconSize: L.point(40, 40) });
			},
    createPane(feature){
      return this.$refs.map.mapObject.createPane(
        'pane_' + feature.properties.item.type + 
        '_'+ feature.properties.item.tst.time_stamp)
    },
    geoJson_Point_fromDb(type) {
          
          const geoJsonFunc = function(item) {
            return {
              "type": "Feature",
              "properties": {
                "item": item
              },
              "geometry": {
                "type": "Point",
                "coordinates": [item.geo.long, item.geo.lat]
              }
            }
          }; 
            return {
                "type_post": type,
                "type": "FeatureCollection",
                "features": this.getDbData(type).map(geoJsonFunc)
            }
    },
    geoJson_LineString_fromDb(type) {
          
          const geoJsonFunc = ({geojson, about, type, user}) => {
            return {
              "type": "Feature",
              "properties": {
                "type": type,
                "about": about,
                "user_name": user.first_name,
                "route_id": 1
              },
              "geometry": {
                "type": "LineString",
                "coordinates": [...this.returnCoordinates(geojson.geometry.coordinates)]
              }
            }
          }; 
            return {
                "type_post": type,
                "type": "FeatureCollection",
                "features": this.getDbData(type).map(geoJsonFunc)
            }
    },
    initMap() {
      /* Overlay Layers */

      /* Подсветка под маркером */
      this.highlight = L.geoJson(null);
      /* static layers*/
      this.boroughs_map = this.boroughs(null);
      axios.get(boroughsGeojson).then(response => {
        this.boroughs_map.addData(response.data);
        this.$refs.map.mapObject.addLayer(this.boroughs_map);
      });
      this.roadbike_map = this.roadbike(null);
      axios.get(roadbikeGeojson).then(response => {
        this.roadbike_map.addData(response.data);
      });
      this.easyroute_map = this.easyroute(null);
      axios.get(easyrouteGeojson).then(response => {
        this.easyroute_map.addData(response.data);
      });
      this.route_map = this.route(null);
      axios.get(routeGeojson).then(response => {
        this.route_map.addData(response.data);
      });
      this.markers = new L.markerClusterGroup.layerSupport(this.clusterOptions);
      this.shopLayer = L.geoJson(null);
      this.shop_map = this.shop(null);
      axios.get(shopGeojson).then(response => {
        this.shop_map.addData(response.data);
      });
      this.masterLayer = L.geoJson(null);
      this.master_map = this.master(null);
      axios.get(masterGeojson).then(response => {
        this.master_map.addData(response.data);
      });
      this.parkLayer = L.geoJson(null);
      this.park_map = this.park(null);
      axios.get(parkGeojson).then(response => {
        this.park_map.addData(response.data);
      });

      /* online layers*/
      this.nowLayer = L.geoJson(null);
      this.now_map = this.setOnlineGeoJsonData(null);
      // this.addMap('now');

      this.routesLayer = L.geoJson(null);
      this.routes_map = this.setOnlineGeoJsonData_route(null);
      // this.addMap('now');

      this.my_routesLayer = L.geoJson(null);
      this.my_routes_map = this.setOnlineGeoJsonData_route(null);
      // this.addMap('now'); 

      this.eventLayer = L.geoJson(null);
      this.event_map = this.setOnlineGeoJsonData(null);
      // axios.get("../../src/assets/geojson/event.geojson").then(response => {
      //   this.event_map.addData(response.data);
      // });
      this.usersLayer = L.geoJson(null);
      this.users_map = this.setOnlineGeoJsonData(null);

      // this.reportLayer = L.geoJson(null);
      // this.report_map = this.setOnlineGeoJsonData(null);

      // this.questionLayer = L.geoJson(null);
      // this.question_map = this.setOnlineGeoJsonData(null);

      // this.marketLayer = L.geoJson(null);
      // this.market_map = this.setOnlineGeoJsonData(null);

      // this.sosLayer = L.geoJson(null);
      // this.sos_map = this.setOnlineGeoJsonData(null);

      // this.marketBikeLayer = L.geoJson(null);
      // this.marketBike_map = this.marketBike(null);
      // axios.get("../../src/assets/geojson/marketBike.geojson").then(response => {
      //   this.marketBike_map.addData(response.data);
      // });
      this.initMapLayers();
      this.addMapLayer(this.osm);
      this.addMapLayer(this.highlight);
      this.addlayerControls();
    },
    addMap(geojson){
      this.clearTimeline(geojson.type_post)
             switch (geojson.type_post) {
               case 'now':
               case 'users':
               case 'event':
              //  case 'report':
              //  case 'sos':
              //  case 'market':
              //  case 'question':
                case 'routes':
                case 'my_routes':
                  this[geojson.type_post + 'Layer'].remove();
                  this[geojson.type_post + '_map'].clearLayers();
                  this[geojson.type_post + '_map'].addData(geojson);
                  this.addMapLayer(this[geojson.type_post + 'Layer']);
                  break;
               default:
                 break;
             }

    },
    setView(lat, lng) {
          this.$refs.map.mapObject.setView([lat, lng], 17);
    },
    clickMapLayer(id) {
        if (this.$refs.map.mapObject._layers[id]) {
          this.$refs.map.mapObject._layers[id].fire("click");
        }
    },
    addMapLayer(Layer) {
      if (!this.$refs.map.mapObject.hasLayer(Layer)) {
        this.$refs.map.mapObject.addLayer(Layer);
      }

    },
    initMapLayers() {
      this.osm = L.tileLayer(tileProviders[0].url, {
        attribution: tileProviders[0].attribution
      });
      this.osmb = L.tileLayer(tileProviders[1].url, {
        attribution: tileProviders[1].attribution
      });
      this.osmhill = L.tileLayer(tileProviders[2].url, {
        attribution: tileProviders[2].attribution
      });
    },
    addlayerControls() {
      /* Map init */
      /* Larger screens get expanded layer control and visible sidebar */
      if (document.body.clientWidth <= 767) {
        var isCollapsed = true;
      } else {
        var isCollapsed = false;
      }
      var baseLayers = {
        "Основная": this.osm,
        "Велосипедная": this.osmb,
        "Рельефная": this.osmhill
      };
      var groupedOverlays = {
        "На карте": {
          "<img src='../assets/img/now.svg' width='24' height='28'>&nbsp;Онлайн": this
            .nowLayer,
          "<img src='../assets/img/event.svg' width='24' height='28'>&nbsp;Встречи": this
            .eventLayer,
          "<img src='../assets/img/users.svg' width='24' height='28'>&nbsp;Новички": this
            .usersLayer,
          // "<img src='../assets/img/report.svg' width='24' height='28'>&nbsp;Отчеты": this
          //   .reportLayer,
          // "<img src='../assets/img/question.svg' width='24' height='28'>&nbsp;Вопросы": this
          //   .questionLayer,
          // "<img src='../assets/img/market.svg' width='24' height='28'>&nbsp;Маркет": this
          //   .marketLayer,
          // "<img src='../assets/img/sos.svg' width='24' height='28'>&nbsp;Помощь": this
          //   .sosLayer,
          "<img src='../assets/img/park.svg' width='24' height='28'>&nbsp;Парковки": this
            .parkLayer,
          "<img src='../assets/img/master.svg' width='24' height='28'>&nbsp;Мастерские": this
            .masterLayer,
          "<img src='../assets/img/shop.svg' width='24' height='28'>&nbsp;Магазины": this
            .shopLayer,
          "&nbsp;Районы города": this.boroughs_map
        },
        "Маршруты": {
          "Велодороги": this.roadbike_map,
          "Для новичков": this.easyroute_map,
          "Для любителей": this.route_map,
          "Добавить": this.routes_map
        }
      };
      this.layerControl = L.control.groupedLayers(baseLayers, groupedOverlays, {
        collapsed: isCollapsed
      });
      this.layerControl.addTo(this.$refs.map.mapObject);
      // init leaflet pm lang
      this.$refs.map.mapObject.pm.setLang('ru');

    },
    addClusterLayer(Layer) {
      this.markers.addLayer(Layer);
      this.markers.addTo(this.$refs.map.mapObject);
    },
    removeLayer(Layer) {
      this.markers.removeLayer(Layer);
    },
    boroughs(geoJsonData) {
      var this_vue = this;
      return L.geoJson(geoJsonData, {
        pmIgnore: true,
        style: function(feature) {
          return {
            color: "black",
            fill: false,
            weight: 2,
            opacity: 1,
            interactive: false
          };
        },
        onEachFeature: function(feature, layer) {
          layer
            .bindPopup(layer.feature.properties.BoroName + " район", {
              className: "popover"
            })
            .addTo(this_vue.$refs.map.mapObject);
          // console.log(layer._popup);
          this_vue.setSearch({
            name: layer.feature.properties.BoroName,
            source: "borough",
            //todo ключевые слова для поиска добавить (тополинка, северок..)
            id: L.stamp(layer),
            bounds: layer.getBounds()
          });
        }
      });
    },
    roadbike(geoJsonData) {
      var this_vue = this;
      return L.geoJson(geoJsonData, {
        pmIgnore: true,
        style: function(feature) {
          return {
            color: roadbikeColors[feature.properties.route_id],
            weight: 3,
            opacity: 1
          };
        },
        onEachFeature: function(feature, layer) {
          if (feature.properties) {
            // layer.on({
            //   click: function(e) {
            //   }
            // });
          }
          layer.on({
            mouseover: function(e) {
              var layer = e.target;
              layer.setStyle({
                weight: 3,
                color: "#c3c3c1",
                opacity: 1
              });
              if (!L.Browser.ie && !L.Browser.opera) {
                layer.bringToFront();
              }
            },
            mouseout: function(e) {
              this_vue.roadbike_map.resetStyle(e.target);
            }
          });
        }
      });
    },
    easyroute(geoJsonData) {
      var this_vue = this;
      return L.geoJson(geoJsonData, {
        pmIgnore: true,
        style: function(feature) {
          return {
            color: easyrouteColors[feature.properties.route_id],
            weight: 3,
            opacity: 1
          };
        },
        onEachFeature: function(feature, layer) {
          if (feature.properties) {
            // layer.on({
            //   click: function(e) {
            //   }
            // });
          }
          layer.on({
            mouseover: function(e) {
              var layer = e.target;
              layer.setStyle({
                weight: 3,
                color: "#c3c3c1",
                opacity: 1
              });
              if (!L.Browser.ie && !L.Browser.opera) {
                layer.bringToFront();
              }
            },
            mouseout: function(e) {
              this_vue.easyroute_map.resetStyle(e.target);
            }
          });
        }
      });
    },
    route(geoJsonData) {
      var this_vue = this;
      return L.geoJson(geoJsonData, {
        pmIgnore: true,
        style: function(feature) {
          return {
            color: routeColors[feature.properties.route_id],
            weight: 3,
            opacity: 1
          };
        },
        onEachFeature: function(feature, layer) {
          if (feature.properties) {
            // layer.on({
            //   click: function(e) {
            //   }
            // });
          }
          //подсветка марш
          layer.on({
            mouseover: function(e) {
              var layer = e.target;
              layer.setStyle({
                weight: 3,
                color: "#c3c3c1",
                opacity: 1
              });
              if (!L.Browser.ie && !L.Browser.opera) {
                layer.bringToFront();
              }
            },
            mouseout: function(e) {
              this_vue.route_map.resetStyle(e.target);
            }
          });
        }
      });
    },
    shop(geoJsonData) {
      var this_vue = this;
      return L.geoJson(geoJsonData, {
        
        pointToLayer: function(feature, latlng) {
          return L.marker(latlng, {
            pmIgnore: true,
            icon: L.icon({
              iconUrl: shopSvg,
              iconSize: [24, 28],
              iconAnchor: [12, 28],
              popupAnchor: [0, -25]
            }),
            title: feature.properties.NAME,
            riseOnHover: true
          });
        },
        onEachFeature: function(feature, layer) {
          if (feature.properties) {
                  layer.on({
                    click: function(e) {
                        this_vue.setHighlight(feature.geometry.coordinates[1], feature.geometry.coordinates[0]);
                        this_vue.setView(feature.geometry.coordinates[1], feature.geometry.coordinates[0]);
                    }
                  });

            //запись в поиск
            this_vue.setSearch({
              name: layer.feature.properties.NAME,
              address: layer.feature.properties.ADDRESS1,
              source: "shop",
              //todo ключевые слова для поиска добавить (тополинка, северок..)
              id: L.stamp(layer),
              lat: layer.feature.geometry.coordinates[1],
              lng: layer.feature.geometry.coordinates[0]
            });
          }
        }
      });
    },
    master(geoJsonData) {
      var this_vue = this;
      return L.geoJson(geoJsonData, {
        
        pointToLayer: function(feature, latlng) {
          return L.marker(latlng, {
            pmIgnore: true,
            icon: L.icon({
              iconUrl: masterSvg,
              iconSize: [24, 28],
              iconAnchor: [12, 28],
              popupAnchor: [0, -25]
            }),
            title: feature.properties.NAME,
            riseOnHover: true
          });
        },
        onEachFeature: function(feature, layer) {
          if (feature.properties) {
                  layer.on({
                    click: function(e) {
                        this_vue.setHighlight(feature.geometry.coordinates[1], feature.geometry.coordinates[0]);
                        this_vue.setView(feature.geometry.coordinates[1], feature.geometry.coordinates[0]);
                    }
                  });
                  
            this_vue.setSearch({
              name: layer.feature.properties.NAME,
              address: layer.feature.properties.ADDRESS1,
              source: "master",
              id: L.stamp(layer),
              lat: layer.feature.geometry.coordinates[1],
              lng: layer.feature.geometry.coordinates[0]
            });
          }
        }
      });
    },
    park(geoJsonData) {
      var this_vue = this;
      return L.geoJson(geoJsonData, {
        
        pointToLayer: function(feature, latlng) {
          return L.marker(latlng, {
            pmIgnore: true,
            icon: L.icon({
              iconUrl: parkSvg,
              iconSize: [24, 28],
              iconAnchor: [12, 28],
              popupAnchor: [0, -25]
            }),
            title: feature.properties.NAME,
            riseOnHover: true
          });
        },
        onEachFeature: function(feature, layer) {
          if (feature.properties) {

            layer.on({
              click: function(e) {
                highlight
                  .clearLayers()
                  .addLayer(
                    L.circleMarker(
                      [
                        feature.geometry.coordinates[1],
                        feature.geometry.coordinates[0]
                      ],
                      highlightStyle
                    )
                  );
              }
            });

            this_vue.setSearch({
              name: layer.feature.properties.NAME,
              address: layer.feature.properties.ADDRESS1,
              source: "park",
              id: L.stamp(layer),
              lat: layer.feature.geometry.coordinates[1],
              lng: layer.feature.geometry.coordinates[0]
            });
          }
        }
      });
    },
    setOnlineGeoJsonData(geoJsonData) {
      var this_vue = this;     
          return L.geoJson(geoJsonData, {
            
              pointToLayer: function(feature, latlng) {
                // console.log(feature.properties.item.user.id);
              
                  return L.marker(latlng, {
                    pmIgnore: true,
                    icon: L.icon({
                      iconUrl: this_vue.getIconUrl(feature.properties.item.type),
                      iconSize: [24, 28],
                      iconAnchor: [12, 28],
                      popupAnchor: [0, -25]
                    }),
                    title: feature.properties.item.type,
                    alt: feature.properties.item.type,
                    riseOnHover: true,
                    pane: this_vue.createPane(feature)
                  });
              },
              onEachFeature: function(feature, layer) {
                if (feature.properties) {
                  layer.on({
                    click: function(e) {
                        this_vue.setHighlight(feature.geometry.coordinates[1], feature.geometry.coordinates[0]);
                        this_vue.setView(feature.geometry.coordinates[1], feature.geometry.coordinates[0]);
                        this_vue.setSelectOnTimeline([
                          feature.properties.item.type + 
                          '_'+ feature.properties.item.tst.time_stamp]);
                        window.open(feature.properties.item.link.post, '_blank');
                        



                    }
                  });
                  layer.feature.properties.item.map_id = L.stamp(layer);
                  // this_vue.feedSet(layer.feature.properties.item);
                  this_vue.timelineSet({
                    className: 'vis-item-type__'+ layer.feature.properties.item.type,
                    id: layer.feature.properties.item.type + 
                    '_' + layer.feature.properties.item.tst.time_stamp,
                    map_id: L.stamp(layer),
                    group: layer.feature.properties.item.type,
                    start: this_vue.timelineGetStartTime(layer.feature.properties.item),
                    content: this_vue.timelineGetContent(layer.feature.properties.item),
                    db: layer.feature.properties.item
                    });
                  // this_vue.setSearch({
                  //   name: layer.feature.properties.item.type,
                  //   address: layer.feature.properties.item.msg,
                  //   source: layer.feature.properties.item.type,
                  //   id: L.stamp(layer),
                  //   lat: layer.feature.geometry.coordinates[1],
                  //   lng: layer.feature.geometry.coordinates[0]
                  // });
                }
              }
            });
    },
    setOnlineGeoJsonData_route(geoJsonData) {
      var this_vue = this;
      return L.geoJson(geoJsonData, {
        pmIgnore: true,
        style: function(feature) {
          return {
            color: routeColors[feature.properties.route_id],
            weight: 3,
            opacity: 1
          };
        },
        onEachFeature: function(feature, layer) {
          if (feature.properties) {
            // layer.on({
            //   click: function(e) {
            //   }
            // });
          }
          //подсветка марш
          layer.on({
            mouseover: function(e) {
              var layer = e.target;
              layer.setStyle({
                weight: 3,
                color: "#c3c3c1",
                opacity: 1
              });
              if (!L.Browser.ie && !L.Browser.opera) {
                layer.bringToFront();
              }
            },
            mouseout: function(e) {
              this_vue.routes_map.resetStyle(e.target);
            }
          });
        }
      });
    },
    // выделение района от клика из поиска
    setStyle_borough() {
      console.log("setStyle3");
      var this_vue = this;
      this.$refs.map.mapObject._layers[this.select_borough].openPopup();
      this.$refs.map.mapObject._layers[
        this.select_borough
      ]._popup._container.addEventListener("click", function(e) {
        console.log("One of the many Small Polygon Links was clicked");
      });
      this.$refs.map.mapObject._layers[this.select_borough].setStyle({
        weight: 5,
        fill: true,
        color: "#c3c3c1",
        opacity: 1
      });
      setTimeout(function() {
        this_vue.resetStyle_borough();
      }, 1300);
    },
    resetStyle_borough() {
      this.$refs.map.mapObject._layers[this.select_borough].setStyle({
        color: "black",
        fill: false,
        weight: 2,
        opacity: 1,
        interactive: false
      });
    },
    
    // transition(animation, name) {
    //   //this.PopupPage.name = name
    //   //this.PopupPage.name = name
    //   this.$store.commit("navigator/options", {
    //     // Sets animations
    //     animation: animation,
    //     // Resets default options
    //     callback: () => this.$store.commit("navigator/options", {})
    //   });
    //   this.$store.commit("navigator/push", {
    //     extends: Popup,
    //     data() {
    //       return {
    //         animation: animation
    //       };
    //     }
    //   });
    // },
    overlayadd(e) {
      switch (e.layer) {
        case this.shopLayer:
          this.addClusterLayer(this.shop_map);
          break;
        case this.masterLayer:
          this.addClusterLayer(this.master_map);
          break;
        case this.parkLayer:
          this.addClusterLayer(this.park_map);
          break;
        case this.eventLayer:
          this.addClusterLayer(this.event_map);
          this.timelineVisibleGroup({visible: true, type: 'event'});
          break;
        case this.nowLayer:
          this.addClusterLayer(this.now_map);
          this.timelineVisibleGroup({visible: true, type: 'now'});          
          break;
        case this.usersLayer:
          this.addClusterLayer(this.users_map);
          this.timelineVisibleGroup({visible: true, type: 'users'});          
          break;
        case this.reportLayer:
          this.addClusterLayer(this.report_map);
          this.timelineVisibleGroup({visible: true, type: 'report'});          
          break;
        case this.questionLayer:
          this.addClusterLayer(this.question_map);
          this.timelineVisibleGroup({visible: true, type: 'question'});          
          break;
        case this.marketLayer:
          this.addClusterLayer(this.market_map);
          this.timelineVisibleGroup({visible: true, type: 'market'});          
          break;
        case this.sosLayer:
          this.addClusterLayer(this.sos_map);
          this.timelineVisibleGroup({visible: true, type: 'sos'});          
          break;  
        // case "event":
        //   this.addClusterLayer(this.shop_map)
        //   break;
        // case "roadbike":
        //   this.addClusterLayer(this.shop_map)
        //   break;
        default:
          // console.log("нет overlayadd" + e.layer);
      }
    },
    overlayremove(e) {
      switch (e.layer) {
        case this.shopLayer:
          this.removeLayer(this.shop_map);
          break;
        case this.masterLayer:
          this.removeLayer(this.master_map);
          break;
        case this.parkLayer:
          this.removeLayer(this.park_map);
          break;
        case this.eventLayer:
          this.removeLayer(this.event_map);
          this.timelineVisibleGroup({visible: false, type: 'event'});          
          break;
        case this.nowLayer:
          this.removeLayer(this.now_map);
          this.timelineVisibleGroup({visible: false, type: 'now'});
          break;
        case this.usersLayer:
          this.addClusterLayer(this.users_map);
          this.timelineVisibleGroup({visible: false, type: 'users'});          
          break;
        case this.reportLayer:
          this.addClusterLayer(this.report_map);
          this.timelineVisibleGroup({visible: false, type: 'report'});          
          break;
        case this.questionLayer:
          this.addClusterLayer(this.question_map);
          this.timelineVisibleGroup({visible: false, type: 'question'});          
          break;
        case this.marketLayer:
          this.addClusterLayer(this.market_map);
          this.timelineVisibleGroup({visible: false, type: 'market'});          
          break;
        case this.sosLayer:
          this.addClusterLayer(this.sos_map);
          this.timelineVisibleGroup({visible: false, type: 'sos'});          
          break;  

        default:
          console.log("нет overlayremove" + e.layer);
      }
    }
  },
  mounted() {
    this.initMap();
      //Block only map dragging
      // or, add to an existing map:
      //map.addControl(new L.Control.Fullscreen());
      var this_map = this.$refs.map.mapObject;
      // console.log(this_map);
      
      this_map.on('fullscreenchange', () => {
          if (this_map.isFullscreen()) {
            // this_map.dragging.enable();
            if(this.isAuthenticated && this.botTopic === 'change_bikemodel'){
              this.init_pm_controls({
                position: 'topleft',
                drawCircle: false,
                drawMarker: false,
                drawRectangle: false,
                drawPolygon: false,
                drawCircle: false,
                editMode: false,
                dragMode: false,
                cutPolygon: false,
                removalMode: false
              })
              // enable polygon drawing mode
              this.$refs.map.mapObject.pm.enableDraw('Line', {
                snappable: false,
              });
              // setTimeout(() => {
              //   this.$tours['TourPm'].start();
              // }, 2000);
              
            }
              console.log('entered fullscreen');
          } else {
              console.log('exited fullscreen');
            // this_map.dragging.disable();
            this_map.pm.removeControls();
              // this.init_pm_controls({
              //   position: 'topleft',
              //   drawPolyline: false,
              //   drawCircle: false,
              //   drawMarker: false,
              //   drawRectangle: false,
              //   drawPolygon: false,
              //   drawCircle: false,
              //   editMode: false,
              //   dragMode: false,
              //   cutPolygon: false,
              //   removalMode: false
              // })         
            // this.$tours['TourPm'].end();
          }
      });
     
          console.log("this.isAuthenticated" + this.isAuthenticated);
      

    
      // listen to vertexes being added to currently drawn layer (called workingLayer)
      this_map.on('pm:drawstart', ({ workingLayer }) => {
        workingLayer.on('pm:vertexadded', e => {
          console.log(e);
          this.set_user_input_geojson(workingLayer.toGeoJSON());
        });
      });
      this_map.on('pm:drawend', e => {
          console.log(e);
          // this.alertDialog1Visible = true;
          // e.sourceTarget.remove();
          // this.showPopover('div.leaflet-pane.leaflet-overlay-pane', 'down', true);
       
      });
      this_map.on('pm:create', e => {
          console.log(e);
          this_map.toggleFullscreen();
          this.alertDialog1Visible = true;
          this_map.removeLayer(e.layer);
          // this.showPopover('div.leaflet-pane.leaflet-overlay-pane', 'down', true);
       
      });
      this_map.on('pm:', e => {
          console.log(e);
          
          // this_map.removeLayer(e.layer);
          // this.showPopover('div.leaflet-pane.leaflet-overlay-pane', 'down', true);
       
      });
  }
};
</script>
<style>
@import "leaflet.markercluster/dist/MarkerCluster.css";
@import "leaflet.markercluster/dist/MarkerCluster.Default.css";
@import "leaflet.pm/dist/leaflet.pm.css";
@import "vue-tour/dist/vue-tour.css";
</style>

<style scoped>
.camera {
  width: 100%;
  height: 100%;
  background-color: lightgrey;
  vertical-align: middle;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}

.hide {
  position: fixed;
  right: 0;
  height: 100%;
  width: 100px;
  z-index: 800;
}
/* Default icon URLs */
.leaflet-default-icon-path img {
  background-image: url(../../node_modules/vue2-leaflet/examples/static/images/marker-icon.png);
}

.alert-dialog-container {
  height: auto;
  overflow: auto;
}
.card {
  background-color: white;
  background-image: url(../assets/img/sushi-bg.jpg);
  background-repeat: no-repeat;
  background-size: cover;
  color: white;
  height: 250px;
}

.card-toolbar ons-back-button span {
  color: white;
}

.card-name {
  font-weight: 600;
  font-size: 20px;
  padding: 66px 0 8px 0;
  text-align: center;
}

.card-desc {
  font-size: 14px;
  font-weight: 400;
  opacity: 0.9;
  text-align: center;
  line-height: 1.4;
}

.rating {
  text-align: center;
  position: relative;
  height: 0px;
}

.rating-num {
  position: relative;
  top: -24px;
  height: 24px;
  color: white;
  line-height: 24px;
  font-size: 12px;
  font-weight: 600;
  text-align: center;
  border-radius: 4px 4px 0 0;
  padding: 0 6px;
  background-color: #eb482f;
  color: white;
  width: auto;
  margin: 0 auto 0 auto;
  display: inline-block;
}

.rating-num ons-icon {
  font-size: 11px;
  vertical-align: -0px;
}

.action-col {
  text-align: center;
  opacity: 0.4;
  padding: 10px 0 8px;
}

.action-col:active {
  opacity: 0.7;
}

.action-col ons-button {
  padding: 0;
  line-height: 1;
}

.action-icon {
  padding: 0 0 4px 0;
}

.action-icon ons-icon {
  font-size: 28px;
}

.action-label {
  font-size: 18px;
}

.prop-desc {
  font-size: 14px;
  opacity: 0.7;
}

.prop-desc ons-icon {
  font-size: 14px;
  vertical-align: -0px;
  opacity: 0.5;
}
</style>
