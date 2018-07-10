<template>
  <v-ons-page>
    <v-ons-row>
    <v-ons-col> <p></p></v-ons-col>

  </v-ons-row>

<multiselect ref="multiselect" v-model="multiselect_input" :options="multiselect_options"
:multiple="true" :ResetAfter="true" :taggable="true" @tag="addTag" group-values="options" group-label="title"
tag-placeholder="Добавить новый тег" placeholder="Выберите или добавьте новый тег" track-by="name" label="name">
  <span slot="noResult">Oops! Ничего не найдено.</span>
</multiselect>

<v-ons-list>
  <v-ons-row>
  <v-ons-col> <p></p></v-ons-col>

</v-ons-row>
        <v-ons-list-header>Поблизости</v-ons-list-header>
      <v-ons-list-item modifier="chevron" tappable>
        <div class="left">
          <v-ons-icon icon="md-face" class="list-item__icon"></v-ons-icon>
        </div>
        просто текст</v-ons-list-item>

      <v-ons-list-header v-show="getResultByName('borough')[0]">Районы</v-ons-list-header>
      <v-ons-list-item v-for="borough in getResultByName('borough')"
       :key="borough.id" modifier="chevron"
      tappable @click="setSelectedResult(borough)">
        <div class="left">
          <v-ons-icon icon="md-face" class="list-item__icon"></v-ons-icon>
        </div>
        {{borough.name}} район {{borough.id}}
      </v-ons-list-item>

      <v-ons-list-header v-show="getResultByName('shop')[0]">Магазины</v-ons-list-header>
      <v-ons-list-item v-for="shop in getResultByName('shop')" :key="shop.id" modifier="chevron"
      tappable @click="setSelectedResult(shop)">
        <div class="left">
          <v-ons-icon icon="md-face" class="list-item__icon"></v-ons-icon>
        </div>
        Название:{{shop.name}} Адрес: {{shop.address}}
      </v-ons-list-item>
        <v-ons-list-header v-show="!(state_result.borough || state_result.shop)">Упс, кажется вы ничего не нашли</v-ons-list-header>

</v-ons-list>
  </v-ons-page>
</template>

