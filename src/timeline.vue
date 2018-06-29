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
        selected_items: function() {
            // this.items.update(this.items_now)
            console.log('change selected_items');
            this.select(this.selected_items);
        },
    //    items_now: function() {
    //         // this.items.update(this.items_now)
    //         console.log('change watcher items_now' + JSON.stringify(this.items_now));
    //         console.log('change watcher this.items' + JSON.stringify(this.items));
    //         console.log('change watcher visData.items.getIds' + JSON.stringify(this.$refs.timeline.visData.items.getIds()));
            
    //         this.timelineStage('now');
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
        db_now: "db/db_now",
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

        timelineStage(type){
            
            this.clear_visible(type);
            console.log("set_visible" + JSON.stringify(this.$refs.timeline.visData.items.get(this.getVisibleItems())));
            this.set_visible(this.$refs.timeline.visData.items.get(this.getVisibleItems(), 
                    { filter: item => item.group == type }).map(item => {
                       return item.db
                    }));
            this.clear_invisible(type);
            
            this.set_invisible(this.$refs.timeline.visData.items.get(this.diff(this.getVisibleItems(), this.getAllItems()), 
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

            
            
                // if(this.items[0]){
                
                this.timelineStage('now')
                // };
                // this.setGeoJson(this.timelineStage('event'))
            



        },
        onItemsAdd(){
           console.log("onItemsAdd" + JSON.stringify(this.getVisibleItems())); 
           this.timelineStage('now');
        },
        onSelected(e){
           console.log("onSelected" + JSON.stringify(e.items[0])); 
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
        .vis-item.green {
            background-color: white;
            border-color: white;
            color: black;
            font-family: monospace;
            box-shadow: 0 0 8px rgb(77, 204, 66);
            }
            .vis-item.vis-dot.green {
        border-color: rgb(77, 204, 66);
            }
            .vis-item.vis-line.green {
            border-color: rgb(77, 204, 66);
            }
            .vis-item.vis-box.green {
            border-radius: 0;
            border-width: 1px;
            font-size: 6pt;
            font-weight: bold;
            cursor: pointer;
            }
            .vis-item.vis-selected.green {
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
            
            
                .vis-item.red {
            background-color: white;
            border-color: white;
            color: red;
            font-family: monospace;
            box-shadow: 0 0 8px red;
            }
            .vis-item.vis-dot.red {
        border-color: red;
            }
            .vis-item.vis-line.red {
            border-color: red;
            }
            .vis-item.vis-box.red {
            border-radius: 0;
            border-width: 1px;
            font-size: 6pt;
            font-weight: bold;
            cursor: pointer;
            }
            .vis-item.vis-selected.red {
                border-color: #c3c3c1;
            background-color: #eeeeee;
            }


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
