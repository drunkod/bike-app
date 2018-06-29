<template>
  <v-ons-page >
    <div class="content">
    </div>
    <div id="map" style="height: 100%;">
    <v-map ref="map" @l-click="onClick" @l-overlayremove="overlayremove" @l-overlayadd="overlayadd" :zoom="zoom" :center="center" :min-zoom="minZoom" :max-zoom="maxZoom" :dragging=dragging :fullscreenControl=fullscreenControl :bounds=bounds>
    <v-tilelayer :url="url" :attribution="attribution"></v-tilelayer>

    </v-map>
   
    </div>
    <v-ons-popover cancelable @click="actionSheetInfo.animation = 'none'; actionSheetInfo.visible = false; transition('lift-md', actionSheetInfo.title);"
        :visible.sync="actionSheetInfo.visible"
        target='.boroughs_popover'
        direction='down'
      >
        <p style="text-align: center">Lorem ipsum</p>
    </v-ons-popover>

  </v-ons-page>
</template>

<script>
import Popup from "./Popup.vue";
import axios from "axios";
import Leaflet from "leaflet";
import boroughsGeojson from "../../src/assets/geojson/boroughs.geojson"
import roadbikeGeojson from "../../src/assets/geojson/roadbike.geojson"
import easyrouteGeojson from "../../src/assets/geojson/easyroute.geojson"
import routeGeojson from "../../src/assets/geojson/route.geojson"
import shopGeojson from "../../src/assets/geojson/shop.geojson"
import masterGeojson from "../../src/assets/geojson/master.geojson"
import parkGeojson from "../../src/assets/geojson/park.geojson"

import shopSvg from "../../src/assets/img/shop.svg"
import repairSvg from "../../src/assets/img/repair.svg"
import parkSvg from "../../src/assets/img/park.svg"
import sosSvg from "../../src/assets/img/sos.svg"
import onlineSvg from "../../src/assets/img/now.svg"
import eventSvg from "../../src/assets/img/event.svg"

