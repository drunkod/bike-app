<!-- боковое меню -->
<template>
  <v-ons-page>
    <v-ons-splitter>
      <v-ons-splitter-side
        id="menu"
        :swipeable="swipeable"
        swipe-threshold="0.5"
        side="right"
        collapse
        width="260px"
        :swipe-target-width="md && 100"
        :animation="md ? 'overlay' : 'reveal'"
        :open.sync="isOpen"
      >
        <!-- в боковом сплитере меню -->
        <menu-page></menu-page>
      </v-ons-splitter-side>

      <v-ons-splitter-content>
        <!-- в таббар основной >>>>>>>>>>>>>>>>> -->
        <time2line :style="swipePositionTimeline"></time2line>

        <app-tabbar></app-tabbar>
      </v-ons-splitter-content>
    </v-ons-splitter>
  </v-ons-page>
</template>

<script>
import {
  // mapActions,
  // mapState,
  mapGetters
  // mapMutations
} from "vuex";
import time2line from "./pages/timeline.vue";

//в таббар основное >>>>>>>>>>>>>
import AppTabbar from "./AppTabbar.vue";
//в боковом сплитере меню
import MenuPage from "./pages/Menu.vue";

export default {
  data() {
    return {
      swipeable: false
    };
  },
  mounted() {
    this.swipeable = true;
  },
  computed: {
    ...mapGetters({
      tab_index: "tabbar/GetIndex"
    }),
    isOpen: {
      get() {
        return this.$store.state.splitter.open;
      },
      set(newValue) {
        this.$store.commit("splitter/toggle", newValue);
      }
    },
    swipePositionTimeline() {
      if (this.md && this.tab_index === 0) {
        return {
          bottom: "0px",
          transition: "all 0.25s cubic-bezier(0.4, 0.7, 0.5, 1)"
        };
      } else if (!this.md && this.tab_index === 0) {
        return {
          bottom: "48px",
          transition: "all 0.25s cubic-bezier(0.4, 0.7, 0.5, 1)"
        };
      }
    }
  },
  watch: {
    tab_index(newValue, oldValue) {
      if (newValue === 0) {
        console.log("tab_index:" + newValue);

        this.swipeable = false;
      } else {
        this.swipeable = true;
      }
    }
  },
  components: { AppTabbar, MenuPage, time2line }
};
</script>

<style>
ons-splitter-side[animation="overlay"] {
  border-left: 1px solid #bbb;
}
</style>
