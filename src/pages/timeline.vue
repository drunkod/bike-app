<template>
  <div class="panelvis" id="panelvis">
    <div style="position:relative;">
      <div style="display: flex;justify-content: space-around;">
        <v-ons-button id="timeline_button_up" class="up" modifier="outline" @click="move(0.2)">
          <v-ons-icon size="16px" icon="fa-caret-up"></v-ons-icon>
        </v-ons-button>
      </div>
      <div style="display: flex;justify-content: space-around;">
        <v-ons-button id="timeline_button_left" class="left" modifier="outline" @click="move(-0.2)">
          <v-ons-icon size="16px" icon="fa-caret-right"></v-ons-icon>
        </v-ons-button>
        <v-ons-button
          id="timeline_button_right"
          class="right"
          modifier="outline"
          @click="move(0.2)"
        >
          <v-ons-icon size="16px" icon="fa-caret-left"></v-ons-icon>
        </v-ons-button>
      </div>
      <timeline
        ref="timeline"
        :items="items"
        :groups="groups"
        :options="options"
        :events="['click', 'select', 'items-add', 'rangechanged', 'changed']"
        @select="onSelected($event)"
        @items-add="onItemsAdd"
        @rangechanged="VisibleItemsAddToMap"
        @changed="TimelineChanged"
      ></timeline>
    </div>
  </div>
</template>

<script>
var moment = require("moment");
import { Timeline } from "vue2vis";

import {
  // mapActions,
  mapState,
  mapGetters,
  mapMutations
} from "vuex";

