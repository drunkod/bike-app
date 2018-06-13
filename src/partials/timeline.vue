<template>
    <timeline ref="timeline"
    :items="items"
    :groups="groups"
    :options="options">
    </timeline>
</template>

<script>
import timeline from "vue2vis.Timeline";
export default {
    components: { timeline },
    data() {
        return {
        groups: [{
            id: 0,
            content: 'Group 1'
        }],
        items: [{
            id: 0,
            group: 0,
            start: new Date(),
            content: 'Item 1'
        }],
        options: {
            editable: true,
        }
        }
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
