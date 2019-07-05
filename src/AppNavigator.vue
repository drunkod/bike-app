<template>
  <div>
    <v-ons-navigator
      swipeable
      :page-stack="pageStack"
      :pop-page="storePop"
      :options="options"
      @postpush="showPopTip"
    ></v-ons-navigator>
    <v-tour name="TourAddRoute" :steps="TourAddRoute_steps" :options="myOptions"></v-tour>
    <v-tour name="TourPm" :steps="TourPm_steps" :options="myOptions"></v-tour>
  </div>
</template>

<script>
//боковое меню >>>>>>
import AppSplitter from "./AppSplitter.vue";

export default {
  beforeCreate() {
    this.$store.commit("navigator/push", AppSplitter);
  },
  data() {
    return {
      shutUp: this.md,
      //tour
      myOptions: {
        useKeyboardNavigation: false,
        labels: {
          buttonSkip: "Пропустить",
          buttonPrevious: "Назад",
          buttonNext: "Дальше",
          buttonStop: "Ок"
        }
      },
      TourAddRoute_steps: [
        {
          target: ".leaflet-control-fullscreen-button", // We're using document.querySelector() under the hood
          content: `Нажмите <strong>для разблокировки карты</strong>. Для рисования городского маршрута.`
        }
        // {
        //   target: "#v-step-0",
        //   content: "An awesome plugin made with Vue.js!"
        // }
        // {
        //   target: '[data-v-step="2"]',
        //   content: 'Try it, you\'ll love it!<br>You can put HTML in the steps and completely customize the DOM to suit your needs.',
        //   params: {
        //     placement: 'top'
        //   }
        // }
      ],
      TourPm_steps: [
        {
          target: ".leaflet-control-fullscreen-button", // We're using document.querySelector() under the hood
          content: `Выберите область на карте. И нажмите <strong>для начала рисования маршрута</strong>!`
        }
        // {
        //   target: "#v-step-0",
        //   content: "An awesome plugin made with Vue.js!"
        // }
        // {
        //   target: '[data-v-step="2"]',
        //   content: 'Try it, you\'ll love it!<br>You can put HTML in the steps and completely customize the DOM to suit your needs.',
        //   params: {
        //     placement: 'top'
        //   }
        // }
      ]
    };
  },
  computed: {
    pageStack() {
      return this.$store.state.navigator.stack;
    },
    options() {
      return this.$store.state.navigator.options;
    }
  },
  methods: {
    storePop() {
      this.$store.commit("navigator/pop");
    },
    showPopTip() {
      !this.shutUp &&
        this.$ons.notification
          .toast({
            message:
              "Попробуйте перелистывать вкладки движением вправо - влево!",
            buttonLabel: "Понятно!",
            timeout: 2000
          })
          .then(i => (this.shutUp = i === 0));
    }
  }
};
</script>
<style>
.v-step {
  z-index: 10;
}
</style>