<script>
// const PopupPage = {
//   template: `
//     `
// };
// import Popup from "./Popup.vue";
import "vue-multiselect/dist/vue-multiselect.min.css";
import Multiselect from "vue-multiselect";
import { mapActions, mapState, mapGetters, mapMutations } from "vuex";
export default {
  components: { Multiselect },
  data() {
    return {
      state_result: { 
          borough: true,
          shop: true,
          master: true,
          park: true,
          roadbike: true,
          easyroute: true,
          route: true,
          now: true,
          event: true,
          users: true,
          report: true,
          sos: true,
          market: true,
          question: true 
      },
      // no_results: false,
      multiselect_input: [],
      componentResults: [],
      // boroughResults: [],
      // shopResults: [],
      fuse_options: {
        borough: {
          threshold: 0.4,
          keys: ["name", "source"]
        },
        shop: {
          threshold: 0.5,
          keys: ["name", "source"]
        },
        master: {
          threshold: 0.5,
          keys: ["name", "source"]
        },
        park: {
          threshold: 0.4,
          keys: ["name", "source"]
        },
        roadbike: {
          threshold: 0.5,
          keys: ["name", "source"]
        },
        now: {
          threshold: 0.5,
          keys: ["name", "source"]
        },
        users: {
          threshold: 0.4,
          keys: ["name", "source"]
        },
        sos: {
          threshold: 0.5,
          keys: ["name", "source"]
        },
        market: {
          threshold: 0.5,
          keys: ["name", "source"]
        },
        question: {
          threshold: 0.5,
          keys: ["name", "source"]
        }
      }
    };
  },

  watch: {
    // state_result: function () {
    //   if(this.state_result.borough || this.state_result.shop ){
    //     this.no_results = false
    //   } else {
    //     this.no_results = true
    //   }
    // },
    // эта функция запускается при любом изменении isOpen
    isOpen: function(newQuestion) {
      if (this.isOpen) {
        // this.$refs.multiselect.$el.focus()
        this.$refs.multiselect.isOpen = true;
      }
    },
    multiselect_input() {
      // при изменении ввода поиска

      // console.log(
      //   this.multiselect_input.reduce(function(sum, current, i) {
      //     // обьединение двух и более тэгов

      //     switch (i) {
      //       case 0:
      //         return current.name;
      //         break;
      //       default:
      //         return sum + " " + current.name;
      //     }
      //   }, "")
      // );
      // сброс резултатов поиска и убираем сообщение: нет результатов
      this.resetResults();
      if (this.multiselect_input[0]) {
        this.fuseSearch('borough');
        this.fuseSearch('shop');


      }
    }
  },
  computed: {
    multiselect_options: function() {
      return this.getMultiselectOptions;
    },
    // ...mapState({boroughResults: 'search/result/borough', shopResults: 'search/result/shop'}),
    ...mapGetters({
      isOpen: "search/open",
      getMultiselectOptions: "search/getMultiselectOptions",
      getSearchByName: "search/getSearchByName",
      getResultByName: "search/getResultByName"
    })
  },
  methods: {

      // ClickResult(payload) {
      //   this.$store.commit("tabbar/set", 0);
      //   this.$store.commit("tabbar/set", 0);
      //   if (payload.source === 'borough') {
      //     console.log(payload);
      //     this.$store.commit("map/set_bounds", payload.bounds);
      //     this.$store.commit("map/clickOnMarker", payload.id);
      //     // this.$store.commit("map/set_actionSheetInfo", payload.title);
      //   }
      // },
    fuseSearch(type){
      this.$search(
        this.multiselect_input.reduce(function(sum, current, i) {
          // обьединение двух и более тэгов
          switch (i) {
            case 0:
              return current.name;
              break;
            default:
              return sum + " " + current.name;
          }
        }, ""),
        this.getSearchByName(type),
        this.getOptionsFuse(type)
      ).then(results => {
        console.log(type + JSON.stringify(results));
        if (results[0]) {
          this.setResultByName({ name: type, results: results });
        } else {
            this.setResultByName({ name: type, results: [] });
            this.setStateResult(type);  
          
        }
      });  
    },
    getOptionsFuse(type) {
        switch (type) {
            case "borough":
              return this.fuse_options.boroughs;
            case "shop":
              return this.fuse_options.shop;
            case "master":
              return this.fuse_options.master;
            case "park":
              return this.fuse_options.park;
            case "now":
              return this.fuse_options.now;
            case "event":
              return this.fuse_options.event;
            case "roadbike":
              return this.fuse_options.roadbike;
            case 'users':
              return this.fuse_options.users;
            case 'report':
              return this.fuse_options.report;
            case 'sos':
              return this.fuse_options.sos;
            case 'market':
              return this.fuse_options.market;
            case 'question':
              return this.fuse_options.question;
            default:
              console.log("нет такой getOptionsFuse");
          }   
    },
    setStateResult(type) {
        switch (type) {
            case "borough":
                this.state_result.borough = false;
                break;
            case "shop":
                this.state_result.shop = false;
                break;
            case "master":
                this.state_result.master = false;
                break;
            case "park":
                this.state_result.park = false;
                break;
            case "roadbike":
                this.state_result.roadbike = false;
                break;
            case "now":
                this.state_result.now = false;
                break;
            case "event":
                this.state_result.event = false;
                break;
            case 'users':
                this.state_result.users = false;
                break;
            case 'report':
                this.state_result.report = false;
                break;
            case 'sos':
                this.state_result.sos = false;
                break;
            case 'market':
                this.state_result.market = false;
                break;
            case 'question':
                this.state_result.question = false;
                break;
            default:
              console.log("нет такой setStateResult");
          }   
    },
    resetResults() {
      this.setResultByName({ name: "shop", results: [] });
      this.setResultByName({ name: "borough", results: [] });
      this.state_result.shop = true;
      this.state_result.borough = true;
    },
    ...mapMutations({
      setSearch: "search/setSearch",
      setResultByName: "search/setResultByName",
      setSelectedResult: "search/setSelectedResult"
    }),
    addTag(newTag) {
      const tag = {
        source: "new_tag",
        name: newTag,
        id: newTag.substring(0, 2) + Math.floor(Math.random() * 10000000)
      };
      this.multiselect_options[0].options.push(tag);
      this.multiselect_input.push(tag);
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
    // }
  },

  //this.$refs.multiselect.$el.focus()
  mounted() {
    //this.$refs.multiselect.isOpen = true;

    this.$nextTick(function() {});
  }
};
</script>

<style scoped>
.multiselect--active {
    z-index: 6;
}
.right-icon {
  margin-left: 10px;
}
.right-label {
  color: #666;
}
ons-search-input {
  width: 100%;
}
</style>
