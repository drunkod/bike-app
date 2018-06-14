<template>
<div class="panelvis">
    <timeline ref="timeline"
    :items="items"
    :groups="groups"
    :options="options">
    </timeline>
    </div>

</template>

<script>
var moment = require('moment');
import { Timeline, DataSet } from 'vue2vis';
import {
  // mapActions,
   //mapState,
   mapGetters,
  //mapMutations
} from "vuex";

export default {
    components: { Timeline },
    data() {
        return {
        groups: [{
            id: 0
        }],
        items: new DataSet(this.getItems),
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
        

//orientation: 'top',
  
    })
    },
    computed: {
    
    ...mapGetters({
      timeline_items: "db/timeline_items"
    }),
    getItems: function() {
            return this.timeline_items
    }
    },
    methods: {
        now(){
            return moment().minutes(0).seconds(0).milliseconds(0);
        }
    }
};
</script>

<style>



</style>

<style scoped>


.panelvis {
    background-color: rgba(255, 255, 255, 0.7);
    z-index: 1000000;
    bottom: -110px;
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
