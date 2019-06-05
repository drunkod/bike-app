<template>
  <div>
    <!-- post.hashtags.user ||  -->
    <v-ons-card :key="'1' + index" @click="OpenNewTab(post.link.post)">
      <div class="card__header">
        <div class="card__header__post-type">
          <div
            :class="'post-type post-type__' + post.type"
            v-if="post.type === 'users'"
          >{{ post.hashtags.bike.temp_name }}</div>
          <div
            :class="'post-type post-type__' + post.type"
            v-else-if="post.type === 'now' || 
            post.type === 'event' || 
            post.type === 'report' ||
            post.type === 'sos' ||
            post.type === 'market' ||
            post.type === 'question' "
          >{{ post.hashtags.temp_name }}</div>
          <!-- <div class="post-type left" vertical-align="center" v-else-if="post.type === 'event'">{{ post.hashtags.event }}</div>
          <div class="post-type left" vertical-align="center" v-else-if="post.type === 'report'">{{ post.hashtags.event }}</div>-->
          <div
            :class="'post-type post-type__' + post.type"
            v-if="post.hashtags.user_hashtag"
          >{{ post.hashtags.user_hashtag }}</div>
          <!-- <div class="post-type left" vertical-align="center" v-if="post.hashtags.day">{{ post.hashtags.day }}</div>
            <div class="post-type left" vertical-align="center" v-if="post.hashtags.night">{{ post.hashtags.night }}</div>
            <div class="post-type left" vertical-align="center" v-if="post.hashtags.tour">{{ post.hashtags.tour }}</div>
            <div class="post-type left" vertical-align="center" v-if="post.hashtags.hike">{{ post.hashtags.hike }}</div>
          <div class="post-type left" vertical-align="center" v-if="post.hashtags.racing">{{ post.hashtags.racing }}</div>-->
        </div>
        <div class="card__header__geo">
          <div class="card__header__geo__text">
            <div class="place" v-if="post.type === 'users'">{{ post.hashtags.user.place }},</div>
            <div
              class="place"
              v-else-if="post.hashtags.place !== 'undefined'"
            >{{ post.hashtags.place }},</div>
            <div class="region" v-if="post.type === 'users'">{{ post.hashtags.user.region }}</div>
            <div
              class="region"
              v-else-if="post.hashtags.region !== 'undefined'"
            >{{ post.hashtags.region }}</div>
            <!-- <div class="street" v-if="post.hashtags.street">{{ post.hashtags.street }}</div> -->
          </div>
          <v-ons-icon
            class="card__header__geo__icon"
            v-if="post.hashtags.region || post.hashtags.place || post.hashtags.user.region || post.hashtags.user.place"
            icon="ion-ios-location, material:md-pin"
          ></v-ons-icon>

          <!-- <v-ons-checkbox class="post-checkbox"
              :input-id="'checkbox-' + index">
          </v-ons-checkbox>-->
        </div>
      </div>
      <div class="card__content">
        <div class="card__content__info">
          <div class="date" v-if="post.tst.date">{{ post.tst.date }}</div>
          <div class="time" v-if="post.tst.time">{{ post.tst.time }}</div>
          <div class="title" v-if="post.title !== 'не указано'">{{ post.title }}</div>
          <div class="subtitle" v-if="post.msg !== 'не указано'">{{ post.msg }}</div>
          <div
            class="full_name"
            v-if="post.type === 'users'"
          >{{ post.hashtags.user.first_name + ' ' + post.hashtags.user.last_name }}</div>
          <div
            class="model_bike"
            v-if="post.type === 'users' && post.hashtags.bike.model && !(post.hashtags.bike.model === 'не указана')"
          >{{ post.hashtags.bike.model }}</div>
        </div>
        <div class="card__content__hashtags" v-if="post.type === 'users'">
          <div v-if="post.hashtags.bike.speed">
            <v-ons-icon
              class="card__content__hashtags__icon__speed"
              icon="ion-ios-speedometer, material:ion-md-speedometer"
              :title="'средняя скорость ' + post.hashtags.bike.speed + ' км/ч'"
            ></v-ons-icon>
          </div>
          <div v-if="!/только/gm.exec(post.hashtags.bike.winter)">
            <v-ons-icon
              class="card__content__hashtags__icon__snow"
              icon="fa-snowflake-o, material:fa-snowflake-o"
              :title="post.hashtags.bike.winter"
            ></v-ons-icon>
          </div>
          <div v-if="!/только/gm.exec(post.hashtags.bike.rain)">
            <v-ons-icon
              class="card__content__hashtags__icon__rain"
              icon="ion-ios-rainy, material:ion-md-rainy"
              :title="post.hashtags.bike.rain"
            ></v-ons-icon>
          </div>
          <div v-else>
            <v-ons-icon
              class="card__content__hashtags__icon__rain"
              icon="ion-ios-sunny, material:ion-md-sunny"
              :title="post.hashtags.bike.rain"
            ></v-ons-icon>
          </div>
        </div>
      </div>
      <div class="card__footer">
        <!-- <a :href="post.link.post" target="_blank">    -->
        <v-ons-button
          modifier="cta"
          class="action-button"
          v-if="post.type === 'users'"
        >{{ post.hashtags.bike.action_button }}</v-ons-button>
        <v-ons-button modifier="cta" class="action-button" v-else>{{ post.hashtags.action_button }}</v-ons-button>
        <!-- </a>  -->
        <!-- <div>
        </div>-->
        <div class="card__footer__users">
          <div v-for="(user, key) of post.likes" :key="user.id + key">
            <div class="author" v-if="user.author">
              <img class="list-item--material__thumbnail" :src="user.photo_url" title="автор">
            </div>
            <div class="like" v-else>
              <img class="list-item--material__thumbnail" :src="user.photo_url">
            </div>
            <!-- <img class="list-item--material__thumbnail" :src="user.photo_url" >
            <img class="list-item--material__thumbnail" :src="user.photo_url" >
            <img class="list-item--material__thumbnail" :src="user.photo_url" >-->
          </div>
        </div>
      </div>
    </v-ons-card>
  </div>
</template>

<script>
import PullHook from "./PullHook.vue";
import Dialogs from "./Dialogs.vue";
import Buttons from "./Buttons.vue";
import Carousel from "./Carousel.vue";
import InfiniteScroll from "./InfiniteScroll.vue";
import Progress from "./Progress.vue";
export default {
  data() {
    return {
      pages: [
        {
          component: PullHook,
          label: "Вокруг Шершней",
          desc: "18 марта 2018"
        },
        {
          component: Dialogs,
          label: "Велоночь",
          desc: "23 июня 2018"
        },
        {
          component: Buttons,
          label: "Велоквест",
          desc: "10 июня 2018"
        },
        {
          component: Carousel,
          label: "Carousel",
          desc: "Customizable carousel that can be optionally fullscreen."
        },
        {
          component: InfiniteScroll,
          label: "Infinite Scroll",
          desc: 'Two types of infinite lists: "Load More" and "Lazy Repeat".'
        },
        {
          component: Progress,
          label: "Progress",
          desc: "Linear progress, circular progress and spinners."
        }
      ]
    };
  },
  props: {
    post: {
      required: true
    },
    index: {
      required: true
    }
  },
  methods: {
    OpenNewTab(url) {
      window.open(url, "_blank");
    }
  }
};
</script>


