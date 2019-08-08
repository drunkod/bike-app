<template>
  <div>
    <v-ons-page>
      <v-ons-list>
        <v-ons-lazy-repeat
          v-if="sortedFeed.length"
          ref="lazyRepeat"
          :render-item="renderItem"
          :length="sortedFeed.length"
        ></v-ons-lazy-repeat>
      </v-ons-list>
      <v-ons-modal :visible="isLoading">
        <p style="text-align: center">
          <v-ons-icon icon="fa-spinner" spin></v-ons-icon>
          <br />
          <br />
        </p>
      </v-ons-modal>
    </v-ons-page>
  </div>
</template>

<script>
// import Card from "./Card.vue";
import Dialogs from "./Dialogs.vue";
import Buttons from "./Buttons.vue";
import Carousel from "./Carousel.vue";
import InfiniteScroll from "./InfiniteScroll.vue";
import Progress from "./Progress.vue";
import { mapGetters } from "vuex";
import Vue from "vue";
export default {
  data() {
    return {
      isLoading: false
    };
  },
  mounted() {
    this.isLoading = true;
  },
  watch: {
    // эта функция запускается при любом изменении вопроса
    sortedFeed() {
      if (this.sortedFeed.length && this.$refs.lazyRepeat) {
        this.isLoading = false;
        // this.$emit("refresh");
        console.log("lazyRepeat.refresh()");
        // console.log(JSON.stringify(this.sortedFeed));

        this.$refs.lazyRepeat.refresh();
      }
    }
  },
  computed: {
    ...mapGetters({
      feed: "db/db_all"
    }),

    sortedFeed() {
      return this.feed.sort(function(a, b) {
        //todo валидация
        if (b.tst && a.tst) {
          return b.tst.time_stamp - a.tst.time_stamp;
        } else {
          return;
        }
      });
    }
    // FeedForEach() {
    //   return this.sortedFeed.forEach(function(element, index, array) {
    //     console.log("a[" + index + "] = " + element);
    //     return this.renderItem(element, index);
    //   });
    // }
    //"vue": "^2.5.3",
  },
  methods: {
    OpenNewTab(url) {
      window.open(url, "_blank");
    },
    renderItem(i) {
      // console.log(
      //   "this.list[i]>>>>>>>>>>>>" + JSON.stringify(this.sortedFeed[i])
      // );
      // console.log("this.sortedFeed>>>>>>>>>" + JSON.stringify(this.sortedFeed));
      let arr = this.sortedFeed;
      let p = this.sortedFeed[i];
      // return new Vue({
      //   // store: this.$store,
      //   render: h =>
      //     h(Card, {
      //       props: {
      //         post: this.sortedFeed[i],
      //         index: i
      //       }
      //     })
      // });
      return new Vue({
        template: `

          <div>
            <!-- post.hashtags.user ||  -->
              <v-ons-card
              :key="'1' + index" @click="OpenNewTab(post.link.post)">
                <div class="card__header">
                    <div class="card__header__post-type">
                      <div :class="'post-type post-type__' + post.type" v-if="post.type === 'users'">{{ post.hashtags.bike.temp_name }}</div>
                      <div :class="'post-type post-type__' + post.type"
                      v-else-if="post.type === 'now' ||
                      post.type === 'event' ||
                      post.type === 'report' ||
                      post.type === 'sos' ||
                      post.type === 'market' ||
                      post.type === 'question' ">{{ post.hashtags.temp_name }}</div>
                      <!-- <div class="post-type left" vertical-align="center" v-else-if="post.type === 'event'">{{ post.hashtags.event }}</div>
                      <div class="post-type left" vertical-align="center" v-else-if="post.type === 'report'">{{ post.hashtags.event }}</div> -->
                      <div :class="'post-type post-type__' + post.type" v-if="post.hashtags.user_hashtag">{{ post.hashtags.user_hashtag }}</div>
                      <!-- <div class="post-type left" vertical-align="center" v-if="post.hashtags.day">{{ post.hashtags.day }}</div>
                      <div class="post-type left" vertical-align="center" v-if="post.hashtags.night">{{ post.hashtags.night }}</div>
                      <div class="post-type left" vertical-align="center" v-if="post.hashtags.tour">{{ post.hashtags.tour }}</div>
                      <div class="post-type left" vertical-align="center" v-if="post.hashtags.hike">{{ post.hashtags.hike }}</div>
                      <div class="post-type left" vertical-align="center" v-if="post.hashtags.racing">{{ post.hashtags.racing }}</div> -->
                    </div>
                  <div class="card__header__geo">
                    <div class="card__header__geo__text">
                    <div class="place" v-if="post.type === 'users'">{{ post.hashtags.user.place }},</div>
                    <div class="place" v-else-if="post.hashtags.place !== 'undefined'">{{ post.hashtags.place }},</div>
                    <div class="region" v-if="post.type === 'users'">{{ post.hashtags.user.region }}</div>
                    <div class="region" v-else-if="post.hashtags.region !== 'undefined'">{{ post.hashtags.region }}</div>
                    <!-- <div class="street" v-if="post.hashtags.street">{{ post.hashtags.street }}</div> -->
                    </div>
                    <v-ons-icon class="card__header__geo__icon" v-if="post.hashtags.region || post.hashtags.place || post.hashtags.user.region || post.hashtags.user.place"
                    icon="ion-ios-location, material:md-pin"></v-ons-icon>

                    <!-- <v-ons-checkbox class="post-checkbox"
                        :input-id="'checkbox-' + key">
                    </v-ons-checkbox> -->
                  </div>
                </div>
                <div class="card__content">
                  <div class="card__content__info">
                    <div class="date" v-if="post.tst.date">{{ post.tst.date }}</div>
                    <div class="time" v-if="post.tst.time">{{ post.tst.time }}</div>
                    <div class="title" v-if="post.title !== 'не указано'">{{ post.title }}</div>
                    <div class="subtitle" v-if="post.msg !== 'не указано'">{{ post.msg }}</div>
                    <div class="full_name" v-if="post.type === 'users'">{{ post.hashtags.user.first_name + ' ' + post.hashtags.user.last_name }}</div>
                    <div class="model_bike" v-if="post.type === 'users' && post.hashtags.bike.model && !(post.hashtags.bike.model === 'не указана')">{{ post.hashtags.bike.model }}</div>
                  </div>
                  <div class="card__content__hashtags" v-if="post.type === 'users'">
                    <div v-if="post.hashtags.bike.speed">
                      <v-ons-icon class="card__content__hashtags__icon__speed"
                      icon="ion-ios-speedometer, material:ion-md-speedometer" :title="'средняя скорость ' + post.hashtags.bike.speed + ' км/ч'"></v-ons-icon>
                    </div>
                    <div v-if="!/только/gm.exec(post.hashtags.bike.winter)">
                      <v-ons-icon class="card__content__hashtags__icon__snow"
                      icon="fa-snowflake-o, material:fa-snowflake-o" :title="post.hashtags.bike.winter"></v-ons-icon>
                    </div>
                    <div v-if="!/только/gm.exec(post.hashtags.bike.rain)">
                      <v-ons-icon class="card__content__hashtags__icon__rain"
                      icon="ion-ios-rainy, material:ion-md-rainy" :title="post.hashtags.bike.rain"></v-ons-icon>
                    </div>
                    <div v-else>
                      <v-ons-icon class="card__content__hashtags__icon__rain"
                      icon="ion-ios-sunny, material:ion-md-sunny" :title="post.hashtags.bike.rain"></v-ons-icon>
                    </div>
                  </div>
                </div>
                <div class="card__footer">
                    <!-- <a :href="post.link.post" target="_blank">    -->
                    <v-ons-button modifier="cta" class="action-button" v-if="post.type === 'users'">
                      {{ post.hashtags.bike.action_button }}</v-ons-button>
                    <v-ons-button modifier="cta" class="action-button" v-else>
                      {{ post.hashtags.action_button }}</v-ons-button>
                    <!-- </a>  -->
                  <!-- <div>
                  </div> -->
                  <div class="card__footer__users">
                    <div v-for="(user, key) of post.likes" :key="user.id + key">
                      <div class="author" v-if="user.author">
                        <div v-if="user.photo_64">
                      <img class="list-item--material__thumbnail" :src="user.photo_64" title="автор">
                        </div>
                        <div v-else>
                        <img class="list-item--material__thumbnail" :src="user.photo_url" title="автор">
                        </div>
                      </div>
                      <div class="like" v-else>
                        <div v-if="user.photo_64">
                      <img class="list-item--material__thumbnail" :src="user.photo_64" title="автор">
                        </div>
                        <div v-else>
                        <img class="list-item--material__thumbnail" :src="user.photo_url" title="автор">
                        </div>
                      </div>
                      <!-- <img class="list-item--material__thumbnail" :src="user.photo_url" >
                      <img class="list-item--material__thumbnail" :src="user.photo_url" >
                      <img class="list-item--material__thumbnail" :src="user.photo_url" > -->

                    </div>
                  </div>
                </div>
              </v-ons-card>
              </div>

          `,
        data() {
          return {
            post: p,
            index: i
          };
        },
        computed: {
          // ...mapGetters({
          //   feed: "db/db_all"
          // }),
          // post() {
          //   return sortedFeed[i];
          // }
          // sortedFeed() {
          //   return this.feed.sort(function(a, b) {
          //     return b.tst.time_stamp - a.tst.time_stamp;
          //   });
          // }
          // FeedForEach() {
          //   return this.sortedFeed.forEach(function(element, index, array) {
          //     console.log("a[" + index + "] = " + element);
          //     return this.renderItem(element, index);
          //   });
          // },
        },
        methods: {
          OpenNewTab(url) {
            window.open(url, "_blank");
          }
        }
      });
    }
  }
};
</script>

