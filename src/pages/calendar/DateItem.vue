<template>
  <div>
    <!-- <div v-if="getNameDays" id="date-name-day">{{getNameDays}}</div> -->
    <div id="date-moment-day-format">{{moment_date}}</div>
  </div>
</template>

<script>
// import { moment } from "moment";
var moment = require("moment");
export default {
  props: {
    format: String,
    date: String,
    moment_date: String
  },
  computed: {
    // геттер вычисляемого значения
    getNameDays: function() {
      switch (
        moment()
          .calendar(this.date)
          .split(" ")[0]
      ) {
        case "Today":
          return "Сегодня";
        case "Yesterday":
          return "Завтра";
        case "Tomorrow":
          return "Вчера";

        default:
          return false;
      }
    }
  }
};
</script>

<style lang="scss" scoped>
</style>