import "leaflet.markercluster";
import "leaflet.markercluster.layersupport";
import {
  mapActions,
   mapState,
   mapGetters,
  mapMutations
} from "vuex";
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
      // map: null,
      osm: null,
      osmb: null,
      osmhill: null,
      layerControl: null,
      highlightStyle: {
        stroke: false,
        fillColor: "#00FFFF",
        fillOpacity: 0.7,
        radius: 10
      },
      highlight: null,
      boroughs_map: null,
      roadbike_map: null,
      easyroute_map: null,
      route_map: null,
      shop_map: null,
      master_map: null,
      park_map: null,
      onlineBike_map: null,
      eventBike_map: null,
      markers: null,
      geoJsonLayer: null,
      zoom: 10,
      center: [process.env.lat_city, process.env.lon_city],
      minZoom: 1,
      maxZoom: 17,
      opacity: 1,
      url: tileProviders[0].url,
      attribution: tileProviders[0].attribution,
      dragging: false,
      draggable: true,
      fullscreenControl: true,
      alertDialog2Visible: false,
      dialog_title: "title dialog",
      dialog_html: "dfdf </br>",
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
    selected_items: function() {
      if(!this.selected_items[0]){
        this.clearHighlight()
      }
    }, 
    clicked_db: function() {
      switch (this.clicked_db.type) {
        case 'now':
          if (!this.$refs.map.mapObject.hasLayer(this.onlineBikeLayer)) {
            this.$refs.map.mapObject.addLayer(this.onlineBikeLayer)
          }
          this.$refs.map.mapObject.setView(
            [this.clicked_db.geo.lat, this.clicked_db.geo.long], 17);
          if (this.$refs.map.mapObject._layers[this.clicked_db.map_id]) {
            this.$refs.map.mapObject._layers[this.clicked_db.map_id].fire('click');
          }
          break;
      
        default:
          break;
      }
    },
    invisible_items: function() {
      console.log("change_invisible_items");
      console.log(this.invisible_items);
      var this_vue = this;  
        this.invisible_items.forEach(item => {
          this_vue.$refs.map.mapObject.getPane('pane_' + item.type + 
        '_'+ item.tst.time_stamp).style.display = 'none';
        this_vue.markers.removeLayer(this_vue.markers._layers[item.map_id])

        });
    },
    visible_items: function() {
      console.log("change_visible_items");
      console.log(this.visible_items);
      var this_vue = this;
      this.visible_items.forEach(item => {
          this_vue.$refs.map.mapObject.getPane('pane_' + item.type + 
        '_'+ item.tst.time_stamp).style.display = '';
          
          switch (item.type) {
          case 'now':
            this_vue.markers.addLayer(this_vue.onlineBike_map._layers[item.map_id])
            break;
         
          default:
            break;
        }
        });

    },
    geojson_now: function() {
      console.log("change_geojson_now");
        
        // this.clearTimeline(type);
        this.addMap(this.geojson_now);
    },
    
    db_now: function() {
      console.log("setGeoJson");
         this.setGeoJson(this.geoJson_fromDb('now'));
    },
    // эта функция запускается при любом изменении вопроса
    select_borough: function() {
      console.log("setStyle" + this.select_borough);
      if (this.select_borough) {
        this.setStyle_borough();
      }
    },
    click_layer_id: function() {
      console.log("click on marker" + this.select_borough);
      if (this.click_layer_id) {
        if (this.$refs.map.mapObject._layers[this.click_layer_id]) {
          this.$refs.map.mapObject._layers[this.click_layer_id].fire("click");
        }

      }
    },
    SelectedResult: function() {
      //когда изменяется выбранный результат
      console.log("SelectedResult" + this.SelectedResult);
      //переход на таб карты
        this.$store.commit("tabbar/set", 0);

        switch (this.SelectedResult.source) {
          case 'borough':
            console.log(this.SelectedResult);
            this.addMapLayer(this.boroughs_map);
            this.$store.commit("map/set_bounds", this.SelectedResult.bounds);
            this.clickMapLayer(this.SelectedResult.id);
            break;
          case 'shop':
            console.log(this.SelectedResult);
            this.addMapLayer(this.shopLayer);
            this.setView(this.SelectedResult.lat, this.SelectedResult.lng);
            this.clickMapLayer(this.SelectedResult.id);
            break;
          case 'master':
            console.log(this.SelectedResult);
            this.addMapLayer(this.masterLayer);
            this.setView(this.SelectedResult.lat, this.SelectedResult.lng);
            this.clickMapLayer(this.SelectedResult.id);
            break;
          case 'park':
            console.log(this.SelectedResult);
            this.addMapLayer(this.parkLayer);
            this.setView(this.SelectedResult.lat, this.SelectedResult.lng);
            this.clickMapLayer(this.SelectedResult.id);
            break;
          case 'onlinebike':
            console.log(this.SelectedResult);
            this.addMapLayer(this.onlineBikeLayer);
            this.setView(this.SelectedResult.lat, this.SelectedResult.lng);
            this.clickMapLayer(this.SelectedResult.id);
            break;
          case 'eventbike':
            console.log(this.SelectedResult);
            this.addMapLayer(this.eventBikeLayer);
            this.setView(this.SelectedResult.lat, this.SelectedResult.lng);
            this.clickMapLayer(this.SelectedResult.id);
            break;
          case 'roadbike':
            console.log(this.SelectedResult);
            this.addMapLayer(this.roadbike_map);
            this.clickMapLayer(this.SelectedResult.id);
            break;
          default:
            console.log("this.SelectedResult.source не найден" + this.SelectedResult);
        }
    },
  },
  computed: {
    ...mapState({
      SelectedResult: state => state.search.SelectedResult,
      geojson_now: state => state.map.geoJson.now,
      selected_geojson_now: state => state.map.SelectedGeoJson.now, 
      clicked_db: state => state.map.clicked_db,
      selected_items: state => state.timeline.selected_items      
      }),
    ...mapGetters({
      db_now: "db/db_now", 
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
    actionSheetInfo: function() {
      console.log("actionSheetInfo");
      return this.$store.state.map.actionSheetInfo;
    },
    ActionSheetOptionsAnimation: function() {
      console.log("ActionSheetOptionsAnimation");
      return this.actionSheetInfo.animation;
    }
  },
  methods: {
    ...mapMutations({
      setGeoJson:"map/setGeoJson",
      setSearch: "search/setSearch",
      timelineVisibleGroup: "timeline/visible_group",
      clearTimeline: "timeline/clear",
      setSelectOnTimeline: "timeline/set_selected_items",  
      }),
    ...mapActions(
      {
      timelineSet: "timeline/set"
    }),
    getContent(db){
      return '<img id="'+ db.map_id +'" width="16" height="18" src="assets/img/' + db.type + '.svg">' + db.msg.substr(db.msg, 15) + '...'
    },
    getClassName(type){
      switch (type) {
               case 'now':
                 return 'green';
               case 'users':
                 state.users.push(payload);
                 break;
               case 'event':
                 state.event.push(payload);
                 break;
               case 'report':
                 state.report.push(payload);
                 break;
               case 'sos':
                 return 'red';
               case 'market':
                 state.market.push(payload);
                 break;
               case 'question':
                 state.question.push(payload);
                 break;      
        default:
          break;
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
          n += markers[i].number;
          console.log(n);
          
          switch (markers[i].options.alt) {
            case 'now':
              icon = this.markers._defaultIconCreateFunction(cluster);
              icon.options.className += ' now-group';
              
              break;
          
            default:
              break;
          }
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
    geoJson_fromDb(type) {
          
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
          switch (type) {
            case "now":
            return {
                "type_post": type,
                "type": "FeatureCollection",
                "features": this.db_now.map(geoJsonFunc)
            }
            // case "users":
            // return {
            //   "type_post": name,
            //   "type": "FeatureCollection",
            //   "features": state.users.map(geoJsonFunc)
            // }
            // case "event":
            // return {
            //   "type_post": name,
            //   "type": "FeatureCollection",
            //   "features": state.event.map(geoJsonFunc)
            // }
            // case "report":
            // return {
            //   "type_post": name,
            //   "type": "FeatureCollection",
            //   "features": state.report.map(geoJsonFunc)
            // }
            // case "market":
            // return {
            //   "type_post": name,
            //   "type": "FeatureCollection",
            //   "features": state.market.map(geoJsonFunc)
            // }
            // case "question":
            // return {
            //   "type_post": name,
            //   "type": "FeatureCollection",
            //   "features": state.question.map(geoJsonFunc)
            // }
            default:
              console.log("нет такого geojsonа");
          }
    },
    initMap() {
      /* Overlay Layers */

      /* Подсветка под маркером */
      this.highlight = L.geoJson(null);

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
      this.onlineBikeLayer = L.geoJson(null);
      this.onlineBike_map = this.onlineBike(null);
      // this.addMap('now');  


      this.eventBikeLayer = L.geoJson(null);
      this.eventBike_map = this.eventBike(null);
      // axios.get("../../src/assets/geojson/eventBike.geojson").then(response => {
      //   this.eventBike_map.addData(response.data);
      // });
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
      //todo!!!
      this.clearTimeline(geojson.type_post)
             switch (geojson.type_post) {
               case 'now':
                 this.onlineBikeLayer.remove();
                 this.onlineBike_map.clearLayers();
                 this.onlineBike_map.addData(geojson);
                 this.$refs.map.mapObject.addLayer(this.onlineBikeLayer);
                 break;
               case 'users':
                 state.users.push(payload);
                 break;
               case 'event':
                 state.event.push(payload);
                 break;
               case 'report':
                 state.report.push(payload);
                 break;
               case 'sos':
                 state.sos.push(payload);
                 break;
               case 'market':
                 state.market.push(payload);
                 break;
               case 'question':
                 state.question.push(payload);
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
          "<img src='../../src/assets/img/now.svg' width='24' height='28'>&nbsp;Онлайн": this
            .onlineBikeLayer,
          "<img src='../../src/assets/img/event.svg' width='24' height='28'>&nbsp;Встречи": this
            .eventBikeLayer,
          "<img src='../../src/assets/img/park.svg' width='24' height='28'>&nbsp;Парковки": this
            .parkLayer,
          "<img src='../../src/assets/img/repair.svg' width='24' height='28'>&nbsp;Мастерские": this
            .masterLayer,
          "<img src='../../src/assets/img/shop.svg' width='24' height='28'>&nbsp;Магазины": this
            .shopLayer,
          "&nbsp;Районы города": this.boroughs_map
        },
        "Маршруты": {
          "Велодороги": this.roadbike_map,
          "Для новичков": this.easyroute_map,
          "Для любителей": this.route_map
        }
      };
      this.layerControl = L.control.groupedLayers(baseLayers, groupedOverlays, {
        collapsed: isCollapsed
      });
      this.layerControl.addTo(this.$refs.map.mapObject);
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
            .bindPopup("<b>Hello world!</b><br>I am a popup.", {
              className: "popover"
            })
            .addTo(this_vue.$refs.map.mapObject);
          console.log(layer._popup);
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
        style: function(feature) {
          return {
            color: roadbikeColors[feature.properties.route_id],
            weight: 3,
            opacity: 1
          };
        },
        onEachFeature: function(feature, layer) {
          if (feature.properties) {
            layer.on({
              click: function(e) {
                this_vue.alertDialog2Visible = true;
                this_vue.dialog_title =
                  "Привет мир! Привет мир!Привет мир! Привет мир! Привет мир!Привет мир! Привет мир! Привет мир!Привет мир! Привет мир! Привет мир!Привет мир! ";
                this_vue.dialog_html =
                  "<table class='table table-striped table-bordered table-condensed'>" +
                  "<tr><th>Название</th><td>" +
                  feature.properties.Line +
                  "</td></tr>" +
                  "<tr><th>Км</th><td>" +
                  feature.properties.Distance +
                  "</td></tr>" +
                  "<tr><th>Описание</th><td>" +
                  feature.properties.About +
                  "</td></tr>" +
                  "<tr><th>Цветовая метка</th><td>" +
                  feature.properties.Division +
                  "</td></tr>" +
                  "<table><div id='" +
                  process.env.CITY +
                  "_roadbike_" +
                  feature.id +
                  "' class='hiper'> </div>";

                var _hcp = {};
                _hcp.widget_id = process.env.widget_id;
                _hcp.xid = process.env.CITY + "_roadbike_" + feature.id;
                _hcp.hc_disable = 1;
                _hcp.append =
                  "#" + process.env.CITY + "_roadbike_" + feature.id;
                _hcp.callback = function(app, init) {
                  app.on("siteAuth", function(packet) {
                    console.log("event site auth =" + packet);
                  });
                  app.on("streamMessage", function(packet) {
                    console.log(
                      "event streamMessage =" + JSON.stringify(packet)
                    );
                  });
                  app.on("streamTopic", function(packet) {
                    console.log("event streamTopic =" + JSON.stringify(packet));
                  });
                  app.on("streamLike", function(packet) {
                    console.log("event streamLike =" + JSON.stringify(packet));
                  });
                };
                setTimeout(function() {
                  HC.widget("Stream", _hcp, "add");
                  console.log("Виджет грузим");
                }, 1);
              }
            });
          }
          layer.on({
            mouseover: function(e) {
              var layer = e.target;
              layer.setStyle({
                weight: 3,
                color: "#00FFFF",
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
        style: function(feature) {
          return {
            color: easyrouteColors[feature.properties.route_id],
            weight: 3,
            opacity: 1
          };
        },
        onEachFeature: function(feature, layer) {
          if (feature.properties) {
            layer.on({
              click: function(e) {
                this_vue.alertDialog2Visible = true;
                this_vue.dialog_title = "Привет мир!";
                this_vue.dialog_html =
                  "<table class='table table-striped table-bordered table-condensed'>" +
                  "<tr><th>Название</th><td>" +
                  feature.properties.Line +
                  "</td></tr>" +
                  "<tr><th>Км</th><td>" +
                  feature.properties.Distance +
                  "</td></tr>" +
                  "<tr><th>Описание</th><td>" +
                  feature.properties.About +
                  "</td></tr>" +
                  "<tr><th>Цветовая метка</th><td>" +
                  feature.properties.Division +
                  "</td></tr>" +
                  "<table><div id='" +
                  process.env.CITY +
                  "_easyroute_" +
                  feature.id +
                  "' class='hiper'> </div>";
                var _hcp = {};
                _hcp.widget_id = process.env.widget_id;
                _hcp.xid = process.env.CITY + "_easyroute_" + feature.id;
                _hcp.hc_disable = 1;
                _hcp.append =
                  "#" +
                  process.env.CITY +
                  "_" +
                  process.env.CITY +
                  "_easyroute_" +
                  feature.id;
                _hcp.callback = function(app, init) {
                  app.on("siteAuth", function(packet) {
                    console.log("event site auth =" + packet);
                  });
                  app.on("streamMessage", function(packet) {
                    console.log(
                      "event streamMessage =" + JSON.stringify(packet)
                    );
                  });
                  app.on("streamTopic", function(packet) {
                    console.log("event streamTopic =" + JSON.stringify(packet));
                  });
                  app.on("streamLike", function(packet) {
                    console.log("event streamLike =" + JSON.stringify(packet));
                  });
                };
                setTimeout(function() {
                  HC.widget("Stream", _hcp, "add");
                  console.log("Виджет грузим");
                }, 1);
              }
            });
          }
          layer.on({
            mouseover: function(e) {
              var layer = e.target;
              layer.setStyle({
                weight: 3,
                color: "#00FFFF",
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
        style: function(feature) {
          return {
            color: routeColors[feature.properties.route_id],
            weight: 3,
            opacity: 1
          };
        },
        onEachFeature: function(feature, layer) {
          if (feature.properties) {
            layer.on({
              click: function(e) {
                this_vue.alertDialog2Visible = true;
                this_vue.dialog_title = "Привет мир!";
                this_vue.dialog_html =
                  "<table class='table table-striped table-bordered table-condensed'>" +
                  "<tr><th>Название</th><td>" +
                  feature.properties.Line +
                  "</td></tr>" +
                  "<tr><th>Км</th><td>" +
                  feature.properties.Distance +
                  "</td></tr>" +
                  "<tr><th>Описание</th><td>" +
                  feature.properties.About +
                  "</td></tr>" +
                  "<tr><th>Цветовая метка</th><td>" +
                  feature.properties.Division +
                  "</td></tr>" +
                  "<table><div id='" +
                  process.env.CITY +
                  "_route_" +
                  feature.id +
                  "' class='hiper'> </div>";
                var _hcp = {};
                _hcp.widget_id = process.env.widget_id;
                _hcp.xid = process.env.CITY + "_route_" + feature.id;
                _hcp.hc_disable = 1;
                _hcp.append = "#" + process.env.CITY + "_route_" + feature.id;
                _hcp.callback = function(app, init) {
                  app.on("siteAuth", function(packet) {
                    console.log("event site auth =" + packet);
                  });
                  app.on("streamMessage", function(packet) {
                    console.log(
                      "event streamMessage =" + JSON.stringify(packet)
                    );
                  });
                  app.on("streamTopic", function(packet) {
                    console.log("event streamTopic =" + JSON.stringify(packet));
                  });
                  app.on("streamLike", function(packet) {
                    console.log("event streamLike =" + JSON.stringify(packet));
                  });
                };
                setTimeout(function() {
                  HC.widget("Stream", _hcp, "add");
                  console.log("Виджет грузим");
                }, 1);
              }
            });
          }
          //подсветка марш
          layer.on({
            mouseover: function(e) {
              var layer = e.target;
              layer.setStyle({
                weight: 3,
                color: "#00FFFF",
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
                this_vue.alertDialog2Visible = true;
                this_vue.dialog_title = "Привет мир!";
                this_vue.dialog_html =
                  "<table class='table table-striped table-bordered table-condensed'>" +
                  "<tr><th>Название</th><td>" +
                  feature.properties.NAME +
                  "</td></tr>" +
                  "<tr><th>Часы работы</th><td>" +
                  feature.properties.WORKING_HOURS +
                  "</td></tr>" +
                  "<tr><th>Телефон</th><td>" +
                  feature.properties.TEL +
                  "</td></tr>" +
                  "<tr><th>Адрес</th><td>" +
                  feature.properties.ADDRESS1 +
                  "</td></tr>" +
                  "<tr><th>Сайт</th><td><a class='url-break' href='http://" +
                  feature.properties.URL +
                  "' target='_blank'>" +
                  feature.properties.URL +
                  "</a></td></tr>" +
                  "<table><div id='" +
                  process.env.CITY +
                  "_shop_" +
                  feature.id +
                  "' class='hiper'> </div>";

                var _hcp = {};
                _hcp.widget_id = process.env.widget_id;
                _hcp.xid = process.env.CITY + "_shop_" + feature.id;
                _hcp.hc_disable = 1;
                _hcp.append = "#" + process.env.CITY + "_shop_" + feature.id;
                _hcp.callback = function(app, init) {
                  app.on("siteAuth", function(packet) {
                    console.log("event site auth =" + packet);
                  });
                  app.on("streamMessage", function(packet) {
                    console.log(
                      "event streamMessage =" + JSON.stringify(packet)
                    );
                  });
                  app.on("streamTopic", function(packet) {
                    console.log("event streamTopic =" + JSON.stringify(packet));
                  });
                  app.on("streamLike", function(packet) {
                    console.log("event streamLike =" + JSON.stringify(packet));
                  });
                };
                setTimeout(function() {
                  HC.widget("Stream", _hcp, "add");
                  console.log("Виджет грузим");
                }, 1);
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
            icon: L.icon({
              iconUrl: repairSvg,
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
            var content =
              "<table class='table table-striped table-bordered table-condensed'>" +
              "<tr><th>Название</th><td>" +
              feature.properties.NAME +
              "</td></tr>" +
              "<tr><th>Часы работы</th><td>" +
              feature.properties.WORKING_HOURS +
              "</td></tr>" +
              "<tr><th>Телефон</th><td>" +
              feature.properties.TEL +
              "</td></tr>" +
              "<tr><th>Адрес</th><td>" +
              feature.properties.ADDRESS1 +
              "</td></tr>" +
              "<tr><th>Сайт</th><td><a class='url-break' href='http://" +
              feature.properties.URL +
              "' target='_blank'>" +
              feature.properties.URL +
              "</a></td></tr>" +
              "<table><div id='" +
              process.env.CITY +
              "_master_" +
              feature.id +
              "' class='hiper'> </div>";
            layer.on({
              click: function(e) {
                // $("#feature-title").html(feature.properties.NAME);
                // $("#feature-info").html(content);
                // $("#featureModal").modal("show");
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
                var _hcp = {};
                _hcp.widget_id = process.env.widget_id;
                _hcp.xid = process.env.CITY + "_master_" + feature.id;
                _hcp.hc_disable = 1;
                _hcp.append = "#" + process.env.CITY + "_master_" + feature.id;
                _hcp.callback = function(app, init) {
                  app.on("siteAuth", function(packet) {
                    console.log("event site auth =" + packet);
                  });
                  app.on("streamMessage", function(packet) {
                    console.log(
                      "event streamMessage =" + JSON.stringify(packet)
                    );
                  });
                  app.on("streamTopic", function(packet) {
                    console.log("event streamTopic =" + JSON.stringify(packet));
                  });
                  app.on("streamLike", function(packet) {
                    console.log("event streamLike =" + JSON.stringify(packet));
                  });
                };
                HC.widget("Stream", _hcp, "add");
              }
            });
            // $("#feature-list tbody").append(
            //   '<tr class="feature-row" id="' +
            //     L.stamp(layer) +
            //     '" lat="' +
            //     layer.getLatLng().lat +
            //     '" lng="' +
            //     layer.getLatLng().lng +
            //     '"><td style="vertical-align: middle;"><img width="16" height="18" src="assets/img/repair.svg"></td><td class="feature-name">' +
            //     layer.feature.properties.NAME +
            //     '</td><td style="vertical-align: middle;"><i class="fa fa-chevron-right pull-right"></i></td></tr>'
            // );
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
            var content =
              "<table class='table table-striped table-bordered table-condensed'>" +
              "<tr><th>Название</th><td>" +
              feature.properties.NAME +
              "</td></tr>" +
              "<tr><th>Address</th><td>" +
              feature.properties.ADDRESS1 +
              "</td></tr>" +
              "<table><div id='" +
              process.env.CITY +
              "_park_" +
              feature.properties.ID +
              "' class='hiper'> </div>";
            layer.on({
              click: function(e) {
                // $("#feature-title").html(feature.properties.NAME);
                // $("#feature-info").html(content);
                // $("#featureModal").modal("show");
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
                var _hcppark = {};
                _hcppark.widget_id = process.env.widget_id;
                _hcppark.xid =
                  process.env.CITY + "_park_" + feature.properties.ID;
                _hcppark.hc_disable = 1;
                _hcppark.append =
                  "#" + process.env.CITY + "_park_" + feature.properties.ID;
                HC.widget("Stream", _hcppark);
              }
            });
            // $("#feature-list tbody").append(
            //   '<tr class="feature-row" id="' +
            //     L.stamp(layer) +
            //     '" lat="' +
            //     layer.getLatLng().lat +
            //     '" lng="' +
            //     layer.getLatLng().lng +
            //     '"><td style="vertical-align: middle;"><img width="16" height="18" src="assets/img/park.svg"></td><td class="feature-name">' +
            //     layer.feature.properties.NAME +
            //     '</td><td style="vertical-align: middle;"><i class="fa fa-chevron-right pull-right"></i></td></tr>'
            // );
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
    onlineBike(geoJsonData) {
      var this_vue = this;     
          return L.geoJson(geoJsonData, {
              pointToLayer: function(feature, latlng) {
                console.log(feature.properties.item.user.id);
              
                  return L.marker(latlng, {
                    icon: L.icon({
                      iconUrl: onlineSvg,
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
                        this_vue.setSelectOnTimeline([
                          feature.properties.item.type + 
                          '_'+ feature.properties.item.tst.time_stamp]);
                        window.open(feature.properties.item.link.post, '_blank');
                        



                    }
                  });
                  layer.feature.properties.item.map_id = L.stamp(layer);
                  // this_vue.feedSet(layer.feature.properties.item);
                  this_vue.timelineSet({
                    className: this_vue.getClassName(layer.feature.properties.item.type),
                    id: layer.feature.properties.item.type + 
                    '_' + layer.feature.properties.item.tst.time_stamp,
                    map_id: L.stamp(layer),
                    group: layer.feature.properties.item.type,
                    start: layer.feature.properties.item.tst.create,
                    content: this_vue.getContent(layer.feature.properties.item),
                    db: layer.feature.properties.item
                    });
                  this_vue.setSearch({
                    name: layer.feature.properties.item.type,
                    address: layer.feature.properties.item.msg,
                    source: "Online",
                    id: L.stamp(layer),
                    lat: layer.feature.geometry.coordinates[1],
                    lng: layer.feature.geometry.coordinates[0]
                  });
                }
              }
            });
    },
    eventBike(geoJsonData) {
      var this_vue = this;
      return L.geoJson(geoJsonData, {
        pointToLayer: function(feature, latlng) {
          return L.marker(latlng, {
            icon: L.icon({
              iconUrl: eventSvg,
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
            var content =
              "<table class='table table-striped table-bordered table-condensed'>" +
              "<tr><th>Тип</th><td>" +
              feature.properties.type_event +
              "</td></tr>" +
              "<tr><th>Дата</th><td>" +
              "Время: " +
              feature.properties.event_time +
              " Дата: " +
              feature.properties.event_date +
              "</td></tr>" +
              "<tr><th>Район</th><td>" +
              feature.properties.region_now +
              "</td></tr>" +
              "<tr><th>Место встречи</th><td>" +
              feature.properties.now_place +
              "</td></tr>" +
              "<tr><th>Название</th><td>" +
              feature.properties.NAME +
              "</td></tr>" +
              "<tr><th>Описание</th><td>" +
              feature.properties.opisanie +
              "</td></tr>" +
              "<tr><th>Об авторе</th><td>" +
              feature.properties.ABOUT_USER +
              "</td></tr>" +
              "<table><div id='" +
              process.env.CITY +
              "_event_" +
              feature.social +
              feature.id +
              "_" +
              feature.properties.EPOCH +
              "' class='hiper'> </div>";
            layer.on({
              click: function(e) {
                // $("#feature-title").html(feature.properties.NAME);
                // $("#feature-info").html(content);
                // $("#featureModal").modal("show");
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
                var _hcpevent = {};
                _hcpevent.widget_id = process.env.widget_id;
                _hcpevent.xid =
                  process.env.CITY +
                  "_event_" +
                  feature.social +
                  feature.id +
                  "_" +
                  feature.properties.EPOCH;
                _hcpevent.hc_disable = 1;
                _hcpevent.append =
                  "#" +
                  process.env.CITY +
                  "_event_" +
                  feature.social +
                  feature.id +
                  "_" +
                  feature.properties.EPOCH;
                _hcpevent.callback = function(app, init) {
                  app.on("siteAuth", function(packet) {
                    console.log("event site auth =" + packet);
                  });
                  app.on("streamMessage", function(packet) {
                    console.log(
                      "event streamMessage =" + JSON.stringify(packet)
                    );
                  });
                  app.on("streamTopic", function(packet) {
                    console.log("event streamTopic =" + JSON.stringify(packet));
                  });
                  app.on("streamLike", function(packet) {
                    console.log("event streamLike =" + JSON.stringify(packet));
                  });
                };
                HC.widget("Stream", _hcpevent, "add");
              }
            });
            // $("#feature-list tbody").append(
            //   '<tr class="feature-row" id="' +
            //     L.stamp(layer) +
            //     '" lat="' +
            //     layer.getLatLng().lat +
            //     '" lng="' +
            //     layer.getLatLng().lng +
            //     '"><td style="vertical-align: middle;"><img width="16" height="18" src="assets/img/event.svg"></td><td class="feature-name">' +
            //     layer.feature.properties.NAME +
            //     '</td><td style="vertical-align: middle;"><i class="fa fa-chevron-right pull-right"></i></td></tr>'
            // );
            console.log(
              "console.log(layer.feature.properties.NAME);" +
                layer.feature.properties.NAME
            );
            var content_update =
              '<img id="' +
              L.stamp(layer) +
              '" lat="' +
              layer.getLatLng().lat +
              '" lng="' +
              layer.getLatLng().lng +
              '" width="16" height="18" src="assets/img/event.svg"><span id="' +
              L.stamp(layer) +
              '" lat="' +
              layer.getLatLng().lat +
              '" lng="' +
              layer.getLatLng().lng +
              '">' +
              layer.feature.properties.NAME +
              "</span>";
            console.log(content_update);
            items.update(
              {
                id: layer.feature.id_items,
                content: content_update
              },
              function(call) {
                console.log(call);
              }
            );
            this_vue.setSearch({
              name: layer.feature.properties.NAME,
              address: layer.feature.properties.ADDRESS1,
              source: "event",
              id: L.stamp(layer),
              lat: layer.feature.geometry.coordinates[1],
              lng: layer.feature.geometry.coordinates[0]
            });
          }
        }
      });
    },
    // onlineBike(geoJsonData) {
    //   var this_vue = this;
    //   return L.geoJson(geoJsonData, {
    // },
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
        color: "#00FFFF",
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
    
    transition(animation, name) {
      //this.PopupPage.name = name
      //this.PopupPage.name = name
      this.$store.commit("navigator/options", {
        // Sets animations
        animation: animation,
        // Resets default options
        callback: () => this.$store.commit("navigator/options", {})
      });
      this.$store.commit("navigator/push", {
        extends: Popup,
        data() {
          return {
            animation: animation
          };
        }
      });
    },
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
        case this.eventBikeLayer:
          this.addClusterLayer(this.eventBike_map);
          break;
        case this.onlineBikeLayer:
          this.addClusterLayer(this.onlineBike_map);
          this.timelineVisibleGroup({visible: true, type: 'now'});          
          break;
        // case "eventbike":
        //   this.addClusterLayer(this.shop_map)
        //   break;
        // case "roadbike":
        //   this.addClusterLayer(this.shop_map)
        //   break;
        default:
          console.log("нет такого поиска");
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
        case this.eventBikeLayer:
          this.removeLayer(this.eventBike_map);
          break;
        case this.onlineBikeLayer:
          this.removeLayer(this.onlineBike_map);
          this.timelineVisibleGroup({visible: false, type: 'now'});
          break;
        // case "eventbike":
        //   state.eventbikeSearch.push(Search)
        //   break;
        // case "roadbike":
        //   state.roadbikeSearch.push(Search)
        //   break;
        default:
          console.log("нет такого поиска");
      }
    }
  },
  mounted() {
    this.initMap();
      //Block only map dragging
      // or, add to an existing map:
      //map.addControl(new L.Control.Fullscreen());
      var this_map = this.$refs;
      console.log(this_map);
      this.$refs.map.mapObject.on('fullscreenchange', function () {
          if (this_map.map.mapObject.isFullscreen()) {
            this_map.map.mapObject.dragging.enable();
              console.log('entered fullscreen');
          } else {
              console.log('exited fullscreen');
            this_map.map.mapObject.dragging.disable();
          }
      });
  }
};
</script>

<style scoped>
@import "~leaflet.markercluster/dist/MarkerCluster.css";
@import "~leaflet.markercluster/dist/MarkerCluster.Default.css";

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