export default {
  components: { Timeline },
  data() {
    return {
      //     groups: new DataSet([{
      //   	id: 'now',
      //     content: ''
      //   }]),
      //    items: new DataSet([{
      //   	id: 0,
      //     group: 'now',
      //     start: new Date(),
      //     content: 'Item 1'
      //   }]),
      minorLabels: {
        millisecond: "SSS",
        second: "s",
        minute: "HH:mm",
        hour: "HH:mm",
        weekday: "ddd D",
        day: "ddd D",
        week: "D",
        month: "MMM",
        quarter: "MMM",
        year: "YYYY"
      },
      majorLabels: {
        millisecond: "HH:mm:ss",
        second: "D MMMM HH:mm",
        minute: "ddd D MMMM",
        hour: "ddd D MMMM",
        weekday: "MMMM YYYY",
        day: "MMMM YYYY",
        week: "MMMM YYYY",
        month: "YYYY",
        quarter: "YYYY",
        year: ""
      },
      options: {
        editable: false,
        locale: "ru",
        start: this.now()
          .clone()
          .add(-3, "days"),
        end: this.now()
          .clone()
          .add(8, "days"),
        zoomMin: 1000 * 60 * 60 * 24, // a day
        zoomMax: 1000 * 60 * 60 * 24 * 30 * 3, // three months
        // height: 100,
        //     rollingMode: {
        //   follow: true,
        //   offset: 0.5
        // },
        // margin: { axis: 40 },
        // timeAxis: {scale: 'minute', step: 5},
        format: {
          minorLabels: (date, scale, step) => {
            //второстепенная ячейка даты
            var format = this.minorLabels[scale];
            var moment_date = `<div class="data-item-moment-data">${this.getMomentDayFormat(
              date,
              format
            )} </div>`;
            var today_format = this.getNameDays(date)
              ? '<div class="data-item-' +
                this.getNameDays(date) +
                '">' +
                this.getNameDays(date) +
                "</div>"
              : "";
            // noinspection FallThroughInSwitchStatementJS
            switch (scale) {
              case "week":
                if (this.isMajor(scale) && date.weekday() !== 0) {
                  return "";
                }
              case "day":
              case "weekday":
                console.log(step + scale);

                return format && format.length > 0
                  ? `<div id="date-item">
                       ${today_format}
                       ${moment_date}                      
                      </div>
                      <div id="weather-item">
                      <div><i class="wi wi-night-sleet"></i></div>
                      ${this.GetTemplateWeatherDay(date)}
                      </div>`
                  : "";

              case "hour":
                console.log(step + scale);
                return format && format.length > 0
                  ? `<div id="date-item" class="small" >
                       ${moment_date}
                      </div>
                      <div id="weather-item">
                      <div><i class="wi wi-night-sleet"></i></div>
                      ${this.GetTemplateWeatherHour(date)}
                      </div>`
                  : "";
              default:
                // eslint-disable-line no-fallthrough
                console.log(step + scale);
                // console.log(JSON.stringify(this.weather_day));
                return format && format.length > 0
                  ? scale + '<i class="wi wi-night-sleet"></i>'
                  : "";
            }
          },
          majorLabels: (date, scale, step) => {
            //главная ячейка даты
            var format = this.majorLabels[scale];
            var moment_date = `<div class="data-item-moment-data" style="margin-left: 10px;">${this.getMomentDayFormat(
              date,
              format
            )} </div>`;
            var today_format = this.getNameDays(date)
              ? '<div class="data-item-' +
                this.getNameDays(date) +
                '">' +
                this.getNameDays(date) +
                "</div>"
              : "";
            switch (scale) {
              case "hour":
                return format && format.length > 0
                  ? `<div style="display: flex; justify-content: space-between;">${today_format} ${moment_date}</div> `
                  : "";

              default:
                return format && format.length > 0 ? `${moment_date}` : "";
            }
          }
        }
      }
    };
  },
  updated() {
    this.$nextTick(function() {});
  },
  watch: {
    selected_items: function() {
      // this.items.update(this.items_now)
      console.log("change selected_items");
      this.select(this.selected_items);
      //   console.log("this.getWindow()" + JSON.stringify(this.getWindow()));
    },
    weather: function() {
      // this.items.update(this.items_now)
      console.log("change weather_items");
      console.log(JSON.stringify(this.weather));
    }
    //    items_now: function() {
    //         // this.items.update(this.items_now)
    //         console.log('change watcher items_now' + JSON.stringify(this.items_now));
    //         console.log('change watcher this.items' + JSON.stringify(this.items));
    //         console.log('change watcher visData.items.getIds' + JSON.stringify(this.$refs.timeline.visData.items.getIds()));

    //         this.timelineStage();
    //     }
  },
  computed: {
    ...mapState({
      groups: state => state.timeline.groups,
      items_now: state => state.timeline.now,
      // items_event: state => state.timeline.event,
      // items_report: state => state.timeline.report,
      selected_items: state => state.timeline.selected_items
    }),
    ...mapGetters({
      items: "timeline/items",
      weather: "weather/getWeatherData",
      weather_day: "weather/day"
    })
    // items: function() {
    //     return this.items_all
    // }
  },
  methods: {
    ...mapMutations({
      set_visible: "timeline/set_visible",
      set_invisible: "timeline/set_invisible",
      clear_visible: "timeline/clear_visible",
      clear_invisible: "timeline/clear_invisible",
      set_clicked_db: "map/set_clicked_db",
      setSelectOnTimeline: "timeline/set_selected_items"
    }),
    //format timeline
    isMajor(scale) {
      //todo
      //   if (this.switchedYear == true) {
      //     switch (this.scale) {
      //     case 'year':
      //     case 'quarter':
      //     case 'month':
      //     case 'week':
      //     case 'weekday':
      //     case 'day':
      //     case 'hour':
      //     case 'minute':
      //     case 'second':
      //     case 'millisecond':
      //         return true;
      //     default:
      //         return false;
      //     }
      // }
      // else if (this.switchedMonth == true) {
      //     switch (this.scale) {
      //     case 'week':
      //     case 'weekday':
      //     case 'day':
      //     case 'hour':
      //     case 'minute':
      //     case 'second':
      //     case 'millisecond':
      //         return true;
      //     default:
      //         return false;
      //     }
      // }
      // else if (this.switchedDay == true) {
      //     switch (this.scale) {
      //     case 'millisecond':
      //     case 'second':
      //     case 'minute':
      //     case 'hour':
      //         return true;
      //     default:
      //         return false;
      //     }
      // }
      var date = moment(moment());
      switch (scale) {
        case "millisecond":
          return date.milliseconds() == 0;
        case "second":
          return date.seconds() == 0;
        case "minute":
          return date.hours() == 0 && date.minutes() == 0;
        case "hour":
          return date.hours() == 0;
        case "weekday": // intentional fall through
        case "day":
          return date.date() == 1;
        case "week":
          return date.date() == 1;
        case "month":
          return date.month() == 0;
        case "quarter":
          return date.quarter() == 1;
        case "year":
          return false;
        default:
          return false;
      }
    },

    GetTemp({ temp }) {
      return `<div>${temp}<i class="wi wi-celsius"></i></div>`;
    },
    GetWind({ wind }) {
      return `<div><i class="wi wi-wind-beaufort-${wind.speed}"></i>
      </div>`;
    },
    GetTemplateWeatherHour(date) {
      let item = this.weather.find(({ day }) =>
        moment(day, moment.ISO_8601).isSame(moment(date))
      );
      return item ? this.GetTemp(item) + this.GetWind(item) : "";
    },
    GetTemplateWeatherDay(date) {
      let item = this.weather_day.find(({ day }) =>
        moment(day, moment.ISO_8601).isSame(moment(date), "day")
      );
      return item ? this.GetTemp(item) + this.GetWind(item) : "";
    },
    getNameDays(date) {
      switch (
        moment()
          .calendar(date)
          .split(" ")[0]
      ) {
        case "Today":
          return "Сегодня";
        case "Yesterday":
          return "Завтра";
        case "Tomorrow":
          return "Вчера";

        default:
          return false;
      }
    },
    getMomentDayFormat(date, format) {
      return moment(date).format(format);
    },
    //timeline buttons
    move(percentage) {
      var range = this.getWindow();
      var interval = range.end - range.start;
      this.$refs.timeline.setWindow(
        range.start.valueOf() - interval * percentage,
        range.end.valueOf() - interval * percentage
      );
    },
    TimelineChanged() {
      console.log("TimelineChanged ----------- #weather forceUpdate");
      console.log(this.weather_day);
      // WeatherVue.$mount("#weather");
    },
    // GetTemp_template(date, format, temp) {
    //   console.log(moment(date));
    //   console.log(this.weather_day);
    //   console.log(this.GetTemp(date));
    //   return '<div class="cd7">'<div id="grid">' + </div>';
    // },

    getWindow() {
      return this.$refs.timeline.getWindow();
    },
    select(payload) {
      this.$refs.timeline.setSelection([]);
      this.$refs.timeline.setSelection(payload, [{ focus: true }]);
    },
    now() {
      return moment()
        .minutes(0)
        .seconds(0)
        .milliseconds(0);
    },
    getVisibleItems() {
      return this.$refs.timeline.getVisibleItems();
    },
    getAllItems() {
      return this.$refs.timeline.visData.items.getIds();
    },

    timelineStage() {
      this.clear_visible();
      // console.log("set_visible" + JSON.stringify(this.$refs.timeline.visData.items.get(this.getVisibleItems())));
      this.set_visible(
        this.$refs.timeline.visData.items
          .get(this.getVisibleItems())
          .map(item => {
            return item.db;
          })
      );
      this.clear_invisible();

      this.set_invisible(
        this.$refs.timeline.visData.items
          .get(this.diff(this.getVisibleItems(), this.getAllItems()))
          .map(item => {
            return item.db;
          })
      );
    },
    diff(a1, a2) {
      var a = [],
        diff = [];

      for (var i = 0; i < a1.length; i++) {
        a[a1[i]] = true;
      }

      for (var i = 0; i < a2.length; i++) {
        if (a[a2[i]]) {
          delete a[a2[i]];
        } else {
          a[a2[i]] = true;
        }
      }

      for (var k in a) {
        diff.push(k);
      }

      return diff;
    },
    VisibleItemsAddToMap() {
      // if(this.items[0]){

      this.timelineStage();
      // };
      // this.setGeoJson(this.timelineStage('event'))
    },
    onItemsAdd() {
      //    console.log("onItemsAdd" + JSON.stringify(this.getVisibleItems()));
      this.timelineStage();
    },
    onSelected(e) {
      //    console.log("onSelected" + JSON.stringify(e.items[0]));
      if (e.items[0]) {
        this.set_clicked_db(
          this.$refs.timeline.visData.items.get(e.items[0]).db
        );
      } else {
        this.setSelectOnTimeline([]);
      }
    }
    // onClick(e){
    //    console.log("onClick" + JSON.stringify(e.items[0]));
    //    if (e.items[0]) {
    //         this.set_clicked_db(this.$refs.timeline.visData.items.get(e.items[0]).db);
    //    }
    // }
  }
};
</script>