<style>
.checkbox__checkmark {
  color: #39739d;
  background-color: rgb(255, 255, 255);
  outline-color: rgb(247, 182, 43);
  color: rgb(247, 182, 43);
}
.post-type {
  color: #395c9d;
  background-color: rgb(192, 198, 250);
  border-color: transparent;
  padding: 0 0.2em;
  font-weight: 600;
  font-size: 0.5em;
  font-stretch: ultra-condensed;
  flex-grow: 1;
  margin-right: 0.2em;
}
.post-type__now {
  color: darkseagreen;
  background-color: greenyellow;
}
.post-type__event {
  color: rgb(0, 142, 160);
  background-color: rgb(14, 228, 255);
}
.post-type__report {
  color: #387031;
  background-color: #59b54f;
}
.post-type__users {
  color: rgb(146, 111, 22);
  background-color: #f6be3c;
}
.post-type__sos {
  color: rgb(155, 1, 1);
  background-color: red;
}
.post-type__market {
  color: #375085;
  background-color: #638eed;
}
.post-type__question {
  color: #81503a;
  background-color: #f5976c;
}
.card__header {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
}
.card__header__post-type {
  display: flex;
  align-items: center;
}
.card__header__geo {
  display: flex;
  flex-flow: row nowrap;
  flex-shrink: 0;
}
.card__header__geo__text {
  display: flex;
  justify-content: space-around;
  align-items: flex-end;
  font-size: 0.6em;
  margin-right: 0.2em;
  /* flex-flow: row nowrap;
  flex-shrink: 0; */
}
.place,
.region {
  margin-right: 0.2em;
}
.card__content {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
}
.card__content__hashtags {
  display: flex;
  align-items: center;
  flex-flow: row nowrap;
  color: rgba(199, 198, 198, 0.54);
}
.card__footer {
  display: flex;
  flex-wrap: nowrap;
  justify-content: space-between;
  align-items: center;
}
.action-button {
  margin-right: 0.6em;
  cursor: pointer;
}
.card__footer__users {
  display: flex;
  flex-flow: row-reverse nowrap;
  justify-content: center;
  flex-basis: auto;
}
.subtitle {
  text-align: left;
  font-size: 0.9em;
  color: rgba(0, 0, 0, 0.54);
  margin-top: 0.3em;
  font-weight: 400;
}

ons-card {
  cursor: pointer;
  color: #333;
  padding-left: 32px;
}
.card__header__geo__icon {
  font-size: 0.7em;
  margin-right: 0.2em;
}
.card__content__hashtags__icon__rain {
  font-size: 4em;
  margin-right: 0.05em;
}
.card__content__hashtags__icon__speed {
  font-size: 3.1em;
  margin-right: 0.2em;
}
.card__content__hashtags__icon__snow {
  font-size: 2.3em;
  margin-right: 0.25em;
}

.title,
.material__title {
  margin-top: 0.8em;
  font-size: 1em;
  font-weight: bold;
}
</style>