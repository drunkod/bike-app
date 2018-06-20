<template>
  <v-ons-page>

 <div>
   <!-- post.hashtags.user ||  -->
    <v-ons-card v-for="(post, key) of feed"
    :key="'1' + key">
      <v-ons-row>
          <div class="post-type left" vertical-align="center" v-if="post.type === 'user'">{{ post.hashtags.bike.temp_name }}</div>
          <div class="post-type left" vertical-align="center" 
          v-else-if="post.type === 'now' || post.type === 'event' || post.type === 'report'">{{ post.hashtags.temp_name }}</div>
          <!-- <div class="post-type left" vertical-align="center" v-else-if="post.type === 'event'">{{ post.hashtags.event }}</div>
          <div class="post-type left" vertical-align="center" v-else-if="post.type === 'report'">{{ post.hashtags.event }}</div> -->
          <div class="post-type left" vertical-align="center" v-if="post.hashtags.user_hashtag">{{ post.hashtags.user_hashtag }}</div>
          <!-- <div class="post-type left" vertical-align="center" v-if="post.hashtags.day">{{ post.hashtags.day }}</div>
          <div class="post-type left" vertical-align="center" v-if="post.hashtags.night">{{ post.hashtags.night }}</div>
          <div class="post-type left" vertical-align="center" v-if="post.hashtags.tour">{{ post.hashtags.tour }}</div>
          <div class="post-type left" vertical-align="center" v-if="post.hashtags.hike">{{ post.hashtags.hike }}</div>
          <div class="post-type left" vertical-align="center" v-if="post.hashtags.racing">{{ post.hashtags.racing }}</div> -->
        <v-ons-col>
        </v-ons-col>
        <v-ons-col vertical-align="center" width="220px">
          <div class="place" v-if="post.type === 'user'">{{ post.hashtags.user.place }}</div>
          <div class="place" v-else>{{ post.hashtags.place }}</div>
          <div class="region" v-if="post.type === 'user'">{{ post.hashtags.user.region }}</div>
          <div class="region" v-else>{{ post.hashtags.region }}</div>
          <!-- <div class="street" v-if="post.hashtags.street">{{ post.hashtags.street }}</div> -->
          <v-ons-icon v-if="post.hashtags.region || post.hashtags.place || post.hashtags.user.region || post.hashtags.user.place"
           icon="ion-ios-location, material:md-pin" size="18px, material: 18px"></v-ons-icon>
          <!-- <v-ons-checkbox class="post-checkbox"
              :input-id="'checkbox-' + key">
          </v-ons-checkbox> -->
        </v-ons-col>
      </v-ons-row>    
      <v-ons-row>
        <v-ons-col width="80%">
          <div class="date" v-if="post.tst.date">{{ post.tst.date }}</div>
          <div class="time" v-if="post.tst.time">{{ post.tst.time }}</div>        
          <div class="title" v-if="post.title">{{ post.title }}</div>
          <div class="subtitle" v-if="post.msg">{{ post.msg }}</div>
          <div class="full_name" v-if="post.type === 'user'">{{ post.hashtags.user.first_name + ' ' + post.hashtags.user.last_name }}</div>
          <div class="model_bike" v-if="post.type === 'user' && post.hashtags.bike.model">{{ post.hashtags.bike.model }}</div>
        </v-ons-col>
        <v-ons-col class="hashtags" v-if="post.type === 'user'" width="80%">
          <div v-if="post.hashtags.bike.speed" class="right">
            <img class="list-item--material__thumbnail" :src="post.hashtags.bike.speed" >
          </div>
          <div v-if="post.hashtags.bike.winter" class="right">
            <img class="list-item--material__thumbnail" :src="post.hashtags.bike.winter" >
          </div>
          <div v-if="post.hashtags.bike.rain" class="right">
            <img class="list-item--material__thumbnail" :src="post.hashtags.bike.rain" >
          </div>          
        </v-ons-col>
      </v-ons-row>
      <v-ons-row>
        <v-ons-col width="130px" vertical-align="center">                
          <div class="action-button left" vertical-align="center" v-if="post.type === 'user'">{{ post.hashtags.bike.action_button }}</div>
          <div class="action-button left" vertical-align="center" v-else>{{ post.hashtags.action_button }}</div>
        </v-ons-col>
        <v-ons-col>
        </v-ons-col>
        <v-ons-col width="50px" vertical-align="center">
          <div v-for="(user, key) of post.likes" :key="user.id + key" class="right">
            <div class="author" v-if="user.author">автор </div> 
            <img class="list-item--material__thumbnail" :src="user.photo_url" >
          </div>
        </v-ons-col>
      </v-ons-row>
    </v-ons-card>
    </div>
  </v-ons-page>
</template>

<script>
import PullHook from "./PullHook.vue";
import Dialogs from "./Dialogs.vue";
import Buttons from "./Buttons.vue";
import Carousel from "./Carousel.vue";
import InfiniteScroll from "./InfiniteScroll.vue";
import Progress from "./Progress.vue";
import { mapGetters } from "vuex";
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
  computed: {
    
    ...mapGetters({
      feed: "feed/feed_all"
    })
  },
  methods: {
    push(page, key) {
      this.$store.commit("navigator/push", {
        extends: page,
        data() {
          return {
            toolbarInfo: {
              backLabel: "Home",
              title: key
            }
          };
        }
      });
    }
  }
};
</script>

<style scoped>
.checkbox__checkmark {
  color: #39739d;
  background-color: rgb(255, 255, 255);
  outline-color: rgb(247, 182, 43);
  color: rgb(247, 182, 43);
}
.post-type {
  text-align: center;
  color: #395c9d;
  background-color: rgb(192, 198, 250);
  border-color: transparent;
  padding: 0.2em 0.9em;
  font-weight: 600;
  font-size: 0.8em;
  font-stretch: ultra-condensed;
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

.title,
.material__title {
  margin-top: 0.8em;
  font-size: 1em;
  font-weight: bold;
}
</style>