<style>
@import "../assets/css/weather-icons-wind.min.css";
@import "../assets/css/weather-icons.min.css";
</style>
<style>
.vis-timeline .vis-bottom {
  height: 105px;
}
.vis-text {
  height: 85px;
}
#date-item {
  display: flex;
  flex-direction: row;
}
#date-item > div {
  font-size: 1em;
  padding: 0.25em;
  background: gold;
  text-align: center;
}
#weather-item {
  display: flex;
  flex-direction: column;
}
#weather-item > div {
  font-size: 1em;
  padding: 0.25em;
  background: gold;
  text-align: center;
}
.vis-item.vis-item-type__now {
  background-color: white;
  border-color: white;
  color: black;
  font-family: monospace;
  box-shadow: 0 0 8px rgb(77, 204, 66);
}
.vis-item.vis-dot.vis-item-type__now {
  border-color: rgb(77, 204, 66);
}
.vis-item.vis-line.vis-item-type__now {
  border-color: rgb(77, 204, 66);
}
.vis-item.vis-box.vis-item-type__now {
  border-radius: 0;
  border-width: 1px;
  font-size: 6pt;
  font-weight: bold;
  cursor: pointer;
}
.vis-item.vis-selected.vis-item-type__now {
  border-color: #c3c3c1;
  background-color: #eeeeee;
}

