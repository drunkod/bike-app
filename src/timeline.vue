<template>
<div class="panelvis" id="panelvis">
    <timeline ref="timeline"
    :items="items" 
    :groups="groups"
    :options="options"
    :events="['click', 'select', 'items-add', 'rangechanged']"
    
    @select="onSelected($event)"
    @items-add="onItemsAdd"
    @rangechanged="VisibleItemsAddToMap">
    </timeline>
    </div>

</template>

<script>
var moment = require('moment');
import { Timeline, DataSet } from 'vue2vis';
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
                millisecond:'SSS',
                second:     's',
                minute:     'HH:mm',
                hour:       'HH:mm',
                weekday:    'ddd D',
                day:        'D',
                week:       'D',
                month:      'MMM',
                quarter:    'MMM',
                year:       'YYYY'
            },
            majorLabels: {
                millisecond:'HH:mm:ss',
                second:     'D MMMM HH:mm',
                minute:     'ddd D MMMM',
                hour:       'ddd D MMMM',
                weekday:    'MMMM YYYY',
                day:        'MMMM YYYY',
                week:       'MMMM YYYY',
                month:      'YYYY',
                quarter:    'YYYY',
                year:       ''
            },          
        options: {
            editable: true,
            locale: 'ru',
            start: this.now().clone().add(-3, 'days'),
            end: this.now().clone().add(11, 'days'),
            zoomMin: 1000 * 60 * 60 * 24, // a day
            zoomMax: 1000 * 60 * 60 * 24 * 30 * 3, // three months
            format: {
                minorLabels: (date, scale, step) => {
                    //второстепенная ячейка даты
                    var format = this.minorLabels[scale];
                    // noinspection FallThroughInSwitchStatementJS
                    switch (scale) {
                        case 'week':
                        if(this.isMajor(scale) && date.weekday() !== 0){
                            return "";
                        }
                        default: // eslint-disable-line no-fallthrough
                        return (format && format.length > 0) ? moment(date).format(format) + '<i class="wi wi-night-sleet"></i>' : '';
                    }
                },
                majorLabels: (date, scale, step) => {
                    //главная ячейка даты
                      var format = this.majorLabels[scale];
                        return (format && format.length > 0) ? moment(date).format(format) + 'majorLabels' : '';
                }
            }
        }
        }
    },
    mounted() {
    this.$nextTick(function () {
        
    })
    },
    watch: {
        selected_items: function() {
            // this.items.update(this.items_now)
            console.log('change selected_items');
            this.select(this.selected_items);
            console.log('this.getWindow()'+ JSON.stringify(this.getWindow()));
        },
        weather: function() {
            // this.items.update(this.items_now)
            console.log('change weather_items');
            console.log(JSON.stringify(this.weather));
            this.$nextTick(function () {
            // var snackbarContainer = document.querySelector("div.vis-text.vis-minor.vis-day26.vis-july.vis-today.vis-current-month.vis-odd");
            this.weather.forEach(({
        day,
        time,
        cloud,
        rain,
        temp,
        atmos,
        wind,
        wind_max,
        wind_direction,
        humidity,
        sun,
        moon,
        moon_faze
      }) => {
              let newDiv = document.createElement("div");
        newDiv.innerHTML = '<i class="wi wi-night-sleet"></i>';
           let el = document.querySelector("div.vis-text.vis-minor.vis-day"+ moment(day, moment.ISO_8601).date());
                el.appendChild(newDiv);
                console.log(el.appendChild(newDiv));
                
                console.log('el.appendChild(newDiv)' + moment(day, moment.ISO_8601).date());
                
            });
})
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
        selected_items: state => state.timeline.selected_items, 
        }),
    ...mapGetters({
        items: "timeline/items",
        weather: "weather/getWeatherData"
              }),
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
        setSelectOnTimeline: "timeline/set_selected_items",     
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
                    case 'millisecond':
                    return (date.milliseconds() == 0);
                    case 'second':
                    return (date.seconds() == 0);
                    case 'minute':
                    return (date.hours() == 0) && (date.minutes() == 0);
                    case 'hour':
                    return (date.hours() == 0);
                    case 'weekday': // intentional fall through
                    case 'day':
                    return (date.date() == 1);
                    case 'week':
                    return (date.date() == 1);
                    case 'month':
                    return (date.month() == 0);
                    case 'quarter':
                    return (date.quarter() == 1);
                    case 'year':
                    return false;
                    default:
                    return false;
                }
        },
        UpdateWeather() {
            this.weather.forEach(({
                day,
                time,
                cloud,
                rain,
                temp,
                atmos,
                wind,
                wind_max,
                wind_direction,
                humidity,
                sun,
                moon,
                moon_faze
            }) => {
                    let newDiv = document.createElement("div");
                newDiv.innerHTML = '<i class="wi wi-night-sleet"></i>';
                let el = document.querySelector("div.vis-text.vis-minor.vis-day"+ moment(day, moment.ISO_8601).date());
                        el.appendChild(newDiv);
                        console.log(el.appendChild(newDiv));
                        
                        console.log('el.appendChild(newDiv)' + moment(day, moment.ISO_8601).date());
                        
                    });
        },
        
        getWindow(){
            return this.$refs.timeline.getWindow();
        },
        select(payload){
            this.$refs.timeline.setSelection([]);
            this.$refs.timeline.setSelection(payload,[{focus: true}]);	
        },
        now(){
            return moment().minutes(0).seconds(0).milliseconds(0);
        },
        getVisibleItems(){
            return this.$refs.timeline.getVisibleItems();
        },
        getAllItems(){
            return this.$refs.timeline.visData.items.getIds();
        },

        timelineStage(){
            
            this.clear_visible();
            // console.log("set_visible" + JSON.stringify(this.$refs.timeline.visData.items.get(this.getVisibleItems())));
            this.set_visible(this.$refs.timeline.visData.items.get(this.getVisibleItems())
            .map(item => { return item.db }));
            this.clear_invisible();
            
            this.set_invisible(this.$refs.timeline.visData.items.get(this.diff(this.getVisibleItems(), this.getAllItems()))
            .map(item => { return item.db }));
        },
        diff(a1, a2) {

            var a = [], diff = [];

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
        VisibleItemsAddToMap(){
            // console.log("VisibleItemsAddToMap" + JSON.stringify(this.getVisibleItems()));

            
            
                // if(this.items[0]){
                
                this.timelineStage()
                // };
                // this.setGeoJson(this.timelineStage('event'))
            



        },
        onItemsAdd(){
        //    console.log("onItemsAdd" + JSON.stringify(this.getVisibleItems())); 
           this.timelineStage();
        },
        onSelected(e){
        //    console.log("onSelected" + JSON.stringify(e.items[0])); 
           if (e.items[0]) {
                this.set_clicked_db(this.$refs.timeline.visData.items.get(e.items[0]).db);
           }else {
                this.setSelectOnTimeline([]);
                }
        },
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
@import "./assets/css/weather-icons-wind.min.css";
@import "./assets/css/weather-icons.min.css";
</style>
<style>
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
.right-icon {
  margin-left: 10px;
}
.right-label {
  color: #666;
}
</style>
