<template>
  <v-ons-page >
    <div class="content">
    </div>
    <div id="map" style="height: 100%;">
    <v-map ref="map" @l-overlayremove="overlayremove" @l-overlayadd="overlayadd" :zoom="zoom" :center="center" :min-zoom="minZoom" :max-zoom="maxZoom" :dragging=dragging :fullscreenControl=fullscreenControl :bounds=bounds>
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
import markerClusterGroup from "leaflet.markercluster";
import {
  // mapActions,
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
        disableClusteringAtZoom: 16
      }
    };
  },
  watch: {
    posts_now: function() {
      console.log("change_geojson_now" + this.geoJson('now'));
      if (this.posts_now) {
        this.addOnlineBikeMap('now');
      }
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
      SelectedResult: state => state.search.SelectedResult
    }),
    ...mapGetters({ 
      geoJson: "db/geojson",
      posts_now: "db/posts_now"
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
      setSearch: "search/setSearch"
    }),
    initMap() {
      /* Overlay Layers */

      /* Подсветка под маркером */
      this.highlight = L.geoJson(null);
      var highlightStyle = {
        stroke: false,
        fillColor: "#00FFFF",
        fillOpacity: 0.7,
        radius: 10
      };
      this.boroughs_map = this.boroughs(null);
      axios.get("../../src/assets/geojson/boroughs.geojson").then(response => {
        this.boroughs_map.addData(response.data);
        this.$refs.map.mapObject.addLayer(this.boroughs_map);
      });
      this.roadbike_map = this.roadbike(null);
      axios.get("../../src/assets/geojson/roadbike.geojson").then(response => {
        this.roadbike_map.addData(response.data);
      });
      this.easyroute_map = this.easyroute(null);
      axios.get("../../src/assets/geojson/easyroute.geojson").then(response => {
        this.easyroute_map.addData(response.data);
      });
      this.route_map = this.route(null);
      axios.get("../../src/assets/geojson/route.geojson").then(response => {
        this.route_map.addData(response.data);
      });
      this.markers = new L.MarkerClusterGroup(this.clusterOptions);
      this.shopLayer = L.geoJson(null);
      this.shop_map = this.shop(null);
      axios.get("../../src/assets/geojson/shop.geojson").then(response => {
        this.shop_map.addData(response.data);
      });
      this.masterLayer = L.geoJson(null);
      this.master_map = this.master(null);
      axios.get("../../src/assets/geojson/master.geojson").then(response => {
        this.master_map.addData(response.data);
      });
      this.parkLayer = L.geoJson(null);
      this.park_map = this.park(null);
      axios.get("../../src/assets/geojson/park.geojson").then(response => {
        this.park_map.addData(response.data);
      });
      this.onlineBikeLayer = L.geoJson(null);
      this.onlineBike_map = this.onlineBike(null);
      this.addOnlineBikeMap('now');  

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
      this.addlayerControls();
    },
    addOnlineBikeMap(type){
      this.onlineBike_map.addData(this.geoJson(type));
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
          "<img src='../../src/assets/img/online.svg' width='24' height='28'>&nbsp;Онлайн": this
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
              iconUrl: "../../src/assets/img/shop.svg",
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
              iconUrl: "../../src/assets/img/repair.svg",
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
              iconUrl: "../../src/assets/img/park.svg",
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
          if (feature.properties.type_online === "sos") {
            return L.marker(latlng, {
              icon: L.icon({
                iconUrl: "../../src/assets/img/sos.svg",
                iconSize: [24, 28],
                iconAnchor: [12, 28],
                popupAnchor: [0, -25]
              }),
              title: feature.properties.NAME,
              riseOnHover: true
            });
          } else {
            return L.marker(latlng, {
              icon: L.icon({
                iconUrl: "../../src/assets/img/online.svg",
                iconSize: [24, 28],
                iconAnchor: [12, 28],
                popupAnchor: [0, -25]
              }),
              title: feature.properties.NAME,
              riseOnHover: true
            });
          }
        },
        onEachFeature: function(feature, layer) {
          if (feature.properties) {
            if (feature.properties.type_online === "sos") {
              var content =
                "<table class='table table-striped table-bordered table-condensed'>" +
                "<tr><th>Тип</th><td> SOS | НУЖНА ПОМОЩЬ</td></tr>" +
                "<tr><th>Время</th><td>" +
                new Date(Date.parse(feature.properties.TIME)).toTimeString(
                  "ru"
                ) +
                "</td></tr>" +
                "<tr><th>Проблема</th><td>" +
                feature.properties.NAME +
                "</td></tr>" +
                "<tr><th>Сообщение</th><td>" +
                feature.properties.opisanie +
                "</td></tr>" +
                "<tr><th>Об авторе</th><td>" +
                feature.properties.ABOUT_USER +
                "</td></tr>" +
                "<table><div id='" +
                process.env.CITY +
                "_live_" +
                feature.social +
                feature.id +
                "_" +
                feature.properties.EPOCH +
                "' class='hiper'> </div>";
            } else {
              var content =
                "<table class='table table-striped table-bordered table-condensed'>" +
                "<tr><th>Тип</th><td>" +
                feature.properties.type_online +
                "</td></tr>" +
                "<tr><th>Время</th><td>" +
                new Date(Date.parse(feature.properties.TIME)).toTimeString(
                  "ru"
                ) +
                "</td></tr>" +
                "<tr><th>Имя</th><td>" +
                feature.properties.NAME +
                "</td></tr>" +
                "<tr><th>Район</th><td>" +
                feature.properties.region_now +
                "</td></tr>" +
                "<tr><th>Место катания</th><td>" +
                feature.properties.now_place +
                "</td></tr>" +
                "<tr><th>Сообщение</th><td>" +
                feature.properties.opisanie +
                "</td></tr>" +
                "<tr><th>План</th><td>" +
                "Планирую кататься в течении " +
                feature.properties.NOW_TIME +
                " час(а)(ов)</td></tr>" +
                "<tr><th>Об авторе</th><td>" +
                feature.properties.ABOUT_USER +
                "</td></tr>" +
                "<table><div id='" +
                process.env.CITY +
                "_live_" +
                feature.social +
                feature.id +
                "_" +
                feature.properties.EPOCH +
                "' class='hiper'> </div>";
            }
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
                var _hcplive = {};
                _hcplive.widget_id = process.env.widget_id;
                _hcplive.xid =
                  process.env.CITY +
                  "_live_" +
                  feature.social +
                  feature.id +
                  "_" +
                  feature.properties.EPOCH;
                _hcplive.hc_disable = 1;
                _hcplive.append =
                  "#" +
                  process.env.CITY +
                  "_live_" +
                  feature.social +
                  feature.id +
                  "_" +
                  feature.properties.EPOCH;
                _hcplive.callback = function(app, init) {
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
                HC.widget("Stream", _hcplive, "add");
              }
            });

            if (layer.feature.properties.type_online === "sos") {
              // $("#feature-list tbody").append(
              //   '<tr class="feature-row" id="' +
              //     L.stamp(layer) +
              //     '" lat="' +
              //     layer.getLatLng().lat +
              //     '" lng="' +
              //     layer.getLatLng().lng +
              //     '"><td style="vertical-align: middle;"><img width="16" height="18" src="assets/img/sos.svg"></td><td class="feature-name" style="color: red;">' +
              //     layer.feature.properties.NAME +
              //     '</td><td style="vertical-align: middle;"><i class="fa fa-chevron-right pull-right"></i></td></tr>'
              // );

              var content_update =
                '<img id="' +
                L.stamp(layer) +
                '" lat="' +
                layer.getLatLng().lat +
                '" lng="' +
                layer.getLatLng().lng +
                '" width="16" height="18" src="assets/img/sos.svg"><span id="' +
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
                  className: "red",
                  content: content_update
                },
                function(call) {
                  console.log(call);
                }
              );
            } else {
              // $("#feature-list tbody").append(
              //   '<tr class="feature-row" id="' +
              //     L.stamp(layer) +
              //     '" lat="' +
              //     layer.getLatLng().lat +
              //     '" lng="' +
              //     layer.getLatLng().lng +
              //     '"><td style="vertical-align: middle;"><img width="16" height="18" src="assets/img/online.svg"></td><td class="feature-name">' +
              //     layer.feature.properties.NAME +
              //     '</td><td style="vertical-align: middle;"><i class="fa fa-chevron-right pull-right"></i></td></tr>'
              // );

              var content_update =
                '<img id="' +
                L.stamp(layer) +
                '" lat="' +
                layer.getLatLng().lat +
                '" lng="' +
                layer.getLatLng().lng +
                '" width="16" height="18" src="assets/img/online.svg"><span id="' +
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
            }

            this_vue.setSearch({
              name: layer.feature.properties.NAME,
              address: layer.feature.properties.ADDRESS1,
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
              iconUrl: "../../src/assets/img/event.svg",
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
      console.log(/[а-яА-Я]+ [а-яА-Я]+|[а-яА-Я]+/g.exec(e.name)[0]);
      switch (/[а-яА-Я]+ [а-яА-Я]+|[а-яА-Я]+/g.exec(e.name)[0]) {
        case "Магазины":
          this.addClusterLayer(this.shop_map);
          break;
        case "Мастерские":
          this.addClusterLayer(this.master_map);
          break;
        case "Парковки":
          this.addClusterLayer(this.park_map);
          break;
        case "Встречи":
          this.addClusterLayer(this.eventBike_map);
          break;
        case "Онлайн":
          this.addClusterLayer(this.onlineBike_map);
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
      console.log(/[а-яА-Я]+ [а-яА-Я]+|[а-яА-Я]+/g.exec(e.name)[0]);
      switch (/[а-яА-Я]+ [а-яА-Я]+|[а-яА-Я]+/g.exec(e.name)[0]) {
        case "Магазины":
          this.removeLayer(this.shop_map);
          break;
        case "Мастерские":
          this.removeLayer(this.master_map);
          break;
        case "Парковки":
          this.removeLayer(this.park_map);
          break;
        case "Встречи":
          this.removeLayer(this.eventBike_map);
          break;
        case "Онлайн":
          this.removeLayer(this.onlineBike_map);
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
