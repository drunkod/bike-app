<template>
<div class="panelvis" id="panelvis">
    <timeline ref="timeline"
    :items="items"
    :groups="groups"
    :options="options"
    :events="['rangechanged']"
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
        options: {
            editable: true,
            locale: 'ru',
            start: this.now().clone().add(-3, 'days'),
  end: this.now().clone().add(11, 'days'),
  zoomMin: 1000 * 60 * 60 * 24, // a day
  zoomMax: 1000 * 60 * 60 * 24 * 30 * 3 // three months

        }
        }
    },
    mounted() {
    this.$nextTick(function () {
        
    })
    },
    watch: {
        items_now: function() {
            // this.items.update(this.items_now)
            
            this.timelineStage('now');
        }
    },
    computed: {
        ...mapState({
        groups: state => state.timeline.groups,
        items_now: state => state.timeline.now,
        // items_event: state => state.timeline.event,
        // items_report: state => state.timeline.report, 
        }),
    ...mapGetters({
        items_all: "timeline/items",
        db_now: "db/db_now",
              }),
        items: function() {
            return this.items_all
        }
    },
    methods: {
        ...mapMutations({
        set_visible: "timeline/set_visible",
        set_invisible: "timeline/set_invisible",
        clear_visible: "timeline/clear_visible",
        clear_invisible: "timeline/clear_invisible"    
        }),
    //     updTimeline(payload){
    //          switch (payload[0].type_post) {
    //            case 'now':
    //              this.$refs.timeline.visData.items.update(payload)
    //              break;
    //            case 'users':
    //              state.users = payload;
    //              break;
    //            case 'event':
    //              state.event = payload;
    //              break;
    //            case 'report':
    //              state.report = payload;
    //              break;
    //            case 'sos':
    //              state.sos = payload;
    //              break;
    //            case 'market':
    //              state.market = payload;
    //              break;
    //            case 'question':
    //              state.question = payload;
    //              break;
    //            default:
    //              break;
    // }
    // },
        now(){
            return moment().minutes(0).seconds(0).milliseconds(0);
        },
        getVisibleItems(){
            return this.$refs.timeline.getVisibleItems();
        },
        timelineStage(type){
            this.clear_visible(type);
            this.set_visible(this.$refs.timeline.visData.items.get(this.getVisibleItems(), 
                    { filter: item => item.group == type }).map(item => {
                       return item.db
                    }));
            this.clear_invisible(type);
            this.set_invisible(this.$refs.timeline.visData.items.get(this.diff(this.getVisibleItems(), this.$refs.timeline.visData.items.getIds()), 
                    { filter: item => item.group == type }).map(item => {
                       return item.db
                    }));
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
            console.log("VisibleItemsAddToMap" + JSON.stringify(this.getVisibleItems()));

            
            
                if(this.items[0]){
                
                this.timelineStage('now')};
                // this.setGeoJson(this.timelineStage('event'))
            



        }

    }
};
</script>

<style>



</style>

<style scoped>


.panelvis {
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
