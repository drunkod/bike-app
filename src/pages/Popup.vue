<template>
  <v-ons-page @init="fitBounds(borough.bounds, borough.id, borough.name)">
    <custom-toolbar backLabel="Search">
      gfbfbfgb
    </custom-toolbar>
    <div class="card">
              <div class="card-name">Onsen Sushi</div>
              <div class="card-desc">Traditional Japanese Sushi<br>Open until 10:30pm</div>
            </div>
            <div class="rating"><div class="rating-num">
                <v-ons-icon icon="fa-star" fixed-width="false"></v-ons-icon>
                <v-ons-icon icon="fa-star" fixed-width="false"></v-ons-icon>
                <v-ons-icon icon="fa-star" fixed-width="false"></v-ons-icon>
                <v-ons-icon icon="fa-star" fixed-width="false"></v-ons-icon>
                <v-ons-icon icon="fa-star-half" fixed-width="false"></v-ons-icon>
                4.5
            </div></div>
            <v-ons-list style="border-top: none"><v-ons-list-item style="line-height: 1; padding: 0;">
              <v-ons-row class="action">
                <v-ons-col class="action-col">
                  <div class="action-icon"><v-ons-icon icon="ion-ios-star-half"></v-ons-icon></div>
                  <div class="action-label">Rate</div>
                </v-ons-col>
                <v-ons-col class="action-col">
                  <div class="action-icon"><v-ons-icon icon="ion-bookmark"></v-ons-icon></div>
                  <div class="action-label">Favorite</div>
                </v-ons-col>
                <v-ons-col class="action-col">
                  <div class="action-icon"><v-ons-icon icon="ion-share"></v-ons-icon></div>
                  <div class="action-label">Share</div>
                </v-ons-col>
                <v-ons-col class="action-col">
                  <div class="action-icon"><v-ons-icon icon="ion-compose"></v-ons-icon></div>
                  <div class="action-label">Check In</div>
                </v-ons-col>
              </v-ons-row>
            </v-ons-list-item></v-ons-list>
            <v-ons-list style="border-top: 0;">
              <v-ons-list-item modifier="chevron" tappable>
                <div class="prop-desc">
                  <v-ons-icon icon="fa-map-marker"></v-ons-icon>
                  2-15-13 Hongo Bunkyo Tokyo
                </div>
              </v-ons-list-item>
              <v-ons-list-item modifier="chevron" tappable>
                <div class="prop-desc">
                  <v-ons-icon icon="fa-mobile"></v-ons-icon>
                  (111) 123-4567
                </div>
              </v-ons-list-item>
              <v-ons-list-item modifier="chevron" tappable>
                <div class="prop-desc">
                  <v-ons-icon icon="fa-book"></v-ons-icon>
                  Store Photos and Menus
                </div>
              </v-ons-list-item>
              <v-ons-list-item modifier="chevron" tappable>
                <div class="prop-desc">
                  <v-ons-icon icon="fa-clock-o"></v-ons-icon>
                  Make a Reservation
                </div>
              </v-ons-list-item>
            </v-ons-list>
  </v-ons-page>
</template>

<script>
export default {
  data() {
    return {
      name: '',
      switchOn: true,
      items: [
        { text: 'Vue', value: 'Vue' },
        { text: 'React', value: 'React' },
        { text: 'Angular', value: 'Angular' }
      ],
      selectedItem: 'Vue',
      vegetables: ['Apples', 'Bananas', 'Oranges'],
      selectedVegetable: 'Bananas',
      colors: ['Red', 'Green', 'Blue'],
      checkedColors: ['Green', 'Blue'],
      volume: 25
    };
  },
  mounted() {
this.$nextTick(function () {

    })
  }
};
</script>

<style scoped>

.card {
  background-color: white;
  background-image: url(../assets/img/sushi-bg.jpg);
  background-repeat: no-repeat;
  background-size: cover;
  color: white;
  height: 250px;
}

.card-toolbar ons-back-button span {
  color: white;
}

.card-name {
  font-weight: 600;
  font-size: 20px;
  padding: 66px 0 8px 0;
  text-align: center;
}

.card-desc {
  font-size: 14px;
  font-weight: 400;
  opacity: 0.9;
  text-align: center;
  line-height: 1.4;
}

.rating {
  text-align: center;
  position: relative;
  height: 0px;
}

.rating-num {
  position: relative;
  top: -24px;
  height: 24px;
  color: white;
  line-height: 24px;
  font-size: 12px;
  font-weight: 600;
  text-align: center;
  border-radius: 4px 4px 0 0;
  padding: 0 6px;
  background-color: #eb482f;
  color: white;
  width: auto;
  margin: 0 auto 0 auto;
  display: inline-block;
}

.rating-num ons-icon {
  font-size: 11px;
  vertical-align: -0px;
}

.action-col {
  text-align: center;
  opacity: 0.4;
  padding: 10px 0 8px;
}

.action-col:active {
  opacity: 0.7;
}

.action-col ons-button {
  padding: 0;
  line-height: 1;
}

.action-icon {
  padding: 0 0 4px 0;
}

.action-icon ons-icon {
  font-size: 28px;
}

.action-label {
  font-size: 12px;
}

.prop-desc {
  font-size: 14px;
  opacity: 0.7;
}

.prop-desc ons-icon {
  font-size: 14px;
  vertical-align: -0px;
  opacity: 0.5;
}

</style>