.vis-item.vis-item-type__event {
  background-color: white;
  border-color: white;
  color: black;
  font-family: monospace;
  box-shadow: 0 0 8px rgb(14, 228, 255);
}
.vis-item.vis-dot.vis-item-type__event {
  border-color: rgb(14, 228, 255);
}
.vis-item.vis-line.vis-item-type__event {
  border-color: rgb(14, 228, 255);
}
.vis-item.vis-box.vis-item-type__event {
  border-radius: 0;
  border-width: 1px;
  font-size: 6pt;
  font-weight: bold;
  cursor: pointer;
}
.vis-item.vis-selected.vis-item-type__event {
  border-color: #c3c3c1;
  background-color: #eeeeee;
}

.vis-item.vis-item-type__report {
  background-color: white;
  border-color: white;
  color: black;
  font-family: monospace;
  box-shadow: 0 0 8px #59b54f;
}
.vis-item.vis-dot.vis-item-type__report {
  border-color: #59b54f;
}
.vis-item.vis-line.vis-item-type__report {
  border-color: #59b54f;
}
.vis-item.vis-box.vis-item-type__report {
  border-radius: 0;
  border-width: 1px;
  font-size: 6pt;
  font-weight: bold;
  cursor: pointer;
}
.vis-item.vis-selected.vis-item-type__report {
  border-color: #c3c3c1;
  background-color: #eeeeee;
}

