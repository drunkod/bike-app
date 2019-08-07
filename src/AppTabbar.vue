<template>
  <v-ons-page :style="swipePosition">
    <!-- тулбар с названием таба вверху -->
    <custom-toolbar :style="swipeTheme" modifier="white-content">
      <!-- <v-ons-toolbar-button slot="left" id="search-options" @click="searchOptionsVisible = true" modifier="white-content">
         Новости <v-ons-icon v-if="md" icon="md-caret-down"></v-ons-icon>
        <span v-else>Поиск</span>
      </v-ons-toolbar-button>-->
      {{ title }}
      <!-- кнопка вверху -->
      <!-- <v-ons-toolbar-button slot="right" modifier="white-content"
        @click="$store.commit('splitter/toggle'); showTip(null, 'Проведите слправа на лево пальцем!')"
      >
        <v-ons-icon icon="ion-navicon, material:md-menu"></v-ons-icon>
      </v-ons-toolbar-button>-->
    </custom-toolbar>
    <!-- <v-ons-tabbar swipeable animation="none">...</v-ons-tabbar> -->
    <div class="page53">
      <v-ons-tabbar
        :style="swipePositionTabbar"
        position="bottom"
        modifier="autogrow white-content"
        :on-swipe="md ? onSwipe : null"
        :tabbar-style="swipeTheme"
        :tabs="tabs"
        :index.sync="index"
        @postchange="showTip($event, 'Совет: Попробуй листать свайпом!');"
      >
        <!-- табы -->
        <v-ons-tab icon="ion-map, material:md-map"></v-ons-tab>
        <v-ons-tab icon="ion-ios-paper, material:md-collection-text"></v-ons-tab>
        <!-- <v-ons-tab icon="ion-chatboxes, material:md-comments"></v-ons-tab>
        <v-ons-tab icon="ion-chatboxes, material:md-comments"></v-ons-tab>-->
        <v-ons-tab
          icon="ion-search, material:md-search"
          @click="showTip(null, 'Click Search!'); $store.commit('search/open', true);"
        ></v-ons-tab>
        <v-ons-tab
          id="v-step-0"
          icon="ion-navicon, material:md-menu"
          @click.prevent="$store.commit('splitter/toggle')"
        ></v-ons-tab>
      </v-ons-tabbar>
    </div>

    <!-- <v-ons-popover cancelable direction="down" cover-target
      target="#search-options"
      :visible.sync="searchOptionsVisible"
    >
      <v-ons-list>
        <v-ons-list-item tappable
          v-for="(label, key, index) in ['Call history', 'Import/export', 'New contact', 'Settings']"
          @click="searchOptionsVisible = false"
          :key="label"
          :modifier="md ? 'nodivider' : 'longdivider'"
        >
                  <label class="center" for="switch1">
          Switch ({{ switchOn ? 'on' : 'off' }})
        </label> 
        <div class="right">
          <v-ons-switch :input-id=key>
          </v-ons-switch>
        </div>
          <div class="center">{{ label }}</div>
        </v-ons-list-item>
      </v-ons-list>
    </v-ons-popover>-->
  </v-ons-page>
</template>

<script>
import Map from "./pages/Map.vue";
import Feed from "./pages/Feed.vue";
// import Forms from './pages/Forms.vue';
// import Animations from './pages/Animations.vue';
// import Chat from './pages/Chat.vue';
import Search from "./pages/Search.vue";

// Just a linear interpolation formula
const lerp = (x0, x1, t) => parseInt((1 - t) * x0 + t * x1, 10);
// RGB colors
const red = [244, 67, 54];
const blue = [30, 136, 229];
const purple = [103, 58, 183];

export default {
  data() {
    return {
      searchOptionsVisible: false,
      myMessage: "",
      shutUp: !this.md,
      showingTip: false,
      colors: red,
      animationOptions: {},
      topPosition: 0,
      tabs: [
        {
          title: "Карта",
          label: "Map",
          icon: this.md ? null : "ion-map",
          page: Map,
          theme: red,
          style: { maxWidth: "50px" },
          top: -55 // Toolbar + Tabbar heights
        },
        {
          title: "Новости",
          label: "Feed",
          icon: this.md ? null : "ion-home",
          page: Feed,
          theme: purple
        },
        // {
        //   label: 'Forms',
        //   icon: this.md ? null : 'ion-edit',
        //   page: Forms,
        //   theme: blue
        // },
        // {
        //   label: 'Chat',
        //   icon: this.md ? null : 'ion-chatboxes',
        //   page: Chat,
        //   theme: purple
        // },
        {
          title: "Поиск",
          label: "Search",
          icon: this.md ? null : "ion-search",
          page: Search,
          theme: blue
        }
      ]
    };
  },

  methods: {
    onSwipe(index, animationOptions) {
      // Apply the same transition as ons-tabbar
      this.animationOptions = animationOptions;

      // Interpolate colors and top position
      const a = Math.floor(index),
        b = Math.ceil(index),
        ratio = index % 1;
      this.colors = this.colors.map((c, i) =>
        lerp(this.tabs[a].theme[i], this.tabs[b].theme[i], ratio)
      );
      this.topPosition = lerp(
        this.tabs[a].top || 0,
        this.tabs[b].top || 0,
        ratio
      );
    },
    showTip(e, message) {
      if (!this.shutUp && !(e && e.swipe) && !this.showingTip) {
        this.showingTip = true;
        this.$ons.notification
          .toast({
            message,
            buttonLabel: "Понятно!",
            timeout: 2000
          })
          .then(i => {
            this.shutUp = i === 0;
            this.showingTip = false;
          });
      }
    }
  },

  computed: {
    index: {
      get() {
        return this.$store.state.tabbar.index;
      },
      set(newValue) {
        this.$store.commit("tabbar/set", newValue);
      }
    },
    title() {
      return this.tabs[this.index].title || this.tabs[this.index].label;
    },
    swipeTheme() {
      return (
        this.md && {
          backgroundColor: `rgb(${this.colors.join(",")})`,
          transition: `all ${this.animationOptions.duration || 0}s ${this
            .animationOptions.timing || ""}`
        }
      );
    },
    swipePosition() {
      return (
        this.md && {
          top: this.topPosition + "px",
          transition: `all ${this.animationOptions.duration || 0}s ${this
            .animationOptions.timing || ""}`
        }
      );
    },
    swipePositionTabbar() {
      return (
        this.md && {
          bottom: this.topPosition + "px",
          transition: `all ${this.animationOptions.duration || 0}s ${this
            .animationOptions.timing || ""}`
        }
      );
    }
  }
};
</script>

<style>
/* Custom 'white-content' modifier */

.page--material .toolbar--white-content__center,
.page--material .toolbar-button--white-content,
.page--material :checked + .tabbar--white-content__button {
  color: white;
}

.page--material .tabbar--white-content__button {
  color: rgba(255, 255, 255, 0.7);
}

.page--material .tabbar--white-content__border {
  background-color: white;
}
</style>
