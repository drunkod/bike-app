<template>
  <v-ons-page>
    <div id="chat_widget"></div>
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
.right-icon {
  margin-left: 10px;
}
.right-label {
  color: #666;
}
</style>