.vis-item.vis-item-type__users {
  background-color: white;
  border-color: white;
  color: black;
  font-family: monospace;
  box-shadow: 0 0 8px goldenrod;
}
.vis-item.vis-dot.vis-item-type__users {
  border-color: goldenrod;
}
.vis-item.vis-line.vis-item-type__users {
  border-color: goldenrod;
}
.vis-item.vis-box.vis-item-type__users {
  border-radius: 0;
  border-width: 1px;
  font-size: 6pt;
  font-weight: bold;
  cursor: pointer;
}
.vis-item.vis-selected.vis-item-type__users {
  border-color: #c3c3c1;
  background-color: #eeeeee;
}

.vis-item.vis-item-type__sos {
  background-color: white;
  border-color: white;
  color: black;
  font-family: monospace;
  box-shadow: 0 0 8px red;
}
.vis-item.vis-dot.vis-item-type__sos {
  border-color: red;
}
.vis-item.vis-line.vis-item-type__sos {
  border-color: red;
}
.vis-item.vis-box.vis-item-type__sos {
  border-radius: 0;
  border-width: 1px;
  font-size: 6pt;
  font-weight: bold;
  cursor: pointer;
}
.vis-item.vis-selected.vis-item-type__sos {
  border-color: #c3c3c1;
  background-color: #eeeeee;
}

.vis-item.vis-item-type__market {
  background-color: white;
  border-color: white;
  color: black;
  font-family: monospace;
  box-shadow: 0 0 8px #638eed;
}
.vis-item.vis-dot.vis-item-type__market {
  border-color: #638eed;
}
.vis-item.vis-line.vis-item-type__market {
  border-color: #638eed;
}
.vis-item.vis-box.vis-item-type__market {
  border-radius: 0;
  border-width: 1px;
  font-size: 6pt;
  font-weight: bold;
  cursor: pointer;
}
.vis-item.vis-selected.vis-item-type__market {
  border-color: #c3c3c1;
  background-color: #eeeeee;
}

.vis-item.vis-item-type__question {
  background-color: white;
  border-color: white;
  color: black;
  font-family: monospace;
  box-shadow: 0 0 8px #f5976c;
}
.vis-item.vis-dot.vis-item-type__question {
  border-color: #f5976c;
}
.vis-item.vis-line.vis-item-type__question {
  border-color: #f5976c;
}
.vis-item.vis-box.vis-item-type__question {
  border-radius: 0;
  border-width: 1px;
  font-size: 6pt;
  font-weight: bold;
  cursor: pointer;
}
.vis-item.vis-selected.vis-item-type__question {
  border-color: #c3c3c1;
  background-color: #eeeeee;
}

.vis-item.gray {
  background-color: white;
  border-color: white;
  color: black;
  font-family: monospace;
  box-shadow: 0 0 8px #08e3ff;
}
.vis-item.vis-dot.gray {
  border-color: #08e3ff;
}
.vis-item.vis-line.gray {
  border-color: #08e3ff;
}
.vis-item.vis-box.gray {
  border-radius: 0;
  border-width: 1px;
  font-size: 6pt;
  font-weight: bold;
  cursor: pointer;
}
.vis-item.vis-selected.gray {
  border-color: #c3c3c1;
  background-color: #eeeeee;
}
</style>

<style scoped>
.panelvis {
  font-size: 0.8em;
  background-color: rgba(255, 255, 255, 0.7);
  z-index: 10;
  bottom: -1100px;
  width: 100%;
  position: fixed;
}
#timeline_button_up {
  display: flex;
  flex-direction: row;
  justify-content: center;
  position: absolute;
  top: -10px;
  width: 50px;
  height: 13px;
  z-index: 10;
  background-color: azure;
  padding: 0px 0px;
  line-height: 10px;
}
#timeline_button_left {
  position: absolute;
  left: 0;
  bottom: 20px;
  height: 100px;
  padding: 0px 4px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  z-index: 10;
  background-color: azure;
}
#timeline_button_right {
  position: absolute;
  right: 0;
  bottom: 20px;
  height: 100px;
  padding: 0px 4px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  z-index: 10;
  background-color: azure;
}
.right-icon {
  margin-left: 10px;
}
.right-label {
  color: #666;
}
</style>
